import { mfaCodeSchema } from '@/features/auth/types';
import { signedInMfaProxy } from '@/lib/mfa-proxy';

/** POST /api/auth/mfa/enable — turn on 2FA with the first code; returns recovery codes. */
export const POST = signedInMfaProxy('/auth/mfa/enable', mfaCodeSchema);
