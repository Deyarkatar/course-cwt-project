import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { SiteShell } from '@/components/layout/site-shell';
import { getPublishedInstructorDirectoryItems } from '@/features/instructors/queries';
import { getUiCopy } from '@/features/localization/ui-copy';
import { type Locale, buildLocalizedPath } from '@/lib/localization/locales';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = getUiCopy(locale);

  return buildLocalizedPageMetadata({
    locale,
    pathname: '/instructors',
    title: ui.instructors.title,
    description: ui.instructors.description
  });
}

export default async function InstructorsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const instructors = await getPublishedInstructorDirectoryItems(locale);

  return (
    <SiteShell locale={locale}>
      <div className="space-y-8">
        <PageHeader
          eyebrow={ui.instructors.eyebrow}
          title={ui.instructors.title}
          description={ui.instructors.description}
          actions={<ButtonLink href={buildLocalizedPath(locale, '/apply-to-teach')} variant="secondary">{ui.instructorProfile.applyToTeach}</ButtonLink>}
        />

        {instructors.length === 0 ? (
          <Card>
            <CardContent>
              <p className="text-sm leading-7 text-muted-foreground">{ui.instructors.emptyState}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {instructors.map((instructor) => (
              <Card key={instructor.slug} className="overflow-hidden">
                <CardContent>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Badge tone="success">{ui.instructors.approvedBadge}</Badge>
                    <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground/70">{ui.instructors.localizedProfileBadge}</span>
                  </div>
                  <h2 className="mt-5 font-display text-3xl font-bold text-foreground">{instructor.displayName}</h2>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{instructor.headline}</p>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                    <Badge tone="neutral">
                      {instructor.publishedCourseCount}{' '}
                      {instructor.publishedCourseCount === 1
                        ? ui.instructors.publishedCoursesLabel
                        : ui.instructors.publishedCoursesLabelPlural}
                    </Badge>
                    <ButtonLink href={buildLocalizedPath(locale, `/instructors/${instructor.slug}`)} variant="secondary">
                      {ui.instructors.viewProfile}
                    </ButtonLink>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </SiteShell>
  );
}
