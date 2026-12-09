import 'server-only';
import { cookies } from 'next/headers';
import type { User } from '../types';
import { backendFetch, readBackendData } from '@/lib/backend-fetch';
import { DEV_USER, isAuthBypassEnabled } from '@/lib/auth-bypass';

/**
 * Fetches the current user from the backend.
 *
 * STRICT RULE: Use ONLY in Server Components and RSC prefetchers.
 * For Client Components, use `useCurrentUser` hook from `use-queries.ts`.
 *
 * Uses `backendFetch()` (native fetch, never Axios) with the access_token cookie.
 */
export async function getCurrentUserServer(): Promise<User | null> {
  if (isAuthBypassEnabled) return DEV_USER;

  const hasToken = (await cookies()).has('access_token');
  if (!hasToken) return null;

  try {
    const response = await backendFetch('/auth/me', { timeoutMs: 8000 });
    if (!response.ok) return null;

    return (await readBackendData<User>(response)).data;
  } catch {
    return null;
  }
}
