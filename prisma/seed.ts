import { createHash, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';

import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

import {
  seedBalanceSnapshots,
  seedCategories,
  seedCourseReviewDecisions,
  seedCourses,
  seedCredentials,
  seedEnrollments,
  seedInstructorApplications,
  seedInstructorProfiles,
  seedLedgerTransactions,
  seedLessonProgress,
  seedOrders,
  seedPayments,
  seedPaymentReconciliations,
  seedPaymentWebhookEvents,
  seedPayoutBatches,
  seedPayoutItems,
  seedPayoutProofs,
  seedPayoutSettlements,
  seedRefunds,
  seedRoles,
  seedUsers
} from './seed-data';

const prisma = new PrismaClient();
const scrypt = promisify(scryptCallback);

function toDateDaysAgo(daysAgo: number): Date {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
}

function toOptionalDateDaysAgo(daysAgo?: number): Date | null {
  if (daysAgo === undefined) {
    return null;
  }

  return toDateDaysAgo(daysAgo);
}

function getRequiredIdByEmail(userIdByEmail: Map<string, string>, email: string): string {
  const userId = userIdByEmail.get(email);

  if (!userId) {
    throw new Error(`Missing seeded user for email: ${email}`);
  }

  return userId;
}

function getCategoryIdBySlug(categoryIdBySlug: Map<string, string>, slug: string): string {
  const categoryId = categoryIdBySlug.get(slug);

  if (!categoryId) {
    throw new Error(`Missing seeded category for slug: ${slug}`);
  }

  return categoryId;
}

function getInstructorProfileIdByEmail(instructorProfileIdByEmail: Map<string, string>, email: string): string {
  const instructorProfileId = instructorProfileIdByEmail.get(email);

  if (!instructorProfileId) {
    throw new Error(`Missing seeded instructor profile for email: ${email}`);
  }

  return instructorProfileId;
}

function getPaymentReferencePayload(providerReference: string, status: string) {
  return {
    providerReference,
    status,
    source: 'seed'
  };
}

async function buildPasswordHash(email: string, password: string): Promise<string> {
  const salt = createHash('sha256').update(`kurd-courses-seed:${email}`).digest('hex').slice(0, 32);
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
}

async function seedRolesTable() {
  for (const roleName of seedRoles) {
    await prisma.role.upsert({
      where: {
        name: roleName
      },
      update: {},
      create: {
        id: `seed-role-${roleName.toLowerCase()}`,
        name: roleName
      }
    });
  }

  const roles = await prisma.role.findMany();
  return new Map(roles.map((role) => [role.name, role.id]));
}

async function seedUsersTable(roleIdByName: Map<string, string>) {
  const userIdByEmail = new Map<string, string>();

  for (const seedUser of seedUsers) {
    const passwordHash = await buildPasswordHash(seedUser.email, seedUser.password);

    const user = await prisma.user.upsert({
      where: {
        email: seedUser.email
      },
      update: {
        fullName: seedUser.fullName,
        passwordHash,
        emailVerifiedAt: toOptionalDateDaysAgo(seedUser.emailVerifiedDaysAgo ?? undefined),
        status: 'ACTIVE'
      },
      create: {
        id: seedUser.id,
        email: seedUser.email,
        fullName: seedUser.fullName,
        passwordHash,
        emailVerifiedAt: toOptionalDateDaysAgo(seedUser.emailVerifiedDaysAgo ?? undefined),
        status: 'ACTIVE'
      }
    });

    await prisma.userRole.deleteMany({
      where: {
        userId: user.id
      }
    });

    await prisma.userRole.createMany({
      data: seedUser.roles.map((roleName) => {
        const roleId = roleIdByName.get(roleName);

        if (!roleId) {
          throw new Error(`Missing role seed for ${roleName}`);
        }

        return {
          userId: user.id,
          roleId
        };
      }),
      skipDuplicates: true
    });

    userIdByEmail.set(seedUser.email, user.id);
  }

  return userIdByEmail;
}

async function seedCategoriesTable() {
  const categoryIdBySlug = new Map<string, string>();

  for (const seedCategory of seedCategories) {
    const category = await prisma.category.upsert({
      where: {
        id: seedCategory.id
      },
      update: {
        sortOrder: seedCategory.sortOrder,
        status: seedCategory.status
      },
      create: {
        id: seedCategory.id,
        sortOrder: seedCategory.sortOrder,
        status: seedCategory.status
      }
    });

    for (const translation of seedCategory.translations) {
      await prisma.categoryTranslation.upsert({
        where: {
          locale_slug: {
            locale: translation.locale,
            slug: translation.slug
          }
        },
        update: {
          categoryId: category.id,
          name: translation.name,
          description: translation.description
        },
        create: {
          categoryId: category.id,
          locale: translation.locale,
          name: translation.name,
          slug: translation.slug,
          description: translation.description
        }
      });

      if (translation.locale === 'en') {
        categoryIdBySlug.set(translation.slug, category.id);
      }
    }
  }

  return categoryIdBySlug;
}

async function seedInstructorApplicationsTable(userIdByEmail: Map<string, string>) {
  for (const application of seedInstructorApplications) {
    const userId = getRequiredIdByEmail(userIdByEmail, application.userEmail);
    const reviewedByUserId = application.reviewedByEmail
      ? getRequiredIdByEmail(userIdByEmail, application.reviewedByEmail)
      : null;

    await prisma.instructorApplication.upsert({
      where: {
        id: application.id
      },
      update: {
        userId,
        displayName: application.displayName,
        bio: application.bio,
        specialties: application.specialties,
        identityVerificationStatus: application.identityVerificationStatus,
        status: application.status,
        reviewedByUserId,
        reviewedAt: toOptionalDateDaysAgo(application.reviewedDaysAgo),
        rejectionReason: application.rejectionReason ?? null
      },
      create: {
        id: application.id,
        userId,
        displayName: application.displayName,
        bio: application.bio,
        specialties: application.specialties,
        identityVerificationStatus: application.identityVerificationStatus,
        status: application.status,
        reviewedByUserId,
        reviewedAt: toOptionalDateDaysAgo(application.reviewedDaysAgo),
        rejectionReason: application.rejectionReason ?? null,
        createdAt: toDateDaysAgo(application.createdDaysAgo)
      }
    });
  }
}

async function seedInstructorProfilesTable(userIdByEmail: Map<string, string>) {
  const instructorProfileIdByEmail = new Map<string, string>();

  for (const profile of seedInstructorProfiles) {
    const userId = getRequiredIdByEmail(userIdByEmail, profile.userEmail);
    const approvedByUserId = profile.approvedByEmail ? getRequiredIdByEmail(userIdByEmail, profile.approvedByEmail) : null;

    const instructorProfile = await prisma.instructorProfile.upsert({
      where: {
        userId
      },
      update: {
        legalName: profile.legalName,
        brandName: profile.brandName,
        paymentDestinationType: profile.paymentDestinationType,
        paymentDestinationMasked: profile.paymentDestinationMasked,
        status: profile.status,
        approvedByUserId,
        approvedAt: toOptionalDateDaysAgo(profile.approvedDaysAgo)
      },
      create: {
        id: profile.id,
        userId,
        legalName: profile.legalName,
        brandName: profile.brandName,
        paymentDestinationType: profile.paymentDestinationType,
        paymentDestinationMasked: profile.paymentDestinationMasked,
        status: profile.status,
        approvedByUserId,
        approvedAt: toOptionalDateDaysAgo(profile.approvedDaysAgo)
      }
    });

    for (const translation of profile.translations) {
      await prisma.instructorProfileTranslation.upsert({
        where: {
          instructorProfileId_locale: {
            instructorProfileId: instructorProfile.id,
            locale: translation.locale
          }
        },
        update: {
          displayName: translation.displayName,
          slug: translation.slug,
          headline: translation.headline,
          bio: translation.bio,
          seoTitle: translation.seoTitle,
          seoDescription: translation.seoDescription
        },
        create: {
          instructorProfileId: instructorProfile.id,
          locale: translation.locale,
          displayName: translation.displayName,
          slug: translation.slug,
          headline: translation.headline,
          bio: translation.bio,
          seoTitle: translation.seoTitle,
          seoDescription: translation.seoDescription
        }
      });
    }

    instructorProfileIdByEmail.set(profile.userEmail, instructorProfile.id);
  }

  return instructorProfileIdByEmail;
}

async function seedCoursesTable(
  userIdByEmail: Map<string, string>,
  categoryIdBySlug: Map<string, string>,
  instructorProfileIdByEmail: Map<string, string>
) {
  for (const seedCourse of seedCourses) {
    const categoryId = getCategoryIdBySlug(categoryIdBySlug, seedCourse.categorySlug);
    const instructorProfileId = getInstructorProfileIdByEmail(instructorProfileIdByEmail, seedCourse.instructorEmail);

    await prisma.course.upsert({
      where: {
        id: seedCourse.id
      },
      update: {
        instructorProfileId,
        categoryId,
        status: seedCourse.status,
        publishedAt: toOptionalDateDaysAgo(seedCourse.publishedDaysAgo),
        currentDraftRevisionId: null,
        currentApprovedRevisionId: null,
        currentPublishedRevisionId: null
      },
      create: {
        id: seedCourse.id,
        instructorProfileId,
        categoryId,
        status: seedCourse.status,
        publishedAt: toOptionalDateDaysAgo(seedCourse.publishedDaysAgo)
      }
    });

    for (const seedRevision of seedCourse.revisions) {
      const submittedByUserId = seedRevision.submittedByEmail
        ? getRequiredIdByEmail(userIdByEmail, seedRevision.submittedByEmail)
        : null;
      const reviewedByUserId = seedRevision.reviewedByEmail
        ? getRequiredIdByEmail(userIdByEmail, seedRevision.reviewedByEmail)
        : null;

      await prisma.courseRevision.upsert({
        where: {
          id: seedRevision.id
        },
        update: {
          courseId: seedCourse.id,
          revisionNumber: seedRevision.revisionNumber,
          status: seedRevision.status,
          submittedByUserId,
          reviewedByUserId,
          changeSummary: seedRevision.changeSummary,
          level: seedRevision.level,
          languageScope: seedRevision.languageScope,
          priceMinor: seedRevision.priceMinor,
          currencyCode: seedRevision.currencyCode,
          defaultLocale: seedRevision.defaultLocale,
          submittedAt: toOptionalDateDaysAgo(seedRevision.submittedDaysAgo),
          reviewedAt: toOptionalDateDaysAgo(seedRevision.reviewedDaysAgo),
          approvedAt: toOptionalDateDaysAgo(seedRevision.approvedDaysAgo),
          publishedAt: toOptionalDateDaysAgo(seedRevision.publishedDaysAgo)
        },
        create: {
          id: seedRevision.id,
          courseId: seedCourse.id,
          revisionNumber: seedRevision.revisionNumber,
          status: seedRevision.status,
          submittedByUserId,
          reviewedByUserId,
          changeSummary: seedRevision.changeSummary,
          level: seedRevision.level,
          languageScope: seedRevision.languageScope,
          priceMinor: seedRevision.priceMinor,
          currencyCode: seedRevision.currencyCode,
          defaultLocale: seedRevision.defaultLocale,
          submittedAt: toOptionalDateDaysAgo(seedRevision.submittedDaysAgo),
          reviewedAt: toOptionalDateDaysAgo(seedRevision.reviewedDaysAgo),
          approvedAt: toOptionalDateDaysAgo(seedRevision.approvedDaysAgo),
          publishedAt: toOptionalDateDaysAgo(seedRevision.publishedDaysAgo)
        }
      });

      for (const translation of seedRevision.translations) {
        await prisma.courseRevisionTranslation.upsert({
          where: {
            courseRevisionId_locale: {
              courseRevisionId: seedRevision.id,
              locale: translation.locale
            }
          },
          update: {
            title: translation.title,
            slug: translation.slug,
            shortDescription: translation.shortDescription,
            longDescription: translation.longDescription,
            seoTitle: translation.seoTitle,
            seoDescription: translation.seoDescription,
            requirements: translation.requirements ?? null,
            whatYouWillLearn: translation.whatYouWillLearn ?? null
          },
          create: {
            courseRevisionId: seedRevision.id,
            locale: translation.locale,
            title: translation.title,
            slug: translation.slug,
            shortDescription: translation.shortDescription,
            longDescription: translation.longDescription,
            seoTitle: translation.seoTitle,
            seoDescription: translation.seoDescription,
            requirements: translation.requirements ?? null,
            whatYouWillLearn: translation.whatYouWillLearn ?? null
          }
        });
      }

      for (const lesson of seedRevision.lessons) {
        await prisma.lessonRevision.upsert({
          where: {
            id: lesson.id
          },
          update: {
            courseRevisionId: seedRevision.id,
            sortOrder: lesson.sortOrder,
            lessonType: lesson.lessonType,
            status: lesson.status
          },
          create: {
            id: lesson.id,
            courseRevisionId: seedRevision.id,
            sortOrder: lesson.sortOrder,
            lessonType: lesson.lessonType,
            status: lesson.status
          }
        });

        for (const lessonTranslation of lesson.translations) {
          await prisma.lessonRevisionTranslation.upsert({
            where: {
              lessonRevisionId_locale: {
                lessonRevisionId: lesson.id,
                locale: lessonTranslation.locale
              }
            },
            update: {
              title: lessonTranslation.title,
              contentBody: lessonTranslation.contentBody,
              videoUrl: lessonTranslation.videoUrl ?? null,
              resourceUrl: lessonTranslation.resourceUrl ?? null
            },
            create: {
              lessonRevisionId: lesson.id,
              locale: lessonTranslation.locale,
              title: lessonTranslation.title,
              contentBody: lessonTranslation.contentBody,
              videoUrl: lessonTranslation.videoUrl ?? null,
              resourceUrl: lessonTranslation.resourceUrl ?? null
            }
          });
        }
      }

      for (const statusHistory of seedRevision.statusHistory) {
        const changedByUserId = statusHistory.changedByEmail
          ? getRequiredIdByEmail(userIdByEmail, statusHistory.changedByEmail)
          : null;

        await prisma.courseRevisionStatusHistory.upsert({
          where: {
            id: statusHistory.id
          },
          update: {
            courseId: seedCourse.id,
            courseRevisionId: seedRevision.id,
            fromStatus: statusHistory.fromStatus,
            toStatus: statusHistory.toStatus,
            changedByUserId,
            changeReason: statusHistory.changeReason
          },
          create: {
            id: statusHistory.id,
            courseId: seedCourse.id,
            courseRevisionId: seedRevision.id,
            fromStatus: statusHistory.fromStatus,
            toStatus: statusHistory.toStatus,
            changedByUserId,
            changeReason: statusHistory.changeReason,
            createdAt: toDateDaysAgo(statusHistory.createdDaysAgo)
          }
        });
      }
    }

    await prisma.course.update({
      where: {
        id: seedCourse.id
      },
      data: {
        status: seedCourse.status,
        categoryId,
        instructorProfileId,
        publishedAt: toOptionalDateDaysAgo(seedCourse.publishedDaysAgo),
        currentDraftRevisionId: seedCourse.currentDraftRevisionId ?? null,
        currentApprovedRevisionId: seedCourse.currentApprovedRevisionId ?? null,
        currentPublishedRevisionId: seedCourse.currentPublishedRevisionId ?? null
      }
    });

    for (const statusHistory of seedCourse.statusHistory) {
      const changedByUserId = statusHistory.changedByEmail
        ? getRequiredIdByEmail(userIdByEmail, statusHistory.changedByEmail)
        : null;

      await prisma.courseStatusHistory.upsert({
        where: {
          id: statusHistory.id
        },
        update: {
          courseId: seedCourse.id,
          fromStatus: statusHistory.fromStatus,
          toStatus: statusHistory.toStatus,
          changedByUserId,
          changeReason: statusHistory.changeReason
        },
        create: {
          id: statusHistory.id,
          courseId: seedCourse.id,
          fromStatus: statusHistory.fromStatus,
          toStatus: statusHistory.toStatus,
          changedByUserId,
          changeReason: statusHistory.changeReason,
          createdAt: toDateDaysAgo(statusHistory.createdDaysAgo)
        }
      });
    }

    if (seedCourse.publication) {
      const publishedByUserId = seedCourse.publication.publishedByEmail
        ? getRequiredIdByEmail(userIdByEmail, seedCourse.publication.publishedByEmail)
        : null;

      await prisma.coursePublication.upsert({
        where: {
          courseRevisionId: seedCourse.publication.revisionId
        },
        update: {
          courseId: seedCourse.id,
          courseRevisionId: seedCourse.publication.revisionId,
          publishedByUserId,
          publicationReason: seedCourse.publication.publicationReason,
          publishedAt: toDateDaysAgo(seedCourse.publication.publishedDaysAgo)
        },
        create: {
          id: seedCourse.publication.id,
          courseId: seedCourse.id,
          courseRevisionId: seedCourse.publication.revisionId,
          publishedByUserId,
          publicationReason: seedCourse.publication.publicationReason,
          publishedAt: toDateDaysAgo(seedCourse.publication.publishedDaysAgo)
        }
      });
    }
  }

  for (const decision of seedCourseReviewDecisions) {
    const reviewerUserId = getRequiredIdByEmail(userIdByEmail, decision.reviewerEmail);

    await prisma.courseReviewDecision.upsert({
      where: {
        id: decision.id
      },
      update: {
        courseRevisionId: decision.revisionId,
        reviewerUserId,
        decision: decision.decision,
        notes: decision.notes
      },
      create: {
        id: decision.id,
        courseRevisionId: decision.revisionId,
        reviewerUserId,
        decision: decision.decision,
        notes: decision.notes,
        createdAt: toDateDaysAgo(decision.createdDaysAgo)
      }
    });
  }
}

async function seedOrdersPaymentsAndEnrollments(userIdByEmail: Map<string, string>) {
  for (const seedOrder of seedOrders) {
    const userId = getRequiredIdByEmail(userIdByEmail, seedOrder.userEmail);

    const order = await prisma.order.upsert({
      where: {
        orderNumber: seedOrder.orderNumber
      },
      update: {
        userId,
        status: seedOrder.status,
        subtotalMinor: seedOrder.subtotalMinor,
        discountMinor: seedOrder.discountMinor,
        totalMinor: seedOrder.totalMinor,
        currencyCode: seedOrder.currencyCode,
        paidAt: toOptionalDateDaysAgo(seedOrder.paidDaysAgo)
      },
      create: {
        id: seedOrder.id,
        orderNumber: seedOrder.orderNumber,
        userId,
        status: seedOrder.status,
        subtotalMinor: seedOrder.subtotalMinor,
        discountMinor: seedOrder.discountMinor,
        totalMinor: seedOrder.totalMinor,
        currencyCode: seedOrder.currencyCode,
        createdAt: toDateDaysAgo(seedOrder.createdDaysAgo),
        paidAt: toOptionalDateDaysAgo(seedOrder.paidDaysAgo)
      }
    });

    for (const item of seedOrder.items) {
      await prisma.orderItem.upsert({
        where: {
          id: item.id
        },
        update: {
          orderId: order.id,
          courseId: item.courseId,
          courseRevisionId: item.courseRevisionId,
          quantity: item.quantity,
          unitPriceMinor: item.unitPriceMinor,
          platformCommissionMinor: item.platformCommissionMinor,
          instructorShareMinor: item.instructorShareMinor
        },
        create: {
          id: item.id,
          orderId: order.id,
          courseId: item.courseId,
          courseRevisionId: item.courseRevisionId,
          quantity: item.quantity,
          unitPriceMinor: item.unitPriceMinor,
          platformCommissionMinor: item.platformCommissionMinor,
          instructorShareMinor: item.instructorShareMinor
        }
      });
    }
  }

  for (const payment of seedPayments) {
    await prisma.payment.upsert({
      where: {
        providerCode_providerReference: {
          providerCode: payment.providerCode,
          providerReference: payment.providerReference
        }
      },
      update: {
        orderId: payment.orderId,
        status: payment.status,
        amountMinor: payment.amountMinor,
        currencyCode: payment.currencyCode,
        verifiedAt: toOptionalDateDaysAgo(payment.verifiedDaysAgo),
        rawPayloadJson: getPaymentReferencePayload(payment.providerReference, payment.status)
      },
      create: {
        id: payment.id,
        orderId: payment.orderId,
        providerCode: payment.providerCode,
        providerReference: payment.providerReference,
        status: payment.status,
        amountMinor: payment.amountMinor,
        currencyCode: payment.currencyCode,
        verifiedAt: toOptionalDateDaysAgo(payment.verifiedDaysAgo),
        createdAt: toDateDaysAgo(payment.createdDaysAgo),
        rawPayloadJson: getPaymentReferencePayload(payment.providerReference, payment.status)
      }
    });
  }

  for (const enrollment of seedEnrollments) {
    const userId = getRequiredIdByEmail(userIdByEmail, enrollment.userEmail);

    await prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId,
          courseId: enrollment.courseId
        }
      },
      update: {
        courseRevisionId: enrollment.courseRevisionId,
        orderId: enrollment.orderId,
        status: enrollment.status,
        enrolledAt: toDateDaysAgo(enrollment.enrolledDaysAgo)
      },
      create: {
        id: enrollment.id,
        userId,
        courseId: enrollment.courseId,
        courseRevisionId: enrollment.courseRevisionId,
        orderId: enrollment.orderId,
        status: enrollment.status,
        enrolledAt: toDateDaysAgo(enrollment.enrolledDaysAgo)
      }
    });
  }

  for (const progress of seedLessonProgress) {
    await prisma.lessonProgress.upsert({
      where: {
        enrollmentId_lessonRevisionId: {
          enrollmentId: progress.enrollmentId,
          lessonRevisionId: progress.lessonRevisionId
        }
      },
      update: {
        progressPercent: progress.progressPercent,
        completedAt: toOptionalDateDaysAgo(progress.completedDaysAgo),
        lastAccessedAt: toOptionalDateDaysAgo(progress.lastAccessedDaysAgo)
      },
      create: {
        id: progress.id,
        enrollmentId: progress.enrollmentId,
        lessonRevisionId: progress.lessonRevisionId,
        progressPercent: progress.progressPercent,
        completedAt: toOptionalDateDaysAgo(progress.completedDaysAgo),
        lastAccessedAt: toOptionalDateDaysAgo(progress.lastAccessedDaysAgo)
      }
    });
  }

  for (const refund of seedRefunds) {
    const requestedByUserId = getRequiredIdByEmail(userIdByEmail, refund.requestedByEmail);

    await prisma.refund.upsert({
      where: {
        id: refund.id
      },
      update: {
        orderId: refund.orderId,
        paymentId: refund.paymentId,
        requestedByUserId,
        status: refund.status,
        amountMinor: refund.amountMinor,
        reason: refund.reason
      },
      create: {
        id: refund.id,
        orderId: refund.orderId,
        paymentId: refund.paymentId,
        requestedByUserId,
        status: refund.status,
        amountMinor: refund.amountMinor,
        reason: refund.reason,
        createdAt: toDateDaysAgo(refund.createdDaysAgo)
      }
    });
  }

  for (const webhookEvent of seedPaymentWebhookEvents) {
    await prisma.paymentWebhookEvent.upsert({
      where: {
        providerCode_providerReference_eventType: {
          providerCode: webhookEvent.providerCode,
          providerReference: webhookEvent.providerReference,
          eventType: webhookEvent.eventType
        }
      },
      update: {
        status: webhookEvent.status,
        orderId: webhookEvent.orderId,
        paymentId: webhookEvent.paymentId,
        receivedAt: toDateDaysAgo(webhookEvent.receivedDaysAgo),
        processedAt: toOptionalDateDaysAgo(webhookEvent.processedDaysAgo),
        payloadJson: getPaymentReferencePayload(webhookEvent.providerReference, webhookEvent.status)
      },
      create: {
        id: webhookEvent.id,
        providerCode: webhookEvent.providerCode,
        providerReference: webhookEvent.providerReference,
        eventType: webhookEvent.eventType,
        status: webhookEvent.status,
        orderId: webhookEvent.orderId,
        paymentId: webhookEvent.paymentId,
        receivedAt: toDateDaysAgo(webhookEvent.receivedDaysAgo),
        processedAt: toOptionalDateDaysAgo(webhookEvent.processedDaysAgo),
        payloadJson: getPaymentReferencePayload(webhookEvent.providerReference, webhookEvent.status)
      }
    });
  }

  for (const reconciliation of seedPaymentReconciliations) {
    const reconciledByUserId = reconciliation.reconciledByEmail
      ? getRequiredIdByEmail(userIdByEmail, reconciliation.reconciledByEmail)
      : null;

    await prisma.paymentReconciliationRecord.upsert({
      where: {
        paymentId: reconciliation.paymentId
      },
      update: {
        orderId: reconciliation.orderId,
        providerCode: reconciliation.providerCode,
        providerReference: reconciliation.providerReference,
        reconciliationStatus: reconciliation.reconciliationStatus,
        reconciledByUserId,
        reconciledAt: toOptionalDateDaysAgo(reconciliation.reconciledDaysAgo),
        notes: reconciliation.notes
      },
      create: {
        id: reconciliation.id,
        paymentId: reconciliation.paymentId,
        orderId: reconciliation.orderId,
        providerCode: reconciliation.providerCode,
        providerReference: reconciliation.providerReference,
        reconciliationStatus: reconciliation.reconciliationStatus,
        reconciledByUserId,
        reconciledAt: toOptionalDateDaysAgo(reconciliation.reconciledDaysAgo),
        notes: reconciliation.notes
      }
    });
  }
}

async function seedPayoutTables(userIdByEmail: Map<string, string>) {
  for (const payoutBatch of seedPayoutBatches) {
    const initiatedByUserId = getRequiredIdByEmail(userIdByEmail, payoutBatch.initiatedByEmail);

    await prisma.payoutBatch.upsert({
      where: {
        batchNumber: payoutBatch.batchNumber
      },
      update: {
        status: payoutBatch.status,
        initiatedByUserId,
        startedAt: toOptionalDateDaysAgo(payoutBatch.startedDaysAgo),
        completedAt: toOptionalDateDaysAgo(payoutBatch.completedDaysAgo),
        currencyCode: payoutBatch.currencyCode,
        totalAmountMinor: payoutBatch.totalAmountMinor
      },
      create: {
        id: payoutBatch.id,
        batchNumber: payoutBatch.batchNumber,
        status: payoutBatch.status,
        initiatedByUserId,
        startedAt: toOptionalDateDaysAgo(payoutBatch.startedDaysAgo),
        completedAt: toOptionalDateDaysAgo(payoutBatch.completedDaysAgo),
        currencyCode: payoutBatch.currencyCode,
        totalAmountMinor: payoutBatch.totalAmountMinor,
        createdAt: toDateDaysAgo(payoutBatch.createdDaysAgo)
      }
    });
  }

  for (const settlement of seedPayoutSettlements) {
    const initiatedByUserId = getRequiredIdByEmail(userIdByEmail, settlement.initiatedByEmail);

    await prisma.payoutSettlement.upsert({
      where: {
        id: settlement.id
      },
      update: {
        payoutBatchId: settlement.payoutBatchId,
        instructorProfileId: settlement.instructorProfileId,
        settlementMode: settlement.settlementMode,
        status: settlement.status,
        providerCode: settlement.providerCode,
        providerReference: settlement.providerReference,
        initiatedByUserId,
        settledAt: toOptionalDateDaysAgo(settlement.settledDaysAgo),
        amountMinor: settlement.amountMinor,
        currencyCode: settlement.currencyCode,
        notes: settlement.notes ?? null
      },
      create: {
        id: settlement.id,
        payoutBatchId: settlement.payoutBatchId,
        instructorProfileId: settlement.instructorProfileId,
        settlementMode: settlement.settlementMode,
        status: settlement.status,
        providerCode: settlement.providerCode,
        providerReference: settlement.providerReference,
        initiatedByUserId,
        settledAt: toOptionalDateDaysAgo(settlement.settledDaysAgo),
        amountMinor: settlement.amountMinor,
        currencyCode: settlement.currencyCode,
        notes: settlement.notes ?? null,
        createdAt: toDateDaysAgo(settlement.createdDaysAgo)
      }
    });
  }

  for (const payoutItem of seedPayoutItems) {
    await prisma.payoutItem.upsert({
      where: {
        id: payoutItem.id
      },
      update: {
        payoutBatchId: payoutItem.payoutBatchId,
        payoutSettlementId: payoutItem.payoutSettlementId,
        instructorProfileId: payoutItem.instructorProfileId,
        amountMinor: payoutItem.amountMinor,
        status: payoutItem.status,
        paidAt: toOptionalDateDaysAgo(payoutItem.paidDaysAgo),
        failureReason: payoutItem.failureReason ?? null
      },
      create: {
        id: payoutItem.id,
        payoutBatchId: payoutItem.payoutBatchId,
        payoutSettlementId: payoutItem.payoutSettlementId,
        instructorProfileId: payoutItem.instructorProfileId,
        amountMinor: payoutItem.amountMinor,
        status: payoutItem.status,
        paidAt: toOptionalDateDaysAgo(payoutItem.paidDaysAgo),
        failureReason: payoutItem.failureReason ?? null
      }
    });
  }

  for (const proof of seedPayoutProofs) {
    await prisma.payoutTransferProof.upsert({
      where: {
        id: proof.id
      },
      update: {
        payoutSettlementId: proof.payoutSettlementId,
        proofType: proof.proofType,
        proofReference: proof.proofReference ?? null,
        proofUrl: proof.proofUrl ?? null
      },
      create: {
        id: proof.id,
        payoutSettlementId: proof.payoutSettlementId,
        proofType: proof.proofType,
        proofReference: proof.proofReference ?? null,
        proofUrl: proof.proofUrl ?? null
      }
    });
  }
}

async function seedLedgerTables(userIdByEmail: Map<string, string>) {
  for (const transaction of seedLedgerTransactions) {
    const createdByUserId = transaction.createdByEmail
      ? getRequiredIdByEmail(userIdByEmail, transaction.createdByEmail)
      : null;

    await prisma.ledgerTransaction.upsert({
      where: {
        id: transaction.id
      },
      update: {
        transactionType: transaction.transactionType,
        sourceType: transaction.sourceType,
        sourceId: transaction.sourceId,
        instructorProfileId: transaction.instructorProfileId ?? null,
        orderId: transaction.orderId ?? null,
        paymentId: transaction.paymentId ?? null,
        refundId: transaction.refundId ?? null,
        payoutBatchId: transaction.payoutBatchId ?? null,
        payoutSettlementId: transaction.payoutSettlementId ?? null,
        currencyCode: transaction.currencyCode,
        memo: transaction.memo,
        createdByUserId
      },
      create: {
        id: transaction.id,
        transactionType: transaction.transactionType,
        sourceType: transaction.sourceType,
        sourceId: transaction.sourceId,
        instructorProfileId: transaction.instructorProfileId ?? null,
        orderId: transaction.orderId ?? null,
        paymentId: transaction.paymentId ?? null,
        refundId: transaction.refundId ?? null,
        payoutBatchId: transaction.payoutBatchId ?? null,
        payoutSettlementId: transaction.payoutSettlementId ?? null,
        currencyCode: transaction.currencyCode,
        memo: transaction.memo,
        createdByUserId,
        createdAt: toDateDaysAgo(transaction.createdDaysAgo)
      }
    });

    await prisma.ledgerLine.deleteMany({
      where: {
        ledgerTransactionId: transaction.id
      }
    });

    await prisma.ledgerLine.createMany({
      data: transaction.lines.map((line, index) => ({
        id: `${transaction.id}-line-${index + 1}`,
        ledgerTransactionId: transaction.id,
        entryType: line.entryType,
        accountType: line.accountType,
        accountId: line.accountId ?? null,
        direction: line.direction,
        amountMinor: line.amountMinor
      }))
    });
  }
}

async function seedBalanceSnapshotsTable() {
  for (const snapshot of seedBalanceSnapshots) {
    await prisma.balanceSnapshot.upsert({
      where: {
        id: snapshot.id
      },
      update: {
        instructorProfileId: snapshot.instructorProfileId,
        availableMinor: snapshot.availableMinor,
        heldMinor: snapshot.heldMinor,
        reservedMinor: snapshot.reservedMinor,
        negativeMinor: snapshot.negativeMinor,
        capturedAt: toDateDaysAgo(snapshot.capturedDaysAgo)
      },
      create: {
        id: snapshot.id,
        instructorProfileId: snapshot.instructorProfileId,
        availableMinor: snapshot.availableMinor,
        heldMinor: snapshot.heldMinor,
        reservedMinor: snapshot.reservedMinor,
        negativeMinor: snapshot.negativeMinor,
        capturedAt: toDateDaysAgo(snapshot.capturedDaysAgo)
      }
    });
  }
}

function logSeedCredentials() {
  console.log('\nSeeded local user credentials:');
  console.table(
    seedCredentials.users.map((entry) => ({
      email: entry.email,
      roles: entry.roles.join(', '),
      locale: entry.locale,
      password: seedCredentials.password
    }))
  );
}

async function main() {
  const roleIdByName = await seedRolesTable();
  const userIdByEmail = await seedUsersTable(roleIdByName);
  const categoryIdBySlug = await seedCategoriesTable();

  await seedInstructorApplicationsTable(userIdByEmail);
  const instructorProfileIdByEmail = await seedInstructorProfilesTable(userIdByEmail);

  await seedCoursesTable(userIdByEmail, categoryIdBySlug, instructorProfileIdByEmail);
  await seedOrdersPaymentsAndEnrollments(userIdByEmail);
  await seedPayoutTables(userIdByEmail);
  await seedLedgerTables(userIdByEmail);
  await seedBalanceSnapshotsTable();

  logSeedCredentials();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
