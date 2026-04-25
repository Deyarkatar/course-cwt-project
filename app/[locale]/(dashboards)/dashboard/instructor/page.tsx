import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { getMessages } from '@/features/localization/messages';
import { getLocalizedStatusLabel } from '@/features/localization/status-labels';
import { getUiCopy } from '@/features/localization/ui-copy';
import { type Locale } from '@/lib/localization/locales';
import { formatIqdMinor } from '@/lib/domain/finance';
import { formatLocalizedDate } from '@/lib/domain/dates';
import { requireDashboardUserForLocale } from '@/lib/server/auth';
import { getInstructorDashboardOverview } from '@/features/dashboard/instructor/queries';
import { createCourseDraftAction, submitCourseRevisionAction } from '@/features/revisioning/actions';

export default async function InstructorDashboardPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const ui = getUiCopy(locale);
  const currentUser = await requireDashboardUserForLocale(locale, 'instructor');
  const overview = await getInstructorDashboardOverview(currentUser.id, locale);

  return (
    <DashboardShell
      locale={locale}
      roleLabel={messages.dashboard.instructor}
      userDisplayName={currentUser.fullName}
      title={ui.dashboardInstructor.title}
      description={ui.dashboardInstructor.description}
      navigation={[{ href: '/dashboard/instructor', label: ui.dashboardInstructor.overviewNav }]}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardContent>
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-semibold text-foreground">{ui.dashboardInstructor.createDraftHeading}</h3>
              <Badge tone={overview.canCreateDraft ? 'success' : 'warning'}>
                {overview.instructorProfileStatus ? getLocalizedStatusLabel(locale, overview.instructorProfileStatus) : ui.dashboardInstructor.unverifiedLabel}
              </Badge>
            </div>

            {overview.canCreateDraft ? (
              <form action={createCourseDraftAction} className="mt-4 space-y-4">
                <input type="hidden" name="locale" value={locale} />
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2 text-sm text-muted-foreground">
                    <span>{ui.dashboardInstructor.categoryLabel}</span>
                    <select name="categoryId" required className="w-full rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none ring-0 focus:border-brand-500">
                      <option value="">{ui.dashboardInstructor.selectCategoryPlaceholder}</option>
                      {overview.draftCategories.map((category) => (
                        <option key={category.categoryId} value={category.categoryId}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-2 text-sm text-muted-foreground">
                    <span>{ui.dashboardInstructor.priceInIqdLabel}</span>
                    <input name="priceMinor" type="number" min="0" step="1" required className="w-full rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                  </label>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2 text-sm text-muted-foreground">
                    <span>{ui.dashboardInstructor.titleLabel}</span>
                    <input name="title" type="text" required className="w-full rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                  </label>

                  <label className="space-y-2 text-sm text-muted-foreground">
                    <span>{ui.dashboardInstructor.slugLabel}</span>
                    <input name="slug" type="text" required className="w-full rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                  </label>
                </div>

                <label className="space-y-2 text-sm text-muted-foreground">
                  <span>{ui.dashboardInstructor.shortDescriptionLabel}</span>
                  <textarea name="shortDescription" rows={3} required className="w-full rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                </label>

                <label className="space-y-2 text-sm text-muted-foreground">
                  <span>{ui.dashboardInstructor.longDescriptionLabel}</span>
                  <textarea name="longDescription" rows={5} required className="w-full rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2 text-sm text-muted-foreground">
                    <span>{ui.dashboardInstructor.levelLabel}</span>
                    <input name="level" type="text" required className="w-full rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                  </label>

                  <label className="space-y-2 text-sm text-muted-foreground">
                    <span>{ui.dashboardInstructor.languageScopeLabel}</span>
                    <input name="languageScope" type="text" required className="w-full rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                  </label>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2 text-sm text-muted-foreground">
                    <span>{ui.dashboardInstructor.primaryLessonTitleLabel}</span>
                    <input name="lessonTitle" type="text" required className="w-full rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                  </label>

                  <label className="space-y-2 text-sm text-muted-foreground">
                    <span>{ui.dashboardInstructor.primaryLessonTypeLabel}</span>
                    <select name="lessonType" defaultValue="ARTICLE" className="w-full rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none ring-0 focus:border-brand-500">
                      <option value="ARTICLE">ARTICLE</option>
                      <option value="VIDEO">VIDEO</option>
                      <option value="QUIZ">QUIZ</option>
                      <option value="FILE">FILE</option>
                      <option value="LIVE_LINK">LIVE_LINK</option>
                    </select>
                  </label>
                </div>

                <label className="space-y-2 text-sm text-muted-foreground">
                  <span>{ui.dashboardInstructor.primaryLessonContentLabel}</span>
                  <textarea name="lessonContentBody" rows={6} required className="w-full rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                </label>

                <Button type="submit">{ui.dashboardInstructor.createDraftButton}</Button>
              </form>
            ) : (
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                {ui.dashboardInstructor.draftCreationLocked}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h3 className="font-semibold text-foreground">{ui.dashboardInstructor.draftSubmissionHeading}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{ui.dashboardInstructor.draftSubmissionDescription}</p>
            <div className="mt-4 space-y-4">
              {overview.recentSubmissions.filter((submission) => submission.status === 'DRAFT').length === 0 ? (
                <p className="text-sm leading-6 text-muted-foreground">{ui.dashboardInstructor.draftSubmissionEmpty}</p>
              ) : (
                overview.recentSubmissions
                  .filter((submission) => submission.status === 'DRAFT')
                  .map((submission) => (
                    <div key={submission.revisionId} className="rounded-lg border border-border bg-surface-soft p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-medium text-foreground">{submission.courseTitle}</p>
                          <p className="text-sm text-muted-foreground">{ui.dashboardInstructor.revisionPrefix} #{submission.revisionNumber}</p>
                        </div>
                        <Badge tone="neutral">{getLocalizedStatusLabel(locale, submission.status)}</Badge>
                      </div>
                      <form action={submitCourseRevisionAction} className="mt-4 flex flex-wrap items-center gap-3">
                        <input type="hidden" name="revisionId" value={submission.revisionId} />
                        <Button type="submit" variant="secondary">{ui.dashboardInstructor.submitForReview}</Button>
                      </form>
                    </div>
                  ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[
          [ui.dashboardInstructor.statDraftRevisions, String(overview.draftRevisions), 'brand'],
          [ui.dashboardInstructor.statUnderReview, String(overview.underReviewRevisions), 'warning'],
          [ui.dashboardInstructor.statPublishedCourses, String(overview.publishedCourses), 'success'],
          [ui.dashboardInstructor.statQueuedPayouts, String(overview.queuedPayoutSettlements), 'neutral'],
          [ui.dashboardInstructor.statAvailableBalance, formatIqdMinor(overview.balance.availableMinor, locale), 'success'],
          [ui.dashboardInstructor.statHeldBalance, formatIqdMinor(overview.balance.heldMinor, locale), 'brand']
        ].map(([label, value, tone]) => (
          <Card key={label}>
            <CardContent>
              <Badge tone={tone as 'success' | 'brand' | 'warning' | 'neutral'}>{label}</Badge>
              <p className="mt-4 font-display text-3xl font-semibold text-foreground">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {overview.balance.negativeMinor > 0 ? (
        <Card className="mt-5 border-brand-500/35 bg-brand-500/10">
          <CardContent>
            <p className="text-sm leading-6 text-brand-700">
              {ui.dashboardInstructor.negativeBalanceNotice}: {formatIqdMinor(overview.balance.negativeMinor, locale)}. {ui.dashboardInstructor.negativeBalanceOffsetNotice}
            </p>
          </CardContent>
        </Card>
      ) : null}

      <Card className="mt-5">
        <CardContent>
          <h3 className="font-semibold text-foreground">{ui.dashboardInstructor.sectionRecentSubmissions}</h3>
          {overview.recentSubmissions.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{ui.dashboardInstructor.emptyRecentSubmissions}</p>
          ) : (
            <div className="mt-4 space-y-4">
              {overview.recentSubmissions.map((submission) => (
                <div key={submission.revisionId} className="rounded-lg border border-border bg-surface-soft p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{submission.courseTitle}</p>
                      <p className="text-sm text-muted-foreground">{ui.dashboardInstructor.revisionPrefix} #{submission.revisionNumber}</p>
                    </div>
                    <Badge tone="neutral">{getLocalizedStatusLabel(locale, submission.status)}</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground/70">
                    <span>
                      {ui.dashboardInstructor.submittedPrefix}{' '}
                      {submission.submittedAt ? formatLocalizedDate(submission.submittedAt, locale) : ui.dashboardInstructor.pendingLabel}
                    </span>
                    <span>
                      {ui.dashboardInstructor.reviewedPrefix}{' '}
                      {submission.reviewedAt ? formatLocalizedDate(submission.reviewedAt, locale) : ui.dashboardInstructor.notYetLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
