import 'server-only';
import {
  clearMfaChallengeCookie,
  setAuthCookies,
  setMfaChallengeCookie,
  setTrustedDeviceCookie,
} from '@/lib/auth-cookies';
import type { SignInResult, User as BackendUser } from '@/types/backend-api';

/** What the browser learns about a sign-in step — never the tokens. */
export type SignInStep =
  | { status: 'authenticated'; user: BackendUser }
  | { status: 'mfa_required' | 'mfa_setup_required' };

/**
 * Applies a backend sign-in result (password, 2FA, OAuth): tokens go into
 * httpOnly cookies; a pending 2FA step keeps its `mfaToken` in a cookie too.
 */
export async function completeSignIn(result: SignInResult): Promise<SignInStep> {
  if (result.status === 'authenticated') {
    await setAuthCookies({ accessToken: result.accessToken, refreshToken: result.refreshToken });
    if (result.trustedDeviceToken) await setTrustedDeviceCookie(result.trustedDeviceToken);
    await clearMfaChallengeCookie();
    return { status: 'authenticated', user: result.user };
  }
  await setMfaChallengeCookie(result.mfaToken, result.expiresIn);
  return { status: result.status };
}
