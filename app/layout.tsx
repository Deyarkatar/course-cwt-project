import type { Metadata } from 'next';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import { Noto_Sans_Arabic } from 'next/font/google';

import { GlobalAmbientMotion } from '@/components/ui/global-ambient-motion';
import { defaultLocale, getLocaleDirection, normalizeLocale } from '@/lib/localization/locales';
import { getMetadataBase } from '@/lib/localization/metadata';
import './globals.css';

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  variable: '--font-kurdish-web'
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: 'Cwt Academy',
    template: '%s | Cwt Academy'
  },
  description: 'Cwt Academy is a premium technology course marketplace and LMS for Kurdistan.',
  applicationName: 'Cwt Academy'
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const requestHeaders = await headers();
  const requestLocale = normalizeLocale(requestHeaders.get('x-kurd-locale'));
  const locale = requestLocale ?? defaultLocale;
  const direction = getLocaleDirection(locale);

  return (
    <html lang={locale} dir={direction} suppressHydrationWarning className={notoSansArabic.variable}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <GlobalAmbientMotion />
        <div className="relative z-10 min-h-screen">{children}</div>
      </body>
    </html>
  );
}
