import type { Metadata } from 'next';
import { ShieldAlert } from 'lucide-react';
import { verifySession } from '@/lib/verify-session';
import { hasPermission } from '@/lib/rbac';
import { AuditLogTable } from '@/features/audit/components/audit-log-table';

export const metadata: Metadata = {
  title: 'Audit Log',
  description: 'Who changed what, and when.',
};

export default async function AuditLogsPage() {
  const session = await verifySession();

  if (!hasPermission(session?.role, 'audit:read')) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center p-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert size={28} />
        </div>
        <h2 className="text-2xl font-bold">Access Denied</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          You do not have the required permissions to view this page.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Audit Log</h1>
        <p className="mt-1 text-muted-foreground">
          Security and data changes, newest first. Entries cannot be edited.
        </p>
      </div>
      <AuditLogTable />
    </div>
  );
}
