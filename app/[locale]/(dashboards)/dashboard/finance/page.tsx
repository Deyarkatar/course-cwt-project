import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { getMessages } from '@/features/localization/messages';
import { getLocalizedStatusLabel } from '@/features/localization/status-labels';
import { getUiCopy } from '@/features/localization/ui-copy';
import { type Locale } from '@/lib/localization/locales';
import { formatLocalizedDate } from '@/lib/domain/dates';
import { requireDashboardUserForLocale } from '@/lib/server/auth';
import { formatIqdMinor } from '@/lib/domain/finance';
import { getFinanceDashboardOverview } from '@/features/dashboard/finance/queries';
import {
  createManualPayoutSettlementAction,
  createPayoutBatchFromAvailableAction,
  failPayoutSettlementAction,
  markPayoutSettlementSentAction,
  retryPayoutSettlementAction,
  runPayoutReleaseCycleAction,
  settlePayoutSettlementAction
} from '@/features/finance/actions';
import { processRefundSettlementAction, reviewRefundAction } from '@/features/refunds/actions';

export default async function FinanceDashboardPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const ui = getUiCopy(locale);
  const currentUser = await requireDashboardUserForLocale(locale, 'finance');
  const overview = await getFinanceDashboardOverview(locale);

  return (
    <DashboardShell
      locale={locale}
      roleLabel={messages.dashboard.finance}
      userDisplayName={currentUser.fullName}
      title={ui.dashboardFinance.title}
      description={ui.dashboardFinance.description}
      navigation={[{ href: '/dashboard/finance', label: ui.dashboardFinance.overviewNav }]}
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[
          [ui.dashboardFinance.statHeldPayableBalance, formatIqdMinor(overview.heldPayableBalanceMinor, locale), 'brand'],
          [ui.dashboardFinance.statAvailablePayableBalance, formatIqdMinor(overview.availablePayableBalanceMinor, locale), 'success'],
          [ui.dashboardFinance.statReservedPayableBalance, formatIqdMinor(overview.reservedPayableBalanceMinor, locale), 'neutral'],
          [ui.dashboardFinance.statNegativeBalance, formatIqdMinor(overview.negativeBalanceMinor, locale), 'warning'],
          [ui.dashboardFinance.statQueuedSettlements, String(overview.queuedSettlements), 'warning'],
          [ui.dashboardFinance.statFinanceAttention, String(overview.financeAttentionCount), 'warning'],
          [ui.dashboardFinance.statCompletedSettlements, String(overview.completedSettlements), 'success'],
          [ui.dashboardFinance.statNegativeInstructors, String(overview.instructorsWithNegativeBalanceCount), 'warning']
        ].map(([label, value, tone]) => (
          <Card key={label}>
            <CardContent>
              <Badge tone={tone as 'success' | 'brand' | 'warning' | 'neutral'}>{label}</Badge>
              <p className="mt-4 font-display text-4xl font-semibold text-foreground">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-5">
        <CardContent>
          <h3 className="font-semibold text-foreground">{ui.dashboardFinance.sectionFinanceOperations}</h3>
          <div className="mt-4 flex flex-wrap gap-3">
            <form action={runPayoutReleaseCycleAction}>
              <Button type="submit">{ui.dashboardFinance.runHoldReleaseAndBatch}</Button>
            </form>
            <form action={createPayoutBatchFromAvailableAction}>
              <input type="hidden" name="currencyCode" value="IQD" />
              <Button type="submit" variant="secondary">{ui.dashboardFinance.createBatchFromAvailable}</Button>
            </form>
          </div>
          <form action={createManualPayoutSettlementAction} className="mt-4 grid gap-3 rounded-lg border border-border bg-surface-soft/60 p-3 md:grid-cols-4">
            <input type="hidden" name="currencyCode" value="IQD" />
            <input
              name="instructorProfileId"
              required
              placeholder={ui.dashboardFinance.manualInstructorProfilePlaceholder}
              className="rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none focus:border-brand-500 md:col-span-2"
            />
            <input
              name="amountMinor"
              type="number"
              min={1}
              placeholder={ui.dashboardFinance.manualAmountPlaceholder}
              className="rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm text-foreground outline-none focus:border-brand-500"
            />
            <Button type="submit" variant="secondary">{ui.dashboardFinance.createManualSettlement}</Button>
          </form>
          <p className="mt-3 text-sm text-muted-foreground">
            {ui.dashboardFinance.restrictedNotice}
          </p>
        </CardContent>
      </Card>

      {overview.negativeBalanceMinor > 0 ? (
        <Card className="mt-5 border-brand-500/35 bg-brand-500/10">
          <CardContent>
            <p className="text-sm leading-6 text-brand-700">
              {ui.dashboardFinance.negativeBalanceNotice}: {formatIqdMinor(overview.negativeBalanceMinor, locale)}. {ui.dashboardFinance.negativeBalanceOffsetNotice}
            </p>
          </CardContent>
        </Card>
      ) : null}

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card>
          <CardContent>
            <h3 className="font-semibold text-foreground">{ui.dashboardFinance.sectionPaymentStates}</h3>
            <div className="mt-4 space-y-3">
              {overview.paymentCounts.map((item) => (
                <div key={item.status} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm">
                  <span className="font-medium text-muted-foreground">{getLocalizedStatusLabel(locale, item.status)}</span>
                  <Badge tone="neutral">{item.count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h3 className="font-semibold text-foreground">{ui.dashboardFinance.sectionRefundStates}</h3>
            <div className="mt-4 space-y-3">
              {overview.refundCounts.map((item) => (
                <div key={item.status} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm">
                  <span className="font-medium text-muted-foreground">{getLocalizedStatusLabel(locale, item.status)}</span>
                  <Badge tone="neutral">{item.count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h3 className="font-semibold text-foreground">{ui.dashboardFinance.sectionPayoutBatchStates}</h3>
            <div className="mt-4 space-y-3">
              {overview.payoutBatchCounts.map((item) => (
                <div key={item.status} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-soft px-4 py-3 text-sm">
                  <span className="font-medium text-muted-foreground">{getLocalizedStatusLabel(locale, item.status)}</span>
                  <Badge tone="neutral">{item.count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardContent>
          <h3 className="font-semibold text-foreground">{ui.dashboardFinance.sectionRecentPayoutSettlements}</h3>
          {overview.recentPayoutSettlements.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{ui.dashboardFinance.emptyRecentPayoutSettlements}</p>
          ) : (
            <div className="mt-4 space-y-4">
              {overview.recentPayoutSettlements.map((settlement) => (
                <div key={settlement.settlementId} className="rounded-lg border border-border bg-surface-soft p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{settlement.instructorDisplayName}</p>
                      <p className="text-sm text-muted-foreground">{ui.dashboardFinance.batchLabel}: {settlement.batchNumber ?? ui.dashboardFinance.unbatchedLabel}</p>
                    </div>
                    <Badge tone="brand">{getLocalizedStatusLabel(locale, settlement.status)}</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground/70">
                    <span>{settlement.settledAt ? formatLocalizedDate(settlement.settledAt, locale) : ui.dashboardFinance.pendingLabel}</span>
                    <span>{settlement.currencyCode}</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-brand-800">{formatIqdMinor(settlement.amountMinor, locale)}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardContent>
            <h3 className="font-semibold text-foreground">{ui.dashboardFinance.sectionPendingRefundReview}</h3>
            {overview.pendingRefundReviews.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-muted-foreground">{ui.dashboardFinance.emptyPendingRefundReview}</p>
            ) : (
              <div className="mt-4 space-y-4">
                {overview.pendingRefundReviews.map((refund) => (
                  <div key={refund.refundId} className="rounded-lg border border-border bg-surface-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-foreground">{ui.dashboardFinance.orderPrefix} {refund.orderNumber}</p>
                        <p className="text-sm text-muted-foreground">{refund.studentName}</p>
                      </div>
                      <Badge tone="warning">{getLocalizedStatusLabel(locale, refund.status)}</Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{refund.reason}</p>
                    <p className="mt-2 text-sm font-semibold text-brand-800">{formatIqdMinor(refund.amountMinor, locale)}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {refund.status === 'REQUESTED' ? (
                        <>
                          <form action={reviewRefundAction}>
                            <input type="hidden" name="refundId" value={refund.refundId} />
                            <input type="hidden" name="decision" value="APPROVE" />
                            <Button type="submit" variant="secondary">{ui.dashboardFinance.approve}</Button>
                          </form>
                          <form action={reviewRefundAction}>
                            <input type="hidden" name="refundId" value={refund.refundId} />
                            <input type="hidden" name="decision" value="REJECT" />
                            <Button type="submit" variant="secondary">{ui.dashboardFinance.reject}</Button>
                          </form>
                        </>
                      ) : null}
                      {refund.status === 'APPROVED' || refund.status === 'PROCESSING' ? (
                        <form action={processRefundSettlementAction}>
                          <input type="hidden" name="refundId" value={refund.refundId} />
                          <Button type="submit">{ui.dashboardFinance.processSettlement}</Button>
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
            <h3 className="font-semibold text-foreground">{ui.dashboardFinance.sectionPendingSettlementActions}</h3>
            {overview.pendingSettlements.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-muted-foreground">{ui.dashboardFinance.emptyPendingSettlementActions}</p>
            ) : (
              <div className="mt-4 space-y-4">
                {overview.pendingSettlements.map((settlement) => (
                  <div key={settlement.settlementId} className="rounded-lg border border-border bg-surface-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-foreground">{settlement.instructorDisplayName}</p>
                        <p className="text-sm text-muted-foreground">{settlement.batchNumber ?? ui.dashboardFinance.manualSettlementLabel}</p>
                      </div>
                      <Badge tone="brand">{getLocalizedStatusLabel(locale, settlement.status)}</Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{ui.dashboardFinance.proofRecordsLabel}: {settlement.proofCount}</p>
                    <p className="mt-2 text-sm font-semibold text-brand-800">{formatIqdMinor(settlement.amountMinor, locale)}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {settlement.status === 'QUEUED' ? (
                        <form action={markPayoutSettlementSentAction}>
                          <input type="hidden" name="settlementId" value={settlement.settlementId} />
                          <Button type="submit" variant="secondary">{ui.dashboardFinance.markSent}</Button>
                        </form>
                      ) : null}
                      {settlement.status === 'PROCESSING' ? (
                        <form action={settlePayoutSettlementAction}>
                          <input type="hidden" name="settlementId" value={settlement.settlementId} />
                          <Button type="submit">{ui.dashboardFinance.markSettled}</Button>
                        </form>
                      ) : null}
                      <form action={failPayoutSettlementAction}>
                        <input type="hidden" name="settlementId" value={settlement.settlementId} />
                        <input type="hidden" name="failureReason" value="Marked failed by finance review." />
                        <Button type="submit" variant="secondary">{ui.dashboardFinance.fail}</Button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardContent>
          <h3 className="font-semibold text-foreground">{ui.dashboardFinance.sectionRecentPayoutItemActivity}</h3>
          {overview.recentPayoutItems.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{ui.dashboardFinance.emptyRecentPayoutItemActivity}</p>
          ) : (
            <div className="mt-4 space-y-4">
              {overview.recentPayoutItems.map((item) => (
                <div key={item.payoutItemId} className="rounded-lg border border-border bg-surface-soft p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{item.instructorDisplayName}</p>
                      <p className="text-sm text-muted-foreground">{item.batchNumber}</p>
                    </div>
                    <Badge tone={item.status === 'FAILED' ? 'warning' : item.status === 'SETTLED' ? 'success' : 'neutral'}>
                      {getLocalizedStatusLabel(locale, item.status)}
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground/70">
                    <span>{formatLocalizedDate(item.updatedAt, locale)}</span>
                    <span>{ui.dashboardFinance.settlementLabel} {item.settlementId ?? ui.dashboardFinance.unlinkedLabel}</span>
                  </div>
                  {item.failureReason ? <p className="mt-2 text-sm text-brand-700">{item.failureReason}</p> : null}
                  <p className="mt-3 text-sm font-semibold text-brand-800">{formatIqdMinor(item.amountMinor, locale)}</p>
                  {item.status === 'FAILED' || item.status === 'REVERSED' ? (
                    <form action={retryPayoutSettlementAction} className="mt-3">
                      <input type="hidden" name="settlementId" value={item.settlementId ?? ''} />
                      <Button type="submit" variant="secondary" disabled={!item.settlementId}>{ui.dashboardFinance.retrySettlement}</Button>
                    </form>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
