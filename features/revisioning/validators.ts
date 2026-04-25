import { z } from 'zod';

import { slugifyText } from '@/lib/domain/slug';
import { supportedLocales } from '@/lib/localization/locales';
import type { CourseLifecycleStatus, CourseRevisionStatus } from '@/features/revisioning/types';

export const localeSchema = z.enum(supportedLocales);
export const lessonTypeSchema = z.enum(['VIDEO', 'ARTICLE', 'QUIZ', 'FILE', 'LIVE_LINK']);

export const courseDraftInputSchema = z.object({
  categoryId: z.string().trim().min(1),
  locale: localeSchema,
  title: z.string().trim().min(3).max(160),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(160)
    .transform((value) => slugifyText(value))
    .refine((value) => value.length >= 3, {
      message: 'The slug must contain at least 3 characters after normalization.'
    }),
  shortDescription: z.string().trim().min(10).max(500),
  longDescription: z.string().trim().min(20).max(10_000),
  priceMinor: z.coerce.number().int().nonnegative(),
  level: z.string().trim().min(2).max(40),
  languageScope: z.string().trim().min(2).max(120),
  lessonTitle: z.string().trim().min(3).max(160),
  lessonContentBody: z.string().trim().min(20).max(10_000),
  lessonType: lessonTypeSchema.default('ARTICLE'),
  requirements: z.string().trim().max(2_000).optional(),
  whatYouWillLearn: z.string().trim().max(2_000).optional()
});

export type CourseDraftInput = z.infer<typeof courseDraftInputSchema>;

export const revisionIdSchema = z.string().trim().min(1);
export const courseIdSchema = z.string().trim().min(1);
export const notesSchema = z.string().trim().min(1).max(5_000);
export const optionalNotesSchema = z.string().trim().max(5_000).optional();

export const courseDraftMutationSchema = courseDraftInputSchema.extend({
  courseId: courseIdSchema.optional(),
  sourceRevisionId: revisionIdSchema.optional()
});

export type CourseDraftMutationInput = z.infer<typeof courseDraftMutationSchema>;

export interface CourseRevisionSubmissionCandidate {
  status: CourseRevisionStatus;
  defaultLocale: string;
  currencyCode: string;
  priceMinor: number;
  course: {
    status: CourseLifecycleStatus;
    category: {
      status: string;
    };
    instructorProfile: {
      status: string;
    };
  };
  translations: Array<{
    locale: string;
    title: string;
    slug: string;
    shortDescription: string;
    longDescription: string;
  }>;
  lessons: Array<{
    sortOrder: number;
    translations: Array<{
      locale: string;
      title: string;
      contentBody: string;
    }>;
  }>;
}

function isNonEmptyText(value: string | null | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

export function validateCourseRevisionSubmissionCandidate(candidate: CourseRevisionSubmissionCandidate): string[] {
  const issues: string[] = [];

  if (candidate.course.status !== 'ACTIVE') {
    issues.push('The course must be active before the revision can be submitted.');
  }

  if (candidate.course.category.status !== 'ACTIVE') {
    issues.push('The selected category must be active before submission.');
  }

  if (candidate.course.instructorProfile.status !== 'VERIFIED') {
    issues.push('Instructor approval is required before submission.');
  }

  if (candidate.currencyCode !== 'IQD') {
    issues.push('Course pricing must be stored in IQD.');
  }

  if (candidate.priceMinor < 0) {
    issues.push('Course pricing cannot be negative.');
  }

  const translation = candidate.translations.find((item) => item.locale === candidate.defaultLocale);

  if (!translation) {
    issues.push('The default locale translation is missing.');
  } else {
    if (!isNonEmptyText(translation.title)) {
      issues.push('The default locale title is required.');
    }

    if (!isNonEmptyText(translation.slug)) {
      issues.push('The default locale slug is required.');
    } else if (slugifyText(translation.slug) !== translation.slug) {
      issues.push('The default locale slug must be normalized.');
    }

    if (!isNonEmptyText(translation.shortDescription)) {
      issues.push('The default locale short description is required.');
    }

    if (!isNonEmptyText(translation.longDescription)) {
      issues.push('The default locale long description is required.');
    }
  }

  if (candidate.lessons.length === 0) {
    issues.push('At least one lesson is required before submission.');
  } else {
    const orderedLessons = [...candidate.lessons].sort((left, right) => left.sortOrder - right.sortOrder);

    orderedLessons.forEach((lesson, index) => {
      if (lesson.sortOrder !== index + 1) {
        issues.push('Lesson ordering must be contiguous and start at 1.');
      }

      const lessonTranslation = lesson.translations.find((item) => item.locale === candidate.defaultLocale);

      if (!lessonTranslation) {
        issues.push(`Lesson ${lesson.sortOrder} is missing content for the default locale.`);
        return;
      }

      if (!isNonEmptyText(lessonTranslation.title)) {
        issues.push(`Lesson ${lesson.sortOrder} is missing a title for the default locale.`);
      }

      if (!isNonEmptyText(lessonTranslation.contentBody)) {
        issues.push(`Lesson ${lesson.sortOrder} is missing lesson content for the default locale.`);
      }
    });
  }

  return issues;
}