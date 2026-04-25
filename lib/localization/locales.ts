import type { NextRequest } from 'next/server';
import type { Route } from 'next';

export const supportedLocales = ['ku', 'ar', 'en'] as const;
export type Locale = (typeof supportedLocales)[number];
export type TextDirection = 'rtl' | 'ltr';

export const defaultLocale: Locale = 'ku';

export const localeLabels: Record<Locale, string> = {
  ku: 'Kurdî',
  ar: 'العربية',
  en: 'English'
};

const localeDirection: Record<Locale, TextDirection> = {
  ku: 'rtl',
  ar: 'rtl',
  en: 'ltr'
};

export function isSupportedLocale(value: string | null | undefined): value is Locale {
  return Boolean(value && supportedLocales.includes(value as Locale));
}

export function normalizeLocale(value: string | null | undefined): Locale {
  return isSupportedLocale(value) ? value : defaultLocale;
}

export function getLocaleDirection(locale: Locale): TextDirection {
  return localeDirection[locale];
}

export function buildLocalizedPath(locale: Locale, pathname = '/'): Route {
  const trimmedPathname = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `/${locale}${trimmedPathname === '/' ? '' : trimmedPathname}` as Route;
}

export function replaceLocaleSegment(pathname: string, locale: Locale): string {
  const parts = pathname.split('/').filter(Boolean);

  if (parts.length === 0) {
    return buildLocalizedPath(locale);
  }

  if (isSupportedLocale(parts[0])) {
    parts[0] = locale;
    return `/${parts.join('/')}`;
  }

  return buildLocalizedPath(locale, pathname);
}

export function detectLocaleFromRequest(request: NextRequest): Locale {
  const acceptLanguage = request.headers.get('accept-language') ?? '';
  const normalized = acceptLanguage.toLowerCase();

  if (normalized.includes('ar')) {
    return 'ar';
  }

  if (normalized.includes('ku') || normalized.includes('ckb')) {
    return 'ku';
  }

  return 'en';
}
