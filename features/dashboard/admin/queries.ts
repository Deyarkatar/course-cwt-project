import 'server-only';

import type { Locale } from '@/lib/localization/locales';
import { prisma } from '@/lib/server/prisma';

export interface AdminModerationActivityItem {
  kind: 'INSTRUCTOR_APPLICATION' | 'COURSE_REVIEW_DECISION';
  title: string;
  status: string;
  actorName: string | null;
  occurredAt: Date;
}

export interface AdminRevisionQueueItem {
  revisionId: string;
  courseId: string;
  courseTitle: string;
  courseStatus: string;
  status: string;
  submittedByName: string | null;
  submittedAt: Date | null;
  reviewedAt: Date | null;
}

export interface AdminInstructorApplicationItem {
  applicationId: string;
  displayName: string;
  applicantName: string;
  applicantEmail: string;
  bio: string;
  specialties: string[];
  submittedAt: Date;
}

export interface AdminDashboardOverview {
  pendingInstructorApplications: number;
  revisionsAwaitingReview: number;
  approvedNotPublishedCourses: number;
  pendingInstructorApplicationItems: AdminInstructorApplicationItem[];
  recentRevisionQueueItems: AdminRevisionQueueItem[];
  recentModerationActivity: AdminModerationActivityItem[];
}

export async function getAdminDashboardOverview(locale: Locale): Promise<AdminDashboardOverview> {
  const [
    pendingInstructorApplications,
    revisionsAwaitingReview,
    approvedNotPublishedCourses,
    pendingApplicationRows,
    recentApplications,
    recentDecisions,
    revisionQueueRows
  ] = await Promise.all([
    prisma.instructorApplication.count({
      where: {
        status: 'PENDING'
      }
    }),
    prisma.courseRevision.count({
      where: {
        status: {
          in: ['SUBMITTED', 'UNDER_REVIEW']
        }
      }
    }),
    prisma.courseRevision.count({
      where: {
        status: 'APPROVED'
      }
    }),
    prisma.instructorApplication.findMany({
      where: {
        status: 'PENDING'
      },
      orderBy: {
        createdAt: 'asc'
      },
      take: 5,
      include: {
        applicant: {
          select: {
            fullName: true,
            email: true
          }
        }
      }
    }),
    prisma.instructorApplication.findMany({
      orderBy: {
        updatedAt: 'desc'
      },
      take: 5,
      include: {
        reviewer: {
          select: {
            fullName: true
          }
        }
      }
    }),
    prisma.courseReviewDecision.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      take: 5,
      include: {
        reviewer: {
          select: {
            fullName: true
          }
        },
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
    ,
    prisma.courseRevision.findMany({
      where: {
        status: {
          in: ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED']
        }
      },
      orderBy: {
        updatedAt: 'desc'
      },
      take: 5,
      include: {
        submittedBy: {
          select: {
            fullName: true
          }
        },
        course: {
          include: {
            category: {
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
        translations: {
          where: {
            locale
          },
          take: 1
        }
      }
    })
  ]);

  const applicationActivity: AdminModerationActivityItem[] = recentApplications.map((application) => ({
    kind: 'INSTRUCTOR_APPLICATION',
    title: application.displayName,
    status: application.status,
    actorName: application.reviewer?.fullName ?? null,
    occurredAt: application.reviewedAt ?? application.updatedAt
  }));

  const decisionActivity: AdminModerationActivityItem[] = recentDecisions.flatMap((decision) => {
    const translation = decision.courseRevision.translations[0];

    if (!translation) {
      return [];
    }

    return [
      {
        kind: 'COURSE_REVIEW_DECISION',
        title: translation.title,
        status: decision.decision,
        actorName: decision.reviewer?.fullName ?? null,
        occurredAt: decision.createdAt
      }
    ];
  });

  const recentModerationActivity = [...applicationActivity, ...decisionActivity]
    .sort((left, right) => right.occurredAt.getTime() - left.occurredAt.getTime())
    .slice(0, 6);

  const recentRevisionQueueItems = revisionQueueRows.flatMap((revision) => {
    const translation = revision.translations[0];

    if (!translation) {
      return [];
    }

    return [
      {
        revisionId: revision.id,
        courseId: revision.courseId,
        courseTitle: translation.title,
        courseStatus: revision.course.status,
        status: revision.status,
        submittedByName: revision.submittedBy?.fullName ?? null,
        submittedAt: revision.submittedAt,
        reviewedAt: revision.reviewedAt
      }
    ];
  });

  const pendingInstructorApplicationItems: AdminInstructorApplicationItem[] = pendingApplicationRows.map((application) => ({
    applicationId: application.id,
    displayName: application.displayName,
    applicantName: application.applicant.fullName,
    applicantEmail: application.applicant.email,
    bio: application.bio,
    specialties: application.specialties,
    submittedAt: application.createdAt
  }));

  return {
    pendingInstructorApplications,
    revisionsAwaitingReview,
    approvedNotPublishedCourses,
    pendingInstructorApplicationItems,
    recentRevisionQueueItems,
    recentModerationActivity
  };
}
