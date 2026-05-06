'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Route } from 'next';
import { useEffect, useId, useRef, useState } from 'react';

import { LocaleSwitcher } from '@/components/ui/locale-switcher';
import { acquireScrollLock, healScrollLockIfStale } from '@/lib/client/scroll-lock';
import type { Locale } from '@/lib/localization/locales';

type MobileNavLink = {
  href: Route;
  label: string;
};

const mobileChromeCopy: Record<Locale, { menu: string; close: string; menuTitle: string; primaryCta: string }> = {
  ku: {
    menu: 'مێنیو',
    close: 'داخستن',
    menuTitle: 'گەڕان و هەژمار',
    primaryCta: 'کۆرسەکان'
  },
  ar: {
    menu: 'القائمة',
    close: 'إغلاق',
    menuTitle: 'التصفح والحساب',
    primaryCta: 'الدورات'
  },
  en: {
    menu: 'Menu',
    close: 'Close',
    menuTitle: 'Browse and account',
    primaryCta: 'Courses'
  }
};

export function MobileSiteHeader({
  locale,
  siteName,
  homeAriaLabel,
  homeHref,
  primaryHref,
  primaryLinks,
  secondaryLinks,
  authLinks
}: {
  locale: Locale;
  siteName: string;
  homeAriaLabel: string;
  homeHref: Route;
  primaryHref: Route;
  primaryLinks: MobileNavLink[];
  secondaryLinks: MobileNavLink[];
  authLinks: MobileNavLink[];
}) {
  const copy = mobileChromeCopy[locale] ?? mobileChromeCopy.ku;
  const drawerId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const isHiddenRef = useRef(false);
  const lastScrollY = useRef(0);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const releaseScrollLock = acquireScrollLock();

    window.setTimeout(() => {
      const firstFocusable = dialogRef.current?.querySelector<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }, 0);

    return () => {
      releaseScrollLock();
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    };
  }, [isOpen]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setIsOpen(false);
      healScrollLockIfStale();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!isOpen) {
        return;
      }

      if (event.key === 'Escape') {
        setIsOpen(false);
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return;
      }

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => !element.hasAttribute('disabled') && element.offsetParent !== null);

      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    function setHiddenState(nextValue: boolean) {
      if (isHiddenRef.current === nextValue) {
        return;
      }

      isHiddenRef.current = nextValue;
      setIsHidden(nextValue);
    }

    function onScroll() {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;

      if (Math.abs(delta) < 4) {
        return;
      }

      if (isOpen) {
        setHiddenState(false);
        lastScrollY.current = Math.max(currentY, 0);
        return;
      }

      const shouldHide = currentY > 120 && delta > 0;

      setHiddenState(shouldHide);
      lastScrollY.current = Math.max(currentY, 0);
    }

    lastScrollY.current = Math.max(window.scrollY, 0);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isOpen]);

  const allDrawerLinks = [...primaryLinks, ...secondaryLinks];
  const menuButtonClass =
    'inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border/70 bg-surface/75 px-2.5 text-foreground';
  const toggleMenu = () => setIsOpen((value) => !value);
  const menuTitleId = `${drawerId}-title`;

  return (
    <>
      <header
        className={[
          'sticky top-0.5 z-40 mb-1.5 lg:hidden',
          'transition duration-200 motion-reduce:transition-none',
          isHidden ? '-translate-y-[120%] opacity-0' : 'translate-y-0 opacity-100'
        ].join(' ')}
      >
        <div className="cwt-mobile-nav-shell cwt-nav-breathe flex min-h-10 items-center justify-between gap-2 rounded-full border border-border/60 px-2.5 py-1 shadow-[0_10px_28px_rgb(15_23_42/0.10)] backdrop-blur-xl">
          <Link
            href={homeHref}
            aria-label={homeAriaLabel}
            className="flex min-w-0 items-center gap-2 rounded-xl py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            onClick={() => setIsOpen(false)}
          >
            <span className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-lg border border-border/70 bg-black">
              <Image src="/brand/cwt-logo.jpg" alt="CWT" width={36} height={36} className="size-full object-cover" priority />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[11px] font-semibold text-brand-700">{siteName}</span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={primaryHref}
              className="inline-flex min-h-10 items-center rounded-xl border border-brand-500/70 bg-brand-500 px-3 text-xs font-bold text-[rgb(var(--cwt-accent-contrast))] shadow-[0_10px_28px_rgb(var(--cwt-glow)/0.14)]"
            >
              {copy.primaryCta}
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              aria-controls={drawerId}
              aria-expanded={isOpen}
              aria-haspopup="dialog"
              aria-label={isOpen ? copy.close : copy.menu}
              onClick={toggleMenu}
              className={menuButtonClass}
            >
              <span className="text-xs font-semibold">{isOpen ? copy.close : copy.menu}</span>
              <svg aria-hidden width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0">
                {isOpen ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {isOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="presentation">
          <button
            type="button"
            aria-label={copy.close}
            className="absolute inset-0 bg-slate-950/35 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <div
            ref={dialogRef}
            id={drawerId}
            role="dialog"
            aria-modal="true"
            aria-labelledby={menuTitleId}
            className="cwt-mobile-nav-drawer scrollbar-none absolute inset-x-2 top-2 max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-[1.35rem] border border-border/70 p-3 shadow-[0_28px_90px_rgb(15_23_42/0.18)]"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="relative grid size-8 place-items-center overflow-hidden rounded-xl border border-border/75 bg-black">
                  <Image src="/brand/cwt-logo.jpg" alt="CWT" width={36} height={36} className="size-full object-cover" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-brand-700">{siteName}</p>
                  <p id={menuTitleId} className="text-xs text-muted-foreground">
                    {copy.menuTitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="inline-flex min-h-9 items-center rounded-full border border-border/75 bg-surface/75 px-3 text-xs font-bold text-foreground"
              >
                {copy.close}
              </button>
            </div>

            <div className="mt-5">
              <LocaleSwitcher currentLocale={locale} />
            </div>

            <nav className="mt-5 grid gap-2" aria-label={copy.menuTitle}>
              {allDrawerLinks.map((link, index) => (
                <Link
                  key={`${link.href}-${link.label}`}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="cwt-mobile-nav-item flex min-h-12 items-center justify-between gap-3 rounded-xl border border-border/65 bg-surface/70 px-4 text-sm font-semibold text-foreground transition hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  style={{ animationDelay: `${index * 24}ms` }}
                >
                  <span className="min-w-0 text-start">{link.label}</span>
                  <svg
                    aria-hidden
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    className="-scale-x-100 shrink-0 text-muted-foreground rtl:scale-x-100"
                  >
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </Link>
              ))}
            </nav>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {authLinks.map((link, index) => (
                <Link
                  key={`${link.href}-${link.label}`}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={[
                    'inline-flex min-h-12 items-center justify-center rounded-xl px-4 text-sm font-bold',
                    index === 0
                      ? 'border border-border/80 bg-surface/75 text-foreground'
                      : 'border border-brand-500/80 bg-brand-500 text-[rgb(var(--cwt-accent-contrast))]'
                  ].join(' ')}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
