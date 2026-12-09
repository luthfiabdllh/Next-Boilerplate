import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { SessionPayload } from '@/lib/verify-session';

const verifySession = vi.fn<() => Promise<SessionPayload | null>>();
vi.mock('@/lib/verify-session', () => ({ verifySession: () => verifySession() }));

const { authorize } = await import('@/lib/authorize');

const sessionWithRole = (role: string): SessionPayload => ({
  userId: 'usr_1',
  email: 'user@example.com',
  role,
});

describe('authorize', () => {
  beforeEach(() => {
    verifySession.mockReset();
  });

  it('returns 401 when there is no session', async () => {
    verifySession.mockResolvedValue(null);

    const result = await authorize('users:read');

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(401);
  });

  it('returns 403 when the role lacks the permission', async () => {
    verifySession.mockResolvedValue(sessionWithRole('user'));

    const result = await authorize('users:delete');

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(403);
  });

  it('returns the session when the role has the permission', async () => {
    const session = sessionWithRole('admin');
    verifySession.mockResolvedValue(session);

    const result = await authorize('users:delete');

    expect(result).toEqual({ ok: true, session });
  });

  it('only requires a session when no permission is given', async () => {
    const session = sessionWithRole('user');
    verifySession.mockResolvedValue(session);

    const result = await authorize();

    expect(result).toEqual({ ok: true, session });
  });
});
