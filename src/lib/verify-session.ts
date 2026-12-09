import 'server-only';
import { createRemoteJWKSet, jwtVerify, type JWTPayload, type JWTVerifyOptions } from 'jose';
import { cookies } from 'next/headers';
import { env } from '@/env';
import { DEV_USER, isAuthBypassEnabled } from '@/lib/auth-bypass';

/**
 * Verification key, chosen once at startup:
 * - JWT_JWKS_URL → asymmetric keys fetched (and cached) from the backend's
 *   JWKS endpoint. Preferred: this server can verify but never mint tokens.
 * - JWT_SECRET   → HS256 shared secret (same secret as the backend).
 */
const key = env.JWT_JWKS_URL
  ? createRemoteJWKSet(new URL(env.JWT_JWKS_URL))
  : new TextEncoder().encode(env.JWT_SECRET);

const verifyOptions: JWTVerifyOptions = {
  algorithms: env.JWT_JWKS_URL ? ['RS256', 'ES256', 'EdDSA'] : ['HS256'],
  ...(env.JWT_ISSUER ? { issuer: env.JWT_ISSUER } : {}),
  ...(env.JWT_AUDIENCE ? { audience: env.JWT_AUDIENCE } : {}),
};

export interface SessionPayload extends JWTPayload {
  userId: string;
  email: string;
  role?: string;
}

/**
 * Performs AUTHORITATIVE JWT verification — signature + algorithm + expiry,
 * plus issuer/audience when JWT_ISSUER / JWT_AUDIENCE are set.
 *
 * Call this from Server Components and Route Handlers.
 * NEVER call from proxy.ts (use cookie existence check there instead).
 *
 * Returns the decoded payload on success, or null if the token is:
 * - Missing
 * - Expired
 * - Has an invalid signature
 * - Has the wrong issuer / audience
 *
 * @example
 * ```tsx
 * // In a Server Component or layout:
 * const session = await verifySession();
 * if (!session) redirect('/login');
 * ```
 */
export async function verifySession(): Promise<SessionPayload | null> {
  if (isAuthBypassEnabled) {
    return {
      userId: DEV_USER.id,
      email: DEV_USER.email,
      name: DEV_USER.name,
      role: DEV_USER.role,
    };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get('access_token')?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, key, verifyOptions);
    return payload as SessionPayload;
  } catch {
    // Token is expired, tampered, or otherwise invalid
    return null;
  }
}
