'use client';

import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, X } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatApiError } from '@/lib/format-api-error';
import { formatDateTime } from '@/lib/formater';
import { createInvitationSchema, type CreateInvitationDTO } from '../types';
import { useCreateInvitation, useRevokeInvitation } from '../api/use-mutations';
import { useInvitations } from '../api/use-queries';

interface InviteUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Sends an invitation email (the invitee picks name + password) and lists open invitations. */
export function InviteUserDialog({ open, onOpenChange }: InviteUserDialogProps) {
  const createInvitation = useCreateInvitation();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateInvitationDTO>({
    resolver: zodResolver(createInvitationSchema),
    defaultValues: { email: '', role: 'user' },
  });

  const onSubmit = async (data: CreateInvitationDTO) => {
    try {
      await createInvitation.mutateAsync(data);
      toast.success(`Invitation sent to ${data.email}`);
      reset({ email: '', role: data.role });
    } catch (error) {
      toast.error(formatApiError(error));
    }
  };

  const pending = isSubmitting || createInvitation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Invite user</DialogTitle>
          <DialogDescription>
            They get an email link to choose their name and password. Sending again to the same
            email replaces the previous link.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-3 sm:flex-row sm:items-start"
          noValidate
          aria-label="Invite user form"
        >
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="invite-email">Email address</Label>
            <Input
              id="invite-email"
              type="email"
              placeholder="name@company.com"
              disabled={pending}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'invite-email-error' : undefined}
              {...register('email')}
            />
            {errors.email && (
              <p id="invite-email-error" role="alert" className="text-xs text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5 sm:w-32">
            <Label htmlFor="invite-role">Role</Label>
            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={pending}>
                  <SelectTrigger id="invite-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="moderator">Moderator</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <Button id="invite-send" type="submit" className="sm:mt-6" disabled={pending}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            Send
          </Button>
        </form>

        {open && <OpenInvitations />}
      </DialogContent>
    </Dialog>
  );
}

function OpenInvitations() {
  const { data, isLoading } = useInvitations();
  const revoke = useRevokeInvitation();
  const invitations = data?.items ?? [];

  return (
    <section aria-label="Open invitations" className="space-y-2">
      <h3 className="text-sm font-medium">Open invitations</h3>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : invitations.length === 0 ? (
        <p className="text-sm text-muted-foreground">No open invitations.</p>
      ) : (
        <ul className="max-h-64 divide-y overflow-y-auto rounded-md border">
          {invitations.map((invitation) => (
            <li
              key={invitation.id}
              className="flex items-center justify-between gap-3 p-2.5 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{invitation.email}</p>
                <p className="text-xs text-muted-foreground">
                  <span className="capitalize">{invitation.role}</span> · expires{' '}
                  {formatDateTime(invitation.expiresAt)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {invitation.status === 'expired' && <Badge variant="secondary">Expired</Badge>}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Revoke invitation for ${invitation.email}`}
                  disabled={revoke.isPending}
                  onClick={() => revoke.mutate(invitation.id)}
                >
                  <X size={14} />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
