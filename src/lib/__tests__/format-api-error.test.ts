import { describe, it, expect } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import { apiErrorCode, formatApiError } from '@/lib/format-api-error';

describe('formatApiError', () => {
  it('formats Error instance', () => {
    expect(formatApiError(new Error('Test error message'))).toBe('Test error message');
  });

  it('formats string error', () => {
    expect(formatApiError('Something went wrong')).toBe('Something went wrong');
  });

  it('formats unknown error with fallback', () => {
    expect(formatApiError(null, 'Custom fallback')).toBe('Custom fallback');
    expect(formatApiError(12345)).toBe('An unexpected error occurred. Please try again.');
  });

  it('formats AxiosError with nested API error payload', () => {
    const error = new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
      data: { error: { message: 'Invalid credentials' } },
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config: { headers: new AxiosHeaders() },
    });
    expect(formatApiError(error)).toBe('Invalid credentials');
  });

  it('formats AxiosError with top-level message', () => {
    const error = new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
      data: { message: 'Direct message from server' },
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      config: { headers: new AxiosHeaders() },
    });
    expect(formatApiError(error)).toBe('Direct message from server');
  });

  it('formats AxiosError with error message fallback', () => {
    const error = new AxiosError('Network Error');
    expect(formatApiError(error)).toBe('Network Error');
  });
});

describe('apiErrorCode', () => {
  it('reads the stable code of an API error', () => {
    const error = new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 409,
      statusText: 'Conflict',
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: { success: false, error: { code: 'CONCURRENCY_CONFLICT', message: 'Stale' } },
    });
    expect(apiErrorCode(error)).toBe('CONCURRENCY_CONFLICT');
    expect(apiErrorCode(new Error('x'))).toBeUndefined();
  });
});
