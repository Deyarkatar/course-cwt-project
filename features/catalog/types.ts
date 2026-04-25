import type { Locale } from '@/lib/localization/locales';

export interface CategoryTranslationInput {
  locale: Locale;
  name: string;
  slug: string;
  description?: string;
}

export interface PublishedCourseCard {
  courseId: string;
  courseRevisionId: string;
  title: string;
  slug: string;
  shortDescription: string;
  instructorName: string;
  instructorSlug: string;
  categoryName: string;
  categorySlug: string;
  priceMinor: number;
  currencyCode: string;
  locale: Locale;
  level: string;
  languageScope: string;
  publishedAt: Date | null;
}

export interface CatalogFilter {
  locale: Locale;
  categorySlug?: string;
  query?: string;
  level?: string;
}
