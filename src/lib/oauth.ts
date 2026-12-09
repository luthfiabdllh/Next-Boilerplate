import { createHash, randomBytes } from 'node:crypto';

/**
 * OAuth 2.0 / OpenID Connect helpers for the redirect flow run by this BFF:
 * the browser goes to the provider with `state` (CSRF), a PKCE challenge and
 * a `nonce`; the callback sends the code + verifier to the backend, which
 * holds the client secret and verifies the ID token.
 */

/** Authorization endpoints of the providers the backend supports. */
export const OAUTH_AUTHORIZE_ENDPOINTS: Record<string, { url: string; scope: string }> = {
  google: { url: 'https://accounts.google.com/o/oauth2/v2/auth', scope: 'openid email profile' },
};

/**
 * The callback URL of this BFF for a provider. It must be registered at the
 * provider and allowed by the backend (its OAUTH_REDIRECT_URIS).
 */
export function oauthRedirectUri(provider: string, appUrl: string): string {
  return new URL(`/api/auth/oauth/${provider}/callback`, appUrl).toString();
}

export function randomUrlSafe(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

/** PKCE S256 challenge for a code verifier (RFC 7636). */
export function codeChallenge(codeVerifier: string): string {
  return createHash('sha256').update(codeVerifier).digest('base64url');
}

export function buildAuthorizeUrl(input: {
  provider: string;
  clientId: string;
  redirectUri: string;
  state: string;
  codeVerifier: string;
  nonce: string;
}): string | null {
  const endpoint = OAUTH_AUTHORIZE_ENDPOINTS[input.provider];
  if (!endpoint) return null;
  const url = new URL(endpoint.url);
  url.search = new URLSearchParams({
    client_id: input.clientId,
    redirect_uri: input.redirectUri,
    response_type: 'code',
    scope: endpoint.scope,
    state: input.state,
    nonce: input.nonce,
    code_challenge: codeChallenge(input.codeVerifier),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  }).toString();
  return url.toString();
}
