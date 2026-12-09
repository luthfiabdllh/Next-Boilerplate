// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildAuthorizeUrl, codeChallenge, randomUrlSafe } from '@/lib/oauth';

describe('oauth helpers', () => {
  it('computes the RFC 7636 S256 challenge', () => {
    // Test vector from RFC 7636, appendix B
    expect(codeChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).toBe(
      'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    );
  });

  it('generates url-safe random values', () => {
    const a = randomUrlSafe();
    expect(a).toMatch(/^[\w-]{43}$/);
    expect(randomUrlSafe()).not.toBe(a);
  });

  it('builds the Google authorize URL with state, nonce and PKCE', () => {
    const url = new URL(
      buildAuthorizeUrl({
        provider: 'google',
        clientId: 'client-1',
        redirectUri: 'http://localhost:3000/api/auth/oauth/google/callback',
        state: 'st',
        codeVerifier: 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
        nonce: 'nn',
      })!,
    );
    expect(url.origin + url.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: 'client-1',
      response_type: 'code',
      state: 'st',
      nonce: 'nn',
      code_challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
      code_challenge_method: 'S256',
    });
  });

  it('knows nothing about unsupported providers', () => {
    expect(
      buildAuthorizeUrl({
        provider: 'myspace',
        clientId: 'x',
        redirectUri: 'x',
        state: 'x',
        codeVerifier: 'x',
        nonce: 'x',
      }),
    ).toBeNull();
  });
});
