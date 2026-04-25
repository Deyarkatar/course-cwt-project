# Payments And Payouts

## 1. Objectives

The payment system must:
- Support FIB web payments as the primary payment method.
- Be ready for additional local payment providers through a common adapter layer.
- Collect the customer payment into the platform first.
- Track the instructor share as an internal payable balance until finance release.
- Use refund-safe payout logic.
- Keep an auditable financial ledger.
- Prevent instructors from receiving funds that should remain on hold for refund risk.

## 2. Financial Rules

| Rule | Decision |
| --- | --- |
| Currency | IQD |
| Platform commission | 30% of eligible collected revenue |
| Instructor share | 70% of eligible collected revenue, tracked as payable balance before release |
| Money storage | Integer minor units |
| Refund window | 7 calendar days after payment capture, subject to consumption limit |
| Consumption limit | Refunds are allowed only if the student has consumed less than 25% of the course |
| Payout hold | 14 calendar days after successful payment capture |
| Payout cadence | Weekly payout batches, executed every Tuesday by default, plus manual settlements when finance requires them |

## 3. Provider Strategy

The platform must treat payment providers as interchangeable adapters behind one internal contract.

Required adapter capabilities:
- Create a checkout or payment session.
- Verify provider callbacks or webhooks.
- Fetch or reconcile payment status.
- Trigger refunds.
- Return provider references for reconciliation.

FIB is the first-class provider. Additional providers must integrate without changing order, enrollment, or ledger business rules.

Provider callbacks and payment events must be reconciled against a unique provider transaction id and stored webhook event record.

Provider payload persistence must never store raw card data. The active implementation redacts common card fields and secret-bearing keys before writing provider JSON to payment or webhook records, but live provider payloads still need to be reviewed during FIB staging certification.

For FIB staging, configure provider-dashboard endpoints as:

- Payment callback: `https://<staging-domain>/api/callbacks/fib/payment`
- Payment webhook: `https://<staging-domain>/api/webhooks/fib/payment`
- Refund webhook, if enabled: `https://<staging-domain>/api/webhooks/fib/refund`

`FIB_CALLBACK_URL` and `FIB_WEBHOOK_URL` in `.env.example` are setup reference values for provider dashboards. Runtime payment callback generation uses `APP_URL`.

## 4. Payment Flow

1. Student selects a published course.
2. Server creates an order in pending state.
3. Server creates a provider payment session.
4. Student completes the external payment flow.
5. Provider callback or webhook reaches the server.
6. Server verifies authenticity and idempotency.
7. Payment is marked successful.
8. Enrollment is created.
9. Ledger transactions are created for gross sale, platform commission, and instructor earnings hold.
10. The order becomes eligible for payout release only after the hold window and refund rules are satisfied.

## 5. Order And Payment States

### Order States

- `PENDING`
- `PAID`
- `REFUND_REQUESTED`
- `REFUNDED`
- `CHARGEBACK`
- `CANCELLED`

### Payment States

- `CREATED`
- `AWAITING_PAYMENT`
- `AUTHORIZED`
- `CAPTURED`
- `FAILED`
- `EXPIRED`
- `REFUNDED`
- `CHARGEBACK`

The payment state is the authoritative source for whether money was received. The order state is the commerce view used by the platform and dashboards.

Recommended payout states:

- `HELD`
- `AVAILABLE`
- `QUEUED`
- `SETTLED`
- `FAILED`
- `REVERSED`

## 6. Commission And Revenue Split

- The platform commission is 30% of the eligible collected revenue.
- The instructor share is 70% of the eligible collected revenue.
- The split is computed after the payment is confirmed and before payout release.
- Refunds and chargebacks reverse the original split proportionally.
- The instructor share is not paid out directly by the gateway; it is released later by finance.

### Example

For a 100,000 IQD course:
- Platform commission: 30,000 IQD
- Instructor share: 70,000 IQD

If that order is fully refunded before payout release, both the platform commission and instructor share are reversed in the ledger.

## 7. Refund Policy

A refund is eligible only when all of the following are true:
- The request is made within 7 calendar days of payment capture.
- The student has consumed less than 25% of the course.
- The course has not been completed or certified.
- There is no unresolved fraud or chargeback issue that blocks the refund.

Policy decisions:
- Refunds are normally full refunds for eligible orders.
- Partial refunds are exceptional and require finance approval.
- Refunds after the normal window require explicit admin or finance override.

## 8. Payout Hold Rules

- Instructor earnings remain on hold for 14 calendar days after successful payment capture.
- A course order that is under refund review cannot be released in a payout batch.
- A chargeback or unresolved dispute blocks payout release until the issue is resolved.
- If a refund happens after a payout was already released, the instructor balance becomes negative or is offset against future payouts.
- Payout release is a finance-controlled action and may occur through a manual settlement or a batch settlement.

## 9. Payout Timing

- The system evaluates payout eligibility continuously or on a scheduled job.
- Eligible balances are batched every Tuesday.
- A payout item is only included when the order has passed the hold window and has no blocking risk conditions.
- Failed payout items stay in a pending or retry state until finance resolves the issue.
- Finance may release a single instructor settlement outside the batch schedule when operationally required.

## 10. Ledger Logic

The ledger is the system of record for financial movement. It must be append-only.

The canonical model is described in `docs/finance-ledger-rules.md`. This file defines the operational flow; the ledger rules document defines the accounting model.

### Required Ledger Entry Types

- `GROSS_SALE`
- `PLATFORM_COMMISSION`
- `INSTRUCTOR_EARNINGS_HOLD`
- `INSTRUCTOR_EARNINGS_RELEASE`
- `REFUND`
- `CHARGEBACK`
- `PAYOUT`
- `ADJUSTMENT`

### Ledger Rules

- Every financial event must create a traceable ledger entry or balanced set of entries.
- Every financial event must create a traceable ledger transaction or balanced set of ledger lines.
- Historical entries must not be edited to fake a new financial truth.
- If a correction is needed, write a reversing entry and a new adjustment entry.
- Ledger entries must reference the source order, payment, refund, or payout batch.
- Reporting screens should derive balances from the ledger, not from ad hoc calculations in the UI.

## 11. Refund-Safe Payout Algorithm

1. Confirm payment capture.
2. Hold the instructor share until the payout window opens.
3. Exclude orders with open refund, dispute, or chargeback conditions.
4. Release eligible earnings into a manual settlement or payout batch.
5. Record proof of transfer for the settlement.
6. On refund after release, create reversal entries and mark the instructor balance negative or reserved.
7. Offset negative balances against future earnings before issuing new payouts.

## 12. Reconciliation Requirements

- Provider transaction ids must be stored and unique.
- Webhooks must be idempotent.
- The finance team must be able to reconcile each payment to a single order and ledger sequence.
- The platform must support manual investigation of failed, reversed, or disputed payments.

## 13. Operational Controls

Finance and admin users should have tools to:
- Inspect payment provider responses.
- Re-run reconciliation when a webhook fails.
- Hold a payout item manually.
- Release a payout manually with audit logging.
- Reverse a payout through a ledger correction if necessary.
- Attach proof of transfer to the settlement record.
- View available, held, settled, and negative instructor balances.

## 14. Non-Negotiable Principle

No payout may be treated as final until the refund and dispute windows have been satisfied and the ledger reflects the release.
