import { mfaCodeSchema } from '@/features/auth/types';
import { signedInMfaProxy } from '@/lib/mfa-proxy';

/** POST /api/auth/mfa/recovery-codes — replace the recovery codes (needs a current code). */
export const POST = signedInMfaProxy('/auth/mfa/recovery-codes', mfaCodeSchema);
