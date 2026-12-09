'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { authKeys } from './query-keys';
import { toast } from 'sonner';
import { formatApiError } from '@/lib/format-api-error';
import type { ApiResponse } from '@/lib/api-response';
import type {
  AcceptInvitationDTO,
  ChangePasswordDTO,
  DisableMfaDTO,
  ForgotPasswordDTO,
  LoginDTO,
  MfaCodeDTO,
  RegisterDTO,
  ResetPasswordDTO,
  SignInStep,
  UpdateProfileDTO,
  User,
  VerifyMfaDTO,
} from '../types';

/** Unwraps `{ success, data }` from a BFF response. */
async function post<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await apiClient.post<ApiResponse<T>>(url, body);
  return data.data as T;
}

/** Stores the user after a completed sign-in step. */
function useOnSignedIn() {
  const queryClient = useQueryClient();
  return (step: SignInStep | null | undefined) => {
    if (step?.status === 'authenticated') {
      queryClient.setQueryData<User>(authKeys.currentUser(), step.user);
    }
  };
}

// ─── Login (two steps when 2FA is on) ──────────────────────────────────────

/**
 * Password sign-in. Resolves with the next step: `authenticated`, or
 * `mfa_required` / `mfa_setup_required` (the BFF keeps the pending 2FA token
 * in an httpOnly cookie). Errors carry a stable `error.code`
 * (AUTH_INVALID_CREDENTIALS, AUTH_ACCOUNT_LOCKED, AUTH_EMAIL_NOT_VERIFIED, ...).
 */
export const useLogin = () => {
  const onSignedIn = useOnSignedIn();
  return useMutation({
    mutationFn: (credentials: LoginDTO) => post<SignInStep>('/auth/login', credentials),
    onSuccess: onSignedIn,
  });
};

/** Second step: a 2FA code or a recovery code. */
export const useVerifyMfa = () => {
  const onSignedIn = useOnSignedIn();
  return useMutation({
    mutationFn: (payload: VerifyMfaDTO) => post<SignInStep>('/auth/mfa/verify', payload),
    onSuccess: onSignedIn,
  });
};

export interface MfaSetup {
  secret: string;
  otpauthUrl: string;
}

/** Forced 2FA setup during sign-in (`mfa_setup_required`). */
export const useStartForcedMfaSetup = () =>
  useMutation({ mutationFn: () => post<MfaSetup>('/auth/mfa/enroll/start') });

export const useConfirmForcedMfaSetup = () => {
  const onSignedIn = useOnSignedIn();
  return useMutation({
    mutationFn: (payload: MfaCodeDTO) =>
      post<{ recoveryCodes: string[]; signIn: SignInStep | null }>(
        '/auth/mfa/enroll/confirm',
        payload,
      ),
    onSuccess: (result) => onSignedIn(result.signIn),
  });
};

// ─── Sign-up and email links ───────────────────────────────────────────────

export const useRegister = () =>
  useMutation({ mutationFn: (payload: RegisterDTO) => post<User>('/auth/register', payload) });

export const useForgotPassword = () =>
  useMutation({
    mutationFn: (payload: ForgotPasswordDTO) => post('/auth/forgot-password', payload),
  });

export const useResetPassword = () =>
  useMutation({
    mutationFn: (payload: ResetPasswordDTO) => post('/auth/reset-password', payload),
  });

export const useVerifyEmail = () =>
  useMutation({ mutationFn: (token: string) => post('/auth/verify-email', { token }) });

export const useResendVerification = () =>
  useMutation({
    mutationFn: (email: string) => post('/auth/verify-email/resend', { email }),
  });

export const useAcceptInvitation = () =>
  useMutation({
    mutationFn: (payload: AcceptInvitationDTO) => post<User>('/auth/invitations/accept', payload),
  });

// ─── Profile Update ───────────────────────────────────────────────────────

/** Errors (incl. 409 CONCURRENCY_CONFLICT) are handled by the form. */
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateProfileDTO): Promise<User> => {
      const { data } = await apiClient.patch<ApiResponse<User>>('/auth/profile', payload);
      return data.data as User;
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData<User>(authKeys.currentUser(), updatedUser);
    },
  });
};

// ─── Change Password ──────────────────────────────────────────────────────

export const useChangePassword = () => {
  return useMutation({
    mutationFn: (payload: ChangePasswordDTO) => post('/auth/change-password', payload),
    onError: (error) => {
      toast.error(formatApiError(error));
    },
  });
};

// ─── Two-factor authentication (signed in) ─────────────────────────────────

export const useStartMfaSetup = () =>
  useMutation({ mutationFn: () => post<MfaSetup>('/auth/mfa/setup') });

export const useEnableMfa = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: MfaCodeDTO) =>
      post<{ recoveryCodes: string[] }>('/auth/mfa/enable', payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.mfa() }),
  });
};

export const useDisableMfa = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: DisableMfaDTO) => post('/auth/mfa/disable', payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.mfa() }),
  });
};

export const useRegenerateRecoveryCodes = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: MfaCodeDTO) =>
      post<{ recoveryCodes: string[] }>('/auth/mfa/recovery-codes', payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.mfa() }),
  });
};

export const useUnlinkAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/auth/oauth/accounts/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.linkedAccounts() }),
    onError: (error) => toast.error(formatApiError(error)),
  });
};

// ─── Logout ────────────────────────────────────────────────────────────────

/**
 * Logout mutation — calls the BFF Route Handler which clears httpOnly cookies.
 * On success, invalidates all auth-related cache entries.
 */
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<void> => {
      await apiClient.post('/auth/logout');
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: authKeys.all });
      toast.success('You have been signed out.');

      // Full reload on purpose: wipes every in-memory cache (all query data,
      // module state) so nothing from this session survives into the next one.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = '/login';
    },
    onError: () => {
      toast.error('Failed to sign out. Please try again.');
    },
  });
};
