import { resetPasswordSchema } from '@/features/auth/types';
import { publicAuthProxy } from '@/lib/public-auth-proxy';

/**
 * POST /api/auth/reset-password — new password from an emailed reset/setup
 * link. The backend signs out every session.
 */
export const POST = publicAuthProxy('/auth/reset-password', resetPasswordSchema, {
  body: ({ token, password }) => ({ token, password }),
});
