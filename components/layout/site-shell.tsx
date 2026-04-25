import type { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';

import { SiteFooter } from '@/components/layout/site-footer';
import { LocaleSwitcher } from '@/components/ui/locale-switcher';
import { getMessages } from '@/features/localization/messages';
import type { Locale } from '@/lib/localization/locales';
import { buildLocalizedPath } from '@/lib/localization/locales';

export function SiteShell({
  locale,
  children,
  compact = false
}: {
  locale: Locale;
  children: ReactNode;
  compact?: boolean;
}) {
  const messages = getMessages(locale);

  return (
    <div className="cwt-shell mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
      <header className="sticky top-0 z-30 mb-6 rounded-lg border border-border bg-surface/82 px-4 py-3 shadow-soft backdrop-blur-xl sm:px-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-4">
            <Link href={buildLocalizedPath(locale)} className="group flex items-center gap-3">
              <span className="relative grid size-11 place-items-center overflow-hidden rounded-lg border border-brand-500/30 bg-black shadow-[0_0_22px_rgb(var(--cwt-glow)/0.18)]">
                <Image
                  src="/brand/cwt-logo.jpg"
                  alt="CWT"
                  width={44}
                  height={44}
                  className="size-full object-cover transition duration-200 group-hover:scale-105"
                  priority
                />
              </span>
              <span>
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-brand-700">{messages.siteName}</span>
                <span className="block text-sm text-muted-foreground">{messages.siteTagline}</span>
              </span>
            </Link>
            <LocaleSwitcher currentLocale={locale} />
          </div>
          <nav className="flex flex-wrap items-center gap-2 text-sm font-semibold text-muted-foreground">
            <Link href={buildLocalizedPath(locale, '/courses')} className="rounded-full px-3 py-2 transition hover:bg-surface-soft hover:text-foreground">
              {messages.nav.courses}
            </Link>
            <Link href={buildLocalizedPath(locale, '/instructors')} className="rounded-full px-3 py-2 transition hover:bg-surface-soft hover:text-foreground">
              {messages.nav.instructors}
            </Link>
            <Link href={buildLocalizedPath(locale, '/apply-to-teach')} className="rounded-full px-3 py-2 transition hover:bg-surface-soft hover:text-foreground">
              {messages.nav.applyToTeach}
            </Link>
            <Link href={buildLocalizedPath(locale, '/dashboard/student')} className="rounded-full px-3 py-2 transition hover:bg-surface-soft hover:text-foreground">
              {messages.nav.dashboard}
            </Link>
            <Link
              href={buildLocalizedPath(locale, '/auth/sign-in')}
              className="cwt-button-shine rounded-full border border-brand-500/80 bg-brand-500 px-4 py-2 font-bold text-black shadow-[0_0_24px_rgb(var(--cwt-glow)/0.18)] transition hover:bg-brand-600"
            >
              {messages.nav.signIn}
            </Link>
          </nav>
        </div>
      </header>
      <main className={compact ? 'flex-1' : 'flex-1 pb-12'}>{children}</main>
      <SiteFooter locale={locale} />
    </div>
  );
}
