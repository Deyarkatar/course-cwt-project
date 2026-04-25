# Operations Runbook

## Purpose

This runbook defines the minimum operating baseline for staging and production. It is intentionally explicit about what still blocks production so the repo does not drift into false readiness.

## Domain And SSL

- Staging and production must use HTTPS.
- `APP_URL` and `APP_BASE_URL` must match the deployed origin exactly.
- `FIB_CALLBACK_URL` and `FIB_WEBHOOK_URL` are provider-dashboard reference values and must point at the deployed origin.
- DNS ownership, certificate renewal, and certificate revocation handling are operational responsibilities.

## Health And Readiness

- `GET /api/health` should report that the process is alive.
- `GET /api/ready` should report that critical dependencies are available.
- Alert on repeated readiness failures, payment reconciliation failures, webhook signature failures, and auth/job errors.

## Job Operations

- `POST /api/jobs/reconcile-payments`
- `POST /api/jobs/payouts`
- `POST /api/jobs/reindex-catalog`
- `POST /api/jobs/cleanup-auth-tokens`
- All job routes require the `x-kurd-job-secret` header matching `INTERNAL_JOB_SECRET`.

## Incident Response

- Payment webhook failure: verify provider signature handling, reconciliation status, and redacted payload storage before retrying.
- Failed email send: check the SMTP sender domain, SMTP auth, and `APP_BASE_URL` used in the recovery link.
- Failed payout: inspect the ledger transaction, payout batch state, and settlement proof before making manual corrections.
- Refund or chargeback exception: verify the order, payment, refund, and ledger reversal entries before publishing a support response.

## Required Runbooks

- Monitoring checklist: [docs/monitoring-checklist.md](monitoring-checklist.md)
- Backup and restore: [docs/backup-and-restore.md](backup-and-restore.md)
- Support handling: [docs/support-runbook.md](support-runbook.md)
- Smoke tests: [docs/staging-smoke-tests.md](staging-smoke-tests.md)
