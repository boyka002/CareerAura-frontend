import { apiClient } from '@/lib/api';
import { getStoredAdminToken } from '@/lib/adminAuth';

export interface Feedback {
    _id: string;
    user: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
        displayName?: string;
        isBlocked?: boolean;
    };
    type: 'bug' | 'feedback' | 'feature_request';
    title: string;
    description: string;
    status: 'open' | 'in_progress' | 'resolved' | 'closed';
    adminResponse?: string;
    createdAt: string;
}

export interface CreateFeedbackDto {
    type: 'bug' | 'feedback' | 'feature_request';
    title: string;
    description: string;
}

const getAdminHeaders = () => {
    const token = getStoredAdminToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const feedbackService = {
    create: async (data: CreateFeedbackDto) => {
        return apiClient.post('/feedback', data);
    },

    getAll: async (page: number = 1, limit: number = 20) => {
        return apiClient.get<{ feedbacks: Feedback[]; total: number }>(`/feedback?page=${page}&limit=${limit}`, {
            headers: getAdminHeaders()
        });
    },

    updateStatus: async (id: string, status: string, adminResponse?: string) => {
        return apiClient.put(`/feedback/${id}/status`, { status, adminResponse }, {
            headers: getAdminHeaders()
        });
    },
};
