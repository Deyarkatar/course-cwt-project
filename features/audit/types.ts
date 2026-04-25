export type AuditActionType = string;

export interface AuditLogEntry {
  actorUserId?: string | null;
  actionType: AuditActionType;
  entityType: string;
  entityId: string;
  beforeJson?: Record<string, unknown>;
  afterJson?: Record<string, unknown>;
  metadataJson?: Record<string, unknown>;
  createdAt: Date;
}
