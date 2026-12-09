'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

import { updateProfileSchema, type UpdateProfileDTO, type User } from '../types';
import { useUpdateProfile } from '../api/use-mutations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { apiErrorCode, formatApiError } from '@/lib/format-api-error';

interface ProfileFormProps {
  /** From the backend (`/auth/me`), including its `version`. */
  user: User & { version: number };
}

export function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter();
  const updateProfileMutation = useUpdateProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateProfileDTO>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user.name,
      version: user.version,
    },
  });

  const onSubmit = async (data: UpdateProfileDTO) => {
    try {
      const updated = await updateProfileMutation.mutateAsync(data);
      // The next save must send the new version.
      reset({ name: updated.name, version: updated.version ?? data.version + 1 });
      toast.success('Profile updated successfully');
    } catch (error) {
      if (apiErrorCode(error) === 'CONCURRENCY_CONFLICT') {
        toast.error('Your profile was changed elsewhere. The latest version has been loaded.');
        router.refresh();
        return;
      }
      toast.error(formatApiError(error));
    }
  };

  const isPending = isSubmitting || updateProfileMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Role Display */}
      <div className="space-y-1.5">
        <Label>Role</Label>
        <div>
          <Badge variant="secondary" className="capitalize">
            {user.role}
          </Badge>
        </div>
      </div>

      {/* Name Field */}
      <div className="space-y-1.5">
        <Label htmlFor="profile-name">Full Name</Label>
        <Input
          id="profile-name"
          type="text"
          disabled={isPending}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'profile-name-error' : undefined}
          {...register('name')}
        />
        {errors.name && (
          <p id="profile-name-error" className="text-xs text-destructive" role="alert">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Email (identifies the account; not editable) */}
      <div className="space-y-1.5">
        <Label htmlFor="profile-email">Email Address</Label>
        <Input id="profile-email" type="email" value={user.email} readOnly disabled />
      </div>

      <Button type="submit" disabled={isPending || !isDirty} className="mt-2">
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            Saving...
          </>
        ) : (
          'Save Changes'
        )}
      </Button>
    </form>
  );
}
