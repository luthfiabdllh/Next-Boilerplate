import { type NextRequest } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

/** GET /api/audit-logs — newest first, cursor pagination (`meta.nextCursor`). */
export const GET = (request: NextRequest) =>
  proxyToBackend(request, {
    permission: 'audit:read',
    method: 'GET',
    path: '/audit-logs',
    forwardQuery: true,
  });
