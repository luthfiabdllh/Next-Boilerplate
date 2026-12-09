import { env } from '@/env';
import type { User } from '@/features/auth/types';

/**
 * Development-only auth bypass.
 *
 * When `AUTH_BYPASS=true` AND `NODE_ENV=development`, the proxy skips the
 * cookie check and `verifySession()` / `getCurrentUserServer()` return a fake
 * admin user — so the dashboard UI can be built without a running backend.
 *
 * The flag is ignored in any other environment (build, test, production).
 */
export const isAuthBypassEnabled =
  env.AUTH_BYPASS && env.NODE_ENV === 'development';

export const DEV_USER: User = {
  id: 'dev-user',
  email: 'dev@localhost.dev',
  name: 'Dev User',
  role: 'admin',
};

if (isAuthBypassEnabled) {
  console.warn(
    '⚠️  AUTH_BYPASS is enabled — all requests are authenticated as "Dev User" (admin).'
  );
}
