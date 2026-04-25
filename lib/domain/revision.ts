import type { CourseRevisionStatus, LessonRevisionStatus } from '@/features/revisioning/types';

export function nextRevisionNumber(latestRevisionNumber: number | null | undefined): number {
  if (latestRevisionNumber === null || latestRevisionNumber === undefined) {
    return 1;
  }

  return latestRevisionNumber + 1;
}

export function canPublishCourseRevision(status: CourseRevisionStatus): boolean {
  return status === 'APPROVED';
}

export function canEditCourseRevision(status: CourseRevisionStatus): boolean {
  return status === 'DRAFT' || status === 'CHANGES_REQUESTED' || status === 'REJECTED';
}

export function canEditLessonRevision(status: LessonRevisionStatus): boolean {
  return status !== 'ARCHIVED';
}
