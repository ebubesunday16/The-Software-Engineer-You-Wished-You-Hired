# Backend Contribution Journal — GGECL LMS

**Project:** GGECL Learning Management System — Backend API  
**Stack:** NestJS · TypeScript · PostgreSQL (Prisma ORM) · Redis · BullMQ · Socket.IO · Docker  
**Live domain:** `lms-services.ggecl.com`

---

## Overview

I designed and built the entire backend for the GGECL LMS platform from the ground up. This includes the database schema, all API modules, real-time infrastructure, background job processing, payment integration, file storage, and production deployment pipeline.

The system serves four roles — **Super Admin**, **Admin**, **Instructor**, and **Student** — with scoped access across every feature.

---

## Database Design (Prisma + PostgreSQL)

Designed a relational schema of 40+ tables covering every domain in the platform. Key design decisions:

- **Denormalised progress tracking** — `CourseProgress` stores a computed summary (percent complete, total time, completed lessons) alongside `LessonProgress` rows, keeping dashboard queries to single-row lookups instead of live aggregations.
- **High-water mark video progress** — `watchedSeconds` only ever increases, making progress pings idempotent and safe to call repeatedly from the video player.
- **XP ledger with idempotency guard** — `XPLedger` has a `@@unique([studentId, lessonId])` constraint ensuring XP is awarded at most once per lesson regardless of how many times the endpoint is called.
- **Price snapshots at checkout** — `OrderItem.priceAtPurchase` and `Order.exchangeRateSnapshot` lock pricing at purchase time, decoupling historical revenue data from future course price changes.
- **Soft-delete for chat members** — `ChatMember.removedAt` preserves message history when a user is removed from a chat room.
- **Flexible activity system** — `Activity` uses a JSON `metadata` field alongside a typed `ActivityType` enum, covering 30+ notification types without schema changes for each one.

---

## Modules Built

### Authentication (`/api/auth`)
Integrated **better-auth** for session-based authentication with cookie handling. Configured CORS for the production frontend (`lms.ggecl.com`) and local dev. Set up global `ValidationPipe`, a custom `PrismaExceptionFilter` for database error mapping, and Swagger documentation at `/api-docs`.

### Users (`/api/users`)
Full user management with role-based access. Separate `StudentProfile` and `InstructorProfile` models linked to the core `User`. Instructor profiles carry social links, areas of expertise, and teaching categories. Student profiles carry learning goals, matric number, and XP/streak data.

### Courses (`/api/courses`)
Complete course lifecycle management:
- Hierarchical curriculum structure: Course → Section → Lesson → Material
- Material types: `VIDEO`, `PDF`, `AUDIO`, `LINK`, `TEXT`
- Tiered visibility: unauthenticated users get outline-only curriculum; enrolled students and instructors get full detail including materials
- Course status workflow: `DRAFT` → `PUBLISHED` → `ARCHIVED`
- Three certification tiers: `NORMAL`, `PROFESSIONAL`, `ADVANCED`
- Automatic `totalDuration` resync on lesson create/update/delete
- Cursor-based pagination with filtering by level, certification, tags, price range, and full-text search across title, description, and tags

### Enrollment (`/api/enrollments`)
- Student self-enrollment with published-course guard
- Admin single and **bulk enrollment** with per-student success/failure reporting
- Enrollment count endpoint scoped by course, instructor, or platform-wide

### Progress (`/api/progress`)
One of the most complex modules:
- Periodic **video player ping** endpoint (`PATCH /progress/lessons/:lessonId`) storing high-water mark watched seconds
- Auto-completion at 80% watched; manual completion endpoint also available
- **Sequential lesson locking** — a lesson is locked until the previous reaches 90% watched (preview lessons and first lessons are always unlocked)
- **Learning streak** tracking: current streak, longest streak, total active days — streak auto-corrects on read if the student missed yesterday
- **XP system** with 10 levels (0–9): 45 XP per completed lesson, non-linear XP thresholds up to 3,750 cumulative XP, capped at level 9
- **Daily watch time bucketing** for weekly/monthly/all-time analytics
- Student dashboard endpoint returning stats, streak, weekly activity, and all course progress summaries in one call
- Instructor and admin watch-time analytics with per-course and per-student breakdown

### Storage (`/api/storage`)
Server-side **presigned URL generation** for Cloudflare R2 (S3-compatible). The backend never handles raw file bytes — it validates MIME type and file size, then issues a short-lived signed PUT URL for direct client-to-R2 upload. Covers seven upload categories (course images, videos, lesson materials, avatars, assignment files, course badges, chat attachments) with per-category size and type constraints.

### Reviews (`/api/reviews`)
One review per student per course. Instructors can reply once per review. Submitting or editing a review recomputes the course's aggregated `totalRating` and `totalStar` fields. Activity notifications fire to the instructor on new review and to the student on instructor reply.

### Activity / Notifications (`/api/activity`)
Platform-wide notification system with 30+ typed activity events covering enrollment, course lifecycle, cart/wishlist actions, achievements, chat events, assignment grading, quiz results, support tickets, and admin announcements. Each activity carries optional course linkage and a flexible JSON metadata payload.

### Achievements (`/api/achievements`)
Defined 13 achievement keys split across student and instructor roles:
- **Student:** Goal Crusher, Overachiever, First Step, Course Collector, Streak Champion, Quick Learner, Dedicated Learner, Review Writer
- **Instructor:** Graduation Maker, Fan Favorite, Prolific Creator, Mentor, Top Rated

Achievements are repeatable (tracked by count) and trigger activity notifications when unlocked.

### Assignments (`/api/assignments`)
Instructor-created assignments scoped to a course:
- File attachment support via presigned URLs
- Due date enforcement with optional late submission toggle
- Student submission with file attachments and a note field
- Instructor grading with score, resolved grade (%), and feedback
- Activity notifications on creation, submission, and grading

### Quizzes (`/api/quizzes`)
Per-section quizzes with multiple-choice questions:
- Configurable pass mark (percentage)
- One attempt per student per quiz (enforced at the DB level with `@@unique`)
- Per-answer correctness stored for fast stats queries
- Activity notifications to instructor on attempt, to student on result

### Chat (`/api/chat`) + Real-time (WebSocket)
Full real-time chat using **Socket.IO**:
- Two room types: `CLASSROOM` (all enrolled students + instructor) and `GROUP` (curated subset, gradeable)
- Features: message replies, emoji reactions (8 types), `@mentions`, file attachments, message pinning, soft-delete with role-labelled deletion reason
- Group grading with optional rubric breakdown items
- Activity notifications for room membership changes, mentions, grading, and admin assignment
- Nginx configured to pass WebSocket upgrade headers with 2-hour read/send timeout for the live subdomain

### Checkout & Payments (`/api/checkout`)
Dual-gateway payment system:
- **Stripe** for USD payments
- **Paystack** for NGN payments
- Exchange rate configuration (admin-managed, stored as a singleton) with snapshot at purchase time
- Promo code system: percentage or flat discount, currency lock, usage limits, expiry
- Order model with full currency conversion tracking (`chargedAmount`, `chargedCurrency`, `exchangeRateSnapshot`)
- Webhook handlers for payment confirmation

### Currency (`/api/currency`)
Admin endpoint to set and retrieve the USD→NGN exchange rate. Rate is stored with an audit trail of who updated it and when.

### Transactions (`/api/transactions`)
Transaction history with order status, payment gateway details, and raw webhook payload storage for debugging.

### Certificates (`/api/certificates`)
On-demand PDF certificate generation using **pdf-lib** and **@pdf-lib/fontkit**:
- Three certificate tiers tied to course `CertificationType`
- Generated PDFs stored in Cloudflare R2
- QR code embedded in the certificate using **qrcode**
- One certificate per student per course (idempotent — re-requesting returns the existing PDF)

### Live Sessions (`/api/livekit`)
Live video session management using **LiveKit**:
- Instructor creates scheduled sessions attached to a course
- Session statuses: `SCHEDULED` → `LIVE` → `ENDED` / `CANCELLED`
- Served via `live.ggecl.com` (separate nginx virtual host proxying to the LiveKit container)

### Scheduling (`/api/scheduling`)
Cron-based job scheduling using **@nestjs/schedule** for tasks like streak resets and status transitions.

### Cumulative Grades (`/api/cumulative-grade`)
Aggregate grade calculation across assignments and quizzes for a student in a course.

### Admin Dashboard (`/api/admin-dashboard`)
Platform-wide analytics for admins: user counts, enrollment trends, revenue, course performance, and activity summaries.

### Instructor Dashboard (`/api/instructor-dashboard`)
Per-instructor analytics: course performance, student watch time, enrollment counts, assignment/quiz stats, and revenue.

### Support Tickets (`/api/support-ticket`)
User-submitted tickets with category (`BILLING`, `TECHNICAL`, `COURSE_ISSUE`, `ACCOUNT`, `OTHER`), priority, and status workflow (`OPEN` → `IN_PROGRESS` → `RESOLVED`). Admins can add internal notes and mark tickets resolved. Auto-generated ticket numbers (e.g. `TKT-001`).

### Search (`/api/search`)
Full-text search across courses using a Postgres index on `title` and `description`, with tag-based filtering.

### Wishlist & Cart (`/api/wishlist`, `/api/cart`)
Standard wishlist and shopping cart with activity notifications on item add and wishlist-to-cart transitions.

---

## Infrastructure & Deployment

### Docker
Multi-service Docker setup:
- **app** — NestJS application container (built from the project Dockerfile)
- **redis** — Redis 7 Alpine with password auth and health check; used by BullMQ for job queues

### Nginx
Configured as a reverse proxy for two domains:
- `lms-services.ggecl.com` → NestJS app on port 3000, with WebSocket upgrade headers and 100MB upload limit
- `live.ggecl.com` → LiveKit container on port 7880, with 2-hour proxy timeouts for sustained video sessions
- Both domains enforce HTTPS via Let's Encrypt with HTTP→HTTPS redirect

### CI/CD (GitHub Actions)
Automated deployment pipeline on push to `main`:
1. SSH into the VPS
2. `git pull origin main`
3. `docker compose down && docker compose up -d --build`

### Background Jobs (BullMQ + Redis)
Queue-based job processing for async tasks (email delivery, activity creation, achievement checks).

### Email (Resend)
Transactional email via the **Resend** SDK, abstracted into a dedicated `EmailModule`.

---

## API Documentation

Swagger UI auto-generated and served at `/api-docs` using `@nestjs/swagger`. All DTOs are annotated for complete request/response documentation.

---

## Key Libraries Used

| Library | Purpose |
|---------|---------|
| `@nestjs/*` | Framework, config, scheduler, Swagger, WebSockets |
| `prisma` + `@prisma/client` | ORM and database client |
| `better-auth` | Authentication and session management |
| `@aws-sdk/client-s3` + `s3-request-presigner` | Cloudflare R2 (S3-compatible) presigned URLs |
| `stripe` | USD payment processing |
| `bullmq` + `ioredis` | Background job queues |
| `livekit-server-sdk` | Live video session token generation |
| `pdf-lib` + `@pdf-lib/fontkit` | Certificate PDF generation |
| `qrcode` | QR codes embedded in certificates |
| `resend` | Transactional email |
| `socket.io` | Real-time chat via WebSockets |
| `class-validator` + `class-transformer` | DTO validation and transformation |
