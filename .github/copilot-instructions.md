# Copilot Instructions for Kurd Courses

These instructions apply to all code written for this repository.

## Product Rules To Preserve

- Kurd Courses is a **closed marketplace**. Instructors do not publish content directly to the public catalog.
- A course becomes public only after the platform approves it and explicitly publishes it.
- The platform keeps **30%** of eligible revenue and the instructor receives **70%**.
- First-class payment support must target **FIB web payments** first, with a provider-agnostic adapter layer for future local payment providers.
- Primary languages are Kurdish, Arabic, and English. Public routes must be locale-aware.
- All monetary values are handled in **IQD** using integer storage in the smallest supported unit. Do not use floating-point math for money.

## Architecture Rules

- Use **Next.js 16 App Router** with TypeScript.
- Prefer **server components** by default. Add `use client` only when interactivity requires it.
- Keep route files thin. Put business rules in feature modules and server-side services.
- Use **server actions** for authenticated mutations unless a route handler is required for a webhook or external callback.
- Keep data access inside server-only modules. Never call Prisma from client components.
- Model complex workflows as explicit state machines with enums or unions. Do not infer state from UI labels.
- Treat payment confirmation, course publication, enrollment, refunds, and payouts as transactional flows.
- Use locale-aware route params and translation tables for content that appears on SEO pages.
- Favor feature-based structure over framework-driven structure once a domain has non-trivial logic.

## Coding Style

- Write TypeScript with strict types and no implicit `any`.
- Prefer named exports for shared components, utilities, and services.
- Keep components small and composable. Extract reusable UI instead of duplicating markup.
- Use pure functions for pricing, status transitions, commission calculations, and permission checks.
- Keep state minimal and local. Do not introduce global state unless the feature clearly needs it.
- Use semantic HTML, accessible labels, and keyboard-friendly interactions.
- Build mobile-first layouts and scale up with Tailwind utilities.
- Prefer clear, descriptive names over abbreviations.

## Validation Rules

- Validate all external input on the server with a schema validator such as Zod.
- Never trust client-provided values for price, course status, payment status, role, or payout eligibility.
- Recompute permissions, totals, commission, and payout amounts on the server.
- Make idempotency a first-class requirement for payment webhooks and payout jobs.
- All approval and finance actions must leave an audit trail.

## Security Rules

- Enforce authorization on every server action, route handler, and data mutation.
- Assume public requests are untrusted even when they originate from authenticated users.
- Keep secrets, provider credentials, and webhooks server-side only.
- Verify payment webhooks with provider signatures or equivalent verification logic.
- Never expose raw internal identifiers or provider secrets in UI copy, URLs, or logs.
- Use defense-in-depth for finance actions: auth, validation, transaction boundaries, and audit logs.
- Do not allow course publishing, payout release, or refund reversal from the client without server approval.

## Data Rules

- Use Prisma models with singular names and explicit relations.
- Prefer append-only records for ledgers, audit logs, review decisions, and payment events.
- Soft-delete or archive business records when history must be preserved.
- Keep localized content in translation tables when the content affects public SEO pages.
- Index the fields used for locale lookup, course slug lookup, status filtering, instructor ownership, and payment reconciliation.

## Naming Conventions

- Components: `PascalCase`.
- Functions, variables, and props: `camelCase`.
- Route folders and URL segments: `kebab-case`.
- Prisma models: singular `PascalCase`.
- Enum values: `UPPER_SNAKE_CASE` or stable uppercase identifiers, consistently applied across schema and code.
- Use consistent domain terms: `Course`, `Enrollment`, `Order`, `Payment`, `Refund`, `Payout`, `LedgerEntry`, `InstructorApplication`.

## Documentation Rules

- Update the relevant document in `/docs` whenever you change business rules, workflow states, roles, money flow, or route structure.
- Keep documentation concrete and implementation-ready. Avoid generic product language.
- When adding a new feature, document the server boundary, database impact, permission impact, and user impact.
- Keep README content aligned with the current project structure and development phases.

## What To Avoid

- Do not implement open publishing or self-serve public course creation.
- Do not use floats, `parseFloat`, or string concatenation for financial values.
- Do not place business logic inside React components or client-side hooks.
- Do not duplicate payment calculations in the UI and server.
- Do not add new dependencies unless they solve a real architectural need.
- Do not hard-code locale strings or currency formatting logic in multiple places.
- Do not write code that bypasses approval, refund-safe payout, or audit requirements.
- Do not assume a course is publishable just because an instructor saved it or submitted it.

## Preferred Implementation Pattern

1. Validate input.
2. Check permissions.
3. Load current state from the database.
4. Recompute server-side business rules.
5. Write changes in a transaction.
6. Record an audit entry or domain event.
7. Return a minimal typed response.

Use this pattern for course submission, course approval, payment confirmation, refunds, and payout operations.
