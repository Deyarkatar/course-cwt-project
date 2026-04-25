import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';

import { buildLocalizedPath, normalizeLocale } from '@/lib/localization/locales';
import { getCurrentUser } from '@/lib/server/auth';

export const metadata = {
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardLocaleLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect(buildLocalizedPath(locale, '/auth/sign-in') as never);
  }

  return children;
}
