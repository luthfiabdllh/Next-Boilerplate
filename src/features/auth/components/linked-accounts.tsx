'use client';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/lib/formater';
import { useUnlinkAccount } from '../api/use-mutations';
import { useLinkedAccounts } from '../api/use-queries';

const PROVIDER_LABELS: Record<string, string> = { google: 'Google' };

/**
 * Sign-in identities linked to the account. Signing in with Google using the
 * same verified email links it automatically.
 */
export function LinkedAccounts() {
  const { data: accounts, isLoading } = useLinkedAccounts();
  const unlink = useUnlinkAccount();

  if (isLoading) return <Skeleton className="h-10 w-full" />;
  if (!accounts?.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No linked accounts. Use &quot;Continue with Google&quot; on the sign-in page with this email
        to link one.
      </p>
    );
  }

  return (
    <ul className="divide-y rounded-md border">
      {accounts.map((account) => (
        <li key={account.id} className="flex items-center justify-between gap-4 p-3 text-sm">
          <div>
            <p className="font-medium">{PROVIDER_LABELS[account.provider] ?? account.provider}</p>
            <p className="text-muted-foreground">
              {account.email} · last used {formatDateTime(account.lastUsedAt)}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={unlink.isPending}
            onClick={() => unlink.mutate(account.id)}
          >
            Unlink
          </Button>
        </li>
      ))}
    </ul>
  );
}
