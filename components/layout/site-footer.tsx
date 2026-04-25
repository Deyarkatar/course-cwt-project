import Link from 'next/link';
import Image from 'next/image';

import { getMessages } from '@/features/localization/messages';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';

const footerLinks = [
  { key: 'about', href: '/about' },
  { key: 'howItWorks', href: '/how-it-works' },
  { key: 'pricing', href: '/pricing' },
  { key: 'faq', href: '/faq' },
  { key: 'contact', href: '/contact' },
  { key: 'terms', href: '/terms' },
  { key: 'privacy', href: '/privacy' },
  { key: 'refundPolicy', href: '/refund-policy' },
  { key: 'instructorPolicy', href: '/instructor-policy' }
] as const;

export function SiteFooter({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);

  return (
    <footer className="mt-12 border-t border-border/80 pt-8">
      <div className="flex flex-col gap-6 rounded-lg border border-border bg-surface/70 p-5 shadow-soft backdrop-blur sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="relative size-10 overflow-hidden rounded-lg border border-brand-500/30 bg-black">
              <Image src="/brand/cwt-logo.jpg" alt="CWT" width={40} height={40} className="size-full object-cover" />
            </span>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-700">{messages.footer.heading}</p>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{messages.siteTagline}</p>
            </div>
          </div>
        </div>
        <nav aria-label={messages.footer.heading} className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-muted-foreground">
          {footerLinks.map((link) => (
            <Link key={link.key} href={buildLocalizedPath(locale, link.href)} className="cwt-link-underline pb-1">
              {messages.footer[link.key]}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
