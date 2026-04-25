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
    pathname: '/about',
    title: ui.publicPages.about.title,
    description: ui.publicPages.about.description
  });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const aboutCopy = ui.publicPages.about;

  return (
    <SiteShell locale={locale}>
      <div className="space-y-8">
        <PageHeader
          eyebrow={aboutCopy.eyebrow}
          title={aboutCopy.title}
          description={aboutCopy.description}
          actions={
            <>
              <ButtonLink href={buildLocalizedPath(locale, '/courses')}>Browse courses</ButtonLink>
              <ButtonLink href={buildLocalizedPath(locale, '/apply-to-teach')} variant="secondary">
                Teach with us
              </ButtonLink>
            </>
          }
        />

        <div className="grid gap-5 md:grid-cols-3">
          {[aboutCopy.mission, aboutCopy.region, aboutCopy.qualityControl].map((section) => (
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
