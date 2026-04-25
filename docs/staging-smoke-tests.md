# Staging Smoke Tests

Run these tests after `npm run env:check -- --mode staging` passes and real `DATABASE_URL`, SMTP, FIB, support inbox, and deployment secrets are configured. Do not use fake provider success responses for sign-off.

## Auth

1. Sign up a new student.
2. Receive the verification email through SMTP.
3. Open the verification link and confirm the account is verified.
4. Sign out.
5. Sign in with the new student account.
6. Request forgot password.
7. Receive the reset email through SMTP.
8. Reset the password through the emailed link.
9. Confirm the old password no longer works and the new password works.
10. Reuse the reset link and confirm it is rejected as consumed or invalid.

## Instructor

1. Sign in as a student without instructor approval.
2. Apply to teach.
3. Sign in as admin and approve the instructor application.
4. Sign in as the approved instructor.
5. Create a draft course.
6. Edit the draft content.
7. Submit the draft for review.
8. Confirm the instructor cannot publish the course directly.

## Course Workflow

1. Sign in as reviewer.
2. Start review for the submitted course.
3. Request changes and confirm the instructor can see the change request.
4. Fix the course and resubmit as the instructor.
5. Sign in as admin.
6. Approve the revision.
7. Confirm the approved course is still not public before publication.
8. Publish the approved revision.
9. Confirm the public course detail page loads.
10. Confirm unpublished, rejected, suspended, or archived courses do not appear in the public catalog.

## Commerce

1. Sign in as a student.
2. Start checkout for a published course.
3. Confirm the server-derived price is used.
4. Complete a staging FIB payment.
5. Confirm callback and webhook processing mark the payment captured.
6. Confirm enrollment is created only after verified capture.
7. Confirm the student can access the enrolled course.
8. Replay the same webhook event.
9. Confirm enrollment is not duplicated.
10. Confirm ledger transactions are not duplicated.

## Finance

1. Sign in as finance manager.
2. Confirm capture ledger entries exist: `GROSS_SALE`, `PLATFORM_COMMISSION`, and `INSTRUCTOR_EARNINGS_HOLD`.
3. Request a refund as the student within the policy window.
4. Approve and process the refund as finance manager.
5. Confirm reversal ledger entries are created.
6. Confirm instructor held and available balances are updated.
7. Run payout hold and release flow after the hold window or with eligible seed data.
8. Create a payout batch.
9. Add a manual settlement reference or proof.
10. Confirm payout settlement is audit logged.

## Security

1. Confirm an instructor cannot publish directly.
2. Confirm a reviewer cannot publish.
3. Confirm a student cannot access another student's order or refund.
4. Confirm an instructor cannot manage another instructor's course.
5. Confirm finance pages require finance manager or super admin role.
6. Confirm job routes reject requests without `x-kurd-job-secret`.
7. Confirm job routes accept requests only with the correct `INTERNAL_JOB_SECRET`.

## SEO And Routes

1. Load `/sitemap.xml`.
2. Load `/robots.txt`.
3. Confirm public pages load for `ku`, `ar`, and `en`.
4. Confirm public trust and legal pages load.
5. Confirm auth routes are noindex.
6. Confirm dashboard routes are noindex and require auth.
7. Confirm checkout and payment status routes are noindex.
8. Confirm API, callback, webhook, and job routes are disallowed or non-public where appropriate.

## Email Recovery Hardening

1. Submit repeated forgot-password requests beyond `AUTH_RECOVERY_RATE_LIMIT_MAX_REQUESTS` within the configured window.
2. Confirm the UI still returns a generic response.
3. Confirm additional emails are not issued beyond the limit.
4. Run `POST /api/jobs/cleanup-auth-tokens` with `x-kurd-job-secret`.
5. Confirm expired auth tokens are deleted and an audit log is written.
