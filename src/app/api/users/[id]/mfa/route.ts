import { type NextRequest } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

/** DELETE /api/users/[id]/mfa — reset a user's 2FA (lost device); signs them out. */
export async function DELETE(request: NextRequest, ctx: RouteContext<'/api/users/[id]/mfa'>) {
  const { id } = await ctx.params;
  return proxyToBackend(request, {
    permission: 'users:update',
    method: 'DELETE',
    path: `/users/${encodeURIComponent(id)}/mfa`,
  });
}
