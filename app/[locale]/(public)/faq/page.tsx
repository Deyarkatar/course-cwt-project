import type { Metadata } from 'next';

import { SiteShell } from '@/components/layout/site-shell';
import { ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { getUiCopy } from '@/features/localization/ui-copy';
import { buildLocalizedPageMetadata } from '@/lib/localization/metadata';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';

function QuestionList({ title, items }: { title: string; items: Array<{ question: string; answer: string }> }) {
  return (
    <Card className="h-full">
      <CardContent>
        <h2 className="font-display text-2xl font-semibold text-foreground">{title}</h2>
        <div className="mt-4 space-y-4">
          {items.map((item) => (
            <div key={item.question} className="rounded-lg border border-border bg-muted/40 p-4">
              <h3 className="font-semibold text-foreground">{item.question}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.answer}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = getUiCopy(locale);

  return buildLocalizedPageMetadata({
    locale,
    pathname: '/faq',
    title: ui.publicPages.faq.title,
    description: ui.publicPages.faq.description
  });
}

export default async function FaqPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const copy = ui.publicPages.faq;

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
              <ButtonLink href={buildLocalizedPath(locale, '/apply-to-teach')} variant="secondary">
                Apply to teach
              </ButtonLink>
            </>
          }
        />

        <div className="grid gap-5 lg:grid-cols-2">
          <QuestionList title="Students" items={copy.studentQuestions} />
          <QuestionList title="Instructors" items={copy.instructorQuestions} />
          <QuestionList title="Payments and refunds" items={copy.paymentQuestions} />
          <QuestionList title="Approval and publication" items={copy.approvalQuestions} />
        </div>
      </div>
    </SiteShell>
  );
}
