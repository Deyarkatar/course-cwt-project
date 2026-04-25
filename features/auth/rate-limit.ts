import { createHash } from 'node:crypto';
import type { AuthTokenType } from '@prisma/client';

const DEFAULT_AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const DEFAULT_AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS = 5;

interface RateLimitBucket {
  count: number;
  resetAtMs: number;
}

export interface RateLimitBucketDecision {
  allowed: boolean;
  count: number;
  remaining: number;
  retryAfterMs: number;
  resetAtMs: number;
}

export interface AuthRecoveryRateLimitInput {
  type: AuthTokenType;
  email: string;
  ipAddress?: string | null;
  now?: Date;
}

export interface AuthRecoveryRateLimitResult {
  allowed: boolean;
  retryAfterMs: number;
  remaining: number;
  resetAt: Date;
}

const recoveryRequestBuckets = new Map<string, RateLimitBucket>();

function parsePositiveInteger(rawValue: string | undefined, fallback: number): number {
  const parsedValue = Number.parseInt(rawValue ?? '', 10);

  if (Number.isInteger(parsedValue) && parsedValue > 0) {
    return parsedValue;
  }

  return fallback;
}

function getAuthRecoveryRateLimitConfig() {
  return {
    windowMs: parsePositiveInteger(process.env.AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS, DEFAULT_AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS),
    maxRequests: parsePositiveInteger(
      process.env.AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS,
      DEFAULT_AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS
    )
  };
}

function hashIdentifier(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

function normalizeIpAddress(ipAddress?: string | null): string | null {
  const normalizedIpAddress = ipAddress?.trim();
  return normalizedIpAddress || null;
}

function buildRateLimitKeys(input: AuthRecoveryRateLimitInput): string[] {
  const normalizedEmail = input.email.trim().toLowerCase();
  const normalizedIpAddress = normalizeIpAddress(input.ipAddress);
  const keys = [`auth-recovery:${input.type}:email:${hashIdentifier(normalizedEmail)}`];

  if (normalizedIpAddress) {
    keys.push(`auth-recovery:${input.type}:ip:${hashIdentifier(normalizedIpAddress)}`);
  }

  return keys;
}

export function getRateLimitBucketDecision(
  bucket: RateLimitBucket | undefined,
  nowMs: number,
  windowMs: number,
  maxRequests: number
): RateLimitBucketDecision {
  const activeBucket = !bucket || bucket.resetAtMs <= nowMs ? { count: 0, resetAtMs: nowMs + windowMs } : bucket;
  const nextCount = activeBucket.count + 1;
  const allowed = nextCount <= maxRequests;
  const count = allowed ? nextCount : activeBucket.count;

  return {
    allowed,
    count,
    remaining: Math.max(0, maxRequests - count),
    retryAfterMs: allowed ? 0 : Math.max(0, activeBucket.resetAtMs - nowMs),
    resetAtMs: activeBucket.resetAtMs
  };
}

function pruneExpiredBuckets(nowMs: number): void {
  for (const [key, bucket] of recoveryRequestBuckets.entries()) {
    if (bucket.resetAtMs <= nowMs) {
      recoveryRequestBuckets.delete(key);
    }
  }
}

export function checkAuthRecoveryRateLimit(input: AuthRecoveryRateLimitInput): AuthRecoveryRateLimitResult {
  const { windowMs, maxRequests } = getAuthRecoveryRateLimitConfig();
  const nowMs = input.now?.getTime() ?? Date.now();
  const keys = buildRateLimitKeys(input);

  pruneExpiredBuckets(nowMs);

  const decisions = keys.map((key) => getRateLimitBucketDecision(recoveryRequestBuckets.get(key), nowMs, windowMs, maxRequests));
  const blockedDecision = decisions.find((decision) => !decision.allowed);

  if (blockedDecision) {
    return {
      allowed: false,
      retryAfterMs: blockedDecision.retryAfterMs,
      remaining: 0,
      resetAt: new Date(blockedDecision.resetAtMs)
    };
  }

  keys.forEach((key, index) => {
    const decision = decisions[index];
    recoveryRequestBuckets.set(key, {
      count: decision.count,
      resetAtMs: decision.resetAtMs
    });
  });

  const mostRestrictiveDecision = decisions.reduce((current, next) => (next.remaining < current.remaining ? next : current));

  return {
    allowed: true,
    retryAfterMs: 0,
    remaining: mostRestrictiveDecision.remaining,
    resetAt: new Date(mostRestrictiveDecision.resetAtMs)
  };
}

export function clearAuthRecoveryRateLimitBucketsForTests(): void {
  recoveryRequestBuckets.clear();
}
