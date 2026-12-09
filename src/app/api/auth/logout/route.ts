import { apiSuccess } from '@/lib/api-response';
import { backendFetch } from '@/lib/backend-fetch';
import { clearAuthCookies } from '@/lib/auth-cookies';

/**
 * POST /api/auth/logout
 *
 * Revokes the session on the backend (best effort), then clears all auth
 * cookies. Called by the `useLogout` mutation — the client cannot touch
 * httpOnly cookies itself.
 *
 * Uses the access token: the refresh_token cookie is path-restricted to
 * /api/auth/refresh and never reaches this route. The backend should revoke
 * the refresh tokens belonging to this session.
 */
export async function POST() {
  try {
    await backendFetch('/auth/logout', { method: 'POST' });
  } catch {
    // Backend unreachable — still log the user out locally
  }

  await clearAuthCookies();
  return apiSuccess(null);
}
