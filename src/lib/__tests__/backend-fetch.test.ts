import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const cookieValue = vi.fn<() => string | undefined>();
const forwardedFor = vi.fn<() => string | undefined>();
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => {
      const value = cookieValue();
      return value ? { value } : undefined;
    },
  }),
  headers: async () => new Headers(forwardedFor() ? { 'x-forwarded-for': forwardedFor()! } : {}),
}));
vi.mock('@/env', () => ({
  env: { BACKEND_API_URL: 'https://backend.test', TRUSTED_PROXY_COUNT: 1 },
}));

const {
  backendFetch,
  backendErrorFromResponse,
  backendErrorResponse,
  BackendTimeoutError,
  readBackendData,
  forwardBackendResponse,
} = await import('@/lib/backend-fetch');

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  cookieValue.mockReset();
  forwardedFor.mockReset();
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response('{}'));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const lastCall = () => {
  const [url, init] = fetchMock.mock.calls[0];
  return { url, init: init!, headers: init!.headers as Record<string, string> };
};

describe('backendFetch', () => {
  it('prefixes BACKEND_API_URL and sends the access_token cookie as Bearer', async () => {
    cookieValue.mockReturnValue('cookie-token');

    await backendFetch('/products');

    const { url, init, headers } = lastCall();
    expect(url).toBe('https://backend.test/products');
    expect(headers.Authorization).toBe('Bearer cookie-token');
    expect(init.cache).toBe('no-store');
  });

  it('uses an explicit token instead of the cookie', async () => {
    cookieValue.mockReturnValue('cookie-token');

    await backendFetch('/auth/refresh', { token: 'refresh-token' });

    expect(lastCall().headers.Authorization).toBe('Bearer refresh-token');
  });

  it('sends no Authorization header when token is null', async () => {
    cookieValue.mockReturnValue('cookie-token');

    await backendFetch('/auth/login', { token: null });

    expect(lastCall().headers.Authorization).toBeUndefined();
  });

  it('serializes the json option', async () => {
    await backendFetch('/products', { method: 'POST', json: { name: 'A' } });

    const { init, headers } = lastCall();
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"name":"A"}');
    expect(headers['Content-Type']).toBe('application/json');
  });

  it("forwards the browser's IP (the entry from our proxy) to the backend", async () => {
    forwardedFor.mockReturnValue('6.6.6.6, 203.0.113.7');

    await backendFetch('/auth/login', { method: 'POST', json: {}, token: null });

    expect(lastCall().headers['X-Forwarded-For']).toBe('203.0.113.7');
  });

  it('sends no X-Forwarded-For when the request has none', async () => {
    await backendFetch('/users');

    expect(lastCall().headers['X-Forwarded-For']).toBeUndefined();
  });

  it('sends no JSON content type without a body (Fastify rejects empty JSON)', async () => {
    await backendFetch('/auth/logout', { method: 'POST' });

    const { init, headers } = lastCall();
    expect(init.body).toBeUndefined();
    expect(headers['Content-Type']).toBeUndefined();
  });

  it('throws BackendTimeoutError when the request exceeds timeoutMs', async () => {
    fetchMock.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          );
        }),
    );

    await expect(backendFetch('/slow', { timeoutMs: 5 })).rejects.toBeInstanceOf(
      BackendTimeoutError,
    );
  });

  it('rethrows other network errors', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));

    await expect(backendFetch('/down')).rejects.toThrow('fetch failed');
  });
});

describe('backendErrorFromResponse', () => {
  it('keeps 4xx status and backend message', async () => {
    const res = await backendErrorFromResponse(
      Response.json({ error: { message: 'Email already taken' } }, { status: 409 }),
    );

    expect(res.status).toBe(409);
    expect((await res.json()).error.message).toBe('Email already taken');
  });

  it('maps 5xx to 502', async () => {
    const res = await backendErrorFromResponse(new Response('boom', { status: 500 }));

    expect(res.status).toBe(502);
  });

  it('falls back to a generic message when the body is not JSON', async () => {
    const res = await backendErrorFromResponse(new Response('nope', { status: 400 }));

    expect((await res.json()).error.message).toBe('Request failed');
  });
});

describe('backend envelope', () => {
  const envelope = (body: object, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

  it('reads data and meta from the backend envelope', async () => {
    const { data, meta } = await readBackendData<{ id: string }[]>(
      envelope({
        success: true,
        data: [{ id: 'u1' }],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      }),
    );
    expect(data).toEqual([{ id: 'u1' }]);
    expect(meta).toEqual({ page: 1, limit: 10, total: 1, totalPages: 1 });
  });

  it('forwards success with the backend status, and errors with their code', async () => {
    const ok = await forwardBackendResponse(envelope({ success: true, data: { id: 'u1' } }, 201));
    expect(ok.status).toBe(201);
    expect(await ok.json()).toEqual({ success: true, data: { id: 'u1' } });

    const conflict = await forwardBackendResponse(
      envelope(
        {
          success: false,
          error: { code: 'CONCURRENCY_CONFLICT', message: 'Stale', details: { v: 1 } },
        },
        409,
      ),
    );
    expect(conflict.status).toBe(409);
    expect((await conflict.json()).error).toEqual({
      code: 'CONCURRENCY_CONFLICT',
      message: 'Stale',
      details: { v: 1 },
    });
  });
});

describe('backendErrorResponse', () => {
  it('maps timeouts to 504', () => {
    expect(backendErrorResponse(new BackendTimeoutError('/x')).status).toBe(504);
  });

  it('maps other errors to 500', () => {
    expect(backendErrorResponse(new Error('x')).status).toBe(500);
  });
});
