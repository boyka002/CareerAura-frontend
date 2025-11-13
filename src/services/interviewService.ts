import { apiClient } from '@/lib/api';
import { Interview, StartInterviewDto, SubmitAnswerDto, ApiResponse } from '@/types/api';
import { InterviewSession, InterviewQuestion } from '@/components/Interview/InterviewPractice';

/**
 * Transform backend Interview to frontend InterviewSession
 */
function transformToInterviewSession(
  interview: Interview,
  startData?: StartInterviewDto
): InterviewSession {
  // Map difficulty from backend format to frontend format
  const difficultyMap: Record<string, 'easy' | 'medium' | 'hard'> = {
    'beginner': 'easy',
    'intermediate': 'medium',
    'advanced': 'hard',
    'easy': 'easy',
    'medium': 'medium',
    'hard': 'hard'
  };

  // Determine session type based on question count and difficulty
  // Mock interviews typically have 10+ questions and advanced difficulty
  const isMockInterview = (startData?.questionCount || 0) >= 10 ||
                          startData?.difficulty === 'advanced';

  const sessionType: 'practice' | 'mock' | 'assessment' = isMockInterview ? 'mock' : 'practice';

  // Transform questions to match frontend format
  const questions: InterviewQuestion[] = (interview.questions || []).map((q: any) => ({
    id: q.id,
    question: q.question,
    category: q.category?.toLowerCase() || 'general',
    difficulty: difficultyMap[q.difficulty?.toLowerCase()] || 'medium',
    expectedDuration: 120, // Default 2 minutes
    tips: [
      'Take your time to think before answering',
      'Use the STAR method for behavioral questions',
      'Be specific and provide examples'
    ],
    sampleAnswer: q.expectedAnswer,
    keywords: []
  }));

  // Generate appropriate title based on session type
  const title = sessionType === 'mock'
    ? `${interview.jobRole} - Mock Interview`
    : `${interview.jobRole} - Quick Practice`;

  // Calculate duration based on session type and question count
  // Quick Practice: ~2 minutes per question (15 mins for 5-8 questions)
  // Mock Interview: ~2.5 minutes per question (45 mins for 15-20 questions)
  const minutesPerQuestion = sessionType === 'mock' ? 2.5 : 2;
  const totalMinutes = Math.ceil(questions.length * minutesPerQuestion);
  const durationInSeconds = totalMinutes * 60;

  return {
    id: interview.sessionId,
    title,
    type: sessionType,
    questions,
    duration: durationInSeconds, // Duration in seconds
    currentQuestionIndex: 0,
    responses: [],
    status: interview.status === 'active' ? 'not-started' : 'completed'
  };
}

export class InterviewService {
  /**
   * Start a new interview session
   */
  static async startInterview(startData: StartInterviewDto): Promise<InterviewSession> {
    try {
      const response = await apiClient.post<Interview>('/interviews/start', startData);
      return transformToInterviewSession(response, startData);
    } catch (error) {
      console.error('Failed to start interview:', error);
      throw error;
    }
  }

  /**
   * Submit an answer to an interview question
   */
  static async submitAnswer(answerData: SubmitAnswerDto): Promise<Interview> {
    try {
      const response = await apiClient.post<Interview>('/interviews/answer', answerData);
      return response;
    } catch (error) {
      console.error('Failed to submit answer:', error);
      throw error;
    }
  }

  /**
   * Get interview session by ID
   */
  static async getSession(sessionId: string): Promise<Interview> {
    try {
      const response = await apiClient.get<Interview>(`/interviews/session/${sessionId}`);
      return response;
    } catch (error) {
      console.error('Failed to get interview session:', error);
      throw error;
    }
  }

  /**
   * Get interview history
   */
  static async getHistory(page: number = 1, limit: number = 10): Promise<{
    interviews: Interview[];
    total: number;
    totalPages: number;
  }> {
    try {
      const response = await apiClient.getWithMeta<Interview[]>('/interviews/history', {
        params: { page, limit },
      });
      return {
        interviews: Array.isArray(response.data) ? response.data : [response.data as any],
        total: response.meta?.total ?? (Array.isArray(response.data) ? response.data.length : 1),
        totalPages: response.meta?.totalPages ?? 1,
      };
    } catch (error) {
      console.error('Failed to get interview history:', error);
      throw error;
    }
  }

  /**
   * End an interview session
   */
  static async endSession(sessionId: string): Promise<Interview> {
    try {
      const response = await apiClient.post<Interview>(`/interviews/session/${sessionId}/end`);
      return response;
    } catch (error) {
      console.error('Failed to end interview session:', error);
      throw error;
    }
  }

  /**
   * Get interview analytics/statistics
   */
  static async getAnalytics(): Promise<{
    totalInterviews: number;
    completedInterviews: number;
    averageScore: number;
    totalQuestions: number;
    totalAnswers: number;
    recentPerformance: Array<{
      date: string;
      score: number;
      difficulty: string;
    }>;
  }> {
    try {
      const response = await apiClient.get('/interviews/analytics');
      return response;
    } catch (error) {
      console.error('Failed to get interview analytics:', error);
      throw error;
    }
  }

  /**
   * Get available question categories
   */
  static async getQuestionCategories(): Promise<Array<{
    id: string;
    name: string;
    description: string;
    questionCount: number;
  }>> {
    try {
      const response = await apiClient.get('/interviews/categories');
      return response;
    } catch (error) {
      console.error('Failed to get question categories:', error);
      // Return mock data as fallback
      return [
        {
          id: 'technical',
          name: 'Technical Questions',
          description: 'Coding, algorithms, system design, and technical problem-solving',
          questionCount: 150
        },
        {
          id: 'behavioral',
          name: 'Behavioral Questions',
          description: 'Teamwork, leadership, conflict resolution, and soft skills',
          questionCount: 100
        },
        {
          id: 'situational',
          name: 'Situational Questions',
          description: 'Hypothetical scenarios and problem-solving approaches',
          questionCount: 75
        },
        {
          id: 'general',
          name: 'General Questions',
          description: 'Tell me about yourself, strengths, weaknesses, career goals',
          questionCount: 50
        }
      ];
    }
  }
}

// React Query keys
export const interviewQueryKeys = {
  all: ['interviews'] as const,
  history: (page: number, limit: number) => ['interviews', 'history', page, limit] as const,
  session: (sessionId: string) => ['interviews', 'session', sessionId] as const,
  analytics: ['interviews', 'analytics'] as const,
  categories: ['interviews', 'categories'] as const,
};

// Custom hooks
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

export const useInterviewHistory = (page: number = 1, limit: number = 10) => {
  return useQuery({
    queryKey: interviewQueryKeys.history(page, limit),
    queryFn: () => InterviewService.getHistory(page, limit),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useInterviewSession = (sessionId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: interviewQueryKeys.session(sessionId),
    queryFn: () => InterviewService.getSession(sessionId),
    enabled: enabled && !!sessionId,
    refetchInterval: (data) => {
      // Poll every 5 seconds if interview is active
      return data?.status === 'active' ? 5000 : false;
    },
  });
};

export const useInterviewAnalytics = () => {
  return useQuery({
    queryKey: interviewQueryKeys.analytics,
    queryFn: InterviewService.getAnalytics,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useQuestionCategories = () => {
  return useQuery({
    queryKey: interviewQueryKeys.categories,
    queryFn: InterviewService.getQuestionCategories,
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
};

export const useStartInterview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: InterviewService.startInterview,
    onSuccess: (data) => {
      // Cache the new session (data is now InterviewSession with id field)
      queryClient.setQueryData(interviewQueryKeys.session(data.id), data);
      // Invalidate history to show new session
      queryClient.invalidateQueries({ queryKey: interviewQueryKeys.all });
      toast.success('Interview session started');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to start interview';

      // Provide helpful message if user not found
      if (message.includes('User not found')) {
        toast.error('Please refresh the page and try again. If the issue persists, try logging out and back in.');
      } else {
        toast.error(message);
      }
    },
  });
};

export const useSubmitAnswer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: InterviewService.submitAnswer,
    onSuccess: (data) => {
      // Update the session cache
      queryClient.setQueryData(interviewQueryKeys.session(data.sessionId), data);
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to submit answer';
      toast.error(message);
    },
  });
};

export const useEndInterview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: InterviewService.endSession,
    onSuccess: (data) => {
      // Update the session cache
      queryClient.setQueryData(interviewQueryKeys.session(data.sessionId), data);
      // Invalidate analytics and history
      queryClient.invalidateQueries({ queryKey: interviewQueryKeys.analytics });
      queryClient.invalidateQueries({ queryKey: interviewQueryKeys.all });
      toast.success('Interview session completed');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to end interview';
      toast.error(message);
    },
  });
};
