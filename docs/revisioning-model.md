# Revisioning Model

## 1. Purpose

Kurd Courses must preserve stable course identity while allowing instructors to continue improving content after publication. The product therefore uses a revision model: the course is the stable marketplace object, while revisions are the authored and reviewed content snapshots.

## 2. Core Decision

- `Course` is the stable business object that owns ownership, category, pricing policy, and public identity.
- `CourseRevision` is the unit of drafting, review, approval, and publication.
- `LessonRevision` belongs to a `CourseRevision`.
- Published content is immutable.
- Any post-publication update must create a new draft revision copied from the latest published revision.

## 3. Revision Lifecycle

Recommended revision statuses:

- `DRAFT`
- `SUBMITTED`
- `UNDER_REVIEW`
- `CHANGES_REQUESTED`
- `APPROVED`
- `PUBLISHED`
- `REJECTED`
- `RETRACTED`
- `ARCHIVED`

## 4. Course Versus Revision

| Object | Responsibility | Mutable After Publish |
| --- | --- | --- |
| `Course` | Ownership, category, public identity, current lifecycle, current approved revision pointer, current published revision pointer | Limited, not content-bearing |
| `CourseRevision` | Actual course content, locale text, assets, pricing snapshot, review decisions | No, once published |
| `LessonRevision` | Lesson content inside a course revision | No, once published |
| `CourseRevisionTranslation` | Localized public metadata for a revision | No, once published |
| `LessonRevisionTranslation` | Localized lesson content for a revision | No, once published |

## 5. Revision Numbers

- `CourseRevision.revisionNumber` must increment monotonically per course.
- The first authoring revision is `1`.
- A new draft created after publication should copy the published revision into a new revision number and start in `DRAFT`.
- The published revision pointer on `Course` must always reference a single immutable revision.

## 6. Publication Rule

Approval and publication are separate actions.

1. A reviewer or admin reviews a submitted revision.
2. An admin marks the revision `APPROVED` when it meets platform standards.
3. An admin or publish job performs the publish action.
4. The publish action creates or updates a publication record and sets the course’s current published revision pointer.
5. Public pages only read from the published revision snapshot.

## 7. Lesson Revision Rules

- Lessons must be versioned within the course revision that contains them.
- A published course revision may not be edited in place.
- Any lesson change after publication requires a new course revision.
- Lesson ordering is part of the revision snapshot and may not drift independently from the course revision.

## 8. SEO And Slug Rules

- Public slugs are stored per locale on the revision translation tables.
- Published revision slugs are the SEO source of truth.
- A new revision may reuse a slug only if it remains the canonical published slug for that locale.
- Slugs should be normalized deterministically by server-side utilities.

## 9. Audit And Traceability

Every revision should preserve:
- Source revision id if copied forward.
- Submitted by user id.
- Reviewed by user id.
- Change notes.
- Publish timestamp.
- Publish actor.
- Status history.

Status history must be append-only.

Course lifecycle history is also append-only and is tracked separately from revision decisions.

## 10. Engineering Consequence

Application code should never edit published revision records directly. It should create a new revision and move that revision through the workflow.