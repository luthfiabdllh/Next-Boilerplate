import 'server-only';
import type { NextRequest } from 'next/server';
import type * as z from 'zod';
import { apiError, apiSuccess } from '@/lib/api-response';
import { backendFetch, backendErrorResponse, forwardBackendResponse } from '@/lib/backend-fetch';

/**
 * Route Handler for public auth endpoints that only validate and forward
 * (reset password, verify email, accept invitation, ...).
 *
 * `alwaysSucceed`: answer 200 for any 4xx, so the endpoint can't be used to
 * find out which emails have an account (backend outages still surface).
 */
export function publicAuthProxy<S extends z.ZodType>(
  backendPath: string,
  schema: S,
  options: { body?: (data: z.infer<S>) => unknown; alwaysSucceed?: boolean; status?: number } = {},
) {
  return async (request: NextRequest) => {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message ?? 'Validation failed', 422, 422);
    }

    try {
      const res = await backendFetch(backendPath, {
        method: 'POST',
        json: options.body ? options.body(parsed.data) : parsed.data,
        token: null,
      });
      if (options.alwaysSucceed && res.status < 500) return apiSuccess({ sent: true });
      return forwardBackendResponse(res);
    } catch (error) {
      return backendErrorResponse(error);
    }
  };
}
