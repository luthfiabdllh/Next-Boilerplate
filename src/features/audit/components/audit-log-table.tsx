'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatApiError } from '@/lib/format-api-error';
import { formatDateTime } from '@/lib/formater';
import { auditLogFilterSchema, type AuditLogFilter } from '../types';
import { useAuditLogs } from '../api/use-queries';

const FILTER_FIELDS = [
  { key: 'action', label: 'Action', placeholder: 'user.updated' },
  { key: 'entityType', label: 'Entity type', placeholder: 'user' },
  { key: 'entityId', label: 'Entity ID', placeholder: 'ID' },
  { key: 'actorId', label: 'Actor ID', placeholder: 'User ID' },
] as const;

/** Read-only audit trail with exact-match filters and "load more" (cursor pagination). */
export function AuditLogTable() {
  const [draft, setDraft] = React.useState<Record<keyof AuditLogFilter, string>>({
    action: '',
    entityType: '',
    entityId: '',
    actorId: '',
  });
  const [filter, setFilter] = React.useState<AuditLogFilter>({});
  const [filterError, setFilterError] = React.useState<string | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useAuditLogs(filter);
  const logs = data?.pages.flatMap((page) => page.items) ?? [];

  const apply = (event: React.FormEvent) => {
    event.preventDefault();
    const entries = Object.entries(draft).filter(([, value]) => value.trim() !== '');
    const parsed = auditLogFilterSchema.safeParse(Object.fromEntries(entries));
    if (!parsed.success) {
      setFilterError(parsed.error.issues[0]?.message ?? 'Invalid filter');
      return;
    }
    setFilterError(null);
    // Same filter again: reload, so new entries show up
    if (JSON.stringify(parsed.data) === JSON.stringify(filter)) void refetch();
    else setFilter(parsed.data);
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={apply}
        className="grid gap-3 rounded-xl border bg-card p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5"
        aria-label="Audit log filters"
      >
        {FILTER_FIELDS.map(({ key, label, placeholder }) => (
          <div key={key} className="space-y-1.5">
            <Label htmlFor={`audit-filter-${key}`}>{label}</Label>
            <Input
              id={`audit-filter-${key}`}
              placeholder={placeholder}
              value={draft[key]}
              onChange={(event) => setDraft((prev) => ({ ...prev, [key]: event.target.value }))}
            />
          </div>
        ))}
        <div className="flex items-end">
          <Button type="submit" className="w-full">
            Apply filters
          </Button>
        </div>
        {filterError && (
          <p role="alert" className="text-sm text-destructive sm:col-span-2 lg:col-span-5">
            {filterError}
          </p>
        )}
      </form>

      <div className="rounded-xl border bg-card shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead className="hidden md:table-cell">Actor</TableHead>
              <TableHead className="hidden lg:table-cell">IP</TableHead>
              <TableHead className="hidden lg:table-cell">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-destructive">
                  {formatApiError(error)}
                </TableCell>
              </TableRow>
            ) : logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No audit entries found.
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log.id} data-testid="audit-log-row">
                  <TableCell className="whitespace-nowrap">
                    {formatDateTime(log.occurredAt)}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{log.action}</TableCell>
                  <TableCell className="text-xs">
                    {log.entityType}
                    {log.entityId && (
                      <span className="block truncate font-mono text-muted-foreground">
                        {log.entityId}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="hidden font-mono text-xs md:table-cell">
                    {log.actorId ?? 'system'}
                  </TableCell>
                  <TableCell className="hidden text-xs lg:table-cell">{log.ip ?? '—'}</TableCell>
                  <TableCell className="hidden max-w-xs lg:table-cell">
                    {Object.keys(log.metadata).length > 0 ? (
                      <code className="line-clamp-2 text-xs break-all text-muted-foreground">
                        {JSON.stringify(log.metadata)}
                      </code>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {hasNextPage && (
          <div className="border-t p-3 text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Load more
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
