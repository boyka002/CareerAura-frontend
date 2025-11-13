import { apiClient } from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import {
  UserQuestionBank,
  CreateQuestionBankDto,
  UpdateQuestionBankDto,
  UpdateQuestionDto,
  AllNotesItem,
  QuestionType,
} from '@/types/question-bank';

export class QuestionBankService {
  /**
   * Create a new question bank
   */
  static async create(data: CreateQuestionBankDto): Promise<UserQuestionBank> {
    try {
      const response = await apiClient.post<UserQuestionBank>(
        '/interviews/question-banks',
        data,
      );
      return response;
    } catch (error) {
      console.error('Failed to create question bank:', error);
      throw error;
    }
  }

  /**
   * Get all question banks
   */
  static async getAll(params?: {
    questionType?: QuestionType;
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<{
    banks: UserQuestionBank[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    try {
      const response = await apiClient.get<UserQuestionBank[]>(
        '/interviews/question-banks',
        { params },
      );
      
      const meta = (response as any).meta || {};
      return {
        banks: Array.isArray(response) ? response : [response],
        total: meta.total || 0,
        page: meta.page || 1,
        totalPages: meta.totalPages || 1,
      };
    } catch (error) {
      console.error('Failed to get question banks:', error);
      throw error;
    }
  }

  /**
   * Get a single question bank with all questions
   */
  static async getOne(id: string): Promise<UserQuestionBank> {
    try {
      const response = await apiClient.get<UserQuestionBank>(
        `/interviews/question-banks/${id}`,
      );
      return response;
    } catch (error) {
      console.error('Failed to get question bank:', error);
      throw error;
    }
  }

  /**
   * Update question bank metadata
   */
  static async update(
    id: string,
    data: UpdateQuestionBankDto,
  ): Promise<UserQuestionBank> {
    try {
      const response = await apiClient.put<UserQuestionBank>(
        `/interviews/question-banks/${id}`,
        data,
      );
      return response;
    } catch (error) {
      console.error('Failed to update question bank:', error);
      throw error;
    }
  }

  /**
   * Delete question bank
   */
  static async delete(id: string): Promise<void> {
    try {
      await apiClient.delete(`/interviews/question-banks/${id}`);
    } catch (error) {
      console.error('Failed to delete question bank:', error);
      throw error;
    }
  }

  /**
   * Update a specific question
   */
  static async updateQuestion(
    bankId: string,
    data: UpdateQuestionDto,
  ): Promise<UserQuestionBank> {
    try {
      const response = await apiClient.put<UserQuestionBank>(
        `/interviews/question-banks/${bankId}/questions`,
        data,
      );
      return response;
    } catch (error) {
      console.error('Failed to update question:', error);
      throw error;
    }
  }

  /**
   * Get all notes from all question banks
   */
  static async getAllNotes(): Promise<AllNotesItem[]> {
    try {
      const response = await apiClient.get<AllNotesItem[]>(
        '/interviews/question-banks/notes/all',
      );
      return Array.isArray(response) ? response : [];
    } catch (error) {
      console.error('Failed to get all notes:', error);
      throw error;
    }
  }
}

// React Query keys
export const questionBankQueryKeys = {
  all: ['question-banks'] as const,
  lists: () => [...questionBankQueryKeys.all, 'list'] as const,
  list: (filters: any) => [...questionBankQueryKeys.lists(), filters] as const,
  details: () => [...questionBankQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...questionBankQueryKeys.details(), id] as const,
  notes: ['question-banks', 'notes'] as const,
};

// Custom hooks
export const useQuestionBanks = (params?: {
  questionType?: QuestionType;
  page?: number;
  limit?: number;
  search?: string;
}) => {
  return useQuery({
    queryKey: questionBankQueryKeys.list(params || {}),
    queryFn: () => QuestionBankService.getAll(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useQuestionBank = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: questionBankQueryKeys.detail(id),
    queryFn: () => QuestionBankService.getOne(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useAllNotes = () => {
  return useQuery({
    queryKey: questionBankQueryKeys.notes,
    queryFn: QuestionBankService.getAllNotes,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useCreateQuestionBank = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: QuestionBankService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: questionBankQueryKeys.lists() });
      toast.success('Question bank created successfully!');
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || 'Failed to create question bank';
      toast.error(message);
    },
  });
};

export const useUpdateQuestionBank = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateQuestionBankDto }) =>
      QuestionBankService.update(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: questionBankQueryKeys.lists() });
      queryClient.setQueryData(questionBankQueryKeys.detail(data._id), data);
      toast.success('Question bank updated successfully!');
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || 'Failed to update question bank';
      toast.error(message);
    },
  });
};

export const useDeleteQuestionBank = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: QuestionBankService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: questionBankQueryKeys.lists() });
      toast.success('Question bank deleted successfully!');
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || 'Failed to delete question bank';
      toast.error(message);
    },
  });
};

export const useUpdateQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bankId, data }: { bankId: string; data: UpdateQuestionDto }) =>
      QuestionBankService.updateQuestion(bankId, data),
    onSuccess: (data) => {
      queryClient.setQueryData(questionBankQueryKeys.detail(data._id), data);
      queryClient.invalidateQueries({ queryKey: questionBankQueryKeys.lists() });
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || 'Failed to update question';
      toast.error(message);
    },
  });
};

