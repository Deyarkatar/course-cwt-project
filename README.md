# Kurd Courses

Kurd Courses is a closed, production-grade learning marketplace and LMS for Erbil and the Kurdistan Region. It combines a curated course marketplace, instructor onboarding, admin-reviewed publishing, student enrollment, and payout-safe revenue sharing in one multilingual platform.

## Product Summary

- **Marketplace model**: instructors apply to publish courses, but no course can go live without admin approval.
- **Revenue split**: the platform retains **30%** commission and the instructor receives **70%** of eligible revenue as an internal payable balance before payout.
- **Payments**: first-class support for **FIB web payments** with platform-first collection, refund-safe ledger tracking, and a provider-agnostic architecture for future local payment integrations.
- **Languages**: Kurdish, Arabic, and English.
- **Currency**: Iraqi Dinar, displayed as `IQD` with localized formatting.
- **Access model**: closed marketplace, not an open publishing platform.

## Tech Stack

- **Frontend**: Next.js 16, App Router, TypeScript, Tailwind CSS
- **Backend**: Next.js server actions and route handlers
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: role-based authentication with server-enforced authorization
- **Dashboards**: dedicated admin, instructor, and student areas

## Product Goals

- Scale from a focused regional marketplace to a broader education platform.
- Keep public pages fast, indexable, and SEO-friendly.
- Keep authenticated workflows secure, auditable, and transaction-safe.
- Support bilingual and trilingual user journeys without duplicating business logic.
- Make payouts, refunds, and approvals deterministic and traceable.

## Proposed Folder Vision

The repository should stay organized around business capability, not framework noise.

| Path | Responsibility |
| --- | --- |
| `app/` | App Router entry points, route groups, layouts, and pages |
| `components/` | Shared UI primitives and reusable composed components |
| `features/` | Capability-focused modules such as courses, enrollments, payments, and approvals |
| `lib/` | Shared utilities, auth helpers, pricing rules, locale helpers, and server-only services |
| `prisma/` | Prisma schema, migrations, and seed data |
| `public/` | Static assets such as icons, course media placeholders, and marketing images |
| `docs/` | Product, architecture, policy, and implementation documentation |

Prefer feature modules for complex flows. Keep route files thin and delegate business rules to server-side services.

Current route grouping follows the implementation blueprint:

- `app/[locale]/(public)/...`
- `app/[locale]/(auth)/auth/...`
- `app/[locale]/(dashboards)/dashboard/...`
- `app/api/...`

## Development Phases

### Phase 1: MVP

- Project shell, design system, localization, and routing
- Authentication, roles, and session handling
- Database schema, Prisma migrations, and seed data
- Public marketing pages and SEO structure
- Instructor onboarding, course drafts, approval, and publication controls
- Platform-first payments, internal payable balances, and payout hold logic

### Phase 2: Growth

- Course revisioning and lesson revisioning
- Course catalog, search, filters, and localized public profile pages
- Student enrollment, receipts, progress, and refund requests
- Finance dashboards, ledger views, and payout settlements
- Additional payment provider adapters beyond FIB

### Phase 3: Premium

- Advanced analytics and business reporting
- Couponing, bundles, and promotion tools
- Search and indexing upgrades
- Performance tuning, caching strategy, and operational hardening

## Documentation Set

The repository includes implementation-grade documents for business logic, system boundaries, data modeling, workflow rules, routing, UI surfaces, and roadmap planning.

- `docs/audit-report.md`
- `docs/product-requirements.md`
- `docs/architecture.md`
- `docs/database-schema.md`
- `docs/revisioning-model.md`
- `docs/finance-ledger-rules.md`
- `docs/roles-and-permissions.md`
- `docs/instructor-policy.md`
- `docs/course-approval-workflow.md`
- `docs/payments-and-payouts.md`
- `docs/localization-rules.md`
- `docs/api-routes.md`
- `docs/sitemap-and-routes.md`
- `docs/ui-pages.md`
- `docs/roadmap.md`
- `docs/staging-setup.md`
- `docs/staging-smoke-tests.md`
- `docs/local-development-troubleshooting.md`
- `docs/legal-review-checklist.md`
- `docs/final-foundation-readiness.md`
- `docs/operations-runbook.md`
- `docs/backup-and-restore.md`
- `docs/monitoring-checklist.md`
- `docs/support-runbook.md`

## Local Setup Goals

The initial implementation should support:

- local development with PostgreSQL and Prisma migrations
- environment-based configuration for auth, payments, and locale defaults
- repeatable seed data for roles, categories, and initial admin accounts
- a consistent linting, formatting, and type-checking workflow

## Local Development Quickstart

1. Install dependencies:
   `npm install`
2. Copy environment variables and update secrets:
   `cp .env.example .env`
3. Validate your local environment:
   `npm run env:check`
4. Push schema to your local database:
   `npm run prisma:push`
5. Seed realistic development data:
   `npm run prisma:seed`
6. Start the app:
   `npm run dev`

Default seeded password for local users:

- `DevPass!123456`

Seeded local accounts:

- `student@kurdcourses.local` (`STUDENT`)
- `dara@kurdcourses.local` (`INSTRUCTOR`)
- `reviewer@kurdcourses.local` (`REVIEWER`)
- `admin@kurdcourses.local` (`ADMIN`)
- `finance@kurdcourses.local` (`FINANCE_MANAGER`)
- `superadmin@kurdcourses.local` (`SUPER_ADMIN`)
- `applicant@kurdcourses.local` (`STUDENT`, pending instructor application)

The seed includes realistic workflow examples for:

- draft, under-review, approved-unpublished, published, and suspended course states
- captured paid order and refund-requested order paths
- enrollment and lesson progress records
- append-only ledger entries for capture, hold release, payout initiation, and payout settlement
- payout batches/items/settlements and balance snapshots
- verified operational users plus one unverified instructor applicant for email-verification testing

Seeded credentials are for local and staging demo use only. Do not reuse the seed password in production.

## Staging Setup

Use `docs/staging-setup.md` for the full staging runbook and `docs/staging-smoke-tests.md` for handoff validation. Staging requires a real database, SMTP provider, FIB staging credentials, deployed HTTPS app URL, support inbox, deployment secret store, and the operational runbooks in `docs/operations-runbook.md`, `docs/backup-and-restore.md`, `docs/monitoring-checklist.md`, and `docs/support-runbook.md`.

Before staging handoff, run `npm run env:check -- --mode staging` with the real deployment values and confirm it passes.

For staging migrations, prefer `npm run prisma:migrate:deploy` instead of the local development migration command.
An initial migration is checked in under `prisma/migrations` for staging database setup.

## Environment Configuration

- Core staging and production variables: `DATABASE_URL`, `APP_URL`, `APP_BASE_URL`, `AUTH_SECRET`, `INTERNAL_JOB_SECRET`, and `SUPPORT_EMAIL`.
- `DATABASE_URL` must point at a reachable PostgreSQL database before running Prisma migrations, seed, or a real staging app.
- `AUTH_SECRET` and `INTERNAL_JOB_SECRET` must be strong random secrets from the deployment secret store.
- `SUPPORT_EMAIL` should point at a live inbox before staging review.
- `AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS` and `AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS` control the in-process recovery email rate-limit hook.
- `AUTH_TOKEN_CLEANUP_BATCH_SIZE` controls the protected expired-token cleanup job batch size.
- `EMAIL_PROVIDER` allowed values are `console` and `smtp`.
- Use `EMAIL_PROVIDER="console"` for local development only. It prints previews to the server console and does not send real mail.
- Use `EMAIL_PROVIDER="smtp"` in staging or production when password recovery and email verification are in scope.
- Staging and production recovery delivery requires: `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `APP_BASE_URL`.
- Set `EMAIL_FROM` to the real sender address from your email provider. This is the sender shown on recovery and verification emails.
- Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASSWORD` from the real email provider secret store. Treat `SMTP_PASSWORD` as a secret.
- Set `APP_BASE_URL` to the deployed app origin. It is used to generate password reset and email verification links.
- Keep `APP_URL` configured for payment callbacks, sitemap generation, and robots metadata.
- If your SMTP provider requires implicit TLS, also set `SMTP_SECURE="true"`.
- Run `npm run env:check` locally and `npm run env:check -- --mode staging` before any staging handoff.

## FIB Payment Environment

- Staging and production payment verification requires real FIB credentials supplied outside the repository.
- Required FIB base/config values: `FIB_API_BASE_URL`, `FIB_WEBHOOK_SECRET`, and either `FIB_BEARER_TOKEN`, `FIB_API_KEY`, or both `FIB_CLIENT_ID` and `FIB_CLIENT_SECRET`.
- FIB provider-dashboard URLs for staging should be set to `https://<staging-domain>/api/callbacks/fib/payment` and `https://<staging-domain>/api/webhooks/fib/payment`. The `.env.example` variables `FIB_CALLBACK_URL` and `FIB_WEBHOOK_URL` are reference values for provider setup; runtime callback generation uses `APP_URL`.
- Optional FIB values: `FIB_MERCHANT_ID`, `FIB_CALLBACK_SECRET`, `FIB_WEBHOOK_SIGNATURE_HEADER`, `FIB_CALLBACK_SIGNATURE_HEADER`, `FIB_HTTP_TIMEOUT_MS`, `FIB_PAYMENT_SESSION_PATH`, `FIB_PAYMENT_STATUS_PATH_TEMPLATE`, `FIB_PAYMENT_SESSION_URL`, and `FIB_PAYMENT_STATUS_URL_TEMPLATE`.
- Webhooks are rejected without a valid signature. Callback signatures are verified when `FIB_CALLBACK_SECRET` is configured; otherwise callbacks still reconcile by fetching provider status server-side.
- Provider payload persistence redacts common card and secret fields before storing `rawPayloadJson` or webhook `payloadJson`.
- The env validator requires `FIB_CALLBACK_URL` and `FIB_WEBHOOK_URL` to match the deployed origin when staging or production is selected.

## Internal Jobs

All job routes require the `x-kurd-job-secret` header matching `INTERNAL_JOB_SECRET`.

- `POST /api/jobs/reconcile-payments`
- `POST /api/jobs/payouts`
- `POST /api/jobs/reindex-catalog`
- `POST /api/jobs/cleanup-auth-tokens`

## Business Rules To Preserve

- Courses are private until approved and published by the platform.
- Approval and publication are separate server-controlled actions.
- Course edits after publication must create a new revision instead of mutating the published revision.
- Students can enroll only after successful payment confirmation.
- Instructor earnings are calculated from net collectible revenue after refunds and chargebacks and remain as payable balances until finance release.
- Payment integrations must support provider abstraction from day one.
- Public URLs must be locale-aware and stable for SEO.
- Public instructor profiles must be localized and slugged per locale.

## Implementation Principle

Every user-facing workflow should be built as a server-authoritative process. The client can request actions, but the server decides permissions, course state, payment state, and payout eligibility.
