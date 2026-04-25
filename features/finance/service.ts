import { type PayoutProofType, type PayoutSettlementMode, Prisma, type PrismaClient, type RefundStatus } from '@prisma/client';

import { calculatePlatformCommission, calculateInstructorShare } from '@/lib/domain/commission';
import { calculatePayoutHoldReleaseDate, getPayoutHoldDays, isPayoutEligible } from '@/lib/domain/finance';
import { recordAuditLog } from '@/lib/server/audit';
import { prisma } from '@/lib/server/prisma';

import { persistLedgerTransaction, type FinanceLedgerClient } from '@/features/finance/ledger';
import type { PayoutItemStatus } from '@/features/finance/types';

const OPEN_REFUND_STATUSES: RefundStatus[] = ['REQUESTED', 'APPROVED', 'PROCESSING'];

export interface BalanceState {
  availableMinor: number;
  heldMinor: number;
  reservedMinor: number;
  negativeMinor: number;
}

export interface PaymentCaptureFinancialsInput {
  orderId: string;
  paymentId: string;
  instructorProfileId: string;
  grossAmountMinor: number;
  currencyCode: string;
  actorUserId?: string | null;
}

export interface ReleaseInstructorEarningsInput {
  instructorProfileId: string;
  amountMinor: number;
  currencyCode: string;
  sourceType: string;
  sourceId: string;
  actorUserId?: string | null;
  orderId?: string | null;
  paymentId?: string | null;
  memo?: string;
}

export interface RefundFinancialsInput {
  orderId: string;
  paymentId: string;
  refundId?: string | null;
  instructorProfileId: string;
  grossAmountMinor: number;
  commissionMinor: number;
  instructorShareMinor: number;
  currencyCode: string;
  balanceBucket: 'HELD' | 'AVAILABLE' | 'RESERVED';
  actorUserId?: string | null;
}

export interface ChargebackFinancialsInput {
  orderId: string;
  paymentId: string;
  instructorProfileId: string;
  grossAmountMinor: number;
  commissionMinor: number;
  instructorShareMinor: number;
  currencyCode: string;
  balanceBucket: 'HELD' | 'AVAILABLE' | 'RESERVED';
  actorUserId?: string | null;
}

export interface PayoutReleaseCandidate {
  instructorProfileId: string;
  amountMinor: number;
  paymentIds: string[];
}

export interface PayoutBatchQueueInput {
  initiatedByUserId?: string | null;
  settlementMode: PayoutSettlementMode;
  currencyCode: string;
  candidates: PayoutReleaseCandidate[];
  batchNumber?: string;
  notes?: string;
}

export interface CreateManualPayoutSettlementInput {
  instructorProfileId: string;
  amountMinor?: number;
  currencyCode: string;
  initiatedByUserId?: string | null;
  notes?: string;
}

export interface SettlePayoutSettlementInput {
  settlementId: string;
  settledByUserId?: string | null;
  providerCode?: string | null;
  providerReference?: string | null;
  proof?: {
    proofType: PayoutProofType;
    proofReference?: string | null;
    proofUrl?: string | null;
  };
}

export interface MarkPayoutSettlementSentInput {
  settlementId: string;
  sentByUserId?: string | null;
  providerCode?: string | null;
  providerReference?: string | null;
  notes?: string;
}

export interface FailPayoutSettlementInput {
  settlementId: string;
  failedByUserId?: string | null;
  failureReason: string;
  reverse?: boolean;
}

export interface RetryPayoutSettlementInput {
  settlementId: string;
  retriedByUserId?: string | null;
  notes?: string;
}

export interface InstructorBalanceSummary {
  instructorProfileId: string;
  availableMinor: number;
  heldMinor: number;
  reservedMinor: number;
  negativeMinor: number;
}

export interface InstructorFinanceSummary extends InstructorBalanceSummary {
  paidOutMinor: number;
}

export interface InstructorPayoutEligibilitySummary {
  instructorProfileId: string;
  eligible: boolean;
  requestedAmountMinor: number;
  availableMinor: number;
  heldMinor: number;
  reservedMinor: number;
  negativeMinor: number;
  blockers: {
    openRefundCount: number;
    chargebackCount: number;
  };
  reasons: string[];
}

interface HeldReleaseUnit {
  releaseSourceId: string;
  instructorProfileId: string;
  orderId: string;
  paymentId: string;
  amountMinor: number;
  currencyCode: string;
}

function isPrismaClient(client: FinanceLedgerClient): client is PrismaClient {
  return typeof (client as PrismaClient).$transaction === 'function';
}

async function runAtomic<T>(client: FinanceLedgerClient, callback: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  if (isPrismaClient(client)) {
    return client.$transaction((tx) => callback(tx), {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable
    });
  }

  return callback(client as Prisma.TransactionClient);
}

function zeroBalanceState(): BalanceState {
  return {
    availableMinor: 0,
    heldMinor: 0,
    reservedMinor: 0,
    negativeMinor: 0
  };
}

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function normalizeBalanceState(state: BalanceState): BalanceState {
  const nextState = { ...state };

  if (nextState.availableMinor < 0) {
    nextState.negativeMinor += Math.abs(nextState.availableMinor);
    nextState.availableMinor = 0;
  }

  if (nextState.heldMinor < 0) {
    nextState.negativeMinor += Math.abs(nextState.heldMinor);
    nextState.heldMinor = 0;
  }

  if (nextState.reservedMinor < 0) {
    nextState.negativeMinor += Math.abs(nextState.reservedMinor);
    nextState.reservedMinor = 0;
  }

  if (nextState.negativeMinor < 0) {
    nextState.negativeMinor = 0;
  }

  return nextState;
}

function assertPositiveMinor(amountMinor: number, fieldName: string): void {
  if (!Number.isInteger(amountMinor) || amountMinor <= 0) {
    throw new Error(`${fieldName} must be a positive integer minor amount.`);
  }
}

function sumSignedAmounts(
  rows: Array<{
    accountType: string;
    direction: 'DEBIT' | 'CREDIT';
    _sum: { amountMinor: number | null };
  }>,
  accountType: string
): number {
  let signedAmount = 0;

  for (const row of rows) {
    if (row.accountType !== accountType) {
      continue;
    }

    const amountMinor = row._sum.amountMinor ?? 0;
    signedAmount += row.direction === 'CREDIT' ? amountMinor : -amountMinor;
  }

  return signedAmount;
}

async function deriveInstructorBalanceState(client: FinanceLedgerClient, instructorProfileId: string): Promise<BalanceState> {
  const groupedRows = await client.ledgerLine.groupBy({
    by: ['accountType', 'direction'],
    where: {
      accountId: instructorProfileId,
      accountType: {
        in: ['INSTRUCTOR_PAYABLE_HOLD', 'INSTRUCTOR_PAYABLE_AVAILABLE', 'PAYOUT_CLEARING']
      }
    },
    _sum: {
      amountMinor: true
    }
  });

  if (groupedRows.length === 0) {
    return zeroBalanceState();
  }

  return normalizeBalanceState({
    heldMinor: sumSignedAmounts(groupedRows, 'INSTRUCTOR_PAYABLE_HOLD'),
    availableMinor: sumSignedAmounts(groupedRows, 'INSTRUCTOR_PAYABLE_AVAILABLE'),
    reservedMinor: sumSignedAmounts(groupedRows, 'PAYOUT_CLEARING'),
    negativeMinor: 0
  });
}

async function syncInstructorBalanceSnapshot(client: FinanceLedgerClient, instructorProfileId: string): Promise<InstructorBalanceSummary> {
  const state = await deriveInstructorBalanceState(client, instructorProfileId);
  return writeBalanceSnapshot(client, instructorProfileId, state);
}

function getRefundBucketAccountType(bucket: RefundFinancialsInput['balanceBucket']): 'INSTRUCTOR_PAYABLE_HOLD' | 'INSTRUCTOR_PAYABLE_AVAILABLE' | 'PAYOUT_CLEARING' {
  if (bucket === 'HELD') {
    return 'INSTRUCTOR_PAYABLE_HOLD';
  }

  if (bucket === 'RESERVED') {
    return 'PAYOUT_CLEARING';
  }

  return 'INSTRUCTOR_PAYABLE_AVAILABLE';
}

async function reservePayoutAmountForSettlement(
  client: FinanceLedgerClient,
  input: {
    settlementId: string;
    payoutBatchId?: string | null;
    instructorProfileId: string;
    amountMinor: number;
    currencyCode: string;
    actorUserId?: string | null;
  }
): Promise<void> {
  if (input.amountMinor <= 0) {
    return;
  }

  await persistLedgerTransaction(client, {
    transactionType: 'PAYOUT_INITIATED',
    sourceType: 'PAYOUT_SETTLEMENT',
    sourceId: input.settlementId,
    instructorProfileId: input.instructorProfileId,
    payoutBatchId: input.payoutBatchId ?? null,
    payoutSettlementId: input.settlementId,
    currencyCode: input.currencyCode,
    createdByUserId: input.actorUserId ?? null,
    lines: [
      {
        entryType: 'PAYOUT',
        accountType: 'INSTRUCTOR_PAYABLE_AVAILABLE',
        accountId: input.instructorProfileId,
        direction: 'DEBIT',
        amountMinor: input.amountMinor
      },
      {
        entryType: 'PAYOUT',
        accountType: 'PAYOUT_CLEARING',
        accountId: input.instructorProfileId,
        direction: 'CREDIT',
        amountMinor: input.amountMinor
      }
    ]
  });
}

async function releaseReservedPayoutAmountForSettlement(
  client: FinanceLedgerClient,
  input: {
    settlementId: string;
    instructorProfileId: string;
    amountMinor: number;
    currencyCode: string;
    actorUserId?: string | null;
    reason: string;
  }
): Promise<void> {
  if (input.amountMinor <= 0) {
    return;
  }

  await persistLedgerTransaction(client, {
    transactionType: 'ADJUSTMENT_POSTED',
    sourceType: 'PAYOUT_SETTLEMENT_REVERSAL',
    sourceId: input.settlementId,
    instructorProfileId: input.instructorProfileId,
    payoutSettlementId: input.settlementId,
    currencyCode: input.currencyCode,
    memo: input.reason,
    createdByUserId: input.actorUserId ?? null,
    lines: [
      {
        entryType: 'ADJUSTMENT',
        accountType: 'PAYOUT_CLEARING',
        accountId: input.instructorProfileId,
        direction: 'DEBIT',
        amountMinor: input.amountMinor
      },
      {
        entryType: 'ADJUSTMENT',
        accountType: 'INSTRUCTOR_PAYABLE_AVAILABLE',
        accountId: input.instructorProfileId,
        direction: 'CREDIT',
        amountMinor: input.amountMinor
      }
    ]
  });
}

async function listEligibleHeldReleaseUnits(
  client: FinanceLedgerClient = prisma,
  asOf = new Date(),
  holdDays = getPayoutHoldDays()
): Promise<HeldReleaseUnit[]> {
  const releaseCutoff = new Date(asOf.getTime() - holdDays * 24 * 60 * 60 * 1000);
  const capturedPayments = await client.payment.findMany({
    where: {
      status: 'CAPTURED',
      verifiedAt: {
        not: null,
        lte: releaseCutoff
      },
      order: {
        status: 'PAID'
      },
      refunds: {
        none: {
          status: {
            in: OPEN_REFUND_STATUSES
          }
        }
      }
    },
    include: {
      order: {
        include: {
          refunds: {
            where: {
              status: {
                in: OPEN_REFUND_STATUSES
              }
            },
            select: {
              id: true
            }
          },
          items: {
            include: {
              course: {
                select: {
                  instructorProfileId: true
                }
              }
            }
          }
        }
      }
    }
  });

  const candidateOrderItemIds = capturedPayments.flatMap((payment) => payment.order.items.map((item) => item.id));
  const existingReleaseRows =
    candidateOrderItemIds.length === 0
      ? []
      : await client.ledgerTransaction.findMany({
          where: {
            transactionType: 'INSTRUCTOR_EARNINGS_RELEASED',
            sourceType: 'PAYOUT_HOLD_RELEASE',
            sourceId: {
              in: candidateOrderItemIds
            }
          },
          select: {
            sourceId: true
          }
        });
  const releasedOrderItemIds = new Set(existingReleaseRows.map((row) => row.sourceId));
  const units: HeldReleaseUnit[] = [];

  for (const payment of capturedPayments) {
    if (!payment.verifiedAt || !isPayoutEligible(payment.verifiedAt, holdDays, asOf)) {
      continue;
    }

    if (payment.order.refunds.length > 0) {
      continue;
    }

    for (const item of payment.order.items) {
      if (releasedOrderItemIds.has(item.id)) {
        continue;
      }

      units.push({
        releaseSourceId: item.id,
        instructorProfileId: item.course.instructorProfileId,
        orderId: payment.orderId,
        paymentId: payment.id,
        amountMinor: item.instructorShareMinor * item.quantity,
        currencyCode: payment.currencyCode
      });
    }
  }

  return units.filter((unit) => unit.amountMinor > 0);
}

async function updatePayoutItemStatuses(
  client: FinanceLedgerClient,
  payoutSettlementId: string,
  status: PayoutItemStatus,
  input?: {
    failureReason?: string | null;
    paidAt?: Date | null;
  }
): Promise<void> {
  await client.payoutItem.updateMany({
    where: {
      payoutSettlementId
    },
    data: {
      status,
      failureReason: input?.failureReason ?? null,
      paidAt: input?.paidAt ?? null
    }
  });
}

async function getInstructorPayoutBlockers(
  client: FinanceLedgerClient,
  instructorProfileId: string
): Promise<{ openRefundCount: number; chargebackCount: number }> {
  const [openRefundCount, chargebackCount] = await Promise.all([
    client.refund.count({
      where: {
        status: {
          in: OPEN_REFUND_STATUSES
        },
        order: {
          items: {
            some: {
              course: {
                instructorProfileId
              }
            }
          }
        }
      }
    }),
    client.payment.count({
      where: {
        status: 'CHARGEBACK',
        order: {
          items: {
            some: {
              course: {
                instructorProfileId
              }
            }
          }
        }
      }
    })
  ]);

  return {
    openRefundCount,
    chargebackCount
  };
}

async function refreshPayoutBatchStatus(client: FinanceLedgerClient, payoutBatchId?: string | null): Promise<void> {
  if (!payoutBatchId) {
    return;
  }

  const batch = await client.payoutBatch.findUnique({
    where: {
      id: payoutBatchId
    },
    select: {
      id: true,
      status: true,
      startedAt: true,
      completedAt: true
    }
  });

  if (!batch) {
    return;
  }

  const settlements = await client.payoutSettlement.findMany({
    where: {
      payoutBatchId
    },
    select: {
      status: true
    }
  });

  if (settlements.length === 0) {
    return;
  }

  const statuses = settlements.map((settlement) => settlement.status);
  const allSettled = statuses.every((status) => status === 'SETTLED');
  const allReversed = statuses.every((status) => status === 'REVERSED');
  const allFailedOrReversed = statuses.every((status) => status === 'FAILED' || status === 'REVERSED');
  const hasProcessing = statuses.some((status) => status === 'PROCESSING');
  const hasQueued = statuses.some((status) => status === 'QUEUED');

  const nextStatus = allSettled
    ? 'COMPLETED'
    : hasProcessing
      ? 'PROCESSING'
      : hasQueued
        ? 'QUEUED'
        : allFailedOrReversed
          ? allReversed
            ? 'REVERSED'
            : 'FAILED'
          : 'FAILED';

  const nextStartedAt = nextStatus === 'PROCESSING' ? (batch.startedAt ?? new Date()) : batch.startedAt;
  const nextCompletedAt =
    nextStatus === 'COMPLETED' || nextStatus === 'FAILED' || nextStatus === 'REVERSED'
      ? (batch.completedAt ?? new Date())
      : null;

  if (
    batch.status === nextStatus &&
    (batch.startedAt?.getTime() ?? null) === (nextStartedAt?.getTime() ?? null) &&
    (batch.completedAt?.getTime() ?? null) === (nextCompletedAt?.getTime() ?? null)
  ) {
    return;
  }

  await client.payoutBatch.update({
    where: {
      id: payoutBatchId
    },
    data: {
      status: nextStatus,
      startedAt: nextStartedAt,
      completedAt: nextCompletedAt
    }
  });
}

export async function getLatestInstructorBalanceState(
  client: FinanceLedgerClient = prisma,
  instructorProfileId: string
): Promise<InstructorBalanceSummary> {
  const state = await deriveInstructorBalanceState(client, instructorProfileId);

  return {
    instructorProfileId,
    availableMinor: state.availableMinor,
    heldMinor: state.heldMinor,
    reservedMinor: state.reservedMinor,
    negativeMinor: state.negativeMinor
  };
}

export async function getInstructorFinanceSummary(
  client: FinanceLedgerClient = prisma,
  instructorProfileId: string
): Promise<InstructorFinanceSummary> {
  const balance = await getLatestInstructorBalanceState(client, instructorProfileId);
  const paidOutAggregation = await client.payoutSettlement.aggregate({
    where: {
      instructorProfileId,
      status: 'SETTLED'
    },
    _sum: {
      amountMinor: true
    }
  });

  return {
    ...balance,
    paidOutMinor: paidOutAggregation._sum.amountMinor ?? 0
  };
}

export async function evaluateInstructorPayoutEligibility(
  client: FinanceLedgerClient = prisma,
  input: {
    instructorProfileId: string;
    requestedAmountMinor?: number;
    minimumAmountMinor?: number;
  }
): Promise<InstructorPayoutEligibilitySummary> {
  const minimumAmountMinor = input.minimumAmountMinor ?? 1;
  const balance = await getLatestInstructorBalanceState(client, input.instructorProfileId);
  const requestedAmountMinor = input.requestedAmountMinor ?? balance.availableMinor;
  const blockers = await getInstructorPayoutBlockers(client, input.instructorProfileId);
  const reasons: string[] = [];

  if (requestedAmountMinor < minimumAmountMinor) {
    reasons.push(`Requested payout amount must be at least ${minimumAmountMinor} minor units.`);
  }

  if (requestedAmountMinor > balance.availableMinor) {
    reasons.push('Available balance is not sufficient for payout.');
  }

  if (blockers.openRefundCount > 0) {
    reasons.push('Instructor has unresolved refund requests.');
  }

  if (blockers.chargebackCount > 0) {
    reasons.push('Instructor has unresolved chargeback items.');
  }

  return {
    instructorProfileId: input.instructorProfileId,
    eligible: reasons.length === 0,
    requestedAmountMinor,
    availableMinor: balance.availableMinor,
    heldMinor: balance.heldMinor,
    reservedMinor: balance.reservedMinor,
    negativeMinor: balance.negativeMinor,
    blockers,
    reasons
  };
}

export async function writeBalanceSnapshot(
  client: FinanceLedgerClient = prisma,
  instructorProfileId: string,
  state: BalanceState
): Promise<InstructorBalanceSummary> {
  const normalizedState = normalizeBalanceState(state);

  await client.balanceSnapshot.create({
    data: {
      instructorProfileId,
      availableMinor: normalizedState.availableMinor,
      heldMinor: normalizedState.heldMinor,
      reservedMinor: normalizedState.reservedMinor,
      negativeMinor: normalizedState.negativeMinor,
      capturedAt: new Date()
    }
  });

  return {
    instructorProfileId,
    availableMinor: normalizedState.availableMinor,
    heldMinor: normalizedState.heldMinor,
    reservedMinor: normalizedState.reservedMinor,
    negativeMinor: normalizedState.negativeMinor
  };
}

export async function recordPaymentCaptureFinancials(
  client: FinanceLedgerClient = prisma,
  input: PaymentCaptureFinancialsInput
): Promise<{ commissionMinor: number; instructorShareMinor: number; balance: InstructorBalanceSummary }> {
  const commissionMinor = calculatePlatformCommission(input.grossAmountMinor);
  const instructorShareMinor = calculateInstructorShare(input.grossAmountMinor, commissionMinor);

  await persistLedgerTransaction(client, {
    transactionType: 'PAYMENT_CAPTURED',
    sourceType: 'PAYMENT',
    sourceId: input.paymentId,
    instructorProfileId: input.instructorProfileId,
    orderId: input.orderId,
    paymentId: input.paymentId,
    currencyCode: input.currencyCode,
    createdByUserId: input.actorUserId ?? null,
    lines: [
      {
        entryType: 'GROSS_SALE',
        accountType: 'PLATFORM_CASH',
        direction: 'DEBIT',
        amountMinor: input.grossAmountMinor
      },
      {
        entryType: 'PLATFORM_COMMISSION',
        accountType: 'PLATFORM_REVENUE',
        direction: 'CREDIT',
        amountMinor: commissionMinor
      },
      {
        entryType: 'INSTRUCTOR_EARNINGS_HOLD',
        accountType: 'INSTRUCTOR_PAYABLE_HOLD',
        accountId: input.instructorProfileId,
        direction: 'CREDIT',
        amountMinor: instructorShareMinor
      }
    ]
  });

  const balance = await syncInstructorBalanceSnapshot(client, input.instructorProfileId);

  await recordAuditLog(
    {
      actorUserId: input.actorUserId ?? null,
      actionType: 'PAYMENT_CAPTURED',
      entityType: 'Payment',
      entityId: input.paymentId,
      afterJson: toJsonValue({
        orderId: input.orderId,
        instructorProfileId: input.instructorProfileId,
        grossAmountMinor: input.grossAmountMinor,
        commissionMinor,
        instructorShareMinor,
        balance
      })
    },
    client
  );

  return {
    commissionMinor,
    instructorShareMinor,
    balance
  };
}

export async function releaseHeldInstructorEarnings(
  client: FinanceLedgerClient = prisma,
  input: ReleaseInstructorEarningsInput
): Promise<{ balance: InstructorBalanceSummary }> {
  assertPositiveMinor(input.amountMinor, 'amountMinor');

  const existingRelease = await client.ledgerTransaction.findFirst({
    where: {
      transactionType: 'INSTRUCTOR_EARNINGS_RELEASED',
      sourceType: input.sourceType,
      sourceId: input.sourceId
    },
    select: {
      id: true
    }
  });

  if (existingRelease) {
    return {
      balance: await getLatestInstructorBalanceState(client, input.instructorProfileId)
    };
  }

  const currentBalance = await getLatestInstructorBalanceState(client, input.instructorProfileId);

  if (currentBalance.heldMinor < input.amountMinor) {
    throw new Error('Held balance is not sufficient for release.');
  }

  await persistLedgerTransaction(client, {
    transactionType: 'INSTRUCTOR_EARNINGS_RELEASED',
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    instructorProfileId: input.instructorProfileId,
    orderId: input.orderId ?? null,
    paymentId: input.paymentId ?? null,
    currencyCode: input.currencyCode,
    memo: input.memo,
    createdByUserId: input.actorUserId ?? null,
    lines: [
      {
        entryType: 'INSTRUCTOR_EARNINGS_RELEASE',
        accountType: 'INSTRUCTOR_PAYABLE_HOLD',
        accountId: input.instructorProfileId,
        direction: 'DEBIT',
        amountMinor: input.amountMinor
      },
      {
        entryType: 'INSTRUCTOR_EARNINGS_RELEASE',
        accountType: 'INSTRUCTOR_PAYABLE_AVAILABLE',
        accountId: input.instructorProfileId,
        direction: 'CREDIT',
        amountMinor: input.amountMinor
      }
    ]
  });

  const balance = await syncInstructorBalanceSnapshot(client, input.instructorProfileId);

  await recordAuditLog(
    {
      actorUserId: input.actorUserId ?? null,
      actionType: 'INSTRUCTOR_EARNINGS_RELEASED',
      entityType: 'InstructorProfile',
      entityId: input.instructorProfileId,
      afterJson: toJsonValue({
        sourceType: input.sourceType,
        sourceId: input.sourceId,
        amountMinor: input.amountMinor,
        orderId: input.orderId ?? null,
        paymentId: input.paymentId ?? null,
        balance
      })
    },
    client
  );

  return {
    balance
  };
}

export async function recordRefundFinancials(
  client: FinanceLedgerClient = prisma,
  input: RefundFinancialsInput
): Promise<{ balance: InstructorBalanceSummary }> {
  const instructorAccountType = getRefundBucketAccountType(input.balanceBucket);

  await persistLedgerTransaction(client, {
    transactionType: 'REFUND_SETTLED',
    sourceType: 'REFUND',
    sourceId: input.refundId ?? input.paymentId,
    instructorProfileId: input.instructorProfileId,
    orderId: input.orderId,
    paymentId: input.paymentId,
    refundId: input.refundId ?? null,
    currencyCode: input.currencyCode,
    createdByUserId: input.actorUserId ?? null,
    lines: [
      {
        entryType: 'REFUND',
        accountType: 'PLATFORM_REVENUE',
        direction: 'DEBIT',
        amountMinor: input.commissionMinor
      },
      {
        entryType: 'REFUND',
        accountType: instructorAccountType,
        accountId: input.instructorProfileId,
        direction: 'DEBIT',
        amountMinor: input.instructorShareMinor
      },
      {
        entryType: 'REFUND',
        accountType: 'PLATFORM_CASH',
        direction: 'CREDIT',
        amountMinor: input.grossAmountMinor
      }
    ]
  });

  const balance = await syncInstructorBalanceSnapshot(client, input.instructorProfileId);

  await recordAuditLog(
    {
      actorUserId: input.actorUserId ?? null,
      actionType: 'REFUND_SETTLED',
      entityType: 'Refund',
      entityId: input.refundId ?? input.paymentId,
      afterJson: toJsonValue({
        orderId: input.orderId,
        paymentId: input.paymentId,
        instructorProfileId: input.instructorProfileId,
        grossAmountMinor: input.grossAmountMinor,
        commissionMinor: input.commissionMinor,
        instructorShareMinor: input.instructorShareMinor,
        balanceBucket: input.balanceBucket,
        balance
      })
    },
    client
  );

  return {
    balance
  };
}

export async function recordChargebackFinancials(
  client: FinanceLedgerClient = prisma,
  input: ChargebackFinancialsInput
): Promise<{ balance: InstructorBalanceSummary }> {
  const instructorAccountType = getRefundBucketAccountType(input.balanceBucket);

  await persistLedgerTransaction(client, {
    transactionType: 'CHARGEBACK_RECORDED',
    sourceType: 'CHARGEBACK',
    sourceId: input.paymentId,
    instructorProfileId: input.instructorProfileId,
    orderId: input.orderId,
    paymentId: input.paymentId,
    currencyCode: input.currencyCode,
    createdByUserId: input.actorUserId ?? null,
    lines: [
      {
        entryType: 'CHARGEBACK',
        accountType: 'CHARGEBACK_CLEARING',
        direction: 'DEBIT',
        amountMinor: input.grossAmountMinor
      },
      {
        entryType: 'CHARGEBACK',
        accountType: instructorAccountType,
        accountId: input.instructorProfileId,
        direction: 'DEBIT',
        amountMinor: input.instructorShareMinor
      },
      {
        entryType: 'CHARGEBACK',
        accountType: 'PLATFORM_CASH',
        direction: 'CREDIT',
        amountMinor: input.grossAmountMinor
      }
    ]
  });

  const balance = await syncInstructorBalanceSnapshot(client, input.instructorProfileId);

  await recordAuditLog(
    {
      actorUserId: input.actorUserId ?? null,
      actionType: 'CHARGEBACK_RECORDED',
      entityType: 'Payment',
      entityId: input.paymentId,
      afterJson: toJsonValue({
        orderId: input.orderId,
        instructorProfileId: input.instructorProfileId,
        grossAmountMinor: input.grossAmountMinor,
        commissionMinor: input.commissionMinor,
        instructorShareMinor: input.instructorShareMinor,
        balanceBucket: input.balanceBucket,
        balance
      })
    },
    client
  );

  return {
    balance
  };
}

export async function computeEligiblePayoutReleaseCandidates(
  client: FinanceLedgerClient = prisma,
  asOf = new Date(),
  holdDays = getPayoutHoldDays()
): Promise<PayoutReleaseCandidate[]> {
  const units = await listEligibleHeldReleaseUnits(client, asOf, holdDays);
  const candidates = new Map<string, PayoutReleaseCandidate>();

  for (const unit of units) {
    const existing = candidates.get(unit.instructorProfileId);

    if (!existing) {
      candidates.set(unit.instructorProfileId, {
        instructorProfileId: unit.instructorProfileId,
        amountMinor: unit.amountMinor,
        paymentIds: [unit.paymentId]
      });
      continue;
    }

    existing.amountMinor += unit.amountMinor;

    if (!existing.paymentIds.includes(unit.paymentId)) {
      existing.paymentIds.push(unit.paymentId);
    }
  }

  return Array.from(candidates.values()).filter((candidate) => candidate.amountMinor > 0);
}

export async function computeAvailablePayoutCandidates(
  client: FinanceLedgerClient = prisma,
  input?: {
    instructorProfileIds?: string[];
    minimumAmountMinor?: number;
  }
): Promise<PayoutReleaseCandidate[]> {
  const minimumAmountMinor = input?.minimumAmountMinor ?? 1;
  const instructorProfiles = await client.instructorProfile.findMany({
    where: input?.instructorProfileIds
      ? {
          id: {
            in: input.instructorProfileIds
          }
        }
      : undefined,
    select: {
      id: true
    }
  });
  const candidates: PayoutReleaseCandidate[] = [];

  for (const instructorProfile of instructorProfiles) {
    const eligibility = await evaluateInstructorPayoutEligibility(client, {
      instructorProfileId: instructorProfile.id,
      minimumAmountMinor
    });

    if (!eligibility.eligible) {
      continue;
    }

    candidates.push({
      instructorProfileId: instructorProfile.id,
      amountMinor: eligibility.availableMinor,
      paymentIds: []
    });
  }

  return candidates;
}

export async function queuePayoutBatch(
  client: FinanceLedgerClient = prisma,
  input: PayoutBatchQueueInput
): Promise<{ payoutBatchId: string; payoutSettlementIds: string[] }> {
  if (input.candidates.length === 0) {
    throw new Error('At least one payout candidate is required.');
  }

  const deduplicatedCandidates = new Map<string, number>();

  for (const candidate of input.candidates) {
    assertPositiveMinor(candidate.amountMinor, 'candidate.amountMinor');
    deduplicatedCandidates.set(
      candidate.instructorProfileId,
      (deduplicatedCandidates.get(candidate.instructorProfileId) ?? 0) + candidate.amountMinor
    );
  }

  return runAtomic(client, async (transaction) => {
    const batchNumber = input.batchNumber ?? `PAYOUT-${Date.now()}`;
    const payoutBatch = await transaction.payoutBatch.create({
      data: {
        batchNumber,
        initiatedByUserId: input.initiatedByUserId ?? null,
        status: 'QUEUED',
        currencyCode: input.currencyCode,
        totalAmountMinor: Array.from(deduplicatedCandidates.values()).reduce((total, amountMinor) => total + amountMinor, 0)
      }
    });
    const payoutSettlementIds: string[] = [];

    for (const [instructorProfileId, amountMinor] of deduplicatedCandidates.entries()) {
      const eligibility = await evaluateInstructorPayoutEligibility(transaction, {
        instructorProfileId,
        requestedAmountMinor: amountMinor,
        minimumAmountMinor: 1
      });

      if (!eligibility.eligible) {
        throw new Error(`Instructor ${instructorProfileId} is not payout-eligible: ${eligibility.reasons.join(' ')}`);
      }

      const settlement = await transaction.payoutSettlement.create({
        data: {
          payoutBatchId: payoutBatch.id,
          instructorProfileId,
          settlementMode: input.settlementMode,
          status: 'QUEUED',
          amountMinor,
          currencyCode: input.currencyCode,
          initiatedByUserId: input.initiatedByUserId ?? null,
          notes: input.notes ?? null
        }
      });

      payoutSettlementIds.push(settlement.id);

      await transaction.payoutItem.create({
        data: {
          payoutBatchId: payoutBatch.id,
          payoutSettlementId: settlement.id,
          instructorProfileId,
          amountMinor,
          status: 'READY'
        }
      });

      await reservePayoutAmountForSettlement(transaction, {
        settlementId: settlement.id,
        payoutBatchId: payoutBatch.id,
        instructorProfileId,
        amountMinor,
        currencyCode: input.currencyCode,
        actorUserId: input.initiatedByUserId ?? null
      });

      await syncInstructorBalanceSnapshot(transaction, instructorProfileId);
    }

    await recordAuditLog(
      {
        actorUserId: input.initiatedByUserId ?? null,
        actionType: 'PAYOUT_BATCH_QUEUED',
        entityType: 'PayoutBatch',
        entityId: payoutBatch.id,
        afterJson: toJsonValue({
          payoutSettlementIds,
          totalAmountMinor: payoutBatch.totalAmountMinor,
          currencyCode: input.currencyCode,
          settlementMode: input.settlementMode
        })
      },
      transaction
    );

    return {
      payoutBatchId: payoutBatch.id,
      payoutSettlementIds
    };
  });
}

export async function createManualPayoutSettlement(
  client: FinanceLedgerClient = prisma,
  input: CreateManualPayoutSettlementInput
): Promise<{ payoutSettlementId: string; payoutItemId: string; reservedAmountMinor: number }> {
  return runAtomic(client, async (transaction) => {
    const balance = await getLatestInstructorBalanceState(transaction, input.instructorProfileId);
    const amountMinor = input.amountMinor ?? balance.availableMinor;
    assertPositiveMinor(amountMinor, 'amountMinor');

    const eligibility = await evaluateInstructorPayoutEligibility(transaction, {
      instructorProfileId: input.instructorProfileId,
      requestedAmountMinor: amountMinor,
      minimumAmountMinor: 1
    });

    if (!eligibility.eligible) {
      throw new Error(`Manual payout settlement is not eligible: ${eligibility.reasons.join(' ')}`);
    }

    const payoutBatch = await transaction.payoutBatch.create({
      data: {
        batchNumber: `PAYOUT-MANUAL-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        status: 'QUEUED',
        initiatedByUserId: input.initiatedByUserId ?? null,
        currencyCode: input.currencyCode,
        totalAmountMinor: amountMinor
      }
    });

    const settlement = await transaction.payoutSettlement.create({
      data: {
        payoutBatchId: payoutBatch.id,
        settlementMode: 'MANUAL',
        status: 'QUEUED',
        instructorProfileId: input.instructorProfileId,
        amountMinor,
        currencyCode: input.currencyCode,
        initiatedByUserId: input.initiatedByUserId ?? null,
        notes: input.notes ?? null
      }
    });

    const payoutItem = await transaction.payoutItem.create({
      data: {
        payoutBatchId: payoutBatch.id,
        payoutSettlementId: settlement.id,
        instructorProfileId: input.instructorProfileId,
        amountMinor,
        status: 'READY'
      }
    });

    await reservePayoutAmountForSettlement(transaction, {
      settlementId: settlement.id,
      payoutBatchId: payoutBatch.id,
      instructorProfileId: input.instructorProfileId,
      amountMinor,
      currencyCode: input.currencyCode,
      actorUserId: input.initiatedByUserId ?? null
    });

    const balanceAfterReservation = await syncInstructorBalanceSnapshot(transaction, input.instructorProfileId);

    await recordAuditLog(
      {
        actorUserId: input.initiatedByUserId ?? null,
        actionType: 'PAYOUT_MANUAL_SETTLEMENT_CREATED',
        entityType: 'PayoutSettlement',
        entityId: settlement.id,
        afterJson: toJsonValue({
          payoutItemId: payoutItem.id,
          instructorProfileId: input.instructorProfileId,
          amountMinor,
          currencyCode: input.currencyCode,
          notes: input.notes ?? null,
          balance: balanceAfterReservation
        })
      },
      transaction
    );

    return {
      payoutSettlementId: settlement.id,
      payoutItemId: payoutItem.id,
      reservedAmountMinor: amountMinor
    };
  });
}

export async function releaseDueInstructorEarnings(
  client: FinanceLedgerClient = prisma,
  input: {
    actorUserId?: string | null;
    asOf?: Date;
    holdDays?: number;
    currencyCode: string;
  }
): Promise<Array<{ instructorProfileId: string; releasedMinor: number }>> {
  const asOf = input.asOf ?? new Date();
  const holdDays = input.holdDays ?? getPayoutHoldDays();
  const units = await listEligibleHeldReleaseUnits(client, asOf, holdDays);
  const releasedByInstructor = new Map<string, number>();

  for (const unit of units) {
    await releaseHeldInstructorEarnings(client, {
      instructorProfileId: unit.instructorProfileId,
      amountMinor: unit.amountMinor,
      currencyCode: unit.currencyCode || input.currencyCode,
      sourceType: 'PAYOUT_HOLD_RELEASE',
      sourceId: unit.releaseSourceId,
      orderId: unit.orderId,
      paymentId: unit.paymentId,
      actorUserId: input.actorUserId ?? null,
      memo: `Hold period release for order item ${unit.releaseSourceId}`
    });

    releasedByInstructor.set(
      unit.instructorProfileId,
      (releasedByInstructor.get(unit.instructorProfileId) ?? 0) + unit.amountMinor
    );
  }

  return Array.from(releasedByInstructor.entries()).map(([instructorProfileId, releasedMinor]) => ({
    instructorProfileId,
    releasedMinor
  }));
}

export async function runScheduledPayoutReleaseCycle(
  client: FinanceLedgerClient = prisma,
  input: {
    actorUserId?: string | null;
    asOf?: Date;
    holdDays?: number;
    currencyCode: string;
    notes?: string;
  }
): Promise<{
  releasedCandidates: Array<{ instructorProfileId: string; releasedMinor: number }>;
  payoutBatchId: string | null;
  payoutSettlementIds: string[];
}> {
  const releasedCandidates = await releaseDueInstructorEarnings(client, {
    actorUserId: input.actorUserId ?? null,
    asOf: input.asOf,
    holdDays: input.holdDays,
    currencyCode: input.currencyCode
  });
  const availableCandidates = await computeAvailablePayoutCandidates(client, {
    minimumAmountMinor: 1
  });

  if (availableCandidates.length === 0) {
    return {
      releasedCandidates,
      payoutBatchId: null,
      payoutSettlementIds: []
    };
  }

  const payoutBatch = await queuePayoutBatch(client, {
    initiatedByUserId: input.actorUserId ?? null,
    settlementMode: 'BATCH',
    currencyCode: input.currencyCode,
    candidates: availableCandidates,
    notes: input.notes ?? 'Scheduled payout batch created from available balances.'
  });

  return {
    releasedCandidates,
    payoutBatchId: payoutBatch.payoutBatchId,
    payoutSettlementIds: payoutBatch.payoutSettlementIds
  };
}

export async function markPayoutSettlementAsSent(
  client: FinanceLedgerClient = prisma,
  input: MarkPayoutSettlementSentInput
): Promise<{ settlementId: string; status: string }> {
  return runAtomic(client, async (transaction) => {
    const settlement = await transaction.payoutSettlement.findUnique({
      where: {
        id: input.settlementId
      }
    });

    if (!settlement) {
      throw new Error('Payout settlement was not found.');
    }

    if (settlement.status === 'SETTLED') {
      return {
        settlementId: settlement.id,
        status: settlement.status
      };
    }

    if (settlement.status === 'FAILED' || settlement.status === 'REVERSED') {
      throw new Error('Failed or reversed settlements must be retried before they can be sent.');
    }

    const updatedSettlement = await transaction.payoutSettlement.update({
      where: {
        id: settlement.id
      },
      data: {
        status: 'PROCESSING',
        providerCode: input.providerCode ?? settlement.providerCode,
        providerReference: input.providerReference ?? settlement.providerReference,
        notes: input.notes ?? settlement.notes
      }
    });

    await updatePayoutItemStatuses(transaction, settlement.id, 'SENT');
    await refreshPayoutBatchStatus(transaction, updatedSettlement.payoutBatchId);

    await recordAuditLog(
      {
        actorUserId: input.sentByUserId ?? null,
        actionType: 'PAYOUT_SETTLEMENT_SENT',
        entityType: 'PayoutSettlement',
        entityId: settlement.id,
        afterJson: toJsonValue({
          providerCode: input.providerCode ?? settlement.providerCode,
          providerReference: input.providerReference ?? settlement.providerReference,
          notes: input.notes ?? settlement.notes
        })
      },
      transaction
    );

    return {
      settlementId: updatedSettlement.id,
      status: updatedSettlement.status
    };
  });
}

export async function settlePayoutSettlement(
  client: FinanceLedgerClient = prisma,
  input: SettlePayoutSettlementInput
): Promise<{ settlementId: string; instructorProfileId: string; settledAmountMinor: number }> {
  return runAtomic(client, async (transaction) => {
    const settlement = await transaction.payoutSettlement.findUnique({
      where: {
        id: input.settlementId
      },
      include: {
        items: true
      }
    });

    if (!settlement) {
      throw new Error('Payout settlement was not found.');
    }

    if (settlement.status === 'SETTLED') {
      return {
        settlementId: settlement.id,
        instructorProfileId: settlement.instructorProfileId ?? settlement.items[0]?.instructorProfileId ?? '',
        settledAmountMinor: settlement.amountMinor
      };
    }

    if (settlement.status === 'FAILED' || settlement.status === 'REVERSED') {
      throw new Error('Failed or reversed settlements must be retried before settlement.');
    }

    const instructorProfileId = settlement.instructorProfileId ?? settlement.items[0]?.instructorProfileId;

    if (!instructorProfileId) {
      throw new Error('Payout settlement is missing an instructor profile reference.');
    }

    const settledAmountMinor = settlement.amountMinor || settlement.items.reduce((total, item) => total + item.amountMinor, 0);
    assertPositiveMinor(settledAmountMinor, 'settledAmountMinor');

    const currentBalance = await getLatestInstructorBalanceState(transaction, instructorProfileId);

    if (currentBalance.reservedMinor < settledAmountMinor) {
      throw new Error('Reserved balance is not sufficient for payout settlement.');
    }

    await persistLedgerTransaction(transaction, {
      transactionType: 'PAYOUT_SETTLED',
      sourceType: 'PAYOUT_SETTLEMENT',
      sourceId: settlement.id,
      instructorProfileId,
      payoutBatchId: settlement.payoutBatchId ?? null,
      payoutSettlementId: settlement.id,
      currencyCode: settlement.currencyCode,
      createdByUserId: input.settledByUserId ?? null,
      lines: [
        {
          entryType: 'PAYOUT',
          accountType: 'PAYOUT_CLEARING',
          accountId: instructorProfileId,
          direction: 'DEBIT',
          amountMinor: settledAmountMinor
        },
        {
          entryType: 'PAYOUT',
          accountType: 'PLATFORM_CASH',
          direction: 'CREDIT',
          amountMinor: settledAmountMinor
        }
      ]
    });

    if (input.proof) {
      await transaction.payoutTransferProof.create({
        data: {
          payoutSettlementId: settlement.id,
          proofType: input.proof.proofType,
          proofReference: input.proof.proofReference ?? null,
          proofUrl: input.proof.proofUrl ?? null
        }
      });
    }

    await transaction.payoutSettlement.update({
      where: {
        id: settlement.id
      },
      data: {
        status: 'SETTLED',
        settledAt: new Date(),
        providerCode: input.providerCode ?? settlement.providerCode,
        providerReference: input.providerReference ?? settlement.providerReference
      }
    });

    await updatePayoutItemStatuses(transaction, settlement.id, 'SETTLED', {
      paidAt: new Date()
    });
    await refreshPayoutBatchStatus(transaction, settlement.payoutBatchId);

    const updatedBalance = await syncInstructorBalanceSnapshot(transaction, instructorProfileId);

    await recordAuditLog(
      {
        actorUserId: input.settledByUserId ?? null,
        actionType: 'PAYOUT_SETTLED',
        entityType: 'PayoutSettlement',
        entityId: settlement.id,
        afterJson: toJsonValue({
          instructorProfileId,
          settledAmountMinor,
          providerCode: input.providerCode ?? settlement.providerCode,
          providerReference: input.providerReference ?? settlement.providerReference,
          balance: updatedBalance
        })
      },
      transaction
    );

    return {
      settlementId: settlement.id,
      instructorProfileId,
      settledAmountMinor
    };
  });
}

export async function failPayoutSettlement(
  client: FinanceLedgerClient = prisma,
  input: FailPayoutSettlementInput
): Promise<{ settlementId: string; status: string; releasedReservedMinor: number }> {
  return runAtomic(client, async (transaction) => {
    const settlement = await transaction.payoutSettlement.findUnique({
      where: {
        id: input.settlementId
      },
      include: {
        items: true
      }
    });

    if (!settlement) {
      throw new Error('Payout settlement was not found.');
    }

    if (settlement.status === 'SETTLED') {
      throw new Error('Settled payouts cannot be failed or reversed.');
    }

    if (settlement.status === 'FAILED' || settlement.status === 'REVERSED') {
      return {
        settlementId: settlement.id,
        status: settlement.status,
        releasedReservedMinor: 0
      };
    }

    const instructorProfileId = settlement.instructorProfileId ?? settlement.items[0]?.instructorProfileId;

    if (!instructorProfileId) {
      throw new Error('Payout settlement is missing an instructor profile reference.');
    }

    const balance = await getLatestInstructorBalanceState(transaction, instructorProfileId);
    const amountMinor = settlement.amountMinor || settlement.items.reduce((total, item) => total + item.amountMinor, 0);
    const releasedReservedMinor = Math.min(balance.reservedMinor, amountMinor);

    if (releasedReservedMinor > 0) {
      await releaseReservedPayoutAmountForSettlement(transaction, {
        settlementId: settlement.id,
        instructorProfileId,
        amountMinor: releasedReservedMinor,
        currencyCode: settlement.currencyCode,
        actorUserId: input.failedByUserId ?? null,
        reason: `Settlement ${input.reverse ? 'reversal' : 'failure'}: ${input.failureReason}`
      });
    }

    const targetStatus = input.reverse ? 'REVERSED' : 'FAILED';

    await transaction.payoutSettlement.update({
      where: {
        id: settlement.id
      },
      data: {
        status: targetStatus,
        notes: `${settlement.notes ? `${settlement.notes}\n` : ''}${targetStatus}: ${input.failureReason}`
      }
    });

    await updatePayoutItemStatuses(transaction, settlement.id, targetStatus, {
      failureReason: input.failureReason
    });
    await refreshPayoutBatchStatus(transaction, settlement.payoutBatchId);

    const updatedBalance = await syncInstructorBalanceSnapshot(transaction, instructorProfileId);

    await recordAuditLog(
      {
        actorUserId: input.failedByUserId ?? null,
        actionType: targetStatus === 'REVERSED' ? 'PAYOUT_REVERSED' : 'PAYOUT_FAILED',
        entityType: 'PayoutSettlement',
        entityId: settlement.id,
        afterJson: toJsonValue({
          failureReason: input.failureReason,
          releasedReservedMinor,
          balance: updatedBalance
        })
      },
      transaction
    );

    return {
      settlementId: settlement.id,
      status: targetStatus,
      releasedReservedMinor
    };
  });
}

export async function retryPayoutSettlement(
  client: FinanceLedgerClient = prisma,
  input: RetryPayoutSettlementInput
): Promise<{ settlementId: string; status: string }> {
  return runAtomic(client, async (transaction) => {
    const settlement = await transaction.payoutSettlement.findUnique({
      where: {
        id: input.settlementId
      },
      include: {
        items: true
      }
    });

    if (!settlement) {
      throw new Error('Payout settlement was not found.');
    }

    if (settlement.status === 'SETTLED') {
      throw new Error('Settled payouts cannot be retried.');
    }

    if (settlement.status !== 'FAILED' && settlement.status !== 'REVERSED') {
      return {
        settlementId: settlement.id,
        status: settlement.status
      };
    }

    const instructorProfileId = settlement.instructorProfileId ?? settlement.items[0]?.instructorProfileId;

    if (!instructorProfileId) {
      throw new Error('Payout settlement is missing an instructor profile reference.');
    }

    const amountMinor = settlement.amountMinor || settlement.items.reduce((total, item) => total + item.amountMinor, 0);
    assertPositiveMinor(amountMinor, 'amountMinor');

    const balance = await getLatestInstructorBalanceState(transaction, instructorProfileId);

    if (balance.availableMinor < amountMinor) {
      throw new Error('Available balance is not sufficient to retry this payout settlement.');
    }

    await reservePayoutAmountForSettlement(transaction, {
      settlementId: settlement.id,
      payoutBatchId: settlement.payoutBatchId ?? null,
      instructorProfileId,
      amountMinor,
      currencyCode: settlement.currencyCode,
      actorUserId: input.retriedByUserId ?? null
    });

    await transaction.payoutSettlement.update({
      where: {
        id: settlement.id
      },
      data: {
        status: 'QUEUED',
        settledAt: null,
        notes: input.notes ?? settlement.notes
      }
    });

    await updatePayoutItemStatuses(transaction, settlement.id, 'READY');
    await refreshPayoutBatchStatus(transaction, settlement.payoutBatchId);
    const updatedBalance = await syncInstructorBalanceSnapshot(transaction, instructorProfileId);

    await recordAuditLog(
      {
        actorUserId: input.retriedByUserId ?? null,
        actionType: 'PAYOUT_RETRY_QUEUED',
        entityType: 'PayoutSettlement',
        entityId: settlement.id,
        afterJson: toJsonValue({
          amountMinor,
          notes: input.notes ?? settlement.notes,
          balance: updatedBalance
        })
      },
      transaction
    );

    return {
      settlementId: settlement.id,
      status: 'QUEUED'
    };
  });
}

export async function attachPayoutTransferProof(
  client: FinanceLedgerClient = prisma,
  input: {
    settlementId: string;
    proofType: PayoutProofType;
    proofReference?: string | null;
    proofUrl?: string | null;
    actorUserId?: string | null;
  }
): Promise<void> {
  await client.payoutTransferProof.create({
    data: {
      payoutSettlementId: input.settlementId,
      proofType: input.proofType,
      proofReference: input.proofReference ?? null,
      proofUrl: input.proofUrl ?? null
    }
  });

  await recordAuditLog(
    {
      actorUserId: input.actorUserId ?? null,
      actionType: 'PAYOUT_PROOF_ATTACHED',
      entityType: 'PayoutSettlement',
      entityId: input.settlementId,
      afterJson: toJsonValue({
        proofType: input.proofType,
        proofReference: input.proofReference ?? null,
        proofUrl: input.proofUrl ?? null
      })
    },
    client
  );
}

export function calculatePayoutReleaseDate(capturedAt: Date, holdDays = getPayoutHoldDays()): Date {
  return calculatePayoutHoldReleaseDate(capturedAt, holdDays);
}

export function isReleaseEligible(capturedAt: Date, holdDays = getPayoutHoldDays(), asOf = new Date()): boolean {
  return isPayoutEligible(capturedAt, holdDays, asOf);
}
