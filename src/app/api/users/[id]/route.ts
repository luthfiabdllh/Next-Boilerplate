import { type NextRequest } from 'next/server';
import { updateUserBodySchema } from '@/features/users/types';
import { proxyToBackend } from '@/lib/backend-proxy';

type Ctx = RouteContext<'/api/users/[id]'>;
const userPath = async (ctx: Ctx) => `/users/${encodeURIComponent((await ctx.params).id)}`;

export async function GET(request: NextRequest, ctx: Ctx) {
  return proxyToBackend(request, {
    permission: 'users:read',
    method: 'GET',
    path: await userPath(ctx),
  });
}

/** PATCH — requires the `version` that was read (409 when someone else edited meanwhile). */
export async function PATCH(request: NextRequest, ctx: Ctx) {
  return proxyToBackend(request, {
    permission: 'users:update',
    method: 'PATCH',
    path: await userPath(ctx),
    body: updateUserBodySchema,
  });
}

/** DELETE — soft delete; the user is signed out everywhere. */
export async function DELETE(request: NextRequest, ctx: Ctx) {
  return proxyToBackend(request, {
    permission: 'users:delete',
    method: 'DELETE',
    path: await userPath(ctx),
  });
}
