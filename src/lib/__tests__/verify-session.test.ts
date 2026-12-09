// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from 'jose';

const SECRET = 'test-secret-key-that-is-at-least-32-chars';

const cookieValue = vi.fn<() => string | undefined>();
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => {
      const value = cookieValue();
      return value ? { value } : undefined;
    },
  }),
}));
vi.mock('@/lib/auth-bypass', () => ({ isAuthBypassEnabled: false, DEV_USER: {} }));

type TestEnv = {
  JWT_SECRET?: string;
  JWT_JWKS_URL?: string;
  JWT_ISSUER?: string;
  JWT_AUDIENCE?: string;
};

/** Re-imports verify-session with a fresh env (the key is chosen at module load). */
async function loadVerifySession(env: TestEnv) {
  vi.resetModules();
  vi.doMock('@/env', () => ({ env }));
  return (await import('@/lib/verify-session')).verifySession;
}

const claims = { userId: 'usr_1', email: 'user@example.com', role: 'admin' };

function signHs256(options: { expiresIn?: string; issuer?: string; secret?: string } = {}) {
  const jwt = new SignJWT(claims)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(options.expiresIn ?? '5m');
  if (options.issuer) jwt.setIssuer(options.issuer);
  return jwt.sign(new TextEncoder().encode(options.secret ?? SECRET));
}

describe('verifySession (HS256 secret)', () => {
  beforeEach(() => {
    cookieValue.mockReset();
  });

  it('returns null without an access_token cookie', async () => {
    const verifySession = await loadVerifySession({ JWT_SECRET: SECRET });

    expect(await verifySession()).toBeNull();
  });

  it('returns the payload for a valid token', async () => {
    cookieValue.mockReturnValue(await signHs256());
    const verifySession = await loadVerifySession({ JWT_SECRET: SECRET });

    expect(await verifySession()).toMatchObject(claims);
  });

  it('rejects an expired token', async () => {
    cookieValue.mockReturnValue(await signHs256({ expiresIn: '-1m' }));
    const verifySession = await loadVerifySession({ JWT_SECRET: SECRET });

    expect(await verifySession()).toBeNull();
  });

  it('rejects a token signed with another secret', async () => {
    cookieValue.mockReturnValue(
      await signHs256({ secret: 'another-secret-key-that-is-32-chars-long' }),
    );
    const verifySession = await loadVerifySession({ JWT_SECRET: SECRET });

    expect(await verifySession()).toBeNull();
  });

  it('enforces JWT_ISSUER when set', async () => {
    cookieValue.mockReturnValue(await signHs256({ issuer: 'https://evil.example' }));
    const verifySession = await loadVerifySession({
      JWT_SECRET: SECRET,
      JWT_ISSUER: 'https://auth.example',
    });

    expect(await verifySession()).toBeNull();
  });
});

describe('verifySession (JWKS)', () => {
  it('verifies an RS256 token against the JWKS', async () => {
    const { publicKey, privateKey } = await generateKeyPair('RS256');
    const jwk = { ...(await exportJWK(publicKey)), kid: 'k1', alg: 'RS256' };

    vi.doMock('jose', async (importOriginal) => {
      const jose = await importOriginal<typeof import('jose')>();
      return { ...jose, createRemoteJWKSet: () => createLocalJWKSet({ keys: [jwk] }) };
    });

    cookieValue.mockReturnValue(
      await new SignJWT(claims)
        .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
        .setAudience('my-app')
        .setExpirationTime('5m')
        .sign(privateKey),
    );

    const verifySession = await loadVerifySession({
      JWT_JWKS_URL: 'https://auth.example/.well-known/jwks.json',
      JWT_AUDIENCE: 'my-app',
    });

    expect(await verifySession()).toMatchObject(claims);
    vi.doUnmock('jose');
  });
});
