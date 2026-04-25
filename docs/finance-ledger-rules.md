# Finance Ledger Rules

## 1. Purpose

The finance ledger is the authoritative record for money movement in Kurd Courses. It must support platform-first payment collection, internal instructor payable balances, refund-safe payout release, manual or batch settlement, and fully auditable reversals.

## 2. Core Decision

Use a journal model with a parent transaction record and balanced ledger lines.

- `LedgerTransaction` records the business event.
- `LedgerLine` records the debit or credit entries for the event.
- Every transaction must balance to zero across its lines.
- Ledger records are append-only.
- Corrections are written as new reversing transactions, never by editing historical rows.

## 3. Account Model

Recommended account buckets:

- `PLATFORM_CASH`
- `PLATFORM_REVENUE`
- `INSTRUCTOR_PAYABLE_HOLD`
- `INSTRUCTOR_PAYABLE_AVAILABLE`
- `PAYMENT_CLEARING`
- `REFUND_CLEARING`
- `CHARGEBACK_CLEARING`
- `PAYOUT_CLEARING`
- `ADJUSTMENT`

## 4. Event Types

Recommended transaction types:

- `PAYMENT_CAPTURED`
- `INSTRUCTOR_EARNINGS_RESERVED`
- `INSTRUCTOR_EARNINGS_RELEASED`
- `PAYOUT_INITIATED`
- `PAYOUT_SETTLED`
- `REFUND_APPROVED`
- `REFUND_SETTLED`
- `CHARGEBACK_RECORDED`
- `CHARGEBACK_SETTLED`
- `ADJUSTMENT_POSTED`

## 5. Standard Money Flows

### 5.1 Payment Capture

When the provider confirms payment:
- Debit `PLATFORM_CASH` for the full payment amount.
- Credit `PLATFORM_REVENUE` for the 30% platform commission.
- Credit `INSTRUCTOR_PAYABLE_HOLD` for the 70% instructor share.
- Create the corresponding order, payment, enrollment, and audit records in the same transaction.

### 5.2 Payout Hold Release

When the refund window and hold window have expired:
- Debit `INSTRUCTOR_PAYABLE_HOLD`.
- Credit `INSTRUCTOR_PAYABLE_AVAILABLE`.
- Mark the payout-eligible balance as available for finance action.

### 5.3 Payout Settlement

When finance pays the instructor:
- Debit `INSTRUCTOR_PAYABLE_AVAILABLE`.
- Credit `PLATFORM_CASH`.
- Attach the payout settlement reference and proof of transfer.

### 5.4 Refund Before Payout

When a refund is approved before payout release:
- Debit `PLATFORM_REVENUE` for the platform share reversal.
- Debit `INSTRUCTOR_PAYABLE_HOLD` for the instructor share reversal.
- Credit `PLATFORM_CASH` for the refund to the student.
- The balance should net back to zero for the refunded order.

### 5.5 Refund After Payout

When a refund is approved after payout release:
- Debit `PLATFORM_REVENUE` for the platform share reversal.
- Debit `INSTRUCTOR_PAYABLE_AVAILABLE` or a negative recoupment bucket for the instructor share reversal.
- Credit `PLATFORM_CASH` for the refund to the student.
- The instructor balance becomes negative or reserved until future earnings offset it.

### 5.6 Chargeback

When a chargeback occurs:
- Record a `CHARGEBACK_RECORDED` transaction.
- Move the affected amount to a chargeback clearing account.
- Offset the instructor’s available or future payable balance if needed.
- Keep the case open until finance resolves the provider outcome.

## 6. Settlement Records

### `PayoutBatch`

A grouping of one or more instructor payouts that finance intends to execute together.

### `PayoutSettlement`

A concrete money movement record for one payout execution.

Fields should capture:
- settlement mode: `MANUAL` or `BATCH`
- provider or channel reference
- settlement status
- initiated by user
- settled at timestamp
- amount minor
- currency code

### `PayoutTransferProof`

Evidence that the payout was actually transferred.

Acceptable proof types:
- provider receipt id
- bank transfer reference
- uploaded proof document
- wallet transfer confirmation
- finance approval note for manual settlements

## 7. Reconciliation Rules

- Every provider capture must map to exactly one platform order and one ledger transaction group.
- Every payout settlement must map to one or more ledger transactions and one proof record.
- Every refund or chargeback must reference the original order, payment, and affected payout state.
- Reconciliation screens must derive totals from ledger data, not from UI state.

## 8. Audit Rules

- Ledger transactions must retain the actor, source entity, and source reference.
- Manual adjustments require a reason and approver.
- Negative balances must be visible to finance and impossible to hide in the UI.
- Reports must distinguish reserved funds, available funds, and settled payouts.

## 9. Implementation Rule

If a financial action does not create an auditable ledger transaction and a traceable settlement record when needed, the action is incomplete.