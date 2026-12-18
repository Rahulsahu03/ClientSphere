import { prisma } from "./prisma";

export async function recordAuditLog(params: {
  organizationId: string;
  userId?: string;
  action: string;
  entityType: string;
  entityId: string;
  changes?: unknown;
  correlationId?: string;
}) {
  await prisma.auditLog.create({
    data: {
      organizationId: params.organizationId,
      userId: params.userId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      changes: params.changes ? (params.changes as object) : undefined,
      correlationId: params.correlationId,
    },
  });
}
