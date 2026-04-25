import 'server-only';

import type { Locale } from '@/lib/localization/locales';
import { prisma } from '@/lib/server/prisma';
import { getInstructorFinanceSummary } from '@/features/finance/service';

export interface InstructorRecentSubmissionItem {
  revisionId: string;
  courseId: string;
  courseTitle: string;
  courseSlug: string;
  status: string;
  revisionNumber: number;
  submittedAt: Date | null;
  reviewedAt: Date | null;
}

export interface InstructorBalanceSummary {
  availableMinor: number;
  heldMinor: number;
  reservedMinor: number;
  negativeMinor: number;
  payableMinor: number;
}

export interface InstructorDraftCategoryItem {
  categoryId: string;
  name: string;
  slug: string;
}

export interface InstructorDashboardOverview {
  canCreateDraft: boolean;
  instructorProfileStatus: string | null;
  draftCategories: InstructorDraftCategoryItem[];
  draftRevisions: number;
  underReviewRevisions: number;
  publishedCourses: number;
  queuedPayoutSettlements: number;
  balance: InstructorBalanceSummary;
  recentSubmissions: InstructorRecentSubmissionItem[];
}

export async function getInstructorDashboardOverview(userId: string, locale: Locale): Promise<InstructorDashboardOverview> {
  const [instructorProfile, categories] = await Promise.all([
    prisma.instructorProfile.findUnique({
      where: {
        userId
      },
      select: {
        id: true,
        status: true
      }
    }),
    prisma.category.findMany({
      where: {
        status: 'ACTIVE'
      },
      orderBy: {
        sortOrder: 'asc'
      },
      include: {
        translations: {
          where: {
            locale
          },
          take: 1
        }
      }
    })
  ]);

  const draftCategories = categories.flatMap((category) => {
    const translation = category.translations[0];

    if (!translation) {
      return [];
    }

    return [
      {
        categoryId: category.id,
        name: translation.name,
        slug: translation.slug
      }
    ];
  });

  if (!instructorProfile) {
    return {
      canCreateDraft: false,
      instructorProfileStatus: null,
      draftCategories,
      draftRevisions: 0,
      underReviewRevisions: 0,
      publishedCourses: 0,
      queuedPayoutSettlements: 0,
      balance: {
        availableMinor: 0,
        heldMinor: 0,
        reservedMinor: 0,
        negativeMinor: 0,
        payableMinor: 0
      },
      recentSubmissions: []
    };
  }

  const [draftRevisions, underReviewRevisions, publishedCourses, queuedPayoutSettlements, financeSummary, recentSubmissions] = await Promise.all([
    prisma.courseRevision.count({
      where: {
        course: {
          instructorProfileId: instructorProfile.id
        },
        status: {
          in: ['DRAFT', 'CHANGES_REQUESTED', 'REJECTED']
        }
      }
    }),
    prisma.courseRevision.count({
      where: {
        course: {
          instructorProfileId: instructorProfile.id
        },
        status: {
          in: ['SUBMITTED', 'UNDER_REVIEW']
        }
      }
    }),
    prisma.course.count({
      where: {
        instructorProfileId: instructorProfile.id,
        status: 'ACTIVE',
        currentPublishedRevisionId: {
          not: null
        }
      }
    }),
    prisma.payoutSettlement.count({
      where: {
        instructorProfileId: instructorProfile.id,
        status: {
          in: ['QUEUED', 'PROCESSING']
        }
      }
    }),
    getInstructorFinanceSummary(prisma, instructorProfile.id),
    prisma.courseRevision.findMany({
      where: {
        course: {
          instructorProfileId: instructorProfile.id
        }
      },
      orderBy: {
        updatedAt: 'desc'
      },
      take: 5,
      include: {
        translations: {
          where: {
            locale
          },
          take: 1
        }
      }
    })
  ]);

  const balance = {
    availableMinor: financeSummary.availableMinor,
    heldMinor: financeSummary.heldMinor,
    reservedMinor: financeSummary.reservedMinor,
    negativeMinor: financeSummary.negativeMinor,
    payableMinor: financeSummary.availableMinor + financeSummary.heldMinor
  };

  const recentSubmissionItems = recentSubmissions.flatMap((revision) => {
    const translation = revision.translations[0];

    if (!translation) {
      return [];
    }

    return [
      {
        revisionId: revision.id,
        courseId: revision.courseId,
        courseTitle: translation.title,
        courseSlug: translation.slug,
        status: revision.status,
        revisionNumber: revision.revisionNumber,
        submittedAt: revision.submittedAt,
        reviewedAt: revision.reviewedAt
      }
    ];
  });

  return {
    canCreateDraft: instructorProfile.status === 'VERIFIED',
    instructorProfileStatus: instructorProfile.status,
    draftCategories,
    draftRevisions,
    underReviewRevisions,
    publishedCourses,
    queuedPayoutSettlements,
    balance,
    recentSubmissions: recentSubmissionItems
  };
}
