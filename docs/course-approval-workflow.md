# Course Approval Workflow

## 1. Workflow Purpose

This workflow defines the lifecycle of a course revision from draft creation through publication, suspension, and archival. It ensures that the marketplace stays closed, quality-controlled, and audit-friendly.

## 2. Status Model

The system uses two related state machines:

- `Course` lifecycle status for the stable marketplace object.
- `CourseRevision` workflow status for authored content.

### Course lifecycle statuses

- `ACTIVE`
- `SUSPENDED`
- `ARCHIVED`

Course lifecycle transitions are recorded in `CourseStatusHistory`. Revision transitions remain append-only in `CourseRevisionStatusHistory`.

### CourseRevision workflow statuses

- `DRAFT`
- `SUBMITTED`
- `UNDER_REVIEW`
- `CHANGES_REQUESTED`
- `APPROVED`
- `PUBLISHED`
- `REJECTED`
- `RETRACTED`
- `ARCHIVED`

## 3. Status Definitions

### `DRAFT`

The instructor is actively building the revision. The revision is private and invisible to students.

### `SUBMITTED`

The instructor has finalized the current revision and requested review.

### `UNDER_REVIEW`

A reviewer or admin is actively evaluating the submission.

### `CHANGES_REQUESTED`

The reviewer or admin found issues that must be fixed before approval can continue.

### `APPROVED`

The revision meets marketplace standards and is approved for publication. It is not necessarily public until the platform completes the publish action.

### `PUBLISHED`

The revision is visible in the public catalog and may be purchased by students.

### `REJECTED`

The submission was declined. The current review cycle ends, but the instructor may create a revised submission later.

### `RETRACTED`

The instructor or platform withdrew the revision before publication.

### `SUSPENDED`

The parent course has been removed from public visibility because of quality, trust, legal, refund, or safety concerns.

### `ARCHIVED`

The parent course or published revision is retired and no longer active for public sale. Historical records remain intact.

## 4. Allowed Transitions

| From | To | Actor | Notes |
| --- | --- | --- | --- |
| `DRAFT` | `SUBMITTED` | Instructor | Current revision is ready for review |
| `SUBMITTED` | `UNDER_REVIEW` | Reviewer or Admin | Review queue claims the revision |
| `UNDER_REVIEW` | `CHANGES_REQUESTED` | Reviewer or Admin | Fixes are required before approval |
| `UNDER_REVIEW` | `APPROVED` | Admin | Revision meets standards |
| `UNDER_REVIEW` | `REJECTED` | Admin | Revision is declined |
| `APPROVED` | `PUBLISHED` | Admin or controlled publish job | Publication is platform-controlled |
| `PUBLISHED` | `SUSPENDED` | Admin or Super Admin | Immediate removal from public view |
| `PUBLISHED` | `ARCHIVED` | Admin or Super Admin | Retired from sale |
| `SUSPENDED` | `UNDER_REVIEW` | Admin | Re-review after remediation |
| `SUSPENDED` | `ARCHIVED` | Admin or Super Admin | Closed after enforcement or retirement |
| `CHANGES_REQUESTED` | `DRAFT` | Instructor | Instructor returns to editing |
| `REJECTED` | `DRAFT` | Instructor | A new revision begins after rejection |
| `RETRACTED` | `DRAFT` | Instructor | Revision withdrawn before publication |
| `ARCHIVED` | `DRAFT` | Instructor | Only if the platform explicitly allows relaunch |

## 5. Review Responsibilities

### Reviewer

- Inspect content quality, completeness, and policy compliance.
- Add notes and request changes.
- Escalate risky or borderline submissions to an admin.
- Reviewers may not publish content or finalize finance decisions.

### Admin

- Make the final approval, rejection, suspension, or publish decision.
- Ensure the course is compatible with platform policy, category structure, and public presentation standards.
- Admins own the final publish decision, but the publish action remains a separate server-side transition from approval.

### Super Admin

- Override workflow decisions only when operational governance requires it.
- Preserve auditability and historical status records.

## 6. Review Checklist

A submission should be checked for:
- Accurate title and description.
- Correct locale coverage.
- Complete lesson structure.
- Working media and attachments.
- Appropriate pricing.
- No rights violations.
- No misleading claims.
- Proper category and language assignment.
- Course quality that matches the requested price point.
- Revision integrity, including revision number, copied-forward content, and lesson ordering.

## 7. Publication Rules

- Approval does not automatically mean public visibility unless the platform performs the publish transition.
- Approval writes the approved revision pointer on `Course` and publication writes the published revision pointer separately.
- Only server-side logic may change a revision to `PUBLISHED`.
- Publishing must write an audit entry with the actor and the approved revision id.
- Public pages must only display the latest published revision.
- A published revision is immutable. Any change after publication creates a new `DRAFT` revision.

## 8. Suspension And Archival Rules

- `SUSPENDED` means the course is removed from sale immediately.
- Suspended courses retain all historical sales, enrollments, and revision history.
- `ARCHIVED` means the course is no longer active for sale but remains in history.
- Reinstatement requires an explicit server-side transition and audit record.

## 9. Required Metadata Per Submission

Each submission should include:
- Course title per locale.
- Public slug per locale.
- Short and long descriptions.
- Category.
- Level.
- Price in IQD.
- At least one lesson with default-locale content and ordering.
- Preview assets.
- Instructor identity and course ownership reference.
- Submission notes from the instructor.
- Source revision id when the revision was cloned from a previous published version.

## 10. Audit And Traceability

Every transition must record:
- Previous status.
- New status.
- Actor user id.
- Timestamp.
- Reason or review note.
- Submission or revision id.

Status history is append-only. Historical review decisions must never be overwritten.

## 11. Operational SLA Targets

- Normal submissions should enter review within one business day.
- Standard review turnaround should target 48 hours or less.
- High-risk or finance-sensitive content may take longer when additional checks are required.

## 12. Workflow Principle

The workflow must always preserve the difference between content being approved and content being public. That separation is a core marketplace control, not an implementation detail.
