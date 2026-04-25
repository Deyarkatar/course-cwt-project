# UI Pages

## 1. Purpose

This document lists the key pages that should exist in the product and what each page is responsible for. It is a build reference for product, design, and engineering.

## 2. Public Pages

| Page | Route Pattern | Purpose | Key Actions |
| --- | --- | --- | --- |
| Home | `/{locale}` | Introduce the marketplace and drive discovery | Browse categories, search courses, apply to teach |
| Course catalog | `/{locale}/courses` | Show published courses with filters | Search, filter, sort, paginate |
| Course detail | `/{locale}/courses/[slug]` | Explain a course before purchase | View outline, preview content, buy |
| Category page | `/{locale}/categories/[slug]` | SEO landing page for one category | Browse related courses |
| Instructor directory | `/{locale}/instructors` | Show approved instructors | Explore instructor profiles |
| Instructor profile | `/{locale}/instructors/[slug]` | Show instructor brand, localized bio, and published catalog | View courses, trust signals |
| Search results | `/{locale}/search` | Search published courses and instructors | Query, filter, refine |
| About | `/{locale}/about` | Explain the platform mission | Learn about marketplace rules |
| FAQ | `/{locale}/faq` | Reduce support friction | Read answers, open contact |
| Policies | `/{locale}/terms`, `/{locale}/privacy`, `/{locale}/refund-policy`, `/{locale}/instructor-policy` | Legal and operational trust pages | Read policy details |
| Instructor application | `/{locale}/apply-to-teach` | Start the instructor onboarding process | Submit application |

## 3. Authentication Pages

| Page | Route Pattern | Purpose | Key Actions |
| --- | --- | --- | --- |
| Sign in | `/{locale}/auth/sign-in` | Authenticate existing users | Sign in, recover access |
| Sign up | `/{locale}/auth/sign-up` | Create a new account | Register, verify email or phone |
| Forgot password | `/{locale}/auth/forgot-password` | Start password recovery | Request reset |
| Reset password | `/{locale}/auth/reset-password` | Complete password recovery | Set new password |
| Verify email | `/{locale}/auth/verify-email` | Confirm account ownership | Complete verification |

## 4. Purchase And Checkout Pages

| Page | Route Pattern | Purpose | Key Actions |
| --- | --- | --- | --- |
| Checkout | `/{locale}/checkout/[orderNumber]` | Complete the payment flow | Review order, pay, retry |
| Payment success | `/{locale}/payment/success` | Confirm a successful payment | Continue to course |
| Payment failure | `/{locale}/payment/failure` | Show failed or cancelled payment state | Retry payment, contact support |
| Receipt page | `/{locale}/dashboard/student/orders/[orderId]` | Show transaction details | View receipt, download summary |

## 5. Student Dashboard Pages

| Page | Route Pattern | Purpose | Key Actions |
| --- | --- | --- | --- |
| Student overview | `/{locale}/dashboard/student` | Summarize progress and recent activity | Continue learning |
| My courses | `/{locale}/dashboard/student/courses` | List enrolled courses | Open course workspace |
| Course workspace | `/{locale}/dashboard/student/courses/[courseId]` | Learn inside a course | Read lessons, track progress |
| Progress | `/{locale}/dashboard/student/progress` | Show completion status | Review course progress |
| Orders | `/{locale}/dashboard/student/orders` | Show purchase history | Open receipt, confirm payment |
| Refunds | `/{locale}/dashboard/student/refunds` | Manage refund requests | Submit, track status |
| Settings | `/{locale}/dashboard/student/settings` | Manage profile and security | Update profile, change password |

## 6. Instructor Dashboard Pages

| Page | Route Pattern | Purpose | Key Actions |
| --- | --- | --- | --- |
| Instructor overview | `/{locale}/dashboard/instructor` | Summarize teaching activity | Jump to drafts or earnings |
| Applications | `/{locale}/dashboard/instructor/applications` | Show instructor approval status | View or update application |
| Courses | `/{locale}/dashboard/instructor/courses` | Manage all course drafts and revisions | Create, edit, submit |
| New course | `/{locale}/dashboard/instructor/courses/new` | Start a new draft | Add metadata and lessons |
| Revision editor | `/{locale}/dashboard/instructor/courses/[courseId]/revisions/[revisionId]/edit` | Edit a draft revision | Update localized content |
| Revision history | `/{locale}/dashboard/instructor/courses/[courseId]/revisions` | Track revision history | Read reviewer feedback |
| Earnings | `/{locale}/dashboard/instructor/earnings` | Show revenue and holds | Inspect payouts |
| Payouts | `/{locale}/dashboard/instructor/payouts` | Show payout history | Review batch status |
| Profile | `/{locale}/dashboard/instructor/profile` | Manage public instructor identity | Update brand and bio |

## 7. Review And Admin Pages

| Page | Route Pattern | Purpose | Key Actions |
| --- | --- | --- | --- |
| Reviewer queue | `/{locale}/dashboard/reviewer` | Show pending submissions | Open review items |
| Reviewer detail | `/{locale}/dashboard/reviewer/revisions/[revisionId]` | Review course content | Add notes, request changes |
| Admin overview | `/{locale}/dashboard/admin` | Platform operations summary | Monitor queues |
| Instructor applications | `/{locale}/dashboard/admin/instructors` | Approve or reject instructors | Review applicants |
| Course moderation | `/{locale}/dashboard/admin/courses` | Review submitted course revisions | Approve, reject, suspend |
| Revision review | `/{locale}/dashboard/admin/revisions/[revisionId]` | Final review and approval decisions | Approve, request changes, reject |
| Publish queue | `/{locale}/dashboard/admin/publish` | Control public publication | Publish approved revisions |
| Categories | `/{locale}/dashboard/admin/categories` | Manage taxonomy | Create, edit, reorder |
| Users and roles | `/{locale}/dashboard/admin/users` | Manage access control | Assign roles |
| Audit logs | `/{locale}/dashboard/admin/audit-logs` | Inspect sensitive actions | Investigate changes |
| Settings | `/{locale}/dashboard/admin/settings` | Configure platform rules | Update defaults |

## 8. Finance Pages

| Page | Route Pattern | Purpose | Key Actions |
| --- | --- | --- | --- |
| Finance overview | `/{locale}/dashboard/finance` | Show finance health | Check totals and alerts |
| Payments | `/{locale}/dashboard/finance/payments` | Reconcile provider payments | Match transactions |
| Refunds | `/{locale}/dashboard/finance/refunds` | Review refunds | Approve or inspect |
| Payouts | `/{locale}/dashboard/finance/payouts` | Manage payout batches | Create, release, retry |
| Payout detail | `/{locale}/dashboard/finance/payouts/[batchId]` | Inspect one payout batch | Review items |
| Settlement detail | `/{locale}/dashboard/finance/settlements/[settlementId]` | Inspect one manual or batch settlement | Review proof of transfer |
| Ledger | `/{locale}/dashboard/finance/ledger` | Inspect financial history | Filter, trace, export |
| Adjustments | `/{locale}/dashboard/finance/adjustments` | Record reversals or manual corrections | Create adjustment |

## 9. Design Expectations Per Page Type

- Public pages should be polished, lightweight, and highly indexable.
- Checkout pages should reduce friction and make payment status obvious.
- Dashboard pages should prioritize density, speed, and clarity over decorative design.
- Finance pages should emphasize traceability and auditability.
- Review pages should make status, notes, and history impossible to miss.

## 10. Shared UI Patterns

- Locale switcher.
- Course cards.
- Instructor cards.
- Status badges.
- Pricing and commission displays.
- Payable balance badges and settlement state indicators.
- Progress bars.
- Empty states.
- Tables with filtering and pagination.
- Confirmation dialogs for destructive or financial actions.

## 11. Page Implementation Principle

Each page should have one primary job. If a page tries to sell, teach, moderate, approve revisions, publish content, and reconcile money at the same time, it is too broad and should be split into smaller screens.
