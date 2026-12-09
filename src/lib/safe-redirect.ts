export const DEFAULT_REDIRECT = '/dashboard';

/**
 * Validates a post-login `?next=` target so it can only point inside this app.
 *
 * Rejects absolute URLs (`https://evil.com`), protocol-relative URLs
 * (`//evil.com`), backslash tricks (`/\evil.com`), and auth pages (to avoid
 * redirect loops). Falls back to `/dashboard`.
 */
export function safeRedirectPath(next: unknown): string {
  if (typeof next !== 'string' || !next.startsWith('/')) return DEFAULT_REDIRECT;
  if (next.startsWith('//') || next.startsWith('/\\')) return DEFAULT_REDIRECT;
  if (/^\/(login|register|forgot-password)(\/|\?|$)/.test(next)) return DEFAULT_REDIRECT;
  return next;
}
