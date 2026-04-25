import type { Prisma, PrismaClient } from '@prisma/client';

import { prisma } from '@/lib/server/prisma';

export type AuditClient = Prisma.TransactionClient | PrismaClient;

export interface RecordAuditLogInput {
  actorUserId?: string | null;
  actionType: string;
  entityType: string;
  entityId: string;
  beforeJson?: Prisma.InputJsonValue;
  afterJson?: Prisma.InputJsonValue;
  metadataJson?: Prisma.InputJsonValue;
}

export async function recordAuditLog(input: RecordAuditLogInput, client: AuditClient = prisma): Promise<void> {
  await client.auditLog.create({
    data: {
      actorUserId: input.actorUserId ?? null,
      actionType: input.actionType,
      entityType: input.entityType,
      entityId: input.entityId,
      beforeJson: input.beforeJson ?? undefined,
      afterJson: input.afterJson ?? undefined,
      metadataJson: input.metadataJson ?? undefined
    }
  });
}
