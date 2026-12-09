import { disableMfaSchema } from '@/features/auth/types';
import { signedInMfaProxy } from '@/lib/mfa-proxy';

/** POST /api/auth/mfa/disable — needs a current code (+ password when the account has one). */
export const POST = signedInMfaProxy('/auth/mfa/disable', disableMfaSchema);
