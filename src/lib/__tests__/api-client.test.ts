import { describe, it, expect } from 'vitest';
import { shouldRefreshOn401 } from '@/lib/api-client';

describe('shouldRefreshOn401', () => {
  it('refreshes for signed-in calls', () => {
    expect(shouldRefreshOn401('/users')).toBe(true);
    expect(shouldRefreshOn401('/auth/profile')).toBe(true);
    expect(shouldRefreshOn401('/auth/mfa')).toBe(true);
    expect(shouldRefreshOn401('http://localhost:3000/api/users?page=2')).toBe(true);
  });

  it('never refreshes for public sign-in calls (wrong credentials are not an expired session)', () => {
    expect(shouldRefreshOn401('/auth/login')).toBe(false);
    expect(shouldRefreshOn401('/auth/mfa/verify')).toBe(false);
    expect(shouldRefreshOn401('/auth/mfa/enroll/confirm')).toBe(false);
    expect(shouldRefreshOn401('/auth/refresh')).toBe(false);
    expect(shouldRefreshOn401('/api/auth/login')).toBe(false);
    expect(shouldRefreshOn401('http://localhost:3000/api/auth/reset-password')).toBe(false);
  });
});
