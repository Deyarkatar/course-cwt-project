# Final Foundation Readiness

Date: 2026-04-24

Final recommendation: `BLOCKED_BY_ENV`

Production status: `NOT_READY_FOR_PRODUCTION`

## 1. Executive Summary

Kurd Courses is ready for local MVP testing and staging preparation. The repository now has aligned docs, schema, environment examples, locale-aware public routes, protected dashboards, auth recovery, email provider abstraction, payment provider structure, finance ledger services, course review workflow, staging setup docs, smoke-test docs, legal review tracking, and a minimal runnable test foundation.

The project is not production-ready because real external services and operational controls are not configured in this workspace. Staging requires a reachable PostgreSQL database, strong runtime secrets, real SMTP credentials, real FIB credentials, webhook/callback verification in the provider environment, a live support inbox, and manual QA around auth, payments, finance, and operational handoff.

## 2. Implemented Systems

- Closed marketplace workflow with instructor application approval.
- Admin instructor application approval/rejection with role assignment, verified profile creation, localized profile translations, and audit logging.
- Course revision workflow with separate approval and publication actions.
- Public catalog queries limited to active courses, active categories, verified instructors, and published revisions.
- Locale-aware public routes for `ku`, `ar`, and `en`.
- Public trust/legal routes for about, how-it-works, pricing, FAQ, contact, terms, privacy, refund policy, and instructor policy.
- Protected auth, dashboard, checkout, payment, webhook, callback, and job route surfaces.
- Auth session helpers, role guards, and dashboard scope checks.
- Password reset and email verification flows backed by hashed, expiring, single-use tokens.
- In-process auth recovery rate limiting by email/IP bucket.
- Protected expired auth-token cleanup job.
- Email provider abstraction with console delivery for development and SMTP delivery for staging/production.
- Payment provider abstraction with FIB provider integration points.
- Payment reconciliation, verified capture, enrollment creation, and idempotent webhook/callback handling.
- Finance ledger, refund, payout hold, payout settlement, and manual settlement flows.
- Append-only ledger service behavior through balanced transaction creation.
- Audit logging for sensitive workflow, auth, payment, refund, and finance actions.
- Next.js 16 `proxy.ts` locale redirect boundary.
- Minimal runnable unit tests for critical domain invariants.
- Staging setup, smoke-test, and legal-review checklists.

## 3. Remaining Blockers

- NEEDS_ENV: `DATABASE_URL` is not set in this shell, so runtime DB operations and seed execution were not run.
- NEEDS_ENV: `AUTH_SECRET`, `INTERNAL_JOB_SECRET`, `APP_URL`, `APP_BASE_URL`, and `SUPPORT_EMAIL` must be set to real deployment values outside local examples.
- NEEDS_CREDENTIALS: SMTP delivery cannot be verified until real email-provider credentials are configured.
- NEEDS_CREDENTIALS: FIB payment creation, status reconciliation, webhooks, callbacks, refunds, and chargebacks cannot be verified end-to-end without real provider credentials and secrets.
- NEEDS_LEGAL_REVIEW: Terms, privacy, refund policy, and instructor policy copy are product/legal placeholders and need counsel review before production.
- NEEDS_OPERATIONAL_SETUP: Monitoring, backups, restore drills, alerting, and operational runbooks are documented but still need owners, alerts, and live execution before production.

## 4. Deferred Features

- DEFERRED: Category index/detail routes.
- DEFERRED: Search route.
- DEFERRED: Deeper dashboard subroutes beyond the current role dashboard pages.
- DEFERRED: Integration/e2e tests for auth, payment, FIB webhooks, refunds, payouts, and dashboard access.

## 5. Security Status

- DONE: Authorization is server-enforced for dashboard and domain actions.
- DONE: Instructor ownership checks are enforced for draft and workflow operations.
- DONE: Student ownership checks are enforced for orders/refunds.
- DONE: Finance actions require finance manager or super admin access.
- DONE: Admin/reviewer workflow actions are guarded server-side.
- DONE: Raw password reset and verification tokens are not stored.
- DONE: Raw card fields are not modeled.
- DONE: Provider payload persistence redacts common card fields and secret-bearing keys before JSON storage.
- DONE: Webhook and callback handlers do not grant enrollment without verified payment reconciliation.
- DONE: Recovery abuse prevention uses generic responses, single-use tokens, expiry, audit logging, and an in-process email/IP rate-limit hook.
- PARTIAL: Multi-instance production deployments should use shared rate-limit infrastructure rather than only per-process memory.

## 6. Auth Status

- DONE: Sign-up and sign-in server actions exist.
- DONE: Sign-out exists.
- DONE: Session signing requires `AUTH_SECRET`.
- DONE: Auth routes are `noindex`.
- DONE: Password reset request, reset-token validation, and password update flows exist.
- DONE: Email verification request, verification-token validation, and user verification update flows exist.
- DONE: `emailVerifiedAt` exists on `User`.
- DONE: `AuthToken` stores token hashes, type, expiry, and consumption state.
- DONE: Expired-token cleanup is available through protected `POST /api/jobs/cleanup-auth-tokens`.

## 7. Email Recovery Status

- DONE: Code reads `EMAIL_PROVIDER`, `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_SECURE`, `APP_BASE_URL`, `SUPPORT_EMAIL`, and `AUTH_SECRET`.
- DONE: `EMAIL_PROVIDER` allowed values are documented as `console` and `smtp`.
- DONE: `EMAIL_PROVIDER="console"` is documented as local-only and not production delivery.
- DONE: `EMAIL_PROVIDER="smtp"` is documented for staging/production delivery.
- DONE: `EMAIL_FROM` is used as the sender address.
- DONE: `APP_BASE_URL` is used to build password reset and email verification links.
- DONE: `SMTP_PASSWORD` is documented as a secret.
- DONE: Recovery request rate-limit env vars are documented.
- DONE: Expired-token cleanup batch-size env var is documented.
- NEEDS_CREDENTIALS: Real SMTP credentials must come from the deployment email provider before staging delivery can be verified.

## 8. Payment/FIB Status

- DONE: Checkout is server-side and uses server-derived course pricing.
- DONE: Students can only buy published course revisions.
- DONE: Orders start pending and payments start in safe non-captured states.
- DONE: Successful verified capture creates enrollment.
- DONE: Failed or pending payments do not create enrollment.
- DONE: Payment reconciliation is idempotent.
- DONE: Webhook payloads are persisted only after redaction of common card/secret fields.
- DONE: FIB auth configuration requires a real auth method: `FIB_BEARER_TOKEN`, `FIB_API_KEY`, or both `FIB_CLIENT_ID` and `FIB_CLIENT_SECRET`.
- DONE: FIB callback and webhook setup URLs are documented for provider-dashboard configuration.
- NEEDS_CREDENTIALS: Live FIB session creation, status reconciliation, webhook signatures, callbacks, refunds, and chargebacks require real provider credentials and provider-side endpoint setup.

## 9. Finance/Ledger Status

- DONE: Platform commission is 30%.
- DONE: Instructor share is 70%.
- DONE: Instructor earnings are internal payable balances.
- DONE: Payouts are finance-controlled and released later.
- DONE: Refund and chargeback flows create reversing/offsetting ledger entries.
- DONE: Payout hold and payout settlement flows exist.
- DONE: Finance actions are role-guarded and audit-backed.
- DONE: Ledger writes are balanced before persistence.
- PARTIAL: Production finance readiness still needs manual QA with real captured payments, refunds, chargebacks, and payout settlement proofs.

## 10. Course Workflow Status

- DONE: Draft, submitted, under-review, changes-requested, approved, published, rejected, suspended, and archived states exist.
- DONE: Instructors can create/edit their own drafts only after instructor approval.
- DONE: Instructors cannot self-publish.
- DONE: Reviewers cannot publish.
- DONE: Admin/super admin publication is separate from approval.
- DONE: Publish requires an approved revision.
- DONE: Invalid transitions are blocked server-side.
- DONE: Workflow changes are audit logged.
- DONE: Public content resolves from published revision data only.

## 11. Public Route, SEO, And Localization Status

- DONE: Required public routes exist for home, courses, course detail, instructors, instructor detail, apply-to-teach, about, how-it-works, pricing, FAQ, contact, terms, privacy, refund-policy, and instructor-policy.
- DONE: Supported locales are `ku`, `ar`, and `en`.
- DONE: Root routing redirects to a locale-aware path.
- DONE: `app/sitemap.ts` exists and includes public indexable routes/content.
- DONE: `app/robots.ts` exists and excludes API, auth, checkout, payment, and dashboard route groups.
- DONE: Auth, dashboard, checkout, and payment pages define `noindex` metadata.
- DONE: Contact uses `SUPPORT_EMAIL` when configured.
- NEEDS_LEGAL_REVIEW: Legal and policy pages still need formal review before production.
- DEFERRED: Category and search routes are not part of the current implemented public surface.

## 12. Database And Seed Status

- DONE: Prisma schema validates when `DATABASE_URL` is provided.
- DONE: Prisma client generation succeeds.
- DONE: Initial Prisma migration exists for staging deploys.
- DONE: Seed files include realistic users, verified operational accounts, one unverified applicant, roles, categories, instructor profiles, course states, order/payment/enrollment, ledger, refund, payout, and webhook examples.
- BLOCKED_BY_ENV: `npm run prisma:seed` was not executed because this shell has no `DATABASE_URL`.
- NEEDS_ENV: Staging must run migrations and seed against a real PostgreSQL database using deployment-managed credentials.

## 13. Test Status

- DONE: `npm run test` exists and is runnable.
- DONE: `npm run env:check` validates local, staging, and production env sets.
- DONE: Unit tests cover commission split, workflow guard, payout hold timing, ledger balancing, provider payload redaction, recovery token hashing, and auth recovery rate limiting.
- DONE: Staging smoke-test plan exists at `docs/staging-smoke-tests.md`.
- PARTIAL: Test coverage is intentionally minimal.
- BLOCKED: Production readiness requires broader integration/e2e coverage or an explicit manual QA sign-off for auth, role guards, payment reconciliation, webhooks, refunds, payouts, and dashboards.

## 14. Env And Staging Requirements

Core required values:
- `DATABASE_URL`
- `APP_URL`
- `APP_BASE_URL`
- `AUTH_SECRET`
- `INTERNAL_JOB_SECRET`
- `SUPPORT_EMAIL`
- `AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS`
- `AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS`
- `AUTH_TOKEN_CLEANUP_BATCH_SIZE`

Email recovery required values for staging/production delivery:
- `EMAIL_PROVIDER="smtp"`
- `EMAIL_FROM`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `SMTP_SECURE` when required by the provider

FIB required values:
- `FIB_API_BASE_URL`
- `FIB_WEBHOOK_SECRET`
- One auth method: `FIB_BEARER_TOKEN`, `FIB_API_KEY`, or both `FIB_CLIENT_ID` and `FIB_CLIENT_SECRET`
- Provider-dashboard callback URL: `https://<staging-domain>/api/callbacks/fib/payment`
- Provider-dashboard webhook URL: `https://<staging-domain>/api/webhooks/fib/payment`

FIB optional/provider-dependent values:
- `FIB_MERCHANT_ID`
- `FIB_CALLBACK_SECRET`
- `FIB_WEBHOOK_SIGNATURE_HEADER`
- `FIB_CALLBACK_SIGNATURE_HEADER`
- `FIB_HTTP_TIMEOUT_MS`
- `FIB_PAYMENT_SESSION_PATH`
- `FIB_PAYMENT_STATUS_PATH_TEMPLATE`
- `FIB_PAYMENT_SESSION_URL`
- `FIB_PAYMENT_STATUS_URL_TEMPLATE`
- `FIB_CALLBACK_URL`
- `FIB_WEBHOOK_URL`

## 15. Production Requirements

- NEEDS_ENV: Production database with migrations, backups, restore procedure, and retention policy.
- NEEDS_CREDENTIALS: Production SMTP provider credentials and verified sender domain.
- NEEDS_CREDENTIALS: Production FIB credentials, webhook secret, callback secret where applicable, and provider dashboard configuration.
- NEEDS_LEGAL_REVIEW: Final legal review of terms, privacy, refund, and instructor policies.
- BLOCKED: Monitoring and alerting for auth failures, webhook failures, reconciliation failures, refund failures, payout failures, and job failures.
- BLOCKED: Operational runbooks for support, finance disputes, refunds, chargebacks, payout exceptions, and course moderation escalations.
- BLOCKED: Expanded automated tests or documented manual QA sign-off.
- NEEDS_OPERATIONAL_SETUP: Shared/distributed recovery rate limiting if production runs more than one server instance.

## 16. Legal Review Requirements

- NEEDS_LEGAL_REVIEW: Terms of service.
- NEEDS_LEGAL_REVIEW: Privacy policy.
- NEEDS_LEGAL_REVIEW: Refund policy.
- NEEDS_LEGAL_REVIEW: Instructor policy.
- NEEDS_LEGAL_REVIEW: Payment, payout, chargeback, and tax-language review for Kurdistan Region operations.
- DONE: Legal review tracking checklist exists at `docs/legal-review-checklist.md`.

## 17. Operational Checklist

1. Run `npm run env:check -- --mode staging` with the real deployment values.
2. Set all staging environment variables in the deployment secret store.
3. Provision a reachable PostgreSQL database and run migrations.
4. Generate Prisma Client in the deployment build.
5. Run seed only against the intended local/staging database.
6. Configure SMTP and verify password reset plus email verification delivery.
7. Configure FIB credentials, webhook URL, callback URL, and provider secrets.
8. Schedule `POST /api/jobs/cleanup-auth-tokens` with `x-kurd-job-secret`.
9. Verify checkout, callback, webhook, capture, enrollment, refund, chargeback, and payout flows in staging.
10. Execute `docs/staging-smoke-tests.md`.
11. Configure monitoring, alerts, backups, restore procedure, and finance/support runbooks.
12. Complete legal review and update public policy copy.
13. Complete manual QA or add integration/e2e tests before production.

## 18. Final Recommendation

`BLOCKED_BY_ENV`

The repository foundation is internally consistent and verified for local MVP testing. It can move to staging after real environment values, database, SMTP credentials, FIB credentials, and support inbox are configured. It must not be treated as production-ready until legal review, live provider verification, operational controls, monitoring, backups, and broader QA are complete.

## Verification Results

| Command | Result |
| --- | --- |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm run test` | PASS |
| `npm run build` | PASS |
| `npx prisma validate` | BLOCKED_BY_ENV without `DATABASE_URL`; PASS with safe placeholder PostgreSQL URL |
| `npx prisma generate` | PASS |
| `npm run prisma:migrate:deploy` | BLOCKED_BY_ENV because no real `DATABASE_URL` is set |
| `npm run prisma:seed` | SKIPPED because `DATABASE_URL` is not set |

## Targeted Source Search Classification

- Harmless: UI `placeholder` attributes, intentional validation `throw new Error` calls, not-found `return null` paths, and documented route-gap language.
- Harmless: `prisma/seed-data.ts` contains a local seed password for development accounts only.
- Harmless: `tests/domain.test.ts` contains a fake test card number and test-only `AUTH_SECRET` only to verify payload redaction and token hashing.
- Needs legal review: Legal/policy placeholder copy is intentionally marked as product placeholder text until counsel review.
- Deferred: Category/search routes, deeper dashboard route trees, and integration/e2e tests.
- Blocker: No internal code blocker remains from the targeted search pass; remaining blockers are environment, credentials, legal review, provider verification, and operations.
