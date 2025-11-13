import React from 'react';
import {
  ChartBarIcon,
  LightBulbIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  StarIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

export interface ResumeScore {
  overall: number;
  categories: {
    content: number;
    formatting: number;
    keywords: number;
    experience: number;
    education: number;
    skills: number;
  };
}

export interface ResumeAnalysisData {
  score: ResumeScore;
  strengths: string[];
  improvements: string[];
  keywords: {
    found: string[];
    missing: string[];
    suggestions: string[];
  };
  sections: {
    name: string;
    status: 'complete' | 'incomplete' | 'missing';
    feedback: string;
  }[];
  recommendations: {
    priority: 'high' | 'medium' | 'low';
    title: string;
    description: string;
    action: string;
  }[];
}

interface ResumeAnalysisProps {
  analysis: ResumeAnalysisData;
  isLoading?: boolean;
  onAnalyze?: (jobDescription?: string, targetRole?: string) => void;
  resumeId?: string | null;
}

export const ResumeAnalysis: React.FC<ResumeAnalysisProps> = ({
  analysis,
  isLoading = false,
  onAnalyze,
  resumeId
}) => {
  // All hooks must be called at the top level before any conditional returns
  const jdRef = React.useRef<HTMLTextAreaElement>(null);
  const roleRef = React.useRef<HTMLInputElement>(null);
  const [showReanalyze, setShowReanalyze] = React.useState(false);

  // Helper functions
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSectionStatusIcon = (status: string) => {
    switch (status) {
      case 'complete':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'incomplete':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
      case 'missing':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      default:
        return <DocumentTextIcon className="h-5 w-5 text-gray-400" />;
    }
  };

  // Conditional rendering after all hooks
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="flex items-center space-x-3 mb-6">
            <div className="h-6 w-6 bg-gray-300 rounded"></div>
            <div className="h-6 bg-gray-300 rounded w-32"></div>
          </div>
          <div className="space-y-4">
            <div className="h-4 bg-gray-300 rounded w-full"></div>
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  // If no analysis data and we have onAnalyze function, show analysis trigger with JD/role inputs
  if (!analysis && onAnalyze && resumeId) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-center">
          <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Analyze</h3>
          <p className="text-gray-600 mb-6">
            Optionally paste the job description and target role to tailor the analysis.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Target Role (optional)</label>
            <input
              ref={roleRef}
              type="text"
              placeholder="e.g., Frontend Engineer"
              className="w-full px-3 py-2 text-gray-900 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent placeholder-gray-400"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Job Description (optional)</label>
            <textarea
              ref={jdRef}
              rows={5}
              placeholder="Paste the job description here to get tailored feedback..."
              className="w-full px-3 py-2 text-gray-900 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent placeholder-gray-400"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={() => {
              const jobDesc = jdRef.current?.value?.trim() || undefined;
              const role = roleRef.current?.value?.trim() || undefined;
              onAnalyze(jobDesc, role);
            }}
            disabled={isLoading || !resumeId}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Analyzing...' : 'Start Analysis'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Re-analyze Option */}
      {onAnalyze && resumeId && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-blue-900 mb-1">Want to tailor this analysis?</h4>
              <p className="text-xs text-blue-700">
                Re-analyze your resume with a specific job description and target role for more relevant feedback.
              </p>
            </div>
            <button
              onClick={() => setShowReanalyze(!showReanalyze)}
              className="ml-4 px-3 py-1 text-xs font-medium text-blue-700 bg-white border border-blue-300 rounded-md hover:bg-blue-50 transition-colors"
            >
              {showReanalyze ? 'Hide' : 'Re-analyze'}
            </button>
          </div>

          {showReanalyze && (
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-blue-900 mb-1">Target Role</label>
                <input
                  ref={roleRef}
                  type="text"
                  placeholder="e.g., Senior Frontend Engineer"
                  className="w-full px-3 py-2 text-sm text-gray-900 bg-white border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-blue-900 mb-1">Job Description</label>
                <textarea
                  ref={jdRef}
                  rows={4}
                  placeholder="Paste the job description here..."
                  className="w-full px-3 py-2 text-sm text-gray-900 bg-white border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
                />
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    const jobDesc = jdRef.current?.value?.trim() || undefined;
                    const role = roleRef.current?.value?.trim() || undefined;
                    onAnalyze(jobDesc, role);
                    setShowReanalyze(false);
                  }}
                  disabled={isLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? 'Analyzing...' : 'Re-analyze Resume'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Overall Score */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <ChartBarIcon className="h-5 w-5 mr-2" />
            Resume Score
          </h3>
          <div className={`text-3xl font-bold ${getScoreColor(analysis.score.overall)}`}>
            {analysis.score.overall}/100
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(analysis.score.categories).map(([category, score]) => (
            <div key={category} className="text-center">
              <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${getScoreBgColor(score)} mb-2`}>
                <span className={`text-sm font-semibold ${getScoreColor(score)}`}>
                  {score}
                </span>
              </div>
              <p className="text-xs text-gray-600 capitalize">{category}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths and Improvements */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
            <StarIcon className="h-5 w-5 mr-2 text-green-500" />
            Strengths
          </h4>
          <ul className="space-y-2">
            {analysis.strengths.map((strength, index) => (
              <li key={index} className="flex items-start">
                <CheckCircleIcon className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span className="text-sm text-gray-700">{strength}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Areas for Improvement */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
            <LightBulbIcon className="h-5 w-5 mr-2 text-yellow-500" />
            Areas for Improvement
          </h4>
          <ul className="space-y-2">
            {analysis.improvements.map((improvement, index) => (
              <li key={index} className="flex items-start">
                <ExclamationTriangleIcon className="h-4 w-4 text-yellow-500 mt-0.5 mr-2 flex-shrink-0" />
                <span className="text-sm text-gray-700">{improvement}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Keywords Analysis */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-md font-semibold text-gray-900 mb-4">Keyword Analysis</h4>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Found Keywords */}
          <div>
            <h5 className="text-sm font-medium text-green-700 mb-2">Found Keywords</h5>
            <div className="flex flex-wrap gap-1">
              {analysis.keywords.found.map((keyword, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          {/* Missing Keywords */}
          <div>
            <h5 className="text-sm font-medium text-red-700 mb-2">Missing Keywords</h5>
            <div className="flex flex-wrap gap-1">
              {analysis.keywords.missing.map((keyword, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          {/* Suggested Keywords */}
          <div>
            <h5 className="text-sm font-medium text-blue-700 mb-2">Suggested Keywords</h5>
            <div className="flex flex-wrap gap-1">
              {analysis.keywords.suggestions.map((keyword, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Section Analysis */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-md font-semibold text-gray-900 mb-4">Section Analysis</h4>

        <div className="space-y-3">
          {analysis.sections.map((section, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              {getSectionStatusIcon(section.status)}
              <div className="flex-1">
                <h5 className="text-sm font-medium text-gray-900">{section.name}</h5>
                <p className="text-sm text-gray-600 mt-1">{section.feedback}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-md font-semibold text-gray-900 mb-4">Recommendations</h4>

        <div className="space-y-4">
          {analysis.recommendations.map((rec, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <h5 className="text-sm font-medium text-gray-900">{rec.title}</h5>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(rec.priority)}`}>
                  {rec.priority} priority
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-3">{rec.description}</p>
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                <p className="text-sm text-blue-800">
                  <strong>Action:</strong> {rec.action}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
