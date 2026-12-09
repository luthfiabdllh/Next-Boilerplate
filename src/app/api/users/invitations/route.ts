import { type NextRequest } from 'next/server';
import { createInvitationSchema } from '@/features/users/types';
import { proxyToBackend } from '@/lib/backend-proxy';

/** GET — open invitations; POST — invite by email (re-inviting replaces the old link). */
export const GET = (request: NextRequest) =>
  proxyToBackend(request, {
    permission: 'users:invite',
    method: 'GET',
    path: '/users/invitations',
    forwardQuery: true,
  });

export const POST = (request: NextRequest) =>
  proxyToBackend(request, {
    permission: 'users:invite',
    method: 'POST',
    path: '/users/invitations',
    body: createInvitationSchema,
  });
