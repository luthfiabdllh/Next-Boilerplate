import 'server-only';
import { backendFetch, readBackendData } from '@/lib/backend-fetch';
import type { OAuthProviders } from '@/types/backend-api';

/**
 * Sign-in providers enabled on the backend (with their public client ids).
 * Empty when the backend is unreachable — the login page then simply shows
 * no provider buttons.
 */
export async function getOAuthProviders(): Promise<OAuthProviders['providers']> {
  try {
    const res = await backendFetch('/auth/oauth/providers', { token: null, timeoutMs: 3000 });
    if (!res.ok) return [];
    return (await readBackendData<OAuthProviders>(res)).data.providers;
  } catch {
    return [];
  }
}
