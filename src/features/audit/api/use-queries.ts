'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse, CursorMeta } from '@/lib/api-response';
import { auditKeys } from './query-keys';
import type { AuditLog, AuditLogFilter } from '../types';

const PAGE_SIZE = 25;

/** Audit trail, newest first; "load more" follows `meta.nextCursor`. */
export function useAuditLogs(filter: AuditLogFilter) {
  return useInfiniteQuery({
    queryKey: auditKeys.list(filter),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
      if (pageParam) params.set('cursor', pageParam);
      for (const [key, value] of Object.entries(filter)) {
        if (value) params.set(key, value);
      }
      const { data } = await apiClient.get<ApiResponse<AuditLog[], CursorMeta>>(
        `/audit-logs?${params.toString()}`,
      );
      return { items: data.data ?? [], nextCursor: data.meta?.nextCursor ?? null };
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
