import { type NextRequest } from 'next/server';
import { createUserSchema } from '@/features/users/types';
import { proxyToBackend } from '@/lib/backend-proxy';

/**
 * GET /api/users — list (search, role, status, sortBy, sortOrder, page, limit;
 * the backend validates the query). POST — create a user: the backend emails
 * them a link to set their password.
 */
export const GET = (request: NextRequest) =>
  proxyToBackend(request, {
    permission: 'users:read',
    method: 'GET',
    path: '/users',
    forwardQuery: true,
  });

export const POST = (request: NextRequest) =>
  proxyToBackend(request, {
    permission: 'users:create',
    method: 'POST',
    path: '/users',
    body: createUserSchema,
  });
