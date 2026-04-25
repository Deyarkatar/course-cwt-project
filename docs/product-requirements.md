# Product Requirements Document

## 1. Product Overview

Kurd Courses is a closed, multilingual learning marketplace and LMS for Erbil and the Kurdistan Region. The platform connects approved instructors with students who can discover, purchase, and consume courses in Kurdish, Arabic, and English.

The product is intentionally **not** an open publishing platform. Instructors may apply to join the marketplace, create course drafts, and submit content for review, but nothing becomes public without platform approval.

## 2. Goals

- Launch a trusted regional course marketplace with controlled quality.
- Support paid course sales in IQD with FIB web payments as the first payment method.
- Provide clear admin, instructor, and student dashboards.
- Make public pages SEO-friendly and localized for Kurdish, Arabic, and English.
- Keep money movement safe through payout holds, refund handling, and ledger-based accounting.
- Keep the codebase scalable through clear module boundaries and server-authoritative workflows.

## 3. Product Decisions

| Decision | Rule |
| --- | --- |
| Default locale | Kurdish (`ku`) |
| Supported locales | Kurdish (`ku`), Arabic (`ar`), English (`en`) |
| Currency | IQD |
| Money storage | Integer minor units |
| Commission | 30% platform, 70% instructor |
| Course publishing | Admin-approved only, with publish as a separate server action |
| Course revision source of truth | `CourseRevision` and `LessonRevision` |
| Instructor access | Approval required before publishing tools are enabled |
| Refund window | 7 calendar days after purchase, only if less than 25% of the course has been consumed and no certificate has been issued |
| Payout hold | 14 calendar days after successful payment capture |
| Dashboard SEO | Noindex |
| Public SEO | Indexable only for approved, published content |

## 4. Operating Rules

- Student payments are collected by the platform first; no gateway-level split payout is used.
- Instructor earnings are tracked internally as payable balances until finance releases them.
- Approval and publication are separate actions.
- Published course content is immutable; any changes after publication create a new revision.
- Public instructor profiles are localized and slugged per locale.
- Finance may release payouts manually or in batches after hold and refund rules are satisfied.
- Public routes are locale-aware, and dashboard routes are protected and `noindex`.
- All authorization is enforced server-side.

## 5. Target Users

### Students

- Browse and search published courses.
- Buy courses using supported payment methods.
- Learn from course lessons and track progress.
- Request refunds within policy.

### Instructors

- Apply to join the marketplace.
- Create and manage drafts for approved courses.
- Submit courses for review.
- View enrollment and earnings reports.
- Receive payout after hold and refund windows pass.

### Reviewers

- Review course submissions for quality, completeness, and policy compliance.
- Request changes or escalate a submission.

### Admins

- Approve or reject instructor applications.
- Approve, reject, publish, suspend, or archive courses.
- Manage categories, featured content, and platform settings.

### Finance Managers

- Reconcile payments and refunds.
- Release or block payouts based on ledger state and policy.
- Resolve edge cases such as chargebacks and negative balances.

### Super Admins

- Control global platform configuration.
- Manage roles and emergency access.
- Override operational controls when governance requires it.

## 6. Problem Statement

The market needs a trustworthy course platform that fits the local context of Erbil and the Kurdistan Region. General-purpose course tools are either too open, too generic, or not designed around local payment methods, multilingual publishing, and moderated course quality.

## 7. Scope

### In Scope

- Multilingual public marketing pages and catalog pages.
- Instructor application and approval flow.
- Course authoring, submission, review, approval, and publishing.
- Student account area, enrollment, and lesson access.
- FIB payment support.
- Refund-safe payout logic.
- Admin and finance dashboards.
- Audit logs for approval and money movement.

### Out of Scope for MVP

- Live classes and conferencing.
- Open self-serve publishing.
- Third-party affiliate marketplace features.
- Complex coupon stacking and subscription billing.
- Native mobile applications.

## 8. Core User Journeys

### Student Journey

1. Open a localized landing page.
2. Browse categories or search for a course.
3. Read course details, instructor profile, and language information.
4. Purchase a course using FIB web payments.
5. Receive immediate enrollment after payment confirmation.
6. Continue learning from the student dashboard.
7. Submit a refund request within policy if eligible.

### Instructor Journey

1. Apply to become an instructor.
2. Wait for admin approval.
3. Complete profile, identity, and payout details.
4. Create a draft revision.
5. Upload lessons, assets, pricing, and translations.
6. Submit a revision for review.
7. Respond to change requests.
8. Wait for admin approval and a separate publish action.
9. Track enrollments, payable balances, and payout status.

### Admin Journey

1. Review instructor applications.
2. Verify course completeness and policy compliance.
3. Approve, reject, or request changes.
4. Approve revisions and publish them as separate actions.
5. Suspend or archive content when needed.

### Finance Journey

1. Review payment settlements and refunds.
2. Confirm order eligibility for payout release.
3. Batch payout eligible balances.
4. Record adjustments for reversals, chargebacks, and manual corrections.

## 9. Functional Requirements

### 8.1 Authentication and Roles

- The system must support role-based authentication.
- Users may have one or more roles depending on approval and operational assignment.
- Role checks must happen on the server for every protected action.
- Student, instructor, reviewer, admin, super admin, and finance manager roles must be supported.

### 8.2 Instructor Onboarding

- Users can apply to become instructors.
- Admins can approve or reject instructor applications.
- Only approved instructors can access publishing workflows.
- Instructor profile data must include identity, payout, contact information, localized public profile fields, and locale-specific slug data required for finance and SEO operations.

### 8.3 Course Management

- Approved instructors can create draft revisions for a course.
- Courses must support title, description, category, level, pricing, media, locale content, and lesson structure through revision records.
- Draft revisions can be submitted for review.
- No course revision can be published without administrative approval and a separate publish action.
- Published revisions must be immutable; future edits create a new revision copied from the last published snapshot.

### 8.4 Catalog and Discovery

- Public users can browse published courses by locale, category, instructor, level, language, and price.
- Course pages must be indexable only after publication.
- The site must support SEO-friendly slugs and canonical localized URLs.
- Instructor profile pages must also be localized and indexable when public and approved.

### 8.5 Payments and Enrollment

- Students must be able to pay in IQD through FIB web payments.
- The platform must collect the full payment first and record the instructor share as an internal payable balance.
- Payment confirmation must create enrollment.
- Failed or pending payments must not grant access.
- Payment events must be idempotent and reference a unique provider transaction id.

### 8.6 Refunds and Payouts

- Refund requests must follow policy and be reviewed through a controlled workflow.
- Instructor earnings must remain on hold for 14 days after payment capture.
- Refunds and chargebacks must reduce or reverse payout eligibility.
- Finance actions must be traceable in an append-only ledger and payout settlement records.
- Payouts may be manual or batched.

### 8.7 Dashboards

- Students need access to enrollments, progress, receipts, and refund requests.
- Instructors need access to draft revisions, review decisions, performance, and payout summaries.
- Admins need access to moderation, approvals, publishing, and platform configuration.
- Finance managers need access to payments, refunds, payouts, and ledger reports.

## 10. Non-Functional Requirements

### Performance

- Public pages should be fast on mobile networks.
- Catalog pages should use caching and revalidation where safe.
- Dashboard pages should remain responsive under normal operational load.

### Security

- Secrets must remain server-side.
- Payment webhooks must be verified.
- Authorization must be enforced at every mutation boundary.
- The platform must preserve an audit trail for moderation and finance actions.

### Accessibility

- All public and dashboard pages must meet accessible semantic HTML standards.
- Forms, tables, dialogs, and status indicators must be keyboard accessible.

### Reliability

- Financial actions must be transactional.
- Payment and payout jobs must be retry-safe and idempotent.
- The system must preserve history for orders, refunds, and approvals.

### Localization

- All public content must support Kurdish, Arabic, and English.
- Locale-aware routes and metadata are required.
- Dashboard copy should respect the selected locale without changing business logic.

## 11. Success Metrics

- Course publication turnaround time under 48 hours for standard submissions.
- Payment success rate above 95% once FIB integration is stable.
- Refund processing completed within the policy window.
- Zero unauthorized publication incidents.
- Zero payout calculations performed outside the server-side ledger.
- Strong mobile conversion from public course pages to checkout.

## 12. Acceptance Criteria for Launch

- A student can browse, purchase, and access a published course in all supported locales.
- An instructor can apply, be approved, create a draft, submit it, and eventually receive payout.
- An instructor can apply, be approved, create a draft revision, submit it, and eventually receive payout.
- An admin can approve or reject a course and control publishing.
- Approval and publication must be demonstrably separate server actions.
- Finance can hold payouts, release payouts, and process refunds through traceable records.
- Public URLs, metadata, and canonical routing are multilingual and SEO-ready.
- The closed marketplace rule is enforced everywhere.
