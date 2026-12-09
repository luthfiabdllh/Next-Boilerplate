import 'server-only';
import type { NextResponse } from 'next/server';
import { verifySession, type SessionPayload } from '@/lib/verify-session';
import { hasPermission, type Permission } from '@/lib/rbac';
import { apiError, type ApiResponse } from '@/lib/api-response';

export type AuthorizeResult =
  | { ok: true; session: SessionPayload }
  | { ok: false; response: NextResponse<ApiResponse<never>> };

/**
 * Authentication + authorization guard for Route Handlers.
 *
 * UI checks (`<Can>`, `usePermissions`) only hide buttons — every Route
 * Handler MUST enforce permissions itself with this guard.
 *
 * - No/invalid session → 401
 * - Session without `permission` → 403
 *
 * @example
 * ```ts
 * export async function DELETE() {
 *   const auth = await authorize('users:delete');
 *   if (!auth.ok) return auth.response;
 *   // auth.session is available here
 * }
 * ```
 */
export async function authorize(permission?: Permission): Promise<AuthorizeResult> {
  const session = await verifySession();

  if (!session) {
    return { ok: false, response: apiError('Unauthorized', 401, 401) };
  }

  if (permission && !hasPermission(session.role, permission)) {
    return { ok: false, response: apiError('Forbidden', 403, 403) };
  }

  return { ok: true, session };
}
