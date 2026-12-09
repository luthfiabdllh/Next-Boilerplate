'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { authKeys } from './query-keys';
import type { ApiResponse } from '@/lib/api-response';
import type { User } from '../types';

/**
 * Fetches the currently authenticated user.
 *
 * Data is pre-populated via RSC prefetch + HydrationBoundary in the dashboard layout.
 * On client, uses the BFF Route Handler `/api/auth/profile` (not the backend directly).
 */
export const useCurrentUser = () => {
  return useQuery({
    queryKey: authKeys.currentUser(),
    queryFn: async (): Promise<User | null> => {
      try {
        const { data } = await apiClient.get<{ data: User }>('/auth/profile');
        return data.data;
      } catch {
        return null;
      }
    },
    // Don't refetch too aggressively for user profile data
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export interface MfaStatus {
  enabled: boolean;
  enabledAt: string | null;
  /** The role requires 2FA: it cannot be turned off. */
  required: boolean;
  recoveryCodesRemaining: number;
}

/** The current user's 2FA status. */
export const useMfaStatus = () =>
  useQuery({
    queryKey: authKeys.mfa(),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<MfaStatus>>('/auth/mfa');
      return data.data as MfaStatus;
    },
  });

export interface LinkedAccount {
  id: string;
  provider: string;
  email: string;
  createdAt: string;
  lastUsedAt: string;
}

/** Identities (Google, ...) linked to the current user. */
export const useLinkedAccounts = () =>
  useQuery({
    queryKey: authKeys.linkedAccounts(),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<LinkedAccount[]>>('/auth/oauth/accounts');
      return data.data ?? [];
    },
  });
