import 'server-only';

import { Prisma, type PrismaClient } from '@prisma/client';

import type { SessionUser } from '@/features/auth/types';
import { canManageOwnedResource } from '@/features/auth/permissions';
import { recordCourseLifecycleTransition, recordCourseReviewDecision, recordCourseRevisionTransition, recordWorkflowAuditEvent, type AuditClient } from '@/features/audit/service';
import { courseDraftInputSchema, courseDraftMutationSchema, type CourseDraftInput, type CourseDraftMutationInput, validateCourseRevisionSubmissionCandidate } from '@/features/revisioning/validators';
import {
  canApproveCourseRevisionAsActor,
  canArchiveCourseAsActor,
  canCreateInstructorCourseDraft,
  canPublishCourseRevisionAsActor,
  canRejectCourseRevisionAsActor,
  canRequestCourseRevisionChangesAsActor,
  canResumeCourseRevisionAsDraft,
  canStartCourseReview,
  canSubmitCourseRevision,
  canSuspendCourseAsActor,
  canTransitionCourseLifecycle,
  transitionCourseLifecycleStatus,
  transitionCourseRevisionStatus
} from '@/features/revisioning/workflow';
import { prisma } from '@/lib/server/prisma';

type WorkflowTransaction = Prisma.TransactionClient;

const workflowCourseRevisionInclude = Prisma.validator<Prisma.CourseRevisionDefaultArgs>()({
  include: {
    course: {
      include: {
        instructorProfile: {
          select: {
            id: true,
            userId: true,
            status: true
          }
        },
        category: {
          select: {
            id: true,
            status: true
          }
        }
      }
    },
    translations: true,
    assets: true,
    lessons: {
      orderBy: {
        sortOrder: 'asc'
      },
      include: {
        translations: true
      }
    },
    publication: true
  }
});

const workflowCourseInclude = Prisma.validator<Prisma.CourseDefaultArgs>()({
  include: {
    instructorProfile: {
      select: {
        id: true,
        userId: true,
        status: true
      }
    }
  }
});

type WorkflowCourseRevision = Prisma.CourseRevisionGetPayload<typeof workflowCourseRevisionInclude>;
type WorkflowCourse = Prisma.CourseGetPayload<typeof workflowCourseInclude>;

export interface CreateCourseDraftInput extends CourseDraftMutationInput {}

export interface UpdateCourseDraftInput extends CourseDraftInput {}

export interface CreateCourseDraftResult {
  courseId: string;
  courseRevisionId: string;
  status: string;
}

export interface RevisionTransitionResult {
  courseId: string;
  courseRevisionId: string;
  status: string;
}

export interface CourseLifecycleTransitionResult {
  courseId: string;
  status: string;
}

interface DraftLessonData {
  title: string;
  contentBody: string;
  lessonType: CourseDraftInput['lessonType'];
}

function assertInstructorRole(actor: SessionUser): void {
  if (!actor.roles.includes('INSTRUCTOR')) {
    throw new Error('Instructor approval is required before managing drafts.');
  }
}

function assertAdminRole(actor: SessionUser): void {
  if (!actor.roles.includes('ADMIN') && !actor.roles.includes('SUPER_ADMIN')) {
    throw new Error('Admin access is required for this workflow action.');
  }
}

function assertReviewerRole(actor: SessionUser): void {
  if (!canStartCourseReview(actor.roles)) {
    throw new Error('Reviewer access is required for this workflow action.');
  }
}

async function loadVerifiedInstructorProfile(userId: string) {
  const profile = await prisma.instructorProfile.findUnique({
    where: {
      userId
    },
    select: {
      id: true,
      status: true
    }
  });

  if (!profile || profile.status !== 'VERIFIED') {
    throw new Error('Instructor approval is required before managing drafts.');
  }

  return profile;
}

async function loadCourseForWorkflow(courseId: string): Promise<WorkflowCourse> {
  const course = await prisma.course.findUnique({
    where: {
      id: courseId
    },
    ...workflowCourseInclude
  });

  if (!course) {
    throw new Error('Course was not found.');
  }

  return course;
}

async function loadRevisionForWorkflow(revisionId: string): Promise<WorkflowCourseRevision> {
  const revision = await prisma.courseRevision.findUnique({
    where: {
      id: revisionId
    },
    ...workflowCourseRevisionInclude
  });

  if (!revision) {
    throw new Error('Course revision was not found.');
  }

  return revision;
}

function assertOwnerOrInstructor(actor: SessionUser, course: WorkflowCourse): void {
  if (!course.instructorProfile || !canManageOwnedResource(actor.roles, course.instructorProfile.userId, actor.id)) {
    throw new Error('You do not have permission to manage this resource.');
  }
}

function assertEditableDraftPointer(course: WorkflowCourse, revision: WorkflowCourseRevision): void {
  if (revision.status === 'DRAFT') {
    if (course.currentDraftRevisionId !== revision.id) {
      throw new Error('This revision is not the active draft for the course.');
    }

    return;
  }

  if (!canResumeCourseRevisionAsDraft(revision.status)) {
    throw new Error('This revision cannot be edited from its current status.');
  }

  if (course.currentDraftRevisionId && course.currentDraftRevisionId !== revision.id) {
    throw new Error('Another draft revision is already active for this course.');
  }
}

function assertCourseIsActive(course: WorkflowCourse): void {
  if (course.status !== 'ACTIVE') {
    throw new Error('The course must be active to use this workflow action.');
  }
}

function assertCourseDraftCategoryChangeAllowed(course: WorkflowCourse, categoryId: string): void {
  if (course.currentPublishedRevisionId && categoryId !== course.categoryId) {
    throw new Error('Published courses cannot change category through a draft edit.');
  }
}

async function ensureLocalizedSlugIsAvailable(locale: string, slug: string, courseRevisionId?: string): Promise<void> {
  const existingTranslation = await prisma.courseRevisionTranslation.findFirst({
    where: {
      locale,
      slug,
      ...(courseRevisionId
        ? {
            courseRevisionId: {
              not: courseRevisionId
            }
          }
        : {})
    },
    select: {
      id: true
    }
  });

  if (existingTranslation) {
    throw new Error('That localized slug is already in use.');
  }
}

async function loadCategoryOrThrow(categoryId: string) {
  const category = await prisma.category.findUnique({
    where: {
      id: categoryId
    },
    select: {
      id: true,
      status: true
    }
  });

  if (!category) {
    throw new Error('The selected category does not exist.');
  }

  if (category.status !== 'ACTIVE') {
    throw new Error('The selected category is not active.');
  }

  return category;
}

function buildSubmissionCandidate(revision: WorkflowCourseRevision) {
  return {
    status: revision.status,
    defaultLocale: revision.defaultLocale,
    currencyCode: revision.currencyCode,
    priceMinor: revision.priceMinor,
    course: {
      status: revision.course.status,
      category: {
        status: revision.course.category.status
      },
      instructorProfile: {
        status: revision.course.instructorProfile.status
      }
    },
    translations: revision.translations.map((translation) => ({
      locale: translation.locale,
      title: translation.title,
      slug: translation.slug,
      shortDescription: translation.shortDescription,
      longDescription: translation.longDescription
    })),
    lessons: revision.lessons.map((lesson) => ({
      sortOrder: lesson.sortOrder,
      translations: lesson.translations.map((translation) => ({
        locale: translation.locale,
        title: translation.title,
        contentBody: translation.contentBody
      }))
    }))
  };
}

function buildRevisionTranslationCreates(input: CourseDraftInput, sourceRevision: WorkflowCourseRevision | null) {
  if (!sourceRevision) {
    return [
      {
        locale: input.locale,
        title: input.title,
        slug: input.slug,
        shortDescription: input.shortDescription,
        longDescription: input.longDescription,
        seoTitle: input.title,
        seoDescription: input.shortDescription,
        requirements: input.requirements ?? null,
        whatYouWillLearn: input.whatYouWillLearn ?? null
      }
    ];
  }

  const translations = sourceRevision.translations.map((translation) => {
    if (translation.locale === input.locale) {
      return {
        locale: translation.locale,
        title: input.title,
        slug: input.slug,
        shortDescription: input.shortDescription,
        longDescription: input.longDescription,
        seoTitle: input.title,
        seoDescription: input.shortDescription,
        requirements: input.requirements ?? translation.requirements ?? null,
        whatYouWillLearn: input.whatYouWillLearn ?? translation.whatYouWillLearn ?? null
      };
    }

    return {
      locale: translation.locale,
      title: translation.title,
      slug: translation.slug,
      shortDescription: translation.shortDescription,
      longDescription: translation.longDescription,
      seoTitle: translation.seoTitle,
      seoDescription: translation.seoDescription,
      requirements: translation.requirements,
      whatYouWillLearn: translation.whatYouWillLearn
    };
  });

  if (!translations.some((translation) => translation.locale === input.locale)) {
    translations.push({
      locale: input.locale,
      title: input.title,
      slug: input.slug,
      shortDescription: input.shortDescription,
      longDescription: input.longDescription,
      seoTitle: input.title,
      seoDescription: input.shortDescription,
      requirements: input.requirements ?? null,
      whatYouWillLearn: input.whatYouWillLearn ?? null
    });
  }

  return translations;
}

async function cloneSourceRevisionContent(transaction: WorkflowTransaction, targetRevisionId: string, sourceRevision: WorkflowCourseRevision): Promise<void> {
  for (const sourceAsset of sourceRevision.assets) {
    await transaction.courseRevisionAsset.create({
      data: {
        courseRevisionId: targetRevisionId,
        assetType: sourceAsset.assetType,
        storageKey: sourceAsset.storageKey,
        mimeType: sourceAsset.mimeType,
        sizeBytes: sourceAsset.sizeBytes,
        sortOrder: sourceAsset.sortOrder
      }
    });
  }

  for (const sourceLesson of sourceRevision.lessons) {
    const clonedLesson = await transaction.lessonRevision.create({
      data: {
        courseRevisionId: targetRevisionId,
        sortOrder: sourceLesson.sortOrder,
        lessonType: sourceLesson.lessonType,
        status: 'DRAFT'
      }
    });

    for (const sourceLessonTranslation of sourceLesson.translations) {
      await transaction.lessonRevisionTranslation.create({
        data: {
          lessonRevisionId: clonedLesson.id,
          locale: sourceLessonTranslation.locale,
          title: sourceLessonTranslation.title,
          contentBody: sourceLessonTranslation.contentBody,
          videoUrl: sourceLessonTranslation.videoUrl,
          resourceUrl: sourceLessonTranslation.resourceUrl
        }
      });
    }
  }
}

async function createFreshInitialLesson(transaction: WorkflowTransaction, courseRevisionId: string, input: DraftLessonData, locale: string): Promise<void> {
  await transaction.lessonRevision.create({
    data: {
      courseRevisionId,
      sortOrder: 1,
      lessonType: input.lessonType,
      status: 'DRAFT',
      translations: {
        create: [
          {
            locale,
            title: input.title,
            contentBody: input.contentBody
          }
        ]
      }
    }
  });
}

async function upsertPrimaryLessonDraft(transaction: WorkflowTransaction, revisionId: string, locale: string, input: DraftLessonData): Promise<void> {
  const existingLesson = await transaction.lessonRevision.findFirst({
    where: {
      courseRevisionId: revisionId,
      sortOrder: 1
    },
    select: {
      id: true
    }
  });

  if (!existingLesson) {
    await createFreshInitialLesson(transaction, revisionId, input, locale);
    return;
  }

  await transaction.lessonRevision.update({
    where: {
      id: existingLesson.id
    },
    data: {
      lessonType: input.lessonType,
      status: 'DRAFT'
    }
  });

  await transaction.lessonRevisionTranslation.upsert({
    where: {
      lessonRevisionId_locale: {
        lessonRevisionId: existingLesson.id,
        locale
      }
    },
    create: {
      lessonRevisionId: existingLesson.id,
      locale,
      title: input.title,
      contentBody: input.contentBody
    },
    update: {
      title: input.title,
      contentBody: input.contentBody
    }
  });
}

export async function createCourseDraft(actor: SessionUser, input: CreateCourseDraftInput): Promise<CreateCourseDraftResult> {
  assertInstructorRole(actor);

  const parsedInput = courseDraftMutationSchema.parse(input);
  const instructorProfile = await loadVerifiedInstructorProfile(actor.id);
  const category = await loadCategoryOrThrow(parsedInput.categoryId);

  const courseId = parsedInput.courseId?.trim() || null;
  const sourceRevisionId = parsedInput.sourceRevisionId?.trim() || null;

  if (!courseId) {
    await ensureLocalizedSlugIsAvailable(parsedInput.locale, parsedInput.slug);

    return prisma.$transaction(async (transaction) => {
      const course = await transaction.course.create({
        data: {
          instructorProfileId: instructorProfile.id,
          categoryId: category.id,
          status: 'ACTIVE'
        }
      });

      const revision = await transaction.courseRevision.create({
        data: {
          courseId: course.id,
          revisionNumber: 1,
          status: 'DRAFT',
          level: parsedInput.level,
          languageScope: parsedInput.languageScope,
          priceMinor: parsedInput.priceMinor,
          currencyCode: 'IQD',
          defaultLocale: parsedInput.locale,
          changeSummary: 'Initial draft created',
          translations: {
            create: buildRevisionTranslationCreates(parsedInput, null)
          }
        }
      });

      await createFreshInitialLesson(
        transaction,
        revision.id,
        {
          title: parsedInput.lessonTitle,
          contentBody: parsedInput.lessonContentBody,
          lessonType: parsedInput.lessonType
        },
        parsedInput.locale
      );

      await transaction.course.update({
        where: {
          id: course.id
        },
        data: {
          currentDraftRevisionId: revision.id
        }
      });

      await recordCourseRevisionTransition(transaction, {
        actorUserId: actor.id,
        actionType: 'COURSE_DRAFT_CREATED',
        courseId: course.id,
        courseRevisionId: revision.id,
        fromStatus: 'NONE',
        toStatus: 'DRAFT',
        reason: 'Initial draft created',
        metadataJson: {
          locale: parsedInput.locale,
          categoryId: category.id,
          priceMinor: parsedInput.priceMinor
        }
      });

      return {
        courseId: course.id,
        courseRevisionId: revision.id,
        status: revision.status
      };
    });
  }

  const course = await loadCourseForWorkflow(courseId);
  assertInstructorRole(actor);
  assertOwnerOrInstructor(actor, course);
  assertCourseIsActive(course);

  if (course.currentDraftRevisionId) {
    throw new Error('An active draft already exists for this course.');
  }

  assertCourseDraftCategoryChangeAllowed(course, category.id);

  let sourceRevision: WorkflowCourseRevision | null = null;

  if (sourceRevisionId) {
    sourceRevision = await prisma.courseRevision.findFirst({
      where: {
        id: sourceRevisionId,
        courseId: course.id
      },
      ...workflowCourseRevisionInclude
    });
  } else if (course.currentPublishedRevisionId) {
    sourceRevision = await prisma.courseRevision.findFirst({
      where: {
        id: course.currentPublishedRevisionId,
        courseId: course.id
      },
      ...workflowCourseRevisionInclude
    });
  } else if (course.currentApprovedRevisionId) {
    sourceRevision = await prisma.courseRevision.findFirst({
      where: {
        id: course.currentApprovedRevisionId,
        courseId: course.id
      },
      ...workflowCourseRevisionInclude
    });
  } else {
    sourceRevision = await prisma.courseRevision.findFirst({
      where: {
        courseId: course.id
      },
      orderBy: {
        revisionNumber: 'desc'
      },
      ...workflowCourseRevisionInclude
    });
  }

  if (sourceRevisionId && !sourceRevision) {
    throw new Error('The requested source revision was not found for this course.');
  }

  await ensureLocalizedSlugIsAvailable(parsedInput.locale, parsedInput.slug);

  return prisma.$transaction(async (transaction) => {
    const nextRevisionNumber = (await transaction.courseRevision.aggregate({
      where: {
        courseId: course.id
      },
      _max: {
        revisionNumber: true
      }
    }))._max.revisionNumber ?? 0;

    const revision = await transaction.courseRevision.create({
      data: {
        courseId: course.id,
        revisionNumber: nextRevisionNumber + 1,
        status: 'DRAFT',
        copiedFromRevisionId: sourceRevision?.id ?? null,
        level: parsedInput.level,
        languageScope: parsedInput.languageScope,
        priceMinor: parsedInput.priceMinor,
        currencyCode: 'IQD',
        defaultLocale: parsedInput.locale,
        changeSummary: sourceRevision ? `Copied from revision #${sourceRevision.revisionNumber}` : 'Draft updated',
        translations: {
          create: buildRevisionTranslationCreates(parsedInput, sourceRevision ?? null)
        }
      }
    });

    if (sourceRevision) {
      await cloneSourceRevisionContent(transaction, revision.id, sourceRevision);

      await upsertPrimaryLessonDraft(transaction, revision.id, parsedInput.locale, {
        title: parsedInput.lessonTitle,
        contentBody: parsedInput.lessonContentBody,
        lessonType: parsedInput.lessonType
      });
    } else {
      await createFreshInitialLesson(transaction, revision.id, {
        title: parsedInput.lessonTitle,
        contentBody: parsedInput.lessonContentBody,
        lessonType: parsedInput.lessonType
      }, parsedInput.locale);
    }

    await transaction.course.update({
      where: {
        id: course.id
      },
      data: {
        categoryId: category.id,
        currentDraftRevisionId: revision.id
      }
    });

    await recordCourseRevisionTransition(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_DRAFT_CREATED',
      courseId: course.id,
      courseRevisionId: revision.id,
      fromStatus: 'NONE',
      toStatus: 'DRAFT',
      reason: sourceRevision ? `Draft copied from revision #${sourceRevision.revisionNumber}` : 'Draft created for existing course',
      metadataJson: {
        courseId: course.id,
        sourceRevisionId: sourceRevision?.id ?? null,
        locale: parsedInput.locale,
        priceMinor: parsedInput.priceMinor
      }
    });

    return {
      courseId: course.id,
      courseRevisionId: revision.id,
      status: revision.status
    };
  });
}

export async function updateCourseDraft(actor: SessionUser, revisionId: string, input: UpdateCourseDraftInput): Promise<RevisionTransitionResult> {
  assertInstructorRole(actor);

  const parsedInput = courseDraftInputSchema.parse(input);
  const revision = await loadRevisionForWorkflow(revisionId);

  assertOwnerOrInstructor(actor, revision.course);
  assertCourseIsActive(revision.course);
  assertEditableDraftPointer(revision.course, revision);

  if (parsedInput.locale !== revision.defaultLocale) {
    throw new Error('This phase only supports editing the draft default locale.');
  }

  if (revision.status === 'DRAFT') {
    if (revision.course.currentDraftRevisionId !== revision.id) {
      throw new Error('This revision is not the active draft for the course.');
    }
  }

  assertCourseDraftCategoryChangeAllowed(revision.course, parsedInput.categoryId);
  await loadCategoryOrThrow(parsedInput.categoryId);
  await ensureLocalizedSlugIsAvailable(parsedInput.locale, parsedInput.slug, revision.id);

  return prisma.$transaction(async (transaction) => {
    let nextRevisionStatus = revision.status;

    if (canResumeCourseRevisionAsDraft(revision.status)) {
      nextRevisionStatus = transitionCourseRevisionStatus(revision.status, 'DRAFT');
      await transaction.courseRevision.update({
        where: {
          id: revision.id
        },
        data: {
          status: nextRevisionStatus
        }
      });

      await recordCourseRevisionTransition(transaction, {
        actorUserId: actor.id,
        actionType: 'COURSE_DRAFT_REOPENED',
        courseId: revision.courseId,
        courseRevisionId: revision.id,
        fromStatus: revision.status,
        toStatus: nextRevisionStatus,
        reason: 'Draft reopened for edits',
        metadataJson: {
          previousStatus: revision.status
        }
      });
    }

    const existingTranslation = revision.translations.find((translation) => translation.locale === parsedInput.locale);

    await transaction.course.update({
      where: {
        id: revision.courseId
      },
      data: {
        categoryId: parsedInput.categoryId,
        currentDraftRevisionId: revision.id
      }
    });

    await transaction.courseRevision.update({
      where: {
        id: revision.id
      },
      data: {
        level: parsedInput.level,
        languageScope: parsedInput.languageScope,
        priceMinor: parsedInput.priceMinor,
        currencyCode: 'IQD',
        defaultLocale: parsedInput.locale,
        changeSummary: 'Draft updated'
      }
    });

    await transaction.courseRevisionTranslation.upsert({
      where: {
        courseRevisionId_locale: {
          courseRevisionId: revision.id,
          locale: parsedInput.locale
        }
      },
      create: {
        courseRevisionId: revision.id,
        locale: parsedInput.locale,
        title: parsedInput.title,
        slug: parsedInput.slug,
        shortDescription: parsedInput.shortDescription,
        longDescription: parsedInput.longDescription,
        seoTitle: parsedInput.title,
        seoDescription: parsedInput.shortDescription,
        requirements: parsedInput.requirements ?? null,
        whatYouWillLearn: parsedInput.whatYouWillLearn ?? null
      },
      update: {
        title: parsedInput.title,
        slug: parsedInput.slug,
        shortDescription: parsedInput.shortDescription,
        longDescription: parsedInput.longDescription,
        seoTitle: parsedInput.title,
        seoDescription: parsedInput.shortDescription,
        requirements: parsedInput.requirements ?? existingTranslation?.requirements ?? null,
        whatYouWillLearn: parsedInput.whatYouWillLearn ?? existingTranslation?.whatYouWillLearn ?? null
      }
    });

    await upsertPrimaryLessonDraft(transaction, revision.id, revision.defaultLocale, {
      title: parsedInput.lessonTitle,
      contentBody: parsedInput.lessonContentBody,
      lessonType: parsedInput.lessonType
    });

    if (nextRevisionStatus !== revision.status) {
      await recordCourseRevisionTransition(transaction, {
        actorUserId: actor.id,
        actionType: 'COURSE_DRAFT_UPDATED',
        courseId: revision.courseId,
        courseRevisionId: revision.id,
        fromStatus: revision.status,
        toStatus: nextRevisionStatus,
        reason: 'Draft reopened for edits',
        metadataJson: {
          locale: parsedInput.locale,
          categoryId: parsedInput.categoryId,
          priceMinor: parsedInput.priceMinor
        }
      });
    } else {
      await recordWorkflowAuditEvent(transaction, {
        actorUserId: actor.id,
        actionType: 'COURSE_DRAFT_UPDATED',
        entityType: 'CourseRevision',
        entityId: revision.id,
        beforeJson: {
          status: revision.status
        },
        afterJson: {
          status: nextRevisionStatus
        },
        metadataJson: {
          locale: parsedInput.locale,
          categoryId: parsedInput.categoryId,
          priceMinor: parsedInput.priceMinor
        }
      });
    }

    return {
      courseId: revision.courseId,
      courseRevisionId: revision.id,
      status: nextRevisionStatus
    };
  });
}

export async function submitCourseRevision(actor: SessionUser, revisionId: string, submissionNotes?: string): Promise<RevisionTransitionResult> {
  assertInstructorRole(actor);

  const revision = await loadRevisionForWorkflow(revisionId);

  assertOwnerOrInstructor(actor, revision.course);
  assertCourseIsActive(revision.course);

  if (!canSubmitCourseRevision(revision.status)) {
    throw new Error('This course revision cannot be submitted from its current status.');
  }

  if (revision.course.currentDraftRevisionId !== revision.id) {
    throw new Error('Only the active draft revision can be submitted.');
  }

  const submissionIssues = validateCourseRevisionSubmissionCandidate(buildSubmissionCandidate(revision));

  if (submissionIssues.length > 0) {
    throw new Error(`This draft is not ready for submission: ${submissionIssues.join(' ')}`);
  }

  const updatedAt = new Date();

  return prisma.$transaction(async (transaction) => {
    const nextRevisionStatus = transitionCourseRevisionStatus(revision.status, 'SUBMITTED');

    const updatedRevision = await transaction.courseRevision.update({
      where: {
        id: revision.id
      },
      data: {
        status: nextRevisionStatus,
        submittedByUserId: actor.id,
        submittedAt: updatedAt,
        changeSummary: submissionNotes ?? revision.changeSummary
      }
    });

    await transaction.course.update({
      where: {
        id: revision.courseId
      },
      data: {
        currentDraftRevisionId: null
      }
    });

    await recordCourseRevisionTransition(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_REVISION_SUBMITTED',
      courseId: revision.courseId,
      courseRevisionId: revision.id,
      fromStatus: revision.status,
      toStatus: nextRevisionStatus,
      reason: submissionNotes ?? 'Submitted for review',
      metadataJson: {
        submittedAt: updatedAt,
        submissionNotes: submissionNotes ?? null
      }
    });

    return {
      courseId: updatedRevision.courseId,
      courseRevisionId: updatedRevision.id,
      status: updatedRevision.status
    };
  });
}

export async function startCourseReview(actor: SessionUser, revisionId: string, notes?: string): Promise<RevisionTransitionResult> {
  assertReviewerRole(actor);

  const revision = await loadRevisionForWorkflow(revisionId);

  assertCourseIsActive(revision.course);

  if (revision.status !== 'SUBMITTED') {
    throw new Error('Only submitted revisions can be moved into review.');
  }

  return prisma.$transaction(async (transaction) => {
    const nextRevisionStatus = transitionCourseRevisionStatus(revision.status, 'UNDER_REVIEW');

    const updatedRevision = await transaction.courseRevision.update({
      where: {
        id: revision.id
      },
      data: {
        status: nextRevisionStatus
      }
    });

    await recordCourseRevisionTransition(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_REVIEW_STARTED',
      courseId: revision.courseId,
      courseRevisionId: revision.id,
      fromStatus: revision.status,
      toStatus: nextRevisionStatus,
      reason: notes ?? 'Review started',
      metadataJson: {
        notes: notes ?? null
      }
    });

    return {
      courseId: updatedRevision.courseId,
      courseRevisionId: updatedRevision.id,
      status: updatedRevision.status
    };
  });
}

export async function requestCourseRevisionChanges(actor: SessionUser, revisionId: string, notes: string): Promise<RevisionTransitionResult> {
  assertReviewerRole(actor);

  const revision = await loadRevisionForWorkflow(revisionId);

  assertCourseIsActive(revision.course);

  if (!canRequestCourseRevisionChangesAsActor(actor.roles) || revision.status !== 'UNDER_REVIEW') {
    throw new Error('This course revision cannot be sent back for changes from its current status.');
  }

  return prisma.$transaction(async (transaction) => {
    const nextRevisionStatus = transitionCourseRevisionStatus(revision.status, 'CHANGES_REQUESTED');

    const updatedRevision = await transaction.courseRevision.update({
      where: {
        id: revision.id
      },
      data: {
        status: nextRevisionStatus,
        reviewedByUserId: actor.id,
        reviewedAt: new Date()
      }
    });

    await recordCourseReviewDecision(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_REVISION_CHANGES_REQUESTED',
      courseRevisionId: revision.id,
      decision: 'CHANGES_REQUESTED',
      notes,
      metadataJson: {
        courseId: revision.courseId,
        notes
      }
    });

    await transaction.course.update({
      where: {
        id: revision.courseId
      },
      data: {
        currentDraftRevisionId: revision.id
      }
    });

    await recordCourseRevisionTransition(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_REVISION_CHANGES_REQUESTED',
      courseId: revision.courseId,
      courseRevisionId: revision.id,
      fromStatus: revision.status,
      toStatus: nextRevisionStatus,
      reason: notes,
      metadataJson: {
        notes
      }
    });

    return {
      courseId: updatedRevision.courseId,
      courseRevisionId: updatedRevision.id,
      status: updatedRevision.status
    };
  });
}

export async function approveCourseRevision(actor: SessionUser, revisionId: string, notes?: string): Promise<RevisionTransitionResult> {
  assertAdminRole(actor);

  const revision = await loadRevisionForWorkflow(revisionId);

  assertCourseIsActive(revision.course);

  if (!canApproveCourseRevisionAsActor(actor.roles) || revision.status !== 'UNDER_REVIEW') {
    throw new Error('This course revision cannot be approved from its current status.');
  }

  return prisma.$transaction(async (transaction) => {
    const nextRevisionStatus = transitionCourseRevisionStatus(revision.status, 'APPROVED');

    const updatedRevision = await transaction.courseRevision.update({
      where: {
        id: revision.id
      },
      data: {
        status: nextRevisionStatus,
        reviewedByUserId: actor.id,
        reviewedAt: new Date(),
        approvedAt: new Date()
      }
    });

    await recordCourseReviewDecision(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_REVISION_APPROVED',
      courseRevisionId: revision.id,
      decision: 'APPROVED',
      notes: notes ?? null,
      metadataJson: {
        courseId: revision.courseId,
        notes: notes ?? null
      }
    });

    await transaction.course.update({
      where: {
        id: revision.courseId
      },
      data: {
        currentApprovedRevisionId: revision.id,
        currentDraftRevisionId: null
      }
    });

    await recordCourseRevisionTransition(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_REVISION_APPROVED',
      courseId: revision.courseId,
      courseRevisionId: revision.id,
      fromStatus: revision.status,
      toStatus: nextRevisionStatus,
      reason: notes ?? 'Approved by admin',
      metadataJson: {
        notes: notes ?? null
      }
    });

    return {
      courseId: updatedRevision.courseId,
      courseRevisionId: updatedRevision.id,
      status: updatedRevision.status
    };
  });
}

export async function rejectCourseRevision(actor: SessionUser, revisionId: string, notes: string): Promise<RevisionTransitionResult> {
  assertAdminRole(actor);

  const revision = await loadRevisionForWorkflow(revisionId);

  assertCourseIsActive(revision.course);

  if (!canRejectCourseRevisionAsActor(actor.roles) || revision.status !== 'UNDER_REVIEW') {
    throw new Error('This course revision cannot be rejected from its current status.');
  }

  return prisma.$transaction(async (transaction) => {
    const nextRevisionStatus = transitionCourseRevisionStatus(revision.status, 'REJECTED');

    const updatedRevision = await transaction.courseRevision.update({
      where: {
        id: revision.id
      },
      data: {
        status: nextRevisionStatus,
        reviewedByUserId: actor.id,
        reviewedAt: new Date()
      }
    });

    await recordCourseReviewDecision(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_REVISION_REJECTED',
      courseRevisionId: revision.id,
      decision: 'REJECTED',
      notes,
      metadataJson: {
        courseId: revision.courseId,
        notes
      }
    });

    await transaction.course.update({
      where: {
        id: revision.courseId
      },
      data: {
        currentDraftRevisionId: null
      }
    });

    await recordCourseRevisionTransition(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_REVISION_REJECTED',
      courseId: revision.courseId,
      courseRevisionId: revision.id,
      fromStatus: revision.status,
      toStatus: nextRevisionStatus,
      reason: notes,
      metadataJson: {
        notes
      }
    });

    return {
      courseId: updatedRevision.courseId,
      courseRevisionId: updatedRevision.id,
      status: updatedRevision.status
    };
  });
}

export async function publishCourseRevision(actor: SessionUser, revisionId: string, publicationReason?: string): Promise<RevisionTransitionResult> {
  assertAdminRole(actor);

  const revision = await loadRevisionForWorkflow(revisionId);

  assertCourseIsActive(revision.course);

  if (!canPublishCourseRevisionAsActor(actor.roles) || revision.status !== 'APPROVED') {
    throw new Error('Only approved course revisions can be published.');
  }

  if (revision.course.currentApprovedRevisionId !== revision.id) {
    throw new Error('The approved revision pointer does not match this revision.');
  }

  const publishedAt = new Date();

  return prisma.$transaction(async (transaction) => {
    const updatedRevision = await transaction.courseRevision.update({
      where: {
        id: revision.id
      },
      data: {
        status: 'PUBLISHED',
        publishedAt
      }
    });

    await transaction.course.update({
      where: {
        id: revision.courseId
      },
      data: {
        currentApprovedRevisionId: revision.id,
        currentPublishedRevisionId: revision.id,
        currentDraftRevisionId: null,
        publishedAt,
        status: 'ACTIVE'
      }
    });

    await transaction.coursePublication.create({
      data: {
        courseId: revision.courseId,
        courseRevisionId: revision.id,
        publishedByUserId: actor.id,
        publishedAt,
        publicationReason: publicationReason ?? null
      }
    });

    await recordCourseRevisionTransition(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_REVISION_PUBLISHED',
      courseId: revision.courseId,
      courseRevisionId: revision.id,
      fromStatus: revision.status,
      toStatus: 'PUBLISHED',
      reason: publicationReason ?? 'Published by admin',
      metadataJson: {
        publishedAt,
        publicationReason: publicationReason ?? null
      }
    });

    return {
      courseId: updatedRevision.courseId,
      courseRevisionId: updatedRevision.id,
      status: updatedRevision.status
    };
  });
}

export async function suspendCourse(actor: SessionUser, courseId: string, reason: string): Promise<CourseLifecycleTransitionResult> {
  assertAdminRole(actor);

  const course = await loadCourseForWorkflow(courseId);

  if (!canSuspendCourseAsActor(actor.roles) || !canTransitionCourseLifecycle(course.status, 'SUSPENDED')) {
    throw new Error('This course cannot be suspended from its current status.');
  }

  return prisma.$transaction(async (transaction) => {
    const nextStatus = transitionCourseLifecycleStatus(course.status, 'SUSPENDED');

    const updatedCourse = await transaction.course.update({
      where: {
        id: course.id
      },
      data: {
        status: nextStatus
      }
    });

    await recordCourseLifecycleTransition(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_SUSPENDED',
      courseId: course.id,
      fromStatus: course.status,
      toStatus: nextStatus,
      reason,
      metadataJson: {
        reason
      }
    });

    return {
      courseId: updatedCourse.id,
      status: updatedCourse.status
    };
  });
}

export async function resumeSuspendedCourse(actor: SessionUser, courseId: string, reason: string): Promise<CourseLifecycleTransitionResult> {
  assertAdminRole(actor);

  const course = await loadCourseForWorkflow(courseId);

  if (course.status !== 'SUSPENDED') {
    throw new Error('Only suspended courses can be resumed.');
  }

  return prisma.$transaction(async (transaction) => {
    const nextStatus = transitionCourseLifecycleStatus(course.status, 'ACTIVE');

    const updatedCourse = await transaction.course.update({
      where: {
        id: course.id
      },
      data: {
        status: nextStatus
      }
    });

    await recordCourseLifecycleTransition(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_RESUMED',
      courseId: course.id,
      fromStatus: course.status,
      toStatus: nextStatus,
      reason,
      metadataJson: {
        reason
      }
    });

    return {
      courseId: updatedCourse.id,
      status: updatedCourse.status
    };
  });
}

export async function archiveCourse(actor: SessionUser, courseId: string, reason: string): Promise<CourseLifecycleTransitionResult> {
  assertAdminRole(actor);

  const course = await loadCourseForWorkflow(courseId);

  if (!canArchiveCourseAsActor(actor.roles) || !canTransitionCourseLifecycle(course.status, 'ARCHIVED')) {
    throw new Error('This course cannot be archived from its current status.');
  }

  return prisma.$transaction(async (transaction) => {
    const nextStatus = transitionCourseLifecycleStatus(course.status, 'ARCHIVED');

    const updatedCourse = await transaction.course.update({
      where: {
        id: course.id
      },
      data: {
        status: nextStatus,
        archivedAt: new Date(),
        currentDraftRevisionId: null
      }
    });

    await recordCourseLifecycleTransition(transaction, {
      actorUserId: actor.id,
      actionType: 'COURSE_ARCHIVED',
      courseId: course.id,
      fromStatus: course.status,
      toStatus: nextStatus,
      reason,
      metadataJson: {
        reason
      }
    });

    return {
      courseId: updatedCourse.id,
      status: updatedCourse.status
    };
  });
}