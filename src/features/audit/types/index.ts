import { z } from 'zod';

export const auditLogSchema = z.object({
  id: z.string(),
  occurredAt: z.string(),
  action: z.string(),
  entityType: z.string(),
  entityId: z.string().nullable(),
  actorId: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()),
  ip: z.string().nullable(),
  userAgent: z.string().nullable(),
  requestId: z.string().nullable(),
});

/** Filters accepted by `GET /audit-logs` (all exact matches). */
export const auditLogFilterSchema = z.object({
  action: z.string().trim().max(100).optional(),
  entityType: z.string().trim().max(50).optional(),
  entityId: z.string().trim().max(100).optional(),
  actorId: z.uuid({ error: 'Actor must be a user ID.' }).optional(),
});

export type AuditLog = z.infer<typeof auditLogSchema>;
export type AuditLogFilter = z.infer<typeof auditLogFilterSchema>;
