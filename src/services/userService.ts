import { apiClient } from '@/lib/api';
import { User, UpdateUserDto, ApiResponse } from '@/types/api';

export class UserService {
  /**
   * Get current user profile
   */
  static async getProfile(): Promise<User> {
    try {
      const response = await apiClient.get<User>('/users/profile');
      return response;
    } catch (error) {
      console.error('Failed to get user profile:', error);
      throw error;
    }
  }

  /**
   * Update current user profile
   */
  static async updateProfile(updateData: UpdateUserDto): Promise<User> {
    try {
      const response = await apiClient.put<User>('/users/profile', updateData);
      return response;
    } catch (error) {
      console.error('Failed to update user profile:', error);
      throw error;
    }
  }

  /**
   * Get user credits
   */
  static async getCredits(): Promise<{ credits: number }> {
    try {
      const response = await apiClient.get<{ credits: number }>('/users/credits');
      return response;
    } catch (error) {
      console.error('Failed to get user credits:', error);
      throw error;
    }
  }

  /**
   * Check if username is available
   */
  static async checkUsernameAvailability(username: string): Promise<{ available: boolean }> {
    try {
      const response = await apiClient.get<{ available: boolean }>(`/users/check-username/${username}`);
      return response;
    } catch (error) {
      console.error('Failed to check username availability:', error);
      throw error;
    }
  }
}

// React Query hooks for user operations
export const userQueryKeys = {
  profile: ['user', 'profile'] as const,
  credits: ['user', 'credits'] as const,
  checkUsername: (username: string) => ['user', 'check-username', username] as const,
};

// Custom hooks for user operations
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

export const useUserProfile = () => {
  return useQuery({
    queryKey: userQueryKeys.profile,
    queryFn: UserService.getProfile,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 401/403 errors
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

export const useUserCredits = () => {
  return useQuery({
    queryKey: userQueryKeys.credits,
    queryFn: UserService.getCredits,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: UserService.updateProfile,
    onSuccess: (data) => {
      // Update the profile cache
      queryClient.setQueryData(userQueryKeys.profile, data);
      toast.success('Profile updated successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update profile';
      toast.error(message);
    },
  });
};

export const useCheckUsername = (username: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: userQueryKeys.checkUsername(username),
    queryFn: () => UserService.checkUsernameAvailability(username),
    enabled: enabled && username.length > 0,
    staleTime: 30 * 1000, // 30 seconds
    retry: false,
  });
};
