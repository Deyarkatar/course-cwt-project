# API Routes

## 1. Purpose

This document defines the route naming and boundary rules for server actions, route handlers, webhooks, and internal jobs. The goal is to keep the UI thin and prevent the app from drifting into a generic JSON API that duplicates business logic.

## 2. Core Decision

- Use **server actions** for authenticated user-triggered mutations from the App Router UI.
- Use **route handlers** only for webhooks, external callbacks, scheduled jobs, health checks, and other non-UI entry points.
- Do not create a broad public REST API for the MVP unless a route is required by an external integration.

## 3. Server Action Naming

Preferred location:
- `features/<domain>/actions.ts`
- `features/<domain>/server-actions.ts`

Naming pattern:
- `signUp`
- `signIn`
- `signOut`
- `createCourseDraft`
- `submitCourseRevision`
- `approveCourseRevision`
- `publishCourseRevision`
- `createOrder`
- `confirmPayment`
- `requestRefund`
- `approveRefund`
- `recordPaymentWebhookEvent`
- `reconcilePaymentWebhook`
- `releasePayout`
- `createPayoutSettlement`
- `attachPayoutTransferProof`
- `recordManualAdjustment`

Rules:
- Actions must validate input server-side.
- Actions must check authorization server-side.
- Actions must never trust client-supplied status or role claims.

## 4. Route Handler Naming

### Webhooks

- `app/api/webhooks/fib/payment/route.ts`
- `app/api/webhooks/fib/refund/route.ts`
- `app/api/webhooks/[provider]/payment/route.ts`
- `app/api/webhooks/[provider]/refund/route.ts`

### External Callbacks

- `app/api/callbacks/fib/payment/route.ts`
- `app/api/callbacks/[provider]/payment/route.ts`

### Scheduled Jobs

- `app/api/jobs/payouts/route.ts`
- `app/api/jobs/reindex-catalog/route.ts`
- `app/api/jobs/reconcile-payments/route.ts`
- `app/api/jobs/cleanup-auth-tokens/route.ts`

### Health And Diagnostics

- `app/api/health/route.ts`
- `app/api/ready/route.ts`

## 5. Route Behavior Rules

- Webhook routes must verify provider signatures and idempotency keys.
- Callback routes must treat provider responses as untrusted until verified.
- Job routes must be protected by internal secret checks or platform scheduler auth.
- Expired auth-token cleanup must run through the protected `cleanup-auth-tokens` job or an equivalent trusted scheduler task.
- Health routes must reveal only operational status, not secrets.
- User-facing mutations must not be exposed as unauthenticated JSON endpoints.

## 6. Internal Naming Conventions

Use the same domain verbs across code and docs:
- `create`
- `submit`
- `review`
- `approve`
- `publish`
- `suspend`
- `archive`
- `capture`
- `release`
- `settle`
- `refund`
- `reconcile`

## 7. Payment Route Rule

Payment webhooks and callbacks are external integration points, not app APIs. Their job is to verify provider events and hand control back to the server-side commerce services.

## 8. Implementation Rule

If a route can be expressed as a server action inside the authenticated app, it should be a server action rather than a custom API endpoint.
