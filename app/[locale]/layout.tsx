import type { ReactNode } from 'react';

import { getLocaleDirection, isSupportedLocale, normalizeLocale, supportedLocales } from '@/lib/localization/locales';

export function generateStaticParams() {
  return supportedLocales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);

  if (!isSupportedLocale(locale)) {
    throw new Error('Unsupported locale');
  }

  const direction = getLocaleDirection(locale);

  return (
    <div data-locale={locale} data-direction={direction} dir={direction} className="min-h-screen">
      {children}
    </div>
  );
}
