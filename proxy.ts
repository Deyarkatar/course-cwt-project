import { NextRequest, NextResponse } from 'next/server';

import {
  buildLocalizedPath,
  detectLocaleFromRequest,
  isSupportedLocale,
  normalizeLocale
} from '@/lib/localization/locales';

const STATIC_FILE_PATTERN = /\.[^/]+$/;
const SKIPPED_PREFIXES = ['/api', '/_next', '/favicon.ico', '/robots.txt', '/sitemap.xml'];

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  if (SKIPPED_PREFIXES.some((prefix) => pathname.startsWith(prefix)) || STATIC_FILE_PATTERN.test(pathname)) {
    return NextResponse.next();
  }

  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];
  const locale = isSupportedLocale(firstSegment) ? normalizeLocale(firstSegment) : detectLocaleFromRequest(request);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-kurd-locale', locale);

  if (pathname === '/') {
    return NextResponse.redirect(new URL(buildLocalizedPath(locale), request.url));
  }

  if (!isSupportedLocale(firstSegment)) {
    return NextResponse.redirect(new URL(buildLocalizedPath(locale, pathname), request.url));
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders
    }
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)']
};
