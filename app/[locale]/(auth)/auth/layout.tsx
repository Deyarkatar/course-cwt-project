import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';

import { buildLocalizedPath, normalizeLocale } from '@/lib/localization/locales';
import { getCurrentUser, getDefaultDashboardPath } from '@/lib/server/auth';

export const metadata = {
  robots: {
    index: false,
    follow: false
  }
};

export default async function AuthLocaleLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const currentUser = await getCurrentUser();
  const requestHeaders = await headers();
  const matchedPath =
    requestHeaders.get('x-matched-path') ?? requestHeaders.get('x-next-url') ?? requestHeaders.get('next-url') ?? '';
  const isRecoveryRoute =
    matchedPath.includes('/auth/forgot-password') ||
    matchedPath.includes('/auth/reset-password') ||
    matchedPath.includes('/auth/verify-email') ||
    matchedPath.includes('/auth/password-reset');

  if (currentUser && !isRecoveryRoute) {
    redirect(buildLocalizedPath(locale, getDefaultDashboardPath(currentUser.roles)) as never);
  }

  return children;
}
