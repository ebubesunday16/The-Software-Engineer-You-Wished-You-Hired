# Contributions Journal — JhinxPay Backend v2

**Author:** Ebube  
**Period:** July 2026 – December 2026  
**Stack:** FastAPI · PostgreSQL · SQLAlchemy 2.0 · Alembic · Redis · Socket.IO · pgvector · Docker

---

## Overview

I joined this codebase as the primary backend engineer and took ownership of migrating it from a flat MVC structure to a Domain-Driven Design (DDD) architecture. The goal was to introduce clean, isolated domain modules under `app/domains/` while keeping the existing `/api/v1/` routes alive for already-deployed clients. All new features target `/api/v2/` paths.

Over ~5 months I designed, implemented, and stabilised 18 domain modules covering crypto trading, fiat wallet operations, gift cards, game top-ups, KYC, AI-powered customer support, referral campaigns, RBAC admin management, and platform analytics — along with the full infrastructure plumbing (Redis, Socket.IO, background tasks, audit trails, feature flags) to support them.

---

## Architecture Decision: v1 → v2 Migration

The original codebase had all logic in `app/api/v1/endpoints/` (flat MVC, no service layer separation). I introduced the domain pattern:

```
app/domains/<domain>/
    models/       — SQLAlchemy models
    repositories/ — DB query layer
    services/     — business logic
    http/         — FastAPI routers
    tasks/        — background jobs
    schemas/      — Pydantic models
```

Both `/api/v1/` and `/api/v2/` are served simultaneously. The main app file (`app/main.py`) registers all routers in order, with v1 kept for backward compatibility and v2 as the target for new frontend work.

---

## Domains Built

### 1. `user_auth` — Authentication & Sessions

Built the full authentication system:

- JWT access + refresh token flow
- OTP email verification on registration
- Login sessions with device fingerprinting and user-agent parsing (via `ua-parser`)
- Device token management for Firebase Cloud Messaging (FCM) push notifications
- Password-nullable accounts (groundwork for social/OAuth login)
- Referral code capture at signup, wired into the influencer domain
- 2FA OTP flow with proper type discrimination (login vs. transaction vs. password reset)

---

### 2. `wallet` — NGN Fiat Wallet

Full fiat wallet for Nigerian Naira operations:

- **Deposits** via Flutterwave payment link. Webhook-driven confirmation. Deposit expiry sweep task (marks stale PENDING deposits as EXPIRED after a configurable TTL, preventing ghost records).
- **Withdrawals** to Nigerian bank accounts. Tiered fee schedule (≤₦5k → ₦10; ₦5k–₦50k → ₦25; >₦50k → ₦50) plus 7.5% Flutterwave VAT. Fee is computed dynamically via `fee_calculator` rather than hardcoded.
- **Bank account management** with Fernet encryption at rest and a blind index for safe lookups — no plaintext account numbers ever stored.
- Webhook idempotency table (`WalletWebhookLog`) so duplicate Flutterwave events are safely ignored.
- Background reconciliation task: compares ledger balance with Flutterwave's records and fires alerts on mismatch.
- `HAS_FLUTTERWAVE_ACCOUNT` flag for running in mock mode during development.

---

### 3. `crypto` — Cryptocurrency Trading

The largest and most complex domain. Full lifecycle implementation for five operations against the Busha Business API (custody layer):

**Buy (NGN → Crypto)**
- User quotes NGN amount, receives a rate (CoinGecko spot + buy margin)
- Quote is locked for a configurable TTL
- PIN authorization required before execution
- Margin revenue tracked per transaction

**Sell (Crypto → NGN)**
- User specifies crypto amount, receives NGN at sell rate (spot + sell margin)
- Same PIN authorization flow

**Swap (Crypto → Crypto)**
- Cross-asset swap via USDT bridge (via Busha)
- `swap_rate` column tracks the effective cross-rate shown to user
- `to_asset_rate` and `to_crypto_amount` stored for full audit trail

**Send (Crypto → External Address)**
- Network selection (BTC, ERC-20, TRC-20)
- `recipient_address` and `blockchain_hash` persisted
- `confirmations` counter updated by the confirming-tx polling task

**Receive (External → JhinxPay)**
- Omnibus custodial model: users share one master wallet address per asset-network
- Each user gets a unique memo tag (e.g. `JX-00042`) to route deposits
- Deposit monitor polls Busha webhooks and routes by memo to the correct user's ledger

**Admin controls:**
- Global and per-asset margin configuration
- Per-operation fee schedules (buy/sell/swap/send/receive fee junction tables)
- Fee change scheduler (schedule a fee change to take effect at a future time)
- Per-asset transaction limits
- Asset status management (activate/deactivate assets)
- Analytics endpoints (volume, revenue, margin breakdown)
- Rate history with full audit trail

**Background tasks (all asyncio, all configurable via env flags):**
- `rate_refresh_task` — pulls live CoinGecko rates on a schedule
- `transaction_executor_task` — executes queued AUTHORIZED transactions
- `deposit_monitor_task` — polls Busha for incoming deposits
- `confirming_monitor_task` — polling fallback for CONFIRMING transactions
- `stale_authorized_task` — cleans up AUTHORIZED rows whose quote expired
- `stale_pending_authorization_task` — cleans up crash-before-PIN rows

Supported assets seeded: BTC (Bitcoin Network), ETH (ERC-20), USDT (TRC-20 + ERC-20).

---

### 4. `giftcards` — Gift Card Buy & Sell (v2)

Rebuilt the gift card domain from the ground up on top of the Prestmit API:

**Sell side (carry-over from v1, now in domain structure):**
- User submits gift card image; admin reviews and approves/rejects
- Sell rates synced from Prestmit every 6h via background task
- `HAS_PRESTMIT_ACCOUNT` flag for mock provider fallback

**Buy side (new in v2):**
- Full catalog from Prestmit: `GiftCardBuyCategory`, `GiftCardBuyProduct`, `GiftCardBuyProductRegion`, `GiftCardBuyCountry`
- Buy catalog synced from Prestmit every 12h via background task
- Two-phase atomic buy flow: debit wallet → call Prestmit → confirm delivery
- Platform margin applied on top of Prestmit buy price
- Webhook processor for delivery status callbacks
- **Stale intent recovery task** — refunds if Phase 1 (wallet debit) succeeded but Prestmit was never called (crash recovery)
- **Buy status sweep task** — polls Prestmit for PENDING rows whose webhook never arrived
- `GiftcardUserPref` model for per-user favorites and notes

Addressed a critical vulnerability in idempotency checking (potential double-spend on retry).

---

### 5. `gamepoints` — In-Game Top-Ups (v2)

Built the entire game top-up domain from scratch against the DAGAMERS provider API:

- Catalog: `Provider`, `InternalCategory`, `Game`, `TopUpVariant`
- Background catalog sync from DAGAMERS (default every 6h via APScheduler)
- NGN/USD pricing sourced from live USDT `jhinxpay_buy_rate` (staleness-guarded, falls back to env-configured rate)
- Per-game saved player profiles
- Webhook log for order status callbacks (`GamepointWebhookLog`)
- Isolated refund service for failed orders
- Publish/unpublish per game variant

Migrated from the legacy UniPin/SmileOne provider to DAGAMERS with zero downtime (feature-flagged via `HAS_DAGAMERS_ACCOUNT`).

---

### 6. `kyc` — Tiered KYC System (v2)

Designed and built a three-tier KYC system:

| Tier | Verification | Provider |
|------|-------------|----------|
| 0 → 1 | Email + Phone (server-side) | — |
| 1 → 2 | NIN + selfie face match | QoreID (async webhook) |
| 2 → 3 | BVN consent flow | Flutterwave / iGree (async two-step) |

New models introduced:
- `KYCReviewDecision` — permanent, immutable audit trail of every admin action (approve / reject / resubmission request / note)
- `KYCResubmissionPolicy` — per-user, per-tier attempt counter with 3-attempt cap and lock
- `KYCBVNConsent` — state machine for the async iGree BVN consent flow (INITIATED → COMPLETED / FAILED / EXPIRED)

Admin review features: approve, reject (with mandatory reason), request resubmission, view full decision history, fast-lookup queue (`pending_kyc_queue`). KYC tiers define daily/monthly/single-transaction limits enforced across all transaction types.

---

### 7. `support` — AI-Powered Customer Support

Built a full AI-first support system with live human escalation:

**AI flow:**
- LLM: Groq (primary, fast inference) with Google Gemini as fallback
- RAG: custom `RAGRetriever` using Gemini Embedding 2 (3072D → 768D via MRL reduction) + pgvector cosine similarity search
- Knowledge base: `KnowledgeBaseDocument` table with vector embeddings, ingested from markdown files in `support_data/`
- Confidence scoring on every AI response; low-confidence responses trigger escalation

**Escalation:**
- User-triggered, AI-triggered (low-confidence / negative feedback / high-severity), or timeout-based
- `Escalation` table tracks queue position, assigned agent, full timeline (initiated → assigned → connected → completed)
- `SupportMessageFeedback` for thumbs-up/thumbs-down on AI replies

**Real-time:**
- Socket.IO for agent ↔ user live chat (Redis pub-sub for multi-worker)
- `requires_user_action` and `user_actions` fields persisted on system messages (action buttons survive reload)

**Anonymous support:**
- Full ticket flow without requiring login (session-ID-based)
- Optional email/name capture for escalation handoff

**Attachment storage:**
- Cloudflare R2 (S3-compatible via `aioboto3`), AWS S3, or local filesystem
- File tracking: UUID key, SHA256 checksum, storage provider, expiry

Ticket categories: `account_identity`, `crypto_transactions`, `giftcards`, `game_points`, `payments_wallet`, `other`.

---

### 8. `notifications` — Multi-Channel Notification Dispatch

Built a provider-factory notification system:

- **FCM push** (Firebase, via `firebase-admin`)
- **Email** (SMTP/Hostinger via `aiosmtplib`)
- **SMS** (Termii)
- **In-app** (stored in `notifications` table)
- **WebSocket** (Socket.IO real-time delivery)

Admin broadcast system with priority levels and audience scoping. Per-user notification preferences. Device token lifecycle management. Fan-out from platform/system notifications to per-user notification rows on dispatch. Notifications domain respects per-user preferences before dispatching.

---

### 9. `influencer` — Referral Campaign System

Designed and implemented a full influencer referral system:

- Campaign lifecycle: DRAFT → ACTIVE → FROZEN → COMPLETED
- Configurable bonus: fixed NGN or percentage of transaction spread
- Qualifying transaction types: `CRYPTO_BUY`, `GIFTCARD_SELL`, or both
- Per-campaign referral codes (unique per campaign, same code can appear in a new campaign)
- `ReferralBonus` has a unique guard on `(user_id, campaign_id, tx_type)` to prevent double-crediting
- `bonus_tx_count` controls whether the influencer earns on first qualifying tx only or first of each type

**Influencer portal:**
- Separate JWT sessions (`InfluencerLoginSession`)
- 6-digit auth key system
- Performance dashboard (signups, conversions, bonus earned)

**Admin:**
- Full campaign CRUD with status transitions
- Influencer creation with auto-generated referral codes derived from name
- Per-influencer performance breakdown
- Bonus rule configuration

Background task: `start_campaign_maintenance_task` — hourly job that auto-ends campaigns past their `ends_at` date.

---

### 10. `ledger` — Double-Entry Accounting for Crypto

Built a double-entry ledger to track all crypto balances with full auditability:

- `LedgerAccount` — per-user, per-asset account with `balance`, `available`, `locked`, `reserved` columns
- `LedgerEntry` — every debit/credit recorded as `from_account → to_account` with amount and asset
- `ReconciliationEntry` — periodic comparison of ledger total liability vs. Busha on-chain balance

Background reconciliation task runs hourly, computes the difference, flags mismatches above a configurable threshold (default 0.001 BTC-equivalent), and fires email alerts to admin.

---

### 11. `audit` — Append-Only Audit Log

Built a comprehensive audit trail:

- `AuditLog` table: domain, action, status, actor_type, actor_id, resource_type, resource_id, `details` (JSON), `changes` (JSON), ip_address, device_fingerprint, correlation_id
- 2-year default retention (configurable via `AUDIT_RETENTION_DAYS`)
- Async processing (non-blocking write path)
- Redis caching for admin query results (60s TTL)
- Admin API: filtered queries by domain, actor, resource, date range, with CSV export

Wired audit events into crypto operations, support actions, KYC decisions, admin login/logout, and RBAC changes.

---

### 12. `transaction_security` — PIN Authorization

Built the PIN-based transaction authorization system:

- `TransactionAuthorization` table with status state machine: `pending_authorization → authorized → processing → confirming → completed / failed`
- `AuthAttempt` table (every PIN entry logged regardless of outcome)
- PIN hashing with Argon2id (time cost, memory cost, parallelism all configurable via env)
- 3-attempt maximum before lockout; 15-minute lockout duration
- Rate limiting: per-IP, per-user, and combined sliding 15-minute windows (Redis-backed)
- Transaction fingerprinting: HMAC over transaction fields + server secret to prevent replay/tampering

---

### 13. `feature_control` — Platform Feature Flags

Admin-controllable kill switches for every major platform feature:

- Pause any feature with an optional `expected_resume_at` timestamp
- **Auto-resume background task** — checks every minute and reactivates features whose expected resume time has passed
- Seedable default feature list (`app/db/seed_platform_features.py`) ensures all features exist on first deploy
- Used by all v2 domains to gate operations (e.g. crypto buy checks if the crypto feature is active before proceeding)

---

### 14. `admin_management` — RBAC for Admin Users

Introduced in November 2026 as the final major v2 domain:

- `AdminRole` — dynamic DB-backed roles (not hardcoded enum)
- `RolePermission` — many-to-many between roles and 100+ permission strings
- `AdminPermissionOverride` — per-admin grant/revoke overrides on top of role defaults
- `AdminOTPCode` — one-time codes for the admin invitation/activation email flow

**Permission catalogue** (`AdminPermission` enum): 14 modules × multiple actions = 100+ granular permissions covering dashboard, users, KYC, transactions, gift cards, support, rates, referral, analytics, notifications, feature controls, admin management, audit, and system.

Admin auth: separate JWT signing key, login via email + OTP, `bootstrap` endpoint for first superadmin. Status: `active` / `suspended`.

---

### 15. `user_analytics` — User & Transaction Analytics

Admin-facing analytics with:

- User metrics: registrations over time, KYC tier distribution, active users
- Transaction metrics: volume by type, revenue breakdown, success rate
- System logs: unified view across domains with search and filter
- Login device tracking (`UserLoginDevice`) with user-agent parsing

---

### 16. `platform_analytics` — Aggregate Platform Dashboards

Built five analytics routers:

- **Overview** — total users, transaction volume/revenue, growth rates
- **Crypto** — per-asset volume, margin revenue, operation breakdown
- **Gift Cards** — sell queue stats, buy volume, category breakdown
- **Game Points** — game/variant performance, DAGAMERS provider stats
- **Export** — CSV export for all analytics views

---

### 17. `system_health` — Infrastructure Monitoring

Built a lightweight self-hosted health monitoring system:

- `HealthSnapshot` — CPU, memory, disk usage sampled every 5 minutes via `psutil`
- `HealthIncident` — triggered when metrics cross degraded/critical thresholds (all configurable via env)
- Consecutive failure tracking with a configurable window
- 90-day snapshot retention (older snapshots pruned automatically)
- Admin dashboard endpoint with time-series data
- Email alerts to configured admin addresses on critical threshold breaches

---

### 18. `transaction` — Unified Transaction Orchestration

All transaction writes across all domains flow through a single `TransactionService`. This enforces a unified `transactions` table with an `operation_type` discriminator, consistent reference generation, idempotency key handling, and revenue/fee tracking in one place.

---

## Infrastructure & Cross-Cutting Work

### Socket.IO Real-Time Layer
Wrapped the FastAPI app with `python-socketio` and a Redis pub-sub adapter for multi-worker compatibility. Registered handlers for:
- Support chat (agent ↔ user live messaging, escalation queue updates)
- Real-time notification delivery

### Rate Limiting Middleware
Custom `RateLimitMiddleware` with path-specific overrides. Anonymous support endpoints get a tighter limit (30 req/hour) to prevent abuse. Gift card money-moving endpoints get their own limits.

### Background Task Architecture
Used `APScheduler` for periodic tasks and `arq` (Redis-backed async job queue) for deferred work. All long-running tasks are started at application startup and are individually feature-flagged via env vars.

### Error Handling Standardisation
Introduced a global exception handler with a consistent `{code, message, details}` JSON envelope, `AppError` base class, and proper CORS headers on all error responses. Replaced scattered `HTTPException` raises with typed application errors.

### Timezone Handling
Replaced all `datetime.now()` calls with `local_now_naive()` (WAT/Africa/Lagos) to fix timezone bugs that appeared after switching to PostgreSQL timestamps in production. Custom `_LocalTimezoneFormatter` for logging ensures timestamps are correct on both Windows (dev) and Linux/Docker (prod).

### Dependency Management
Resolved a critical `h11 / httpcore / httpx` version conflict that was blocking Docker builds. Pinned the full HTTP client stack (`httpx==0.27.2`, `httpcore==1.0.7`, `h11==0.14.0`, `websockets==14.1`, `uvicorn==0.32.1`) and documented all known conflict patterns in `.kiro/steering/python-dependencies.md`.

### Database Migrations
Maintained a linear Alembic migration chain across 118 migrations. Wrote merge migrations whenever feature branches created parallel heads. Established the migration naming convention (`YYYYMMDD_HHMM_description.py`) and added the migration guidelines to `.kiro/steering/alembic-migrations.md`.

### Docker & Deployment
Containerised the full stack (FastAPI + PostgreSQL + Redis). `start.sh` runs `alembic upgrade head` before starting Gunicorn. Configured the GitHub Actions deploy workflow (`.github/workflows/deploy.yml`).

---

## Key Technical Decisions

| Decision | Rationale |
|---|---|
| Unified `transactions` table | Avoids cross-table joins for the transaction history view; all operation types in one place with nullable columns for type-specific fields |
| Omnibus custodial crypto model | Busha Business API manages custody; users get a memo tag rather than individual addresses, reducing key management complexity |
| pgvector for RAG | Avoided a separate vector database; the existing PostgreSQL instance handles 768D cosine similarity search at this scale |
| Argon2id for PIN hashing | Resistant to GPU/ASIC brute-force; memory and time cost configurable without code changes |
| Redis pub-sub for Socket.IO | Enables horizontal scaling — multiple Gunicorn workers can all publish/subscribe to the same channels |
| Feature flags in DB | Allows ops team to pause features (e.g. crypto) without a deployment |
| `HAS_*_ACCOUNT` env flags | All third-party integrations (Flutterwave, Busha, Prestmit, DAGAMERS) can be run in mock mode locally without credentials |

---

## Migration Timeline Summary

| Month | Work |
|---|---|
| **Jul 2026** | First commit; initial codebase onboarding |
| **Aug 2026** | Docker setup, feature controls, referral/influencer system (full implementation + 3 PRs), support domain (AI chat, escalations, attachments, anonymous support, message feedback), notifications domain, device tokens |
| **Sep 2026** | Wallet domain v2 (Flutterwave deposits/withdrawals, bank account encryption), crypto domain (rates, margins, fee schedules, buy/sell/swap/send/receive), ledger domain (double-entry accounting), audit domain, transaction security (PIN auth), giftcards v2 (buy flow), KYC domain v2, system health domain |
| **Oct 2026** | Gamepoints v2, feature control hardening, production bug fixes across all domains (fee calculation, schema mismatches, timezone bugs, giftcard vulnerabilities, PIN flow, 2FA), transaction limits, public rate control endpoint, CoinGecko market data |
| **Nov 2026** | Admin RBAC (roles, permissions, overrides, OTP invitation), platform analytics, user analytics, system logs, broadcast fixes, revenue tracking, referral bonus management, production stability pass |
| **Dec 2026** | Bug fixes: giftcard rates in admin transaction detail, notification list, feature control pause logic, 500 errors sweep |
