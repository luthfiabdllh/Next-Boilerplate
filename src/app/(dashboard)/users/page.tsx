import type { Metadata } from 'next';
import { verifySession } from '@/lib/verify-session';
import { UserTable } from '@/features/users/components/user-table';
import { hasPermission } from '@/lib/rbac';
import { ShieldAlert } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Users',
  description: 'Manage users and roles',
};

export default async function UsersPage() {
  const session = await verifySession();

  const isAuthorized = hasPermission(session?.role, 'users:read');

  if (!isAuthorized) {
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
        <h1 className="text-3xl font-bold tracking-tight">Users</h1>
        <p className="mt-1 text-muted-foreground">
          Manage system users, access roles, and account statuses.
        </p>
      </div>

      <UserTable />
    </div>
  );
}
