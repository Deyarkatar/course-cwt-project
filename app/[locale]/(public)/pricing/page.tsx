import type { Metadata } from 'next';

import { SiteShell } from '@/components/layout/site-shell';
import { ButtonLink } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { getUiCopy } from '@/features/localization/ui-copy';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';

function getPayoutHoldDays(): number {
  const parsedValue = Number(process.env.PAYOUT_HOLD_DAYS ?? '14');
  return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : 14;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = getUiCopy(locale);

  return buildLocalizedPageMetadata({
    locale,
    pathname: '/pricing',
    title: ui.publicPages.pricing.title,
    description: ui.publicPages.pricing.description
  });
}

export default async function PricingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const copy = ui.publicPages.pricing;
  const payoutHoldDays = getPayoutHoldDays();

  return (
    <SiteShell locale={locale}>
      <div className="space-y-8">
        <PageHeader
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
          actions={
            <>
              <ButtonLink href={buildLocalizedPath(locale, '/courses')}>Browse courses</ButtonLink>
              <ButtonLink href={buildLocalizedPath(locale, '/apply-to-teach')} variant="secondary">
                Apply to teach
              </ButtonLink>
            </>
          }
        />

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <Card className="h-full">
            <CardContent>
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone="brand">30% platform</Badge>
                <Badge tone="success">70% instructor</Badge>
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold text-foreground">{copy.commissionSplit.heading}</h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-muted-foreground">
                <p>
                  <strong>{copy.commissionSplit.platformShareLabel}:</strong> {copy.commissionSplit.platformShareBody}
                </p>
                <p>
                  <strong>{copy.commissionSplit.instructorShareLabel}:</strong> {copy.commissionSplit.instructorShareBody}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="h-full">
            <CardContent>
              <h2 className="font-display text-2xl font-semibold text-foreground">{copy.studentPayment.heading}</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{copy.studentPayment.body}</p>
              <div className="mt-6 rounded-lg border border-border bg-muted/50 p-4">
                <h3 className="font-semibold text-foreground">{copy.payoutTiming.heading}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{copy.payoutTiming.body}</p>
                <p className="mt-3 text-xs uppercase tracking-[0.18em] text-muted-foreground/70">
                  Default hold period: {payoutHoldDays} days
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </SiteShell>
  );
}
