# Phase 7 Release Readiness

## Status Legend

- READY: implemented and verified in the current repository state.
- READY_FOR_STAGING: implemented enough for staging, with production operations still required.
- PARTIAL: partly implemented, but still missing product or runtime coverage.
- MISSING: not implemented.
- BLOCKED_BY_ENV: implementation exists, but the current shell or runtime environment is missing a required variable or service.
- BLOCKED_BY_CREDENTIALS: implementation exists, but live credentials or secrets are required to complete verification.
- BLOCKED_BY_EXTERNAL_SERVICE: implementation depends on a live provider or remote system that is not configured here.
- NEEDS_PRODUCT_DECISION: the code can be built either way, but the product choice is not yet finalized.

## 1. Current Implementation Status

| Area | Status | Notes |
| --- | --- | --- |
| Closed marketplace enforcement | READY | Instructors do not self-publish; publication remains server-side. |
| Locale-aware public routing | READY | Locale-prefixed routing is in place and the root route redirects by locale. |
| Protected dashboards | READY | Dashboard layouts redirect unauthenticated users and apply `noindex`. |
| Auth recovery routes | READY | `forgot-password`, `reset-password`, and `verify-email` routes now exist, plus the legacy `password-reset` alias. They are wired to hashed single-use recovery tokens and server actions. |
| Public trust/legal pages | READY | `about`, `how-it-works`, `pricing`, `faq`, `contact`, `terms`, `privacy`, `refund-policy`, and `instructor-policy` now exist. |
| Public SEO metadata | READY | Localized metadata exists for implemented public pages, including the public trust/legal surface. |
| Course workflow and approvals | READY | Draft, review, approval, publication, suspension, and archival flows are server-side and audit-backed. |
| Payment capture and enrollment | READY | Enrollment is created only after verified payment capture and the payment reconciliation path is idempotent. |
| Finance ledger and payouts | READY | Ledger writes are append-only and payout release/settlement flows are audit-backed. |
| Refund handling | READY | Refund review and settlement flows are server-side and ledger-backed. |
| Environment validation | READY | `npm run env:check` validates local, staging, and production env sets without printing secret values. |
| FIB integration | BLOCKED_BY_CREDENTIALS | Provider support is implemented, webhook signatures are enforced, provider payload persistence redacts common card/secret fields, and live FIB credentials are required for end-to-end verification. |
| Password recovery email delivery | PARTIAL | Console dev delivery and an SMTP adapter are implemented; staging and production still need `EMAIL_PROVIDER` (`smtp`), `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `APP_BASE_URL` configured. |
| Auth recovery hardening | READY_FOR_STAGING | Recovery requests are rate-limited in process by email/IP bucket, and expired tokens can be removed through a protected internal job. Production multi-instance deployments should use shared rate-limit infrastructure. |
| Operational runbooks | READY_FOR_STAGING | Monitoring, backup, support, and smoke-test docs now exist; production still needs ownership, alert wiring, restore drills, and approval. |
| Sitemap and robots | READY | `app/sitemap.ts` and `app/robots.ts` are present and include the new public trust/legal routes. |

## 2. Remaining Placeholders And Stubs

- No exposed 501 route placeholder remains in the active route tree.
- Auth recovery pages are wired to server actions and token validation now completes password reset and email verification flows.
- A minimal unit test suite covers commission split, workflow guards, payout hold timing, ledger balancing, payment payload redaction, recovery token hashing, and recovery rate limiting.

## 3. Remaining Product Gaps

| Gap | Status | Notes |
| --- | --- | --- |
| Category and search pages from the docs | NEEDS_PRODUCT_DECISION | `categories`, `categories/[slug]`, and `search` are intentionally deferred to a later phase. |
| Student dashboard subroutes from the docs | NEEDS_PRODUCT_DECISION | The deeper student dashboard route tree is intentionally deferred to a later phase. |
| Instructor dashboard subroutes from the docs | NEEDS_PRODUCT_DECISION | The deeper instructor dashboard route tree is intentionally deferred to a later phase. |
| Reviewer dashboard subroutes from the docs | NEEDS_PRODUCT_DECISION | The deeper reviewer dashboard route tree is intentionally deferred to a later phase. |
| Admin dashboard subroutes from the docs | NEEDS_PRODUCT_DECISION | The deeper admin dashboard route tree is intentionally deferred to a later phase. |
| Finance dashboard subroutes from the docs | NEEDS_PRODUCT_DECISION | The deeper finance dashboard route tree is intentionally deferred to a later phase. |
| Auth recovery backend | READY | Password reset and email verification are backed by hashed, single-use tokens, server actions, audit logging, and email delivery adapters. |

## 4. Remaining Technical Gaps

| Gap | Status | Notes |
| --- | --- | --- |
| Runtime database dependency | BLOCKED_BY_ENV | The public catalog and instructor queries now fall back cleanly when `DATABASE_URL` is missing, so build shells stay quiet. Real staging and production still require a reachable database for actual content. |
| Next.js proxy convention | READY | Locale redirect behavior now uses `proxy.ts`, resolving the Next.js 16 middleware deprecation warning. |
| End-to-end provider verification | BLOCKED_BY_CREDENTIALS | Payment, webhook, and callback flows still need live FIB credentials and webhook secrets to be fully exercised. |
| Automated tests | PARTIAL | Minimal unit tests exist, but integration and end-to-end coverage are still required before production. |

## 5. Remaining Security Gaps

| Gap | Status | Notes |
| --- | --- | --- |
| Dashboard authorization | READY | Server-side layout guards are in place. |
| Finance and admin action authorization | READY | Finance actions require finance manager or super admin access; admin/reviewer workflow logic is server-side. |
| Ownership checks | READY | Owned-resource checks are enforced in workflow and refund paths. |
| Raw card data storage | READY | No raw card fields are modeled, and provider payload persistence redacts common card and secret fields before storing JSON. |
| Recovery backend abuse prevention | READY_FOR_STAGING | Recovery links use hashed single-use tokens, expiry windows, generic responses, audit logging, an in-process rate-limit hook, and a protected expired-token cleanup job. Shared/distributed rate limiting remains a production operations concern for multi-instance deployments. |

## 6. Remaining Finance And Payment Gaps

| Gap | Status | Notes |
| --- | --- | --- |
| Platform-first payment collection | READY | Implemented. |
| Enrollment before verified capture | READY | Blocked by server-side payment capture checks. |
| Idempotent reconciliation | READY | Payment capture reconciliation is guarded against duplicate processing. |
| Refund and chargeback reversal accounting | READY | Implemented through append-only ledger updates. |
| Live FIB deployment validation | BLOCKED_BY_CREDENTIALS | Requires actual provider credentials and callback/webhook wiring. |

## 7. Remaining Localization And SEO Gaps

| Gap | Status | Notes |
| --- | --- | --- |
| Locale-aware public pages | READY | Implemented for the current public pages. |
| Canonical metadata and alternates | READY | Implemented for the current public pages. |
| Sitemap generation | READY | Implemented. |
| Robots handling | READY | Implemented. |
| Missing public content pages | MISSING | The indexable surface now includes the public trust/legal route set, but search/category routes remain intentionally deferred. |

## 8. Email Recovery Environment

- `EMAIL_PROVIDER` allowed values are `console` and `smtp`.
- `EMAIL_PROVIDER="console"` is local-only and does not deliver real email.
- `EMAIL_PROVIDER="smtp"` is required for staging and production recovery delivery.
- Staging and production recovery delivery requires: `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `APP_BASE_URL`.
- `EMAIL_FROM` is the sender address on password reset and email verification emails.
- `APP_BASE_URL` is used to generate password reset and email verification links.
- `SMTP_PASSWORD` is a secret and must come from the real email provider secret store.
- If the provider requires implicit TLS, also set `SMTP_SECURE="true"`.
- `AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS` and `AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS` control the in-process recovery request rate-limit hook.
- `AUTH_TOKEN_CLEANUP_BATCH_SIZE` controls the protected expired-token cleanup job.
- Run `npm run env:check -- --mode staging` before staging sign-off.
- Run `POST /api/jobs/cleanup-auth-tokens` with `x-kurd-job-secret` to remove expired recovery tokens.

## 9. Launch Blockers

1. Live FIB credentials and webhook secrets are not configured in this environment.
2. A reachable database is still required for real staging and production content.
3. Production email provider configuration is required if password recovery and email verification are in the launch scope.
4. Production operations still need ownership, alerting, restore drills, and support handoff execution even though the runbooks now exist.

## 10. Staging Blockers

1. All launch blockers above.
2. Minimal unit tests exist, but staging still needs manual QA or integration coverage for provider flows.
3. `SUPPORT_EMAIL` should be configured for a live inbox before the staging review is signed off.
4. `EMAIL_PROVIDER`, `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `APP_BASE_URL` should be configured for staging if recovery emails are in scope.
5. `docs/staging-smoke-tests.md` should be executed and signed off after real DB, SMTP, and FIB setup.

## 11. Production Blockers

1. All staging blockers above.
2. Monitoring, backup, and operational runbooks are documented, but production still needs owners, alert wiring, restore drills, and live execution.
3. Production support routing and recovery-email provider configuration (`EMAIL_PROVIDER="smtp"` plus real SMTP credentials and `APP_BASE_URL`) still need to be finalized for a live rollout.
4. Production legal review must be completed using `docs/legal-review-checklist.md`.

## 12. Recommended Fix Order

1. Configure and verify the real runtime environment: `DATABASE_URL`, `APP_URL`, `APP_BASE_URL`, `AUTH_SECRET`, `INTERNAL_JOB_SECRET`, `SUPPORT_EMAIL`, `EMAIL_PROVIDER`, `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and FIB credentials.
2. Confirm the recovery email provider choice and whether the console provider remains dev-only.
3. Schedule the protected `cleanup-auth-tokens` job and decide whether production needs a shared rate-limit backend.
4. Confirm the intentionally deferred route groups remain out of scope for this launch, or schedule them for the next phase.
5. Execute `docs/staging-smoke-tests.md` after real provider setup.
6. Expand tests to cover auth, payment reconciliation, workflow transitions, finance ledger invariants, and provider callbacks end to end.
7. Complete the production monitoring and support runbooks before any live rollout.
