# Portfolio — iDeliver

**Ebube · Product Engineer**

---

## Overview

iDeliver is a health-tech platform operating in Nigeria. It connects customers to licensed pharmacies for medication delivery, telemedicine consultations, and AI-powered prescription processing. Five user types — customers, pharmacies, delivery drivers, medical consultants, and internal admins — use the platform from a single backend and web application.

I had primary ownership of the backend API (NestJS, PostgreSQL) and the web application (Next.js). The work below reflects product and architecture decisions I made and shipped.

---

## 1. Split Payments Across Multiple Pharmacies

### The Problem

A customer's cart can contain items from multiple pharmacies. At checkout, the platform needs to route payment to the correct pharmacy for each item, the assigned driver for their delivery fee, and retain a platform fee — all in one transaction.

The naive approach (charging the customer multiple times) degrades conversion. Paystack supports split payments, but the split needs to be computed dynamically at checkout and enforced exactly when funds settle.

### What I Built

Designed and implemented a split payment architecture on top of Paystack:

- At checkout, the backend groups cart items by pharmacy, calculates each pharmacy's subtotal and the driver's share, and stores the split as a JSON map before calling Paystack.
- Paystack returns a checkout URL; the customer pays once.
- On successful payment, Paystack sends a signed webhook. The backend verifies the cryptographic signature, then uses the stored split map to confirm orders, decrement stock, create deliveries, and trigger driver assignment — all from that single event.
- Funds are routed to each pharmacy's Paystack subaccount, the driver's account, and the platform simultaneously, with no manual reconciliation.

For payouts, I added an admin approval gate: pharmacies, consultants, and drivers accumulate earnings but can't withdraw automatically. Withdrawal requests go to the admin dashboard. Approval triggers a Paystack bank transfer; rejection returns the request to the queue. This prevents any automated payout without human oversight and reduces fraud risk.

**Impact:** Customers check out once, regardless of how many pharmacies are in their cart. Pharmacies and drivers receive their earnings directly. The platform retains its fee automatically, with no post-transaction splits or disputes.

**Tech:** NestJS payment module, Paystack API, webhook signature verification (HMAC-SHA512), PostgreSQL for split storage and audit trail, BullMQ for async processing.

---

## 2. Health Record Access Control

### The Problem

Consultations generate medical records. A patient might see multiple consultants over time, building a health history. But making all past records visible to any consultant is a privacy violation — a consultant treating a minor injury shouldn't automatically see unrelated psychiatric or sexual health records from a different provider.

The regulatory and ethical standard is explicit consent before access.

### What I Built

Built a request-approve-audit access control model for health records:

- A consultant sees only the record they created during the current consultation.
- To view a patient's historical records, the consultant submits an access request.
- The patient receives a push notification and an in-app alert, reviews the request, and approves or denies.
- On approval, the consultant gains time-limited read access to past records.
- Every event — record creation, finalization, access request, approval, view, download — is written to an append-only audit log that is never updated or deleted.

The audit log exists as both a compliance artifact and a trust signal. If a patient asks "who has seen my records?" the platform can answer definitively.

**Impact:** Patients control who sees their medical history. Consultants can still request records when clinically necessary, but access is never implicit. The append-only log makes the system auditable by regulators.

**Tech:** Health record module with status lifecycle (draft → finalized), access request table, append-only audit log table, real-time notifications via Socket.io, NestJS guards enforcing access checks at the route level.

---

## 3. AI-Powered Prescription Processing

### The Problem

Customers in Nigeria often have physical prescriptions from an in-person doctor visit but want to order the medications online. Manually typing drug names from a handwritten prescription is error-prone and slow. Pharmacies can't match the prescription to their inventory without structured data.

Manual prescription review by pharmacy staff creates a bottleneck — every prescription requires human attention before an order can proceed.

### What I Built

Integrated a Groq vision model (Qwen 2.5 VL) to extract structured data from prescription images:

- A customer uploads a photo of their prescription.
- The backend base64-encodes the image and sends it to the vision model with a structured prompt requesting drug names, dosages, quantity, prescribing doctor, patient name, date, and a confidence score (0–1).
- The model returns validated JSON, which is stored in the database.
- The extracted drugs are matched against the requesting pharmacy's inventory, surfacing "add to cart" suggestions.
- If the confidence score is below a threshold, the prescription is flagged for manual pharmacy review; otherwise it auto-approves.

Also built an inventory onboarding flow using the same model: a pharmacy photographs their stock or an invoice, the model extracts product names, categories, prices, and quantities, and bulk-creates them as listed products. A pharmacy can onboard 50+ products from two or three photos instead of manual data entry.

**Impact:** Customers submit prescriptions in under 10 seconds. Pharmacies see structured, matchable data instead of a photo they have to interpret manually. The inventory scan cut pharmacy onboarding time from hours to minutes.

**Tech:** Groq API (qwen/qwen3.8-27b vision model), NestJS AI module, Cloudflare R2 for image storage, prescription matching service, confidence threshold logic.

---

## 4. Data-Driven Permission System for Admins

### The Problem

The platform has multiple admin roles: a finance admin reviewing payouts, an operations admin approving pharmacy applications, a support admin handling tickets. The initial design hardcoded role checks in the backend — every new role or permission change required a code deployment.

As the team grew, the need for custom roles (e.g., a read-only auditor, a regional operations lead with scoped permissions) made the hardcoded approach unworkable.

### What I Built

Replaced hardcoded roles with Attribute-Based Access Control (ABAC) using CASL:

- Each admin account stores a JSON array of permission objects: `{action, subject}` (e.g., `{action: "approve", subject: "Pharmacy"}`).
- Every admin route is protected by both a role guard (admin only) and a permission guard that checks whether the requesting admin's ability includes the required action-subject pair.
- A Super Admin with the single permission `{action: "manage", subject: "all"}` bypasses every check (wildcard).
- Five default permission templates are seeded at startup (Super Admin, Finance Admin, Operations Admin, Support Admin, Read-Only Admin).
- New roles are created by composing a set of permissions and saving them — no code change, no deployment.

On the web side, I built a visual permission editor: a matrix table of all action × subject combinations with checkboxes. An admin can apply a template or toggle individual permissions. The UI mirrors backend enforcement — buttons and links are hidden or disabled for permissions the admin lacks.

**Impact:** New admin roles are created in minutes by editing data, not code. The business can respond to organizational changes (new team, new compliance requirements) without engineering work. The permission system scales as the team grows.

**Tech:** CASL 7 for ABAC evaluation, NestJS permission guard, permission templates table, admin dashboard with matrix UI (Radix UI + React Hook Form), mirrored enforcement on backend and frontend.

---

## 5. Real-Time Driver Assignment with Fallback

### The Problem

After payment, an order needs a driver. The platform has a pool of available drivers, but they're distributed geographically and may decline a delivery for any number of reasons (too far, low payout, already committed to another order).

The first implementation sent one push notification to the nearest driver and waited. If that driver didn't respond, the order sat in limbo until an admin manually intervened.

### What I Built

Built a priority-queue driver assignment service with automatic retries:

- After payment confirms, the service queries for available drivers near the pharmacy's GPS coordinates, sorted by proximity.
- Each driver in the queue receives a push notification and a real-time socket event.
- Drivers can accept or decline via the mobile app. The first to accept is assigned; the others' offers are expired.
- If no driver accepts within a configurable timeout (default: 2 minutes), the assignment service retries with the next set of candidates.
- If the queue is exhausted, a system failure record is logged and a cron job retries the assignment on a schedule.
- Admins can manually trigger reassignment from the dashboard, which re-runs the service with a fresh queue.

All stages — requests sent, declines, accepts, timeouts — are logged to a `driver_requests` table so the platform has a full audit trail of why a delivery was or wasn't assigned.

**Impact:** Most deliveries assign automatically within seconds. If the first driver declines, the system moves to the next candidate without human intervention. Admins only get involved when the entire queue is exhausted, which is rare. The fallback mechanism eliminated the "stuck order" problem.

**Tech:** NestJS delivery module, driver assignment service with GPS proximity query (PostGIS), BullMQ for retry queue, real-time push via Expo Push Notifications and Socket.io, cron job for periodic retries, admin dashboard manual reassignment UI.

---

## Other Work

Beyond the features above, I built:

- **Full-stack authentication** — passwordless OTP for customers and providers (sent via email/SMS), password login for admins, Google OAuth, JWT with refresh token rotation.
- **Telemedicine consultation lifecycle** — booking, payment, auto-assignment to consultants, real-time chat, video calls (Agora RTC), AI-generated consultation summary (Groq text model → PDF).
- **Five web portals in one app** — customer store, pharmacy dashboard, consultant dashboard, driver dashboard, admin dashboard, all from a single Next.js codebase with shared components and isolated auth.
- **Provider onboarding pipeline** — multi-step verification for pharmacies, consultants, and drivers, with document uploads (Cloudflare R2), admin review UI, and automated approval emails.
- **Real-time delivery tracking** — drivers stream GPS location via Socket.io; customers see the driver's position update on a map as the delivery progresses.
- **Admin analytics dashboard** — platform-wide metrics (orders, revenue, user counts, consultation stats) with time-range filters.

**Tech stack:** NestJS, PostgreSQL (Prisma ORM), Redis (BullMQ), Next.js 15 (App Router), React 19, TanStack Query, Zustand, Tailwind CSS, Radix UI, Docker Compose for local dev and deployment.

---

## What This Experience Taught Me

The technical work was straightforward — integrate an API, wire up a webhook, build a UI. The harder part was making product decisions under constraints:

- Choosing explicit access requests over implicit record sharing for health data, knowing it adds friction but is the only defensible design from a privacy perspective.
- Designing the split payment system to be deterministic and auditable from day one, anticipating disputes before they happened.
- Building the driver assignment fallback even though the happy path works most of the time, because a stuck order is an existential UX failure.
- Replacing hardcoded admin roles with data-driven permissions, which cost more upfront but let the business scale without engineering dependencies.

The platform went from zero to production serving five user types, end-to-end from browsing to doorstep delivery and video consultation. All of the features described above are live.

---

*All work is proprietary to iDeliver. This document describes design decisions and outcomes, not implementation details.*
