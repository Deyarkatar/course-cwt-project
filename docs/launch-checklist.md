# Launch Checklist

## A. MVP Launch Readiness

Status: `BLOCKED_BY_ENV`

The core marketplace, workflow, finance, payment reconciliation, localization, protected dashboards, public trust/legal surfaces, and auth recovery flows are implemented. The app is ready for local MVP testing, but staging is blocked until real database, SMTP, FIB, support inbox, and secret values are configured and `npm run env:check -- --mode staging` passes.

READY:
- Local MVP testing.

NEEDS_ENV:
- Real database, `APP_URL`, `APP_BASE_URL`, `AUTH_SECRET`, `INTERNAL_JOB_SECRET`, and `SUPPORT_EMAIL`.

NEEDS_CREDENTIALS:
- SMTP credentials and FIB credentials.

NEEDS_LEGAL_REVIEW:
- Terms, privacy, refund policy, and instructor policy.

NEEDS_OPERATIONAL_SETUP:
- Monitoring, backups, domain/SSL, support runbook, and provider smoke tests.

## B. Required Before Staging

1. Set `DATABASE_URL` to a reachable PostgreSQL database.
2. Set `APP_URL` to the staging origin.
3. Set `AUTH_SECRET` and `INTERNAL_JOB_SECRET` to strong random values.
4. Configure `SUPPORT_EMAIL` to a real support inbox.
5. Configure FIB credentials and webhook/callback secrets: `FIB_API_BASE_URL`, `FIB_WEBHOOK_SECRET`, and either `FIB_BEARER_TOKEN`, `FIB_API_KEY`, or both `FIB_CLIENT_ID` and `FIB_CLIENT_SECRET`.
6. Configure FIB provider-dashboard URLs and store the reference values as `FIB_CALLBACK_URL` and `FIB_WEBHOOK_URL`: `https://<staging-domain>/api/callbacks/fib/payment` and `https://<staging-domain>/api/webhooks/fib/payment`.
7. Configure `EMAIL_PROVIDER`, `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `APP_BASE_URL` if password recovery and email verification are in the staging MVP.
8. Configure recovery hardening values: `AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS`, `AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS`, and `AUTH_TOKEN_CLEANUP_BATCH_SIZE`.
9. Schedule or manually run `POST /api/jobs/cleanup-auth-tokens` with `x-kurd-job-secret`.
10. Confirm the intentionally deferred route groups remain out of scope for this release, or add them before staging.
11. Run `npm run env:check -- --mode staging` and confirm it passes.
12. Run the minimal unit test suite and complete `docs/staging-smoke-tests.md`.
13. Apply the checked-in Prisma migration with `npm run prisma:migrate:deploy` before seeding staging.

## C. Required Before Production

1. Complete everything listed for staging.
2. Validate FIB end-to-end in a non-production environment.
3. Verify payment capture, refund, chargeback, and payout flows with real provider credentials.
4. Confirm backups, restore procedures, and database retention strategy.
5. Add monitoring and alerting for payment reconciliation, webhook failures, payout failures, and auth failures.
6. Finalize support and escalation procedures for course approval, refunds, and payout disputes.
7. Confirm the final public route surface and sitemap reflect the intended launch scope.
8. Verify the production email provider and recovery-link delivery path in a non-production environment.
9. Complete `docs/legal-review-checklist.md`.
10. Complete `docs/staging-smoke-tests.md` or an equivalent production-prep QA runbook.
11. Decide whether production needs shared/distributed auth recovery rate limiting beyond the in-process staging hook.
12. Confirm `docs/operations-runbook.md`, `docs/monitoring-checklist.md`, `docs/backup-and-restore.md`, and `docs/support-runbook.md` are owned and reviewed.

## D. External Dependencies

- Database: PostgreSQL via `DATABASE_URL`.
- Payments: FIB web payments credentials, webhook signatures, and provider status access.
- Base URL: `APP_URL` for callbacks and absolute links.
- Recovery link base URL: `APP_BASE_URL` for password reset and email verification links.
- Auth/session signing: `AUTH_SECRET`.
- Internal scheduled jobs: `INTERNAL_JOB_SECRET`.
- Auth recovery hardening: `AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS`, `AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS`, and `AUTH_TOKEN_CLEANUP_BATCH_SIZE`.
- Support inbox: `SUPPORT_EMAIL` for the public contact page.
- Email provider: required if password recovery and email verification are part of the launch scope; console provider is for local development only.
- Storage/CDN: required only if media upload or hosted assets are added to the launch scope.
- Domain and SSL: required for staging and production origins.
- Monitoring and backups: required before production.
- Next.js proxy: locale redirect behavior now uses the `proxy.ts` convention.

## Email Recovery Environment

- `EMAIL_PROVIDER` allowed values are `console` and `smtp`.
- Set `EMAIL_PROVIDER="console"` only for local development and preview work.
- Set `EMAIL_PROVIDER="smtp"` for staging or production when recovery emails must be delivered.
- Staging and production recovery delivery requires: `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `APP_BASE_URL`.
- Set `EMAIL_FROM` to the provider-approved sender address.
- Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASSWORD` from the real provider secret store.
- Treat `SMTP_PASSWORD` as a secret and never commit a real value.
- Set `APP_BASE_URL` to the deployed app origin so password reset and verification links resolve correctly.
- Keep `APP_URL` configured for payment callbacks, sitemap generation, and robots metadata.
- If the provider requires implicit TLS, also set `SMTP_SECURE="true"`.

## FIB Payment Environment

- Required FIB config: `FIB_API_BASE_URL`, `FIB_WEBHOOK_SECRET`, and one auth method.
- Supported FIB auth methods: `FIB_BEARER_TOKEN`, `FIB_API_KEY`, or both `FIB_CLIENT_ID` and `FIB_CLIENT_SECRET`.
- Optional FIB config: `FIB_MERCHANT_ID`, `FIB_CALLBACK_SECRET`, signature header overrides, timeout, and endpoint path/template overrides.
- Provider-dashboard payment callback URL: `https://<staging-domain>/api/callbacks/fib/payment`.
- Provider-dashboard payment webhook URL: `https://<staging-domain>/api/webhooks/fib/payment`.
- Provider-dashboard refund webhook URL, if enabled: `https://<staging-domain>/api/webhooks/fib/refund`.
- `.env.example` includes `FIB_CALLBACK_URL` and `FIB_WEBHOOK_URL` as provider-dashboard reference values; runtime callback generation uses `APP_URL`.
- Treat all FIB tokens, API keys, client secrets, webhook secrets, and callback secrets as deployment secrets.
- Do not mark staging ready until webhook verification and provider status reconciliation are tested against the real FIB environment.

## E. Security Checklist

- Dashboard routes require server-side authentication.
- Role checks are enforced server-side for admin, reviewer, and finance actions.
- Ownership checks are enforced server-side for instructor and student actions.
- Secrets are not exposed in client code or public route handlers.
- Payment webhooks verify provider signatures.
- Callback routes validate origin and provider data before reconciliation.
- Raw card data is not stored; provider payload persistence redacts common card and secret fields.
- Auth recovery requests are rate-limited in process by email/IP bucket.
- Expired auth tokens can be removed by the protected cleanup job.
- Audit logging is enabled for approval, finance, refund, and payment events.

## F. Business Operations Checklist

- Instructor approval policy is documented and enforced.
- Course review policy is documented and enforced.
- Refund policy is documented and enforced.
- Payout policy is documented and enforced.
- Support and escalation process exists for rejected instructors, refund disputes, and payout issues.
- Legal pages are present for the public marketplace surface.
- Legal review must be tracked in `docs/legal-review-checklist.md` before production.

## G. Known Remaining Risks

- The public trust/legal route set is complete, but categories/search and the deeper dashboard route groups are still intentionally deferred.
- Password recovery and email verification now depend on a real email provider configuration for staging and production.
- Staging and production depend on live FIB credentials and a reachable database.
- `SUPPORT_EMAIL` must be configured for a live inbox before launch review is signed off.
- The current automated tests are intentionally minimal; broader integration and end-to-end coverage is still required before production.
- The in-process auth recovery rate limiter is suitable for single-instance staging, but production should use shared infrastructure if multiple instances are deployed.

## H. Final Recommendation

`READY_FOR_STAGING_AFTER_ENV_AND_DB_SETUP`

The repository is suitable for local MVP testing and staging preparation. A live staging rollout still requires real database, SMTP, FIB, support inbox, and secret values, plus provider verification in that environment. It is not production-ready.
