'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

import { acquireScrollLock, healScrollLockIfStale } from '@/lib/client/scroll-lock';
import type { Locale } from '@/lib/localization/locales';

type PaletteLink = {
  href: string;
  label: string;
};

const copy = {
  ku: {
    skipToContent: 'بازدان بۆ ناوەڕۆک',
    commandPalette: 'گەڕانی خێرا',
    shortcuts: 'کورتکراوەی کیبۆرد',
    searchPlaceholder: 'گەڕان بە ناونیشان یان بەش…',
    noResults: 'هیچ ئەنجامێک نەدۆزرایەوە',
    openPalette: 'گەڕانی خێرا',
    openShortcuts: 'کورتکراوەکان',
    feedback: 'فیدباک',
    themeLight: 'ڕووناک',
    themeDark: 'تاریک',
    motionNormal: 'جووڵە: ئاسایی',
    motionLow: 'جووڵە: کەم',
    backToTop: 'گەڕانەوە بۆ سەرەوە',
    close: 'داخستن',
    keyGuideTitle: 'کورتکراوەکان',
    keyGuidePalette: 'کردنەوەی گەڕانی خێرا',
    keyGuideShortcuts: 'پیشاندانی ئەم پەنجەرەیە',
    keyGuideClose: 'داخستنی پەنجەرە'
  },
  ar: {
    skipToContent: 'تخطٍ إلى المحتوى',
    commandPalette: 'بحث سريع',
    shortcuts: 'اختصارات لوحة المفاتيح',
    searchPlaceholder: 'ابحث عن صفحة أو قسم…',
    noResults: 'لا توجد نتائج',
    openPalette: 'بحث سريع',
    openShortcuts: 'الاختصارات',
    feedback: 'ملاحظات',
    themeLight: 'فاتح',
    themeDark: 'داكن',
    motionNormal: 'الحركة: عادي',
    motionLow: 'الحركة: منخفض',
    backToTop: 'العودة للأعلى',
    close: 'إغلاق',
    keyGuideTitle: 'الاختصارات',
    keyGuidePalette: 'فتح البحث السريع',
    keyGuideShortcuts: 'عرض هذه النافذة',
    keyGuideClose: 'إغلاق النافذة'
  },
  en: {
    skipToContent: 'Skip to content',
    commandPalette: 'Quick search',
    shortcuts: 'Keyboard shortcuts',
    searchPlaceholder: 'Search pages or sections…',
    noResults: 'No results found',
    openPalette: 'Quick search',
    openShortcuts: 'Shortcuts',
    feedback: 'Feedback',
    themeLight: 'Light',
    themeDark: 'Dark',
    motionNormal: 'Motion: normal',
    motionLow: 'Motion: low',
    backToTop: 'Back to top',
    close: 'Close',
    keyGuideTitle: 'Keyboard shortcuts',
    keyGuidePalette: 'Open quick search',
    keyGuideShortcuts: 'Show this panel',
    keyGuideClose: 'Close panel'
  }
} as const;

const THEME_KEY = 'cwt-theme';
const MOTION_KEY = 'cwt-motion';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName.toLowerCase();
  return tagName === 'input' || tagName === 'textarea' || tagName === 'select' || target.isContentEditable;
}

export function ShellEnhancements({
  locale,
  links,
  feedbackHref,
  mainContentId = 'cwt-main-content'
}: {
  locale: Locale;
  links: PaletteLink[];
  feedbackHref: string;
  mainContentId?: string;
}) {
  const t = copy[locale] ?? copy.ku;
  const pathname = usePathname();
  const progressFrameRef = useRef<number | null>(null);
  const showBackToTopRef = useRef(false);
  const [query, setQuery] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const DEFAULT_THEME: 'light' | 'dark' = 'dark';
  const DEFAULT_MOTION: 'normal' | 'low' = 'normal';

  // SSR-safe initial state: do not access window/localStorage/matchMedia during render
  const [theme, setTheme] = useState<'light' | 'dark'>(DEFAULT_THEME);
  const [motion, setMotion] = useState<'normal' | 'low'>(DEFAULT_MOTION);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    // keep html dataset in sync when theme/motion state changes (runs only on client)
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = theme;
      document.documentElement.dataset.motion = motion;
    }
  }, [theme, motion]);

  // Read persisted preferences after hydration only
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Theme
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        Promise.resolve().then(() => setTheme(savedTheme));
      } else if (window.matchMedia) {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        Promise.resolve().then(() => setTheme(prefersDark ? 'dark' : 'light'));
      }
    } catch (_) {
      // ignore localStorage access errors
    }

    // Motion
    try {
      const savedMotion = localStorage.getItem(MOTION_KEY);
      if (savedMotion === 'normal' || savedMotion === 'low') {
        Promise.resolve().then(() => setMotion(savedMotion));
      } else if (window.matchMedia) {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        Promise.resolve().then(() => setMotion(prefersReduced ? 'low' : DEFAULT_MOTION));
      }
    } catch (_) {
      // ignore localStorage access errors
    }
  }, []);

  useEffect(() => {
    healScrollLockIfStale();
  }, []);

  useEffect(() => {
    function updateScrollChrome() {
      progressFrameRef.current = null;
      const scrollTop = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const value = height > 0 ? Math.min(100, Math.max(0, (scrollTop / height) * 100)) : 0;
      document.documentElement.style.setProperty('--cwt-progress', `${value}%`);

      const shouldShowBackToTop = scrollTop > 420;
      if (showBackToTopRef.current !== shouldShowBackToTop) {
        showBackToTopRef.current = shouldShowBackToTop;
        setShowBackToTop(shouldShowBackToTop);
      }
    }

    function scheduleScrollChrome() {
      if (progressFrameRef.current !== null) {
        return;
      }

      progressFrameRef.current = window.requestAnimationFrame(updateScrollChrome);
    }

    scheduleScrollChrome();
    window.addEventListener('scroll', scheduleScrollChrome, { passive: true });
    window.addEventListener('resize', scheduleScrollChrome);
    return () => {
      window.removeEventListener('scroll', scheduleScrollChrome);
      window.removeEventListener('resize', scheduleScrollChrome);
      if (progressFrameRef.current !== null) {
        window.cancelAnimationFrame(progressFrameRef.current);
        progressFrameRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPaletteOpen(false);
      setShortcutsOpen(false);
      healScrollLockIfStale();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((value) => !value);
        setShortcutsOpen(false);
        return;
      }

      if (!event.ctrlKey && !event.metaKey && event.key === '?' && !isTypingTarget(event.target)) {
        event.preventDefault();
        setShortcutsOpen((value) => !value);
        setPaletteOpen(false);
        return;
      }

      if (event.key === 'Escape') {
        setPaletteOpen(false);
        setShortcutsOpen(false);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredLinks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return links;
    }

    return links.filter((link) => link.label.toLowerCase().includes(normalized) || link.href.toLowerCase().includes(normalized));
  }, [links, query]);

  function applyTheme(next: 'light' | 'dark') {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem(THEME_KEY, next);
    setToastMessage(next === 'dark' ? t.themeDark : t.themeLight);
  }

  function applyMotion(next: 'normal' | 'low') {
    setMotion(next);
    document.documentElement.dataset.motion = next;
    localStorage.setItem(MOTION_KEY, next);
    setToastMessage(next === 'low' ? t.motionLow : t.motionNormal);
  }

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timeout = window.setTimeout(() => setToastMessage(null), 1800);
    return () => window.clearTimeout(timeout);
  }, [toastMessage]);

  useEffect(() => {
    if (!paletteOpen && !shortcutsOpen) {
      return;
    }

    const releaseScrollLock = acquireScrollLock();

    return () => {
      releaseScrollLock();
    };
  }, [paletteOpen, shortcutsOpen]);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: motion === 'low' ? 'auto' : 'smooth' });
  }

  return (
    <>
      <a
        href={`#${mainContentId}`}
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[120] focus:rounded-full focus:bg-brand-500 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[rgb(var(--cwt-accent-contrast))]"
      >
        {t.skipToContent}
      </a>

      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-1 bg-transparent">
        <div className="h-full bg-brand-500 shadow-[0_0_20px_rgb(var(--cwt-glow)/0.45)] transition-[width] duration-150 cwt-shell-progress" />
      </div>

      <div className="fixed bottom-3 start-3 z-[105] hidden items-center gap-2 sm:flex">
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="inline-flex min-h-10 items-center rounded-full border border-border/70 bg-surface/90 px-3 text-xs font-semibold text-foreground shadow-[0_16px_40px_rgb(0_0_0/0.35)] backdrop-blur"
          aria-label={t.openPalette}
        >
          ⌘K
        </button>
        <button
          type="button"
          onClick={() => setShortcutsOpen(true)}
          className="inline-flex min-h-10 items-center rounded-full border border-border/70 bg-surface/90 px-3 text-xs font-semibold text-foreground shadow-[0_16px_40px_rgb(0_0_0/0.35)] backdrop-blur"
          aria-label={t.openShortcuts}
        >
          ?
        </button>
      </div>

      <div className="fixed bottom-3 end-3 z-[105] hidden items-center gap-2 sm:flex">
        <button
          type="button"
          onClick={() => applyTheme(theme === 'dark' ? 'light' : 'dark')}
          className="inline-flex min-h-10 items-center rounded-full border border-border/70 bg-surface/90 px-3 text-xs font-semibold text-foreground shadow-[0_16px_40px_rgb(0_0_0/0.35)] backdrop-blur"
          aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
        >
          {theme === 'dark' ? t.themeLight : t.themeDark}
        </button>
        <button
          type="button"
          onClick={() => applyMotion(motion === 'normal' ? 'low' : 'normal')}
          className="inline-flex min-h-10 items-center rounded-full border border-border/70 bg-surface/90 px-3 text-xs font-semibold text-foreground shadow-[0_16px_40px_rgb(0_0_0/0.35)] backdrop-blur"
          aria-label={motion === 'normal' ? t.motionLow : t.motionNormal}
        >
          {motion === 'normal' ? t.motionLow : t.motionNormal}
        </button>
        <a
          href={feedbackHref}
          className="inline-flex min-h-10 items-center rounded-full border border-brand-500/75 bg-brand-500 px-3 text-xs font-bold text-[rgb(var(--cwt-accent-contrast))] shadow-[0_16px_40px_rgb(var(--cwt-glow)/0.28)]"
          aria-label={t.feedback}
        >
          {t.feedback}
        </a>
      </div>

      <a
        href={feedbackHref}
        className="fixed bottom-16 end-3 z-[105] inline-flex min-h-10 items-center rounded-full border border-brand-500/75 bg-brand-500 px-3 text-xs font-bold text-[rgb(var(--cwt-accent-contrast))] shadow-[0_16px_40px_rgb(var(--cwt-glow)/0.28)] sm:hidden"
        aria-label={t.feedback}
      >
        {t.feedback}
      </a>

      {showBackToTop ? (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-3 end-3 z-[106] inline-flex min-h-10 items-center rounded-full border border-border/70 bg-surface/92 px-3 text-xs font-semibold text-foreground shadow-[0_16px_40px_rgb(0_0_0/0.35)] backdrop-blur transition hover:-translate-y-0.5 sm:end-[5.9rem]"
          aria-label={t.backToTop}
        >
          {t.backToTop}
        </button>
      ) : null}

      {paletteOpen ? (
        <div className="fixed inset-0 z-[120] flex items-start justify-center bg-black/55 px-3 pt-[12dvh] backdrop-blur-sm" role="presentation">
          <button type="button" aria-label={t.close} className="absolute inset-0" onClick={() => setPaletteOpen(false)} />
          <div role="dialog" aria-modal="true" aria-label={t.commandPalette} className="relative z-10 w-full max-w-2xl rounded-2xl border border-border/70 bg-surface p-3 shadow-[0_24px_90px_rgb(0_0_0/0.45)]">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-foreground">{t.commandPalette}</h2>
              <button type="button" onClick={() => setPaletteOpen(false)} className="rounded-lg border border-border/70 px-2 py-1 text-xs font-semibold text-muted-foreground">{t.close}</button>
            </div>
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.searchPlaceholder}
              className="cwt-input min-h-11"
              aria-label={t.searchPlaceholder}
            />
            <div className="scrollbar-none mt-3 max-h-[52dvh] overflow-y-auto rounded-xl border border-border/60">
              {filteredLinks.length === 0 ? (
                <p className="px-3 py-4 text-sm text-muted-foreground">{t.noResults}</p>
              ) : (
                <ul className="divide-y divide-border/50">
                  {filteredLinks.map((link) => (
                    <li key={`${link.href}-${link.label}`}>
                      <a
                        href={link.href}
                        className="flex min-h-11 items-center justify-between px-3 py-2 text-sm text-foreground transition hover:bg-surface-soft"
                        onClick={() => setPaletteOpen(false)}
                      >
                        <span className="truncate">{link.label}</span>
                        <span className="ms-3 text-xs text-muted-foreground">{link.href}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {shortcutsOpen ? (
        <div className="fixed inset-0 z-[120] flex items-start justify-center bg-black/55 px-3 pt-[16dvh] backdrop-blur-sm" role="presentation">
          <button type="button" aria-label={t.close} className="absolute inset-0" onClick={() => setShortcutsOpen(false)} />
          <div role="dialog" aria-modal="true" aria-label={t.shortcuts} className="relative z-10 w-full max-w-lg rounded-2xl border border-border/70 bg-surface p-4 shadow-[0_24px_90px_rgb(0_0_0/0.45)]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">{t.keyGuideTitle}</h2>
              <button type="button" onClick={() => setShortcutsOpen(false)} className="rounded-lg border border-border/70 px-2 py-1 text-xs font-semibold text-muted-foreground">{t.close}</button>
            </div>
            <ul className="space-y-2 text-sm text-foreground">
              <li className="flex items-center justify-between rounded-xl border border-border/60 px-3 py-2"><span>{t.keyGuidePalette}</span><kbd className="rounded bg-surface-soft px-2 py-1 text-xs">⌘/Ctrl + K</kbd></li>
              <li className="flex items-center justify-between rounded-xl border border-border/60 px-3 py-2"><span>{t.keyGuideShortcuts}</span><kbd className="rounded bg-surface-soft px-2 py-1 text-xs">?</kbd></li>
              <li className="flex items-center justify-between rounded-xl border border-border/60 px-3 py-2"><span>{t.keyGuideClose}</span><kbd className="rounded bg-surface-soft px-2 py-1 text-xs">Esc</kbd></li>
            </ul>
          </div>
        </div>
      ) : null}

      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-3 top-4 z-[130] mx-auto w-fit rounded-full border border-border/70 bg-surface/95 px-4 py-2 text-xs font-semibold text-foreground shadow-[0_20px_60px_rgb(0_0_0/0.38)]"
        >
          {toastMessage}
        </div>
      ) : null}
    </>
  );
}
