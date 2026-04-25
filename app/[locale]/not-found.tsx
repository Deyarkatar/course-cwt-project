import Link from 'next/link';
import { headers } from 'next/headers';

import { defaultLocale, normalizeLocale } from '@/lib/localization/locales';
import { getUiCopy } from '@/features/localization/ui-copy';

export default async function NotFound() {
  const requestHeaders = await headers();
  const locale = normalizeLocale(requestHeaders.get('x-kurd-locale') ?? defaultLocale);
  const ui = getUiCopy(locale);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-start justify-center gap-6 px-6 py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-700">404</p>
      <h1 className="font-display text-4xl font-semibold text-foreground">{ui.notFound.title}</h1>
      <p className="max-w-xl text-base leading-7 text-muted-foreground">
        {ui.notFound.description}
      </p>
      <Link
        href={`/${locale}`}
        className="cwt-button-shine inline-flex items-center rounded-full border border-brand-500/80 bg-brand-500 px-5 py-3 text-sm font-bold text-black transition hover:bg-brand-600"
      >
        {ui.notFound.returnHome}
      </Link>
    </main>
  );
}
