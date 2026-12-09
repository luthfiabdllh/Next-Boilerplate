import { type NextRequest } from 'next/server';
import { loginSchema } from '@/features/auth/types';
import { apiSuccess, apiError } from '@/lib/api-response';
import {
  backendFetch,
  backendErrorFromResponse,
  backendErrorResponse,
} from '@/lib/backend-fetch';
import { setAuthCookies } from '@/lib/auth-cookies';

/**
 * POST /api/auth/login
 *
 * BFF Proxy Route Handler — validates request, proxies to backend,
 * then sets httpOnly cookies. The client NEVER receives the tokens directly.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body', 400, 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return apiError('Validation failed', 422, 422, parsed.error.issues);
  }

  try {
    const res = await backendFetch('/auth/login', {
      method: 'POST',
      json: parsed.data,
      token: null,
    });

    if (res.status === 401) {
      return apiError('Invalid credentials', 401, 401);
    }
    if (!res.ok) return backendErrorFromResponse(res);

    const data = await res.json();

    // Tokens go into httpOnly cookies — NEVER returned to client JS
    await setAuthCookies({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });

    return apiSuccess({ user: data.user });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
