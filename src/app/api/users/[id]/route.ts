import { type NextRequest } from 'next/server';
import { authorize } from '@/lib/authorize';
import { updateUserSchema } from '@/features/users/types';
import { apiSuccess, apiError } from '@/lib/api-response';
import { mockUsersDatabase } from '../data';

/**
 * ⚠️ MOCK — in-memory demo data so the template runs without a backend.
 * Data resets on every server restart. Do NOT copy this storage pattern.
 *
 * For a real feature, keep the authorize() guards and replace the mock logic
 * with backendFetch() (see src/app/api/auth/* for the canonical pattern):
 *
 *   const res = await backendFetch(`/users?${searchParams}`);
 *   if (!res.ok) return backendErrorFromResponse(res);
 *   const { data, meta } = await res.json();
 *   return apiSuccess(data, meta);
 */

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteProps) {
  const auth = await authorize('users:read');
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const user = mockUsersDatabase.find((u) => u.id === id);

  if (!user) {
    return apiError('User not found', 404, 404);
  }

  return apiSuccess(user);
}

export async function PATCH(request: NextRequest, { params }: RouteProps) {
  const auth = await authorize('users:update');
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const index = mockUsersDatabase.findIndex((u) => u.id === id);

  if (index === -1) {
    return apiError('User not found', 404, 404);
  }

  try {
    const body = await request.json();
    const result = updateUserSchema.safeParse({ ...body, id });

    if (!result.success) {
      const firstIssue = result.error.issues[0];
      return apiError(firstIssue?.message ?? 'Validation failed', 422, 422);
    }

    mockUsersDatabase[index] = {
      ...mockUsersDatabase[index],
      ...result.data,
    };

    return apiSuccess(mockUsersDatabase[index]);
  } catch (error) {
    return apiError(
      error instanceof Error ? error.message : 'Internal Server Error',
      500,
      500
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteProps) {
  const auth = await authorize('users:delete');
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const index = mockUsersDatabase.findIndex((u) => u.id === id);

  if (index === -1) {
    return apiError('User not found', 404, 404);
  }

  mockUsersDatabase.splice(index, 1);

  return apiSuccess({ deleted: true });
}
