import { apiClient } from '@/lib/api';
import { User } from '@/types/api';
import { getStoredAdminToken } from '@/lib/adminAuth';
import type { AxiosRequestConfig } from 'axios';

// Admin-specific types
export interface AdminUser extends User {
  isBlocked: boolean;
  blockedAt?: string;
  blockedReason?: string;
  totalResumes: number;
  totalInterviews: number;
  totalPayments: number;
  lastPaymentAt?: string;
}

export interface AdminUserSearchDto {
  page?: number;
  limit?: number;
  search?: string;
  tier?: 'free' | 'pro' | 'enterprise';
  subscriptionPlan?: 'free' | 'pro' | 'enterprise';
  isBlocked?: boolean;
  sortBy?: 'createdAt' | 'lastActive' | 'totalPayments';
  sortOrder?: 'asc' | 'desc';
}

export interface BlockUserDto {
  reason: string;
  duration?: number; // in days, null for permanent
}

export interface AnalyticsData {
  users: {
    total: number;
    active: number;
    new: number;
    byTier: Record<string, number>;
  };
  revenue: {
    total: number;
    monthly: number;
    byPlan: Record<string, number>;
  };
  usage: {
    totalResumes: number;
    totalInterviews: number;
    totalPortfolios: number;
    totalJobs: number;
  };
  growth: {
    userGrowth: Array<{ month: string; count: number }>;
    revenueGrowth: Array<{ month: string; amount: number }>;
  };
}

export interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  database: {
    status: 'connected' | 'disconnected';
    responseTime: number;
  };
  redis: {
    status: 'connected' | 'disconnected';
    responseTime: number;
  };
  storage: {
    status: 'available' | 'unavailable';
    usage: number; // percentage
    details?: Record<string, any>;
  };
  api: {
    status: string;
    responseTime: number;
    errorRate: number;
  };
  checkedAt?: string;
}

const withAdminAuth = (config: AxiosRequestConfig = {}) => {
  const token = getStoredAdminToken();
  if (!token) {
    throw new Error('Admin authentication required');
  }

  return {
    ...config,
    headers: {
      ...(config.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  };
};

export class AdminService {
  /**
   * Get all users with admin filters
   */
  static async getAllUsers(searchParams: AdminUserSearchDto = {}): Promise<{
    users: AdminUser[];
    total: number;
    totalPages: number;
  }> {
    try {
      const { data, meta } = await apiClient.getWithMeta<AdminUser[]>('/admin/users', withAdminAuth({
        params: searchParams,
      }));

      return {
        users: data,
        total: meta?.total || data.length,
        totalPages: meta?.totalPages || 1,
      };
    } catch (error) {
      console.error('Failed to get users:', error);
      throw error;
    }
  }

  /**
   * Get detailed user information
   */
  static async getUserDetails(userId: string): Promise<AdminUser & {
    recentActivity: Array<{
      type: string;
      description: string;
      timestamp: string;
    }>;
    paymentHistory: Array<{
      id: string;
      amount: number;
      status: string;
      createdAt: string;
    }>;
  }> {
    try {
      const response = await apiClient.get(`/admin/users/${userId}`, withAdminAuth());
      return response;
    } catch (error) {
      console.error('Failed to get user details:', error);
      throw error;
    }
  }

  /**
   * Block a user
   */
  static async blockUser(userId: string, blockData: BlockUserDto): Promise<AdminUser> {
    try {
      const response = await apiClient.post<AdminUser>(`/admin/users/${userId}/block`, blockData, withAdminAuth());
      return response;
    } catch (error) {
      console.error('Failed to block user:', error);
      throw error;
    }
  }

  /**
   * Unblock a user
   */
  static async unblockUser(userId: string): Promise<AdminUser> {
    try {
      const response = await apiClient.post<AdminUser>(`/admin/users/${userId}/unblock`, undefined, withAdminAuth());
      return response;
    } catch (error) {
      console.error('Failed to unblock user:', error);
      throw error;
    }
  }

  /**
   * Get platform analytics
   */
  static async getAnalytics(): Promise<AnalyticsData> {
    try {
      const response = await apiClient.get<AnalyticsData>('/admin/analytics', withAdminAuth());
      return response;
    } catch (error) {
      console.error('Failed to get analytics:', error);
      throw error;
    }
  }

  /**
   * Get system health status
   */
  static async getSystemHealth(): Promise<SystemHealth> {
    try {
      const response = await apiClient.get<SystemHealth>('/admin/system-health', withAdminAuth());
      return response;
    } catch (error) {
      console.error('Failed to get system health:', error);
      throw error;
    }
  }

  /**
   * Get dashboard stats
   */
  static async getStats(): Promise<AdminStats> {
    try {
      const response = await apiClient.get<AdminStats>('/admin/stats', withAdminAuth());
      return response;
    } catch (error) {
      console.error('Failed to get admin stats:', error);
      throw error;
    }
  }

  /**
   * Get system logs
   */
  static async getSystemLogs(page: number = 1, limit: number = 50): Promise<{ logs: SystemLog[]; total: number }> {
    try {
      const { data, meta } = await apiClient.getWithMeta<SystemLog[]>('/admin/logs', withAdminAuth({
        params: { page, limit },
      }));
      return {
        logs: data,
        total: meta?.total || data.length,
      };
    } catch (error) {
      console.error('Failed to get system logs:', error);
      throw error;
    }
  }

  /**
   * Export user data
   */
  static async exportUsers(format: 'csv' | 'xlsx' = 'csv'): Promise<Blob> {
    try {
      const response = await apiClient.get(`/admin/export/users`, {
        ...withAdminAuth(),
        params: { format },
        responseType: 'blob',
      });
      return response as unknown as Blob;
    } catch (error) {
      console.error('Failed to export users:', error);
      throw error;
    }
  }

  /**
   * Send system notification to all users
   */
  static async sendSystemNotification(notification: {
    title: string;
    message: string;
    type: 'info' | 'warning' | 'success' | 'error';
    targetUsers?: 'all' | 'free' | 'pro' | 'enterprise';
  }): Promise<{ sent: number }> {
    try {
      const response = await apiClient.post('/admin/notifications/system', notification, withAdminAuth());
      return response;
    } catch (error) {
      console.error('Failed to send system notification:', error);
      throw error;
    }
  }
}

// React Query keys
export const adminQueryKeys = {
  all: ['admin'] as const,
  users: (params: AdminUserSearchDto) => ['admin', 'users', params] as const,
  userDetails: (userId: string) => ['admin', 'users', userId] as const,
  analytics: ['admin', 'analytics'] as const,
  systemHealth: ['admin', 'system-health'] as const,
};

// Custom hooks
import { useQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

type QueryOpt<T> = Pick<UseQueryOptions<T>, 'enabled'>;

export const useAdminUsers = (
  searchParams: AdminUserSearchDto = {},
  options?: QueryOpt<{ users: AdminUser[]; total: number; totalPages: number }>,
) => {
  return useQuery({
    queryKey: adminQueryKeys.users(searchParams),
    queryFn: () => AdminService.getAllUsers(searchParams),
    staleTime: 2 * 60 * 1000, // 2 minutes
    ...options,
  });
};

export const useUserDetails = (userId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: adminQueryKeys.userDetails(userId),
    queryFn: () => AdminService.getUserDetails(userId),
    enabled: enabled && !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useAdminAnalytics = (options?: QueryOpt<AnalyticsData>) => {
  return useQuery({
    queryKey: adminQueryKeys.analytics,
    queryFn: AdminService.getAnalytics,
    staleTime: 10 * 60 * 1000, // 10 minutes
    ...options,
  });
};

export const useSystemHealth = (options?: QueryOpt<SystemHealth>) => {
  return useQuery({
    queryKey: adminQueryKeys.systemHealth,
    queryFn: AdminService.getSystemHealth,
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 60 * 1000, // Refetch every minute
    ...options,
  });
};

export const useBlockUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: BlockUserDto }) =>
      AdminService.blockUser(userId, data),
    onSuccess: (data) => {
      // Update user details cache
      queryClient.setQueryData(adminQueryKeys.userDetails(data.id), data);
      // Invalidate users list
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success('User blocked successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to block user';
      toast.error(message);
    },
  });
};

export const useUnblockUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: AdminService.unblockUser,
    onSuccess: (data) => {
      // Update user details cache
      queryClient.setQueryData(adminQueryKeys.userDetails(data.id), data);
      // Invalidate users list
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success('User unblocked successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to unblock user';
      toast.error(message);
    },
  });
};

export const useExportUsers = () => {
  return useMutation({
    mutationFn: AdminService.exportUsers,
    onSuccess: (blob, format) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `users-export.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Users exported successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to export users';
      toast.error(message);
    },
  });
};

export const useSendSystemNotification = () => {
  return useMutation({
    mutationFn: AdminService.sendSystemNotification,
    onSuccess: (data) => {
      toast.success(`System notification sent to ${data.sent} users`);
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to send notification';
      toast.error(message);
    },
  });
};

// Additional hooks for admin dashboard
export interface AdminStats {
  totalUsers: number;
  newUsersToday: number;
  monthlyRevenue: number;
  revenueGrowth: number;
  activeSubscriptions: number;
  subscriptionGrowth: number;
  apiRequests24h: number;
  apiGrowth: number;
}

export interface SystemLog {
  id: string;
  level: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  timestamp: string;
  source: string;
  metadata?: Record<string, any>;
}

export const useAdminStats = (options?: QueryOpt<AdminStats>) => {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => AdminService.getStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};

export const useUserManagement = (
  params: AdminUserSearchDto = { page: 1, limit: 20 },
  options?: QueryOpt<{ users: AdminUser[]; total: number; totalPages: number }>,
) => {
  return useQuery({
    queryKey: ['admin', 'user-management', params],
    queryFn: () => AdminService.getAllUsers(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
    ...options,
  });
};

export const useSystemLogs = (
  page: number = 1,
  limit: number = 50,
  options?: QueryOpt<{ logs: SystemLog[]; total: number }>,
) => {
  return useQuery({
    queryKey: ['admin', 'system-logs', page, limit],
    queryFn: () => AdminService.getSystemLogs(page, limit),
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 60 * 1000, // Refetch every minute
    ...options,
  });
};
