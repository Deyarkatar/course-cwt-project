export type CourseRevisionStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'CHANGES_REQUESTED'
  | 'APPROVED'
  | 'PUBLISHED'
  | 'REJECTED'
  | 'RETRACTED'
  | 'ARCHIVED';

export type LessonRevisionStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export type CourseAssetType = 'THUMBNAIL' | 'PREVIEW_VIDEO' | 'ATTACHMENT';

export type LessonType = 'VIDEO' | 'ARTICLE' | 'QUIZ' | 'FILE' | 'LIVE_LINK';

export type WorkflowActorRole = 'INSTRUCTOR' | 'REVIEWER' | 'ADMIN' | 'SUPER_ADMIN';

export type CourseLifecycleStatus = 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';

export interface CourseRevisionTranslationInput {
  locale: string;
  title: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  seoTitle: string;
  seoDescription: string;
  requirements?: string;
  whatYouWillLearn?: string;
}

export interface LessonRevisionTranslationInput {
  locale: string;
  title: string;
  contentBody: string;
  videoUrl?: string;
  resourceUrl?: string;
}

export interface CourseRevisionSnapshot {
  revisionId: string;
  courseId: string;
  revisionNumber: number;
  status: CourseRevisionStatus;
  title: string;
  slug: string;
  locale: string;
  priceMinor: number;
  currencyCode: string;
}

export interface LessonRevisionSnapshot {
  lessonRevisionId: string;
  courseRevisionId: string;
  sortOrder: number;
  lessonType: LessonType;
  status: LessonRevisionStatus;
  title: string;
  locale: string;
}

export interface CourseRevisionTimelineEntry {
  courseRevisionId: string;
  fromStatus: CourseRevisionStatus;
  toStatus: CourseRevisionStatus;
  changedByUserId?: string | null;
  changeReason?: string | null;
  createdAt: Date;
}

export interface CourseLifecycleTimelineEntry {
  courseId: string;
  fromStatus: CourseLifecycleStatus;
  toStatus: CourseLifecycleStatus;
  changedByUserId?: string | null;
  changeReason?: string | null;
  createdAt: Date;
}
