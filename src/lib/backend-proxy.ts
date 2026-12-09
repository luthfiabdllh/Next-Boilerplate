import 'server-only';
import type { NextRequest } from 'next/server';
import type * as z from 'zod';
import { apiError } from '@/lib/api-response';
import { authorize } from '@/lib/authorize';
import { backendFetch, backendErrorResponse, forwardBackendResponse } from '@/lib/backend-fetch';
import type { Permission } from '@/lib/rbac';

/**
 * BFF building block for Route Handlers that proxy one backend endpoint:
 * `authorize(permission)` → optional Zod validation of the body → backend
 * call with the user's access token → forwarded `{ data, meta }` or error.
 *
 * @example
 * export const POST = (req: NextRequest) =>
 *   proxyToBackend(req, { permission: 'users:create', method: 'POST', path: '/users', body: createUserSchema });
 */
export async function proxyToBackend(
  request: NextRequest,
  options: {
    permission?: Permission;
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    path: string;
    /** Validates (and strips) the JSON body before it reaches the backend. */
    body?: z.ZodType;
    /** Forward the request's query string (validated by the backend). */
    forwardQuery?: boolean;
  },
): Promise<Response> {
  const auth = await authorize(options.permission);
  if (!auth.ok) return auth.response;

  let json: unknown;
  if (options.body) {
    const parsed = options.body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message ?? 'Validation failed',
        'VALIDATION_FAILED',
        422,
        parsed.error.issues,
      );
    }
    json = parsed.data;
  }

  const query = options.forwardQuery ? request.nextUrl.search : '';
  try {
    const res = await backendFetch(`${options.path}${query}`, { method: options.method, json });
    return forwardBackendResponse(res);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
