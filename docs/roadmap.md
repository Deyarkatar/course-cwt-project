# Roadmap

## 1. Roadmap Strategy

The roadmap is organized to launch the smallest trustworthy version of the marketplace first, then expand into a richer LMS, and finally move into premium platform capabilities. Each phase should end with a stable production release, not a half-finished feature set.

## 2. MVP Phase

### Objective

Launch a closed, multilingual course marketplace where approved instructors can publish courses and students can buy them safely.

### Scope

- Next.js App Router foundation with TypeScript and Tailwind CSS.
- PostgreSQL and Prisma schema.
- Role-based authentication.
- Locale-aware public pages in Kurdish, Arabic, and English.
- Instructor application flow.
- Course revision creation, submission, review, approval, and publish flow.
- Public course catalog and course detail pages.
- FIB web payment integration.
- Enrollment creation after payment confirmation.
- Refund-safe payout ledger and settlement tracking.
- Admin dashboard.
- Instructor dashboard.
- Student dashboard.
- SEO metadata, sitemap, and robots controls.
- Localized instructor public profiles.

### Exit Criteria

- A student can purchase a published course end to end.
- An instructor can apply, be approved, submit a revision, and get published through admin action.
- Finance can see payment, refund, and payout records in a traceable ledger.
- All public pages are locale-aware and indexable where appropriate.

## 3. Growth Phase

### Objective

Strengthen operational tooling, improve conversion, and deepen the learning experience.

### Scope

- Student progress tracking per lesson.
- Course completion certificates.
- Better moderation tooling and queue management.
- Review comments and change-request workflows.
- Notifications for approvals, purchases, refunds, and payouts.
- Search improvements and richer filters.
- Promotional tools such as featured placement and basic coupons.
- Additional payment provider adapters beyond FIB.
- Analytics dashboards for sales, conversion, and instructor performance.
- Media delivery optimization with CDN or object storage.
- Localized instructor profile SEO improvements.
- Payout settlement proof capture and manual settlement tools.

### Exit Criteria

- Operations can manage content and money with less manual effort.
- The course experience feels complete as an LMS, not just a store.
- The payment abstraction can support at least one additional local provider without changing core commerce logic.

## 4. Premium Phase

### Objective

Expand the platform into a more advanced learning commerce system and prepare for wider scale.

### Scope

- Multi-course bundles and advanced promotions.
- Subscription or membership experiments if the business model supports them.
- Advanced reporting and finance exports.
- Search engine integration if PostgreSQL search is no longer sufficient.
- Event-driven background jobs for payout, notifications, and indexing.
- Enhanced moderation workflows with escalation and SLA reporting.
- Enterprise instructor or organization features.
- White-label or partner storefront capabilities if strategic.
- Dedicated finance audit exports and reconciliation tooling.

### Exit Criteria

- The platform supports larger catalog volume without sacrificing moderation quality.
- Operational workflows are largely automated and auditable.
- The business can expand monetization without refactoring the core financial model.

## 5. Delivery Order

Recommended implementation order:
1. Foundation, auth, locale routing, revisioning model, and schema.
2. Instructor onboarding and localized public profiles.
3. Review workflow, approval controls, and publish separation.
4. Checkout, payment verification, enrollment, and ledger logic.
5. Payout settlements and refund-safe balance release.
6. Student learning pages.
7. Dashboards and reporting.
8. Growth features and integrations.
9. Premium capabilities and scale improvements.

## 6. Release Principles

- Do not move to the next phase until the current phase is stable enough for real users.
- Never trade away approval control or payout safety for speed.
- Keep public SEO pages fast and accessible in every phase.
- Preserve the closed marketplace rule in every roadmap item.
