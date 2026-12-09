'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatApiError } from '@/lib/format-api-error';
import { acceptInvitationSchema, type AcceptInvitationDTO } from '../types';
import { useAcceptInvitation } from '../api/use-mutations';
import { PasswordFields } from './password-fields';

/** Creates the account from an invitation link (the email comes from the invitation). */
export function AcceptInvitationForm({ token }: { token: string }) {
  const router = useRouter();
  const accept = useAcceptInvitation();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AcceptInvitationDTO>({
    resolver: zodResolver(acceptInvitationSchema),
    defaultValues: { token, name: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (data: AcceptInvitationDTO) => {
    try {
      const user = await accept.mutateAsync(data);
      toast.success(`Welcome! Sign in as ${user.email}.`);
      router.push('/login');
    } catch (error) {
      toast.error(formatApiError(error));
    }
  };

  const pending = isSubmitting || accept.isPending;
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4"
      noValidate
      aria-label="Accept invitation form"
    >
      <div className="space-y-1.5">
        <Label htmlFor="accept-name">Full name</Label>
        <Input
          id="accept-name"
          autoComplete="name"
          disabled={pending}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'accept-name-error' : undefined}
          {...register('name')}
        />
        {errors.name && (
          <p id="accept-name-error" role="alert" className="text-xs text-destructive">
            {errors.name.message}
          </p>
        )}
      </div>
      <PasswordFields idPrefix="accept" register={register} errors={errors} disabled={pending} />
      <Button id="accept-submit" type="submit" className="w-full" disabled={pending}>
        {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
        Create account
      </Button>
    </form>
  );
}
