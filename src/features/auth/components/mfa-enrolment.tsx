'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { QRCodeSVG } from 'qrcode.react';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { formatApiError } from '@/lib/format-api-error';
import { mfaCodeSchema, type MfaCodeDTO } from '../types';
import type { MfaSetup } from '../api/use-mutations';

interface MfaEnrolmentProps {
  /** Creates (or recreates) the pending secret. */
  start: () => Promise<MfaSetup>;
  /** Confirms the first code; resolves with the recovery codes. */
  confirm: (code: string) => Promise<string[]>;
  onEnabled: (recoveryCodes: string[]) => void;
}

/**
 * Turning on 2FA: scan the QR code (or type the key) in an authenticator app,
 * then confirm with the first 6-digit code. Used at sign-in (forced setup)
 * and on the profile page.
 */
export function MfaEnrolment({ start, confirm, onEnabled }: MfaEnrolmentProps) {
  const [setup, setSetup] = React.useState<MfaSetup | null>(null);
  const [startError, setStartError] = React.useState<string | null>(null);

  // Start once: every call issues a new secret and replaces the pending one,
  // so a second call (e.g. the dev StrictMode double effect) would show a QR
  // code the backend no longer accepts.
  const started = React.useRef(false);
  React.useEffect(() => {
    if (started.current) return;
    started.current = true;
    start()
      .then(setSetup)
      .catch((error: unknown) => setStartError(formatApiError(error)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<MfaCodeDTO>({ resolver: zodResolver(mfaCodeSchema), defaultValues: { code: '' } });

  const onSubmit = async ({ code }: MfaCodeDTO) => {
    try {
      onEnabled(await confirm(code));
    } catch (error) {
      setError('code', { message: formatApiError(error, 'The code is incorrect.') });
    }
  };

  if (startError) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {startError}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
        <li>Open an authenticator app (Google Authenticator, 1Password, Authy, ...).</li>
        <li>Scan the QR code, or enter the key manually.</li>
        <li>Enter the 6-digit code the app shows.</li>
      </ol>

      <div className="flex flex-col items-center gap-3">
        {setup ? (
          <>
            <div className="rounded-md bg-white p-3">
              <QRCodeSVG value={setup.otpauthUrl} size={176} aria-label="2FA QR code" />
            </div>
            <code
              data-testid="mfa-secret"
              className="rounded bg-muted px-2 py-1 font-mono text-xs break-all"
            >
              {setup.secret.match(/.{1,4}/g)?.join(' ')}
            </code>
          </>
        ) : (
          <Skeleton className="size-50" />
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="mfa-setup-code">Verification code</Label>
        <Input
          id="mfa-setup-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          maxLength={6}
          aria-invalid={Boolean(errors.code)}
          aria-describedby={errors.code ? 'mfa-setup-code-error' : undefined}
          {...register('code')}
        />
        {errors.code && (
          <p id="mfa-setup-code-error" role="alert" className="text-xs text-destructive">
            {errors.code.message}
          </p>
        )}
      </div>

      <Button
        id="mfa-setup-submit"
        type="submit"
        className="w-full"
        disabled={!setup || isSubmitting}
      >
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
        Turn on two-factor authentication
      </Button>
    </form>
  );
}
