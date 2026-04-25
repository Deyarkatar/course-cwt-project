import { notFound } from 'next/navigation';

import { SiteShell } from '@/components/layout/site-shell';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { formatIqdMinor } from '@/lib/domain/finance';
import { getLocalizedStatusLabel } from '@/features/localization/status-labels';
import { getUiCopy } from '@/features/localization/ui-copy';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';
import { requireCurrentUserForLocale } from '@/lib/server/auth';
import { getCheckoutStatusSnapshot } from '@/features/payments/service';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = getUiCopy(locale);

  return buildLocalizedPageMetadata({
    locale,
    pathname: '/payment/success',
    title: ui.paymentSuccess.eyebrow,
    description: ui.paymentSuccess.pendingDescription,
    noIndex: true
  });
}

export default async function PaymentSuccessPage({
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

  const isVerifiedSuccess = status.payment?.status === 'CAPTURED' && status.orderStatus === 'PAID';

  return (
    <SiteShell locale={locale} compact>
      <div className="space-y-6">
        <PageHeader
          eyebrow={ui.paymentSuccess.eyebrow}
          title={isVerifiedSuccess ? ui.paymentSuccess.verifiedTitle : ui.paymentSuccess.pendingTitle}
          description={
            isVerifiedSuccess
              ? ui.paymentSuccess.verifiedDescription
              : ui.paymentSuccess.pendingDescription
          }
        />

        <Card>
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge tone={isVerifiedSuccess ? 'success' : 'warning'}>
                {getLocalizedStatusLabel(locale, status.payment?.status ?? 'CREATED')}
              </Badge>
              <p className="text-sm font-semibold text-foreground">{formatIqdMinor(status.totalMinor, locale)}</p>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">{ui.paymentSuccess.orderLabel} {status.orderNumber}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href={buildLocalizedPath(locale, '/dashboard/student')} variant="primary">
                {ui.paymentSuccess.goToDashboard}
              </ButtonLink>
              <ButtonLink href={buildLocalizedPath(locale, `/checkout/${status.orderNumber}`)} variant="secondary">
                {ui.paymentSuccess.viewCheckoutStatus}
              </ButtonLink>
            </div>
          </CardContent>
        </Card>
      </div>
    </SiteShell>
  );
}
