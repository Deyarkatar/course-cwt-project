import type { Metadata } from 'next';

import { SiteShell } from '@/components/layout/site-shell';
import { ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { getUiCopy } from '@/features/localization/ui-copy';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = getUiCopy(locale);

  return buildLocalizedPageMetadata({
    locale,
    pathname: '/how-it-works',
    title: ui.publicPages.howItWorks.title,
    description: ui.publicPages.howItWorks.description
  });
}

export default async function HowItWorksPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const copy = ui.publicPages.howItWorks;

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

        <div className="grid gap-5 lg:grid-cols-2">
          {[
            copy.studentFlow,
            copy.instructorFlow,
            copy.approvalFlow,
            copy.paymentFlow
          ].map((section) => (
            <Card key={section.heading} className="h-full">
              <CardContent>
                <h2 className="font-display text-2xl font-semibold text-foreground">{section.heading}</h2>
                <ol className="mt-4 space-y-3 ps-5 text-sm leading-7 text-muted-foreground list-decimal">
                  {section.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
