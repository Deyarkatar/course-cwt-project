# Implementation Blueprint

## 1. Final Module Boundaries

The codebase should be organized by business capability, not by framework default folders alone.

### Presentation Layer

- `app/[locale]/(public)/...` for localized marketing, catalog, and profile pages.
- `app/[locale]/(auth)/...` for locale-aware sign-in and registration pages.
- `app/[locale]/(dashboards)/...` for protected dashboard shells.
- `app/api/...` only for external callbacks, webhooks, internal jobs, and health checks.

### Domain Feature Modules

- `features/auth` for sessions, identity, and role checks.
- `features/localization` for locale resolution, message loading, and slug normalization.
- `features/catalog` for courses, categories, instructor profiles, and public discovery.
- `features/revisioning` for course revisions, lesson revisions, cloning, and publication snapshots.
- `features/enrollment` for enrollments, lesson progress, and access checks.
- `features/payments` for checkout creation, payment verification, and webhook reconciliation.
- `features/finance` for ledgers, payout batches, settlements, transfers, and refunds.
- `features/moderation` for instructor approvals, revision review, publication, suspension, and archival.
- `features/email` for outbound delivery of auth and platform emails.
- `features/notifications` for internal events and outbound delivery.
- `features/audit` for append-only actor and event logging.

### Shared Infrastructure

- `lib/server` for server-only utilities, auth helpers, and data access wrappers.
- `lib/domain` for pure business rules such as commission, hold windows, and workflow transitions.
- `prisma/` for the database schema and migrations.
- `components/` for shared UI primitives and layout building blocks.

## 2. Final Route Tree

### Public Routes

- `/{locale}`
- `/{locale}/courses`
- `/{locale}/courses/[slug]`
- `/{locale}/categories`
- `/{locale}/categories/[slug]`
- `/{locale}/instructors`
- `/{locale}/instructors/[slug]`
- `/{locale}/search`
- `/{locale}/about`
- `/{locale}/how-it-works`
- `/{locale}/pricing`
- `/{locale}/faq`
- `/{locale}/contact`
- `/{locale}/terms`
- `/{locale}/privacy`
- `/{locale}/refund-policy`
- `/{locale}/instructor-policy`
- `/{locale}/apply-to-teach`

### Auth Routes

- `/{locale}/auth/sign-in`
- `/{locale}/auth/sign-up`
- `/{locale}/auth/forgot-password`
- `/{locale}/auth/reset-password`
- `/{locale}/auth/verify-email`

### Student Dashboard

- `/{locale}/dashboard/student`
- `/{locale}/dashboard/student/courses`
- `/{locale}/dashboard/student/courses/[courseId]`
- `/{locale}/dashboard/student/progress`
- `/{locale}/dashboard/student/orders`
- `/{locale}/dashboard/student/orders/[orderId]`
- `/{locale}/dashboard/student/refunds`
- `/{locale}/dashboard/student/settings`

### Instructor Dashboard

- `/{locale}/dashboard/instructor`
- `/{locale}/dashboard/instructor/applications`
- `/{locale}/dashboard/instructor/profile`
- `/{locale}/dashboard/instructor/courses`
- `/{locale}/dashboard/instructor/courses/new`
- `/{locale}/dashboard/instructor/courses/[courseId]/revisions`
- `/{locale}/dashboard/instructor/courses/[courseId]/revisions/[revisionId]/edit`
- `/{locale}/dashboard/instructor/earnings`
- `/{locale}/dashboard/instructor/payouts`

### Reviewer Dashboard

- `/{locale}/dashboard/reviewer`
- `/{locale}/dashboard/reviewer/revisions/[revisionId]`
- `/{locale}/dashboard/reviewer/notes`

### Admin Dashboard

- `/{locale}/dashboard/admin`
- `/{locale}/dashboard/admin/instructors`
- `/{locale}/dashboard/admin/revisions/[revisionId]`
- `/{locale}/dashboard/admin/courses`
- `/{locale}/dashboard/admin/publish`
- `/{locale}/dashboard/admin/categories`
- `/{locale}/dashboard/admin/users`
- `/{locale}/dashboard/admin/audit-logs`
- `/{locale}/dashboard/admin/settings`

### Finance Dashboard

- `/{locale}/dashboard/finance`
- `/{locale}/dashboard/finance/payments`
- `/{locale}/dashboard/finance/refunds`
- `/{locale}/dashboard/finance/payouts`
- `/{locale}/dashboard/finance/payouts/[batchId]`
- `/{locale}/dashboard/finance/settlements/[settlementId]`
- `/{locale}/dashboard/finance/ledger`
- `/{locale}/dashboard/finance/adjustments`

### Integration Routes

- `app/api/webhooks/fib/payment/route.ts`
- `app/api/webhooks/fib/refund/route.ts`
- `app/api/webhooks/[provider]/payment/route.ts`
- `app/api/webhooks/[provider]/refund/route.ts`
- `app/api/callbacks/fib/payment/route.ts`
- `app/api/callbacks/[provider]/payment/route.ts`
- `app/api/jobs/payouts/route.ts`
- `app/api/jobs/reconcile-payments/route.ts`
- `app/api/jobs/reindex-catalog/route.ts`
- `app/api/health/route.ts`
- `app/api/ready/route.ts`

## 3. Final Database Entity List

### Identity And Access

- `User`
- `Role`
- `UserRole`
- `Session`
- `AuthToken`
- `AuditLog`

### Instructor Onboarding And Profiles

- `InstructorApplication`
- `InstructorProfile`
- `InstructorProfileTranslation`
- `InstructorProfileSlugHistory`

### Catalog And Revisioning

- `Category`
- `CategoryTranslation`
- `Course`
- `CourseRevision`
- `CourseRevisionTranslation`
- `CourseRevisionAsset`
- `CoursePublication`
- `CourseRevisionStatusHistory`
- `LessonRevision`
- `LessonRevisionTranslation`

### Commerce And Learning

- `Order`
- `OrderItem`
- `Payment`
- `PaymentWebhookEvent`
- `PaymentReconciliationRecord`
- `Refund`
- `Enrollment`
- `LessonProgress`
- `Certificate`

### Finance

- `LedgerTransaction`
- `LedgerLine`
- `PayoutBatch`
- `PayoutSettlement`
- `PayoutTransferProof`
- `PayoutItem`
- `BalanceSnapshot`

### Notifications

- `Notification`
- `NotificationDelivery`

## 4. Final Status And State Machine Summary

### Course Lifecycle

- `ACTIVE`
- `SUSPENDED`
- `ARCHIVED`

### Course Revision Workflow

- `DRAFT`
- `SUBMITTED`
- `UNDER_REVIEW`
- `CHANGES_REQUESTED`
- `APPROVED`
- `PUBLISHED`
- `REJECTED`
- `RETRACTED`
- `ARCHIVED`

### Order State

- `PENDING`
- `PAID`
- `REFUND_REQUESTED`
- `REFUNDED`
- `CHARGEBACK`
- `CANCELLED`

### Payment State

- `CREATED`
- `AWAITING_PAYMENT`
- `AUTHORIZED`
- `CAPTURED`
- `FAILED`
- `EXPIRED`
- `REFUNDED`
- `CHARGEBACK`

### Payout Settlement State

- `QUEUED`
- `PROCESSING`
- `SETTLED`
- `FAILED`
- `REVERSED`

### Instructor Application State

- `PENDING`
- `APPROVED`
- `REJECTED`
- `SUSPENDED`

## 5. Final Finance Flow Summary

1. The student pays the platform through FIB or another approved provider.
2. The server verifies the webhook or callback and marks the payment captured.
3. The platform recognizes the platform commission as revenue and records the instructor share as an internal payable balance.
4. The payable balance stays on hold until the refund window and payout hold rules are satisfied.
5. Finance releases the payable balance through a manual settlement or a batch settlement.
6. The settlement is recorded in the ledger and linked to proof of transfer.
7. If a refund or chargeback occurs later, the ledger posts reversing entries and the instructor balance becomes negative or reserved until future earnings offset it.
8. Reporting views derive from the ledger and settlement records, not from UI state.

## 6. Final Auth And Authorization Boundaries

- Authentication is server-side and session-based or token-based through server-controlled flows.
- Role checks happen on every protected action on the server.
- Client-side role checks are only for UX hints and never for security.
- Instructor content ownership, course ownership, order ownership, and payout ownership must be checked in addition to role checks.
- Reviewer authority ends at review actions and change requests.
- Admin authority covers final moderation and publication.
- Finance authority covers settlement, refunds, payout release, and ledger reconciliation.
- Super admin access is reserved for emergency governance and audit-visible overrides.

## 7. Final Public SEO Content Rules

- Only approved and published course revisions are indexable.
- Only approved instructor profiles are indexable.
- Public content must use locale prefixes and locale-specific canonical URLs.
- `hreflang` alternates are required for every public locale page.
- Slugs are stored per locale and derived deterministically from localized content.
- Public pages must not expose unreleased draft revisions or internal finance state.

## 8. Final Dashboard Protection Rules

- All dashboard routes are `noindex`.
- All dashboard routes require authentication.
- All dashboard actions require server-side authorization checks.
- Dashboard data must be filtered by ownership and role.
- Admin and finance tools must leave an audit trail for destructive and financial actions.
- Reviewer screens may inspect submissions and leave notes, but cannot execute finance actions.

## 9. Final Payment, Webhook, And Callback Route Naming

### Approved Route Naming

- `app/api/webhooks/fib/payment/route.ts`
- `app/api/webhooks/fib/refund/route.ts`
- `app/api/webhooks/[provider]/payment/route.ts`
- `app/api/webhooks/[provider]/refund/route.ts`
- `app/api/callbacks/fib/payment/route.ts`
- `app/api/callbacks/[provider]/payment/route.ts`
- `app/api/jobs/payouts/route.ts`
- `app/api/jobs/reconcile-payments/route.ts`
- `app/api/jobs/reindex-catalog/route.ts`

### Naming Rules

- Payment providers are namespaced by provider code.
- Webhook and callback routes are the only external HTTP integration surface for the MVP.
- Authenticated UI mutations should use server actions rather than custom JSON routes.

## 10. Exact MVP Build Order

1. Set up the App Router shell, locale layout, and shared design primitives.
2. Implement localization utilities, locale routing, RTL/LTR handling, and public metadata.
3. Implement authentication, roles, sessions, and server-side authorization helpers.
4. Create the Prisma schema and seed data for identity, categories, profiles, courses, and finance.
5. Build the revisioning model for courses and lessons.
6. Build instructor onboarding, instructor profile localization, and course draft creation.
7. Build revision review, approval, and publish separation.
8. Build course catalog pages, instructor profiles, and SEO metadata.
9. Build order creation, FIB payment flow, webhook verification, and enrollment creation.
10. Build the ledger, payable balance tracking, and payout hold logic.
11. Build payout settlements, proof of transfer, and refund reversal flows.
12. Build student, instructor, reviewer, admin, and finance dashboards.
13. Add audit trails, notifications, sitemap generation, and robots rules.

## 11. Technical Risks And Mitigation

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Treating revision content as mutable | Broken history and SEO drift | Make revisions immutable and clone forward for edits |
| Mixing approval and publication | Unauthorized visibility | Enforce separate server actions and separate state transitions |
| Direct split payout at gateway level | Broken finance controls | Collect into platform first and release later through finance |
| Missing settlement proof | Unreliable payout audits | Require `PayoutSettlement` and `PayoutTransferProof` records |
| Weak idempotency on webhooks | Duplicate orders or payouts | Store webhook events with unique provider references |
| Locale slugs not being stable | SEO fragmentation | Normalize slugs deterministically and keep per-locale slug history |
| Client-trusted role checks | Authorization bypass | Perform all authorization on the server |
| Ledger updates outside transactions | Inconsistent balances | Wrap finance actions in database transactions |

## 12. What Must Be Built First Versus Later

### Build First

- Locale routing and public shell
- Auth and authorization
- Prisma schema and migrations
- Revisioning model
- Payment verification and ledger capture
- Instructor approval and course approval flows
- Audit logging

### Build Later

- Certificates and advanced progress tracking
- Notifications and messaging automation
- Analytics dashboards and exports
- Coupons, bundles, and promotions
- Additional payment providers
- Search engine integration beyond PostgreSQL
- White-label or partner storefront features

## 13. Implementation Principle

If a feature touches money, public visibility, or user permissions, the server must own the decision and the database must preserve the history.