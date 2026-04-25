import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';

import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { SiteShell } from '@/components/layout/site-shell';
import { getPublishedCourseDetailBySlug } from '@/features/catalog/queries';
import { getUiCopy } from '@/features/localization/ui-copy';
import { createPaymentCheckoutAction } from '@/features/payments/actions';
import { formatLocalizedDate } from '@/lib/domain/dates';
import { formatIqdMinor } from '@/lib/domain/finance';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';
import { type Locale, buildLocalizedPath } from '@/lib/localization/locales';
import { getCurrentUser } from '@/lib/server/auth';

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
  const course = await getPublishedCourseDetailBySlug(locale, slug);

  return buildLocalizedPageMetadata({
    locale,
    pathname: `/courses/${slug}`,
    title: course?.title ?? ui.courseDetail.eyebrow,
    description: course?.shortDescription ?? ui.courses.description
  });
}

export default async function CourseDetailPage({
  params
}: {
  params: Promise<{
    locale: Locale;
    slug: string;
  }>;
}) {
  const { locale, slug } = await params;
  const ui = getUiCopy(locale);
  const course = await getPublishedCourseDetailBySlug(locale, slug);
  const currentUser = await getCurrentUser();

  if (!course) {
    notFound();
  }

  async function startCheckout(formData: FormData) {
    'use server';

    const courseRevisionId = formData.get('courseRevisionId');

    if (typeof courseRevisionId !== 'string' || !courseRevisionId.trim()) {
      throw new Error('courseRevisionId is required to start checkout.');
    }

    const checkout = await createPaymentCheckoutAction({
      courseRevisionId: courseRevisionId.trim(),
      locale
    });

    redirect(checkout.redirectUrl as never);
  }

  return (
    <SiteShell locale={locale}>
      <div className="space-y-8">
        <PageHeader
          eyebrow={ui.courseDetail.eyebrow}
          title={course.title}
          description={course.shortDescription}
          actions={<ButtonLink href={buildLocalizedPath(locale, '/courses')} variant="secondary">{ui.courseDetail.backToCatalog}</ButtonLink>}
        />

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.65fr)]">
          <Card className="overflow-hidden">
            <CardContent>
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone="success">{ui.courseDetail.approvedBadge}</Badge>
                <Badge tone="brand">{course.categoryName}</Badge>
                <Badge tone="neutral">{ui.courseDetail.revisionDrivenBadge}</Badge>
              </div>
              <h2 className="mt-5 font-display text-4xl font-bold text-foreground">{course.title}</h2>
              <p className="mt-5 max-w-4xl text-sm leading-8 text-muted-foreground">{course.longDescription}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  [ui.courseDetail.instructorLabel, course.instructorName],
                  [ui.courseDetail.categoryLabel, course.categoryName],
                  [ui.courseDetail.levelLabel, course.level],
                  [ui.courseDetail.languageScopeLabel, course.languageScope]
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg border border-border bg-surface-soft/70 p-4">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground/70">{label}</p>
                    <p className="mt-2 font-semibold text-foreground">{value}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-sm text-muted-foreground">
                {ui.courseDetail.publishedPrefix} {course.publishedAt ? formatLocalizedDate(course.publishedAt, locale) : ui.courseDetail.recently}
              </p>
            </CardContent>
          </Card>

          <Card className="border-brand-500/35 bg-brand-500/10">
            <CardContent>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">{ui.courseDetail.courseFactsHeading}</p>
              <p className="mt-4 font-display text-4xl font-bold text-foreground">{formatIqdMinor(course.priceMinor, locale)}</p>
              <dl className="mt-5 space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                  <dt>{ui.courseDetail.lessonsLabel}</dt>
                  <dd className="font-semibold text-foreground">{course.lessonCount}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                  <dt>{ui.courseDetail.instructorLabel}</dt>
                  <dd className="font-semibold text-foreground">{course.instructorName}</dd>
                </div>
              </dl>

              <div className="mt-6 space-y-3">
                {currentUser ? (
                  <form action={startCheckout}>
                    <input type="hidden" name="courseRevisionId" value={course.courseRevisionId} />
                    <Button type="submit" className="w-full">{ui.courseDetail.buyNow}</Button>
                  </form>
                ) : (
                  <ButtonLink href={buildLocalizedPath(locale, '/auth/sign-in')} className="w-full">
                    {ui.courseDetail.signInToBuy}
                  </ButtonLink>
                )}
                <ButtonLink href={buildLocalizedPath(locale, `/instructors/${course.instructorSlug}`)} variant="secondary" className="w-full">
                  {ui.courses.viewInstructor}
                </ButtonLink>
                <p className="text-xs leading-6 text-muted-foreground">{ui.courseDetail.checkoutNote}</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Card>
            <CardContent>
              <h3 className="font-display text-2xl font-bold text-foreground">{ui.courseDetail.learnHeading}</h3>
              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-muted-foreground">
                {course.whatYouWillLearn ?? ui.courseDetail.learnFallback}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h3 className="font-display text-2xl font-bold text-foreground">{ui.courseDetail.syllabusHeading}</h3>
              {course.lessons.length === 0 ? (
                <p className="mt-4 text-sm leading-7 text-muted-foreground">{ui.courseDetail.syllabusEmpty}</p>
              ) : (
                <ol className="mt-5 space-y-3">
                  {course.lessons.map((lesson) => (
                    <li key={lesson.lessonRevisionId} className="rounded-lg border border-border bg-surface-soft/70 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="font-semibold text-foreground">{lesson.title}</p>
                        <Badge tone="neutral">{lesson.lessonType}</Badge>
                      </div>
                      <p className="mt-2 text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground/70">
                        {ui.courseDetail.lessonTypeLabel}: {lesson.lessonType}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardContent>
              <h3 className="font-display text-2xl font-bold text-foreground">{ui.courseDetail.requirementsHeading}</h3>
              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-muted-foreground">
                {course.requirements ?? ui.courseDetail.requirementsFallback}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h3 className="font-display text-2xl font-bold text-foreground">{ui.courseDetail.trustHeading}</h3>
              <p className="mt-4 text-sm leading-8 text-muted-foreground">{ui.courseDetail.trustCopy}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h3 className="font-display text-2xl font-bold text-foreground">{ui.courseDetail.refundHeading}</h3>
              <p className="mt-4 text-sm leading-8 text-muted-foreground">{ui.courseDetail.refundCopy}</p>
            </CardContent>
          </Card>
        </section>
      </div>
    </SiteShell>
  );
}
