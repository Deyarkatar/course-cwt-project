'use server';

import { z } from 'zod';

import { canOperateFinanceActions } from '@/features/auth/permissions';
import { requireCurrentUser } from '@/lib/server/auth';
import { processApprovedRefundSettlement, requestRefund, reviewRefund } from '@/features/refunds/service';

const requestRefundSchema = z.object({
  orderId: z.string().min(1),
  reason: z.string().min(1).max(1000)
});

const reviewRefundSchema = z.object({
  refundId: z.string().min(1),
  decision: z.enum(['APPROVE', 'REJECT']),
  note: z.string().max(1000).optional()
});

const processRefundSchema = z.object({
  refundId: z.string().min(1),
  note: z.string().max(1000).optional()
});

function normalizeActionInput<T>(input: T | FormData): T {
  if (input instanceof FormData) {
    return Object.fromEntries(input.entries()) as T;
  }

  return input;
}

export async function requestRefundAction(input: z.input<typeof requestRefundSchema> | FormData) {
  const currentUser = await requireCurrentUser();
  const parsedInput = requestRefundSchema.parse(normalizeActionInput(input));

  await requestRefund({
    studentUserId: currentUser.id,
    orderId: parsedInput.orderId,
    reason: parsedInput.reason
  });
}

export async function reviewRefundAction(input: z.input<typeof reviewRefundSchema> | FormData) {
  const currentUser = await requireCurrentUser();

  if (!canOperateFinanceActions(currentUser.roles)) {
    throw new Error('Finance manager or super admin role is required.');
  }

  const parsedInput = reviewRefundSchema.parse(normalizeActionInput(input));

  await reviewRefund({
    actorUserId: currentUser.id,
    refundId: parsedInput.refundId,
    decision: parsedInput.decision,
    note: parsedInput.note
  });
}

export async function processRefundSettlementAction(input: z.input<typeof processRefundSchema> | FormData) {
  const currentUser = await requireCurrentUser();

  if (!canOperateFinanceActions(currentUser.roles)) {
    throw new Error('Finance manager or super admin role is required.');
  }

  const parsedInput = processRefundSchema.parse(normalizeActionInput(input));

  await processApprovedRefundSettlement({
    actorUserId: currentUser.id,
    refundId: parsedInput.refundId,
    note: parsedInput.note
  });
}
