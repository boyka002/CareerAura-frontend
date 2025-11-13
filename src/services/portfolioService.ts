import { apiClient } from '@/lib/api';
import { Portfolio, CreatePortfolioDto, UpdatePortfolioDto, ApiResponse } from '@/types/api';

export class PortfolioService {
  /**
   * Create a new portfolio
   */
  static async createPortfolio(portfolioData: CreatePortfolioDto): Promise<Portfolio> {
    try {
      const response = await apiClient.post<Portfolio>('/portfolios', portfolioData);
      return response;
    } catch (error) {
      console.error('Failed to create portfolio:', error);
      throw error;
    }
  }

  /**
   * Get current user's portfolio
   */
  static async getMyPortfolio(): Promise<Portfolio> {
    try {
      const response = await apiClient.get<Portfolio>('/portfolios/me');
      return response;
    } catch (error) {
      console.error('Failed to get portfolio:', error);
      throw error;
    }
  }

  /**
   * Update current user's portfolio
   */
  static async updatePortfolio(updateData: UpdatePortfolioDto): Promise<Portfolio> {
    try {
      const response = await apiClient.put<Portfolio>('/portfolios/me', updateData);
      return response;
    } catch (error) {
      console.error('Failed to update portfolio:', error);
      throw error;
    }
  }

  /**
   * Delete current user's portfolio
   */
  static async deletePortfolio(): Promise<void> {
    try {
      await apiClient.delete('/portfolios/me');
    } catch (error) {
      console.error('Failed to delete portfolio:', error);
      throw error;
    }
  }

  /**
   * Get public portfolio by username
   */
  static async getPublicPortfolio(username: string): Promise<Portfolio> {
    try {
      const response = await apiClient.get<Portfolio>(`/portfolios/${username}`);
      return response;
    } catch (error) {
      console.error('Failed to get public portfolio:', error);
      throw error;
    }
  }

  /**
   * Get available portfolio templates
   */
  static async getTemplates(): Promise<Array<{
    id: string;
    name: string;
    description: string;
    preview: string;
    category: string;
    isPremium: boolean;
  }>> {
    try {
      const response = await apiClient.get('/portfolios/templates');
      return response;
    } catch (error) {
      console.error('Failed to get portfolio templates:', error);
      throw error;
    }
  }

  /**
   * Check if username is available for portfolio
   */
  static async checkUsernameAvailability(username: string): Promise<{ available: boolean }> {
    try {
      const response = await apiClient.get<{ available: boolean }>(`/portfolios/check-username/${username}`);
      return response;
    } catch (error) {
      console.error('Failed to check username availability:', error);
      throw error;
    }
  }

  /**
   * Publish/unpublish portfolio
   */
  static async togglePublish(isPublished: boolean): Promise<Portfolio> {
    try {
      const response = await apiClient.patch<Portfolio>('/portfolios/me/publish', {
        isPublished,
      });
      return response;
    } catch (error) {
      console.error('Failed to toggle portfolio publish status:', error);
      throw error;
    }
  }

  /**
   * Upload portfolio asset (image, document, etc.)
   */
  static async uploadAsset(file: File, type: 'image' | 'document' | 'video'): Promise<{
    url: string;
    filename: string;
    size: number;
  }> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);

      const response = await apiClient.post('/portfolios/upload-asset', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error) {
      console.error('Failed to upload portfolio asset:', error);
      throw error;
    }
  }
}

// React Query keys
export const portfolioQueryKeys = {
  all: ['portfolios'] as const,
  myPortfolio: ['portfolios', 'me'] as const,
  publicPortfolio: (username: string) => ['portfolios', 'public', username] as const,
  templates: ['portfolios', 'templates'] as const,
  checkUsername: (username: string) => ['portfolios', 'check-username', username] as const,
};

// Custom hooks
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

export const useMyPortfolio = () => {
  return useQuery({
    queryKey: portfolioQueryKeys.myPortfolio,
    queryFn: PortfolioService.getMyPortfolio,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 404 (no portfolio exists)
      if (error?.response?.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

export const usePublicPortfolio = (username: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: portfolioQueryKeys.publicPortfolio(username),
    queryFn: () => PortfolioService.getPublicPortfolio(username),
    enabled: enabled && !!username,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const usePortfolioTemplates = () => {
  return useQuery({
    queryKey: portfolioQueryKeys.templates,
    queryFn: PortfolioService.getTemplates,
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
};

export const useCheckPortfolioUsername = (username: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: portfolioQueryKeys.checkUsername(username),
    queryFn: () => PortfolioService.checkUsernameAvailability(username),
    enabled: enabled && username.length > 0,
    staleTime: 30 * 1000, // 30 seconds
    retry: false,
  });
};

export const useCreatePortfolio = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PortfolioService.createPortfolio,
    onSuccess: (data) => {
      // Cache the new portfolio
      queryClient.setQueryData(portfolioQueryKeys.myPortfolio, data);
      toast.success('Portfolio created successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create portfolio';
      toast.error(message);
    },
  });
};

export const useUpdatePortfolio = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PortfolioService.updatePortfolio,
    onSuccess: (data) => {
      // Update the portfolio cache
      queryClient.setQueryData(portfolioQueryKeys.myPortfolio, data);
      // Also update public portfolio cache if it exists
      if (data.username) {
        queryClient.setQueryData(portfolioQueryKeys.publicPortfolio(data.username), data);
      }
      toast.success('Portfolio updated successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update portfolio';
      toast.error(message);
    },
  });
};

export const useDeletePortfolio = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PortfolioService.deletePortfolio,
    onSuccess: () => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: portfolioQueryKeys.myPortfolio });
      toast.success('Portfolio deleted successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to delete portfolio';
      toast.error(message);
    },
  });
};

export const useTogglePublish = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PortfolioService.togglePublish,
    onSuccess: (data) => {
      // Update the portfolio cache
      queryClient.setQueryData(portfolioQueryKeys.myPortfolio, data);
      const status = data.isPublished ? 'published' : 'unpublished';
      toast.success(`Portfolio ${status} successfully`);
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update portfolio status';
      toast.error(message);
    },
  });
};

export const useUploadAsset = () => {
  return useMutation({
    mutationFn: ({ file, type }: { file: File; type: 'image' | 'document' | 'video' }) =>
      PortfolioService.uploadAsset(file, type),
    onSuccess: () => {
      toast.success('Asset uploaded successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to upload asset';
      toast.error(message);
    },
  });
};

// Portfolio analytics hook (mock for now until backend implements it)
export const usePortfolioAnalytics = () => {
  return useQuery({
    queryKey: ['portfolios', 'analytics'],
    queryFn: async () => {
      // Return mock analytics data for now
      return {
        views: 0,
        likes: 0,
        shares: 0,
        projectViews: 0,
        skillViews: 0,
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
