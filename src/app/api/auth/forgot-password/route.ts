import { forgotPasswordSchema } from '@/features/auth/types';
import { publicAuthProxy } from '@/lib/public-auth-proxy';

/**
 * POST /api/auth/forgot-password
 *
 * Always answers `{ sent: true }` for 4xx backend responses (e.g. unknown
 * email) so the endpoint cannot be used to enumerate accounts. Only backend
 * outages (5xx, timeout) surface as errors.
 */
export const POST = publicAuthProxy('/auth/forgot-password', forgotPasswordSchema, {
  alwaysSucceed: true,
});
