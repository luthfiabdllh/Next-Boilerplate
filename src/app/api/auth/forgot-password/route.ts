import { type NextRequest } from 'next/server';
import { forgotPasswordSchema } from '@/features/auth/types';
import { apiSuccess, apiError } from '@/lib/api-response';
import {
  backendFetch,
  backendErrorFromResponse,
  backendErrorResponse,
} from '@/lib/backend-fetch';

/**
 * POST /api/auth/forgot-password
 *
 * Always answers `{ sent: true }` for 4xx backend responses (e.g. unknown
 * email) so the endpoint cannot be used to enumerate accounts. Only backend
 * outages (5xx, timeout) surface as errors.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const result = forgotPasswordSchema.safeParse(body);

  if (!result.success) {
    const firstIssue = result.error.issues[0];
    return apiError(firstIssue?.message ?? 'Invalid email address', 422, 422);
  }

  try {
    const res = await backendFetch('/auth/forgot-password', {
      method: 'POST',
      json: { email: result.data.email },
      token: null,
    });

    if (res.status >= 500) return backendErrorFromResponse(res);

    return apiSuccess({ sent: true, email: result.data.email });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
