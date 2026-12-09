import { tokenOnlySchema } from '@/features/auth/types';
import { publicAuthProxy } from '@/lib/public-auth-proxy';

/** POST /api/auth/verify-email — confirms an email address from its link. */
export const POST = publicAuthProxy('/auth/verify-email', tokenOnlySchema);
