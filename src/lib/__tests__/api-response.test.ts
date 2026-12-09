import { describe, it, expect } from 'vitest';
import { apiSuccess, apiError } from '@/lib/api-response';

describe('apiSuccess', () => {
  it('creates success response with data', async () => {
    const res = apiSuccess({ id: '123' });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual({
      success: true,
      data: { id: '123' },
    });
  });

  it('creates success response with pagination meta', async () => {
    const meta = { page: 1, limit: 10, total: 50, totalPages: 5 };
    const res = apiSuccess(['item1'], meta, 201);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json).toEqual({
      success: true,
      data: ['item1'],
      meta,
    });
  });
});

describe('apiError', () => {
  it('creates standard error response', async () => {
    const res = apiError('Unauthorized', 401, 401);
    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json).toEqual({
      success: false,
      error: {
        code: 401,
        message: 'Unauthorized',
      },
    });
  });

  it('creates error response with details', async () => {
    const res = apiError('Validation failed', 'VALIDATION_ERR', 422, { field: 'email' });
    expect(res.status).toBe(422);
    const json = await res.json();
    expect(json).toEqual({
      success: false,
      error: {
        code: 'VALIDATION_ERR',
        message: 'Validation failed',
        details: { field: 'email' },
      },
    });
  });
});
