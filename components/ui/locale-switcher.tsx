'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { buildLocalizedPath, localeLabels, replaceLocaleSegment, type Locale, supportedLocales } from '@/lib/localization/locales';

export function LocaleSwitcher({ currentLocale }: { currentLocale: Locale }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-full border border-border bg-surface-soft/90 p-1 text-xs font-semibold shadow-sm backdrop-blur">
      {supportedLocales.map((locale) => (
        <Link
          key={locale}
          href={(pathname ? replaceLocaleSegment(pathname, locale) : buildLocalizedPath(locale)) as ReturnType<typeof buildLocalizedPath>}
          aria-current={locale === currentLocale ? 'page' : undefined}
          className={[
            'rounded-full px-3 py-1.5 transition hover:scale-[1.03]',
            locale === currentLocale ? 'bg-brand-500 text-black' : 'text-muted-foreground hover:bg-surface hover:text-foreground'
          ].join(' ')}
        >
          {localeLabels[locale]}
        </Link>
      ))}
    </div>
  );
}
