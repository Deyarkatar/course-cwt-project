# Scroll Root Cause Fix Report

Date: 2026-05-06

## Exact Root Cause

The scroll problem was not caused by hidden scrollbar CSS alone. Browser testing showed that document scrolling still moved, but the UI felt sticky because several scroll hot paths were doing unnecessary work:

1. The root layout/CSS still enabled smooth document scrolling through global root behavior, which made keyboard scroll actions like Home, End, PageDown, and PageUp feel delayed.
2. `ShellEnhancements` updated React state on every scroll event for the progress bar and back-to-top button. This forced React work during normal wheel, keyboard, and touch scrolling.
3. The mobile header also called state setters on every scroll delta, even when the hidden/visible state did not change.
4. Decorative ambient layers, hero gradients, nav glow, and card accent animations were running continuously while the user scrolled.
5. `healScrollLockIfStale()` had a latent stale-lock bug: if `data-cwt-scroll-lock-count` stayed positive after an overlay disappeared, the healer returned early and left `html/body` locked.

## Files Inspected

- `app/globals.css`
- `app/layout.tsx`
- `lib/client/scroll-lock.ts`
- `components/layout/site-shell.tsx`
- `components/layout/mobile-site-header.tsx`
- `components/layout/dashboard-shell.tsx`
- `components/layout/admin-control-panel-shell.tsx`
- `components/layout/auth-shell.tsx`
- `components/ui/shell-enhancements.tsx`
- `components/ui/global-ambient-motion.tsx`
- `components/ui/premium-motion.tsx`
- `components/ui/InteractiveParticles.tsx`
- `app/[locale]/(public)/page.tsx`
- `tests/scroll-lock.test.ts`
- Browser test scripts under `scripts/`

## Files Changed

- `app/globals.css`
- `app/layout.tsx`
- `components/ui/shell-enhancements.tsx`
- `components/layout/mobile-site-header.tsx`
- `components/ui/InteractiveParticles.tsx`
- `lib/client/scroll-lock.ts`
- `tests/scroll-lock.test.ts`
- `docs/scroll-root-cause-fix-report.md`

## Issue Classification

- Stale scroll lock: latent bug found and fixed.
- Invisible overlay: not found in tested routes; fixed/fullscreen decorative layers were pointer-events none and did not intercept input.
- Global CSS overflow: no vertical overflow lock found during normal browsing; global smooth scroll behavior was removed.
- Layout overflow: no horizontal overflow found in tested desktop/mobile routes.
- Mobile touch issue: touch scrolling worked after fixes; drawer lock/unlock also restores document scrolling.
- Scrollbar CSS issue: not the root cause. Scrollbar remains visually hidden, but document scrolling remains enabled.
- Other: scroll jank from per-scroll React updates, continuous decorative animations, and an always-running canvas particle loop.

## Fix Summary

- Removed root smooth-scroll behavior from `app/layout.tsx` and kept root scroll behavior computed as `auto`.
- Kept vertical document scrolling enabled in `app/globals.css` with `html { overflow-y: auto; }` and `body { overflow-y: visible; }`.
- Preserved global scrollbar hiding and `.scrollbar-none` without using global `overflow: hidden`.
- Moved shell progress updates to a requestAnimationFrame-scheduled DOM CSS variable write.
- Only updates back-to-top React state when its visible state actually changes.
- Added route-change cleanup for command palette/shortcut overlays and mobile drawer.
- Optimized mobile header scroll hiding so it ignores tiny deltas and avoids redundant state updates.
- Changed stale scroll-lock healing to restore overflow when no modal exists, even if the lock counter is stale and positive.
- Added a unit test for stale positive scroll-lock count healing.
- Made decorative global/nav/hero/card animations static during normal scroll.
- Changed the particle canvas loop so it idles when no pointer interaction or settling motion remains.

## Desktop Browser Result

Playwright Chromium viewport simulation passed:

- `1440x900`
- `1920x1080`

Routes checked:

- `/ku`
- `/ku/courses`
- `/ku/courses/ai-product-engineering-practice`
- `/ku/instructors`
- `/ku/auth/sign-in`
- `/ku/dashboard/student`
- `/cwt-control-panel`

Verified:

- Mouse wheel scrolling works.
- Keyboard scrolling works with Space-equivalent PageDown/PageUp, Home, and End checks.
- No body/html inline `overflow: hidden` remains after normal navigation.
- No horizontal overflow.
- No viewport-covering invisible overlay found when overlays are closed.
- Command palette opens, locks scroll, closes, restores scroll, and does not leave a stale lock.

## Mobile Browser Result

Playwright Chromium mobile viewport simulation passed:

- `390x844`
- `360x740`
- `412x915`

Verified:

- Touch scroll moves the page normally.
- Mouse wheel and keyboard scroll checks continue to work in mobile emulation.
- No horizontal overflow.
- No stale `overflow: hidden` remains after opening and closing the mobile drawer.
- Mobile drawer locks only while open and restores document scroll after close.
- Hidden scrollbar styling does not block touch scroll.

No physical-device QA was run; this was real Chromium browser behavior with desktop and mobile viewport/touch emulation.

## Commands Run

- `npm run typecheck`: PASS
- `npm run lint`: PASS
- `npm run build`: PASS
- `npm run test:responsive`: PASS
- `npm run test:a11y`: PASS
- `npm run test:ui:fast`: PASS
- `npx tsx tests/scroll-lock.test.ts`: PASS
- Custom Playwright scroll reproduction across 35 route/viewport checks: PASS, 0 failures

`npm run test:responsive` generated/updated:

- `docs/95-plus-browser-results-stable-db.json`
- screenshots under `docs/audit-screenshots/95-plus-stable-db-after`

`npm run test:a11y` generated/updated:

- `docs/95-plus-a11y-runtime-results.json`

## Remaining Issues

No scroll freeze, stale scroll lock, invisible overlay blocker, or horizontal overflow regression remained in the tested Chromium desktop/mobile viewport coverage.

Physical iOS Safari and Android Chrome device testing was not performed in this session.
