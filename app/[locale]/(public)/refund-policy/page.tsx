import type { Metadata } from 'next';

import { SiteShell } from '@/components/layout/site-shell';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { getUiCopy } from '@/features/localization/ui-copy';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';

function parsePositiveInteger(value: string | undefined, fallback: number): number {
  const parsedValue = Number(value ?? `${fallback}`);
  return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : fallback;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = getUiCopy(locale);

  return buildLocalizedPageMetadata({
    locale,
    pathname: '/refund-policy',
    title: ui.publicPages.refundPolicy.title,
    description: ui.publicPages.refundPolicy.description
  });
}

export default async function RefundPolicyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const copy = ui.publicPages.refundPolicy;
  const refundWindowDays = parsePositiveInteger(process.env.REFUND_WINDOW_DAYS, 7);
  const consumptionLimitPercent = parsePositiveInteger(process.env.REFUND_CONSUMPTION_LIMIT_PERCENT, 25);

  return (
    <SiteShell locale={locale}>
      <div className="space-y-8">
        <PageHeader
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
          actions={
            <>
              <ButtonLink href={buildLocalizedPath(locale, '/contact')}>Contact support</ButtonLink>
              <ButtonLink href={buildLocalizedPath(locale, '/faq')} variant="secondary">
                Read the FAQ
              </ButtonLink>
            </>
          }
        />

        <Card className="border-brand-500/35 bg-brand-500/10/70">
          <CardContent>
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="warning">Legal review required</Badge>
              <Badge tone="brand">{refundWindowDays} day window</Badge>
              <Badge tone="neutral">{consumptionLimitPercent}% consumption threshold</Badge>
            </div>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">{copy.legalNotice}</p>
          </CardContent>
        </Card>

        <div className="grid gap-5 lg:grid-cols-2">
          {copy.sections.map((section) => (
            <Card key={section.heading} className="h-full">
              <CardContent>
                <h2 className="font-display text-2xl font-semibold text-foreground">{section.heading}</h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{section.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
