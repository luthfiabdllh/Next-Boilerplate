import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const cookieValue = vi.fn<() => string | undefined>();
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => {
      const value = cookieValue();
      return value ? { value } : undefined;
    },
  }),
}));
vi.mock('@/env', () => ({ env: { BACKEND_API_URL: 'https://backend.test' } }));

const {
  backendFetch,
  backendErrorFromResponse,
  backendErrorResponse,
  BackendTimeoutError,
} = await import('@/lib/backend-fetch');

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  cookieValue.mockReset();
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

    const { init } = lastCall();
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"name":"A"}');
  });

  it('throws BackendTimeoutError when the request exceeds timeoutMs', async () => {
    fetchMock.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError'))
          );
        })
    );

    await expect(backendFetch('/slow', { timeoutMs: 5 })).rejects.toBeInstanceOf(
      BackendTimeoutError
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
      Response.json({ error: { message: 'Email already taken' } }, { status: 409 })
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

describe('backendErrorResponse', () => {
  it('maps timeouts to 504', () => {
    expect(backendErrorResponse(new BackendTimeoutError('/x')).status).toBe(504);
  });

  it('maps other errors to 500', () => {
    expect(backendErrorResponse(new Error('x')).status).toBe(500);
  });
});
