import type { ReactNode } from 'react';

import { LocaleSwitcher } from '@/components/ui/locale-switcher';
import { getMessages } from '@/features/localization/messages';
import type { Locale } from '@/lib/localization/locales';

export function AuthShell({
  locale,
  title,
  description,
  children
}: {
  locale: Locale;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const messages = getMessages(locale);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex justify-end">
        <LocaleSwitcher currentLocale={locale} />
      </div>
      <section className="rounded-lg border border-border bg-surface p-8 shadow-soft">
        <div className="mb-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-700">{messages.siteName}</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
          {description ? <p className="text-sm leading-6 text-muted-foreground">{description}</p> : null}
        </div>
        {children}
      </section>
    </div>
  );
}
