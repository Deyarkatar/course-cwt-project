import { Prisma } from '@prisma/client';

import { recordAuditLog } from '@/lib/server/audit';
import { prisma } from '@/lib/server/prisma';

const DEFAULT_AUTH_TOKEN_CLEANUP_BATCH_SIZE = 500;

export interface CleanupExpiredAuthTokensInput {
  now?: Date;
  batchSize?: number;
}

export interface CleanupExpiredAuthTokensResult {
  deletedCount: number;
  remainingExpiredCount: number;
  cutoff: Date;
  batchSize: number;
}

function parsePositiveInteger(rawValue: string | undefined, fallback: number): number {
  const parsedValue = Number.parseInt(rawValue ?? '', 10);

  if (Number.isInteger(parsedValue) && parsedValue > 0) {
    return parsedValue;
  }

  return fallback;
}

function getCleanupBatchSize(inputBatchSize?: number): number {
  if (inputBatchSize !== undefined) {
    if (!Number.isInteger(inputBatchSize) || inputBatchSize <= 0) {
      throw new Error('Auth token cleanup batch size must be a positive integer.');
    }

    return inputBatchSize;
  }

  return parsePositiveInteger(process.env.AUTH_TOKEN_CLEANUP_BATCH_SIZE, DEFAULT_AUTH_TOKEN_CLEANUP_BATCH_SIZE);
}

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export async function cleanupExpiredAuthTokens(input: CleanupExpiredAuthTokensInput = {}): Promise<CleanupExpiredAuthTokensResult> {
  const cutoff = input.now ?? new Date();
  const batchSize = getCleanupBatchSize(input.batchSize);

  const expiredTokens = await prisma.authToken.findMany({
    where: {
      expiresAt: {
        lt: cutoff
      }
    },
    select: {
      id: true
    },
    take: batchSize
  });

  if (expiredTokens.length === 0) {
    return {
      deletedCount: 0,
      remainingExpiredCount: 0,
      cutoff,
      batchSize
    };
  }

  const tokenIds = expiredTokens.map((token) => token.id);

  return await prisma.$transaction(async (transaction) => {
    const deleted = await transaction.authToken.deleteMany({
      where: {
        id: {
          in: tokenIds
        }
      }
    });

    const remainingExpiredCount = await transaction.authToken.count({
      where: {
        expiresAt: {
          lt: cutoff
        }
      }
    });

    await recordAuditLog(
      {
        actorUserId: null,
        actionType: 'AUTH_EXPIRED_TOKENS_CLEANED',
        entityType: 'AuthToken',
        entityId: 'expired-auth-token-cleanup',
        afterJson: toJsonValue({
          deletedCount: deleted.count,
          remainingExpiredCount,
          cutoff: cutoff.toISOString(),
          batchSize
        })
      },
      transaction
    );

    return {
      deletedCount: deleted.count,
      remainingExpiredCount,
      cutoff,
      batchSize
    };
  });
}
