import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

import { PublicCourseCard } from '@/components/catalog/course-card';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { SiteShell } from '@/components/layout/site-shell';
import { getPublishedInstructorProfileBySlug } from '@/features/instructors/queries';
import { getUiCopy } from '@/features/localization/ui-copy';
import { type Locale, buildLocalizedPath } from '@/lib/localization/locales';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params
}: {
  params: Promise<{
    locale: Locale;
    slug: string;
  }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const ui = getUiCopy(locale);
  const profile = await getPublishedInstructorProfileBySlug(locale, slug);

  return buildLocalizedPageMetadata({
    locale,
    pathname: `/instructors/${slug}`,
    title: profile?.seoTitle ?? profile?.displayName ?? ui.instructorProfile.eyebrow,
    description: profile?.seoDescription ?? profile?.headline ?? ui.instructorProfile.profileSeoHeading
  });
}

export default async function InstructorProfilePage({
  params
}: {
  params: Promise<{
    locale: Locale;
    slug: string;
  }>;
}) {
  const { locale, slug } = await params;
  const ui = getUiCopy(locale);
  const profile = await getPublishedInstructorProfileBySlug(locale, slug);

  if (!profile) {
    notFound();
  }

  return (
    <SiteShell locale={locale}>
      <div className="space-y-8">
        <PageHeader
          eyebrow={ui.instructorProfile.eyebrow}
          title={profile.displayName}
          description={profile.headline}
          actions={
            <>
              <ButtonLink href={buildLocalizedPath(locale, '/courses')}>{ui.instructorProfile.browseCourses}</ButtonLink>
              <ButtonLink href={buildLocalizedPath(locale, '/apply-to-teach')} variant="secondary">{ui.instructorProfile.applyToTeach}</ButtonLink>
            </>
          }
        />

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)]">
          <Card>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Badge tone="success">{ui.instructorProfile.approvedInstructorBadge}</Badge>
                <Badge tone="neutral">
                  {profile.publishedCourseCount}{' '}
                  {profile.publishedCourseCount === 1
                    ? ui.instructorProfile.publishedCoursesLabel
                    : ui.instructorProfile.publishedCoursesLabelPlural}
                </Badge>
              </div>
              <p className="mt-5 max-w-4xl text-sm leading-8 text-muted-foreground">{profile.bio}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h3 className="font-display text-2xl font-bold text-foreground">{ui.instructorProfile.profileSeoHeading}</h3>
              <p className="mt-4 text-sm font-semibold leading-7 text-foreground">{profile.seoTitle}</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{profile.seoDescription}</p>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-5">
          <h3 className="font-display text-3xl font-bold text-foreground">{ui.instructorProfile.publishedCoursesHeading}</h3>
          {profile.publishedCourses.length === 0 ? (
            <Card>
              <CardContent>
                <p className="text-sm leading-7 text-muted-foreground">{ui.instructorProfile.emptyState}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {profile.publishedCourses.map((course) => (
                <PublicCourseCard key={course.slug} course={course} locale={locale} copy={ui.courses} compact />
              ))}
            </div>
          )}
        </section>
      </div>
    </SiteShell>
  );
}
