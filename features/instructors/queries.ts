import 'server-only';

import type { Locale } from '@/lib/localization/locales';
import { prisma } from '@/lib/server/prisma';

import type { PublishedCourseCard } from '@/features/catalog/types';

function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export interface PublishedInstructorDirectoryItem {
  instructorProfileId: string;
  displayName: string;
  slug: string;
  headline: string;
  publishedCourseCount: number;
  locale: Locale;
}

export interface PublishedInstructorProfileDetail {
  instructorProfileId: string;
  displayName: string;
  slug: string;
  headline: string;
  bio: string;
  seoTitle: string;
  seoDescription: string;
  publishedCourseCount: number;
  locale: Locale;
  publishedCourses: PublishedCourseCard[];
}

export async function getPublishedInstructorDirectoryItems(locale: Locale): Promise<PublishedInstructorDirectoryItem[]> {
  if (!hasDatabaseUrl()) {
    return [];
  }

  try {
    const translations = await prisma.instructorProfileTranslation.findMany({
      where: {
        locale,
        instructorProfile: {
          status: 'VERIFIED'
        }
      },
      include: {
        instructorProfile: {
          include: {
            courses: {
              where: {
                status: 'ACTIVE',
                category: {
                  status: 'ACTIVE'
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
              select: {
                id: true
              }
            }
          }
        }
      },
      orderBy: {
        displayName: 'asc'
      }
    });

    return translations.map((translation) => ({
      instructorProfileId: translation.instructorProfileId,
      displayName: translation.displayName,
      slug: translation.slug,
      headline: translation.headline,
      publishedCourseCount: translation.instructorProfile.courses.length,
      locale
    }));
  } catch {
    return [];
  }
}

export async function getPublishedInstructorProfileBySlug(
  locale: Locale,
  slug: string
): Promise<PublishedInstructorProfileDetail | null> {
  if (!hasDatabaseUrl()) {
    return null;
  }

  try {
    const translation = await prisma.instructorProfileTranslation.findFirst({
      where: {
        locale,
        slug,
        instructorProfile: {
          status: 'VERIFIED'
        }
      },
      include: {
        instructorProfile: {
          include: {
            courses: {
              where: {
                status: 'ACTIVE',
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
              include: {
                currentPublishedRevision: {
                  include: {
                    translations: {
                      where: {
                        locale
                      },
                      take: 1
                    },
                    publication: true,
                    lessons: {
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
                    }
                  }
                },
                category: {
                  include: {
                    translations: {
                      where: {
                        locale
                      },
                      take: 1
                    },
                  }
                }
              },
              orderBy: {
                updatedAt: 'desc'
              }
            }
          }
        }
      }
    });

    if (!translation) {
      return null;
    }

    const publishedCourses = translation.instructorProfile.courses.flatMap((course) => {
      const publishedRevision = course.currentPublishedRevision;
      const revisionTranslation = publishedRevision?.translations[0];
      const categoryTranslation = course.category?.translations[0];

      if (!publishedRevision || publishedRevision.status !== 'PUBLISHED' || !revisionTranslation || !categoryTranslation) {
        return [];
      }

      return [
        {
          courseId: course.id,
          courseRevisionId: publishedRevision.id,
          title: revisionTranslation.title,
          slug: revisionTranslation.slug,
          shortDescription: revisionTranslation.shortDescription,
          instructorName: translation.displayName,
          instructorSlug: translation.slug,
          categoryName: categoryTranslation.name,
          categorySlug: categoryTranslation.slug,
          priceMinor: publishedRevision.priceMinor,
          currencyCode: publishedRevision.currencyCode,
          locale,
          level: publishedRevision.level,
          languageScope: publishedRevision.languageScope,
          publishedAt: publishedRevision.publishedAt
        }
      ];
    });

    return {
      instructorProfileId: translation.instructorProfileId,
      displayName: translation.displayName,
      slug: translation.slug,
      headline: translation.headline,
      bio: translation.bio,
      seoTitle: translation.seoTitle,
      seoDescription: translation.seoDescription,
      publishedCourseCount: publishedCourses.length,
      locale,
      publishedCourses
    };
  } catch {
    return null;
  }
}
