import { type NextRequest, NextResponse } from 'next/server';
import { getTrustedDeviceToken, takeOAuthTransaction } from '@/lib/auth-cookies';
import { backendFetch, readBackendData } from '@/lib/backend-fetch';
import { completeSignIn } from '@/lib/complete-sign-in';
import type { SignInResult } from '@/types/backend-api';
import { env } from '@/env';
import { oauthRedirectUri } from '@/lib/oauth';

/**
 * GET /api/auth/oauth/[provider]/callback — the provider redirects here.
 * Checks `state` against the transaction cookie (CSRF), then the backend
 * exchanges the code (with the PKCE verifier) and signs the user in.
 *
 * Always answers with a redirect: the dashboard (or `next`), the 2FA step on
 * /login, or /login?error=<code>.
 */
export async function GET(
  request: NextRequest,
  ctx: RouteContext<'/api/auth/oauth/[provider]/callback'>,
) {
  const { provider } = await ctx.params;
  const params = request.nextUrl.searchParams;
  const tx = await takeOAuthTransaction();
  const toLogin = (query: Record<string, string>) => {
    const url = new URL('/login', request.url);
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
    return NextResponse.redirect(url);
  };

  const code = params.get('code');
  if (params.get('error') === 'access_denied') return toLogin({ error: 'AUTH_OAUTH_CANCELLED' });
  if (!tx || tx.provider !== provider || !code || params.get('state') !== tx.state) {
    return toLogin({ error: 'AUTH_OAUTH_FAILED' });
  }

  let result: SignInResult;
  try {
    const res = await backendFetch(`/auth/oauth/${provider}`, {
      method: 'POST',
      token: null,
      json: {
        code,
        codeVerifier: tx.codeVerifier,
        redirectUri: oauthRedirectUri(provider, env.NEXT_PUBLIC_APP_URL),
        nonce: tx.nonce,
        trustedDeviceToken: await getTrustedDeviceToken(),
      },
    });
    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as { error?: { code?: string } } | null;
      return toLogin({ error: payload?.error?.code ?? 'AUTH_OAUTH_FAILED' });
    }
    result = (await readBackendData<SignInResult>(res)).data;
  } catch {
    return toLogin({ error: 'AUTH_OAUTH_FAILED' });
  }

  const step = await completeSignIn(result);
  if (step.status === 'authenticated') return NextResponse.redirect(new URL(tx.next, request.url));
  return toLogin({ step: step.status, next: tx.next });
}
