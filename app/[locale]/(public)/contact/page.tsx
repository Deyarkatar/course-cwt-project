import type { Metadata } from 'next';

import { SiteShell } from '@/components/layout/site-shell';
import { Badge } from '@/components/ui/badge';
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
    pathname: '/contact',
    title: ui.publicPages.contact.title,
    description: ui.publicPages.contact.description
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const copy = ui.publicPages.contact;
  const supportEmail = process.env.SUPPORT_EMAIL?.trim();

  return (
    <SiteShell locale={locale}>
      <div className="space-y-8">
        <PageHeader
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
          actions={
            <>
              <ButtonLink href={buildLocalizedPath(locale, '/faq')}>Read the FAQ</ButtonLink>
              <ButtonLink href={buildLocalizedPath(locale, '/apply-to-teach')} variant="secondary">
                Apply to teach
              </ButtonLink>
            </>
          }
        />

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <Card>
            <CardContent>
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone="brand">Staging ready</Badge>
                <Badge tone="neutral">Locale aware</Badge>
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold text-foreground">{copy.support.heading}</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{copy.support.body}</p>
              <div className="mt-6 rounded-lg border border-border bg-muted/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground/70">{copy.support.label}</p>
                {supportEmail ? (
                  <a className="mt-2 inline-flex text-sm font-semibold text-brand-700 hover:text-brand-800" href={`mailto:${supportEmail}`}>
                    {supportEmail}
                  </a>
                ) : (
                  <p className="mt-2 text-sm font-semibold text-foreground">{copy.support.fallback}</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="font-display text-2xl font-semibold text-foreground">Review note</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{copy.support.note}</p>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                Account, course, payment, and policy questions can also be routed through the public FAQ while staging is being prepared.
              </p>
              <div className="mt-6">
                <ButtonLink href={buildLocalizedPath(locale, '/terms')} variant="secondary">
                  View terms
                </ButtonLink>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </SiteShell>
  );
}
