import { NextResponse } from 'next/server';
import { env } from '@/env';

/**
 * GET /api/health — liveness for load balancers, Docker HEALTHCHECK and the
 * E2E workflow (which records the deployed version). Public on purpose: the
 * one Route Handler without `authorize()`. Returns no secrets and never calls
 * the backend (a backend outage must not restart this server).
 */
export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json(
    { status: 'ok', version: env.APP_VERSION },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
