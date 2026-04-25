# Support Runbook

## Purpose

This runbook defines the minimum support process for staging review and production readiness. It is not a claim of operational coverage; it is the checklist the team must complete.

## Support Inbox

- `SUPPORT_EMAIL` must point at a live inbox.
- The inbox owner must be documented before production.
- Support should never request a password, raw token, or full payment secret from a customer.

## Escalation Paths

- Refund request: support triages, finance reviews eligibility, then finance processes the refund and records the reversal entries.
- Instructor support: support verifies account state, then routes approval, suspension, or payout questions to the instructor/admin owner.
- Payment failure: support checks payment status, webhook events, callback logs, and reconciliation state before escalating to finance or operations.
- Payout issue: support checks payout batch state, settlement proof, and ledger balances before escalating.

## Minimum Response Data

- Order number
- Course title or revision identifier
- Payment provider reference
- User locale
- Time of incident
- Support ticket owner

## Safety Rules

- Do not expose raw provider payloads to customers.
- Do not expose internal IDs unless the issue requires them for escalation.
- Use the audit log and finance ledger as the source of truth for sensitive account and payment questions.
