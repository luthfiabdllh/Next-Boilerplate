import { apiSuccess } from '@/lib/api-response';
import { clearAuthCookies } from '@/lib/auth-cookies';

/**
 * POST /api/auth/logout
 *
 * Clears all auth cookies. Called by the `useLogout` mutation.
 * The client calls this BFF endpoint because it cannot touch httpOnly cookies.
 */
export async function POST() {
  await clearAuthCookies();
  return apiSuccess(null);
}
