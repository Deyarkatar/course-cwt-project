import { notFound, redirect } from 'next/navigation';

import { SiteShell } from '@/components/layout/site-shell';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { formatIqdMinor } from '@/lib/domain/finance';
import { getLocalizedStatusLabel } from '@/features/localization/status-labels';
import { getUiCopy } from '@/features/localization/ui-copy';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';
import { requireCurrentUserForLocale } from '@/lib/server/auth';
import { createPaymentCheckoutAction } from '@/features/payments/actions';
import { getCheckoutStatusSnapshot } from '@/features/payments/service';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = getUiCopy(locale);

  return buildLocalizedPageMetadata({
    locale,
    pathname: '/payment/failure',
    title: ui.paymentFailure.eyebrow,
    description: ui.paymentFailure.failureDescription,
    noIndex: true
  });
}

export default async function PaymentFailurePage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const resolvedSearchParams = await searchParams;
  const orderNumber = typeof resolvedSearchParams.orderNumber === 'string' ? resolvedSearchParams.orderNumber : null;
  const currentUser = await requireCurrentUserForLocale(locale);

  if (!orderNumber) {
    notFound();
  }

  const status = await getCheckoutStatusSnapshot({
    orderNumber,
    userId: currentUser.id
  });

  if (!status) {
    notFound();
  }

  const paymentStatus = status.payment?.status ?? 'CREATED';
  const isFailure = paymentStatus === 'FAILED' || paymentStatus === 'EXPIRED' || paymentStatus === 'CHARGEBACK';
  const isRecovered = paymentStatus === 'CAPTURED' && status.orderStatus === 'PAID';

  async function retryCheckout(formData: FormData) {
    'use server';

    const courseRevisionId = formData.get('courseRevisionId');

    if (typeof courseRevisionId !== 'string' || !courseRevisionId.trim()) {
      throw new Error('courseRevisionId is required to retry checkout.');
    }

    const checkout = await createPaymentCheckoutAction({
      courseRevisionId: courseRevisionId.trim(),
      locale
    });

    redirect(checkout.redirectUrl as never);
  }

  return (
    <SiteShell locale={locale} compact>
      <div className="space-y-6">
        <PageHeader
          eyebrow={ui.paymentFailure.eyebrow}
          title={isRecovered ? ui.paymentFailure.recoveredTitle : ui.paymentFailure.failureTitle}
          description={
            isRecovered
              ? ui.paymentFailure.recoveredDescription
              : ui.paymentFailure.failureDescription
          }
        />

        <Card>
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge tone={isFailure ? 'warning' : isRecovered ? 'success' : 'neutral'}>
                {getLocalizedStatusLabel(locale, paymentStatus)}
              </Badge>
              <p className="text-sm font-semibold text-foreground">{formatIqdMinor(status.totalMinor, locale)}</p>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">{ui.paymentFailure.orderLabel} {status.orderNumber}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              {!isRecovered && status.item ? (
                <form action={retryCheckout}>
                  <input type="hidden" name="courseRevisionId" value={status.item.courseRevisionId} />
                  <Button type="submit">{ui.paymentFailure.retryPayment}</Button>
                </form>
              ) : null}
              <ButtonLink href={buildLocalizedPath(locale, `/checkout/${status.orderNumber}`)} variant="secondary">
                {ui.paymentFailure.viewCheckoutStatus}
              </ButtonLink>
              <ButtonLink href={buildLocalizedPath(locale, '/courses')} variant="secondary">
                {ui.paymentFailure.backToCatalog}
              </ButtonLink>
            </div>
          </CardContent>
        </Card>
      </div>
    </SiteShell>
  );
}
