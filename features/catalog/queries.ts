import 'server-only';

import type { Locale } from '@/lib/localization/locales';
import { prisma } from '@/lib/server/prisma';

import type { PublishedCourseCard } from '@/features/catalog/types';

function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export interface PublishedCourseDetail {
  courseId: string;
  courseRevisionId: string;
  title: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  priceMinor: number;
  currencyCode: string;
  level: string;
  languageScope: string;
  instructorName: string;
  instructorSlug: string;
  categoryName: string;
  categorySlug: string;
  publishedAt: Date | null;
  lessonCount: number;
  lessons: Array<{
    lessonRevisionId: string;
    title: string;
    lessonType: string;
    sortOrder: number;
  }>;
  locale: Locale;
  requirements?: string | null;
  whatYouWillLearn?: string | null;
}

export async function getPublishedCourseCards(locale: Locale): Promise<PublishedCourseCard[]> {
  if (!hasDatabaseUrl()) {
    return [];
  }

  try {
    const courses = await prisma.course.findMany({
      where: {
        status: 'ACTIVE',
        instructorProfile: {
          status: 'VERIFIED',
          translations: {
            some: {
              locale
            }
          }
        },
        category: {
          status: 'ACTIVE',
          translations: {
            some: {
              locale
            }
          }
        },
        currentPublishedRevision: {
          is: {
            status: 'PUBLISHED',
            translations: {
              some: {
                locale
              }
            }
          }
        }
      },
      orderBy: {
        publishedAt: 'desc'
      },
      include: {
        category: {
          include: {
            translations: {
              where: {
                locale
              },
              take: 1
            }
          }
        },
        instructorProfile: {
          include: {
            translations: {
              where: {
                locale
              },
              take: 1
            }
          }
        },
        currentPublishedRevision: {
          include: {
            translations: {
              where: {
                locale
              },
              take: 1
            }
          }
        }
      }
    });

    return courses.flatMap((course) => {
      const revision = course.currentPublishedRevision;
      const translation = revision?.translations[0];
      const instructorTranslation = course.instructorProfile?.translations[0];
      const categoryTranslation = course.category?.translations[0];

      if (!revision || !translation || !instructorTranslation || !categoryTranslation || !course.instructorProfile) {
        return [];
      }

      return [
        {
          courseId: course.id,
          courseRevisionId: revision.id,
          title: translation.title,
          slug: translation.slug,
          shortDescription: translation.shortDescription,
          instructorName: instructorTranslation.displayName,
          instructorSlug: instructorTranslation.slug,
          categoryName: categoryTranslation.name,
          categorySlug: categoryTranslation.slug,
          priceMinor: revision.priceMinor,
          currencyCode: revision.currencyCode,
          locale,
          level: revision.level,
          languageScope: revision.languageScope,
          publishedAt: revision.publishedAt
        }
      ];
    });
  } catch {
    return [];
  }
}

export async function getPublishedCourseDetailBySlug(locale: Locale, slug: string): Promise<PublishedCourseDetail | null> {
  if (!hasDatabaseUrl()) {
    return null;
  }

  try {
    const course = await prisma.course.findFirst({
      where: {
        status: 'ACTIVE',
        instructorProfile: {
          status: 'VERIFIED'
        },
        category: {
          status: 'ACTIVE',
          translations: {
            some: {
              locale
            }
          }
        },
        currentPublishedRevision: {
          is: {
            status: 'PUBLISHED',
            translations: {
              some: {
                locale,
                slug
              }
            }
          }
        }
      },
      include: {
        category: {
          include: {
            translations: {
              where: {
                locale
              },
              take: 1
            }
          }
        },
        instructorProfile: {
          include: {
            translations: {
              where: {
                locale
              },
              take: 1
            }
          }
        },
        currentPublishedRevision: {
          include: {
            translations: {
              where: {
                locale
              },
              take: 1
            },
            lessons: {
              where: {
                status: 'PUBLISHED'
              },
              orderBy: {
                sortOrder: 'asc'
              },
              include: {
                translations: {
                  where: {
                    locale
                  },
                  take: 1
                },
              }
            },
            publication: true
          }
        }
      }
    });

    if (!course || !course.currentPublishedRevision) {
      return null;
    }

    const revision = course.currentPublishedRevision;
    const translation = revision.translations[0];
    const instructorTranslation = course.instructorProfile?.translations[0];
    const categoryTranslation = course.category?.translations[0];

    if (!translation || !instructorTranslation || !categoryTranslation || !course.instructorProfile) {
      return null;
    }

    return {
      courseId: course.id,
      courseRevisionId: revision.id,
      title: translation.title,
      slug: translation.slug,
      shortDescription: translation.shortDescription,
      longDescription: translation.longDescription,
      priceMinor: revision.priceMinor,
      currencyCode: revision.currencyCode,
      level: revision.level,
      languageScope: revision.languageScope,
      instructorName: instructorTranslation.displayName,
      instructorSlug: instructorTranslation.slug,
      categoryName: categoryTranslation.name,
      categorySlug: categoryTranslation.slug,
      publishedAt: revision.publishedAt,
      lessonCount: revision.lessons.length,
      lessons: revision.lessons.flatMap((lesson) => {
        const lessonTranslation = lesson.translations[0];

        if (!lessonTranslation) {
          return [];
        }

        return [
          {
            lessonRevisionId: lesson.id,
            title: lessonTranslation.title,
            lessonType: lesson.lessonType,
            sortOrder: lesson.sortOrder
          }
        ];
      }),
      locale,
      requirements: translation.requirements,
      whatYouWillLearn: translation.whatYouWillLearn
    };
  } catch {
    return null;
  }
}
