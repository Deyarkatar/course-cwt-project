import Image from 'next/image';

import { PublicCourseCard } from '@/components/catalog/course-card';
import { ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SiteShell } from '@/components/layout/site-shell';
import { getPublishedCourseCards } from '@/features/catalog/queries';
import { getMessages } from '@/features/localization/messages';
import { getUiCopy } from '@/features/localization/ui-copy';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = getUiCopy(locale);

  return buildLocalizedPageMetadata({
    locale,
    title: ui.home.title,
    description: ui.home.description
  });
}

export default async function LocaleHomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const ui = getUiCopy(locale);
  const featuredCourses = (await getPublishedCourseCards(locale)).slice(0, 3);

  const learningPaths = [
    [ui.home.pathSecurityTitle, ui.home.pathSecurityCopy],
    [ui.home.pathSoftwareTitle, ui.home.pathSoftwareCopy],
    [ui.home.pathDataTitle, ui.home.pathDataCopy]
  ];
  const workSteps = [
    [ui.home.howStepBrowseTitle, ui.home.howStepBrowseCopy],
    [ui.home.howStepBuyTitle, ui.home.howStepBuyCopy],
    [ui.home.howStepLearnTitle, ui.home.howStepLearnCopy]
  ];
  const trustItems = [
    [ui.home.trustReviewTitle, ui.home.trustReviewCopy],
    [ui.home.trustFinanceTitle, ui.home.trustFinanceCopy],
    [ui.home.trustLocalTitle, ui.home.trustLocalCopy]
  ];

  return (
    <SiteShell locale={locale}>
      <div className="space-y-14">
        <section className="section-reveal relative overflow-hidden rounded-lg border border-border bg-surface/80 shadow-soft">
          <div className="cwt-circuit" />
          <div className="relative grid gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)] lg:items-center lg:px-10 lg:py-14">
            <div className="space-y-7">
              <div className="flex flex-wrap gap-2">
                {[ui.home.closedMarketplaceBadge, ui.home.heroTrustBadge, ui.home.heroPaymentBadge].map((badge) => (
                  <span key={badge} className="rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-700">
                    {badge}
                  </span>
                ))}
              </div>
              <div className="max-w-4xl space-y-5">
                <h1 className="font-display text-5xl font-bold leading-tight tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                  {ui.home.title}
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-muted-foreground">{ui.home.description}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href={buildLocalizedPath(locale, '/courses')}>{messages.callToAction.browseCourses}</ButtonLink>
                <ButtonLink href={buildLocalizedPath(locale, '/apply-to-teach')} variant="secondary">
                  {messages.callToAction.becomeInstructor}
                </ButtonLink>
              </div>
            </div>

            <div className="relative mx-auto grid w-full max-w-sm place-items-center py-6">
              <div className="cwt-glow-pulse absolute size-72 rounded-full bg-brand-500/20 blur-3xl" />
              <div className="cwt-logo-float relative overflow-hidden rounded-lg border border-brand-500/35 bg-black p-3 shadow-[0_0_60px_rgb(var(--cwt-glow)/0.24)]">
                <Image
                  src="/brand/cwt-logo.jpg"
                  alt="CWT"
                  width={340}
                  height={340}
                  className="aspect-square w-full rounded-md object-cover"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        <section className="section-reveal grid gap-4 rounded-lg border border-border bg-surface/75 p-5 shadow-soft sm:p-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(18rem,1.2fr)] lg:items-center">
          <div>
            <h2 className="font-display text-3xl font-bold text-foreground">{ui.home.searchHeading}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{ui.home.learningPathsDescription}</p>
          </div>
          <form action={buildLocalizedPath(locale, '/courses')} className="flex flex-col gap-3 sm:flex-row">
            <input
              name="q"
              placeholder={ui.home.searchPlaceholder}
              className="min-h-12 flex-1 rounded-lg border border-border bg-surface-soft px-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-brand-500"
            />
            <button
              type="submit"
              className="cwt-button-shine min-h-12 rounded-full border border-brand-500/80 bg-brand-500 px-5 text-sm font-bold text-black transition hover:bg-brand-600"
            >
              {ui.home.searchSubmit}
            </button>
          </form>
        </section>

        <section className="section-reveal space-y-5">
          <div className="max-w-3xl">
            <h2 className="font-display text-3xl font-bold text-foreground">{ui.home.learningPathsHeading}</h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">{ui.home.learningPathsDescription}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {learningPaths.map(([title, copy], index) => (
              <Card key={title}>
                <CardContent>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">0{index + 1}</span>
                  <h3 className="mt-3 font-display text-2xl font-bold text-foreground">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{copy}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="section-reveal space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl">
              <h2 className="font-display text-3xl font-bold text-foreground">{ui.home.featuredCoursesHeading}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{ui.home.featuredCoursesDescription}</p>
            </div>
            <ButtonLink href={buildLocalizedPath(locale, '/courses')} variant="secondary">
              {ui.home.viewAllCourses}
            </ButtonLink>
          </div>
          {featuredCourses.length === 0 ? (
            <Card>
              <CardContent>
                <p className="text-sm leading-7 text-muted-foreground">{ui.home.emptyFeaturedCourses}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 lg:grid-cols-3">
              {featuredCourses.map((course) => (
                <PublicCourseCard key={course.slug} course={course} locale={locale} copy={ui.courses} compact />
              ))}
            </div>
          )}
        </section>

        <section className="section-reveal grid gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardContent>
              <h2 className="font-display text-3xl font-bold text-foreground">{ui.home.howItWorksHeading}</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {workSteps.map(([title, copy], index) => (
                  <div key={title} className="rounded-lg border border-border bg-surface-soft/70 p-4">
                    <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">0{index + 1}</span>
                    <h3 className="mt-3 font-semibold text-foreground">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="font-display text-3xl font-bold text-foreground">{ui.home.platformRulesHeading}</h2>
              <ul className="mt-5 space-y-4 text-sm leading-7 text-muted-foreground">
                {[ui.home.platformRuleFunds, ui.home.platformRuleRevision, ui.home.platformRulePayout].map((rule) => (
                  <li key={rule} className="border-s-2 border-brand-500/60 ps-4">{rule}</li>
                ))}
              </ul>
              <p className="mt-5 rounded-lg border border-border bg-surface-soft p-4 text-sm leading-7 text-muted-foreground">
                {ui.home.platformRulesFootnote}
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="section-reveal grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">
          <Card>
            <CardContent>
              <h2 className="font-display text-3xl font-bold text-foreground">{ui.home.trustHeading}</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {trustItems.map(([title, copy]) => (
                  <div key={title} className="rounded-lg border border-border bg-surface-soft/70 p-4">
                    <h3 className="font-semibold text-foreground">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-brand-500/35 bg-brand-500/10">
            <CardContent>
              <span className="rounded-full border border-brand-500/30 bg-black/30 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
                {ui.home.heroReviewBadge}
              </span>
              <h2 className="mt-5 font-display text-3xl font-bold text-foreground">{ui.home.instructorCtaHeading}</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{ui.home.instructorCtaDescription}</p>
              <div className="mt-6">
                <ButtonLink href={buildLocalizedPath(locale, '/apply-to-teach')}>
                  {ui.home.instructorCtaButton}
                </ButtonLink>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </SiteShell>
  );
}
