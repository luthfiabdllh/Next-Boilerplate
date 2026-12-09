import { type NextRequest, NextResponse } from 'next/server';
import { env } from '@/env';
import { getOAuthProviders } from '@/features/auth/api/oauth-providers';
import { setOAuthTransactionCookie } from '@/lib/auth-cookies';
import { buildAuthorizeUrl, oauthRedirectUri, randomUrlSafe } from '@/lib/oauth';
import { safeRedirectPath } from '@/lib/safe-redirect';

/**
 * GET /api/auth/oauth/[provider]?next=/path — starts sign-in with a provider:
 * stores state + PKCE verifier + nonce in a short-lived httpOnly cookie and
 * redirects the browser to the provider. A plain link (`<a href>`), not fetch.
 */
export async function GET(request: NextRequest, ctx: RouteContext<'/api/auth/oauth/[provider]'>) {
  const { provider } = await ctx.params;
  const loginUrl = new URL('/login', request.url);

  const config = (await getOAuthProviders()).find((p) => p.name === provider);
  const tx = {
    provider,
    state: randomUrlSafe(),
    codeVerifier: randomUrlSafe(48),
    nonce: randomUrlSafe(),
    next: safeRedirectPath(request.nextUrl.searchParams.get('next')),
  };
  const authorizeUrl =
    config &&
    buildAuthorizeUrl({
      ...tx,
      clientId: config.clientId,
      redirectUri: oauthRedirectUri(provider, env.NEXT_PUBLIC_APP_URL),
    });

  if (!authorizeUrl) {
    loginUrl.searchParams.set('error', 'AUTH_OAUTH_PROVIDER_UNAVAILABLE');
    return NextResponse.redirect(loginUrl);
  }

  await setOAuthTransactionCookie(tx);
  return NextResponse.redirect(authorizeUrl);
}
