import type { Locale } from '@/lib/localization/locales';

export interface InstructorProfileTranslationInput {
  locale: Locale;
  displayName: string;
  slug: string;
  headline: string;
  bio: string;
  seoTitle: string;
  seoDescription: string;
}

export interface InstructorPublicProfile {
  instructorProfileId: string;
  locale: Locale;
  displayName: string;
  slug: string;
  headline: string;
  bio: string;
  activeCourseCount: number;
  publishedCourseCount: number;
}

export interface InstructorApplicationInput {
  userId: string;
  displayName: string;
  bio: string;
  specialties: string[];
  preferredLocale: Locale;
}
