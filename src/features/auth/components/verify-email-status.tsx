'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatApiError } from '@/lib/format-api-error';
import { emailOnlySchema } from '../types';
import { useResendVerification, useVerifyEmail } from '../api/use-mutations';

/** Confirms the email from the link on load; offers a new link when it failed. */
export function VerifyEmailStatus({ token }: { token: string }) {
  const verify = useVerifyEmail();
  const resend = useResendVerification();
  const [email, setEmail] = React.useState('');

  // Verify once per link: the token is single-use, so a second call (e.g. the
  // dev StrictMode double effect) would fail and replace the success.
  const verifiedToken = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (verifiedToken.current === token) return;
    verifiedToken.current = token;
    verify.mutate(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (verify.isPending || verify.isIdle) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Confirming your email…
      </p>
    );
  }

  if (verify.isSuccess) {
    return (
      <div className="space-y-4 text-center" data-testid="verify-email-success">
        <CheckCircle className="mx-auto size-10 text-primary" aria-hidden="true" />
        <p>Your email address is confirmed.</p>
        <Button asChild className="w-full">
          <Link href="/login">Sign in</Link>
        </Button>
      </div>
    );
  }

  const onResend = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!emailOnlySchema.safeParse({ email }).success) {
      toast.error('Please enter a valid email address.');
      return;
    }
    try {
      await resend.mutateAsync(email);
      toast.success('If the address needs confirming, a new link is on its way.');
    } catch (error) {
      toast.error(formatApiError(error));
    }
  };

  return (
    <form onSubmit={onResend} className="space-y-4" noValidate>
      <p role="alert" className="text-sm text-destructive">
        {formatApiError(verify.error, 'This link is invalid or has expired.')}
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="verify-resend-email">Send a new link to</Label>
        <Input
          id="verify-resend-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <Button type="submit" variant="outline" className="w-full" disabled={resend.isPending}>
        Send a new link
      </Button>
    </form>
  );
}
