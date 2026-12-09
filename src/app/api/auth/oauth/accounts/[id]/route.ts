import { type NextRequest } from 'next/server';
import { authorize } from '@/lib/authorize';
import { backendFetch, backendErrorResponse, forwardBackendResponse } from '@/lib/backend-fetch';

/** DELETE /api/auth/oauth/accounts/[id] — unlink (refused for the last sign-in method). */
export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<'/api/auth/oauth/accounts/[id]'>,
) {
  const auth = await authorize();
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  try {
    return forwardBackendResponse(
      await backendFetch(`/auth/oauth/accounts/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    );
  } catch (error) {
    return backendErrorResponse(error);
  }
}
