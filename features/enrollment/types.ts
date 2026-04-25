export type EnrollmentStatus = 'ACTIVE' | 'COMPLETED' | 'SUSPENDED' | 'ARCHIVED';

export interface EnrollmentSummary {
  enrollmentId: string;
  courseId: string;
  courseRevisionId: string;
  status: EnrollmentStatus;
  enrolledAt: Date;
  completedAt?: Date | null;
}

export interface LessonProgressSnapshot {
  lessonRevisionId: string;
  progressPercent: number;
  completedAt?: Date | null;
  lastAccessedAt?: Date | null;
}
