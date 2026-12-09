import { type NextRequest } from 'next/server';
import { registerSchema } from '@/features/auth/types';
import { apiError } from '@/lib/api-response';
import { backendFetch, backendErrorResponse, forwardBackendResponse } from '@/lib/backend-fetch';

/**
 * POST /api/auth/register
 *
 * Validates the payload and forwards it to the backend. Does NOT log the
 * user in — the backend emails a verification link when required, and the
 * client redirects to /login afterwards.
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
    return forwardBackendResponse(res);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
