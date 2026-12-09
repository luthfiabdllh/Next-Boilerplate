import 'server-only';
import { cookies } from 'next/headers';
import { env } from '@/env';

/**
 * Single source of truth for auth cookie options.
 *
 * - access_token: httpOnly, sent to every path
 * - refresh_token: httpOnly, restricted to /api/auth/refresh (do NOT change)
 * - mfa_challenge: the pending 2FA sign-in (`mfaToken`), restricted to /api/auth/mfa
 * - trusted_device: "remember this device" token, restricted to /api/auth
 * - oauth_tx: state + PKCE verifier + nonce of a provider redirect, restricted to /api/auth/oauth
 * - clearing uses maxAge: 0 with the SAME path the cookie was set with
 */
const REFRESH_TOKEN_PATH = '/api/auth/refresh';
const MFA_CHALLENGE_PATH = '/api/auth/mfa';
const TRUSTED_DEVICE_PATH = '/api/auth';
const OAUTH_TX_PATH = '/api/auth/oauth';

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

// ─── Two-factor sign-in ─────────────────────────────────────────────────────

/** Keeps the backend's `mfaToken` server-side while the user enters a code. */
export async function setMfaChallengeCookie(mfaToken: string, maxAgeSeconds: number) {
  (await cookies()).set('mfa_challenge', mfaToken, {
    ...baseOptions(),
    path: MFA_CHALLENGE_PATH,
    maxAge: maxAgeSeconds,
  });
}

export async function getMfaChallenge() {
  return (await cookies()).get('mfa_challenge')?.value;
}

export async function clearMfaChallengeCookie() {
  (await cookies()).set('mfa_challenge', '', {
    ...baseOptions(),
    path: MFA_CHALLENGE_PATH,
    maxAge: 0,
  });
}

/** "Remember this device": sent with the next sign-in to skip the 2FA code. */
export async function setTrustedDeviceCookie(token: string) {
  (await cookies()).set('trusted_device', token, {
    ...baseOptions(),
    path: TRUSTED_DEVICE_PATH,
    maxAge: env.TRUSTED_DEVICE_TTL,
  });
}

export async function getTrustedDeviceToken() {
  return (await cookies()).get('trusted_device')?.value;
}

// ─── OAuth redirect transaction ─────────────────────────────────────────────

export interface OAuthTransaction {
  provider: string;
  state: string;
  codeVerifier: string;
  nonce: string;
  /** Validated post-login path. */
  next: string;
}

export async function setOAuthTransactionCookie(tx: OAuthTransaction) {
  (await cookies()).set('oauth_tx', JSON.stringify(tx), {
    ...baseOptions(),
    path: OAUTH_TX_PATH,
    maxAge: 600,
  });
}

/** Reads and clears the transaction (single use). */
export async function takeOAuthTransaction(): Promise<OAuthTransaction | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get('oauth_tx')?.value;
  cookieStore.set('oauth_tx', '', { ...baseOptions(), path: OAUTH_TX_PATH, maxAge: 0 });
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OAuthTransaction;
  } catch {
    return null;
  }
}
