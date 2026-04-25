import { redirect } from 'next/navigation';

import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';

export default async function PasswordResetPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;

  redirect(buildLocalizedPath(locale, '/auth/forgot-password'));
}
