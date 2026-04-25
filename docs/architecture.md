# Architecture

## 1. Architecture Goals

The system must be scalable, SEO-friendly, multilingual, secure, and easy to operate. The architecture should support a closed marketplace where course publishing, payments, and payouts are controlled by server-side business rules rather than client-side assumptions.

## 2. System Boundaries

| Layer | Responsibility | Boundary Rule |
| --- | --- | --- |
| Presentation | Route pages, layouts, UI components, and localized content rendering | Must not contain business decisions |
| Application | Server actions, route handlers, use cases, validators, orchestration | Must enforce auth and state checks |
| Domain | Business policies such as commission, refund eligibility, and workflow transitions | Must be framework-agnostic |
| Infrastructure | Prisma, PostgreSQL, payment adapters, email/SMS, object storage, analytics | Must be replaceable through interfaces |

## 3. Frontend Module Map

### 3.1 Public Experience

- Homepage, category pages, course detail pages, instructor profiles, blog or resource pages, and legal pages.
- Locale-aware layouts and localized metadata.
- SEO-friendly canonical routes and structured data.
- Public UI should be cache-friendly and mobile-first.

### 3.2 Student Experience

- Student dashboard.
- Enrolled course list.
- Lesson player and progress tracking.
- Receipts, order history, and refund requests.

### 3.3 Instructor Experience

- Instructor onboarding and profile setup.
- Course drafting and revision tools.
- Submission history and approval status.
- Revenue summaries and payout tracking.

### 3.4 Admin Experience

- Course review queue.
- Instructor application queue.
- Publishing controls.
- Platform settings, featured content, and moderation tools.

### 3.5 Finance Experience

- Payment reconciliation.
- Refund management.
- Payout batches and payout history.
- Ledger inspection and exception handling.

### 3.6 Localization And Shells

- Locale-aware public shell for `ku`, `ar`, and `en`.
- Dashboard shell with role-specific navigation and noindex metadata.
- Shared locale switcher, RTL/LTR handling, and localized breadcrumbs.

## 4. Backend Module Map

### 4.1 Identity and Access

Owns authentication, session handling, role checks, profile enrichment, and access-policy helpers.

### 4.2 Course Catalog

Owns course metadata, translations, categories, lessons, publishing state, and course visibility.

### 4.3 Instructor Onboarding

Owns instructor applications, verification state, approval decisions, and activation of publishing permissions.

### 4.4 Enrollment and Learning

Owns enrollment creation, lesson progress, completion tracking, and student access checks.

### 4.5 Revisioning

Owns course revisions, lesson revisions, revision cloning, publish snapshots, and revision history.

### 4.6 Orders and Payments

Owns checkout creation, payment verification, payment status, and enrollment activation.

### 4.7 Refunds and Payouts

Owns refund eligibility, payout holds, payout batch generation, and balance release.

### 4.8 Moderation and Approvals

Owns review assignments, approval decisions, change requests, suspension, and archival transitions.

### 4.9 Localization and SEO

Owns locale selection, translation loading, canonical metadata, hreflang generation, and localized slug normalization.

### 4.10 Notifications and Audit

Owns notification events, email/SMS dispatch requests, and immutable audit records.

## 5. Request Flow Decisions

### 5.1 Course Publication Flow

1. Instructor creates or updates a draft revision.
2. Instructor submits the revision for review.
3. Application validates permissions, required fields, locale content, and revision integrity.
4. Reviewer or admin inspects the submitted revision.
5. Admin decides: request changes, reject, approve, suspend, or publish.
6. Approval and publication are separate server-side transitions.
7. Published content becomes visible in the public catalog only after the publish transition updates the course’s current published revision pointer.

### 5.2 Purchase Flow

1. Student chooses a published course.
2. Server creates an order and payment intent in pending state.
3. FIB web payment flow is initiated.
4. Provider webhook or callback confirms the payment.
5. Server verifies signature, updates payment state, and creates enrollment in a single transaction.
5. Ledger transactions are written for gross revenue, platform commission, and instructor earnings hold.

### 5.3 Refund Flow

1. Student submits a refund request within policy.
2. Finance or admin reviews eligibility.
3. Approved refund creates reversing ledger entries.
4. If the instructor has already been paid, the refund is recovered from future balances or marked as a negative payout balance.

### 5.4 Payout Flow

1. Finance job identifies eligible orders whose hold period has expired.
2. Orders with unresolved disputes, refunds, or chargebacks are excluded.
3. Finance may create a batch payout or a manual payout settlement.
4. Ledger records the release and settlement state.
5. Proof of transfer is stored for every completed settlement.

## 6. Data Ownership

| Module | Primary Tables | Notes |
| --- | --- | --- |
| Identity and Access | `User`, `Role`, `UserRole`, `Session`, `AuditLog` | Server-enforced permissions |
| Instructor Onboarding | `InstructorApplication`, `InstructorProfile` | Approval-gated access |
| Catalog | `Course`, `Category`, `CategoryTranslation`, `InstructorProfileTranslation`, `InstructorProfileSlugHistory` | Stable identities and localized public profiles |
| Revisioning | `CourseRevision`, `CourseRevisionTranslation`, `LessonRevision`, `LessonRevisionTranslation`, `CourseRevisionAsset`, `CoursePublication`, `CourseRevisionStatusHistory` | Immutable published snapshots |
| Moderation | `CourseReviewDecision` | Append-only review history |
| Commerce | `Order`, `OrderItem`, `Payment`, `Refund`, `PaymentWebhookEvent` | Transactional records |
| Learning | `Enrollment`, `LessonProgress`, `Certificate` | Student access and progress |
| Finance | `LedgerTransaction`, `LedgerLine`, `PayoutBatch`, `PayoutSettlement`, `PayoutTransferProof`, `PayoutItem`, `BalanceSnapshot` | Immutable money movement trail |
| Localization | `InstructorProfileTranslation`, `InstructorProfileSlugHistory` | Localized public profile SEO |
| Notifications | `Notification`, `NotificationDelivery` | Delivery tracking |

## 7. Caching And SEO Strategy

- Marketing pages should be statically rendered or cached aggressively.
- Catalog pages should use ISR or cached server components with revalidation on content changes.
- Dashboard pages should be dynamic and always authorization-aware.
- Public SEO content must use locale-specific canonical URLs and `hreflang` metadata.
- Published course content should be indexable; dashboards and transactional flows should be `noindex`.
- Instructor profiles must also be indexable when public and approved, using localized slugs and metadata.

## 8. Security and Reliability Rules

- Never allow the client to directly determine course visibility, payout amounts, or payment status.
- Use idempotency keys for payment and payout events.
- Validate all incoming payloads.
- Wrap financial updates in database transactions.
- Keep webhook handlers separate from ordinary UI mutations.
- Use route handlers only for webhooks, callbacks, and scheduled jobs; use server actions for authenticated user mutations.
- Log moderation and finance decisions with actor, timestamp, before-state, and after-state.

## 9. Scaling Strategy

### MVP

- PostgreSQL and Prisma as the primary persistence layer.
- Built-in search with indexed queries and full-text search.
- Simple adapter layer for payment providers.

### Growth

- Dedicated background jobs for payouts, notifications, and search indexing.
- External object storage and CDN for course media.
- Additional payment providers through the same adapter interface.

### Premium Scale

- Analytics warehouse or event stream.
- Search engine if PostgreSQL search no longer meets relevance needs.
- Multi-region read optimization if traffic requires it.

## 10. Recommended Code Organization

- `app/` for routes, layouts, and page entry points.
- `features/<domain>/` for services, validators, queries, and commands.
- `components/` for shared UI primitives.
- `lib/` for helpers, server-only utilities, and shared constants.
- `prisma/` for schema and migrations.
- `app/[locale]/(public)/` for localized public pages.
- `app/[locale]/(dashboards)/` for protected dashboard shells.
- `app/api/webhooks/`, `app/api/callbacks/`, and `app/api/jobs/` for external integration boundaries.

Keep routes thin, services deterministic, and business rules centralized.
