import type { CourseLifecycleStatus, CourseRevisionStatus, LessonRevisionStatus, WorkflowActorRole } from '@/features/revisioning/types';

const courseRevisionTransitions = {
  DRAFT: ['SUBMITTED', 'ARCHIVED'],
  SUBMITTED: ['UNDER_REVIEW', 'CHANGES_REQUESTED', 'REJECTED'],
  UNDER_REVIEW: ['CHANGES_REQUESTED', 'APPROVED', 'REJECTED'],
  CHANGES_REQUESTED: ['DRAFT', 'SUBMITTED', 'ARCHIVED'],
  APPROVED: ['PUBLISHED', 'RETRACTED'],
  PUBLISHED: ['RETRACTED', 'ARCHIVED'],
  REJECTED: ['DRAFT', 'ARCHIVED'],
  RETRACTED: ['ARCHIVED'],
  ARCHIVED: []
} satisfies Record<CourseRevisionStatus, readonly CourseRevisionStatus[]>;

const courseLifecycleTransitions = {
  ACTIVE: ['SUSPENDED', 'ARCHIVED'],
  SUSPENDED: ['ACTIVE', 'ARCHIVED'],
  ARCHIVED: []
} satisfies Record<CourseLifecycleStatus, readonly CourseLifecycleStatus[]>;

const lessonRevisionTransitions = {
  DRAFT: ['PUBLISHED', 'ARCHIVED'],
  PUBLISHED: ['ARCHIVED'],
  ARCHIVED: []
} satisfies Record<LessonRevisionStatus, readonly LessonRevisionStatus[]>;

const reviewActorRoles: readonly WorkflowActorRole[] = ['REVIEWER', 'ADMIN', 'SUPER_ADMIN'];
const adminActorRoles: readonly WorkflowActorRole[] = ['ADMIN', 'SUPER_ADMIN'];

function hasWorkflowRole(roles: readonly string[], allowedRoles: readonly WorkflowActorRole[]): boolean {
  return roles.some((role) => allowedRoles.includes(role as WorkflowActorRole));
}

function isAllowedTransition<T extends string>(allowedTransitions: readonly T[], nextStatus: T): boolean {
  return allowedTransitions.includes(nextStatus);
}

export function canTransitionCourseRevision(fromStatus: CourseRevisionStatus, toStatus: CourseRevisionStatus): boolean {
  return isAllowedTransition(courseRevisionTransitions[fromStatus], toStatus);
}

export function getAllowedCourseRevisionTransitions(status: CourseRevisionStatus): readonly CourseRevisionStatus[] {
  return courseRevisionTransitions[status];
}

export function transitionCourseRevisionStatus(currentStatus: CourseRevisionStatus, nextStatus: CourseRevisionStatus): CourseRevisionStatus {
  if (!canTransitionCourseRevision(currentStatus, nextStatus)) {
    throw new Error(`Invalid course revision transition from ${currentStatus} to ${nextStatus}.`);
  }

  return nextStatus;
}

export function canTransitionLessonRevision(fromStatus: LessonRevisionStatus, toStatus: LessonRevisionStatus): boolean {
  return isAllowedTransition(lessonRevisionTransitions[fromStatus], toStatus);
}

export function canTransitionCourseLifecycle(fromStatus: CourseLifecycleStatus, toStatus: CourseLifecycleStatus): boolean {
  return isAllowedTransition(courseLifecycleTransitions[fromStatus], toStatus);
}

export function getAllowedCourseLifecycleTransitions(status: CourseLifecycleStatus): readonly CourseLifecycleStatus[] {
  return courseLifecycleTransitions[status];
}

export function transitionCourseLifecycleStatus(currentStatus: CourseLifecycleStatus, nextStatus: CourseLifecycleStatus): CourseLifecycleStatus {
  if (!canTransitionCourseLifecycle(currentStatus, nextStatus)) {
    throw new Error(`Invalid course lifecycle transition from ${currentStatus} to ${nextStatus}.`);
  }

  return nextStatus;
}

export function transitionLessonRevisionStatus(currentStatus: LessonRevisionStatus, nextStatus: LessonRevisionStatus): LessonRevisionStatus {
  if (!canTransitionLessonRevision(currentStatus, nextStatus)) {
    throw new Error(`Invalid lesson revision transition from ${currentStatus} to ${nextStatus}.`);
  }

  return nextStatus;
}

export function canCreateCourseDraft(isInstructorApproved: boolean): boolean {
  return isInstructorApproved;
}

export function canCreateInstructorCourseDraft(roles: readonly string[], isInstructorApproved: boolean): boolean {
  return isInstructorApproved && hasWorkflowRole(roles, ['INSTRUCTOR']);
}

export function canSubmitCourseRevision(status: CourseRevisionStatus): boolean {
  return status === 'DRAFT';
}

export function canResumeCourseRevisionAsDraft(status: CourseRevisionStatus): boolean {
  return status === 'CHANGES_REQUESTED' || status === 'REJECTED' || status === 'RETRACTED';
}

export function canRequestCourseRevisionChanges(status: CourseRevisionStatus): boolean {
  return status === 'UNDER_REVIEW';
}

export function canApproveCourseRevisionState(status: CourseRevisionStatus): boolean {
  return status === 'UNDER_REVIEW';
}

export function canRejectCourseRevisionState(status: CourseRevisionStatus): boolean {
  return status === 'UNDER_REVIEW';
}

export function canPublishCourseRevisionState(status: CourseRevisionStatus): boolean {
  return status === 'APPROVED';
}

export function canStartCourseReview(roles: readonly string[]): boolean {
  return hasWorkflowRole(roles, reviewActorRoles);
}

export function canRequestCourseRevisionChangesAsActor(roles: readonly string[]): boolean {
  return hasWorkflowRole(roles, reviewActorRoles);
}

export function canApproveCourseRevisionAsActor(roles: readonly string[]): boolean {
  return hasWorkflowRole(roles, adminActorRoles);
}

export function canRejectCourseRevisionAsActor(roles: readonly string[]): boolean {
  return hasWorkflowRole(roles, adminActorRoles);
}

export function canPublishCourseRevisionAsActor(roles: readonly string[]): boolean {
  return hasWorkflowRole(roles, adminActorRoles);
}

export function canSuspendCourseAsActor(roles: readonly string[]): boolean {
  return hasWorkflowRole(roles, adminActorRoles);
}

export function canArchiveCourseAsActor(roles: readonly string[]): boolean {
  return hasWorkflowRole(roles, adminActorRoles);
}

export function requiresCourseRevisionTransitionReason(nextStatus: CourseRevisionStatus): boolean {
  return nextStatus === 'CHANGES_REQUESTED' || nextStatus === 'REJECTED' || nextStatus === 'ARCHIVED' || nextStatus === 'RETRACTED';
}

export function requiresCourseLifecycleTransitionReason(nextStatus: CourseLifecycleStatus): boolean {
  return nextStatus === 'SUSPENDED' || nextStatus === 'ARCHIVED';
}
