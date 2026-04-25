'use server';

import { Prisma, type AuthTokenType } from '@prisma/client';

import { recordAuditLog } from '@/lib/server/audit';
import { invalidateSessionsForUser, hashPassword } from '@/lib/server/auth';
import { prisma } from '@/lib/server/prisma';
import type { Locale } from '@/lib/localization/locales';

import {
  createRawRecoveryToken,
  hashRecoveryToken,
  sendEmailVerificationEmail,
  sendPasswordResetEmail
} from '@/features/email/service';
import { checkAuthRecoveryRateLimit } from '@/features/auth/rate-limit';

const PASSWORD_RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const EMAIL_VERIFICATION_TOKEN_TTL_MS = 48 * 60 * 60 * 1000;

export interface RecoveryRequestMetadata {
  locale?: Locale;
  userAgent?: string | null;
  ipAddress?: string | null;
}

export interface IssueRecoveryTokenResult {
  tokenId: string;
  rawToken: string;
  expiresAt: Date;
}

export interface RecoveryTokenResult {
  status: 'success' | 'invalid' | 'expired';
}

interface LoadedRecoveryTokenResult {
  status: 'success' | 'invalid' | 'expired';
  tokenRecord?: {
    id: string;
    userId: string;
    expiresAt: Date;
    consumedAt: Date | null;
    user: {
      id: string;
      passwordHash: string | null;
      emailVerifiedAt: Date | null;
      status: string;
    };
  };
}

function createTokenHash(type: AuthTokenType, token: string): string {
  return hashRecoveryToken(type, token);
}

function normalizeMetadata(metadata?: RecoveryRequestMetadata): Prisma.InputJsonValue | undefined {
  if (!metadata) {
    return undefined;
  }

  const normalizedMetadata: Record<string, string> = {};

  if (metadata.locale) {
    normalizedMetadata.locale = metadata.locale;
  }

  if (metadata.userAgent) {
    normalizedMetadata.userAgent = metadata.userAgent;
  }

  if (metadata.ipAddress) {
    normalizedMetadata.ipAddress = metadata.ipAddress;
  }

  return normalizedMetadata;
}

async function issueRecoveryTokenForUser(
  userId: string,
  type: AuthTokenType,
  ttlMs: number,
  metadata?: RecoveryRequestMetadata
): Promise<IssueRecoveryTokenResult> {
  const rawToken = createRawRecoveryToken();
  const tokenHash = createTokenHash(type, rawToken);
  const expiresAt = new Date(Date.now() + ttlMs);

  const result = await prisma.$transaction(async (transaction) => {
    await transaction.authToken.updateMany({
      where: {
        userId,
        type,
        consumedAt: null
      },
      data: {
        consumedAt: new Date()
      }
    });

    const createdToken = await transaction.authToken.create({
      data: {
        userId,
        type,
        tokenHash,
        expiresAt,
        metadataJson: normalizeMetadata(metadata)
      }
    });

    await recordAuditLog(
      {
        actorUserId: userId,
        actionType: type === 'PASSWORD_RESET' ? 'AUTH_PASSWORD_RESET_TOKEN_ISSUED' : 'AUTH_EMAIL_VERIFICATION_TOKEN_ISSUED',
        entityType: 'AuthToken',
        entityId: createdToken.id,
        afterJson: {
          userId,
          type,
          expiresAt: createdToken.expiresAt,
          metadata: normalizeMetadata(metadata)
        }
      },
      transaction
    );

    return {
      tokenId: createdToken.id,
      rawToken,
      expiresAt: createdToken.expiresAt
    };
  });

  return result;
}

export async function requestPasswordResetEmail(
  email: string,
  locale: Locale,
  metadata?: RecoveryRequestMetadata
): Promise<{ status: 'sent' | 'not-found' | 'rate-limited' }> {
  const rateLimit = checkAuthRecoveryRateLimit({
    type: 'PASSWORD_RESET',
    email,
    ipAddress: metadata?.ipAddress
  });

  if (!rateLimit.allowed) {
    return { status: 'rate-limited' };
  }

  const user = await prisma.user.findUnique({
    where: {
      email
    }
  });

  if (!user || user.status !== 'ACTIVE' || !user.passwordHash) {
    return { status: 'not-found' };
  }

  const token = await issueRecoveryTokenForUser(user.id, 'PASSWORD_RESET', PASSWORD_RESET_TOKEN_TTL_MS, metadata);

  await sendPasswordResetEmail(locale, user.email, token.rawToken);

  return { status: 'sent' };
}

export async function requestEmailVerificationEmail(
  email: string,
  locale: Locale,
  metadata?: RecoveryRequestMetadata
): Promise<{ status: 'sent' | 'not-found' | 'already-verified' | 'rate-limited' }> {
  const rateLimit = checkAuthRecoveryRateLimit({
    type: 'EMAIL_VERIFICATION',
    email,
    ipAddress: metadata?.ipAddress
  });

  if (!rateLimit.allowed) {
    return { status: 'rate-limited' };
  }

  const user = await prisma.user.findUnique({
    where: {
      email
    }
  });

  if (!user || user.status !== 'ACTIVE') {
    return { status: 'not-found' };
  }

  if (user.emailVerifiedAt) {
    return { status: 'already-verified' };
  }

  const token = await issueRecoveryTokenForUser(user.id, 'EMAIL_VERIFICATION', EMAIL_VERIFICATION_TOKEN_TTL_MS, metadata);

  await sendEmailVerificationEmail(locale, user.email, token.rawToken);

  return { status: 'sent' };
}

async function loadRecoveryTokenRecord(
  rawToken: string,
  type: AuthTokenType,
  client: Prisma.TransactionClient | typeof prisma = prisma
): Promise<LoadedRecoveryTokenResult> {
  const tokenHash = createTokenHash(type, rawToken);
  const now = new Date();

  const tokenRecord = await client.authToken.findUnique({
    where: {
      tokenHash
    },
    include: {
      user: true
    }
  });

  if (!tokenRecord || tokenRecord.type !== type) {
    return { status: 'invalid' };
  }

  if (tokenRecord.expiresAt <= now) {
    return { status: 'expired' };
  }

  if (tokenRecord.consumedAt || tokenRecord.user.status !== 'ACTIVE') {
    return { status: 'invalid' };
  }

  return {
    status: 'success',
    tokenRecord: {
      id: tokenRecord.id,
      userId: tokenRecord.userId,
      expiresAt: tokenRecord.expiresAt,
      consumedAt: tokenRecord.consumedAt,
      user: {
        id: tokenRecord.user.id,
        passwordHash: tokenRecord.user.passwordHash,
        emailVerifiedAt: tokenRecord.user.emailVerifiedAt,
        status: tokenRecord.user.status
      }
    }
  };
}

export async function resetPasswordWithToken(rawToken: string, newPassword: string): Promise<RecoveryTokenResult> {
  const passwordHash = await hashPassword(newPassword);

  return await prisma.$transaction(async (transaction) => {
    const tokenOutcome = await loadRecoveryTokenRecord(rawToken, 'PASSWORD_RESET', transaction);

    if (tokenOutcome.status !== 'success' || !tokenOutcome.tokenRecord) {
      return tokenOutcome;
    }

    if (!tokenOutcome.tokenRecord.user.passwordHash) {
      return { status: 'invalid' };
    }

    const now = new Date();
    const tokenUpdate = await transaction.authToken.updateMany({
      where: {
        id: tokenOutcome.tokenRecord.id,
        consumedAt: null
      },
      data: {
        consumedAt: now
      }
    });

    if (tokenUpdate.count === 0) {
      return { status: 'invalid' };
    }

    await recordAuditLog(
      {
        actorUserId: tokenOutcome.tokenRecord.userId,
        actionType: 'AUTH_PASSWORD_RESET_TOKEN_CONSUMED',
        entityType: 'AuthToken',
        entityId: tokenOutcome.tokenRecord.id,
        afterJson: {
          userId: tokenOutcome.tokenRecord.userId,
          type: 'PASSWORD_RESET',
          consumedAt: now.toISOString()
        }
      },
      transaction
    );

    await transaction.user.update({
      where: {
        id: tokenOutcome.tokenRecord.userId
      },
      data: {
        passwordHash
      }
    });

    await transaction.session.deleteMany({
      where: {
        userId: tokenOutcome.tokenRecord.userId
      }
    });

    await recordAuditLog(
      {
        actorUserId: tokenOutcome.tokenRecord.userId,
        actionType: 'AUTH_PASSWORD_RESET_COMPLETED',
        entityType: 'User',
        entityId: tokenOutcome.tokenRecord.userId,
        afterJson: {
          passwordResetAt: now.toISOString()
        }
      },
      transaction
    );

    return { status: 'success' };
  });
}

export async function verifyEmailWithToken(rawToken: string): Promise<RecoveryTokenResult> {

  return await prisma.$transaction(async (transaction) => {
    const tokenOutcome = await loadRecoveryTokenRecord(rawToken, 'EMAIL_VERIFICATION', transaction);

    if (tokenOutcome.status !== 'success' || !tokenOutcome.tokenRecord) {
      return tokenOutcome;
    }

    const now = new Date();
    const tokenUpdate = await transaction.authToken.updateMany({
      where: {
        id: tokenOutcome.tokenRecord.id,
        consumedAt: null
      },
      data: {
        consumedAt: now
      }
    });

    if (tokenUpdate.count === 0) {
      return { status: 'invalid' };
    }

    await recordAuditLog(
      {
        actorUserId: tokenOutcome.tokenRecord.userId,
        actionType: 'AUTH_EMAIL_VERIFICATION_TOKEN_CONSUMED',
        entityType: 'AuthToken',
        entityId: tokenOutcome.tokenRecord.id,
        afterJson: {
          userId: tokenOutcome.tokenRecord.userId,
          type: 'EMAIL_VERIFICATION',
          consumedAt: now.toISOString()
        }
      },
      transaction
    );

    if (!tokenOutcome.tokenRecord.user.emailVerifiedAt) {
      await transaction.user.update({
        where: {
          id: tokenOutcome.tokenRecord.userId
        },
        data: {
          emailVerifiedAt: now
        }
      });
    }

    await recordAuditLog(
      {
        actorUserId: tokenOutcome.tokenRecord.userId,
        actionType: 'AUTH_EMAIL_VERIFIED',
        entityType: 'User',
        entityId: tokenOutcome.tokenRecord.userId,
        afterJson: {
          emailVerifiedAt: now.toISOString()
        }
      },
      transaction
    );

    return { status: 'success' };
  });
}

export async function sendWelcomeVerificationEmail(
  userId: string,
  email: string,
  locale: Locale,
  metadata?: RecoveryRequestMetadata
): Promise<void> {
  const token = await issueRecoveryTokenForUser(userId, 'EMAIL_VERIFICATION', EMAIL_VERIFICATION_TOKEN_TTL_MS, metadata);
  await sendEmailVerificationEmail(locale, email, token.rawToken);
}

export async function invalidatePasswordResetSessions(userId: string): Promise<number> {
  return await invalidateSessionsForUser(userId);
}
