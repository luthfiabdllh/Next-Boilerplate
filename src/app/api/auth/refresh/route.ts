import { apiSuccess, apiError } from '@/lib/api-response';
import { backendFetch, backendErrorResponse } from '@/lib/backend-fetch';
import { clearAuthCookies, getRefreshToken, setAuthCookies } from '@/lib/auth-cookies';

/**
 * POST /api/auth/refresh
 *
 * Token refresh endpoint — reads the refresh_token from the restricted cookie
 * (path: '/api/auth/refresh') and exchanges it for a new access token.
 *
 * Called by the Axios interceptor in `api-client.ts` when a 401 is received.
 * Note: The race condition guard (shared refreshPromise) lives in api-client.ts.
 */
export async function POST() {
  const refreshToken = await getRefreshToken();

  if (!refreshToken) {
    return apiError('No refresh token', 401, 401);
  }

  try {
    const res = await backendFetch('/auth/refresh', {
      method: 'POST',
      token: refreshToken,
    });

    if (!res.ok) {
      // Refresh token is expired or revoked — force logout
      await clearAuthCookies();
      return apiError('Refresh token expired', 401, 401);
    }

    const data = await res.json();
    // Refresh-token rotation: store the new refresh token when the backend issues one
    await setAuthCookies({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });

    return apiSuccess(null);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
