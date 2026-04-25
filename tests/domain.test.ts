import assert from 'node:assert/strict';

import { hashRecoveryToken } from '../features/email/service';
import { checkAuthRecoveryRateLimit, clearAuthRecoveryRateLimitBucketsForTests } from '../features/auth/rate-limit';
import { splitRevenueMinor } from '../lib/domain/commission';
import { calculateLedgerTotals } from '../features/finance/ledger';
import { calculatePayoutHoldReleaseDate, isPayoutEligible } from '../lib/domain/finance';
import { redactSensitiveProviderPayload } from '../features/payments/service';
import { collectEnvironmentIssues } from '../lib/server/env';
import {
  canPublishCourseRevisionState,
  canTransitionCourseRevision,
  transitionCourseRevisionStatus
} from '../features/revisioning/workflow';

function test(name: string, fn: () => void): void {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    console.error(`not ok - ${name}`);
    throw error;
  }
}

test('revenue split preserves 30 percent platform commission and 70 percent instructor share', () => {
  assert.deepEqual(splitRevenueMinor(100_000), {
    amountMinor: 100_000,
    platformCommissionMinor: 30_000,
    instructorShareMinor: 70_000
  });
});

test('course workflow blocks direct draft publication', () => {
  assert.equal(canTransitionCourseRevision('APPROVED', 'PUBLISHED'), true);
  assert.equal(canPublishCourseRevisionState('APPROVED'), true);
  assert.equal(canTransitionCourseRevision('DRAFT', 'PUBLISHED'), false);
  assert.throws(() => transitionCourseRevisionStatus('DRAFT', 'PUBLISHED'), /Invalid course revision transition/);
});

test('payout hold release uses configured day window', () => {
  const capturedAt = new Date('2026-04-01T00:00:00.000Z');

  assert.equal(calculatePayoutHoldReleaseDate(capturedAt, 14).toISOString(), '2026-04-15T00:00:00.000Z');
  assert.equal(isPayoutEligible(capturedAt, 14, new Date('2026-04-14T23:59:59.000Z')), false);
  assert.equal(isPayoutEligible(capturedAt, 14, new Date('2026-04-15T00:00:00.000Z')), true);
});

test('ledger totals must balance before persistence', () => {
  const totals = calculateLedgerTotals([
    {
      entryType: 'GROSS_SALE',
      accountType: 'PLATFORM_CASH',
      direction: 'DEBIT',
      amountMinor: 100_000
    },
    {
      entryType: 'GROSS_SALE',
      accountType: 'PAYMENT_CLEARING',
      direction: 'CREDIT',
      amountMinor: 100_000
    }
  ]);

  assert.deepEqual(totals, {
    debitTotalMinor: 100_000,
    creditTotalMinor: 100_000,
    balanced: true
  });
});

test('provider payload redaction removes card and secret material before persistence', () => {
  const redacted = redactSensitiveProviderPayload({
    providerReference: 'fib-reference-123',
    cardNumber: '4111111111111111',
    nested: {
      cvc: '123',
      accessToken: 'provider-token'
    }
  });

  assert.deepEqual(redacted, {
    providerReference: 'fib-reference-123',
    cardNumber: '[redacted]',
    nested: {
      cvc: '[redacted]',
      accessToken: '[redacted]'
    }
  });
});

test('recovery token hashing is deterministic and scoped by token type', () => {
  const previousAuthSecret = process.env.AUTH_SECRET;
  process.env.AUTH_SECRET = 'test-auth-secret-for-domain-tests';

  try {
    assert.equal(hashRecoveryToken('PASSWORD_RESET', 'raw-token'), hashRecoveryToken('PASSWORD_RESET', 'raw-token'));
    assert.notEqual(hashRecoveryToken('PASSWORD_RESET', 'raw-token'), hashRecoveryToken('EMAIL_VERIFICATION', 'raw-token'));
  } finally {
    if (previousAuthSecret === undefined) {
      delete process.env.AUTH_SECRET;
    } else {
      process.env.AUTH_SECRET = previousAuthSecret;
    }
  }
});

test('auth recovery rate limit blocks excessive requests for the same email or IP bucket', () => {
  const previousWindow = process.env.AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS;
  const previousMax = process.env.AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS;
  process.env.AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS = '60000';
  process.env.AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS = '2';
  clearAuthRecoveryRateLimitBucketsForTests();

  try {
    const now = new Date('2026-04-24T00:00:00.000Z');

    assert.equal(
      checkAuthRecoveryRateLimit({
        type: 'PASSWORD_RESET',
        email: 'student@example.com',
        ipAddress: '203.0.113.10',
        now
      }).allowed,
      true
    );
    assert.equal(
      checkAuthRecoveryRateLimit({
        type: 'PASSWORD_RESET',
        email: 'student@example.com',
        ipAddress: '203.0.113.10',
        now
      }).allowed,
      true
    );
    assert.equal(
      checkAuthRecoveryRateLimit({
        type: 'PASSWORD_RESET',
        email: 'other@example.com',
        ipAddress: '203.0.113.10',
        now
      }).allowed,
      false
    );
    assert.equal(
      checkAuthRecoveryRateLimit({
        type: 'PASSWORD_RESET',
        email: 'student@example.com',
        ipAddress: '203.0.113.10',
        now: new Date('2026-04-24T00:01:01.000Z')
      }).allowed,
      true
    );
  } finally {
    clearAuthRecoveryRateLimitBucketsForTests();

    if (previousWindow === undefined) {
      delete process.env.AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS;
    } else {
      process.env.AUTH_RECOVERY_RATE_LIMIT_WINDOW_MS = previousWindow;
    }

    if (previousMax === undefined) {
      delete process.env.AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS;
    } else {
      process.env.AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS = previousMax;
    }
  }
});

test('environment validation allows a local console setup with strong core values', () => {
  const result = collectEnvironmentIssues(
    {
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/kurd_courses',
      APP_URL: 'http://localhost:3000',
      APP_BASE_URL: 'http://localhost:3000',
      AUTH_SECRET: 'abcdefghijklmnopqrstuvwxyz123456',
      INTERNAL_JOB_SECRET: 'zyxwvutsrqponmlkjihgfedcba654321',
      SUPPORT_EMAIL: 'support@kurdcourses.local',
      EMAIL_FROM: 'Kurd Courses <no-reply@kurdcourses.local>',
      EMAIL_PROVIDER: 'console'
    },
    'local'
  );

  assert.deepEqual(result.issues, []);
});

test('environment validation requires staging SMTP and FIB setup', () => {
  const result = collectEnvironmentIssues(
    {
      DATABASE_URL: 'postgresql://postgres:postgres@staging-db.internal:5432/kurd_courses',
      APP_URL: 'https://staging.kurdcourses.test',
      APP_BASE_URL: 'https://staging.kurdcourses.test',
      AUTH_SECRET: 'abcdefghijklmnopqrstuvwxyz123456',
      INTERNAL_JOB_SECRET: 'zyxwvutsrqponmlkjihgfedcba654321',
      SUPPORT_EMAIL: 'support@kurdcourses.test',
      EMAIL_FROM: 'Kurd Courses <no-reply@kurdcourses.test>',
      EMAIL_PROVIDER: 'smtp',
      SMTP_HOST: 'smtp.staging.kurdcourses.test',
      SMTP_PORT: '587',
      SMTP_USER: 'smtp-user',
      SMTP_PASSWORD: 'smtp-password-value-that-is-long-enough-1234567890',
      FIB_API_BASE_URL: 'https://api.fib.kurdcourses.test',
      FIB_WEBHOOK_SECRET: 'fib-webhook-secret-value-that-is-long-enough-1234567890',
      FIB_BEARER_TOKEN: 'fib-bearer-token-value-that-is-long-enough-1234567890',
      FIB_CALLBACK_URL: 'https://staging.kurdcourses.test/api/callbacks/fib/payment',
      FIB_WEBHOOK_URL: 'https://staging.kurdcourses.test/api/webhooks/fib/payment'
    },
    'staging'
  );

  assert.deepEqual(result.issues, []);
});

test('environment validation rejects localhost databases in staging', () => {
  const result = collectEnvironmentIssues(
    {
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/kurd_courses',
      APP_URL: 'https://staging.kurdcourses.test',
      APP_BASE_URL: 'https://staging.kurdcourses.test',
      AUTH_SECRET: 'abcdefghijklmnopqrstuvwxyz123456',
      INTERNAL_JOB_SECRET: 'zyxwvutsrqponmlkjihgfedcba654321',
      SUPPORT_EMAIL: 'support@kurdcourses.test',
      EMAIL_FROM: 'Kurd Courses <no-reply@kurdcourses.test>',
      EMAIL_PROVIDER: 'smtp',
      SMTP_HOST: 'smtp.staging.kurdcourses.test',
      SMTP_PORT: '587',
      SMTP_USER: 'smtp-user',
      SMTP_PASSWORD: 'smtp-password-value-that-is-long-enough-1234567890',
      FIB_API_BASE_URL: 'https://api.fib.kurdcourses.test',
      FIB_WEBHOOK_SECRET: 'fib-webhook-secret-value-that-is-long-enough-1234567890',
      FIB_BEARER_TOKEN: 'fib-bearer-token-value-that-is-long-enough-1234567890',
      FIB_CALLBACK_URL: 'https://staging.kurdcourses.test/api/callbacks/fib/payment',
      FIB_WEBHOOK_URL: 'https://staging.kurdcourses.test/api/webhooks/fib/payment'
    },
    'staging'
  );

  assert.ok(result.issues.some((issue) => issue.includes('DATABASE_URL must use a real database host in staging and production.')));
});
