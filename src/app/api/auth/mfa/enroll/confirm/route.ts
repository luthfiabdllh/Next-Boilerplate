import { type NextRequest } from 'next/server';
import { mfaCodeSchema } from '@/features/auth/types';
import { apiError, apiSuccess } from '@/lib/api-response';
import {
  backendFetch,
  backendErrorFromResponse,
  backendErrorResponse,
  readBackendData,
} from '@/lib/backend-fetch';
import { completeSignIn } from '@/lib/complete-sign-in';
import { withMfaChallenge } from '@/lib/mfa-proxy';
import type { MfaEnrolmentResult } from '@/types/backend-api';

/**
 * POST /api/auth/mfa/enroll/confirm — confirms the first code of a forced
 * setup: returns the recovery codes (shown once) and signs the user in.
 */
export async function POST(request: NextRequest) {
  const parsed = mfaCodeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? 'Validation failed', 422, 422);
  }

  try {
    return await withMfaChallenge(async (mfaToken) => {
      const res = await backendFetch('/auth/mfa/enroll/confirm', {
        method: 'POST',
        json: { mfaToken, code: parsed.data.code },
        token: null,
      });
      if (!res.ok) return backendErrorFromResponse(res);
      const { data } = await readBackendData<MfaEnrolmentResult>(res);
      const step = data.signIn ? await completeSignIn(data.signIn) : null;
      return apiSuccess({ recoveryCodes: data.recoveryCodes, signIn: step });
    });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
