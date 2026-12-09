import { type NextRequest } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

/** DELETE /api/users/invitations/[id] — revoke an invitation. */
export async function DELETE(
  request: NextRequest,
  ctx: RouteContext<'/api/users/invitations/[id]'>,
) {
  const { id } = await ctx.params;
  return proxyToBackend(request, {
    permission: 'users:invite',
    method: 'DELETE',
    path: `/users/invitations/${encodeURIComponent(id)}`,
  });
}
