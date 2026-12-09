import { type NextRequest } from 'next/server';
import { verifyMfaSchema } from '@/features/auth/types';
import { apiError, apiSuccess } from '@/lib/api-response';
import {
  backendFetch,
  backendErrorFromResponse,
  backendErrorResponse,
  readBackendData,
} from '@/lib/backend-fetch';
import { completeSignIn } from '@/lib/complete-sign-in';
import { withMfaChallenge } from '@/lib/mfa-proxy';
import type { SignInResult } from '@/types/backend-api';

/**
 * POST /api/auth/mfa/verify — second sign-in step: a 2FA code or a recovery
 * code for the pending sign-in (httpOnly `mfa_challenge` cookie). On success
 * the session cookies are set (and the trusted-device cookie, when asked).
 */
export async function POST(request: NextRequest) {
  const parsed = verifyMfaSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? 'Validation failed', 422, 422);
  }

  try {
    return await withMfaChallenge(async (mfaToken) => {
      const res = await backendFetch('/auth/mfa/verify', {
        method: 'POST',
        json: { mfaToken, ...parsed.data },
        token: null,
      });
      if (!res.ok) return backendErrorFromResponse(res);
      const { data } = await readBackendData<SignInResult>(res);
      return apiSuccess(await completeSignIn(data));
    });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
