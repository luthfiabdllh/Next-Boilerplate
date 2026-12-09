import { describe, it, expect } from 'vitest';
import { DEFAULT_REDIRECT, safeRedirectPath } from '@/lib/safe-redirect';

describe('safeRedirectPath', () => {
  it('keeps internal paths with query strings', () => {
    expect(safeRedirectPath('/users')).toBe('/users');
    expect(safeRedirectPath('/users?page=2&role=admin')).toBe('/users?page=2&role=admin');
  });

  it.each([
    ['missing', undefined],
    ['array', ['/users']],
    ['empty', ''],
    ['relative', 'users'],
    ['absolute URL', 'https://evil.com/phish'],
    ['protocol-relative', '//evil.com'],
    ['backslash trick', '/\\evil.com'],
  ])('falls back for %s', (_label, value) => {
    expect(safeRedirectPath(value)).toBe(DEFAULT_REDIRECT);
  });

  it.each(['/login', '/login?next=/users', '/register', '/forgot-password'])(
    'avoids redirect loops to auth page %s',
    (value) => {
      expect(safeRedirectPath(value)).toBe(DEFAULT_REDIRECT);
    },
  );

  it('does not treat lookalike paths as auth pages', () => {
    expect(safeRedirectPath('/login-history')).toBe('/login-history');
  });
});
