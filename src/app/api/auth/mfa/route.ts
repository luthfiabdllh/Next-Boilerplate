import { authorize } from '@/lib/authorize';
import { backendFetch, backendErrorResponse, forwardBackendResponse } from '@/lib/backend-fetch';

/** GET /api/auth/mfa — the signed-in user's 2FA status. */
export async function GET() {
  const auth = await authorize();
  if (!auth.ok) return auth.response;

  try {
    return forwardBackendResponse(await backendFetch('/auth/mfa'));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
