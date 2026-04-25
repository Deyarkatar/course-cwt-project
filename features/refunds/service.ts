import type { Prisma, RefundStatus } from '@prisma/client';

import { getRefundConsumptionLimitPercent, getRefundWindowDays } from '@/lib/domain/finance';
import { recordAuditLog } from '@/lib/server/audit';
import { prisma } from '@/lib/server/prisma';
import { getLatestInstructorBalanceState, recordRefundFinancials } from '@/features/finance/service';

const OPEN_REFUND_STATUSES: RefundStatus[] = ['REQUESTED', 'APPROVED', 'PROCESSING'];

export interface RefundEligibilityResult {
  eligible: boolean;
  orderId: string;
  orderNumber: string;
  refundableAmountMinor: number;
  currencyCode: string;
  paymentId: string | null;
  capturedAt: Date | null;
  consumptionPercent: number;
  reasons: string[];
}

export interface RequestRefundInput {
  studentUserId: string;
  orderId: string;
  reason: string;
}

export interface ReviewRefundInput {
  actorUserId: string;
  refundId: string;
  decision: 'APPROVE' | 'REJECT';
  note?: string | null;
}

export interface ProcessRefundSettlementInput {
  actorUserId: string;
  refundId: string;
  note?: string | null;
}

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function assertReason(reason: string): string {
  const normalizedReason = reason.trim();

  if (!normalizedReason) {
    throw new Error('A refund reason is required.');
  }

  if (normalizedReason.length > 1000) {
    throw new Error('Refund reason must be at most 1000 characters.');
  }

  return normalizedReason;
}

function getEnrollmentConsumptionPercent(enrollment: {
  lessonProgress: Array<{ progressPercent: number }>;
  courseRevision: { lessons: Array<{ id: string }> };
}): number {
  const totalLessons = enrollment.courseRevision.lessons.length;

  if (totalLessons === 0) {
    return 0;
  }

  const completedPercentMinor = enrollment.lessonProgress.reduce((total, lessonProgress) => {
    const boundedPercent = Math.min(100, Math.max(0, lessonProgress.progressPercent));
    return total + boundedPercent;
  }, 0);

  return completedPercentMinor / totalLessons;
}

export async function evaluateRefundEligibilityForOrder(input: {
  studentUserId: string;
  orderId: string;
  now?: Date;
}): Promise<RefundEligibilityResult> {
  const now = input.now ?? new Date();
  const order = await prisma.order.findUnique({
    where: {
      id: input.orderId
    },
    include: {
      items: true,
      payments: {
        orderBy: {
          createdAt: 'desc'
        }
      },
      refunds: {
        orderBy: {
          createdAt: 'desc'
        }
      },
      enrollments: {
        where: {
          userId: input.studentUserId
        },
        include: {
          certificates: true,
          lessonProgress: true,
          courseRevision: {
            include: {
              lessons: {
                select: {
                  id: true
                }
              }
            }
          }
        }
      }
    }
  });

  if (!order || order.userId !== input.studentUserId) {
    throw new Error('Order was not found for the current student.');
  }

  const capturedPayment = order.payments.find((payment) => payment.status === 'CAPTURED') ?? null;
  const reasons: string[] = [];

  if (order.status === 'REFUNDED') {
    reasons.push('Order has already been refunded.');
  }

  if (order.status === 'CHARGEBACK' || order.status === 'CANCELLED') {
    reasons.push('Order is not eligible for refunds in its current state.');
  }

  if (!capturedPayment) {
    reasons.push('Payment has not been captured.');
  }

  const existingOpenRefund = order.refunds.find((refund) => OPEN_REFUND_STATUSES.includes(refund.status));

  if (existingOpenRefund) {
    reasons.push('A refund request is already open for this order.');
  }

  if (order.refunds.some((refund) => refund.status === 'SETTLED')) {
    reasons.push('Order already has a settled refund.');
  }

  const capturedAt = capturedPayment?.verifiedAt ?? null;
  const refundWindowDays = getRefundWindowDays();

  if (!capturedAt) {
    reasons.push('Payment capture timestamp is missing.');
  } else {
    const windowCloseAt = new Date(capturedAt);
    windowCloseAt.setDate(windowCloseAt.getDate() + refundWindowDays);

    if (now > windowCloseAt) {
      reasons.push('Refund window has expired.');
    }
  }

  if (order.enrollments.length === 0) {
    reasons.push('Enrollment record was not found for this order.');
  }

  const consumptionPercent = order.enrollments.reduce((maxValue, enrollment) => {
    return Math.max(maxValue, getEnrollmentConsumptionPercent(enrollment));
  }, 0);
  const consumptionLimitPercent = getRefundConsumptionLimitPercent();

  if (consumptionPercent >= consumptionLimitPercent) {
    reasons.push(`Course consumption is at or above ${consumptionLimitPercent}%.`);
  }

  if (order.enrollments.some((enrollment) => enrollment.status === 'COMPLETED')) {
    reasons.push('Completed enrollments are not eligible for refunds.');
  }

  if (order.enrollments.some((enrollment) => enrollment.certificates.some((certificate) => !certificate.revokedAt))) {
    reasons.push('Certified enrollments are not eligible for refunds.');
  }

  return {
    eligible: reasons.length === 0,
    orderId: order.id,
    orderNumber: order.orderNumber,
    refundableAmountMinor: capturedPayment?.amountMinor ?? order.totalMinor,
    currencyCode: capturedPayment?.currencyCode ?? order.currencyCode,
    paymentId: capturedPayment?.id ?? null,
    capturedAt,
    consumptionPercent,
    reasons
  };
}

export async function requestRefund(input: RequestRefundInput): Promise<{ refundId: string; status: string; orderId: string }> {
  const reason = assertReason(input.reason);
  const eligibility = await evaluateRefundEligibilityForOrder({
    studentUserId: input.studentUserId,
    orderId: input.orderId
  });
  const paymentId = eligibility.paymentId;

  if (!eligibility.eligible || !paymentId) {
    throw new Error(eligibility.reasons.join(' '));
  }

  return prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findUnique({
      where: {
        id: input.orderId
      },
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
        }
      }
    });

    if (!order || order.userId !== input.studentUserId) {
      throw new Error('Order was not found for the current student.');
    }

    if (order.refunds.length > 0) {
      throw new Error('A refund request is already open for this order.');
    }

    const refund = await transaction.refund.create({
      data: {
        orderId: order.id,
        paymentId,
        requestedByUserId: input.studentUserId,
        status: 'REQUESTED',
        amountMinor: eligibility.refundableAmountMinor,
        reason
      }
    });

    if (order.status === 'PAID') {
      await transaction.order.update({
        where: {
          id: order.id
        },
        data: {
          status: 'REFUND_REQUESTED'
        }
      });
    }

    await recordAuditLog(
      {
        actorUserId: input.studentUserId,
        actionType: 'REFUND_REQUESTED',
        entityType: 'Refund',
        entityId: refund.id,
        afterJson: toJsonValue({
          orderId: order.id,
          paymentId,
          amountMinor: eligibility.refundableAmountMinor,
          eligibility
        })
      },
      transaction
    );

    return {
      refundId: refund.id,
      status: refund.status,
      orderId: refund.orderId
    };
  });
}

export async function reviewRefund(input: ReviewRefundInput): Promise<{ refundId: string; status: string }> {
  const note = input.note?.trim() || null;

  return prisma.$transaction(async (transaction) => {
    const refund = await transaction.refund.findUnique({
      where: {
        id: input.refundId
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
            }
          }
        }
      }
    });

    if (!refund) {
      throw new Error('Refund request was not found.');
    }

    if (refund.status === 'SETTLED' || refund.status === 'FAILED') {
      return {
        refundId: refund.id,
        status: refund.status
      };
    }

    if (refund.status === 'APPROVED' && input.decision === 'APPROVE') {
      return {
        refundId: refund.id,
        status: refund.status
      };
    }

    if (refund.status === 'REJECTED' && input.decision === 'REJECT') {
      return {
        refundId: refund.id,
        status: refund.status
      };
    }

    if (refund.status !== 'REQUESTED') {
      throw new Error('Only requested refunds can be reviewed.');
    }

    if (input.decision === 'APPROVE') {
      const approvedRefund = await transaction.refund.update({
        where: {
          id: refund.id
        },
        data: {
          status: 'APPROVED',
          processedByUserId: input.actorUserId
        }
      });

      await recordAuditLog(
        {
          actorUserId: input.actorUserId,
          actionType: 'REFUND_APPROVED',
          entityType: 'Refund',
          entityId: refund.id,
          afterJson: toJsonValue({
            note
          })
        },
        transaction
      );

      return {
        refundId: approvedRefund.id,
        status: approvedRefund.status
      };
    }

    const rejectedRefund = await transaction.refund.update({
      where: {
        id: refund.id
      },
      data: {
        status: 'REJECTED',
        processedByUserId: input.actorUserId,
        processedAt: new Date()
      }
    });

    const otherOpenRefund = refund.order.refunds.some((orderRefund) => orderRefund.id !== refund.id);

    if (!otherOpenRefund && refund.order.status === 'REFUND_REQUESTED') {
      await transaction.order.update({
        where: {
          id: refund.orderId
        },
        data: {
          status: 'PAID'
        }
      });
    }

    await recordAuditLog(
      {
        actorUserId: input.actorUserId,
        actionType: 'REFUND_REJECTED',
        entityType: 'Refund',
        entityId: refund.id,
        afterJson: toJsonValue({
          note
        })
      },
      transaction
    );

    return {
      refundId: rejectedRefund.id,
      status: rejectedRefund.status
    };
  });
}

export async function processApprovedRefundSettlement(
  input: ProcessRefundSettlementInput
): Promise<{ refundId: string; status: string; paymentId: string; orderId: string }> {
  const note = input.note?.trim() || null;

  return prisma.$transaction(async (transaction) => {
    const refund = await transaction.refund.findUnique({
      where: {
        id: input.refundId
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
        payment: true
      }
    });

    if (!refund) {
      throw new Error('Refund request was not found.');
    }

    if (refund.status === 'SETTLED') {
      return {
        refundId: refund.id,
        status: refund.status,
        paymentId: refund.paymentId,
        orderId: refund.orderId
      };
    }

    if (refund.status !== 'APPROVED' && refund.status !== 'PROCESSING') {
      throw new Error('Only approved refunds can be processed.');
    }

    if (refund.payment.status !== 'CAPTURED' && refund.payment.status !== 'REFUNDED') {
      throw new Error('Only captured payments can be refunded.');
    }

    const existingRefundLedgerEntries = await transaction.ledgerTransaction.count({
      where: {
        refundId: refund.id,
        transactionType: 'REFUND_SETTLED'
      }
    });

    if (existingRefundLedgerEntries === 0) {
      await transaction.refund.update({
        where: {
          id: refund.id
        },
        data: {
          status: 'PROCESSING',
          processedByUserId: input.actorUserId
        }
      });

      for (const item of refund.order.items) {
        const instructorShareMinor = item.instructorShareMinor * item.quantity;
        const balance = await getLatestInstructorBalanceState(transaction, item.course.instructorProfileId);
        const balanceBucket =
          balance.heldMinor >= instructorShareMinor
            ? 'HELD'
            : balance.reservedMinor >= instructorShareMinor
              ? 'RESERVED'
              : 'AVAILABLE';

        await recordRefundFinancials(transaction, {
          orderId: refund.orderId,
          paymentId: refund.paymentId,
          refundId: refund.id,
          instructorProfileId: item.course.instructorProfileId,
          grossAmountMinor: item.unitPriceMinor * item.quantity,
          commissionMinor: item.platformCommissionMinor * item.quantity,
          instructorShareMinor,
          currencyCode: refund.payment.currencyCode,
          balanceBucket,
          actorUserId: input.actorUserId
        });
      }
    }

    await transaction.payment.update({
      where: {
        id: refund.paymentId
      },
      data: {
        status: 'REFUNDED'
      }
    });

    await transaction.order.update({
      where: {
        id: refund.orderId
      },
      data: {
        status: 'REFUNDED'
      }
    });

    const settledRefund = await transaction.refund.update({
      where: {
        id: refund.id
      },
      data: {
        status: 'SETTLED',
        processedByUserId: input.actorUserId,
        processedAt: new Date()
      }
    });

    await recordAuditLog(
      {
        actorUserId: input.actorUserId,
        actionType: 'REFUND_SETTLEMENT_PROCESSED',
        entityType: 'Refund',
        entityId: refund.id,
        afterJson: toJsonValue({
          orderId: refund.orderId,
          paymentId: refund.paymentId,
          note
        })
      },
      transaction
    );

    return {
      refundId: settledRefund.id,
      status: settledRefund.status,
      paymentId: settledRefund.paymentId,
      orderId: settledRefund.orderId
    };
  });
}
