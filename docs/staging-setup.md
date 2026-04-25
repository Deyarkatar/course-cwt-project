# Staging Setup

## 1. Required Staging Services

- PostgreSQL database reachable from the deployed app.
- SMTP/email provider with a verified sender domain or approved sender address.
- FIB staging credentials and provider dashboard access.
- Deployed app URL/domain with HTTPS.
- Secure secret store managed by the deployment platform.
- Live support inbox for `SUPPORT_EMAIL`.
- Monitoring, backup, restore, and support runbooks before production sign-off.

## 2. Required Environment Variables

| Variable | Purpose | Safe placeholder | Local | Staging | Production | Secret |
| --- | --- | --- | --- | --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/kurd_courses` | Required | Required | Required | Yes |
| `APP_URL` | Public app origin for callbacks, sitemap, and robots metadata | `http://localhost:3000` | Required | Required | Required | No |
| `APP_BASE_URL` | Base origin for password reset and verification links | `http://localhost:3000` | Required | Required | Required | No |
| `AUTH_SECRET` | Session signing and recovery-token hashing | `replace-with-a-long-random-secret` | Required | Required | Required | Yes |
| `INTERNAL_JOB_SECRET` | Protects `/api/jobs/*` routes | `replace-with-a-long-random-secret` | Required for jobs | Required | Required | Yes |
| `SUPPORT_EMAIL` | Contact page and reply-to address | `support@kurdcourses.local` | Required | Required | Required | No |
| `DEFAULT_LOCALE` | Default locale redirect | `ku` | Required | Required | Required | No |
| `AUTH_SESSION_COOKIE_NAME` | Session cookie name | `kurd_session` | Required | Required | Required | No |
| `AUTH_SESSION_TTL_DAYS` | Session lifetime | `14` | Required | Required | Required | No |
| `AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS` | In-process recovery request rate-limit window | `900000` | Required | Required | Required | No |
| `AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS` | Max recovery requests per email/IP bucket per window | `5` | Required | Required | Required | No |
| `AUTH_TOKEN_CLEANUP_BATCH_SIZE` | Max expired auth tokens deleted per cleanup run | `500` | Required for cleanup job | Required | Required | No |
| `EMAIL_PROVIDER` | Email delivery mode: `console` or `smtp` | `console` | Optional (console default) | Required (`smtp`) | Required (`smtp`) | No |
| `EMAIL_FROM` | Sender address for auth emails | `Kurd Courses <no-reply@kurdcourses.local>` | Required | Required | Required | No |
| `SMTP_HOST` | SMTP server host | empty | No | Required when `EMAIL_PROVIDER=smtp` | Required when `EMAIL_PROVIDER=smtp` | No |
| `SMTP_PORT` | SMTP server port | `587` | No | Required when `EMAIL_PROVIDER=smtp` | Required when `EMAIL_PROVIDER=smtp` | No |
| `SMTP_USER` | SMTP username | empty | No | Required when `EMAIL_PROVIDER=smtp` | Required when `EMAIL_PROVIDER=smtp` | Yes |
| `SMTP_PASSWORD` | SMTP password/API secret | empty | No | Required when `EMAIL_PROVIDER=smtp` | Required when `EMAIL_PROVIDER=smtp` | Yes |
| `SMTP_SECURE` | Implicit TLS flag | `false` | Optional | Provider-dependent | Provider-dependent | No |
| `REFUND_WINDOW_DAYS` | Refund policy window | `7` | Required | Required | Required | No |
| `REFUND_CONSUMPTION_LIMIT_PERCENT` | Refund consumption limit | `25` | Required | Required | Required | No |
| `PAYOUT_HOLD_DAYS` | Instructor payout hold period | `14` | Required | Required | Required | No |
| `FIB_API_BASE_URL` | FIB API base URL | `https://api.fib.sandbox.example.invalid` | No | Required | Required | No |
| `FIB_WEBHOOK_SECRET` | FIB webhook signature secret | empty | No | Required | Required | Yes |
| `FIB_BEARER_TOKEN` | FIB bearer auth token | empty | No | One auth method required | One auth method required | Yes |
| `FIB_API_KEY` | FIB API key auth | empty | No | One auth method required | One auth method required | Yes |
| `FIB_CLIENT_ID` | FIB client credential ID | empty | No | Required if using client credentials | Required if using client credentials | Yes |
| `FIB_CLIENT_SECRET` | FIB client credential secret | empty | No | Required if using client credentials | Required if using client credentials | Yes |
| `FIB_MERCHANT_ID` | Merchant identifier if required by provider | empty | No | Provider-dependent | Provider-dependent | No |
| `FIB_CALLBACK_SECRET` | Optional callback signature secret | empty | No | Recommended | Required if provider supports it | Yes |
| `FIB_WEBHOOK_SIGNATURE_HEADER` | Webhook signature header name | `x-fib-signature` | Optional | Required | Required | No |
| `FIB_CALLBACK_SIGNATURE_HEADER` | Callback signature header name | `x-fib-callback-signature` | Optional | Provider-dependent | Provider-dependent | No |
| `FIB_CALLBACK_URL` | Provider-dashboard callback URL reference | `http://localhost:3000/api/callbacks/fib/payment` | Reference | Required in FIB dashboard | Required in FIB dashboard | No |
| `FIB_WEBHOOK_URL` | Provider-dashboard webhook URL reference | `http://localhost:3000/api/webhooks/fib/payment` | Reference | Required in FIB dashboard | Required in FIB dashboard | No |

`EMAIL_PROVIDER="console"` is local-only and does not deliver real email. Use `EMAIL_PROVIDER="smtp"` for staging and production recovery delivery. `APP_URL` and `APP_BASE_URL` must match the deployed origin. Run `npm run env:check -- --mode staging` before staging handoff. FIB credentials must come from the real FIB/provider dashboard and must never be committed.

## 3. Database Setup

1. Create a PostgreSQL database for staging.
2. Store the staging connection string as `DATABASE_URL` in the deployment secret store.
3. Run `npm run env:check -- --mode staging` before the first deployment handoff.
4. Run `npx prisma generate` during build or deployment.
5. Run migrations against staging with `npm run prisma:migrate:deploy` or the deployment migration command approved for the environment.
6. Run `npm run prisma:seed` only against the intended staging database.
7. Verify seeded data by signing in with the documented non-production seed accounts and checking public courses, dashboards, ledger examples, and payout examples.

The seed is deterministic and intended for local/staging demo data only. It includes roles, student, approved instructor, reviewer, admin, finance manager, categories, localized translations, instructor profile, course workflow states, lessons, paid orders, captured payments, enrollments, ledger entries, refund examples, and payout examples.

## 4. Email Setup

1. Create or select a staging SMTP sender in the email provider dashboard.
2. Set `EMAIL_PROVIDER="smtp"`.
3. Set `EMAIL_FROM` to the provider-approved sender address.
4. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_SECURE` as required by the provider.
5. Set `APP_BASE_URL` to the staging app origin, for example `https://staging.example.com`.
6. Test forgot password and confirm the received link points at staging.
7. Test verify email and confirm `emailVerifiedAt` updates after the link is used.
8. Confirm sender verification basics are in place: SPF, DKIM, and DMARC or the provider equivalent.
9. Confirm the staging mailbox can receive transactional mail before sign-off.

## 5. FIB Setup

1. Get FIB staging credentials from the real provider dashboard.
2. Set `FIB_API_BASE_URL` to the staging FIB API base URL.
3. Configure one auth method: `FIB_BEARER_TOKEN`, `FIB_API_KEY`, or both `FIB_CLIENT_ID` and `FIB_CLIENT_SECRET`.
4. Set `FIB_WEBHOOK_SECRET` and configure the provider to sign webhook payloads with it.
5. Configure the payment callback URL in FIB: `https://<staging-domain>/api/callbacks/fib/payment`.
6. Configure the payment webhook URL in FIB: `https://<staging-domain>/api/webhooks/fib/payment`.
7. If refund webhooks are enabled, configure: `https://<staging-domain>/api/webhooks/fib/refund`.
8. Set `FIB_CALLBACK_SECRET` if the provider supports callback signing.
9. Create a staging payment from the checkout page.
10. Complete the provider staging payment.
11. Verify webhook capture, payment reconciliation, enrollment creation, and ledger entries.
12. Replay the same webhook event and confirm enrollment and ledger entries are not duplicated.
13. Keep `FIB_CALLBACK_URL` and `FIB_WEBHOOK_URL` in the environment as provider-dashboard reference values for the deployed origin.
14. Confirm the provider supports the chosen auth method before marking the staging payment path ready.

Do not mark FIB ready until provider-side callback/webhook setup has been tested against the real staging provider environment.

## 6. Security Setup

- Generate a strong `AUTH_SECRET` per environment.
- Generate a strong `INTERNAL_JOB_SECRET` per environment.
- Store all secrets in the deployment secret store, not in git.
- Rotate secrets through the deployment platform and document rotation dates.
- Use HTTPS for staging and production origins.
- Restrict job route callers to the scheduler or trusted operations network where possible.
- Treat SMTP passwords, FIB tokens, FIB client secrets, webhook secrets, and callback secrets as credentials.
- Confirm `APP_URL` and `APP_BASE_URL` resolve to the deployed staging origin.
- Confirm `npm run env:check -- --mode staging` passes before the staging smoke test window begins.

## 7. Verification Commands

Run before staging handoff:

```bash
npm run env:check -- --mode staging
npm run typecheck
npm run lint
npm run test
npm run build
npm run prisma:generate
npx prisma validate
npm run prisma:migrate:deploy
npm run prisma:seed
```

If `DATABASE_URL` is not configured, `npx prisma validate`, `npm run prisma:migrate:deploy`, and `npm run prisma:seed` are blocked by environment. Do not fake a live database for staging verification.

## 8. Internal Job Setup

All job routes require the `x-kurd-job-secret` header matching `INTERNAL_JOB_SECRET`.

- `POST /api/jobs/reconcile-payments`
- `POST /api/jobs/payouts`
- `POST /api/jobs/reindex-catalog`
- `POST /api/jobs/cleanup-auth-tokens`

Suggested staging schedule:

- Payment reconciliation: every 10-15 minutes while testing payments.
- Auth token cleanup: daily.
- Catalog reindex/revalidate: after publication or manually during testing.
- Payout release: manual during staging finance QA unless a scheduler is being tested.

Record the scheduler owner and the secret rotation owner before production rollout.

## 9. Staging Smoke-Test Checklist

Use `docs/staging-smoke-tests.md` as the execution checklist. Minimum sign-off before staging readiness:

- Auth sign-up, verify email, sign-in, forgot password, reset password, and sign-out pass.
- Instructor application and approval flow passes.
- Draft, review, approval, and publication flow passes.
- Published course appears publicly; unpublished courses do not.
- FIB staging checkout, callback/webhook capture, enrollment, and ledger entries pass.
- Duplicate webhook does not duplicate enrollment or ledger entries.
- Refund request, approval, settlement, and reversal ledger entries pass.
- Payout hold, payout batch, and manual settlement reference pass.
- Dashboard role and ownership checks pass.
- Sitemap and robots load; private routes are noindex or disallowed where appropriate.

## 10. Operational Setup

- Monitoring checklist: [docs/monitoring-checklist.md](monitoring-checklist.md)
- Backup and restore: [docs/backup-and-restore.md](backup-and-restore.md)
- Support runbook: [docs/support-runbook.md](support-runbook.md)
- Full operating baseline: [docs/operations-runbook.md](operations-runbook.md)
- Production stays blocked until monitoring, backups, domain/SSL, support, legal review, and provider smoke tests are complete.
