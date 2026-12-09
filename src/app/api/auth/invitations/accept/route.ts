import { acceptInvitationSchema } from '@/features/auth/types';
import { publicAuthProxy } from '@/lib/public-auth-proxy';

/** POST /api/auth/invitations/accept — creates the account from an invitation link. */
export const POST = publicAuthProxy('/auth/invitations/accept', acceptInvitationSchema, {
  body: ({ token, name, password }) => ({ token, name, password }),
});
