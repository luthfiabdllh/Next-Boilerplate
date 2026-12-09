import { authorize } from '@/lib/authorize';
import { backendFetch, backendErrorResponse, forwardBackendResponse } from '@/lib/backend-fetch';

/** GET /api/auth/oauth/accounts — identities (Google, ...) linked to the signed-in user. */
export async function GET() {
  const auth = await authorize();
  if (!auth.ok) return auth.response;

  try {
    return forwardBackendResponse(await backendFetch('/auth/oauth/accounts'));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
