'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { formatApiError } from '@/lib/format-api-error';
import { resetPasswordSchema, type ResetPasswordDTO } from '../types';
import { useResetPassword } from '../api/use-mutations';
import { PasswordFields } from './password-fields';

/** New password from an emailed reset (or first-time setup) link. */
export function ResetPasswordForm({ token, setup }: { token: string; setup: boolean }) {
  const router = useRouter();
  const resetPassword = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordDTO>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: '', confirmPassword: '' },
  });

  const onSubmit = async (data: ResetPasswordDTO) => {
    try {
      await resetPassword.mutateAsync(data);
      toast.success(
        setup ? 'Password set. You can sign in now.' : 'Password changed. Sign in again.',
      );
      router.push('/login');
    } catch (error) {
      toast.error(formatApiError(error));
    }
  };

  const pending = isSubmitting || resetPassword.isPending;
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4"
      noValidate
      aria-label="Reset password form"
    >
      <PasswordFields idPrefix="reset" register={register} errors={errors} disabled={pending} />
      <Button id="reset-submit" type="submit" className="w-full" disabled={pending}>
        {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
        {setup ? 'Set password' : 'Change password'}
      </Button>
      {!setup && (
        <p className="text-xs text-muted-foreground">
          You&apos;ll be signed out on all your devices.
        </p>
      )}
    </form>
  );
}
