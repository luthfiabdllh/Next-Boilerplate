import 'server-only';
import { cookies } from 'next/headers';
import { env } from '@/env';

/**
 * Single source of truth for auth cookie options.
 *
 * - access_token: httpOnly, sent to every path
 * - refresh_token: httpOnly, restricted to /api/auth/refresh (do NOT change)
 * - clearing uses maxAge: 0 with the SAME path the cookie was set with
 */
const REFRESH_TOKEN_PATH = '/api/auth/refresh';

const baseOptions = () => ({
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
});

export async function setAuthCookies({
  accessToken,
  refreshToken,
}: {
  accessToken: string;
  refreshToken?: string;
}) {
  const cookieStore = await cookies();

  cookieStore.set('access_token', accessToken, {
    ...baseOptions(),
    path: '/',
    maxAge: env.ACCESS_TOKEN_TTL,
  });

  if (refreshToken) {
    cookieStore.set('refresh_token', refreshToken, {
      ...baseOptions(),
      path: REFRESH_TOKEN_PATH,
      maxAge: env.REFRESH_TOKEN_TTL,
    });
  }
}

export async function clearAuthCookies() {
  const cookieStore = await cookies();

  cookieStore.set('access_token', '', { ...baseOptions(), path: '/', maxAge: 0 });
  cookieStore.set('refresh_token', '', {
    ...baseOptions(),
    path: REFRESH_TOKEN_PATH,
    maxAge: 0,
  });
}

export async function getRefreshToken() {
  return (await cookies()).get('refresh_token')?.value;
}
