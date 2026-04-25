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
import { getAdminDashboardOverview } from '@/features/dashboard/admin/queries';
import {
  approveInstructorApplicationAction,
  rejectInstructorApplicationAction
} from '@/features/instructors/actions';
import {
  approveCourseRevisionAction,
  archiveCourseAction,
  publishCourseRevisionAction,
  rejectCourseRevisionAction,
  requestCourseRevisionChangesAction,
  resumeSuspendedCourseAction,
  startCourseReviewAction,
  suspendCourseAction
} from '@/features/revisioning/actions';

export default async function AdminDashboardPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const ui = getUiCopy(locale);
  const currentUser = await requireDashboardUserForLocale(locale, 'admin');
  const overview = await getAdminDashboardOverview(locale);

  return (
    <DashboardShell
      locale={locale}
      roleLabel={messages.dashboard.admin}
      userDisplayName={currentUser.fullName}
      title={ui.dashboardAdmin.title}
      description={ui.dashboardAdmin.description}
      navigation={[{ href: '/dashboard/admin', label: ui.dashboardAdmin.overviewNav }]}
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[
          [ui.dashboardAdmin.statPendingInstructorApplications, String(overview.pendingInstructorApplications), 'warning'],
          [ui.dashboardAdmin.statRevisionsAwaitingReview, String(overview.revisionsAwaitingReview), 'brand'],
          [ui.dashboardAdmin.statApprovedNotPublished, String(overview.approvedNotPublishedCourses), 'success']
        ].map(([label, value, tone]) => (
          <Card key={label}>
            <CardContent>
              <Badge tone={tone as 'success' | 'brand' | 'warning'}>{label}</Badge>
              <p className="mt-4 font-display text-4xl font-semibold text-foreground">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-5">
        <CardContent>
          <h3 className="font-semibold text-foreground">{ui.dashboardAdmin.sectionInstructorApplications}</h3>
          {overview.pendingInstructorApplicationItems.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{ui.dashboardAdmin.emptyInstructorApplications}</p>
          ) : (
            <div className="mt-4 space-y-4">
              {overview.pendingInstructorApplicationItems.map((item) => (
                <div key={item.applicationId} className="rounded-lg border border-border bg-surface-soft p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{item.displayName}</p>
                      <p className="text-sm text-muted-foreground">
                        {ui.dashboardAdmin.applicantLabel}: {item.applicantName} ({item.applicantEmail})
                      </p>
                    </div>
                    <Badge tone="warning">{formatLocalizedDate(item.submittedAt, locale)}</Badge>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.bio}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.18em] text-muted-foreground/70">
                    {ui.dashboardAdmin.specialtiesLabel}: {item.specialties.join(', ')}
                  </p>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    <form action={approveInstructorApplicationAction} className="rounded-lg border border-border p-3">
                      <input type="hidden" name="applicationId" value={item.applicationId} />
                      <Button type="submit">{ui.dashboardAdmin.approveInstructorApplication}</Button>
                    </form>
                    <form action={rejectInstructorApplicationAction} className="space-y-3 rounded-lg border border-border p-3">
                      <input type="hidden" name="applicationId" value={item.applicationId} />
                      <textarea
                        name="rejectionReason"
                        rows={3}
                        required
                        placeholder={ui.dashboardAdmin.rejectionReasonPlaceholder}
                        className="w-full rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none ring-0 focus:border-brand-500"
                      />
                      <Button type="submit" variant="secondary">{ui.dashboardAdmin.rejectInstructorApplication}</Button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-5">
        <CardContent>
          <h3 className="font-semibold text-foreground">{ui.dashboardAdmin.sectionRevisionQueue}</h3>
          {overview.recentRevisionQueueItems.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{ui.dashboardAdmin.emptyRevisionQueue}</p>
          ) : (
            <div className="mt-4 space-y-4">
              {overview.recentRevisionQueueItems.map((item) => (
                <div key={item.revisionId} className="rounded-lg border border-border bg-surface-soft p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{item.courseTitle}</p>
                      <p className="text-sm text-muted-foreground">{ui.dashboardAdmin.courseStatusLabel}: {getLocalizedStatusLabel(locale, item.courseStatus)}</p>
                    </div>
                    <Badge tone={item.status === 'APPROVED' ? 'success' : item.status === 'UNDER_REVIEW' ? 'warning' : 'brand'}>
                      {getLocalizedStatusLabel(locale, item.status)}
                    </Badge>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground/70">
                    <span>{item.submittedAt ? formatLocalizedDate(item.submittedAt, locale) : ui.dashboardAdmin.pendingSubmission}</span>
                    <span>{item.reviewedAt ? formatLocalizedDate(item.reviewedAt, locale) : ui.dashboardAdmin.notReviewed}</span>
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {item.status === 'SUBMITTED' ? (
                      <form action={startCourseReviewAction} className="space-y-3 rounded-lg border border-border p-3">
                        <input type="hidden" name="revisionId" value={item.revisionId} />
                        <p className="text-sm font-medium text-foreground">{ui.dashboardAdmin.startReview}</p>
                        <Button type="submit" variant="secondary">{ui.dashboardAdmin.moveToReview}</Button>
                      </form>
                    ) : null}

                    {item.status === 'UNDER_REVIEW' ? (
                      <>
                        <form action={requestCourseRevisionChangesAction} className="space-y-3 rounded-lg border border-border p-3">
                          <input type="hidden" name="revisionId" value={item.revisionId} />
                          <p className="text-sm font-medium text-foreground">{ui.dashboardAdmin.requestChanges}</p>
                          <textarea name="notes" rows={3} required placeholder={ui.dashboardAdmin.requestChangesPlaceholder} className="w-full rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                          <Button type="submit" variant="secondary">{ui.dashboardAdmin.sendBack}</Button>
                        </form>

                        <form action={approveCourseRevisionAction} className="space-y-3 rounded-lg border border-border p-3">
                          <input type="hidden" name="revisionId" value={item.revisionId} />
                          <p className="text-sm font-medium text-foreground">{ui.dashboardAdmin.approve}</p>
                          <input name="notes" type="text" placeholder={ui.dashboardAdmin.approvalNotePlaceholder} className="w-full rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                          <Button type="submit">{ui.dashboardAdmin.approve}</Button>
                        </form>

                        <form action={rejectCourseRevisionAction} className="space-y-3 rounded-lg border border-border p-3">
                          <input type="hidden" name="revisionId" value={item.revisionId} />
                          <p className="text-sm font-medium text-foreground">{ui.dashboardAdmin.reject}</p>
                          <textarea name="notes" rows={3} required placeholder={ui.dashboardAdmin.rejectPlaceholder} className="w-full rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                          <Button type="submit" variant="secondary">{ui.dashboardAdmin.reject}</Button>
                        </form>
                      </>
                    ) : null}

                    {item.status === 'APPROVED' ? (
                      <form action={publishCourseRevisionAction} className="space-y-3 rounded-lg border border-border p-3">
                        <input type="hidden" name="revisionId" value={item.revisionId} />
                        <p className="text-sm font-medium text-foreground">{ui.dashboardAdmin.publish}</p>
                        <input name="publicationReason" type="text" placeholder={ui.dashboardAdmin.publicationNotePlaceholder} className="w-full rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                        <Button type="submit">{ui.dashboardAdmin.publish}</Button>
                      </form>
                    ) : null}

                    {item.courseStatus === 'ACTIVE' ? (
                      <>
                        <form action={suspendCourseAction} className="space-y-3 rounded-lg border border-border p-3">
                          <input type="hidden" name="courseId" value={item.courseId} />
                          <p className="text-sm font-medium text-foreground">{ui.dashboardAdmin.suspendCourse}</p>
                          <textarea name="reason" rows={3} required placeholder={ui.dashboardAdmin.suspendReasonPlaceholder} className="w-full rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                          <Button type="submit" variant="secondary">{ui.dashboardAdmin.suspend}</Button>
                        </form>

                        <form action={archiveCourseAction} className="space-y-3 rounded-lg border border-border p-3">
                          <input type="hidden" name="courseId" value={item.courseId} />
                          <p className="text-sm font-medium text-foreground">{ui.dashboardAdmin.archiveCourse}</p>
                          <textarea name="reason" rows={3} required placeholder={ui.dashboardAdmin.archiveReasonPlaceholder} className="w-full rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                          <Button type="submit" variant="secondary">{ui.dashboardAdmin.archive}</Button>
                        </form>
                      </>
                    ) : null}

                    {item.courseStatus === 'SUSPENDED' ? (
                      <form action={resumeSuspendedCourseAction} className="space-y-3 rounded-lg border border-border p-3">
                        <input type="hidden" name="courseId" value={item.courseId} />
                        <p className="text-sm font-medium text-foreground">{ui.dashboardAdmin.resumeCourse}</p>
                        <textarea name="reason" rows={3} required placeholder={ui.dashboardAdmin.resumeReasonPlaceholder} className="w-full rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none ring-0 focus:border-brand-500" />
                        <Button type="submit">{ui.dashboardAdmin.resume}</Button>
                      </form>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-5">
        <CardContent>
          <h3 className="font-semibold text-foreground">{ui.dashboardAdmin.sectionRecentModerationActivity}</h3>
          {overview.recentModerationActivity.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{ui.dashboardAdmin.emptyRecentModerationActivity}</p>
          ) : (
            <div className="mt-4 space-y-4">
              {overview.recentModerationActivity.map((activity) => (
                <div key={`${activity.kind}-${activity.title}-${activity.occurredAt.toISOString()}`} className="rounded-lg border border-border bg-surface-soft p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{activity.title}</p>
                      <p className="text-sm text-muted-foreground">{activity.actorName ?? ui.dashboardAdmin.systemActor}</p>
                    </div>
                    <Badge tone={activity.kind === 'INSTRUCTOR_APPLICATION' ? 'brand' : 'warning'}>
                      {getLocalizedStatusLabel(locale, activity.kind)}
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground/70">
                    <span>{ui.dashboardAdmin.statusLabel}: {getLocalizedStatusLabel(locale, activity.status)}</span>
                    <span>{formatLocalizedDate(activity.occurredAt, locale)}</span>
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
