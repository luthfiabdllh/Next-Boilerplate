import { type NextRequest } from 'next/server';
import { authorize } from '@/lib/authorize';
import { updateProfileSchema } from '@/features/auth/types';
import { apiError } from '@/lib/api-response';
import { backendFetch, backendErrorResponse, forwardBackendResponse } from '@/lib/backend-fetch';

/** GET /api/auth/profile — the current user from the backend (includes `version`). */
export async function GET() {
  const auth = await authorize();
  if (!auth.ok) return auth.response;

  try {
    return forwardBackendResponse(await backendFetch('/auth/me'));
  } catch (error) {
    return backendErrorResponse(error);
  }
}

/** PATCH /api/auth/profile — `{ name, version }`; 409 when edited elsewhere meanwhile. */
export async function PATCH(request: NextRequest) {
  const auth = await authorize();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const result = updateProfileSchema.safeParse(body);

  if (!result.success) {
    const firstIssue = result.error.issues[0];
    return apiError(firstIssue?.message ?? 'Validation failed', 422, 422);
  }

  try {
    const res = await backendFetch('/auth/me', { method: 'PATCH', json: result.data });
    return forwardBackendResponse(res);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
