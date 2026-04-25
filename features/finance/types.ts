export type LedgerDirection = 'DEBIT' | 'CREDIT';

export type LedgerLineType =
  | 'GROSS_SALE'
  | 'PLATFORM_COMMISSION'
  | 'INSTRUCTOR_EARNINGS_HOLD'
  | 'INSTRUCTOR_EARNINGS_RELEASE'
  | 'REFUND'
  | 'CHARGEBACK'
  | 'PAYOUT'
  | 'ADJUSTMENT';

export type LedgerAccountType =
  | 'PLATFORM_CASH'
  | 'PLATFORM_REVENUE'
  | 'INSTRUCTOR_PAYABLE_HOLD'
  | 'INSTRUCTOR_PAYABLE_AVAILABLE'
  | 'PAYMENT_CLEARING'
  | 'REFUND_CLEARING'
  | 'CHARGEBACK_CLEARING'
  | 'PAYOUT_CLEARING'
  | 'ADJUSTMENT';

export type LedgerTransactionType =
  | 'PAYMENT_CAPTURED'
  | 'INSTRUCTOR_EARNINGS_RESERVED'
  | 'INSTRUCTOR_EARNINGS_RELEASED'
  | 'PAYOUT_INITIATED'
  | 'PAYOUT_SETTLED'
  | 'REFUND_APPROVED'
  | 'REFUND_SETTLED'
  | 'CHARGEBACK_RECORDED'
  | 'ADJUSTMENT_POSTED';

export type PayoutSettlementMode = 'MANUAL' | 'BATCH';

export type PayoutSettlementStatus = 'QUEUED' | 'PROCESSING' | 'SETTLED' | 'FAILED' | 'REVERSED';

export type PayoutBatchStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REVERSED';

export type PayoutItemStatus = 'PENDING' | 'READY' | 'SENT' | 'SETTLED' | 'FAILED' | 'REVERSED';

export type PayoutProofType =
  | 'PROVIDER_RECEIPT'
  | 'BANK_TRANSFER_REFERENCE'
  | 'WALLET_TRANSFER_CONFIRMATION'
  | 'UPLOADED_DOCUMENT'
  | 'FINANCE_NOTE';

export interface LedgerLineInput {
  entryType: LedgerLineType;
  accountType: LedgerAccountType;
  accountId?: string;
  direction: LedgerDirection;
  amountMinor: number;
}

export interface LedgerTransactionInput {
  transactionType: LedgerTransactionType;
  sourceType: string;
  sourceId: string;
  currencyCode: string;
  memo?: string;
  lines: LedgerLineInput[];
}

export interface InstructorBalanceSnapshot {
  instructorProfileId: string;
  availableMinor: number;
  heldMinor: number;
  reservedMinor: number;
  negativeMinor: number;
  capturedAt: Date;
}

export interface PayoutSettlementSummary {
  payoutSettlementId: string;
  settlementMode: PayoutSettlementMode;
  status: PayoutSettlementStatus;
  amountMinor: number;
  currencyCode: string;
  proofCount: number;
}
