import React, { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import {
  ResumeScannerModal,
  ResumeScannerLoading,
  ResumeScannerResults,
  ScanResult,
} from '@/components/ResumeScanner';
import { ResumeScannerService } from '@/services/resumeScannerService';
import { useResumeHistory } from '@/services/resumeService';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-hot-toast';
import { DocumentMagnifyingGlassIcon, PlusIcon, ClockIcon, ChartBarIcon } from '@heroicons/react/24/outline';

type PageState = 'initial' | 'scanning' | 'results';

const ResumeScannerPage: React.FC = () => {
  const { user } = useAuth();
  const [pageState, setPageState] = useState<PageState>('initial');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const [currentJobDescription, setCurrentJobDescription] = useState<string>('');
  const [currentResumeText, setCurrentResumeText] = useState<string>('');

  const availableScans = user?.resumeCredits || 0;

  // Fetch last 3 resume scans
  const { data: historyData, refetch: refetchHistory } = useResumeHistory(1, 3);

  const scanMutation = useMutation({
    mutationFn: (data: { resumeText: string; jobDescription: string; file?: File }) =>
      ResumeScannerService.scanResume(data.resumeText, data.jobDescription, data.file),
    onSuccess: (result, variables) => {
      // Add job description and resume text to result
      const enrichedResult = {
        ...result,
        jobDescription: variables.jobDescription,
        resumeText: variables.resumeText,
      };
      setScanResult(enrichedResult);
      setScanHistory(prev => [enrichedResult, ...prev]);
      setPageState('results');
      // Refetch history to update the list
      refetchHistory();
    },
    onError: (error: any) => {
      console.error('Scan error:', error);

      let errorMessage = 'Failed to scan resume';

      if (error?.code === 'ECONNABORTED') {
        errorMessage = 'The scan is taking longer than expected. Please try again with a shorter resume or job description.';
      } else if (error?.message) {
        errorMessage = error.message;
      }

      toast.error(errorMessage, { duration: 5000 });
      setPageState('initial');
    },
  });

  const handleScan = (resumeText: string, jobDescription: string, file?: File) => {
    setCurrentJobDescription(jobDescription);
    setCurrentResumeText(resumeText);
    setPageState('scanning');
    scanMutation.mutate({ resumeText, jobDescription, file });
  };

  const handleNewScan = () => {
    setIsModalOpen(true);
  };

  const handleUploadRescan = () => {
    setPageState('initial');
    setIsModalOpen(true);
  };

  const handleOptimize = () => {
    toast.success('One-Click Optimize feature coming soon!');
  };

  const handleBackToScanner = () => {
    setPageState('initial');
    setScanResult(null);
  };

  const handleLoadingComplete = () => {
    // Loading animation complete, results should be ready
    if (scanResult) {
      setPageState('results');
    }
  };

  if (pageState === 'scanning') {
    return <ResumeScannerLoading onComplete={handleLoadingComplete} />;
  }

  if (pageState === 'results' && scanResult) {
    return (
      <ResumeScannerResults
        result={scanResult}
        onUploadRescan={handleUploadRescan}
        onOptimize={handleOptimize}
        onBack={handleBackToScanner}
      />
    );
  }

  // Initial state - empty state or scan history
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Resume Scanner</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Scan your resume against job descriptions to see how well you match and get actionable feedback
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Available Scans</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{availableScans}</p>
                </div>
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-500/10 rounded-lg flex items-center justify-center">
                  <DocumentMagnifyingGlassIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
              </div>
              {user?.plan === 'free' && (
                <button className="mt-4 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium">
                  Upgrade for more scans →
                </button>
              )}
            </div>

            <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Scans</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{scanHistory.length}</p>
                </div>
                <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-500/10 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">📊</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Average Match</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">
                    {scanHistory.length > 0
                      ? Math.round(
                          scanHistory.reduce((sum, scan) => sum + scan.matchRate, 0) /
                            scanHistory.length
                        )
                      : 0}
                    %
                  </p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-500/10 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">🎯</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Scans Section */}
          {historyData && historyData.resumes && historyData.resumes.filter((r: any) => r.analysisResult?.score).length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <ClockIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Scans</h2>
                </div>
                <button
                  onClick={handleNewScan}
                  disabled={availableScans <= 0}
                  className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed transition-colors"
                >
                  <PlusIcon className="w-5 h-5 mr-2" />
                  New Scan
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {historyData.resumes.slice(0, 3).map((resume: any) => {
                  const analysis = resume.analysisResult;

                  // Skip resumes without analysis results (these are builder resumes, not scanned resumes)
                  if (!analysis || !analysis.score) {
                    return null;
                  }

                  const matchRate = analysis.score || 0;

                  return (
                    <div
                      key={resume.id}
                      className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 p-6 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => {
                        // Convert resume analysis to scan result format
                        const scanResultFromHistory: ScanResult = {
                          matchRate: matchRate,
                          jobTitle: resume.fileName || 'Resume Scan',
                          company: '',
                          jobDescription: '',
                          resumeText: '',
                          searchability: {
                            score: analysis.atsCompatibility || 0,
                            issues: [
                              ...(analysis.keywordAnalysis?.found || []).map((keyword: string) => ({
                                type: 'success' as const,
                                message: `Found keyword: ${keyword}`,
                                tip: 'This keyword matches the job requirements'
                              })),
                              ...(analysis.keywordAnalysis?.missing || []).map((keyword: string) => ({
                                type: 'warning' as const,
                                message: `Missing keyword: ${keyword}`,
                                tip: 'Consider adding this keyword to improve ATS compatibility'
                              }))
                            ]
                          },
                          hardSkills: {
                            score: analysis.categoryScores?.skills || 0,
                            issues: (analysis.keywordAnalysis?.missing || []).length,
                            comparison: (analysis.keywords || []).map((skill: string) => ({
                              skill,
                              inResume: true,
                              inJob: 1
                            }))
                          },
                          softSkills: {
                            score: analysis.categoryScores?.experience || 0,
                            issues: (analysis.weaknesses || []).length,
                            comparison: []
                          },
                          recruiterTips: {
                            score: analysis.categoryScores?.content || matchRate,
                            issues: (analysis.weaknesses || []).length + (analysis.suggestions || []).length,
                            tips: [
                              ...(analysis.strengths || []).map((strength: string) => ({
                                type: 'success' as const,
                                title: 'Strength',
                                message: strength,
                                action: 'Keep this in your resume'
                              })),
                              ...(analysis.weaknesses || []).map((weakness: string) => ({
                                type: 'warning' as const,
                                title: 'Area for Improvement',
                                message: weakness,
                                action: 'Consider improving this section'
                              })),
                              ...(analysis.suggestions || []).map((suggestion: string) => ({
                                type: 'error' as const,
                                title: 'Suggestion',
                                message: suggestion,
                                action: 'Implement this improvement'
                              }))
                            ]
                          },
                          formatting: {
                            score: analysis.categoryScores?.formatting || 0,
                            issues: 0,
                            checks: [
                              {
                                type: analysis.atsCompatibility >= 80 ? 'success' as const : analysis.atsCompatibility >= 60 ? 'warning' as const : 'error' as const,
                                title: 'ATS Compatibility',
                                message: `Your resume has an ATS compatibility score of ${analysis.atsCompatibility || 0}%`
                              }
                            ]
                          }
                        };
                        setScanResult(scanResultFromHistory);
                        setPageState('results');
                      }}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white mb-1 truncate">
                            {resume.fileName || 'Resume Scan'}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(resume.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                        <div className="flex-shrink-0 ml-4">
                          <div
                            className={`text-2xl font-bold ${
                              matchRate >= 80
                                ? 'text-green-600 dark:text-green-400'
                                : matchRate >= 60
                                ? 'text-yellow-600 dark:text-yellow-400'
                                : 'text-red-600 dark:text-red-400'
                            }`}
                          >
                            {matchRate}%
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">ATS Score</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {analysis?.atsCompatibility || 0}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Skills</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {analysis?.categoryScores?.skills || 0}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Experience</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {analysis?.categoryScores?.experience || 0}%
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium">
                          View Full Report →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Main Content */}
          {(!historyData || !historyData.resumes || historyData.resumes.filter((r: any) => r.analysisResult?.score).length === 0) && scanHistory.length === 0 ? (
            // Empty State
            <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 p-12 text-center">
              <div className="max-w-md mx-auto">
                <div className="w-20 h-20 bg-primary-100 dark:bg-primary-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <DocumentMagnifyingGlassIcon className="w-10 h-10 text-primary-600 dark:text-primary-400" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  Start Your First Resume Scan
                </h2>
                <p className="text-gray-600 dark:text-gray-300 mb-8">
                  Upload your resume and paste a job description to see how well you match. Get detailed feedback on skills, formatting, and ATS compatibility.
                </p>
                <button
                  onClick={handleNewScan}
                  disabled={availableScans <= 0}
                  className="inline-flex items-center px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed transition-colors"
                >
                  <PlusIcon className="w-5 h-5 mr-2" />
                  New Scan
                </button>
                {availableScans <= 0 && (
                  <p className="mt-4 text-sm text-red-600 dark:text-red-400">
                    You have no scans remaining. Please upgrade your plan.
                  </p>
                )}
              </div>
            </div>
          ) : historyData && historyData.resumes && historyData.resumes.filter((r: any) => r.analysisResult?.score).length > 0 ? null : (
            // Scan History
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Recent Scans</h2>
                <button
                  onClick={handleNewScan}
                  disabled={availableScans <= 0}
                  className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  <PlusIcon className="w-5 h-5 mr-2" />
                  New Scan
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {scanHistory.map((scan, index) => (
                  <div
                    key={index}
                    className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => {
                      setScanResult(scan);
                      setPageState('results');
                    }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{scan.jobTitle}</h3>
                        {scan.company && (
                          <p className="text-sm text-gray-600">{scan.company}</p>
                        )}
                      </div>
                      <div className="flex-shrink-0 ml-4">
                        <div
                          className={`text-2xl font-bold ${
                            scan.matchRate >= 80
                              ? 'text-cyan-600'
                              : scan.matchRate >= 60
                              ? 'text-orange-600'
                              : 'text-red-600'
                          }`}
                        >
                          {scan.matchRate}%
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Hard Skills</span>
                        <span className="font-medium text-gray-900">
                          {scan.hardSkills.score}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Soft Skills</span>
                        <span className="font-medium text-gray-900">
                          {scan.softSkills.score}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">ATS Score</span>
                        <span className="font-medium text-gray-900">
                          {scan.searchability.score}%
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                        View Details →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <ResumeScannerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onScan={handleScan}
        availableScans={availableScans}
      />
    </ProtectedRoute>
  );
};

export default ResumeScannerPage;

