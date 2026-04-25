import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { getMessages } from '@/features/localization/messages';
import { getLocalizedStatusLabel } from '@/features/localization/status-labels';
import { getUiCopy } from '@/features/localization/ui-copy';
import { getStudentDashboardOverview } from '@/features/dashboard/student/queries';
import { requestRefundAction } from '@/features/refunds/actions';
import { type Locale, buildLocalizedPath } from '@/lib/localization/locales';
import { formatLocalizedDate } from '@/lib/domain/dates';
import { formatIqdMinor } from '@/lib/domain/finance';
import { requireDashboardUserForLocale } from '@/lib/server/auth';

function progressWidth(progressPercent: number): string {
  return `${Math.min(100, Math.max(0, progressPercent))}%`;
}

export default async function StudentDashboardPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const ui = getUiCopy(locale);
  const currentUser = await requireDashboardUserForLocale(locale, 'student');
  const overview = await getStudentDashboardOverview(currentUser.id, locale);
  const refundableOrderIds = new Set(overview.refundableOrders.map((order) => order.orderId));
  const continueLearning = overview.recentEnrollments[0] ?? null;

  return (
    <DashboardShell
      locale={locale}
      roleLabel={messages.dashboard.student}
      userDisplayName={currentUser.fullName}
      title={ui.dashboardStudent.title}
      description={ui.dashboardStudent.description}
      navigation={[{ href: '/dashboard/student', label: ui.dashboardStudent.overviewNav }]}
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[
          [ui.dashboardStudent.statActiveEnrollments, String(overview.activeEnrollments), 'success'],
          [ui.dashboardStudent.statCompletedLessons, String(overview.completedLessons), 'brand'],
          [ui.dashboardStudent.statOpenRefundRequests, String(overview.openRefundRequests), 'warning']
        ].map(([label, value, tone]) => (
          <Card key={label}>
            <CardContent>
              <Badge tone={tone as 'success' | 'brand' | 'warning'}>{label}</Badge>
              <p className="mt-4 font-display text-4xl font-bold text-foreground">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-6 border-brand-500/35 bg-brand-500/10">
        <CardContent>
          <h3 className="font-display text-2xl font-bold text-foreground">{ui.dashboardStudent.sectionContinueLearning}</h3>
          {!continueLearning ? (
            <p className="mt-4 text-sm leading-7 text-muted-foreground">{ui.dashboardStudent.emptyRecentEnrollments}</p>
          ) : (
            <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge tone="neutral">{getLocalizedStatusLabel(locale, continueLearning.status)}</Badge>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground/70">
                    {ui.dashboardStudent.enrolledPrefix} {formatLocalizedDate(continueLearning.enrolledAt, locale)}
                  </span>
                </div>
                <h4 className="mt-4 font-display text-3xl font-bold text-foreground">{continueLearning.courseTitle}</h4>
                <p className="mt-2 text-sm text-muted-foreground">{ui.dashboardStudent.instructorLabel}: {continueLearning.instructorName}</p>
                <div className="mt-5">
                  <div className="flex items-center justify-between gap-3 text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground/70">
                    <span>{ui.dashboardStudent.progressLabel}</span>
                    <span>{continueLearning.progressPercent}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/40">
                    <div className="h-full rounded-full bg-brand-500" style={{ width: progressWidth(continueLearning.progressPercent) }} />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {continueLearning.completedLessonCount}/{continueLearning.lessonCount} {ui.dashboardStudent.completedLessonsLabel}
                  </p>
                </div>
              </div>
              <ButtonLink href={buildLocalizedPath(locale, `/courses/${continueLearning.courseSlug}`)}>
                {ui.dashboardStudent.openCourse}
              </ButtonLink>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardContent>
            <h3 className="font-display text-2xl font-bold text-foreground">{ui.dashboardStudent.sectionRecentEnrollments}</h3>
            {overview.recentEnrollments.length === 0 ? (
              <p className="mt-4 text-sm leading-7 text-muted-foreground">{ui.dashboardStudent.emptyRecentEnrollments}</p>
            ) : (
              <div className="mt-4 space-y-4">
                {overview.recentEnrollments.map((enrollment) => (
                  <div key={enrollment.enrollmentId} className="rounded-lg border border-border bg-surface-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-foreground">{enrollment.courseTitle}</p>
                        <p className="text-sm text-muted-foreground">{ui.dashboardStudent.instructorLabel}: {enrollment.instructorName}</p>
                      </div>
                      <Badge tone="neutral">{getLocalizedStatusLabel(locale, enrollment.status)}</Badge>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/40">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: progressWidth(enrollment.progressPercent) }} />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs uppercase tracking-[0.16em] text-muted-foreground/70">
                      <span>{ui.dashboardStudent.enrolledPrefix} {formatLocalizedDate(enrollment.enrolledAt, locale)}</span>
                      <span>{enrollment.progressPercent}%</span>
                    </div>
                    <div className="mt-4">
                      <ButtonLink href={buildLocalizedPath(locale, `/courses/${enrollment.courseSlug}`)} variant="secondary">
                        {ui.dashboardStudent.openCourse}
                      </ButtonLink>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h3 className="font-display text-2xl font-bold text-foreground">{ui.dashboardStudent.sectionRecentOrders}</h3>
            {overview.recentOrders.length === 0 ? (
              <p className="mt-4 text-sm leading-7 text-muted-foreground">{ui.dashboardStudent.emptyRecentOrders}</p>
            ) : (
              <div className="mt-4 space-y-4">
                {overview.recentOrders.map((order) => (
                  <div key={order.orderId} className="rounded-lg border border-border bg-surface-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-foreground">{ui.dashboardStudent.orderPrefix} {order.orderNumber}</p>
                        <p className="text-sm text-muted-foreground">{order.primaryCourseTitle}</p>
                      </div>
                      <Badge tone="neutral">{getLocalizedStatusLabel(locale, order.status)}</Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.16em] text-muted-foreground/70">
                      <span>{order.itemCount} {order.itemCount === 1 ? ui.dashboardStudent.itemLabel : ui.dashboardStudent.itemLabelPlural}</span>
                      <span>{formatLocalizedDate(order.createdAt, locale)}</span>
                    </div>
                    <p className="mt-3 text-sm font-bold text-brand-700">{formatIqdMinor(order.totalMinor, locale)}</p>
                    {refundableOrderIds.has(order.orderId) ? (
                      <form action={requestRefundAction} className="mt-4 space-y-3 rounded-lg border border-border bg-surface/70 p-3">
                        <input type="hidden" name="orderId" value={order.orderId} />
                        <input
                          name="reason"
                          required
                          placeholder={ui.dashboardStudent.requestRefundPlaceholder}
                          className="w-full rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-brand-500"
                        />
                        <Button type="submit" variant="secondary">{ui.dashboardStudent.requestRefundButton}</Button>
                      </form>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent>
            <h3 className="font-display text-2xl font-bold text-foreground">{ui.dashboardStudent.sectionRecentRefunds}</h3>
            {overview.recentRefunds.length === 0 ? (
              <p className="mt-4 text-sm leading-7 text-muted-foreground">{ui.dashboardStudent.emptyRecentRefunds}</p>
            ) : (
              <div className="mt-4 space-y-4">
                {overview.recentRefunds.map((refund) => (
                  <div key={refund.refundId} className="rounded-lg border border-border bg-surface-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-foreground">{ui.dashboardStudent.orderPrefix} {refund.orderNumber}</p>
                        <p className="text-sm text-muted-foreground">{refund.reason}</p>
                      </div>
                      <Badge tone="neutral">{getLocalizedStatusLabel(locale, refund.status)}</Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.16em] text-muted-foreground/70">
                      <span>{formatLocalizedDate(refund.createdAt, locale)}</span>
                    </div>
                    <p className="mt-3 text-sm font-bold text-brand-700">{formatIqdMinor(refund.amountMinor, locale)}</p>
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
