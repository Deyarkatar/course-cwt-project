import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Amiri, Noto_Sans_Arabic } from 'next/font/google';
import type { ReactNode } from 'react';

import { defaultLocale, getLocaleDirection, normalizeLocale } from '@/lib/localization/locales';
import { cn } from '@/lib/utils/cn';
import './globals.css';

const bodyFont = Noto_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  variable: '--font-body'
});

const displayFont = Amiri({
  weight: ['400', '700'],
  subsets: ['arabic', 'latin'],
  variable: '--font-display'
});

export const metadata: Metadata = {
  title: {
    default: 'CWT',
    template: '%s | CWT'
  },
  description: 'CWT is a premium technology course marketplace and LMS for Kurdistan.',
  applicationName: 'CWT'
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const requestHeaders = await headers();
  const requestLocale = normalizeLocale(requestHeaders.get('x-kurd-locale'));
  const locale = requestLocale ?? defaultLocale;
  const direction = getLocaleDirection(locale);

  return (
    <html lang={locale} dir={direction} suppressHydrationWarning>
      <body
        className={cn(
          bodyFont.variable,
          displayFont.variable,
          'min-h-screen bg-background text-foreground antialiased'
        )}
      >
        {children}
      </body>
    </html>
  );
}
