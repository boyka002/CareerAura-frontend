import { apiClient } from '@/lib/api';
import { Resume, AnalyzeResumeDto } from '@/types/api';

export class ResumeService {
  /**
   * Upload a resume file
   */
  static async uploadResume(file: File): Promise<Resume> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<Resume>('/resumes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error) {
      console.error('Failed to upload resume:', error);
      throw error;
    }
  }

  /**
   * Create a new resume entry
   */
  static async createResume(content?: any, fileName?: string): Promise<Resume> {
    try {
      const response = await apiClient.post<Resume>('/resumes/create', {
        content,
        fileName: fileName || 'New Resume',
      });
      return response;
    } catch (error) {
      console.error('Failed to create resume:', error);
      throw error;
    }
  }

  /**
   * Parse a resume file and extract structured data
   */
  static async parseResume(file: File): Promise<any> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<any>('/resumes/parse', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error) {
      console.error('Failed to parse resume:', error);
      throw error;
    }
  }

  /**
   * Analyze a resume
   */
  static async analyzeResume(analyzeData: AnalyzeResumeDto): Promise<Resume> {
    try {
      const response = await apiClient.post<Resume>('/resumes/analyze', analyzeData);
      return response;
    } catch (error) {
      console.error('Failed to analyze resume:', error);
      throw error;
    }
  }

  /**
   * Save structured resume content
   */
  static async updateResumeContent(id: string, content: any): Promise<Resume> {
    try {
      return await apiClient.put<Resume>(`/resumes/${id}/content`, { content });
    } catch (error) {
      console.error('Failed to update resume content:', error);
      throw error;
    }
  }

  /**
   * Get available resume templates
   */
  static async getTemplates(): Promise<any[]> {
    try {
      return await apiClient.get<any[]>('/resumes/templates');
    } catch (error) {
      console.error('Failed to fetch resume templates:', error);
      throw error;
    }
  }

  /**
   * Persist selected template
   */
  static async updateResumeTemplate(id: string, template: { id: string; options?: Record<string, any> }): Promise<Resume> {
    try {
      return await apiClient.put<Resume>(`/resumes/${id}/template`, template);
    } catch (error) {
      console.error('Failed to update resume template:', error);
      throw error;
    }
  }

  /**
   * Trigger export (optional, download will auto-generate if needed)
   */
  static async exportResume(id: string): Promise<Resume> {
    try {
      return await apiClient.post<Resume>(`/resumes/${id}/export`, {});
    } catch (error) {
      console.error('Failed to export resume:', error);
      throw error;
    }
  }

  /**
   * Get resume analysis history
   */
  static async getHistory(page: number = 1, limit: number = 10): Promise<{
    resumes: Resume[];
    total: number;
    totalPages: number;
  }> {
    try {
      const response = await apiClient.getWithMeta<Resume[]>('/resumes/history', {
        params: { page, limit },
      });
      return {
        resumes: Array.isArray(response.data) ? response.data : [response.data as any],
        total: response.meta?.total ?? (Array.isArray(response.data) ? response.data.length : 1),
        totalPages: response.meta?.totalPages ?? 1,
      };
    } catch (error) {
      console.error('Failed to get resume history:', error);
      throw error;
    }
  }

  /**
   * Get a specific resume by ID
   */
  static async getResume(id: string): Promise<Resume> {
    try {
      const response = await apiClient.get<Resume>(`/resumes/${id}`);
      return response;
    } catch (error) {
      console.error('Failed to get resume:', error);
      throw error;
    }
  }

  /**
   * Delete a resume
   */
  static async deleteResume(id: string): Promise<void> {
    try {
      await apiClient.delete(`/resumes/${id}`);
    } catch (error) {
      console.error('Failed to delete resume:', error);
      throw error;
    }
  }

  /**
   * Download resume file
   */
  static async downloadResume(id: string): Promise<Blob> {
    try {
      // Use raw axios instance to fetch binary without ApiResponse envelope
      const axios = apiClient.getAxiosInstance();
      const response = await axios.get(`/resumes/${id}/download`, {
        responseType: 'blob',
      });
      return response.data as Blob;
    } catch (error) {
      console.error('Failed to download resume:', error);
      throw error;
    }
  }

  /**
   * Enhance resume with AI
   */
  static async enhanceResumeWithAI(id: string): Promise<Resume> {
    try {
      const response = await apiClient.post<Resume>(`/resumes/${id}/enhance-ai`, {});
      return response;
    } catch (error) {
      console.error('Failed to enhance resume with AI:', error);
      throw error;
    }
  }

  /**
   * Get AI resume usage statistics
   */
  static async getAiResumeStats(): Promise<{ used: number; limit: number; remaining: number }> {
    try {
      const response = await apiClient.get<{ used: number; limit: number; remaining: number }>('/resumes/ai-stats');
      return response;
    } catch (error) {
      console.error('Failed to get AI resume stats:', error);
      throw error;
    }
  }
}

// React Query keys
export const resumeQueryKeys = {
  all: ['resumes'] as const,
  history: (page: number, limit: number) => ['resumes', 'history', page, limit] as const,
  resume: (id: string) => ['resumes', id] as const,
};

// Custom hooks
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

export const useResumeHistory = (page: number = 1, limit: number = 10) => {
  return useQuery({
    queryKey: resumeQueryKeys.history(page, limit),
    queryFn: () => ResumeService.getHistory(page, limit),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useResume = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: resumeQueryKeys.resume(id),
    queryFn: () => ResumeService.getResume(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useUploadResume = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ResumeService.uploadResume,
    onSuccess: () => {
      // Invalidate history to show new upload
      queryClient.invalidateQueries({ queryKey: resumeQueryKeys.all });
      toast.success('Resume uploaded successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to upload resume';
      toast.error(message);
    },
  });
};

export const useAnalyzeResume = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ResumeService.analyzeResume,
    onSuccess: (data) => {
      // Update the specific resume cache
      queryClient.setQueryData(resumeQueryKeys.resume(data.id), data);
      // Invalidate history to show updated status
      queryClient.invalidateQueries({ queryKey: resumeQueryKeys.all });
      toast.success('Resume analysis completed');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to analyze resume';
      toast.error(message);
    },
  });
};

export const useUpdateResumeContent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, content }: { id: string; content: any }) => ResumeService.updateResumeContent(id, content),
    onSuccess: (data) => {
      queryClient.setQueryData(resumeQueryKeys.resume(data.id), data);
      queryClient.invalidateQueries({ queryKey: resumeQueryKeys.all });
      toast.success('Resume content saved');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to save resume content';
      toast.error(message);
    },
  });
};

export const useTemplates = () => {
  return useQuery({
    queryKey: ['resumes', 'templates'],
    queryFn: () => ResumeService.getTemplates(),
    staleTime: 10 * 60 * 1000,
  });
};

export const useUpdateResumeTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, template }: { id: string; template: { id: string; options?: Record<string, any> } }) =>
      ResumeService.updateResumeTemplate(id, template),
    onSuccess: (data) => {
      queryClient.setQueryData(resumeQueryKeys.resume(data.id), data);
      queryClient.invalidateQueries({ queryKey: resumeQueryKeys.all });
      toast.success('Template saved');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to save template';
      toast.error(message);
    },
  });
};

export const useExportResume = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => ResumeService.exportResume(id),
    onSuccess: (data) => {
      queryClient.setQueryData(resumeQueryKeys.resume(data.id), data);
      queryClient.invalidateQueries({ queryKey: resumeQueryKeys.all });
      // Don't show toast here - let the caller handle it
    },
    onError: (error: any) => {
      // Don't show toast here - let the caller handle it
      throw error;
    },
  });
};

export const useDeleteResume = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ResumeService.deleteResume,
    onSuccess: () => {
      // Invalidate all resume queries
      queryClient.invalidateQueries({ queryKey: resumeQueryKeys.all });
      toast.success('Resume deleted successfully');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to delete resume';
      toast.error(message);
    },
  });
};

export const useDownloadResume = () => {
  return useMutation({
    mutationFn: ResumeService.downloadResume,
    onSuccess: (blob, resumeId) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `resume-${resumeId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      // Don't show toast here - let the caller handle it
    },
    onError: (error: any) => {
      // Don't show toast here - let the caller handle it
      throw error;
    },
  });
};

export const useEnhanceResumeWithAI = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ResumeService.enhanceResumeWithAI,
    onSuccess: () => {
      // Invalidate resume history to show new AI-enhanced version
      queryClient.invalidateQueries({ queryKey: resumeQueryKeys.all });
    },
  });
};

export const useAiResumeStats = () => {
  return useQuery({
    queryKey: ['ai-resume-stats'],
    queryFn: ResumeService.getAiResumeStats,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};
