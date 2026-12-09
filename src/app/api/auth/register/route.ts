import { type NextRequest } from 'next/server';
import { registerSchema } from '@/features/auth/types';
import { apiSuccess, apiError } from '@/lib/api-response';
import {
  backendFetch,
  backendErrorFromResponse,
  backendErrorResponse,
} from '@/lib/backend-fetch';

/**
 * POST /api/auth/register
 *
 * Validates the payload and forwards it to the backend. Does NOT log the
 * user in — the client redirects to /login afterwards.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const result = registerSchema.safeParse(body);

  if (!result.success) {
    const firstIssue = result.error.issues[0];
    return apiError(firstIssue?.message ?? 'Invalid registration data', 422, 422);
  }

  try {
    const res = await backendFetch('/auth/register', {
      method: 'POST',
      json: {
        name: result.data.name,
        email: result.data.email,
        password: result.data.password,
      },
      token: null,
    });

    if (!res.ok) return backendErrorFromResponse(res);

    return apiSuccess(await res.json(), undefined, 201);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
