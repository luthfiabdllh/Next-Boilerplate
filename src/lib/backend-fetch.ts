import 'server-only';
import { cookies, headers as requestHeaders } from 'next/headers';
import { env } from '@/env';
import { apiError, apiSuccess, type ApiMeta } from '@/lib/api-response';
import { clientIpFromForwardedFor } from '@/lib/client-ip';

const DEFAULT_TIMEOUT_MS = 9000;

export interface BackendFetchOptions extends Omit<RequestInit, 'body' | 'headers' | 'signal'> {
  /** Request body — serialized with JSON.stringify. */
  json?: unknown;
  /**
   * Bearer token sent to the backend.
   * - omitted: uses the `access_token` cookie (if any)
   * - string: uses this token (e.g. the refresh token)
   * - null: sends no Authorization header (login, register, ...)
   */
  token?: string | null;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export class BackendTimeoutError extends Error {
  constructor(path: string) {
    super(`Backend request timed out: ${path}`);
    this.name = 'BackendTimeoutError';
  }
}

/**
 * Server-side fetch to the real backend (`BACKEND_API_URL`).
 *
 * The ONLY way Route Handlers and server fetchers should call the backend:
 * adds the Bearer token from the httpOnly cookie, the browser's IP
 * (`X-Forwarded-For`, so the backend rate-limits and audits per user), JSON
 * headers, a timeout, and disables caching. Never use Axios on the server.
 *
 * @example
 * ```ts
 * try {
 *   const res = await backendFetch('/products', { method: 'POST', json: data });
 *   if (!res.ok) return backendErrorFromResponse(res);
 *   return apiSuccess(await res.json(), undefined, 201);
 * } catch (error) {
 *   return backendErrorResponse(error);
 * }
 * ```
 */
export async function backendFetch(
  path: string,
  { json, token, headers, timeoutMs = DEFAULT_TIMEOUT_MS, ...init }: BackendFetchOptions = {},
): Promise<Response> {
  const bearer = token === undefined ? (await cookies()).get('access_token')?.value : token;
  const clientIp = clientIpFromForwardedFor(
    (await requestHeaders()).get('x-forwarded-for'),
    env.TRUSTED_PROXY_COUNT,
  );

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(`${env.BACKEND_API_URL}${path}`, {
      cache: 'no-store',
      ...init,
      headers: {
        // Only with a body: Fastify rejects an empty JSON body (400)
        ...(json === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
        ...(clientIp ? { 'X-Forwarded-For': clientIp } : {}),
        ...headers,
      },
      body: json === undefined ? undefined : JSON.stringify(json),
      signal: controller.signal,
    });
  } catch (error) {
    if (controller.signal.aborted) {
      throw new BackendTimeoutError(path);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/** The backend's response envelope (same shape as this BFF's). */
interface BackendEnvelope<T> {
  success: boolean;
  data?: T;
  meta?: ApiMeta;
  error?: { code?: string | number; message?: string; details?: unknown };
}

/**
 * Reads `data` (and `meta`) from a successful backend response. The backend
 * wraps every JSON response in `{ success, data, meta? }`.
 */
export async function readBackendData<T>(res: Response): Promise<{ data: T; meta?: ApiMeta }> {
  const payload = (await res.json()) as BackendEnvelope<T>;
  return { data: payload.data as T, meta: payload.meta };
}

/**
 * Forwards a backend response as-is through the BFF envelope: errors are
 * mapped with `backendErrorFromResponse()`, `data` / `meta` are passed on.
 * For Route Handlers that only proxy (no cookies, no reshaping).
 */
export async function forwardBackendResponse(res: Response) {
  if (!res.ok) return backendErrorFromResponse(res);
  const { data, meta } = await readBackendData<unknown>(res);
  return apiSuccess(data ?? null, meta, res.status);
}

/**
 * Converts a non-OK backend response into the standard API error envelope.
 * 4xx errors keep their status, message, stable `code` (e.g.
 * `AUTH_INVALID_CREDENTIALS`) and `details`; 5xx become 502.
 */
export async function backendErrorFromResponse(res: Response) {
  if (res.status >= 500) {
    return apiError('Upstream service error', 502, 502);
  }

  const payload = (await res.json().catch(() => null)) as
    (BackendEnvelope<never> & { message?: string }) | null;
  const message = payload?.error?.message ?? payload?.message ?? 'Request failed';
  return apiError(
    String(message),
    payload?.error?.code ?? res.status,
    res.status,
    payload?.error?.details,
  );
}

/**
 * Converts an error thrown by `backendFetch()` (timeout, network) into the
 * standard API error envelope.
 */
export function backendErrorResponse(error: unknown) {
  if (error instanceof BackendTimeoutError) {
    return apiError('Backend request timed out', 504, 504);
  }
  return apiError('Internal server error', 500, 500);
}
