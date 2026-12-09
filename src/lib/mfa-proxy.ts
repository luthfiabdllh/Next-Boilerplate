import 'server-only';
import type { NextRequest } from 'next/server';
import type * as z from 'zod';
import { apiError } from '@/lib/api-response';
import { clearMfaChallengeCookie, getMfaChallenge } from '@/lib/auth-cookies';
import { authorize } from '@/lib/authorize';
import { backendFetch, backendErrorResponse, forwardBackendResponse } from '@/lib/backend-fetch';

/** 401 for a sign-in step without (or with an expired) pending 2FA cookie. */
export function mfaChallengeMissing() {
  return apiError('This sign-in has expired. Sign in again.', 'AUTH_MFA_CHALLENGE_INVALID', 401);
}

/**
 * The pending 2FA sign-in token (httpOnly cookie set by login). Clears it
 * when the backend says it is no longer valid.
 */
export async function withMfaChallenge(
  run: (mfaToken: string) => Promise<Response>,
): Promise<Response> {
  const mfaToken = await getMfaChallenge();
  if (!mfaToken) return mfaChallengeMissing();
  const res = await run(mfaToken);
  if (res.status === 401) await clearMfaChallengeCookie();
  return res;
}

/**
 * Route Handler for signed-in 2FA management: authorize → validate →
 * forward to the backend with the access token.
 */
export function signedInMfaProxy<S extends z.ZodType>(backendPath: string, schema?: S) {
  return async (request: NextRequest) => {
    const auth = await authorize();
    if (!auth.ok) return auth.response;

    let json: unknown;
    if (schema) {
      const parsed = schema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) {
        return apiError(parsed.error.issues[0]?.message ?? 'Validation failed', 422, 422);
      }
      json = parsed.data;
    }

    try {
      return forwardBackendResponse(await backendFetch(backendPath, { method: 'POST', json }));
    } catch (error) {
      return backendErrorResponse(error);
    }
  };
}
