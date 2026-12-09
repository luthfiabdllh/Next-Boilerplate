import { backendFetch, backendErrorResponse, forwardBackendResponse } from '@/lib/backend-fetch';
import { withMfaChallenge } from '@/lib/mfa-proxy';

/**
 * POST /api/auth/mfa/enroll/start — forced 2FA setup during sign-in
 * (`mfa_setup_required`): returns the secret and the otpauth URL for the QR.
 */
export async function POST() {
  try {
    return await withMfaChallenge(async (mfaToken) =>
      forwardBackendResponse(
        await backendFetch('/auth/mfa/enroll/start', {
          method: 'POST',
          json: { mfaToken },
          token: null,
        }),
      ),
    );
  } catch (error) {
    return backendErrorResponse(error);
  }
}
