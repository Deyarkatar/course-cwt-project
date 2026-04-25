import type { Prisma, PrismaClient } from '@prisma/client';

import { isBalancedDebitCredit, sumMinorAmounts } from '@/lib/domain/finance';

import type { LedgerLineInput, LedgerTransactionInput } from '@/features/finance/types';

export type FinanceLedgerClient = Prisma.TransactionClient | PrismaClient;

export interface PersistLedgerTransactionInput extends LedgerTransactionInput {
  sourceType: string;
  sourceId: string;
  currencyCode: string;
  memo?: string;
  createdByUserId?: string | null;
  instructorProfileId?: string | null;
  orderId?: string | null;
  paymentId?: string | null;
  refundId?: string | null;
  payoutBatchId?: string | null;
  payoutSettlementId?: string | null;
}

export function calculateLedgerTotals(lines: readonly LedgerLineInput[]) {
  const debitTotalMinor = sumMinorAmounts(lines.filter((line) => line.direction === 'DEBIT').map((line) => line.amountMinor));
  const creditTotalMinor = sumMinorAmounts(lines.filter((line) => line.direction === 'CREDIT').map((line) => line.amountMinor));

  return {
    debitTotalMinor,
    creditTotalMinor,
    balanced: isBalancedDebitCredit(debitTotalMinor, creditTotalMinor)
  };
}

export function assertBalancedLedgerTransaction(transaction: LedgerTransactionInput): LedgerTransactionInput {
  const totals = calculateLedgerTotals(transaction.lines);

  if (!totals.balanced) {
    throw new Error('Ledger transaction lines must balance before they can be persisted.');
  }

  return transaction;
}

export function buildLedgerTransaction(transaction: LedgerTransactionInput): LedgerTransactionInput {
  assertBalancedLedgerTransaction(transaction);
  return transaction;
}

export async function persistLedgerTransaction(
  client: FinanceLedgerClient,
  input: PersistLedgerTransactionInput
): Promise<{ id: string }> {
  const transaction = buildLedgerTransaction(input);

  const ledgerTransaction = await client.ledgerTransaction.create({
    data: {
      transactionType: input.transactionType,
      sourceType: input.sourceType,
      sourceId: input.sourceId,
      instructorProfileId: input.instructorProfileId ?? null,
      orderId: input.orderId ?? null,
      paymentId: input.paymentId ?? null,
      refundId: input.refundId ?? null,
      payoutBatchId: input.payoutBatchId ?? null,
      payoutSettlementId: input.payoutSettlementId ?? null,
      currencyCode: input.currencyCode,
      memo: input.memo ?? null,
      createdByUserId: input.createdByUserId ?? null
    }
  });

  await client.ledgerLine.createMany({
    data: transaction.lines.map((line) => ({
      ledgerTransactionId: ledgerTransaction.id,
      entryType: line.entryType,
      accountType: line.accountType,
      accountId: line.accountId ?? null,
      direction: line.direction,
      amountMinor: line.amountMinor
    }))
  });

  return {
    id: ledgerTransaction.id
  };
}
