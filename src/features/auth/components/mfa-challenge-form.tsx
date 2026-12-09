'use client';

import * as React from 'react';
import axios from 'axios';
import { Loader2, ShieldCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiErrorCode, formatApiError } from '@/lib/format-api-error';
import { totpCodeSchema } from '../types';
import { useVerifyMfa } from '../api/use-mutations';

interface MfaChallengeFormProps {
  onVerified: () => void;
  /** The pending sign-in expired or failed too often: back to the password step. */
  onRestart: (message: string) => void;
}

/** Second sign-in step: a code from the authenticator app, or a recovery code. */
export function MfaChallengeForm({ onVerified, onRestart }: MfaChallengeFormProps) {
  const verify = useVerifyMfa();
  const [useRecovery, setUseRecovery] = React.useState(false);
  const [value, setValue] = React.useState('');
  const [rememberDevice, setRememberDevice] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const input = value.trim();
    if (!useRecovery && !totpCodeSchema.safeParse(input).success) {
      setError('Enter the 6-digit code from your authenticator app.');
      return;
    }
    if (useRecovery && input.length < 8) {
      setError('Enter one of your recovery codes.');
      return;
    }

    try {
      await verify.mutateAsync(
        useRecovery ? { recoveryCode: input, rememberDevice } : { code: input, rememberDevice },
      );
      onVerified();
    } catch (err) {
      if (apiErrorCode(err) === 'AUTH_MFA_CHALLENGE_INVALID') {
        onRestart('This sign-in has expired. Please sign in again.');
        return;
      }
      const attemptsLeft = axios.isAxiosError(err)
        ? (err.response?.data?.error?.details?.attemptsLeft as number | undefined)
        : undefined;
      setError(
        attemptsLeft === undefined
          ? formatApiError(err)
          : `The code is incorrect. ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} left.`,
      );
    }
  };

  const inputId = useRecovery ? 'mfa-recovery-code' : 'mfa-code';

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate aria-label="Two-factor verification">
      <div className="flex items-start gap-3 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <p>
          {useRecovery
            ? 'Enter one of the recovery codes you saved when you turned on two-factor authentication.'
            : 'Enter the 6-digit code from your authenticator app.'}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor={inputId}>{useRecovery ? 'Recovery code' : 'Authentication code'}</Label>
        <Input
          key={inputId}
          id={inputId}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          inputMode={useRecovery ? 'text' : 'numeric'}
          autoComplete="one-time-code"
          placeholder={useRecovery ? 'XXXX-XXXX-XXXX-XXXX' : '123456'}
          autoFocus
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'mfa-error' : undefined}
        />
        {error && (
          <p id="mfa-error" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          id="mfa-remember"
          type="checkbox"
          className="size-4 accent-primary"
          checked={rememberDevice}
          onChange={(event) => setRememberDevice(event.target.checked)}
        />
        Don&apos;t ask again on this device for 30 days
      </label>

      <Button id="mfa-submit" type="submit" className="w-full" disabled={verify.isPending}>
        {verify.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
        Verify
      </Button>

      <button
        type="button"
        className="w-full text-center text-sm text-primary hover:underline"
        onClick={() => {
          setUseRecovery((current) => !current);
          setValue('');
          setError(null);
        }}
      >
        {useRecovery ? 'Use your authenticator app instead' : 'Use a recovery code instead'}
      </button>
    </form>
  );
}
