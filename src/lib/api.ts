import axios, { 
  AxiosInstance, 
  AxiosRequestConfig, 
  AxiosResponse, 
  AxiosError,
  InternalAxiosRequestConfig 
} from 'axios';
import { getCurrentUserToken, refreshUserToken } from './firebase';
import toast from 'react-hot-toast';

// API Response types
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}

// API Client class
class ApiClient {
  private axios: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value: string) => void;
    reject: (error: any) => void;
  }> = [];

  constructor() {
    // Validate base URL
    const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!baseURL) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('NEXT_PUBLIC_API_BASE_URL not set. Using demo URL for development.');
      } else {
        throw new Error('NEXT_PUBLIC_API_BASE_URL environment variable is required');
      }
    }

    this.axios = axios.create({
      baseURL: baseURL || 'http://localhost:3001/api', // Fallback for development
      timeout: 60000, // Increased to 60 seconds for AI operations
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor - Add auth token
    this.axios.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        try {
          config.headers = config.headers || {};
          const hasCustomAuth =
            typeof config.headers.Authorization !== 'undefined' ||
            typeof (config.headers as any).authorization !== 'undefined';

          if (!hasCustomAuth) {
            const token = await getCurrentUserToken();
            if (token) {
              config.headers.Authorization = `Bearer ${token}`;
            }
          }
        } catch (error) {
          console.warn('Failed to get auth token:', error);
        }
        return config;
      },
      (error: AxiosError) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - Handle errors and token refresh
    this.axios.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // Handle 401 errors with token refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // If already refreshing, queue the request
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            }).then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return this.axios(originalRequest);
            }).catch((err) => {
              return Promise.reject(err);
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const newToken = await refreshUserToken();
            if (newToken) {
              // Process queued requests
              this.failedQueue.forEach(({ resolve }) => resolve(newToken));
              this.failedQueue = [];
              
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return this.axios(originalRequest);
            }
          } catch (refreshError) {
            // Process queued requests with error
            this.failedQueue.forEach(({ reject }) => reject(refreshError));
            this.failedQueue = [];
            
            // Redirect to login or handle auth failure
            if (typeof window !== 'undefined') {
              window.location.href = '/login';
            }
          } finally {
            this.isRefreshing = false;
          }
        }

        // Handle other errors
        this.handleApiError(error);
        return Promise.reject(error);
      }
    );
  }

  private handleApiError(error: AxiosError): void {
    const response = error.response;
    const message = this.getErrorMessage(error);

    // Don't show toast for certain status codes
    const silentErrors = [401, 404];
    if (response && silentErrors.includes(response.status)) {
      return;
    }

    // Show error toast
    if (typeof window !== 'undefined') {
      toast.error(message);
    }

    // Log error for debugging
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: response?.status,
      message,
      data: response?.data,
    });
  }

  private getErrorMessage(error: AxiosError): string {
    if (error.response?.data) {
      const data = error.response.data as any;
      return data.message || data.error || 'An error occurred';
    }
    
    if (error.code === 'NETWORK_ERROR') {
      return 'Network error. Please check your connection.';
    }
    
    if (error.code === 'ECONNABORTED') {
      return 'Request timeout. Please try again.';
    }
    
    return error.message || 'An unexpected error occurred';
  }

  // HTTP Methods
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axios.get<ApiResponse<T>>(url, config);
    return response.data.data;
  }

  // Same as get() but returns the full API envelope including meta
  async getWithMeta<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<{ data: T; meta?: any; message?: string; success: boolean }> {
    const response = await this.axios.get<ApiResponse<T> & { meta?: any }>(url, config);
    const body = response.data as any;
    return { data: body.data, meta: body.meta, message: body.message, success: body.success };
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axios.post<ApiResponse<T>>(url, data, config);
    return response.data.data;
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axios.put<ApiResponse<T>>(url, data, config);
    return response.data.data;
  }

  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axios.patch<ApiResponse<T>>(url, data, config);
    return response.data.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axios.delete<ApiResponse<T>>(url, config);
    return response.data.data;
  }

  // File upload method
  async uploadFile<T = any>(
    url: string,
    file: File,
    metadata?: Record<string, any>,
    onUploadProgress?: (progressEvent: any) => void
  ): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);

    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }

    const response = await this.axios.post<ApiResponse<T>>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000, // 60 seconds for file uploads
      onUploadProgress,
    });

    return response.data.data;
  }

  // Get raw axios instance for advanced usage
  getAxiosInstance(): AxiosInstance {
    return this.axios;
  }
}

// Create and export singleton instance
export const apiClient = new ApiClient();

// Export default instance
export default apiClient;
