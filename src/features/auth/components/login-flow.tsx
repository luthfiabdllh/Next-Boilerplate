'use client';

import * as React from 'react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { LoginForm } from './login-form';
import { MfaChallengeForm } from './mfa-challenge-form';
import { MfaEnrolment } from './mfa-enrolment';
import { RecoveryCodesPanel } from './recovery-codes-panel';
import { useConfirmForcedMfaSetup, useStartForcedMfaSetup } from '../api/use-mutations';

type Step = 'credentials' | 'mfa_required' | 'mfa_setup_required' | 'recovery_codes';

const TITLES: Record<Step, string | null> = {
  credentials: null,
  mfa_required: 'Two-factor authentication',
  mfa_setup_required: 'Set up two-factor authentication',
  recovery_codes: 'Save your recovery codes',
};

interface LoginFlowProps {
  redirectTo: Route;
  /** Resume at a 2FA step (after a provider redirect: `/login?step=...`). */
  initialStep?: 'mfa_required' | 'mfa_setup_required';
}

/**
 * Sign-in steps: password → (2FA code | forced 2FA setup → recovery codes).
 * The pending 2FA token lives in an httpOnly cookie set by the BFF.
 */
export function LoginFlow({ redirectTo, initialStep }: LoginFlowProps) {
  const router = useRouter();
  const [step, setStep] = React.useState<Step>(initialStep ?? 'credentials');
  const [recoveryCodes, setRecoveryCodes] = React.useState<string[]>([]);
  const startSetup = useStartForcedMfaSetup();
  const confirmSetup = useConfirmForcedMfaSetup();

  const finish = () => {
    toast.success('Signed in successfully!');
    router.push(redirectTo);
    router.refresh();
  };

  const restart = (message: string) => {
    toast.error(message);
    setStep('credentials');
  };

  const title = TITLES[step];

  return (
    <div className="space-y-4">
      {title && <h2 className="text-lg font-semibold">{title}</h2>}

      {step === 'credentials' && <LoginForm redirectTo={redirectTo} onStep={setStep} />}

      {step === 'mfa_required' && <MfaChallengeForm onVerified={finish} onRestart={restart} />}

      {step === 'mfa_setup_required' && (
        <>
          <p className="text-sm text-muted-foreground">
            Your role requires two-factor authentication. Set it up to continue.
          </p>
          <MfaEnrolment
            start={() => startSetup.mutateAsync()}
            confirm={async (code) => (await confirmSetup.mutateAsync({ code })).recoveryCodes}
            onEnabled={(codes) => {
              setRecoveryCodes(codes);
              setStep('recovery_codes');
            }}
          />
        </>
      )}

      {step === 'recovery_codes' && (
        <RecoveryCodesPanel codes={recoveryCodes} doneLabel="Continue" onDone={finish} />
      )}
    </div>
  );
}
