import { signedInMfaProxy } from '@/lib/mfa-proxy';

/** POST /api/auth/mfa/setup — start turning on 2FA (secret + otpauth URL). */
export const POST = signedInMfaProxy('/auth/mfa/setup');
