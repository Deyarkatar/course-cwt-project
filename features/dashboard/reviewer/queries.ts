import 'server-only';

import type { Locale } from '@/lib/localization/locales';
import { prisma } from '@/lib/server/prisma';

export interface ReviewerQueueItem {
  revisionId: string;
  courseTitle: string;
  courseSlug: string;
  status: string;
  submittedByName: string | null;
  submittedAt: Date | null;
}

export interface ReviewerDecisionItem {
  decisionId: string;
  courseTitle: string;
  courseSlug: string;
  decision: string;
  notes: string | null;
  decidedAt: Date;
}

export interface ReviewerDashboardOverview {
  queuedRevisions: number;
  changeRequests: number;
  reviewedByMeCount: number;
  recentQueueItems: ReviewerQueueItem[];
  recentReviewedItems: ReviewerDecisionItem[];
}

export async function getReviewerDashboardOverview(userId: string, locale: Locale): Promise<ReviewerDashboardOverview> {
  const [queuedRevisions, changeRequests, reviewedByMeCount, recentQueue, recentDecisions] = await Promise.all([
    prisma.courseRevision.count({
      where: {
        status: {
          in: ['SUBMITTED', 'UNDER_REVIEW']
        }
      }
    }),
    prisma.courseRevision.count({
      where: {
        status: 'CHANGES_REQUESTED'
      }
    }),
    prisma.courseReviewDecision.count({
      where: {
        reviewerUserId: userId
      }
    }),
    prisma.courseRevision.findMany({
      where: {
        status: {
          in: ['SUBMITTED', 'UNDER_REVIEW']
        }
      },
      orderBy: {
        submittedAt: 'desc'
      },
      take: 5,
      include: {
        submittedBy: {
          select: {
            fullName: true
          }
        },
        translations: {
          where: {
            locale
          },
          take: 1
        }
      }
    }),
    prisma.courseReviewDecision.findMany({
      where: {
        reviewerUserId: userId
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 5,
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
    })
  ]);

  const recentQueueItems = recentQueue.flatMap((revision) => {
    const translation = revision.translations[0];

    if (!translation) {
      return [];
    }

    return [
      {
        revisionId: revision.id,
        courseTitle: translation.title,
        courseSlug: translation.slug,
        status: revision.status,
        submittedByName: revision.submittedBy?.fullName ?? null,
        submittedAt: revision.submittedAt
      }
    ];
  });

  const recentReviewedItems = recentDecisions.flatMap((decision) => {
    const translation = decision.courseRevision.translations[0];

    if (!translation) {
      return [];
    }

    return [
      {
        decisionId: decision.id,
        courseTitle: translation.title,
        courseSlug: translation.slug,
        decision: decision.decision,
        notes: decision.notes,
        decidedAt: decision.createdAt
      }
    ];
  });

  return {
    queuedRevisions,
    changeRequests,
    reviewedByMeCount,
    recentQueueItems,
    recentReviewedItems
  };
}