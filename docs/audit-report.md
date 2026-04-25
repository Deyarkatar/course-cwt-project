# Documentation Audit Report

This report captures the documentation state before the alignment pass. The follow-up docs update the product and implementation rules to resolve the findings below.

## 1. Strengths

- The docs consistently describe Kurd Courses as a closed marketplace, not an open publishing platform.
- The platform commission split is explicit at 30% platform and 70% instructor.
- IQD is established as the only money unit, which avoids multi-currency ambiguity for launch.
- FIB web payments is correctly identified as the first-class payment provider.
- Public routes are already intended to be locale-aware for Kurdish, Arabic, and English.
- The docs consistently require server-side authorization, audit logs, and protected dashboards.
- The current set already recognizes refund-safe payouts, payout holds, and append-only finance records.
- Route and page documentation already exists, which gives the scaffold a useful target shape.

## 2. Contradictions

- The docs say courses require admin approval, but they do not clearly separate course approval from course publication as two distinct server-controlled actions.
- The workflow text sometimes treats approval and publication as one combined step, which conflicts with the closed marketplace rule.
- The current schema treats course content as mutable at the course level, but the product needs immutable published revisions.
- The payment and payout docs describe internal payable balances, but the schema does not yet define settlement records or proof-of-transfer evidence.
- Instructor profile routing is documented, but there is no localized instructor profile translation or slug model.
- The course approval workflow uses `Draft`, `Submitted`, and similar statuses, while the schema does not yet define the revision entity those statuses should belong to.
- The roadmap vocabulary is not fully aligned with the workflow vocabulary and should be normalized before code is written.

## 3. Ambiguities

- It is unclear whether `Course` is the mutable container, the published object, or both.
- It is unclear whether `CourseSubmission` is meant to be a one-time workflow event or the actual revision object.
- It is unclear whether lessons are versioned independently from courses or only embedded inside a course revision.
- It is unclear whether reviewer decisions are advisory or terminal for the approval chain.
- It is unclear how payout settlement should be recorded when finance pays instructors manually versus in batches.
- It is unclear how to represent payout evidence for bank transfer, wallet transfer, or provider settlement confirmations.
- It is unclear whether instructor slugs should be locale-specific and versioned over time.
- It is unclear which routes are server actions versus route handlers versus webhook endpoints.

## 4. Missing Architecture Decisions

- A revisioning model for courses and lessons is missing.
- A clear distinction between course identity, course revision, and published snapshot is missing.
- A localized instructor profile model with per-locale slugs is missing.
- A finance settlement model that tracks payout release, payout execution, and proof of transfer is missing.
- A formal decision about ledger structure is missing; the docs need to choose whether the system uses a journal + lines model or a simpler append-only entry model.
- A route naming convention for API routes, webhooks, and callbacks is missing.
- A single canonical status vocabulary is missing across course, payment, payout, and refund workflows.
- A clear rule for how new course edits behave after publication is missing.

## 5. Missing Schema Fields And Tables

### Course And Revisioning

- `CourseRevision`
- `CourseRevisionTranslation`
- `LessonRevision`
- `LessonRevisionTranslation`
- `CourseRevisionAsset`
- `CoursePublication`
- `CourseRevisionComment` or equivalent review note table
- `CourseRevisionHistory` or a stronger immutable status event log

### Instructor Profile SEO

- `InstructorProfileTranslation`
- `InstructorProfileSlugHistory` or equivalent redirect-safe slug table
- `InstructorProfilePublication` or a public-profile snapshot table if profile publishing is revisioned

### Payments, Payouts, And Finance

- `PaymentWebhookEvent`
- `PaymentReconciliationRecord`
- `PayoutSettlement`
- `PayoutTransfer`
- `PayoutTransferProof`
- `PayoutReconciliationRecord`
- `LedgerTransaction` if a journal-and-lines ledger is adopted
- `LedgerLine` if double-entry is adopted
- `RefundDecision` or `RefundReview` for finance-controlled refund approvals

### Audit And Support

- Stronger append-only event tables for publication, payout release, and refund decisions if those are not already captured by `AuditLog`

## 6. Missing Workflow Clarifications

- A submitted revision should be reviewable without changing the current published revision.
- Approval should mark the revision as acceptable, but publication should remain a separate publish action.
- Published revisions should be immutable; later edits should create a new revision.
- Lessons should follow the same revision and publication rules as the course revision that contains them.
- Reviewer decisions should allow change requests, but only admins should finalize rejection, approval, publication, suspension, or archival.
- Finance should be able to execute manual or batch payout releases after hold and refund windows close.
- Refunds and chargebacks should be able to reduce future balances after payout release.
- Public instructor profiles should be locale-aware and slugged per locale.

## 7. Required Changes Before Coding

1. Introduce a revisioning model for course and lesson content.
2. Introduce payment and payout settlement records with transfer proof.
3. Normalize role and workflow status vocabulary across all docs.
4. Define the final route naming convention for public pages, dashboards, APIs, webhooks, and callbacks.
5. Define localized instructor profile SEO rules and schema.
6. Clarify reviewer versus admin versus finance manager authority boundaries.
7. Align roadmap phases, product rules, and route maps to the same business language.
8. Update the schema to make published content immutable and revision-driven.
9. Update docs so platform-collected funds, internal payable balances, and delayed payout release are unambiguous.

## 8. Recommended Priority Order

1. Revisioning model and course workflow clarification.
2. Database schema expansion for revisions, localized instructor profiles, and payout settlement.
3. Payments, payouts, ledger, and proof-of-transfer rules.
4. Route naming and API/webhook conventions.
5. Roles and permissions boundary tightening.
6. Architecture and product requirement alignment.
7. README and roadmap vocabulary normalization.
8. UI page and sitemap updates to match the final route map.
