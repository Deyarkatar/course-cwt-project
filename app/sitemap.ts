import type { MetadataRoute } from 'next';

import { getPublishedCourseCards } from '@/features/catalog/queries';
import { getPublishedInstructorDirectoryItems } from '@/features/instructors/queries';
import { buildLocalizedPath, supportedLocales } from '@/lib/localization/locales';

function getBaseUrl(): string {
  return process.env.APP_URL?.trim() || 'http://localhost:3000';
}

function toAbsoluteUrl(pathname: string): string {
  return new URL(pathname, getBaseUrl()).toString();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  const staticPublicPaths = [
    { pathname: '/about', changeFrequency: 'monthly', priority: 0.7 },
    { pathname: '/how-it-works', changeFrequency: 'monthly', priority: 0.7 },
    { pathname: '/pricing', changeFrequency: 'monthly', priority: 0.7 },
    { pathname: '/faq', changeFrequency: 'weekly', priority: 0.6 },
    { pathname: '/contact', changeFrequency: 'monthly', priority: 0.5 },
    { pathname: '/terms', changeFrequency: 'monthly', priority: 0.3 },
    { pathname: '/privacy', changeFrequency: 'monthly', priority: 0.3 },
    { pathname: '/refund-policy', changeFrequency: 'monthly', priority: 0.3 },
    { pathname: '/instructor-policy', changeFrequency: 'monthly', priority: 0.3 }
  ] as const;

  for (const locale of supportedLocales) {
    entries.push(
      {
        url: toAbsoluteUrl(buildLocalizedPath(locale)),
        changeFrequency: 'weekly',
        priority: 1
      },
      {
        url: toAbsoluteUrl(buildLocalizedPath(locale, '/courses')),
        changeFrequency: 'daily',
        priority: 0.9
      },
      {
        url: toAbsoluteUrl(buildLocalizedPath(locale, '/instructors')),
        changeFrequency: 'daily',
        priority: 0.8
      },
      {
        url: toAbsoluteUrl(buildLocalizedPath(locale, '/apply-to-teach')),
        changeFrequency: 'monthly',
        priority: 0.5
      }
    );

    for (const staticPage of staticPublicPaths) {
      entries.push({
        url: toAbsoluteUrl(buildLocalizedPath(locale, staticPage.pathname)),
        changeFrequency: staticPage.changeFrequency,
        priority: staticPage.priority
      });
    }

    try {
      const [publishedCourses, instructors] = await Promise.all([
        getPublishedCourseCards(locale),
        getPublishedInstructorDirectoryItems(locale)
      ]);

      for (const course of publishedCourses) {
        entries.push({
          url: toAbsoluteUrl(buildLocalizedPath(locale, `/courses/${course.slug}`)),
          lastModified: course.publishedAt ?? new Date(),
          changeFrequency: 'weekly',
          priority: 0.8
        });
      }

      for (const instructor of instructors) {
        entries.push({
          url: toAbsoluteUrl(buildLocalizedPath(locale, `/instructors/${instructor.slug}`)),
          changeFrequency: 'weekly',
          priority: 0.7
        });
      }
    } catch {
      // Keep the sitemap available even if database-backed collections are unavailable in this shell.
    }
  }

  return entries;
}