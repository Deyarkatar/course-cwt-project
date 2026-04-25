import type { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { signOutAction } from '@/features/auth/actions';
import { LocaleSwitcher } from '@/components/ui/locale-switcher';
import { Badge } from '@/components/ui/badge';
import { getUiCopy } from '@/features/localization/ui-copy';
import type { Locale } from '@/lib/localization/locales';
import { buildLocalizedPath } from '@/lib/localization/locales';

export type DashboardNavItem = {
  href: string;
  label: string;
};

export function DashboardShell({
  locale,
  title,
  description,
  roleLabel,
  userDisplayName,
  navigation,
  children
}: {
  locale: Locale;
  title: string;
  description?: string;
  roleLabel: string;
  userDisplayName?: string;
  navigation: DashboardNavItem[];
  children: ReactNode;
}) {
  const handleSignOut = signOutAction.bind(null, locale);
  const ui = getUiCopy(locale);

  return (
    <div className="cwt-shell mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
      <header className="rounded-lg border border-border bg-surface/85 px-5 py-4 shadow-soft backdrop-blur-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-4">
            <Link href={buildLocalizedPath(locale)} className="hidden size-12 overflow-hidden rounded-lg border border-brand-500/30 bg-black sm:block">
              <Image src="/brand/cwt-logo.jpg" alt="CWT" width={48} height={48} className="size-full object-cover" />
            </Link>
            <div className="space-y-2">
              <Badge tone="brand" className="w-fit">{roleLabel}</Badge>
              {userDisplayName ? <p className="text-sm font-medium text-muted-foreground">{ui.shell.signedInAs} {userDisplayName}</p> : null}
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">{title}</h1>
                {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p> : null}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <LocaleSwitcher currentLocale={locale} />
            <form action={handleSignOut}>
              <Button variant="ghost" type="submit">
                {ui.shell.signOut}
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="rounded-lg border border-border bg-surface/85 p-4 shadow-soft backdrop-blur-xl">
          <nav className="space-y-1 text-sm font-semibold text-muted-foreground">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={buildLocalizedPath(locale, item.href)}
                className="block rounded-lg px-4 py-3 transition hover:bg-surface-soft hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="rounded-lg border border-border bg-surface/85 p-4 shadow-soft backdrop-blur-xl sm:p-6">{children}</main>
      </div>
    </div>
  );
}
