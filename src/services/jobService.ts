import { apiClient } from '@/lib/api';
import { Job, CreateJobDto, UpdateJobDto, AddNoteDto, JobSearchDto, JobStatistics, ApiResponse } from '@/types/api';

export class JobService {
  /**
   * Create a new job entry
   */
  static async createJob(jobData: CreateJobDto): Promise<Job> {
    try {
      const response = await apiClient.post<Job>('/jobs', jobData);
      return response;
    } catch (error) {
      console.error('Failed to create job:', error);
      throw error;
    }
  }

  /**
   * Get all jobs for the current user
   */
  static async getJobs(searchParams: JobSearchDto = {}): Promise<{
    jobs: Job[];
    total: number;
    totalPages: number;
  }> {
    try {
      const response = await apiClient.getWithMeta<Job[]>('/jobs', {
        params: searchParams,
      });
      return {
        jobs: Array.isArray(response.data) ? response.data : [response.data as any],
        total: response.meta?.total ?? (Array.isArray(response.data) ? response.data.length : 1),
        totalPages: response.meta?.totalPages ?? 1,
      };
    } catch (error) {
      console.error('Failed to get jobs:', error);
      throw error;
    }
  }

  /**
   * Get a specific job by ID
   */
  static async getJob(id: string): Promise<Job> {
    try {
      const response = await apiClient.get<Job>(`/jobs/${id}`);
      return response;
    } catch (error) {
      console.error('Failed to get job:', error);
      throw error;
    }
  }

  /**
   * Update a job
   */
  static async updateJob(id: string, updateData: UpdateJobDto): Promise<Job> {
    try {
      const response = await apiClient.put<Job>(`/jobs/${id}`, updateData);
      return response;
    } catch (error) {
      console.error('Failed to update job:', error);
      throw error;
    }
  }

  /**
   * Delete a job
   */
  static async deleteJob(id: string): Promise<void> {
    try {
      await apiClient.delete(`/jobs/${id}`);
    } catch (error) {
      console.error('Failed to delete job:', error);
      throw error;
    }
  }

  /**
   * Add a note to a job
   */
  static async addNote(id: string, noteData: AddNoteDto): Promise<Job> {
    try {
      const response = await apiClient.post<Job>(`/jobs/${id}/notes`, noteData);
      return response;
    } catch (error) {
      console.error('Failed to add note:', error);
      throw error;
    }
  }

  /**
   * Add an activity to a job
   */
  static async addActivity(id: string, activityData: {
    type: 'applied' | 'interview_scheduled' | 'interview_completed' | 'follow_up' | 'offer_received' | 'rejected' | 'note_added';
    description: string;
    date?: string;
  }): Promise<Job> {
    try {
      const response = await apiClient.post<Job>(`/jobs/${id}/activities`, activityData);
      return response;
    } catch (error) {
      console.error('Failed to add activity:', error);
      throw error;
    }
  }

  /**
   * Get job statistics
   */
  static async getStatistics(): Promise<JobStatistics> {
    try {
      const response = await apiClient.get<JobStatistics>('/jobs/statistics');
      return response;
    } catch (error) {
      console.error('Failed to get job statistics:', error);
      throw error;
    }
  }

  /**
   * Archive/unarchive a job
   */
  static async toggleArchive(id: string, isArchived: boolean): Promise<Job> {
    try {
      const response = await apiClient.patch<Job>(`/jobs/${id}/archive`, {
        isArchived,
      });
      return response;
    } catch (error) {
      console.error('Failed to toggle job archive status:', error);
      throw error;
    }
  }

  /**
   * Bulk update job statuses
   */
  static async bulkUpdateStatus(jobIds: string[], status: Job['status']): Promise<Job[]> {
    try {
      const response = await apiClient.patch<Job[]>('/jobs/bulk-update', {
        jobIds,
        status,
      });
      return response;
    } catch (error) {
      console.error('Failed to bulk update jobs:', error);
      throw error;
    }
  }
}

// React Query keys
export const jobQueryKeys = {
  all: ['jobs'] as const,
  list: (params: JobSearchDto) => ['jobs', 'list', params] as const,
  job: (id: string) => ['jobs', id] as const,
  statistics: ['jobs', 'statistics'] as const,
};

// Custom hooks
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

export const useJobs = (searchParams: JobSearchDto = {}) => {
  return useQuery({
    queryKey: jobQueryKeys.list(searchParams),
    queryFn: () => JobService.getJobs(searchParams),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useJob = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: jobQueryKeys.job(id),
    queryFn: () => JobService.getJob(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useJobStatistics = () => {
  return useQuery({
    queryKey: jobQueryKeys.statistics,
    queryFn: JobService.getStatistics,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCreateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: JobService.createJob,
    onSuccess: (data) => {
      // Invalidate job lists and statistics
      queryClient.invalidateQueries({ queryKey: jobQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: jobQueryKeys.statistics });
      toast.success('Job created successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create job';
      toast.error(message);
    },
  });
};

export const useUpdateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateJobDto }) =>
      JobService.updateJob(id, data),
    onSuccess: (data) => {
      // Update the specific job cache
      queryClient.setQueryData(jobQueryKeys.job(data.id), data);
      // Invalidate job lists and statistics
      queryClient.invalidateQueries({ queryKey: jobQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: jobQueryKeys.statistics });
      toast.success('Job updated successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update job';
      toast.error(message);
    },
  });
};

export const useDeleteJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: JobService.deleteJob,
    onSuccess: () => {
      // Invalidate all job queries
      queryClient.invalidateQueries({ queryKey: jobQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: jobQueryKeys.statistics });
      toast.success('Job deleted successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to delete job';
      toast.error(message);
    },
  });
};

export const useAddNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: AddNoteDto }) =>
      JobService.addNote(id, data),
    onSuccess: (data) => {
      // Update the specific job cache
      queryClient.setQueryData(jobQueryKeys.job(data.id), data);
      toast.success('Note added successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to add note';
      toast.error(message);
    },
  });
};

export const useAddActivity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { 
      id: string; 
      data: {
        type: 'applied' | 'interview_scheduled' | 'interview_completed' | 'follow_up' | 'offer_received' | 'rejected' | 'note_added';
        description: string;
        date?: string;
      }
    }) => JobService.addActivity(id, data),
    onSuccess: (data) => {
      // Update the specific job cache
      queryClient.setQueryData(jobQueryKeys.job(data.id), data);
      // Invalidate statistics
      queryClient.invalidateQueries({ queryKey: jobQueryKeys.statistics });
      toast.success('Activity added successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to add activity';
      toast.error(message);
    },
  });
};

export const useToggleArchive = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isArchived }: { id: string; isArchived: boolean }) =>
      JobService.toggleArchive(id, isArchived),
    onSuccess: (data) => {
      // Update the specific job cache
      queryClient.setQueryData(jobQueryKeys.job(data.id), data);
      // Invalidate job lists
      queryClient.invalidateQueries({ queryKey: jobQueryKeys.all });
      const status = data.isArchived ? 'archived' : 'unarchived';
      toast.success(`Job ${status} successfully`);
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update job status';
      toast.error(message);
    },
  });
};
