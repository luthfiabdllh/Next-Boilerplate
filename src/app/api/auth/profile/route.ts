import { type NextRequest } from 'next/server';
import { authorize } from '@/lib/authorize';
import { updateProfileSchema } from '@/features/auth/types';
import { apiSuccess, apiError } from '@/lib/api-response';
import {
  backendFetch,
  backendErrorFromResponse,
  backendErrorResponse,
} from '@/lib/backend-fetch';

export async function GET() {
  const auth = await authorize();
  if (!auth.ok) return auth.response;
  const { session } = auth;

  return apiSuccess({
    id: session.userId,
    email: session.email,
    name: typeof session.name === 'string' ? session.name : 'User',
    role: session.role ?? 'user',
  });
}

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
    if (!res.ok) return backendErrorFromResponse(res);

    return apiSuccess(await res.json());
  } catch (error) {
    return backendErrorResponse(error);
  }
}
