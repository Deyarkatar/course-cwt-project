import type { Prisma, PrismaClient } from '@prisma/client';

import { recordAuditLog } from '@/lib/server/audit';

export type AuditClient = Prisma.TransactionClient | PrismaClient;

export interface RecordCourseRevisionTransitionInput {
  actorUserId?: string | null;
  actionType: string;
  courseId: string;
  courseRevisionId: string;
  fromStatus: string;
  toStatus: string;
  reason?: string | null;
  metadataJson?: Prisma.InputJsonValue;
}

export interface RecordCourseLifecycleTransitionInput {
  actorUserId?: string | null;
  actionType: string;
  courseId: string;
  fromStatus: string;
  toStatus: string;
  reason?: string | null;
  metadataJson?: Prisma.InputJsonValue;
}

export interface RecordCourseReviewDecisionInput {
  actorUserId?: string | null;
  actionType: string;
  courseRevisionId: string;
  decision: string;
  notes?: string | null;
  metadataJson?: Prisma.InputJsonValue;
}

export interface RecordWorkflowAuditEventInput {
  actorUserId?: string | null;
  actionType: string;
  entityType: string;
  entityId: string;
  beforeJson?: Prisma.InputJsonValue;
  afterJson?: Prisma.InputJsonValue;
  metadataJson?: Prisma.InputJsonValue;
}

export async function recordCourseRevisionTransition(client: AuditClient, input: RecordCourseRevisionTransitionInput): Promise<void> {
  await client.courseRevisionStatusHistory.create({
    data: {
      courseId: input.courseId,
      courseRevisionId: input.courseRevisionId,
      fromStatus: input.fromStatus,
      toStatus: input.toStatus,
      changedByUserId: input.actorUserId ?? null,
      changeReason: input.reason ?? null
    }
  });

  await recordAuditLog(
    {
      actorUserId: input.actorUserId ?? null,
      actionType: input.actionType,
      entityType: 'CourseRevision',
      entityId: input.courseRevisionId,
      beforeJson: {
        status: input.fromStatus
      },
      afterJson: {
        status: input.toStatus,
        reason: input.reason ?? null
      },
      metadataJson: input.metadataJson
    },
    client
  );
}

export async function recordCourseLifecycleTransition(client: AuditClient, input: RecordCourseLifecycleTransitionInput): Promise<void> {
  await client.courseStatusHistory.create({
    data: {
      courseId: input.courseId,
      fromStatus: input.fromStatus,
      toStatus: input.toStatus,
      changedByUserId: input.actorUserId ?? null,
      changeReason: input.reason ?? null
    }
  });

  await recordAuditLog(
    {
      actorUserId: input.actorUserId ?? null,
      actionType: input.actionType,
      entityType: 'Course',
      entityId: input.courseId,
      beforeJson: {
        status: input.fromStatus
      },
      afterJson: {
        status: input.toStatus,
        reason: input.reason ?? null
      },
      metadataJson: input.metadataJson
    },
    client
  );
}

export async function recordCourseReviewDecision(client: AuditClient, input: RecordCourseReviewDecisionInput): Promise<void> {
  await client.courseReviewDecision.create({
    data: {
      courseRevisionId: input.courseRevisionId,
      reviewerUserId: input.actorUserId ?? null,
      decision: input.decision,
      notes: input.notes ?? null
    }
  });

  await recordAuditLog(
    {
      actorUserId: input.actorUserId ?? null,
      actionType: input.actionType,
      entityType: 'CourseReviewDecision',
      entityId: input.courseRevisionId,
      afterJson: {
        decision: input.decision,
        notes: input.notes ?? null
      },
      metadataJson: input.metadataJson
    },
    client
  );
}

export async function recordWorkflowAuditEvent(client: AuditClient, input: RecordWorkflowAuditEventInput): Promise<void> {
  await recordAuditLog(
    {
      actorUserId: input.actorUserId ?? null,
      actionType: input.actionType,
      entityType: input.entityType,
      entityId: input.entityId,
      beforeJson: input.beforeJson,
      afterJson: input.afterJson,
      metadataJson: input.metadataJson
    },
    client
  );
}