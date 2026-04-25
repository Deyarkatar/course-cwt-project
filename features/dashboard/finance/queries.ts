import 'server-only';

import type { PayoutSettlementStatus, RefundStatus } from '@prisma/client';

import type { Locale } from '@/lib/localization/locales';
import { prisma } from '@/lib/server/prisma';
import { getLatestInstructorBalanceState } from '@/features/finance/service';

export interface StatusCountItem {
  status: string;
  count: number;
}

export interface FinanceRecentPayoutSettlementItem {
  settlementId: string;
  batchNumber: string | null;
  instructorDisplayName: string;
  amountMinor: number;
  currencyCode: string;
  status: string;
  settledAt: Date | null;
}

export interface FinancePendingRefundItem {
  refundId: string;
  orderId: string;
  orderNumber: string;
  studentName: string;
  amountMinor: number;
  currencyCode: string;
  status: string;
  reason: string;
  createdAt: Date;
}

export interface FinancePendingSettlementItem {
  settlementId: string;
  batchNumber: string | null;
  instructorDisplayName: string;
  amountMinor: number;
  currencyCode: string;
  status: string;
  proofCount: number;
  createdAt: Date;
}

export interface FinanceRecentPayoutItemActivity {
  payoutItemId: string;
  settlementId: string | null;
  batchNumber: string;
  instructorDisplayName: string;
  amountMinor: number;
  status: string;
  failureReason: string | null;
  updatedAt: Date;
}

export interface FinanceDashboardOverview {
  paymentCounts: StatusCountItem[];
  refundCounts: StatusCountItem[];
  payoutBatchCounts: StatusCountItem[];
  queuedSettlements: number;
  completedSettlements: number;
  heldPayableBalanceMinor: number;
  availablePayableBalanceMinor: number;
  reservedPayableBalanceMinor: number;
  negativeBalanceMinor: number;
  instructorsWithNegativeBalanceCount: number;
  pendingRefundCount: number;
  pendingSettlementCount: number;
  financeAttentionCount: number;
  pendingRefundReviews: FinancePendingRefundItem[];
  pendingSettlements: FinancePendingSettlementItem[];
  recentPayoutSettlements: FinanceRecentPayoutSettlementItem[];
  recentPayoutItems: FinanceRecentPayoutItemActivity[];
}

const paymentStatuses = ['CREATED', 'AWAITING_PAYMENT', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'EXPIRED', 'REFUNDED', 'CHARGEBACK'] as const;
const refundStatuses = ['REQUESTED', 'APPROVED', 'REJECTED', 'PROCESSING', 'SETTLED', 'FAILED'] as const;
const payoutBatchStatuses = ['QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED', 'REVERSED'] as const;
const openRefundStatuses: RefundStatus[] = ['REQUESTED', 'APPROVED', 'PROCESSING'];
const openSettlementStatuses: PayoutSettlementStatus[] = ['QUEUED', 'PROCESSING'];

function mapCountsByStatus<T extends string>(rows: Array<{ status: T; _count: { _all: number } }>, order: readonly T[]): Array<{ status: T; count: number }> {
  const countsByStatus = new Map(rows.map((row) => [row.status, row._count._all] as const));
  return order.map((status) => ({ status, count: countsByStatus.get(status) ?? 0 }));
}

export async function getFinanceDashboardOverview(locale: Locale): Promise<FinanceDashboardOverview> {
  const [
    paymentGroups,
    refundGroups,
    payoutBatchGroups,
    queuedSettlements,
    completedSettlements,
    pendingRefundTotal,
    pendingSettlementTotal,
    instructorProfiles,
    recentSettlements,
    pendingRefunds,
    pendingSettlements,
    recentPayoutItems
  ] = await Promise.all([
    prisma.payment.groupBy({
      by: ['status'],
      _count: {
        _all: true
      }
    }),
    prisma.refund.groupBy({
      by: ['status'],
      _count: {
        _all: true
      }
    }),
    prisma.payoutBatch.groupBy({
      by: ['status'],
      _count: {
        _all: true
      }
    }),
    prisma.payoutSettlement.count({
      where: {
        status: {
          in: openSettlementStatuses
        }
      }
    }),
    prisma.payoutSettlement.count({
      where: {
        status: 'SETTLED'
      }
    }),
    prisma.refund.count({
      where: {
        status: {
          in: openRefundStatuses
        }
      }
    }),
    prisma.payoutSettlement.count({
      where: {
        status: {
          in: openSettlementStatuses
        }
      }
    }),
    prisma.instructorProfile.findMany({
      select: {
        id: true,
        brandName: true,
        translations: {
          where: {
            locale
          },
          take: 1
        }
      }
    }),
    prisma.payoutSettlement.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      take: 5,
      include: {
        batch: {
          select: {
            batchNumber: true
          }
        },
        instructorProfile: {
          include: {
            translations: {
              where: {
                locale
              },
              take: 1
            }
          }
        }
      }
    }),
    prisma.refund.findMany({
      where: {
        status: {
          in: openRefundStatuses
        }
      },
      orderBy: {
        createdAt: 'asc'
      },
      take: 10,
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            user: {
              select: {
                fullName: true
              }
            }
          }
        },
        payment: {
          select: {
            currencyCode: true
          }
        }
      }
    }),
    prisma.payoutSettlement.findMany({
      where: {
        status: {
          in: openSettlementStatuses
        }
      },
      orderBy: {
        createdAt: 'asc'
      },
      take: 10,
      include: {
        batch: {
          select: {
            batchNumber: true
          }
        },
        proof: {
          select: {
            id: true
          }
        },
        instructorProfile: {
          include: {
            translations: {
              where: {
                locale
              },
              take: 1
            }
          }
        }
      }
    }),
    prisma.payoutItem.findMany({
      orderBy: {
        updatedAt: 'desc'
      },
      take: 10,
      include: {
        payoutBatch: {
          select: {
            batchNumber: true
          }
        },
        payoutSettlement: {
          select: {
            id: true
          }
        },
        instructorProfile: {
          include: {
            translations: {
              where: {
                locale
              },
              take: 1
            }
          }
        }
      }
    })
  ]);

  const balances = await Promise.all(
    instructorProfiles.map(async (instructorProfile) => ({
      instructorProfileId: instructorProfile.id,
      displayName: instructorProfile.translations[0]?.displayName ?? instructorProfile.brandName,
      balance: await getLatestInstructorBalanceState(prisma, instructorProfile.id)
    }))
  );

  const heldPayableBalanceMinor = balances.reduce((total, item) => total + item.balance.heldMinor, 0);
  const availablePayableBalanceMinor = balances.reduce((total, item) => total + item.balance.availableMinor, 0);
  const reservedPayableBalanceMinor = balances.reduce((total, item) => total + item.balance.reservedMinor, 0);
  const negativeBalanceMinor = balances.reduce((total, item) => total + item.balance.negativeMinor, 0);
  const instructorsWithNegativeBalanceCount = balances.filter((item) => item.balance.negativeMinor > 0).length;
  const pendingRefundCount = pendingRefundTotal;
  const pendingSettlementCount = pendingSettlementTotal;

  return {
    paymentCounts: mapCountsByStatus(paymentGroups, paymentStatuses),
    refundCounts: mapCountsByStatus(refundGroups, refundStatuses),
    payoutBatchCounts: mapCountsByStatus(payoutBatchGroups, payoutBatchStatuses),
    queuedSettlements,
    completedSettlements,
    heldPayableBalanceMinor,
    availablePayableBalanceMinor,
    reservedPayableBalanceMinor,
    negativeBalanceMinor,
    instructorsWithNegativeBalanceCount,
    pendingRefundCount,
    pendingSettlementCount,
    financeAttentionCount: pendingRefundCount + pendingSettlementCount + instructorsWithNegativeBalanceCount,
    pendingRefundReviews: pendingRefunds.map((refund) => ({
      refundId: refund.id,
      orderId: refund.order.id,
      orderNumber: refund.order.orderNumber,
      studentName: refund.order.user.fullName,
      amountMinor: refund.amountMinor,
      currencyCode: refund.payment.currencyCode,
      status: refund.status,
      reason: refund.reason,
      createdAt: refund.createdAt
    })),
    pendingSettlements: pendingSettlements.flatMap((settlement) => {
      if (!settlement.instructorProfile) {
        return [];
      }

      const translation = settlement.instructorProfile.translations[0];

      return [
        {
          settlementId: settlement.id,
          batchNumber: settlement.batch?.batchNumber ?? null,
          instructorDisplayName: translation?.displayName ?? settlement.instructorProfile.brandName,
          amountMinor: settlement.amountMinor,
          currencyCode: settlement.currencyCode,
          status: settlement.status,
          proofCount: settlement.proof.length,
          createdAt: settlement.createdAt
        }
      ];
    }),
    recentPayoutSettlements: recentSettlements.flatMap((settlement) => {
      if (!settlement.instructorProfile) {
        return [];
      }

      const translation = settlement.instructorProfile.translations[0];

      return [
        {
          settlementId: settlement.id,
          batchNumber: settlement.batch?.batchNumber ?? null,
          instructorDisplayName: translation?.displayName ?? settlement.instructorProfile.brandName,
          amountMinor: settlement.amountMinor,
          currencyCode: settlement.currencyCode,
          status: settlement.status,
          settledAt: settlement.settledAt
        }
      ];
    }),
    recentPayoutItems: recentPayoutItems.flatMap((item) => {
      const translation = item.instructorProfile.translations[0];

      return [
        {
          payoutItemId: item.id,
          settlementId: item.payoutSettlement?.id ?? null,
          batchNumber: item.payoutBatch.batchNumber,
          instructorDisplayName: translation?.displayName ?? item.instructorProfile.brandName,
          amountMinor: item.amountMinor,
          status: item.status,
          failureReason: item.failureReason,
          updatedAt: item.updatedAt
        }
      ];
    })
  };
}
