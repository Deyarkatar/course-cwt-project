# Sitemap And Routes

## 1. Routing Principles

- All public routes must be locale-aware.
- Public URLs should be stable, readable, and SEO-friendly.
- The default locale is Kurdish (`ku`).
- Arabic and English must be available through explicit locale segments.
- Dashboard routes should be localized for UI copy, but remain protected and `noindex`.
- Canonical URLs should use the locale prefix consistently.

## 2. URL Strategy

Recommended URL pattern:

- Public pages: `/{locale}/...`
- Auth pages: `/{locale}/auth/...`
- Student dashboard: `/{locale}/dashboard/student/...`
- Instructor dashboard: `/{locale}/dashboard/instructor/...`
- Admin dashboard: `/{locale}/dashboard/admin/...`
- Reviewer dashboard: `/{locale}/dashboard/reviewer/...`
- Finance dashboard: `/{locale}/dashboard/finance/...`

Locale values:
- `ku`
- `ar`
- `en`

The root path `/` should redirect to the default locale or detected locale.

## 3. Public Sitemap

### Home And Discovery

- `/{locale}` - Home page
- `/{locale}/courses` - Course catalog
- `/{locale}/courses/[slug]` - Course detail page
- `/{locale}/categories` - Category index
- `/{locale}/categories/[slug]` - Category landing page
- `/{locale}/instructors` - Instructor directory
- `/{locale}/instructors/[slug]` - Localized instructor profile page
- `/{locale}/search` - Search results page

### Trust And Content

- `/{locale}/about` - About the platform
- `/{locale}/how-it-works` - Marketplace explanation
- `/{locale}/pricing` - Pricing and commission explanation
- `/{locale}/faq` - Frequently asked questions
- `/{locale}/contact` - Contact page
- `/{locale}/terms` - Terms of service
- `/{locale}/privacy` - Privacy policy
- `/{locale}/refund-policy` - Refund policy
- `/{locale}/instructor-policy` - Instructor policy summary

### Conversion Pages

- `/{locale}/apply-to-teach` - Instructor application page
- `/{locale}/checkout/[orderNumber]` - Checkout completion or payment status page
- `/{locale}/payment/success` - Payment success page
- `/{locale}/payment/failure` - Payment failure page

## 4. Auth Routes

- `/{locale}/auth/sign-in`
- `/{locale}/auth/sign-up`
- `/{locale}/auth/forgot-password`
- `/{locale}/auth/reset-password`
- `/{locale}/auth/verify-email`

Auth routes must remain simple, accessible, and consistent across locales.

## 5. Dashboard Route Map

### Student Dashboard

- `/{locale}/dashboard/student` - Overview
- `/{locale}/dashboard/student/courses` - Enrolled courses
- `/{locale}/dashboard/student/courses/[courseId]` - Course workspace
- `/{locale}/dashboard/student/progress` - Progress overview
- `/{locale}/dashboard/student/orders` - Order history and receipts
- `/{locale}/dashboard/student/refunds` - Refund requests and status
- `/{locale}/dashboard/student/settings` - Profile and security settings

### Instructor Dashboard

- `/{locale}/dashboard/instructor` - Overview
- `/{locale}/dashboard/instructor/applications` - Application status
- `/{locale}/dashboard/instructor/courses` - Course list
- `/{locale}/dashboard/instructor/courses/new` - New course draft
- `/{locale}/dashboard/instructor/courses/[courseId]/revisions/[revisionId]/edit` - Revision editor
- `/{locale}/dashboard/instructor/courses/[courseId]/revisions` - Revision history
- `/{locale}/dashboard/instructor/earnings` - Revenue and payout summary
- `/{locale}/dashboard/instructor/payouts` - Payout detail view
- `/{locale}/dashboard/instructor/profile` - Public instructor profile management

### Reviewer Dashboard

- `/{locale}/dashboard/reviewer` - Review queue overview
- `/{locale}/dashboard/reviewer/revisions/[revisionId]` - Revision review screen
- `/{locale}/dashboard/reviewer/notes` - Internal review notes and escalation list

### Admin Dashboard

- `/{locale}/dashboard/admin` - Overview
- `/{locale}/dashboard/admin/instructors` - Instructor applications
- `/{locale}/dashboard/admin/courses` - Course moderation queue for submitted revisions
- `/{locale}/dashboard/admin/revisions/[revisionId]` - Review decision screen
- `/{locale}/dashboard/admin/publish` - Publish queue
- `/{locale}/dashboard/admin/categories` - Category management
- `/{locale}/dashboard/admin/users` - User and role management
- `/{locale}/dashboard/admin/audit-logs` - Audit trail viewer
- `/{locale}/dashboard/admin/settings` - Platform settings

### Finance Dashboard

- `/{locale}/dashboard/finance` - Overview
- `/{locale}/dashboard/finance/payments` - Payment reconciliation
- `/{locale}/dashboard/finance/refunds` - Refund management
- `/{locale}/dashboard/finance/payouts` - Payout batches
- `/{locale}/dashboard/finance/payouts/[batchId]` - Batch detail screen
- `/{locale}/dashboard/finance/settlements/[settlementId]` - Payout settlement detail screen
- `/{locale}/dashboard/finance/ledger` - Ledger inspection
- `/{locale}/dashboard/finance/adjustments` - Manual adjustments and reversals

## 6. Route Behavior Rules

- Public course and category pages must be indexable.
- Public instructor profile pages must be indexable when the instructor is approved and public.
- Dashboard pages must set `noindex` and require authentication.
- Payment callback and webhook routes must be server-only and hidden from navigation.
- Reusable localized layouts should be shared by locale segment rather than duplicated per route.
- Any route that mutates state should use server actions or protected route handlers.
- Revision review and publish screens must remain protected and non-indexed.

## 7. SEO Requirements

- Every public page should emit localized metadata.
- Course detail pages should include canonical URLs, locale alternates, and structured data where appropriate.
- Instructor profile pages should include canonical URLs, locale alternates, and localized metadata.
- Published courses should generate sitemap entries per locale.
- Archived or unpublished course pages should not be indexable.

## 8. Sitemap Generation Strategy

- Generate a public sitemap for all indexable pages.
- Exclude dashboards, auth pages, private checkout steps, webhook endpoints, and internal API routes.
- Use locale-specific sitemap entries for each published course and category.
- Use locale-specific sitemap entries for each approved instructor profile.
- Rebuild or revalidate sitemap data when course publication changes.

## 9. Routing Principle

If a route is visible to search engines or students, its content must be stable, localized, and backed by approved data. If a route changes money, permissions, or publication state, it must be protected and server-controlled.
