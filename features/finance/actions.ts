'use server';

import { z } from 'zod';

import { canOperateFinanceActions } from '@/features/auth/permissions';
import { requireCurrentUser } from '@/lib/server/auth';
import {
  computeAvailablePayoutCandidates,
  createManualPayoutSettlement,
  failPayoutSettlement,
  markPayoutSettlementAsSent,
  queuePayoutBatch,
  retryPayoutSettlement,
  runScheduledPayoutReleaseCycle,
  settlePayoutSettlement
} from '@/features/finance/service';

const optionalPositiveMinorSchema = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : value),
  z.coerce.number().int().positive().optional()
);

const createManualSettlementSchema = z.object({
  instructorProfileId: z.string().min(1),
  amountMinor: optionalPositiveMinorSchema,
  currencyCode: z.string().trim().min(1).default('IQD'),
  notes: z.string().trim().max(1000).optional()
});

const markSentSchema = z.object({
  settlementId: z.string().min(1),
  providerCode: z.string().trim().max(50).optional(),
  providerReference: z.string().trim().max(255).optional(),
  notes: z.string().trim().max(1000).optional()
});

const settleSettlementSchema = z.object({
  settlementId: z.string().min(1),
  providerCode: z.string().trim().max(50).optional(),
  providerReference: z.string().trim().max(255).optional(),
  proofType: z.enum([
    'PROVIDER_RECEIPT',
    'BANK_TRANSFER_REFERENCE',
    'WALLET_TRANSFER_CONFIRMATION',
    'UPLOADED_DOCUMENT',
    'FINANCE_NOTE'
  ] as const).optional(),
  proofReference: z.string().trim().max(255).optional(),
  proofUrl: z.string().trim().url().max(2000).optional()
});

const failSettlementSchema = z.object({
  settlementId: z.string().min(1),
  failureReason: z.string().trim().min(1).max(1000),
  reverse: z.coerce.boolean().optional()
});

const retrySettlementSchema = z.object({
  settlementId: z.string().min(1),
  notes: z.string().trim().max(1000).optional()
});

const createBatchSchema = z.object({
  currencyCode: z.string().trim().min(1).default('IQD'),
  notes: z.string().trim().max(1000).optional()
});

async function requireFinanceOperator() {
  const currentUser = await requireCurrentUser();

  if (!canOperateFinanceActions(currentUser.roles)) {
    throw new Error('Finance manager or super admin role is required.');
  }

  return currentUser;
}

function normalizeActionInput<T>(input: T | FormData): T {
  if (input instanceof FormData) {
    return Object.fromEntries(input.entries()) as T;
  }

  return input;
}

export async function runPayoutReleaseCycleAction() {
  const currentUser = await requireFinanceOperator();

  await runScheduledPayoutReleaseCycle(undefined, {
    actorUserId: currentUser.id,
    currencyCode: 'IQD'
  });
}

export async function createPayoutBatchFromAvailableAction(input: z.input<typeof createBatchSchema> | FormData) {
  const currentUser = await requireFinanceOperator();
  const parsedInput = createBatchSchema.parse(normalizeActionInput(input));
  const candidates = await computeAvailablePayoutCandidates(undefined, {
    minimumAmountMinor: 1
  });

  if (candidates.length === 0) {
    return;
  }

  await queuePayoutBatch(undefined, {
    initiatedByUserId: currentUser.id,
    settlementMode: 'BATCH',
    currencyCode: parsedInput.currencyCode,
    candidates,
    notes: parsedInput.notes
  });
}

export async function createManualPayoutSettlementAction(input: z.input<typeof createManualSettlementSchema> | FormData) {
  const currentUser = await requireFinanceOperator();
  const parsedInput = createManualSettlementSchema.parse(normalizeActionInput(input));

  await createManualPayoutSettlement(undefined, {
    instructorProfileId: parsedInput.instructorProfileId,
    amountMinor: parsedInput.amountMinor,
    currencyCode: parsedInput.currencyCode,
    initiatedByUserId: currentUser.id,
    notes: parsedInput.notes
  });
}

export async function markPayoutSettlementSentAction(input: z.input<typeof markSentSchema> | FormData) {
  const currentUser = await requireFinanceOperator();
  const parsedInput = markSentSchema.parse(normalizeActionInput(input));

  await markPayoutSettlementAsSent(undefined, {
    settlementId: parsedInput.settlementId,
    sentByUserId: currentUser.id,
    providerCode: parsedInput.providerCode,
    providerReference: parsedInput.providerReference,
    notes: parsedInput.notes
  });
}

export async function settlePayoutSettlementAction(input: z.input<typeof settleSettlementSchema> | FormData) {
  const currentUser = await requireFinanceOperator();
  const parsedInput = settleSettlementSchema.parse(normalizeActionInput(input));

  await settlePayoutSettlement(undefined, {
    settlementId: parsedInput.settlementId,
    settledByUserId: currentUser.id,
    providerCode: parsedInput.providerCode,
    providerReference: parsedInput.providerReference,
    proof: parsedInput.proofType
      ? {
          proofType: parsedInput.proofType,
          proofReference: parsedInput.proofReference,
          proofUrl: parsedInput.proofUrl
        }
      : undefined
  });
}

export async function failPayoutSettlementAction(input: z.input<typeof failSettlementSchema> | FormData) {
  const currentUser = await requireFinanceOperator();
  const parsedInput = failSettlementSchema.parse(normalizeActionInput(input));

  await failPayoutSettlement(undefined, {
    settlementId: parsedInput.settlementId,
    failedByUserId: currentUser.id,
    failureReason: parsedInput.failureReason,
    reverse: parsedInput.reverse
  });
}

export async function retryPayoutSettlementAction(input: z.input<typeof retrySettlementSchema> | FormData) {
  const currentUser = await requireFinanceOperator();
  const parsedInput = retrySettlementSchema.parse(normalizeActionInput(input));

  await retryPayoutSettlement(undefined, {
    settlementId: parsedInput.settlementId,
    retriedByUserId: currentUser.id,
    notes: parsedInput.notes
  });
}
