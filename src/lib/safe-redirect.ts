import type { Route } from 'next';

export const DEFAULT_REDIRECT: Route = '/dashboard';

/**
 * Validates a post-login `?next=` target so it can only point inside this app.
 *
 * Rejects absolute URLs (`https://evil.com`), protocol-relative URLs
 * (`//evil.com`), backslash tricks (`/\evil.com`), and auth pages (to avoid
 * redirect loops). Falls back to `/dashboard`.
 */
export function safeRedirectPath(next: unknown): Route {
  if (typeof next !== 'string' || !next.startsWith('/')) return DEFAULT_REDIRECT;
  if (next.startsWith('//') || next.startsWith('/\\')) return DEFAULT_REDIRECT;
  if (
    /^\/(login|register|forgot-password|reset-password|verify-email|accept-invite)(\/|\?|$)/.test(
      next,
    )
  ) {
    return DEFAULT_REDIRECT;
  }
  // Validated above to be an internal path; typedRoutes can't know it statically
  return next as Route;
}
