'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import { apiErrorCode, formatApiError } from '@/lib/format-api-error';
import type { ApiResponse } from '@/lib/api-response';
import { usersKeys } from './query-keys';
import type { CreateInvitationDTO, CreateUserDTO, UpdateUserDTO, UserEntity } from '../types';

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateUserDTO): Promise<UserEntity> => {
      const { data } = await apiClient.post<ApiResponse<UserEntity>>('/users', payload);
      if (!data.data) throw new Error('Failed to create user');
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() });
    },
    onError: (error) => {
      toast.error(formatApiError(error));
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateUserDTO): Promise<UserEntity> => {
      const { id, ...body } = payload;
      const { data } = await apiClient.patch<ApiResponse<UserEntity>>(`/users/${id}`, body);
      if (!data.data) throw new Error('Failed to update user');
      return data.data;
    },
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() });
      queryClient.setQueryData(usersKeys.detail(updatedUser.id), updatedUser);
    },
    onError: (error) => {
      if (apiErrorCode(error) === 'CONCURRENCY_CONFLICT') {
        // Someone else saved first: reload so the next edit uses the new version.
        queryClient.invalidateQueries({ queryKey: usersKeys.all });
        toast.error('This user was changed by someone else. The latest data has been loaded.');
        return;
      }
      toast.error(formatApiError(error));
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await apiClient.delete(`/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() });
    },
    onError: (error) => {
      toast.error(formatApiError(error));
    },
  });
}

/** Turns off a user's 2FA (lost authenticator); the backend signs them out everywhere. */
export function useResetUserMfa() {
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await apiClient.delete(`/users/${id}/mfa`);
    },
    onError: (error) => {
      toast.error(formatApiError(error));
    },
  });
}

export function useCreateInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateInvitationDTO) => {
      const { data } = await apiClient.post<ApiResponse<{ email: string }>>(
        '/users/invitations',
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.invitations() });
    },
  });
}

export function useRevokeInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await apiClient.delete(`/users/invitations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.invitations() });
    },
    onError: (error) => {
      toast.error(formatApiError(error));
    },
  });
}
