'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, Mail, Lock } from 'lucide-react';

import { loginSchema, type LoginDTO, type SignInStep } from '../types';
import { useLogin, useResendVerification } from '../api/use-mutations';
import { apiErrorCode, formatApiError } from '@/lib/format-api-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

/**
 * Login form — uses react-hook-form + Zod v4 + TanStack Query mutation.
 * All aria-labels are present for accessibility compliance.
 */
interface LoginFormProps {
  /** Where to go after login — already validated by `safeRedirectPath()`. */
  redirectTo?: Route;
  /** A second step is needed (2FA code or forced 2FA setup). */
  onStep?: (status: Exclude<SignInStep['status'], 'authenticated'>) => void;
}

export function LoginForm({ redirectTo = '/dashboard', onStep }: LoginFormProps) {
  const router = useRouter();
  const loginMutation = useLogin();
  const resendVerification = useResendVerification();
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginDTO>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginDTO) => {
    setUnverifiedEmail(null);
    setFormError(null);
    try {
      const step = await loginMutation.mutateAsync(data);

      if (step.status === 'authenticated') {
        toast.success('Signed in successfully!');
        router.push(redirectTo);
        router.refresh();
      } else {
        onStep?.(step.status);
      }
    } catch (err: unknown) {
      if (apiErrorCode(err) === 'AUTH_EMAIL_NOT_VERIFIED') {
        setUnverifiedEmail(data.email);
        return;
      }
      // Invalid credentials, account locked (423), deactivated, ...
      const message = formatApiError(err, 'Something went wrong. Please try again.');
      setFormError(message);
      toast.error(message);
    }
  };

  const resend = async () => {
    if (!unverifiedEmail) return;
    try {
      await resendVerification.mutateAsync(unverifiedEmail);
      toast.success('Verification email sent. Check your inbox.');
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const isPending = isSubmitting || loginMutation.isPending;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      aria-label="Login form"
      noValidate
      className="space-y-5"
    >
      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="login-email">Email address</Label>
        <div className="relative">
          <Mail
            className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
            size={16}
            aria-hidden="true"
          />
          <Input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            autoFocus
            aria-required="true"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            className={cn('pl-9', errors.email && 'border-destructive')}
            {...register('email')}
          />
        </div>
        {errors.email && (
          <p id="login-email-error" role="alert" className="text-sm text-destructive">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="login-password">Password</Label>
          <Link href="/forgot-password" className="text-xs text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Lock
            className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
            size={16}
            aria-hidden="true"
          />
          <Input
            id="login-password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            aria-required="true"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
            className={cn('pl-9', errors.password && 'border-destructive')}
            {...register('password')}
          />
        </div>
        {errors.password && (
          <p id="login-password-error" role="alert" className="text-sm text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>

      {formError && (
        <p
          data-testid="login-error"
          role="alert"
          className="rounded-md border border-destructive/50 p-3 text-sm text-destructive"
        >
          {formError}
        </p>
      )}

      {unverifiedEmail && (
        <div
          data-testid="login-unverified"
          role="alert"
          className="space-y-2 rounded-md border p-3 text-sm"
        >
          <p>Please verify your email address first — check your inbox for the link.</p>
          <Button
            id="login-resend-verification"
            type="button"
            variant="outline"
            size="sm"
            onClick={resend}
            disabled={resendVerification.isPending}
          >
            Resend verification email
          </Button>
        </div>
      )}

      {/* Submit */}
      <Button
        id="login-submit"
        type="submit"
        className="w-full"
        disabled={isPending}
        aria-label={isPending ? 'Signing in...' : 'Sign in'}
      >
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
        {isPending ? 'Signing in...' : 'Sign in'}
      </Button>
    </form>
  );
}
