import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { getMessages } from '@/features/localization/messages';
import { getLocalizedStatusLabel } from '@/features/localization/status-labels';
import { getUiCopy } from '@/features/localization/ui-copy';
import { type Locale } from '@/lib/localization/locales';
import { formatLocalizedDate } from '@/lib/domain/dates';
import { requireDashboardUserForLocale } from '@/lib/server/auth';
import { getReviewerDashboardOverview } from '@/features/dashboard/reviewer/queries';
import { requestCourseRevisionChangesAction, startCourseReviewAction } from '@/features/revisioning/actions';

export default async function ReviewerDashboardPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const ui = getUiCopy(locale);
  const currentUser = await requireDashboardUserForLocale(locale, 'reviewer');
  const overview = await getReviewerDashboardOverview(currentUser.id, locale);

  return (
    <DashboardShell
      locale={locale}
      roleLabel={messages.dashboard.reviewer}
      userDisplayName={currentUser.fullName}
      title={ui.dashboardReviewer.title}
      description={ui.dashboardReviewer.description}
      navigation={[{ href: '/dashboard/reviewer', label: ui.dashboardReviewer.queueNav }]}
    >
      <div className="grid gap-5 md:grid-cols-3">
        {[
          [ui.dashboardReviewer.statQueuedRevisions, String(overview.queuedRevisions), 'brand'],
          [ui.dashboardReviewer.statChangeRequests, String(overview.changeRequests), 'warning'],
          [ui.dashboardReviewer.statReviewedByMe, String(overview.reviewedByMeCount), 'success']
        ].map(([label, value, tone]) => (
          <Card key={label}>
            <CardContent>
              <Badge tone={tone as 'brand' | 'warning' | 'success'}>{label}</Badge>
              <p className="mt-4 font-display text-4xl font-semibold text-foreground">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardContent>
            <h3 className="font-semibold text-foreground">{ui.dashboardReviewer.sectionReviewQueue}</h3>
            {overview.recentQueueItems.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-muted-foreground">{ui.dashboardReviewer.emptyReviewQueue}</p>
            ) : (
              <div className="mt-4 space-y-4">
                {overview.recentQueueItems.map((item) => (
                  <div key={item.revisionId} className="rounded-lg border border-border bg-surface-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-foreground">{item.courseTitle}</p>
                        <p className="text-sm text-muted-foreground">{item.submittedByName ?? ui.dashboardReviewer.unknownSubmitter}</p>
                      </div>
                      <Badge tone="neutral">{getLocalizedStatusLabel(locale, item.status)}</Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground/70">
                      <span>{ui.dashboardReviewer.submittedPrefix} {item.submittedAt ? formatLocalizedDate(item.submittedAt, locale) : ui.dashboardReviewer.pendingLabel}</span>
                    </div>

                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      {item.status === 'SUBMITTED' ? (
                        <form action={startCourseReviewAction} className="rounded-lg border border-border p-3">
                          <input type="hidden" name="revisionId" value={item.revisionId} />
                          <p className="text-sm font-medium text-foreground">{ui.dashboardReviewer.startReview}</p>
                          <Button type="submit" variant="secondary" className="mt-3">{ui.dashboardReviewer.moveToReview}</Button>
                        </form>
                      ) : null}

                      {item.status === 'UNDER_REVIEW' ? (
                        <form action={requestCourseRevisionChangesAction} className="rounded-lg border border-border p-3">
                          <input type="hidden" name="revisionId" value={item.revisionId} />
                          <p className="text-sm font-medium text-foreground">{ui.dashboardReviewer.requestChanges}</p>
                          <textarea name="notes" rows={3} required placeholder={ui.dashboardReviewer.requestChangesPlaceholder} className="mt-3 w-full rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                          <Button type="submit" variant="secondary" className="mt-3">{ui.dashboardReviewer.sendBack}</Button>
                        </form>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h3 className="font-semibold text-foreground">{ui.dashboardReviewer.sectionRecentReviews}</h3>
            {overview.recentReviewedItems.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-muted-foreground">{ui.dashboardReviewer.emptyRecentReviews}</p>
            ) : (
              <div className="mt-4 space-y-4">
                {overview.recentReviewedItems.map((item) => (
                  <div key={item.decisionId} className="rounded-lg border border-border bg-surface-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-foreground">{item.courseTitle}</p>
                        <p className="text-sm text-muted-foreground">{item.notes ?? ui.dashboardReviewer.noReviewerNotes}</p>
                      </div>
                      <Badge tone="brand">{getLocalizedStatusLabel(locale, item.decision)}</Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground/70">
                      <span>{formatLocalizedDate(item.decidedAt, locale)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
