# Monitoring Checklist

## What To Monitor

- `GET /api/health`
- `GET /api/ready`
- Payment webhook failures
- Payment callback failures
- Failed email sends
- Failed internal jobs
- Refund exceptions
- Payout exceptions
- Auth and recovery failures

## Logging Rules

- Log request IDs, order numbers, payment provider references, job names, and error categories.
- Do not log secrets, raw recovery tokens, raw provider tokens, raw card details, or provider-auth headers.
- Keep provider payload redaction enabled before payload JSON is stored.

## Alert Rules

- Alert on repeated readiness failures.
- Alert on repeated payment reconciliation failures.
- Alert on repeated webhook signature failures.
- Alert on repeated email delivery failures.
- Alert on job route failures for cleanup, reconciliation, or payout processing.
- Alert on refund and payout exceptions that require manual finance review.

## Ownership

- Primary owner: operations/on-call.
- Secondary owner: finance for payment, refund, and payout incidents.
- Secondary owner: support for auth and email incidents.
