import type { Prisma } from '@prisma/client';

export interface EnrollmentActivationItem {
  courseId: string;
  courseRevisionId: string;
}

export interface ActivateEnrollmentsForPaidOrderInput {
  userId: string;
  orderId: string;
  enrolledAt: Date;
  items: readonly EnrollmentActivationItem[];
}

export async function activateEnrollmentsForPaidOrder(
  transaction: Prisma.TransactionClient,
  input: ActivateEnrollmentsForPaidOrderInput
): Promise<void> {
  for (const item of input.items) {
    await transaction.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: input.userId,
          courseId: item.courseId
        }
      },
      update: {
        status: 'ACTIVE',
        courseRevisionId: item.courseRevisionId,
        orderId: input.orderId,
        enrolledAt: input.enrolledAt,
        completedAt: null
      },
      create: {
        userId: input.userId,
        courseId: item.courseId,
        courseRevisionId: item.courseRevisionId,
        orderId: input.orderId,
        status: 'ACTIVE',
        enrolledAt: input.enrolledAt
      }
    });
  }
}
