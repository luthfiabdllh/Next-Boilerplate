'use client';

import * as React from 'react';
import { Loader2, ShieldCheck, ShieldOff } from 'lucide-react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { formatApiError } from '@/lib/format-api-error';
import { totpCodeSchema } from '../types';
import {
  useDisableMfa,
  useEnableMfa,
  useRegenerateRecoveryCodes,
  useStartMfaSetup,
} from '../api/use-mutations';
import { useMfaStatus } from '../api/use-queries';
import { MfaEnrolment } from './mfa-enrolment';
import { RecoveryCodesPanel } from './recovery-codes-panel';

type Mode = 'idle' | 'enrolling' | 'codes';

/** 2FA status and management for the signed-in user (profile → Security). */
export function MfaSettings() {
  const { data: status, isLoading } = useMfaStatus();
  const startSetup = useStartMfaSetup();
  const enable = useEnableMfa();
  const [mode, setMode] = React.useState<Mode>('idle');
  const [codes, setCodes] = React.useState<string[]>([]);
  const [dialog, setDialog] = React.useState<'disable' | 'regenerate' | null>(null);

  if (isLoading || !status) return <Skeleton className="h-16 w-full" />;

  if (mode === 'codes') {
    return <RecoveryCodesPanel codes={codes} onDone={() => setMode('idle')} doneLabel="Done" />;
  }

  if (mode === 'enrolling') {
    return (
      <div className="space-y-3">
        <MfaEnrolment
          start={() => startSetup.mutateAsync()}
          confirm={async (code) => (await enable.mutateAsync({ code })).recoveryCodes}
          onEnabled={(recoveryCodes) => {
            toast.success('Two-factor authentication is on');
            setCodes(recoveryCodes);
            setMode('codes');
          }}
        />
        <Button variant="ghost" className="w-full" onClick={() => setMode('idle')}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {status.enabled ? (
            <ShieldCheck className="mt-0.5 size-5 text-primary" aria-hidden="true" />
          ) : (
            <ShieldOff className="mt-0.5 size-5 text-muted-foreground" aria-hidden="true" />
          )}
          <div className="space-y-1">
            <p className="font-medium">
              Two-factor authentication{' '}
              <Badge variant={status.enabled ? 'default' : 'secondary'} data-testid="mfa-status">
                {status.enabled ? 'On' : 'Off'}
              </Badge>
            </p>
            <p className="text-sm text-muted-foreground">
              {status.enabled
                ? `${status.recoveryCodesRemaining} recovery codes left.`
                : 'Protect your account with a code from an authenticator app.'}
              {status.required && ' Required for your role.'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {status.enabled ? (
          <>
            <Button variant="outline" size="sm" onClick={() => setDialog('regenerate')}>
              New recovery codes
            </Button>
            {!status.required && (
              <Button variant="outline" size="sm" onClick={() => setDialog('disable')}>
                Turn off
              </Button>
            )}
          </>
        ) : (
          <Button id="mfa-enable" size="sm" onClick={() => setMode('enrolling')}>
            Turn on two-factor authentication
          </Button>
        )}
      </div>

      <CodeDialog
        mode={dialog}
        onClose={() => setDialog(null)}
        onRegenerated={(recoveryCodes) => {
          setCodes(recoveryCodes);
          setMode('codes');
        }}
      />
    </div>
  );
}

/** Asks for a current code (and the password, to turn 2FA off). */
function CodeDialog({
  mode,
  onClose,
  onRegenerated,
}: {
  mode: 'disable' | 'regenerate' | null;
  onClose: () => void;
  onRegenerated: (codes: string[]) => void;
}) {
  const disable = useDisableMfa();
  const regenerate = useRegenerateRecoveryCodes();
  const [code, setCode] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const close = () => {
    setCode('');
    setPassword('');
    setError(null);
    onClose();
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!totpCodeSchema.safeParse(code).success) {
      setError('Enter the 6-digit code from your authenticator app.');
      return;
    }
    try {
      if (mode === 'disable') {
        await disable.mutateAsync({ code, password: password || undefined });
        toast.success('Two-factor authentication is off');
      } else {
        onRegenerated((await regenerate.mutateAsync({ code })).recoveryCodes);
      }
      close();
    } catch (err) {
      setError(formatApiError(err));
    }
  };

  const pending = disable.isPending || regenerate.isPending;

  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <DialogHeader>
            <DialogTitle>
              {mode === 'disable' ? 'Turn off two-factor authentication' : 'New recovery codes'}
            </DialogTitle>
            <DialogDescription>
              {mode === 'disable'
                ? 'Your account will only be protected by your password.'
                : 'Your current recovery codes will stop working.'}
            </DialogDescription>
          </DialogHeader>

          {mode === 'disable' && (
            <div className="space-y-1.5">
              <Label htmlFor="mfa-disable-password">Password</Label>
              <Input
                id="mfa-disable-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="mfa-dialog-code">Authentication code</Label>
            <Input
              id="mfa-dialog-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant={mode === 'disable' ? 'destructive' : 'default'}
              disabled={pending}
            >
              {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {mode === 'disable' ? 'Turn off' : 'Generate'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
