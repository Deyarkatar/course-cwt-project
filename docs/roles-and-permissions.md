# Roles And Permissions

## 1. Role Model

The platform uses role-based authorization with server-side enforcement. Roles describe what a user can do operationally, but approval state and entity ownership still matter. A user may hold more than one role when the business needs it.

## 2. Roles

### 2.1 Student

Students buy and consume courses.

Allowed actions:
- Create and manage their own account.
- Browse published content.
- Purchase courses.
- Access enrolled lessons.
- Track progress and completion.
- Request refunds within the policy window.
- Leave reviews when the course policy allows it.

Not allowed:
- Create public course content.
- Approve, reject, or publish courses.
- View private instructor or finance data.
- Access other students’ orders or progress.

### 2.2 Instructor

Instructors create courses after approval to publish on the marketplace.

Allowed actions:
- Complete an instructor application.
- Edit their own instructor profile.
- Create and save course drafts.
- Upload course assets and lesson content.
- Submit courses for review.
- View sales, enrollments, and payout summaries for their own courses.

Not allowed:
- Publish a course directly without platform approval.
- Modify another instructor’s course.
- Override payment or payout records.
- Access finance tools outside their own earnings reports.

### 2.3 Reviewer

Reviewers perform content quality checks and moderation support.

Allowed actions:
- Review submitted course content.
- Request changes.
- Recommend approval or rejection.
- Add internal review notes.
- Escalate issues to admins.

Not allowed:
- Release payouts.
- Change platform finance settings.
- Create instructor roles or approve instructor applications unless explicitly delegated.
- Publish content without admin authority.
- Finalize course approval, publication, suspension, or archival decisions unless explicitly delegated and recorded as admin authority.

### 2.4 Admin

Admins manage the marketplace day to day.

Allowed actions:
- Approve or reject instructor applications.
- Review, approve, reject, suspend, archive, and publish courses.
- Manage categories, featured placements, and moderation queues.
- View platform-level reporting.
- Manage support escalations.

Not allowed:
- Bypass financial controls designed for finance managers unless they also hold that role.
- Modify system-level security or super admin assignments unless explicitly allowed by governance.

### 2.5 Super Admin

Super admins hold the highest operational authority.

Allowed actions:
- Perform every admin action.
- Assign and revoke roles.
- Manage global platform settings.
- Override emergency operational controls.
- Recover from exceptional incidents.

Not allowed:
- Break audit requirements.
- Delete accounting history.
- Remove the need for server-side authorization checks.

### 2.6 Finance Manager

Finance managers control payouts, refunds, and reconciliation.

Allowed actions:
- Review payment settlements.
- Process or approve refunds within the policy and authority level.
- Release instructor payouts after hold and risk checks.
- Inspect ledger entries and payout batches.
- Reconcile chargebacks, reversals, and negative balances.

Not allowed:
- Approve course content.
- Publish courses.
- Change instructor content or course structure.
- Reassign user roles unless explicitly delegated.

## 3. Permission Matrix

| Capability | Student | Instructor | Reviewer | Admin | Super Admin | Finance Manager |
| --- | --- | --- | --- | --- | --- | --- |
| Browse public courses | Yes | Yes | Yes | Yes | Yes | Yes |
| Purchase courses | Yes | Yes | Yes | Yes | Yes | Yes |
| Access enrolled lessons | Yes | Yes | Yes | Yes | Yes | Yes |
| Apply as instructor | Yes | Yes | Yes | Yes | Yes | Yes |
| Create course drafts | No | Yes if approved | No | Yes | Yes | No |
| Submit course revision for review | No | Yes if approved | No | Yes | Yes | No |
| Review submitted revisions | No | No | Yes | Yes | Yes | No |
| Request changes on revisions | No | No | Yes | Yes | Yes | No |
| Approve instructor applications | No | No | No | Yes | Yes | No |
| Approve or reject course revisions | No | No | No | Yes | Yes | No |
| Publish course revisions | No | No | No | Yes | Yes | No |
| Suspend or archive courses | No | No | No | Yes | Yes | No |
| Process refunds | No | No | No | No | Yes | Yes |
| Release payouts | No | No | No | No | Yes | Yes |
| Assign roles | No | No | No | No | Yes | No |
| View platform finance ledgers | No | Limited own data | Limited | Limited | Yes | Yes |

## 4. Approval Dependencies

- A user must be approved as an instructor before publishing tools are enabled.
- A course revision must pass moderation before it can be published.
- A payout can be released only after the hold period ends and no refund or chargeback condition blocks the balance.
- A refund may require finance approval depending on amount, age, and provider state.

## 5. Enforcement Rules

- Every protected server action must check both role and entity ownership.
- Roles alone are not enough. A valid role does not grant access to another user’s course, order, refund, or payout record.
- Reviewer authority ends at review recommendations and change requests.
- Admin authority covers final content moderation decisions and public publication.
- Finance authority covers settlement, refund execution, payout release, and ledger reconciliation.
- Admin actions must be auditable.
- Finance actions must be auditable.
- Super admin access must be rare and traceable.

## 6. Design Principle

Authorization should read like a policy decision, not a UI condition. The UI may hide actions, but the server must be the final source of truth.
