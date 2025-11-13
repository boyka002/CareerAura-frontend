import { apiClient } from '@/lib/api';

export interface InterviewSchedule {
  _id: string;
  userId: string;
  companyName: string;
  position: string;
  companyWebsite?: string;
  jobDescription?: string;
  scheduledDate: string;
  duration: number;
  interviewType: InterviewType;
  status: InterviewStatus;
  interviewerName?: string;
  interviewerEmail?: string;
  interviewerPhone?: string;
  meetingLink?: string;
  location?: string;
  meetingPlatform?: string;
  preparationNotes: string[];
  researchLinks: string[];
  keyTopics: string[];
  additionalNotes?: string;
  reminders: Reminder[];
  emailReminder: boolean;
  pushReminder: boolean;
  completedAt?: string;
  feedback?: string;
  performanceRating?: number;
  outcome?: string;
  createdAt: string;
  updatedAt: string;
}

export enum InterviewType {
  PHONE_SCREEN = 'phone_screen',
  TECHNICAL = 'technical',
  BEHAVIORAL = 'behavioral',
  SYSTEM_DESIGN = 'system_design',
  CODING = 'coding',
  HR_ROUND = 'hr_round',
  FINAL_ROUND = 'final_round',
  OTHER = 'other',
}

export enum InterviewStatus {
  SCHEDULED = 'scheduled',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  RESCHEDULED = 'rescheduled',
  MISSED = 'missed',
}

export enum ReminderType {
  EMAIL = 'email',
  PUSH = 'push',
}

export interface Reminder {
  type: ReminderType;
  sentAt?: string;
  scheduledFor: string;
  sent: boolean;
}

export interface CreateInterviewScheduleDto {
  companyName: string;
  position: string;
  companyWebsite?: string;
  jobDescription?: string;
  scheduledDate: string;
  duration: number;
  interviewType: InterviewType;
  interviewerName?: string;
  interviewerEmail?: string;
  interviewerPhone?: string;
  meetingLink?: string;
  location?: string;
  meetingPlatform?: string;
  preparationNotes?: string[];
  researchLinks?: string[];
  keyTopics?: string[];
  additionalNotes?: string;
  emailReminder?: boolean;
  pushReminder?: boolean;
}

export interface UpdateInterviewScheduleDto extends Partial<CreateInterviewScheduleDto> {
  status?: InterviewStatus;
  feedback?: string;
  performanceRating?: number;
  outcome?: string;
}

export interface InterviewScheduleStatistics {
  total: number;
  upcoming: number;
  completed: number;
  cancelled: number;
  missed: number;
  thisMonth: number;
  averageRating: number;
}

// Create a new interview schedule
export const createInterviewSchedule = async (data: CreateInterviewScheduleDto): Promise<InterviewSchedule> => {
  try {
    console.log('Sending request to create interview:', data);
    const result = await apiClient.post<InterviewSchedule>('/interviews/schedule', data);
    console.log('Create interview result:', result);
    return result;
  } catch (error: any) {
    console.error('Error creating interview schedule:', error);
    console.error('Error details:', error.response?.data);
    throw error;
  }
};

// Get all scheduled interviews with filters
export const getAllInterviewSchedules = async (params?: {
  status?: InterviewStatus;
  interviewType?: InterviewType;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}): Promise<{ interviews: InterviewSchedule[]; pagination: any }> => {
  const response = await apiClient.get('/interviews/schedule', { params });
  return {
    interviews: response.data.data,
    pagination: response.data.meta,
  };
};

// Get upcoming interviews (next 30 days)
export const getUpcomingInterviews = async (limit?: number): Promise<InterviewSchedule[]> => {
  try {
    const axiosInstance = apiClient.getAxiosInstance();
    const response = await axiosInstance.get('/interviews/schedule/upcoming', { params: { limit } });
    console.log('Get upcoming interviews response:', response.data);
    return response.data?.data || [];
  } catch (error: any) {
    console.error('Error getting upcoming interviews:', error.response?.data);
    return [];
  }
};

// Get past interviews
export const getPastInterviews = async (limit?: number): Promise<InterviewSchedule[]> => {
  const response = await apiClient.get('/interviews/schedule/past', { params: { limit } });
  return response.data?.data || [];
};

// Get interview schedule statistics
export const getInterviewScheduleStatistics = async (): Promise<InterviewScheduleStatistics> => {
  const response = await apiClient.get('/interviews/schedule/statistics');
  return response.data?.data || { total: 0, upcoming: 0, completed: 0, cancelled: 0, missed: 0, thisMonth: 0, averageRating: 0 };
};

// Get interview by ID
export const getInterviewScheduleById = async (id: string): Promise<InterviewSchedule> => {
  const response = await apiClient.get(`/interviews/schedule/${id}`);
  return response.data.data;
};

// Update interview schedule
export const updateInterviewSchedule = async (
  id: string,
  data: UpdateInterviewScheduleDto
): Promise<InterviewSchedule> => {
  const response = await apiClient.put(`/interviews/schedule/${id}`, data);
  return response.data.data;
};

// Mark interview as completed
export const completeInterview = async (
  id: string,
  data: { feedback?: string; rating?: number; outcome?: string }
): Promise<InterviewSchedule> => {
  try {
    const result = await apiClient.patch<InterviewSchedule>(`/interviews/schedule/${id}/complete`, data);
    console.log('Complete interview result:', result);
    return result;
  } catch (error: any) {
    console.error('Error completing interview:', error.response?.data);
    throw error;
  }
};

// Cancel interview
export const cancelInterview = async (id: string): Promise<InterviewSchedule> => {
  try {
    const result = await apiClient.patch<InterviewSchedule>(`/interviews/schedule/${id}/cancel`, {});
    console.log('Cancel interview result:', result);
    return result;
  } catch (error: any) {
    console.error('Error cancelling interview:', error.response?.data);
    throw error;
  }
};

// Delete interview schedule
export const deleteInterviewSchedule = async (id: string): Promise<void> => {
  await apiClient.delete(`/interviews/schedule/${id}`);
};

// Helper function to format interview type
export const formatInterviewType = (type: InterviewType): string => {
  const typeMap: Record<InterviewType, string> = {
    [InterviewType.PHONE_SCREEN]: 'Phone Screen',
    [InterviewType.TECHNICAL]: 'Technical',
    [InterviewType.BEHAVIORAL]: 'Behavioral',
    [InterviewType.SYSTEM_DESIGN]: 'System Design',
    [InterviewType.CODING]: 'Coding',
    [InterviewType.HR_ROUND]: 'HR Round',
    [InterviewType.FINAL_ROUND]: 'Final Round',
    [InterviewType.OTHER]: 'Other',
  };
  return typeMap[type] || type;
};

// Helper function to format interview status
export const formatInterviewStatus = (status: InterviewStatus): string => {
  const statusMap: Record<InterviewStatus, string> = {
    [InterviewStatus.SCHEDULED]: 'Scheduled',
    [InterviewStatus.COMPLETED]: 'Completed',
    [InterviewStatus.CANCELLED]: 'Cancelled',
    [InterviewStatus.RESCHEDULED]: 'Rescheduled',
    [InterviewStatus.MISSED]: 'Missed',
  };
  return statusMap[status] || status;
};

// Helper function to get status color
export const getStatusColor = (status: InterviewStatus): string => {
  const colorMap: Record<InterviewStatus, string> = {
    [InterviewStatus.SCHEDULED]: 'blue',
    [InterviewStatus.COMPLETED]: 'green',
    [InterviewStatus.CANCELLED]: 'red',
    [InterviewStatus.RESCHEDULED]: 'yellow',
    [InterviewStatus.MISSED]: 'gray',
  };
  return colorMap[status] || 'gray';
};

