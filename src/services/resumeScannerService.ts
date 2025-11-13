import apiClient from '@/lib/api';
import { ScanResult } from '@/components/ResumeScanner';

export class ResumeScannerService {
  /**
   * Scan a resume against a job description
   */
  static async scanResume(
    resumeText: string,
    jobDescription: string,
    file?: File
  ): Promise<ScanResult> {
    try {
      const formData = new FormData();
      formData.append('jobDescription', jobDescription);

      if (file) {
        formData.append('file', file);
      } else {
        formData.append('resumeText', resumeText);
      }

      const response = await apiClient.post<ScanResult>('/resumes/scan', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000, // 2 minutes for AI processing
      });

      return response;
    } catch (error) {
      console.error('Failed to scan resume:', error);
      throw error;
    }
  }

  /**
   * Get scan history for the current user
   */
  static async getScanHistory(): Promise<ScanResult[]> {
    try {
      const response = await apiClient.get<ScanResult[]>('/resumes/scans');
      return response;
    } catch (error) {
      console.error('Failed to get scan history:', error);
      throw error;
    }
  }

  /**
   * Get a specific scan result by ID
   */
  static async getScanById(id: string): Promise<ScanResult> {
    try {
      const response = await apiClient.get<ScanResult>(`/resumes/scans/${id}`);
      return response;
    } catch (error) {
      console.error('Failed to get scan:', error);
      throw error;
    }
  }

  /**
   * Delete a scan result
   */
  static async deleteScan(id: string): Promise<void> {
    try {
      await apiClient.delete(`/resumes/scans/${id}`);
    } catch (error) {
      console.error('Failed to delete scan:', error);
      throw error;
    }
  }
}

