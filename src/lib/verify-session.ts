import 'server-only';
import { jwtVerify, type JWTPayload } from 'jose';
import { cookies } from 'next/headers';
import { env } from '@/env';
import { DEV_USER, isAuthBypassEnabled } from '@/lib/auth-bypass';

const secret = new TextEncoder().encode(env.JWT_SECRET);

export interface SessionPayload extends JWTPayload {
  userId: string;
  email: string;
  role?: string;
}

/**
 * Performs AUTHORITATIVE JWT verification — signature + expiry.
 *
 * Call this from Server Components and Route Handlers.
 * NEVER call from proxy.ts (use cookie existence check there instead).
 *
 * Returns the decoded payload on success, or null if the token is:
 * - Missing
 * - Expired
 * - Has an invalid signature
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
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
    });
    return payload as SessionPayload;
  } catch {
    // Token is expired, tampered, or otherwise invalid
    return null;
  }
}
