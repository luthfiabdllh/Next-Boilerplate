import { type NextRequest } from 'next/server';
import { authorize } from '@/lib/authorize';
import { updateProfileSchema } from '@/features/auth/types';
import { apiSuccess, apiError } from '@/lib/api-response';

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
  const { session } = auth;

  try {
    const body = await request.json();
    const result = updateProfileSchema.safeParse(body);

    if (!result.success) {
      const firstIssue = result.error.issues[0];
      return apiError(firstIssue?.message ?? 'Validation failed', 422, 422);
    }

    return apiSuccess({
      id: session.userId,
      email: result.data.email,
      name: result.data.name,
      role: session.role ?? 'user',
    });
  } catch (error) {
    return apiError(
      error instanceof Error ? error.message : 'Internal Server Error',
      500,
      500
    );
  }
}
