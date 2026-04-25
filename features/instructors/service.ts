import 'server-only';

import type { SessionUser } from '@/features/auth/types';
import type { InstructorApplicationInput } from '@/features/instructors/types';
import { recordWorkflowAuditEvent } from '@/features/audit/service';
import { canAccessDashboard } from '@/features/auth/permissions';
import { supportedLocales } from '@/lib/localization/locales';
import { prisma } from '@/lib/server/prisma';

export interface InstructorApplicationSubmissionResult {
  applicationId: string;
  status: string;
}

export interface ReviewInstructorApplicationInput {
  applicationId: string;
  decision: 'APPROVE' | 'REJECT';
  rejectionReason?: string | null;
}

export interface ReviewInstructorApplicationResult {
  applicationId: string;
  status: string;
  instructorProfileId?: string;
}

function normalizeSpecialties(specialties: string[]): string[] {
  return Array.from(
    new Set(
      specialties
        .map((specialty) => specialty.trim())
        .filter((specialty) => specialty.length > 0)
    )
  );
}

function assertAdminReviewer(currentUser: SessionUser): void {
  if (!canAccessDashboard('admin', currentUser.roles)) {
    throw new Error('Admin access is required to review instructor applications.');
  }
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-|-$/g, '')
    .slice(0, 80);
}

export async function submitInstructorApplication(
  currentUser: SessionUser,
  input: InstructorApplicationInput
): Promise<InstructorApplicationSubmissionResult> {
  if (input.userId !== currentUser.id) {
    throw new Error('Instructor application must be submitted by the current user.');
  }

  if (canAccessDashboard('instructor', currentUser.roles)) {
    throw new Error('This account already has instructor access.');
  }

  const displayName = input.displayName.trim();
  const bio = input.bio.trim();
  const specialties = normalizeSpecialties(input.specialties);

  if (displayName.length === 0) {
    throw new Error('Display name is required.');
  }

  if (bio.length === 0) {
    throw new Error('Bio is required.');
  }

  if (specialties.length === 0) {
    throw new Error('At least one specialty is required.');
  }

  return await prisma.$transaction(async (transaction) => {
    const existingVerifiedProfile = await transaction.instructorProfile.findUnique({
      where: {
        userId: currentUser.id
      },
      select: {
        status: true
      }
    });

    if (existingVerifiedProfile?.status === 'VERIFIED') {
      throw new Error('This account already has instructor access.');
    }

    const pendingApplication = await transaction.instructorApplication.findFirst({
      where: {
        userId: currentUser.id,
        status: 'PENDING'
      },
      orderBy: {
        updatedAt: 'desc'
      }
    });

    const applicationData = {
      displayName,
      bio,
      specialties,
      identityVerificationStatus: 'PENDING' as const,
      status: 'PENDING' as const,
      reviewedByUserId: null,
      reviewedAt: null,
      rejectionReason: null
    };

    if (pendingApplication) {
      const updatedApplication = await transaction.instructorApplication.update({
        where: {
          id: pendingApplication.id
        },
        data: applicationData
      });

      await recordWorkflowAuditEvent(transaction, {
        actorUserId: currentUser.id,
        actionType: 'INSTRUCTOR_APPLICATION_UPDATED',
        entityType: 'InstructorApplication',
        entityId: updatedApplication.id,
        beforeJson: {
          displayName: pendingApplication.displayName,
          bio: pendingApplication.bio,
          specialties: pendingApplication.specialties,
          identityVerificationStatus: pendingApplication.identityVerificationStatus,
          status: pendingApplication.status,
          reviewedByUserId: pendingApplication.reviewedByUserId,
          reviewedAt: pendingApplication.reviewedAt,
          rejectionReason: pendingApplication.rejectionReason
        },
        afterJson: {
          displayName: updatedApplication.displayName,
          bio: updatedApplication.bio,
          specialties: updatedApplication.specialties,
          identityVerificationStatus: updatedApplication.identityVerificationStatus,
          status: updatedApplication.status,
          reviewedByUserId: updatedApplication.reviewedByUserId,
          reviewedAt: updatedApplication.reviewedAt,
          rejectionReason: updatedApplication.rejectionReason
        },
        metadataJson: {
          preferredLocale: input.preferredLocale
        }
      });

      return {
        applicationId: updatedApplication.id,
        status: updatedApplication.status
      };
    }

    const createdApplication = await transaction.instructorApplication.create({
      data: {
        userId: currentUser.id,
        ...applicationData
      }
    });

    await recordWorkflowAuditEvent(transaction, {
      actorUserId: currentUser.id,
      actionType: 'INSTRUCTOR_APPLICATION_SUBMITTED',
      entityType: 'InstructorApplication',
      entityId: createdApplication.id,
      afterJson: {
        displayName: createdApplication.displayName,
        bio: createdApplication.bio,
        specialties: createdApplication.specialties,
        identityVerificationStatus: createdApplication.identityVerificationStatus,
        status: createdApplication.status,
        reviewedByUserId: createdApplication.reviewedByUserId,
        reviewedAt: createdApplication.reviewedAt,
        rejectionReason: createdApplication.rejectionReason
      },
      metadataJson: {
        preferredLocale: input.preferredLocale
      }
    });

    return {
      applicationId: createdApplication.id,
      status: createdApplication.status
    };
  });
}

export async function reviewInstructorApplication(
  currentUser: SessionUser,
  input: ReviewInstructorApplicationInput
): Promise<ReviewInstructorApplicationResult> {
  assertAdminReviewer(currentUser);

  const rejectionReason = input.rejectionReason?.trim() ?? null;

  if (input.decision === 'REJECT' && !rejectionReason) {
    throw new Error('A rejection reason is required.');
  }

  return await prisma.$transaction(async (transaction) => {
    const application = await transaction.instructorApplication.findUnique({
      where: {
        id: input.applicationId
      },
      include: {
        applicant: {
          select: {
            id: true,
            fullName: true
          }
        }
      }
    });

    if (!application) {
      throw new Error('Instructor application was not found.');
    }

    if (application.status !== 'PENDING') {
      throw new Error('Only pending instructor applications can be reviewed.');
    }

    if (input.decision === 'REJECT') {
      const rejectedApplication = await transaction.instructorApplication.update({
        where: {
          id: application.id
        },
        data: {
          status: 'REJECTED',
          identityVerificationStatus: 'REJECTED',
          reviewedByUserId: currentUser.id,
          reviewedAt: new Date(),
          rejectionReason
        }
      });

      await recordWorkflowAuditEvent(transaction, {
        actorUserId: currentUser.id,
        actionType: 'INSTRUCTOR_APPLICATION_REJECTED',
        entityType: 'InstructorApplication',
        entityId: rejectedApplication.id,
        beforeJson: {
          status: application.status,
          identityVerificationStatus: application.identityVerificationStatus,
          reviewedByUserId: application.reviewedByUserId,
          reviewedAt: application.reviewedAt,
          rejectionReason: application.rejectionReason
        },
        afterJson: {
          status: rejectedApplication.status,
          identityVerificationStatus: rejectedApplication.identityVerificationStatus,
          reviewedByUserId: rejectedApplication.reviewedByUserId,
          reviewedAt: rejectedApplication.reviewedAt,
          rejectionReason: rejectedApplication.rejectionReason
        }
      });

      return {
        applicationId: rejectedApplication.id,
        status: rejectedApplication.status
      };
    }

    const now = new Date();
    const instructorRole = await transaction.role.upsert({
      where: {
        name: 'INSTRUCTOR'
      },
      update: {},
      create: {
        name: 'INSTRUCTOR'
      }
    });

    await transaction.userRole.upsert({
      where: {
        userId_roleId: {
          userId: application.userId,
          roleId: instructorRole.id
        }
      },
      update: {
        assignedByUserId: currentUser.id,
        assignedAt: now
      },
      create: {
        userId: application.userId,
        roleId: instructorRole.id,
        assignedByUserId: currentUser.id,
        assignedAt: now
      }
    });

    const instructorProfile = await transaction.instructorProfile.upsert({
      where: {
        userId: application.userId
      },
      update: {
        legalName: application.applicant.fullName,
        brandName: application.displayName,
        status: 'VERIFIED',
        approvedAt: now,
        approvedByUserId: currentUser.id
      },
      create: {
        userId: application.userId,
        legalName: application.applicant.fullName,
        brandName: application.displayName,
        paymentDestinationType: 'PENDING_MANUAL_SETUP',
        paymentDestinationMasked: null,
        status: 'VERIFIED',
        approvedAt: now,
        approvedByUserId: currentUser.id
      }
    });

    const baseSlug = slugify(application.displayName) || 'instructor';
    const stableSlug = `${baseSlug}-${application.id.slice(-6).toLowerCase()}`;
    const headline = application.specialties.length > 0 ? application.specialties.join(', ') : 'Approved Kurd Courses instructor';

    for (const locale of supportedLocales) {
      await transaction.instructorProfileTranslation.upsert({
        where: {
          instructorProfileId_locale: {
            instructorProfileId: instructorProfile.id,
            locale
          }
        },
        update: {
          displayName: application.displayName,
          slug: stableSlug,
          headline,
          bio: application.bio,
          seoTitle: application.displayName,
          seoDescription: application.bio.slice(0, 160)
        },
        create: {
          instructorProfileId: instructorProfile.id,
          locale,
          displayName: application.displayName,
          slug: stableSlug,
          headline,
          bio: application.bio,
          seoTitle: application.displayName,
          seoDescription: application.bio.slice(0, 160)
        }
      });
    }

    const approvedApplication = await transaction.instructorApplication.update({
      where: {
        id: application.id
      },
      data: {
        status: 'APPROVED',
        identityVerificationStatus: 'VERIFIED',
        reviewedByUserId: currentUser.id,
        reviewedAt: now,
        rejectionReason: null
      }
    });

    await recordWorkflowAuditEvent(transaction, {
      actorUserId: currentUser.id,
      actionType: 'INSTRUCTOR_APPLICATION_APPROVED',
      entityType: 'InstructorApplication',
      entityId: approvedApplication.id,
      beforeJson: {
        status: application.status,
        identityVerificationStatus: application.identityVerificationStatus,
        reviewedByUserId: application.reviewedByUserId,
        reviewedAt: application.reviewedAt,
        rejectionReason: application.rejectionReason
      },
      afterJson: {
        status: approvedApplication.status,
        identityVerificationStatus: approvedApplication.identityVerificationStatus,
        reviewedByUserId: approvedApplication.reviewedByUserId,
        reviewedAt: approvedApplication.reviewedAt,
        rejectionReason: approvedApplication.rejectionReason,
        instructorProfileId: instructorProfile.id
      }
    });

    return {
      applicationId: approvedApplication.id,
      status: approvedApplication.status,
      instructorProfileId: instructorProfile.id
    };
  });
}
