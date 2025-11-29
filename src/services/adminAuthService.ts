import { apiClient } from '@/lib/api';
import { clearAdminToken, getStoredAdminToken, storeAdminToken } from '@/lib/adminAuth';

export interface AdminLoginResponse {
  token: string;
  expiresIn: string;
}

export interface AdminProfile {
  username: string;
}

export const adminAuthService = {
  async login(username: string, password: string): Promise<AdminLoginResponse> {
    const response = await apiClient.post<AdminLoginResponse>('/admin/auth/login', {
      username,
      password,
    });
    if (response?.token) {
      storeAdminToken(response.token);
    }
    return response;
  },

  async fetchProfile(): Promise<AdminProfile> {
    const token = getStoredAdminToken();
    if (!token) {
      throw new Error('Not authenticated');
    }
    const response = await apiClient.get<AdminProfile>('/admin/profile', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  },

  logout(): void {
    clearAdminToken();
  },
};
