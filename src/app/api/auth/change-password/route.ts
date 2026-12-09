import { type NextRequest } from 'next/server';
import { authorize } from '@/lib/authorize';
import { changePasswordSchema } from '@/features/auth/types';
import { apiSuccess, apiError } from '@/lib/api-response';
import { backendFetch, backendErrorFromResponse, backendErrorResponse } from '@/lib/backend-fetch';

/**
 * POST /api/auth/change-password
 *
 * The backend keeps this session and signs out every other one.
 */
export async function POST(request: NextRequest) {
  const auth = await authorize();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const result = changePasswordSchema.safeParse(body);

  if (!result.success) {
    const firstIssue = result.error.issues[0];
    return apiError(firstIssue?.message ?? 'Validation failed', 422, 422);
  }

  try {
    const res = await backendFetch('/auth/change-password', {
      method: 'POST',
      json: {
        currentPassword: result.data.currentPassword,
        newPassword: result.data.newPassword,
      },
    });
    if (!res.ok) return backendErrorFromResponse(res);
    return apiSuccess({ success: true });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
