# Database Schema

## 1. Modeling Principles

- Use **PostgreSQL** with **Prisma**.
- Use singular Prisma model names.
- Store money as integer minor units in IQD.
- Prefer append-only records for financial, moderation, and audit data.
- Use translation tables for any content that appears on SEO-facing localized pages.
- Never delete transactional records when history must be preserved; archive or soft-delete instead.
- Course and lesson content must be revision-based and immutable once published.
- Finance must use an append-only journal model with transaction groups and balanced lines.

## 2. Core Identity and Access Tables

### 2.1 `User`

Represents an authenticated account.

Key fields:
- `id`
- `email`
- `phoneNumber`
- `passwordHash` or external auth reference
- `fullName`
- `avatarUrl`
- `status`
- `createdAt`
- `updatedAt`

Relationships:
- One `User` can have many `UserRole` rows.
- One `User` can have one `StudentProfile`.
- One `User` can have one `InstructorProfile`.
- One `User` can submit many `InstructorApplication` records over time.

### 2.2 `Role`

Represents platform authorization roles.

Values:
- `STUDENT`
- `INSTRUCTOR`
- `REVIEWER`
- `ADMIN`
- `SUPER_ADMIN`
- `FINANCE_MANAGER`

Relationships:
- Many-to-many with `User` through `UserRole`.

### 2.3 `UserRole`

Join table linking users to roles.

Key fields:
- `userId`
- `roleId`
- `assignedByUserId`
- `assignedAt`

### 2.4 `Session`

Stores active login sessions when using database-backed sessions.

Key fields:
- `id`
- `userId`
- `expiresAt`
- `createdAt`
- `lastSeenAt`

### 2.5 `AuditLog`

Append-only table for security, moderation, and finance actions.

Key fields:
- `id`
- `actorUserId`
- `actionType`
- `entityType`
- `entityId`
- `beforeJson`
- `afterJson`
- `metadataJson`
- `createdAt`

## 3. Instructor Onboarding Tables

### 3.1 `InstructorApplication`

Represents an instructor request to join the marketplace.

Key fields:
- `id`
- `userId`
- `displayName`
- `bio`
- `specialties`
- `identityVerificationStatus`
- `status`
- `reviewedByUserId`
- `reviewedAt`
- `rejectionReason`

Relationships:
- Belongs to one `User`.
- Reviewed by one admin or reviewer user.

### 3.2 `InstructorProfile`

Represents an approved instructor profile.

Key fields:
- `id`
- `userId`
- `legalName`
- `brandName`
- `country`
- `city`
- `paymentDestinationType`
- `paymentDestinationMasked`
- `status`
- `approvedAt`
- `approvedByUserId`

Relationships:
- One-to-one with `User`.
- Owns many `Course` rows.
- Owns many `PayoutItem` rows through earnings.

### 3.3 `InstructorProfileTranslation`

Localized public profile data for SEO and the instructor directory.

Key fields:
- `id`
- `instructorProfileId`
- `locale`
- `displayName`
- `slug`
- `headline`
- `bio`
- `seoTitle`
- `seoDescription`

Constraints:
- Unique `instructorProfileId + locale`
- Unique `locale + slug`

### 3.4 `InstructorProfileSlugHistory`

Records previous localized instructor slugs for redirect safety.

Key fields:
- `id`
- `instructorProfileTranslationId`
- `previousSlug`
- `locale`
- `createdAt`

## 4. Catalog Tables

### 4.1 `Category`

Course grouping entity.

Key fields:
- `id`
- `parentCategoryId`
- `sortOrder`
- `status`
- `createdAt`

Relationships:
- Self-referencing hierarchy.
- One category has many `CategoryTranslation` rows.
- One category has many courses.

### 4.2 `CategoryTranslation`

Localized category data.

Key fields:
- `id`
- `categoryId`
- `locale`
- `name`
- `slug`
- `description`

Constraints:
- Unique `categoryId + locale`
- Unique `locale + slug`

### 4.3 `Course`

Core marketplace entity and stable container for revisions.

Key fields:
- `id`
- `instructorProfileId`
- `categoryId`
- `status`
- `currentApprovedRevisionId`
- `currentPublishedRevisionId`
- `currentDraftRevisionId`
- `publishedAt`
- `archivedAt`
- `createdAt`
- `updatedAt`

Status values:
- `ACTIVE`
- `SUSPENDED`
- `ARCHIVED`

Relationships:
- Belongs to one instructor profile.
- Belongs to one category.
- Has many `CourseRevision` rows.
- Has many `Enrollment` rows.
- Has many `OrderItem` rows.
- Has many `CourseStatusHistory` rows.

### 4.4 `CourseRevision`

Immutable authored snapshot used for review and publication.

Key fields:
- `id`
- `courseId`
- `revisionNumber`
- `status`
- `copiedFromRevisionId`
- `submittedByUserId`
- `reviewedByUserId`
- `changeSummary`
- `level`
- `languageScope`
- `priceMinor`
- `currencyCode`
- `defaultLocale`
- `submittedAt`
- `reviewedAt`
- `approvedAt`
- `publishedAt`
- `archivedAt`
- `createdAt`
- `updatedAt`

Status values:
- `DRAFT`
- `SUBMITTED`
- `UNDER_REVIEW`
- `CHANGES_REQUESTED`
- `APPROVED`
- `PUBLISHED`
- `REJECTED`
- `RETRACTED`
- `ARCHIVED`

Relationships:
- Belongs to one course.
- May copy from a previous revision.
- Has many `CourseRevisionTranslation` rows.
- Has many `LessonRevision` rows.
- Has many `CourseRevisionAsset` rows.

### 4.5 `CourseRevisionTranslation`

Localized public course metadata for a specific revision.

Key fields:
- `id`
- `courseRevisionId`
- `locale`
- `title`
- `slug`
- `shortDescription`
- `longDescription`
- `seoTitle`
- `seoDescription`
- `requirements`
- `whatYouWillLearn`

Constraints:
- Unique `courseRevisionId + locale`
- Unique `locale + slug`

### 4.6 `CourseRevisionAsset`

Represents course media such as thumbnails, preview videos, and downloadable attachments for a specific revision.

Key fields:
- `id`
- `courseRevisionId`
- `assetType`
- `storageKey`
- `mimeType`
- `sizeBytes`
- `createdAt`

### 4.7 `LessonRevision`

Revisioned lesson structure tied to a course revision.

Key fields:
- `id`
- `courseRevisionId`
- `sortOrder`
- `lessonType`
- `status`
- `createdAt`

Relationships:
- Belongs to one course revision.
- Has many `LessonRevisionTranslation` rows.

### 4.8 `LessonRevisionTranslation`

Localized lesson content for a specific revision.

Key fields:
- `id`
- `lessonRevisionId`
- `locale`
- `title`
- `contentBody`
- `videoUrl`
- `resourceUrl`

## 5. Workflow and Moderation Tables

### 5.1 `CourseReviewDecision`

Append-only review action record.

Key fields:
- `id`
- `courseRevisionId`
- `reviewerUserId`
- `decision`
- `notes`
- `createdAt`

Decision values:
- `REQUEST_CHANGES`
- `APPROVE`
- `REJECT`
- `SUSPEND`
- `PUBLISH`

### 5.2 `CourseStatusHistory`

Append-only lifecycle history for the `Course` aggregate.

Key fields:
- `id`
- `courseId`
- `fromStatus`
- `toStatus`
- `changedByUserId`
- `changeReason`
- `createdAt`

### 5.3 `CourseRevisionStatusHistory`

Tracks every course state transition.

Key fields:
- `id`
- `courseId`
- `courseRevisionId`
- `fromStatus`
- `toStatus`
- `changedByUserId`
- `changeReason`
- `createdAt`

### 5.3 `CoursePublication`

Records each successful publication event and the revision that became public.

Key fields:
- `id`
- `courseId`
- `courseRevisionId`
- `publishedByUserId`
- `publishedAt`
- `publicationReason`
- `createdAt`

## 6. Commerce Tables

### 6.1 `Order`

Represents a student purchase attempt or completed purchase.

Key fields:
- `id`
- `orderNumber`
- `userId`
- `status`
- `subtotalMinor`
- `discountMinor`
- `totalMinor`
- `currencyCode`
- `createdAt`
- `paidAt`

Relationships:
- Belongs to one buyer user.
- Has many `OrderItem` rows.
- Has one or more `Payment` rows.
- Has many `Refund` rows.

### 6.2 `OrderItem`

Represents the course or product within an order.

Key fields:
- `id`
- `orderId`
- `courseId`
- `quantity`
- `unitPriceMinor`
- `platformCommissionMinor`
- `instructorShareMinor`

### 6.3 `Payment`

Represents a payment attempt and its lifecycle.

Key fields:
- `id`
- `orderId`
- `providerCode`
- `providerReference`
- `status`
- `amountMinor`
- `currencyCode`
- `verifiedAt`
- `rawPayloadJson`

Constraints:
- Unique `providerCode + providerReference`

### 6.4 `PaymentWebhookEvent`

Stores every incoming provider event for idempotency and reconciliation.

Key fields:
- `id`
- `providerCode`
- `providerReference`
- `eventType`
- `status`
- `receivedAt`
- `processedAt`
- `payloadJson`
- `orderId`
- `paymentId`

Constraints:
- Unique `providerCode + providerReference + eventType`

### 6.5 `Refund`

Represents a refund request or processed refund.

Key fields:
- `id`
- `orderId`
- `paymentId`
- `requestedByUserId`
- `status`
- `amountMinor`
- `reason`
- `processedByUserId`
- `processedAt`

### 6.6 `PaymentReconciliationRecord`

Tracks internal reconciliation between provider data, orders, and ledger entries.

Key fields:
- `id`
- `paymentId`
- `providerCode`
- `providerReference`
- `reconciliationStatus`
- `reconciledByUserId`
- `reconciledAt`
- `notes`

## 7. Learning Tables

### 7.1 `Enrollment`

Represents a student’s access to a course after successful payment or admin grant.

Key fields:
- `id`
- `userId`
- `courseId`
- `orderId`
- `status`
- `enrolledAt`
- `completedAt`

Constraints:
- Unique `userId + courseId`

### 7.2 `LessonProgress`

Tracks student progress for each lesson.

Key fields:
- `id`
- `enrollmentId`
- `lessonId`
- `progressPercent`
- `completedAt`
- `lastAccessedAt`

### 7.3 `Certificate`

Optional completion artifact for finished courses.

Key fields:
- `id`
- `enrollmentId`
- `certificateNumber`
- `issuedAt`
- `revokedAt`

## 8. Finance Tables

### 8.1 `LedgerTransaction`

Append-only finance transaction header.

Key fields:
- `id`
- `transactionType`
- `sourceType`
- `sourceId`
- `orderId`
- `paymentId`
- `refundId`
- `payoutBatchId`
- `payoutSettlementId`
- `currencyCode`
- `memo`
- `createdAt`

Transaction types should include:
- `PAYMENT_CAPTURED`
- `INSTRUCTOR_EARNINGS_RESERVED`
- `INSTRUCTOR_EARNINGS_RELEASED`
- `PAYOUT_INITIATED`
- `PAYOUT_SETTLED`
- `REFUND_APPROVED`
- `REFUND_SETTLED`
- `CHARGEBACK_RECORDED`
- `ADJUSTMENT_POSTED`

### 8.2 `LedgerLine`

Balanced journal line within a transaction.

Key fields:
- `id`
- `ledgerTransactionId`
- `accountType`
- `accountId`
- `direction`
- `amountMinor`
- `createdAt`

Account types should include:
- `PLATFORM_CASH`
- `PLATFORM_REVENUE`
- `INSTRUCTOR_PAYABLE_HOLD`
- `INSTRUCTOR_PAYABLE_AVAILABLE`
- `PAYMENT_CLEARING`
- `REFUND_CLEARING`
- `CHARGEBACK_CLEARING`
- `PAYOUT_CLEARING`
- `ADJUSTMENT`

### 8.3 `PayoutBatch`

Represents a finance run that pays multiple instructors.

Key fields:
- `id`
- `status`
- `batchNumber`
- `initiatedByUserId`
- `startedAt`
- `completedAt`
- `currencyCode`
- `totalAmountMinor`

### 8.4 `PayoutSettlement`

Represents a manual or batch payout execution.

Key fields:
- `id`
- `payoutBatchId`
- `settlementMode`
- `status`
- `providerCode`
- `providerReference`
- `initiatedByUserId`
- `settledAt`
- `amountMinor`
- `currencyCode`
- `notes`

Settlement modes should include:
- `MANUAL`
- `BATCH`

Settlement statuses should include:
- `QUEUED`
- `PROCESSING`
- `SETTLED`
- `FAILED`
- `REVERSED`

### 8.5 `PayoutTransferProof`

Stores proof that a payout actually moved.

Key fields:
- `id`
- `payoutSettlementId`
- `proofType`
- `proofReference`
- `proofUrl`
- `createdAt`

Proof types should include:
- `PROVIDER_RECEIPT`
- `BANK_TRANSFER_REFERENCE`
- `WALLET_TRANSFER_CONFIRMATION`
- `UPLOADED_DOCUMENT`
- `FINANCE_NOTE`

### 8.6 `PayoutItem`

Represents one instructor line inside a payout batch.

Key fields:
- `id`
- `payoutBatchId`
- `instructorProfileId`
- `amountMinor`
- `status`
- `paidAt`
- `failureReason`

### 8.7 `BalanceSnapshot`

Optional reporting table for current payable, held, and reversed balances.

Key fields:
- `id`
- `instructorProfileId`
- `availableMinor`
- `heldMinor`
- `reservedMinor`
- `negativeMinor`
- `capturedAt`

## 9. Notifications And Support Tables

### 9.1 `Notification`

Represents an in-app or outbound notification event.

Key fields:
- `id`
- `userId`
- `type`
- `title`
- `body`
- `readAt`
- `createdAt`

### 9.2 `NotificationDelivery`

Tracks delivery attempts.

Key fields:
- `id`
- `notificationId`
- `channel`
- `status`
- `attemptCount`
- `lastAttemptAt`

## 10. Relationship Summary

- A `User` may become a student, instructor, reviewer, admin, finance manager, or super admin through role assignment.
- An approved `InstructorProfile` owns many `Course` records and many localized public profile translations.
- A `Course` has one or more `CourseRevision` rows, and each revision has one or more localized translation and lesson revision rows.
- A `CourseRevision` moves through `DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `CHANGES_REQUESTED`, `APPROVED`, `PUBLISHED`, `REJECTED`, `RETRACTED`, and `ARCHIVED` states.
- `CourseStatusHistory` preserves the full lifecycle history of the course aggregate.
- `CourseRevisionStatusHistory` preserves the full revision transition history and `CoursePublication` records each successful publication.
- A paid `Order` produces a `Payment`, an `Enrollment`, a `PaymentWebhookEvent`, and ledger transactions.
- Refunds and chargebacks must reverse prior financial ledger transactions rather than silently editing historical records.
- Payouts are grouped in `PayoutBatch` records, executed through `PayoutSettlement` records, and documented with `PayoutTransferProof`.

## 11. Index And Constraint Priorities

- Unique email on `User`.
- Unique slugs per locale for categories, course revisions, and instructor profiles.
- Index `Course.status`, `Course.instructorProfileId`, `Course.categoryId`, `Course.currentApprovedRevisionId`, and `Course.currentPublishedRevisionId`.
- Index `CourseRevision.status`, `CourseRevision.courseId`, and `CourseRevision.revisionNumber`.
- Index `CourseRevisionTranslation.locale` and `CourseRevisionTranslation.slug`.
- Index `Order.status`, `Payment.status`, and `Payment.providerReference`.
- Index `PaymentWebhookEvent.providerCode`, `PaymentWebhookEvent.providerReference`, and `PaymentWebhookEvent.eventType`.
- Index `Enrollment.userId` and `Enrollment.courseId`.
- Index `LedgerTransaction.sourceType`, `LedgerTransaction.sourceId`, and `LedgerTransaction.createdAt`.
- Index moderation and payout tables by actor and status for operational queues.
