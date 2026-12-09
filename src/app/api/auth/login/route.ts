import { type NextRequest } from 'next/server';
import { loginSchema } from '@/features/auth/types';
import { apiSuccess, apiError } from '@/lib/api-response';
import { getTrustedDeviceToken } from '@/lib/auth-cookies';
import {
  backendFetch,
  backendErrorFromResponse,
  backendErrorResponse,
  readBackendData,
} from '@/lib/backend-fetch';
import { completeSignIn } from '@/lib/complete-sign-in';
import type { SignInResult } from '@/types/backend-api';

/**
 * POST /api/auth/login
 *
 * BFF Proxy Route Handler — validates request, proxies to backend,
 * then sets httpOnly cookies. The client NEVER receives the tokens directly.
 *
 * Returns the sign-in step: `authenticated` (+ user), or `mfa_required` /
 * `mfa_setup_required` — the pending 2FA token stays in an httpOnly cookie.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body', 400, 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return apiError('Validation failed', 422, 422, parsed.error.issues);
  }

  try {
    const res = await backendFetch('/auth/login', {
      method: 'POST',
      json: { ...parsed.data, trustedDeviceToken: await getTrustedDeviceToken() },
      token: null,
    });
    if (!res.ok) return backendErrorFromResponse(res);

    const { data } = await readBackendData<SignInResult>(res);
    return apiSuccess(await completeSignIn(data));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
