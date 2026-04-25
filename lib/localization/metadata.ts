import type { Metadata } from 'next';

import { buildLocalizedPath, supportedLocales, type Locale } from '@/lib/localization/locales';

export interface LocalizedPageMetadataInput {
  locale: Locale;
  pathname?: string;
  title: string;
  description?: string;
  noIndex?: boolean;
}

function buildLocaleAlternates(pathname: string): Record<Locale, string> {
  return supportedLocales.reduce(
    (accumulator, supportedLocale) => {
      accumulator[supportedLocale] = buildLocalizedPath(supportedLocale, pathname);
      return accumulator;
    },
    {} as Record<Locale, string>
  );
}

export function buildLocalizedPageMetadata(input: LocalizedPageMetadataInput): Metadata {
  const pathname = input.pathname ?? '/';

  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical: buildLocalizedPath(input.locale, pathname),
      languages: buildLocaleAlternates(pathname)
    },
    robots: input.noIndex
      ? {
          index: false,
          follow: false
        }
      : undefined
  };
}