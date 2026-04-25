import { redirect } from 'next/navigation';
import type { Metadata } from 'next';

import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { SiteShell } from '@/components/layout/site-shell';
import { canAccessDashboard } from '@/features/auth/permissions';
import { submitInstructorApplicationAction } from '@/features/instructors/actions';
import { getUiCopy } from '@/features/localization/ui-copy';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';
import { getCurrentUser } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = getUiCopy(locale);

  return buildLocalizedPageMetadata({
    locale,
    pathname: '/apply-to-teach',
    title: ui.applyToTeach.title,
    description: ui.applyToTeach.description
  });
}

export default async function ApplyToTeachPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const resolvedSearchParams = await searchParams;
  const ui = getUiCopy(locale);
  const currentUser = await getCurrentUser();
  const submitted = resolvedSearchParams.submitted === '1';
  const actionError = typeof resolvedSearchParams.error === 'string' ? resolvedSearchParams.error : null;

  if (currentUser && canAccessDashboard('instructor', currentUser.roles)) {
    redirect(buildLocalizedPath(locale, '/dashboard/instructor'));
  }

  const steps = [
    ui.applyToTeach.stepApply,
    ui.applyToTeach.stepReview,
    ui.applyToTeach.stepDrafts,
    ui.applyToTeach.stepSubmit,
    ui.applyToTeach.stepPublish
  ];

  return (
    <SiteShell locale={locale}>
      <div className="space-y-8">
        <PageHeader
          eyebrow={ui.applyToTeach.eyebrow}
          title={ui.applyToTeach.title}
          description={ui.applyToTeach.description}
        />

        <section className="grid gap-6 lg:grid-cols-[minmax(0,0.78fr)_minmax(20rem,1.22fr)]">
          <div className="space-y-5">
            <Card className="border-brand-500/35 bg-brand-500/10">
              <CardContent>
                <Badge tone="brand">{ui.applyToTeach.noSelfPublishRule}</Badge>
                <h2 className="mt-5 font-display text-3xl font-bold text-foreground">{ui.applyToTeach.processHeading}</h2>
                <ol className="mt-6 space-y-3">
                  {steps.map((step, index) => (
                    <li key={step} className="flex items-center gap-3 rounded-lg border border-border bg-surface/70 p-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-500 text-sm font-bold text-black">
                        {index + 1}
                      </span>
                      <span className="text-sm font-semibold text-foreground">{step}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <h2 className="font-display text-2xl font-bold text-foreground">30 / 70</h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{ui.applyToTeach.payoutExplanation}</p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-5">
            {submitted ? (
              <Card className="border-emerald-400/30 bg-emerald-400/10">
                <CardContent>
                  <p className="text-sm leading-7 text-emerald-100">{ui.applyToTeach.submittedNotice}</p>
                </CardContent>
              </Card>
            ) : null}

            {actionError ? (
              <Card className="border-rose-400/35 bg-rose-500/10">
                <CardContent>
                  <p className="text-sm leading-7 text-rose-100">{actionError}</p>
                </CardContent>
              </Card>
            ) : null}

            {!currentUser ? (
              <Card>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-foreground">{ui.applyToTeach.signInRequiredTitle}</h2>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">{ui.applyToTeach.signInRequiredDescription}</p>
                    </div>
                    <ButtonLink href={buildLocalizedPath(locale, '/auth/sign-in')}>
                      {ui.applyToTeach.signInRequiredButton}
                    </ButtonLink>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent>
                  <form action={submitInstructorApplicationAction} className="grid gap-4 md:grid-cols-2">
                    <input type="hidden" name="preferredLocale" value={locale} />
                    <label className="grid gap-2 text-sm font-semibold text-muted-foreground">
                      {ui.applyToTeach.displayNameLabel}
                      <input
                        name="displayName"
                        className="rounded-lg border border-border bg-surface-soft px-4 py-3 text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-brand-500"
                        placeholder={ui.applyToTeach.displayNamePlaceholder}
                        defaultValue={currentUser.fullName}
                        autoComplete="name"
                        required
                      />
                    </label>
                    <label className="grid gap-2 text-sm font-semibold text-muted-foreground md:col-span-2">
                      {ui.applyToTeach.bioLabel}
                      <textarea
                        name="bio"
                        className="min-h-32 rounded-lg border border-border bg-surface-soft px-4 py-3 text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-brand-500"
                        placeholder={ui.applyToTeach.bioPlaceholder}
                        required
                      />
                    </label>
                    <label className="grid gap-2 text-sm font-semibold text-muted-foreground md:col-span-2">
                      {ui.applyToTeach.specialtiesLabel}
                      <textarea
                        name="specialties"
                        className="min-h-28 rounded-lg border border-border bg-surface-soft px-4 py-3 text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-brand-500"
                        placeholder={ui.applyToTeach.specialtiesPlaceholder}
                        required
                      />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 md:col-span-2">
                      <p className="max-w-lg text-sm leading-7 text-muted-foreground">{ui.applyToTeach.noSelfPublishRule}</p>
                      <Button type="submit">{ui.applyToTeach.submitButton}</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
