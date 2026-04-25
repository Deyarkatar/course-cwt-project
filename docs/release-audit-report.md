# Release Audit Report

## Scope

I audited the repository against the product and implementation docs, with focus on route coverage, localization, public SEO, instructor onboarding, and production readiness.

## Fixed In This Pass

- Migrated the locale redirect boundary from `middleware.ts` to `proxy.ts` for Next.js 16.
- Removed the unused internal 501 route placeholder helper.
- Added a minimal runnable unit test suite for commission split, workflow guards, payout hold timing, ledger balancing, payment payload redaction, recovery token hashing, and recovery rate limiting.
- Hardened payment payload persistence so common card and secret fields are redacted before provider JSON is stored.
- Tightened public instructor profile queries so listed courses must resolve through an active course, active category, and `PUBLISHED` current revision.
- Added admin review actions for instructor application approval/rejection, including instructor role assignment, verified instructor profile creation, localized profile translations, and audit logging.
- Added an in-process auth recovery rate-limit hook for password reset and email verification requests.
- Added a protected expired auth-token cleanup service and `POST /api/jobs/cleanup-auth-tokens`.
- Added a reusable environment validation helper and `npm run env:check` for local/staging/production checks.
- Added staging setup, staging smoke-test, and legal review checklists.
- Added operations, backup-and-restore, monitoring, and support runbooks for staging and production handoff.
- Repaired the public page metadata layer with a shared localized helper in [lib/localization/metadata.ts](lib/localization/metadata.ts).
- Added localized metadata to the implemented public pages, including [app/[locale]/(public)/page.tsx](app/%5Blocale%5D/(public)/page.tsx), [app/[locale]/(public)/courses/page.tsx](app/%5Blocale%5D/(public)/courses/page.tsx), [app/[locale]/(public)/courses/[slug]/page.tsx](app/%5Blocale%5D/(public)/courses/%5Bslug%5D/page.tsx), [app/[locale]/(public)/instructors/page.tsx](app/%5Blocale%5D/(public)/instructors/page.tsx), [app/[locale]/(public)/instructors/[slug]/page.tsx](app/%5Blocale%5D/(public)/instructors/%5Bslug%5D/page.tsx), and [app/[locale]/(public)/apply-to-teach/page.tsx](app/%5Blocale%5D/(public)/apply-to-teach/page.tsx).
- Marked order and payment result pages `noindex` through metadata on [app/[locale]/(public)/checkout/[orderNumber]/page.tsx](app/%5Blocale%5D/(public)/checkout/%5BorderNumber%5D/page.tsx), [app/[locale]/(public)/payment/success/page.tsx](app/%5Blocale%5D/(public)/payment/success/page.tsx), and [app/[locale]/(public)/payment/failure/page.tsx](app/%5Blocale%5D/(public)/payment/failure/page.tsx).
- Replaced the dead instructor application shell in [app/[locale]/(public)/apply-to-teach/page.tsx](app/%5Blocale%5D/(public)/apply-to-teach/page.tsx) with a real server-backed flow.
- Added instructor application mutation code in [features/instructors/actions.ts](features/instructors/actions.ts) and [features/instructors/service.ts](features/instructors/service.ts).
- Updated instructor application localization in [features/localization/ui-copy.ts](features/localization/ui-copy.ts) for English, Kurdish, and Arabic.

## Verified

- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm run test` passed.
- `npm run build` passed.
- `npm run env:check` passed for a safe local setup.
- `npm run env:check -- --mode staging` passed with temporary staging values.
- `npx prisma validate` requires `DATABASE_URL`; it passed when run with a safe placeholder PostgreSQL URL because no local `.env` is present in this workspace.
- `npx prisma generate` passed.

## Residual Gaps

- Auth route naming now uses the canonical `forgot-password`, `reset-password`, and `verify-email` routes. The legacy [app/[locale]/(auth)/auth/password-reset/page.tsx](app/%5Blocale%5D/(auth)/auth/password-reset/page.tsx) alias remains for backward compatibility.
- The required public trust routes are implemented. Category/search routes and deeper dashboard subroutes remain deferred route coverage.
- Some public pages now have localized metadata, but broader SEO completeness still depends on the remaining missing routes and any future content pages.
- The in-process recovery rate limiter is staging-suitable; production multi-instance deployments should use shared rate-limit infrastructure.
- Live SMTP and FIB provider verification remains blocked by real credentials.
- The new operational runbooks document the missing production controls, but those controls still need owners, alerts, restore drills, and live sign-off.
- `npm run prisma:migrate:deploy` and `npm run prisma:seed` remain blocked in this shell because no real `DATABASE_URL` is configured.

## Release View

The codebase is in a stronger state than at the start of the audit: the broken public instructor application flow is fixed, the public pages now have localized metadata, and the repository passes typecheck, lint, and production build. The remaining gaps are mostly route-coverage and product-surface completeness rather than core compile or runtime breakage.
