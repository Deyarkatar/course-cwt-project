import 'server-only';

import type { Locale } from '@/lib/localization/locales';
import { prisma } from '@/lib/server/prisma';
import { evaluateRefundEligibilityForOrder } from '@/features/refunds/service';

export interface StudentRecentEnrollmentItem {
  enrollmentId: string;
  courseId: string;
  courseRevisionId: string;
  courseTitle: string;
  courseSlug: string;
  instructorName: string;
  status: string;
  enrolledAt: Date;
  lessonCount: number;
  completedLessonCount: number;
  progressPercent: number;
}

export interface StudentRecentOrderItem {
  orderId: string;
  orderNumber: string;
  status: string;
  totalMinor: number;
  currencyCode: string;
  itemCount: number;
  primaryCourseTitle: string;
  createdAt: Date;
}

export interface StudentRecentRefundItem {
  refundId: string;
  orderNumber: string;
  status: string;
  amountMinor: number;
  currencyCode: string;
  reason: string;
  createdAt: Date;
}

export interface StudentRefundableOrderItem {
  orderId: string;
  orderNumber: string;
  totalMinor: number;
  currencyCode: string;
  primaryCourseTitle: string;
}

export interface StudentDashboardOverview {
  activeEnrollments: number;
  completedLessons: number;
  openRefundRequests: number;
  recentEnrollments: StudentRecentEnrollmentItem[];
  recentOrders: StudentRecentOrderItem[];
  recentRefunds: StudentRecentRefundItem[];
  refundableOrders: StudentRefundableOrderItem[];
}

export async function getStudentDashboardOverview(userId: string, locale: Locale): Promise<StudentDashboardOverview> {
  const [activeEnrollments, completedLessons, openRefundRequests, enrollments, orders, refunds] = await Promise.all([
    prisma.enrollment.count({
      where: {
        userId,
        status: 'ACTIVE'
      }
    }),
    prisma.lessonProgress.count({
      where: {
        enrollment: {
          userId
        },
        completedAt: {
          not: null
        }
      }
    }),
    prisma.refund.count({
      where: {
        requestedByUserId: userId,
        status: {
          in: ['REQUESTED', 'APPROVED', 'PROCESSING']
        }
      }
    }),
    prisma.enrollment.findMany({
      where: {
        userId
      },
      orderBy: {
        enrolledAt: 'desc'
      },
      take: 5,
      include: {
        course: {
          include: {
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
        },
        courseRevision: {
          include: {
            translations: {
              where: {
                locale
              },
              take: 1
            },
            lessons: {
              where: {
                status: 'PUBLISHED'
              },
              select: {
                id: true
              }
            }
          }
        },
        lessonProgress: {
          select: {
            completedAt: true,
            progressPercent: true
          }
        }
      }
    }),
    prisma.order.findMany({
      where: {
        userId
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 5,
      include: {
        items: {
          include: {
            courseRevision: {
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
        }
      }
    }),
    prisma.refund.findMany({
      where: {
        requestedByUserId: userId
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 5,
      include: {
        order: {
          select: {
            orderNumber: true
          }
        },
        payment: {
          select: {
            currencyCode: true
          }
        }
      }
    })
  ]);

  const recentEnrollments = enrollments.flatMap((enrollment) => {
    const revisionTranslation = enrollment.courseRevision.translations[0];
    const instructorTranslation = enrollment.course.instructorProfile?.translations[0];

    if (!revisionTranslation || !instructorTranslation || !enrollment.course.instructorProfile) {
      return [];
    }

    const lessonCount = enrollment.courseRevision.lessons.length;
    const completedLessonCount = enrollment.lessonProgress.filter((progress) => progress.completedAt).length;
    const averageProgress =
      enrollment.lessonProgress.length === 0
        ? 0
        : Math.round(
            enrollment.lessonProgress.reduce((total, progress) => total + progress.progressPercent, 0) /
              enrollment.lessonProgress.length
          );
    const completionProgress = lessonCount === 0 ? 0 : Math.round((completedLessonCount / lessonCount) * 100);

    return [
      {
        enrollmentId: enrollment.id,
        courseId: enrollment.courseId,
        courseRevisionId: enrollment.courseRevisionId,
        courseTitle: revisionTranslation.title,
        courseSlug: revisionTranslation.slug,
        instructorName: instructorTranslation.displayName,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
        lessonCount,
        completedLessonCount,
        progressPercent: Math.max(averageProgress, completionProgress)
      }
    ];
  });

  const recentOrders = orders.flatMap((order) => {
    const firstItem = order.items[0];
    const courseTranslation = firstItem?.courseRevision.translations[0];

    if (!firstItem || !courseTranslation) {
      return [];
    }

    return [
      {
        orderId: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalMinor: order.totalMinor,
        currencyCode: order.currencyCode,
        itemCount: order.items.length,
        primaryCourseTitle: courseTranslation.title,
        createdAt: order.createdAt
      }
    ];
  });

  const recentRefunds = refunds.map((refund) => ({
    refundId: refund.id,
    orderNumber: refund.order.orderNumber,
    status: refund.status,
    amountMinor: refund.amountMinor,
    currencyCode: refund.payment.currencyCode,
    reason: refund.reason,
    createdAt: refund.createdAt
  }));

  const refundEligibility = await Promise.all(
    orders.map(async (order) => {
      const eligibility = await evaluateRefundEligibilityForOrder({
        studentUserId: userId,
        orderId: order.id
      }).catch(() => null);

      return {
        orderId: order.id,
        eligible: eligibility?.eligible ?? false
      };
    })
  );
  const eligibleOrderIds = new Set(refundEligibility.filter((item) => item.eligible).map((item) => item.orderId));
  const refundableOrders = recentOrders
    .filter((order) => eligibleOrderIds.has(order.orderId))
    .map((order) => ({
      orderId: order.orderId,
      orderNumber: order.orderNumber,
      totalMinor: order.totalMinor,
      currencyCode: order.currencyCode,
      primaryCourseTitle: order.primaryCourseTitle
    }));

  return {
    activeEnrollments,
    completedLessons,
    openRefundRequests,
    recentEnrollments,
    recentOrders,
    recentRefunds,
    refundableOrders
  };
}
