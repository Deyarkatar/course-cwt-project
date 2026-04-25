# Public Route Completion

## Implemented Public Routes

- `/{locale}`
- `/{locale}/courses`
- `/{locale}/courses/[slug]`
- `/{locale}/instructors`
- `/{locale}/instructors/[slug]`
- `/{locale}/apply-to-teach`
- `/{locale}/about`
- `/{locale}/how-it-works`
- `/{locale}/pricing`
- `/{locale}/faq`
- `/{locale}/contact`
- `/{locale}/terms`
- `/{locale}/privacy`
- `/{locale}/refund-policy`
- `/{locale}/instructor-policy`
- `/{locale}/checkout/[orderNumber]`
- `/{locale}/payment/success`
- `/{locale}/payment/failure`

## Missing Public Routes

These routes are still documented, but not implemented in this phase:

- `/{locale}/categories`
- `/{locale}/categories/[slug]`
- `/{locale}/search`

## Intentionally Deferred Routes

These route groups are documented in the product plan, but intentionally deferred to a later phase:

- Student dashboard subroutes under `/{locale}/dashboard/student/*`
- Instructor dashboard subroutes under `/{locale}/dashboard/instructor/*`
- Reviewer dashboard subroutes under `/{locale}/dashboard/reviewer/*`
- Admin dashboard subroutes under `/{locale}/dashboard/admin/*`
- Finance dashboard subroutes under `/{locale}/dashboard/finance/*`

## Noindex Routes

These routes must remain hidden from search engines:

- All auth routes under `/{locale}/auth/*`
- All dashboard routes under `/{locale}/dashboard/*`
- Checkout and payment status routes under `/{locale}/checkout/*` and `/{locale}/payment/*`
- Callback and webhook routes under `/api/callbacks/*` and `/api/webhooks/*`
- Internal job and health routes under `/api/*`

## Sitemap Inclusion Status

Included in `app/sitemap.ts`:

- Locale home pages
- Course catalog pages
- Published course detail pages
- Instructor directory pages
- Approved instructor profile pages
- `/{locale}/apply-to-teach`
- `/{locale}/about`
- `/{locale}/how-it-works`
- `/{locale}/pricing`
- `/{locale}/faq`
- `/{locale}/contact`
- `/{locale}/terms`
- `/{locale}/privacy`
- `/{locale}/refund-policy`
- `/{locale}/instructor-policy`

Excluded from the sitemap:

- Auth pages
- Dashboard pages
- Checkout pages
- Payment status pages
- Callback and webhook routes
- Internal API routes
- Deferred route groups listed above

## Remaining Route Risks

- `/{locale}/search` and `/{locale}/categories/*` are still missing, so search and category landing coverage is incomplete.
- Dashboard subroutes are intentionally deferred, so the current launch surface is narrower than the full route plan.
- The new trust/legal pages currently fall back to the English canonical copy in `ku` and `ar` until translation review is completed.
- `/{locale}/contact` depends on `SUPPORT_EMAIL` being configured for a live inbox.
- Auth recovery pages are backed by hashed, expiring, single-use tokens and email delivery adapters.
