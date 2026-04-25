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

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; orderNumber: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = getUiCopy(locale);

  return buildLocalizedPageMetadata({
    locale,
    pathname: '/checkout',
    title: ui.checkout.titlePrefix,
    description: ui.checkout.description,
    noIndex: true
  });
}

function mapCheckoutTone(paymentStatus: string): 'success' | 'warning' | 'neutral' {
  if (paymentStatus === 'CAPTURED') {
    return 'success';
  }

  if (paymentStatus === 'FAILED' || paymentStatus === 'EXPIRED' || paymentStatus === 'CHARGEBACK') {
    return 'warning';
  }

  return 'neutral';
}

export default async function CheckoutStatusPage({
  params
}: {
  params: Promise<{
    locale: Locale;
    orderNumber: string;
  }>;
}) {
  const { locale, orderNumber } = await params;
  const ui = getUiCopy(locale);
  const currentUser = await requireCurrentUserForLocale(locale);
  const status = await getCheckoutStatusSnapshot({
    orderNumber,
    userId: currentUser.id
  });

  if (!status) {
    notFound();
  }

  const paymentStatus = status.payment?.status ?? 'CREATED';
  const isPaid = paymentStatus === 'CAPTURED' && status.orderStatus === 'PAID';
  const isFailed = paymentStatus === 'FAILED' || paymentStatus === 'EXPIRED' || paymentStatus === 'CHARGEBACK';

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
          eyebrow={ui.checkout.eyebrow}
          title={`${ui.checkout.titlePrefix} ${status.orderNumber}`}
          description={ui.checkout.description}
          actions={<ButtonLink href={buildLocalizedPath(locale, '/courses')} variant="secondary">{ui.checkout.backToCatalog}</ButtonLink>}
        />

        <Card>
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge tone={mapCheckoutTone(paymentStatus)}>{getLocalizedStatusLabel(locale, paymentStatus)}</Badge>
              <p className="text-sm font-semibold text-foreground">{formatIqdMinor(status.totalMinor, locale)}</p>
            </div>

            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <p>{ui.checkout.orderStateLabel}: {getLocalizedStatusLabel(locale, status.orderStatus)}</p>
              <p>{ui.checkout.providerLabel}: {status.payment?.providerCode ?? ui.courses.notAvailable}</p>
              <p>{ui.checkout.referenceLabel}: {status.payment?.providerReference ?? ui.courses.notAvailable}</p>
            </div>

            {isPaid ? (
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href={buildLocalizedPath(locale, `/payment/success?orderNumber=${encodeURIComponent(status.orderNumber)}`)} variant="primary">
                  {ui.checkout.viewSuccess}
                </ButtonLink>
                <ButtonLink href={buildLocalizedPath(locale, '/dashboard/student')} variant="secondary">
                  {ui.checkout.goToDashboard}
                </ButtonLink>
              </div>
            ) : null}

            {isFailed ? (
              <div className="mt-6 flex flex-wrap gap-3">
                {status.item ? (
                  <form action={retryCheckout}>
                    <input type="hidden" name="courseRevisionId" value={status.item.courseRevisionId} />
                    <Button type="submit">{ui.checkout.retryPayment}</Button>
                  </form>
                ) : null}
                <ButtonLink href={buildLocalizedPath(locale, `/payment/failure?orderNumber=${encodeURIComponent(status.orderNumber)}`)} variant="secondary">
                  {ui.checkout.viewFailureDetails}
                </ButtonLink>
              </div>
            ) : null}

            {!isPaid && !isFailed ? (
              <div className="mt-6 flex flex-wrap gap-3">
                {status.item ? (
                  <form action={retryCheckout}>
                    <input type="hidden" name="courseRevisionId" value={status.item.courseRevisionId} />
                    <Button type="submit" variant="secondary">{ui.checkout.startNewSession}</Button>
                  </form>
                ) : null}
                <p className="text-sm text-muted-foreground">{ui.checkout.pendingMessage}</p>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </SiteShell>
  );
}
