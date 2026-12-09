'use client';

import type { FieldErrors, Path, UseFormRegister } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type PasswordForm = { password: string; confirmPassword: string };

interface PasswordFieldsProps<T extends PasswordForm> {
  idPrefix: string;
  register: UseFormRegister<T>;
  errors: FieldErrors<PasswordForm>;
  disabled?: boolean;
}

/** New password + confirmation, for any form with `password` + `confirmPassword`. */
export function PasswordFields<T extends PasswordForm>({
  idPrefix,
  register,
  errors,
  disabled,
}: PasswordFieldsProps<T>) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-password`}>New password</Label>
        <Input
          id={`${idPrefix}-password`}
          type="password"
          autoComplete="new-password"
          disabled={disabled}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? `${idPrefix}-password-error` : undefined}
          {...register('password' as Path<T>)}
        />
        {errors.password && (
          <p id={`${idPrefix}-password-error`} role="alert" className="text-xs text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-confirm-password`}>Confirm password</Label>
        <Input
          id={`${idPrefix}-confirm-password`}
          type="password"
          autoComplete="new-password"
          disabled={disabled}
          aria-invalid={Boolean(errors.confirmPassword)}
          aria-describedby={
            errors.confirmPassword ? `${idPrefix}-confirm-password-error` : undefined
          }
          {...register('confirmPassword' as Path<T>)}
        />
        {errors.confirmPassword && (
          <p
            id={`${idPrefix}-confirm-password-error`}
            role="alert"
            className="text-xs text-destructive"
          >
            {errors.confirmPassword.message}
          </p>
        )}
      </div>
    </>
  );
}
