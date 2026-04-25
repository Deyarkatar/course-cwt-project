import { randomBytes } from 'node:crypto';
import type { Prisma } from '@prisma/client';

import type { Locale } from '@/lib/localization/locales';
import { recordAuditLog } from '@/lib/server/audit';
import { prisma } from '@/lib/server/prisma';
import { calculatePlatformCommission, calculateInstructorShare } from '@/lib/domain/commission';

import { getPaymentProvider } from '@/features/payments/registry';
import type { PaymentProviderCode, ProviderPaymentStatus } from '@/features/payments/types';
import { activateEnrollmentsForPaidOrder } from '@/features/enrollment/service';
import {
  recordChargebackFinancials,
  recordPaymentCaptureFinancials,
  recordRefundFinancials,
  getLatestInstructorBalanceState
} from '@/features/finance/service';

export interface CreatePaymentCheckoutSessionInput {
  studentUserId: string;
  courseRevisionId: string;
  locale: Locale;
  providerCode?: PaymentProviderCode;
}

export interface CreatePaymentCheckoutSessionResult {
  orderNumber: string;
  orderId: string;
  paymentId: string;
  providerCode: PaymentProviderCode;
  providerReference: string;
  redirectUrl: string;
}

export interface CheckoutStatusSnapshot {
  orderId: string;
  orderNumber: string;
  orderStatus: string;
  totalMinor: number;
  currencyCode: string;
  payment: {
    id: string;
    providerCode: string;
    providerReference: string;
    status: string;
    createdAt: Date;
    verifiedAt: Date | null;
  } | null;
  item: {
    courseId: string;
    courseRevisionId: string;
  } | null;
}

export interface ProviderWebhookInput {
  providerCode: PaymentProviderCode;
  headers: Record<string, string | string[] | undefined>;
  rawBody: string;
  parsedPayload?: unknown;
}

export interface ProviderCallbackInput {
  providerCode: PaymentProviderCode;
  providerReference: string;
}

export interface CreatePendingOrderForCoursePurchaseInput {
  studentUserId: string;
  courseRevisionId: string;
  locale: Locale;
}

export interface CreatePendingOrderForCoursePurchaseResult {
  orderId: string;
  orderNumber: string;
  grossAmountMinor: number;
  currencyCode: 'IQD';
  courseId: string;
  courseRevisionId: string;
  studentName: string | null;
  studentEmail: string;
}

export interface CreateAwaitingPaymentForOrderInput {
  orderId: string;
  amountMinor: number;
  currencyCode: 'IQD';
  providerCode?: PaymentProviderCode;
  locale: Locale;
  returnUrl: string;
  customerName?: string | null;
  customerEmail?: string;
  metadata?: Record<string, unknown>;
}

export interface CreateAwaitingPaymentForOrderResult {
  paymentId: string;
  providerCode: PaymentProviderCode;
  providerReference: string;
  redirectUrl: string;
}

export interface PaymentReconciliationOutcome {
  status: 'processed' | 'ignored' | 'duplicate';
  paymentId?: string;
  orderId?: string;
  paymentStatus?: ProviderPaymentStatus;
  reason?: string;
}

function buildOrderNumber(): string {
  return `ORD-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString('hex').toUpperCase()}`;
}

function getRequiredAppUrl(): string {
  const appUrl = process.env.APP_URL?.trim();

  if (!appUrl) {
    throw new Error('APP_URL is required for payment callback URL generation.');
  }

  return appUrl;
}

function buildInternalUrl(appUrl: string, path: string): string {
  return new URL(path, appUrl).toString();
}

function buildProviderCallbackUrl(input: {
  providerCode: PaymentProviderCode;
  orderNumber: string;
  locale: Locale;
}): string {
  const appUrl = getRequiredAppUrl();
  const providerCode = input.providerCode.toLowerCase();
  const callbackPath = `/api/callbacks/${providerCode}/payment`;
  const callbackUrl = new URL(buildInternalUrl(appUrl, callbackPath));

  callbackUrl.searchParams.set('orderNumber', input.orderNumber);
  callbackUrl.searchParams.set('locale', input.locale);

  return callbackUrl.toString();
}

function headersToRecord(headers: Record<string, string | string[] | undefined>): Record<string, string | string[] | undefined> {
  return headers;
}

function parseJsonPayload(rawBody: string): unknown {
  if (!rawBody.trim()) {
    return {};
  }

  return JSON.parse(rawBody) as unknown;
}

function asRecord(value: unknown): Record<string, unknown> {
  return (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
}

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function isSensitiveProviderPayloadKey(key: string): boolean {
  const normalizedKey = key.replaceAll(/[\s_-]/g, '').toLowerCase();

  return (
    normalizedKey === 'pan' ||
    normalizedKey === 'cvv' ||
    normalizedKey === 'cvv2' ||
    normalizedKey === 'cvc' ||
    normalizedKey === 'cvc2' ||
    normalizedKey === 'pin' ||
    normalizedKey === 'password' ||
    normalizedKey === 'authorization' ||
    normalizedKey === 'accesstoken' ||
    normalizedKey === 'refreshtoken' ||
    normalizedKey === 'bearertoken' ||
    normalizedKey === 'clientsecret' ||
    normalizedKey === 'cardnumber' ||
    normalizedKey === 'cardsecuritycode' ||
    normalizedKey === 'securitycode' ||
    normalizedKey === 'primaryaccountnumber' ||
    normalizedKey.includes('cardnumber') ||
    normalizedKey.includes('securitycode') ||
    normalizedKey.endsWith('secret') ||
    normalizedKey.endsWith('token')
  );
}

export function redactSensitiveProviderPayload(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveProviderPayload(item));
  }

  if (!value || typeof value !== 'object') {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, nestedValue]) => [
      key,
      isSensitiveProviderPayloadKey(key) ? '[redacted]' : redactSensitiveProviderPayload(nestedValue)
    ])
  );
}

function toProviderPayloadJsonValue(value: unknown): Prisma.InputJsonValue {
  return toJsonValue(redactSensitiveProviderPayload(value));
}

function mapProviderStatusToDatabaseStatus(status: ProviderPaymentStatus) {
  switch (status) {
    case 'PENDING':
      return 'AWAITING_PAYMENT' as const;
    case 'AUTHORIZED':
      return 'AUTHORIZED' as const;
    case 'CAPTURED':
      return 'CAPTURED' as const;
    case 'FAILED':
      return 'FAILED' as const;
    case 'EXPIRED':
      return 'EXPIRED' as const;
    case 'REFUNDED':
      return 'REFUNDED' as const;
    case 'CHARGEBACK':
      return 'CHARGEBACK' as const;
    default:
      return 'AWAITING_PAYMENT' as const;
  }
}

async function loadPublishedRevisionOrThrow(courseRevisionId: string, locale: Locale) {
  const revision = await prisma.courseRevision.findUnique({
    where: {
      id: courseRevisionId
    },
    include: {
      translations: {
        where: {
          locale
        }
      },
      course: {
        include: {
          currentPublishedRevision: true,
          instructorProfile: true
        }
      }
    }
  });

  if (!revision) {
    throw new Error('Course revision was not found.');
  }

  if (revision.status !== 'PUBLISHED' || revision.course.currentPublishedRevisionId !== revision.id) {
    throw new Error('Only published course revisions can be purchased.');
  }

  if (!revision.translations[0]) {
    throw new Error('The selected locale is not available for this course revision.');
  }

  if (!revision.course.instructorProfile) {
    throw new Error('The course instructor profile is missing.');
  }

  return revision;
}

async function loadPaymentWithOrderOrThrow(providerCode: PaymentProviderCode, providerReference: string) {
  const payment = await prisma.payment.findUnique({
    where: {
      providerCode_providerReference: {
        providerCode,
        providerReference
      }
    },
    include: {
      order: {
        include: {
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
      },
      refunds: true
    }
  });

  if (!payment) {
    return null;
  }

  return payment;
}

export async function createPendingOrderForCoursePurchase(
  input: CreatePendingOrderForCoursePurchaseInput
): Promise<CreatePendingOrderForCoursePurchaseResult> {
  const student = await prisma.user.findUnique({
    where: {
      id: input.studentUserId
    },
    select: {
      fullName: true,
      email: true
    }
  });

  if (!student) {
    throw new Error('The student account could not be found.');
  }

  const revision = await loadPublishedRevisionOrThrow(input.courseRevisionId, input.locale);
  const grossAmountMinor = revision.priceMinor;
  const commissionMinor = calculatePlatformCommission(grossAmountMinor);
  const instructorShareMinor = calculateInstructorShare(grossAmountMinor, commissionMinor);
  const orderNumber = buildOrderNumber();

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId: input.studentUserId,
      status: 'PENDING',
      subtotalMinor: grossAmountMinor,
      discountMinor: 0,
      totalMinor: grossAmountMinor,
      currencyCode: 'IQD',
      items: {
        create: [
          {
            courseId: revision.courseId,
            courseRevisionId: revision.id,
            quantity: 1,
            unitPriceMinor: grossAmountMinor,
            platformCommissionMinor: commissionMinor,
            instructorShareMinor
          }
        ]
      }
    }
  });

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    grossAmountMinor,
    currencyCode: 'IQD',
    courseId: revision.courseId,
    courseRevisionId: revision.id,
    studentName: student.fullName,
    studentEmail: student.email
  };
}

export async function createAwaitingPaymentForOrder(
  input: CreateAwaitingPaymentForOrderInput
): Promise<CreateAwaitingPaymentForOrderResult> {
  const provider = getPaymentProvider(input.providerCode ?? 'FIB');

  const paymentIntent = await provider.createPaymentIntent({
    orderId: input.orderId,
    amountMinor: input.amountMinor,
    currencyCode: input.currencyCode,
    locale: input.locale,
    returnUrl: input.returnUrl,
    customerName: input.customerName ?? undefined,
    customerEmail: input.customerEmail,
    metadata: input.metadata
  });

  const payment = await prisma.payment.create({
    data: {
      orderId: input.orderId,
      providerCode: provider.code,
      providerReference: paymentIntent.providerReference,
      status: 'AWAITING_PAYMENT',
      amountMinor: input.amountMinor,
      currencyCode: input.currencyCode,
      rawPayloadJson: paymentIntent.rawPayload ? toProviderPayloadJsonValue(paymentIntent.rawPayload) : undefined
    }
  });

  return {
    paymentId: payment.id,
    providerCode: provider.code,
    providerReference: paymentIntent.providerReference,
    redirectUrl: paymentIntent.redirectUrl
  };
}

async function applyCaptureForPayment(
  providerCode: PaymentProviderCode,
  providerReference: string,
  rawPayload: Record<string, unknown>,
  source: 'WEBHOOK' | 'CALLBACK',
  paymentRecord?: Awaited<ReturnType<typeof loadPaymentWithOrderOrThrow>>
): Promise<PaymentReconciliationOutcome> {
  const payment = paymentRecord ?? (await loadPaymentWithOrderOrThrow(providerCode, providerReference));

  if (!payment) {
    return {
      status: 'ignored',
      reason: 'payment-not-found'
    };
  }
  const processedAt = new Date();
  let outcome: PaymentReconciliationOutcome = {
    status: 'duplicate',
    paymentId: payment.id,
    orderId: payment.orderId,
    paymentStatus: 'CAPTURED'
  };

  await prisma.$transaction(async (transaction) => {
    const lockedPayment = await transaction.payment.findUnique({
      where: {
        id: payment.id
      },
      include: {
        order: {
          include: {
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

    if (!lockedPayment) {
      outcome = {
        status: 'ignored',
        reason: 'payment-not-found'
      };
      return;
    }

    const captureUpdate = await transaction.payment.updateMany({
      where: {
        id: lockedPayment.id,
        status: {
          not: 'CAPTURED'
        }
      },
      data: {
        status: 'CAPTURED',
        verifiedAt: processedAt,
        rawPayloadJson: toProviderPayloadJsonValue(rawPayload)
      }
    });

    if (captureUpdate.count === 0) {
      outcome = {
        status: 'duplicate',
        paymentId: lockedPayment.id,
        orderId: lockedPayment.orderId,
        paymentStatus: 'CAPTURED'
      };
      return;
    }

    await transaction.order.updateMany({
      where: {
        id: lockedPayment.orderId,
        status: 'PENDING'
      },
      data: {
        status: 'PAID',
        paidAt: processedAt
      }
    });

    await activateEnrollmentsForPaidOrder(transaction, {
      userId: lockedPayment.order.userId,
      orderId: lockedPayment.orderId,
      enrolledAt: processedAt,
      items: lockedPayment.order.items.map((item) => ({
        courseId: item.courseId,
        courseRevisionId: item.courseRevisionId
      }))
    });

    for (const item of lockedPayment.order.items) {
      await recordPaymentCaptureFinancials(transaction, {
        orderId: lockedPayment.orderId,
        paymentId: lockedPayment.id,
        instructorProfileId: item.course.instructorProfileId,
        grossAmountMinor: item.unitPriceMinor * item.quantity,
        currencyCode: lockedPayment.currencyCode,
        actorUserId: null
      });
    }

    await transaction.paymentReconciliationRecord.upsert({
      where: {
        paymentId: lockedPayment.id
      },
      create: {
        paymentId: lockedPayment.id,
        orderId: lockedPayment.orderId,
        providerCode: lockedPayment.providerCode,
        providerReference: lockedPayment.providerReference,
        reconciliationStatus: 'MATCHED',
        reconciledAt: processedAt,
        notes: `Payment captured through ${source.toLowerCase()}.`
      },
      update: {
        orderId: lockedPayment.orderId,
        providerCode: lockedPayment.providerCode,
        providerReference: lockedPayment.providerReference,
        reconciliationStatus: 'MATCHED',
        reconciledAt: processedAt,
        notes: `Payment captured through ${source.toLowerCase()}.`
      }
    });

    await recordAuditLog(
      {
        actorUserId: null,
        actionType: 'PAYMENT_CAPTURE_CONFIRMED',
        entityType: 'Payment',
        entityId: lockedPayment.id,
        afterJson: toJsonValue({
          orderId: lockedPayment.orderId,
          providerCode: lockedPayment.providerCode,
          providerReference: lockedPayment.providerReference,
          source,
          paymentStatus: 'CAPTURED'
        })
      },
      transaction
    );

    outcome = {
      status: 'processed',
      paymentId: lockedPayment.id,
      orderId: lockedPayment.orderId,
      paymentStatus: 'CAPTURED'
    };
  });

  return outcome;
}

async function applyStatusUpdateForPayment(
  providerCode: PaymentProviderCode,
  providerReference: string,
  paymentStatus: ProviderPaymentStatus,
  rawPayload: Record<string, unknown>,
  source: 'WEBHOOK' | 'CALLBACK'
): Promise<PaymentReconciliationOutcome> {
  const payment = await loadPaymentWithOrderOrThrow(providerCode, providerReference);
  const databaseStatus = mapProviderStatusToDatabaseStatus(paymentStatus);

  if (!payment) {
    return {
      status: 'ignored',
      reason: 'payment-not-found'
    };
  }

  if (paymentStatus === 'CAPTURED') {
    return applyCaptureForPayment(providerCode, providerReference, rawPayload, source, payment);
  }

  if (payment.status === databaseStatus) {
    return {
      status: 'duplicate',
      paymentId: payment.id,
      orderId: payment.orderId,
      paymentStatus
    };
  }

  const processedAt = new Date();

  if (
    databaseStatus === 'AUTHORIZED' ||
    databaseStatus === 'AWAITING_PAYMENT' ||
    databaseStatus === 'FAILED' ||
    databaseStatus === 'EXPIRED'
  ) {
    const reconciliationStatus =
      databaseStatus === 'FAILED' || databaseStatus === 'EXPIRED' ? ('MISMATCHED' as const) : ('PENDING' as const);

    await prisma.payment.update({
      where: {
        id: payment.id
      },
      data: {
        status: databaseStatus,
        rawPayloadJson: toProviderPayloadJsonValue(rawPayload)
      }
    });

    await prisma.paymentReconciliationRecord.upsert({
      where: {
        paymentId: payment.id
      },
      create: {
        paymentId: payment.id,
        orderId: payment.orderId,
        providerCode: payment.providerCode,
        providerReference: payment.providerReference,
        reconciliationStatus,
        reconciledAt: processedAt,
        notes: `Payment status updated to ${paymentStatus} through ${source.toLowerCase()}.`
      },
      update: {
        orderId: payment.orderId,
        providerCode: payment.providerCode,
        providerReference: payment.providerReference,
        reconciliationStatus,
        reconciledAt: processedAt,
        notes: `Payment status updated to ${paymentStatus} through ${source.toLowerCase()}.`
      }
    });

    await recordAuditLog(
      {
        actorUserId: null,
        actionType: 'PAYMENT_STATUS_UPDATED',
        entityType: 'Payment',
        entityId: payment.id,
        afterJson: toJsonValue({
          orderId: payment.orderId,
          providerCode: payment.providerCode,
          providerReference: payment.providerReference,
          paymentStatus,
          source
        })
      },
      prisma
    );

    return {
      status: 'processed',
      paymentId: payment.id,
      orderId: payment.orderId,
      paymentStatus
    };
  }

  if (paymentStatus === 'REFUNDED') {
    const refundRecord =
      (await prisma.refund.findFirst({
        where: {
          paymentId: payment.id
        }
      })) ??
      (await prisma.refund.create({
        data: {
          orderId: payment.orderId,
          paymentId: payment.id,
          requestedByUserId: payment.order.userId,
          status: 'SETTLED',
          amountMinor: payment.amountMinor,
          reason: `Provider refund reconciliation via ${source.toLowerCase()}`,
          processedAt: processedAt
        }
      }));

    await prisma.$transaction(async (transaction) => {
      const lockedPayment = await transaction.payment.findUnique({
        where: {
          id: payment.id
        },
        include: {
          order: {
            include: {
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

      if (!lockedPayment) {
        throw new Error('Payment was not found during refund reconciliation.');
      }

      if (lockedPayment.status === 'REFUNDED') {
        return;
      }

      await transaction.payment.update({
        where: {
          id: lockedPayment.id
        },
        data: {
          status: 'REFUNDED',
          rawPayloadJson: toProviderPayloadJsonValue(rawPayload)
        }
      });

      await transaction.order.update({
        where: {
          id: lockedPayment.orderId
        },
        data: {
          status: 'REFUNDED'
        }
      });

      for (const item of lockedPayment.order.items) {
        const balance = await getLatestInstructorBalanceState(transaction, item.course.instructorProfileId);
        const instructorShareMinor = item.instructorShareMinor * item.quantity;
        const balanceBucket =
          balance.heldMinor >= instructorShareMinor
            ? 'HELD'
            : balance.reservedMinor >= instructorShareMinor
              ? 'RESERVED'
              : 'AVAILABLE';

        await recordRefundFinancials(transaction, {
          orderId: lockedPayment.orderId,
          paymentId: lockedPayment.id,
          refundId: refundRecord.id,
          instructorProfileId: item.course.instructorProfileId,
          grossAmountMinor: item.unitPriceMinor * item.quantity,
          commissionMinor: item.platformCommissionMinor * item.quantity,
          instructorShareMinor,
          currencyCode: lockedPayment.currencyCode,
          balanceBucket,
          actorUserId: null
        });
      }

      await transaction.paymentReconciliationRecord.upsert({
        where: {
          paymentId: lockedPayment.id
        },
        create: {
          paymentId: lockedPayment.id,
          orderId: lockedPayment.orderId,
          providerCode: lockedPayment.providerCode,
          providerReference: lockedPayment.providerReference,
          reconciliationStatus: 'RESOLVED',
          reconciledAt: processedAt,
          notes: `Payment refunded through ${source.toLowerCase()}.`
        },
        update: {
          orderId: lockedPayment.orderId,
          providerCode: lockedPayment.providerCode,
          providerReference: lockedPayment.providerReference,
          reconciliationStatus: 'RESOLVED',
          reconciledAt: processedAt,
          notes: `Payment refunded through ${source.toLowerCase()}.`
        }
      });

      await recordAuditLog(
        {
          actorUserId: null,
          actionType: 'PAYMENT_REFUNDED',
          entityType: 'Refund',
          entityId: refundRecord.id,
          afterJson: toJsonValue({
            orderId: lockedPayment.orderId,
            paymentId: lockedPayment.id,
            providerCode: lockedPayment.providerCode,
            providerReference: lockedPayment.providerReference,
            source
          })
        },
        transaction
      );
    });

    return {
      status: 'processed',
      paymentId: payment.id,
      orderId: payment.orderId,
      paymentStatus: 'REFUNDED'
    };
  }

  if (paymentStatus === 'CHARGEBACK') {
    await prisma.$transaction(async (transaction) => {
      const lockedPayment = await transaction.payment.findUnique({
        where: {
          id: payment.id
        },
        include: {
          order: {
            include: {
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

      if (!lockedPayment) {
        throw new Error('Payment was not found during chargeback reconciliation.');
      }

      if (lockedPayment.status === 'CHARGEBACK') {
        return;
      }

      await transaction.payment.update({
        where: {
          id: lockedPayment.id
        },
        data: {
          status: 'CHARGEBACK',
          rawPayloadJson: toProviderPayloadJsonValue(rawPayload)
        }
      });

      await transaction.order.update({
        where: {
          id: lockedPayment.orderId
        },
        data: {
          status: 'CHARGEBACK'
        }
      });

      for (const item of lockedPayment.order.items) {
        const balance = await getLatestInstructorBalanceState(transaction, item.course.instructorProfileId);
        const instructorShareMinor = item.instructorShareMinor * item.quantity;
        const balanceBucket =
          balance.heldMinor >= instructorShareMinor
            ? 'HELD'
            : balance.reservedMinor >= instructorShareMinor
              ? 'RESERVED'
              : 'AVAILABLE';

        await recordChargebackFinancials(transaction, {
          orderId: lockedPayment.orderId,
          paymentId: lockedPayment.id,
          instructorProfileId: item.course.instructorProfileId,
          grossAmountMinor: item.unitPriceMinor * item.quantity,
          commissionMinor: item.platformCommissionMinor * item.quantity,
          instructorShareMinor,
          currencyCode: lockedPayment.currencyCode,
          balanceBucket,
          actorUserId: null
        });
      }

      await transaction.paymentReconciliationRecord.upsert({
        where: {
          paymentId: lockedPayment.id
        },
        create: {
          paymentId: lockedPayment.id,
          orderId: lockedPayment.orderId,
          providerCode: lockedPayment.providerCode,
          providerReference: lockedPayment.providerReference,
          reconciliationStatus: 'MISMATCHED',
          reconciledAt: processedAt,
          notes: `Payment chargeback reconciled through ${source.toLowerCase()}.`
        },
        update: {
          orderId: lockedPayment.orderId,
          providerCode: lockedPayment.providerCode,
          providerReference: lockedPayment.providerReference,
          reconciliationStatus: 'MISMATCHED',
          reconciledAt: processedAt,
          notes: `Payment chargeback reconciled through ${source.toLowerCase()}.`
        }
      });

      await recordAuditLog(
        {
          actorUserId: null,
          actionType: 'PAYMENT_CHARGEBACK_RECORDED',
          entityType: 'Payment',
          entityId: lockedPayment.id,
          afterJson: toJsonValue({
            orderId: lockedPayment.orderId,
            providerCode: lockedPayment.providerCode,
            providerReference: lockedPayment.providerReference,
            source
          })
        },
        transaction
      );
    });

    return {
      status: 'processed',
      paymentId: payment.id,
      orderId: payment.orderId,
      paymentStatus: 'CHARGEBACK'
    };
  }

  return {
    status: 'ignored',
    paymentId: payment.id,
    orderId: payment.orderId,
    paymentStatus
  };
}

export async function createPaymentCheckoutSession(
  input: CreatePaymentCheckoutSessionInput
): Promise<CreatePaymentCheckoutSessionResult> {
  const provider = getPaymentProvider(input.providerCode ?? 'FIB');
  const order = await createPendingOrderForCoursePurchase({
    studentUserId: input.studentUserId,
    courseRevisionId: input.courseRevisionId,
    locale: input.locale
  });
  const callbackUrl = buildProviderCallbackUrl({
    providerCode: provider.code,
    orderNumber: order.orderNumber,
    locale: input.locale
  });

  let payment: CreateAwaitingPaymentForOrderResult;
  try {
    payment = await createAwaitingPaymentForOrder({
      orderId: order.orderId,
      amountMinor: order.grossAmountMinor,
      currencyCode: order.currencyCode,
      providerCode: provider.code,
      locale: input.locale,
      returnUrl: callbackUrl,
      customerName: order.studentName,
      customerEmail: order.studentEmail,
      metadata: {
        orderNumber: order.orderNumber,
        courseRevisionId: order.courseRevisionId,
        courseId: order.courseId
      }
    });
  } catch (error) {
    await prisma.order.delete({
      where: {
        id: order.orderId
      }
    }).catch(() => undefined);
    throw error;
  }

  await recordAuditLog(
    {
      actorUserId: input.studentUserId,
      actionType: 'PAYMENT_CHECKOUT_CREATED',
      entityType: 'Payment',
      entityId: payment.paymentId,
      afterJson: {
        orderId: order.orderId,
        orderNumber: order.orderNumber,
        providerCode: payment.providerCode,
        providerReference: payment.providerReference,
        redirectUrl: payment.redirectUrl,
        courseRevisionId: order.courseRevisionId,
        currencyCode: 'IQD',
        amountMinor: order.grossAmountMinor
      }
    },
    prisma
  );

  return {
    orderNumber: order.orderNumber,
    orderId: order.orderId,
    paymentId: payment.paymentId,
    providerCode: payment.providerCode,
    providerReference: payment.providerReference,
    redirectUrl: payment.redirectUrl
  };
}

export async function getCheckoutStatusSnapshot(input: {
  orderNumber: string;
  userId: string;
}): Promise<CheckoutStatusSnapshot | null> {
  const order = await prisma.order.findFirst({
    where: {
      orderNumber: input.orderNumber,
      userId: input.userId
    },
    include: {
      items: {
        orderBy: {
          id: 'asc'
        },
        take: 1
      },
      payments: {
        orderBy: {
          createdAt: 'desc'
        },
        take: 1
      }
    }
  });

  if (!order) {
    return null;
  }

  const latestPayment = order.payments[0] ?? null;
  const firstItem = order.items[0] ?? null;

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    orderStatus: order.status,
    totalMinor: order.totalMinor,
    currencyCode: order.currencyCode,
    payment: latestPayment
      ? {
          id: latestPayment.id,
          providerCode: latestPayment.providerCode,
          providerReference: latestPayment.providerReference,
          status: latestPayment.status,
          createdAt: latestPayment.createdAt,
          verifiedAt: latestPayment.verifiedAt
        }
      : null,
    item: firstItem
      ? {
          courseId: firstItem.courseId,
          courseRevisionId: firstItem.courseRevisionId
        }
      : null
  };
}

export async function recordPaymentWebhookEvent(input: ProviderWebhookInput): Promise<PaymentReconciliationOutcome> {
  const provider = getPaymentProvider(input.providerCode);
  const verified = await provider.verifyWebhookSignature({
    headers: headersToRecord(input.headers),
    payload: input.rawBody
  });

  if (!verified) {
    throw new Error('Invalid payment webhook signature.');
  }

  const parsedPayload = input.parsedPayload ?? parseJsonPayload(input.rawBody);
  const parsedEvent = provider.parseWebhookEvent({ payload: parsedPayload });

  const existingEvent = await prisma.paymentWebhookEvent.findUnique({
    where: {
      providerCode_providerReference_eventType: {
        providerCode: provider.code,
        providerReference: parsedEvent.providerReference,
        eventType: parsedEvent.eventType
      }
    }
  });

  if (existingEvent?.status === 'PROCESSED') {
    return {
      status: 'duplicate',
      paymentStatus: parsedEvent.paymentStatus
    };
  }

  if (!existingEvent) {
    await prisma.paymentWebhookEvent.create({
      data: {
        providerCode: provider.code,
        providerReference: parsedEvent.providerReference,
        eventType: parsedEvent.eventType,
        status: 'RECEIVED',
        payloadJson: toProviderPayloadJsonValue(parsedPayload)
      }
    });
  } else {
    await prisma.paymentWebhookEvent.update({
      where: {
        providerCode_providerReference_eventType: {
          providerCode: provider.code,
          providerReference: parsedEvent.providerReference,
          eventType: parsedEvent.eventType
        }
      },
      data: {
        status: 'RECEIVED',
        payloadJson: toProviderPayloadJsonValue(parsedPayload),
        processedAt: null
      }
    });
  }

  let outcome: PaymentReconciliationOutcome;

  try {
    outcome = await applyStatusUpdateForPayment(
      provider.code,
      parsedEvent.providerReference,
      parsedEvent.paymentStatus,
      asRecord(parsedPayload),
      'WEBHOOK'
    );
  } catch (error) {
    await prisma.paymentWebhookEvent.update({
      where: {
        providerCode_providerReference_eventType: {
          providerCode: provider.code,
          providerReference: parsedEvent.providerReference,
          eventType: parsedEvent.eventType
        }
      },
      data: {
        status: 'FAILED',
        processedAt: new Date()
      }
    });

    throw error;
  }

  await prisma.paymentWebhookEvent.update({
    where: {
      providerCode_providerReference_eventType: {
        providerCode: provider.code,
        providerReference: parsedEvent.providerReference,
        eventType: parsedEvent.eventType
      }
    },
    data: {
      status: outcome.status === 'processed' ? 'PROCESSED' : 'IGNORED',
      processedAt: new Date(),
      orderId: outcome.orderId ?? null,
      paymentId: outcome.paymentId ?? null
    }
  });

  return outcome;
}

export async function reconcilePaymentByProviderReference(input: ProviderCallbackInput): Promise<PaymentReconciliationOutcome> {
  const provider = getPaymentProvider(input.providerCode);
  const paymentStatus = await provider.fetchPaymentStatus({
    providerReference: input.providerReference
  });

  return applyStatusUpdateForPayment(provider.code, paymentStatus.providerReference, paymentStatus.status, paymentStatus.rawPayload, 'CALLBACK');
}
