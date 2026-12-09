import { emailOnlySchema } from '@/features/auth/types';
import { publicAuthProxy } from '@/lib/public-auth-proxy';

/** POST /api/auth/verify-email/resend — never reveals whether the email exists. */
export const POST = publicAuthProxy('/auth/verify-email/resend', emailOnlySchema, {
  alwaysSucceed: true,
});
