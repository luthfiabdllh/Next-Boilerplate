import type { AuditLogFilter } from '../types';

export const auditKeys = {
  all: ['audit-logs'] as const,
  lists: () => [...auditKeys.all, 'list'] as const,
  list: (filter: AuditLogFilter) => [...auditKeys.lists(), filter] as const,
} as const;
