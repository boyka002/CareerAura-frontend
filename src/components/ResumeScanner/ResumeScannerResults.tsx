import React, { useState } from 'react';
import {
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ArrowUpTrayIcon,
  PrinterIcon,
  PencilIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DocumentMagnifyingGlassIcon,
  XMarkIcon,
  LightBulbIcon,
  AcademicCapIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';

export interface ScanResult {
  matchRate: number;
  jobTitle: string;
  company?: string;
  jobDescription?: string;
  resumeText?: string;
  searchability: {
    score: number;
    issues: Array<{ type: 'error' | 'warning' | 'success'; message: string; tip?: string }>;
  };
  hardSkills: {
    score: number;
    issues: number;
    comparison: Array<{ skill: string; inResume: number | boolean; inJob: number }>;
  };
  softSkills: {
    score: number;
    issues: number;
    comparison: Array<{ skill: string; inResume: number; inJob: number }>;
  };
  recruiterTips: {
    score: number;
    issues: number;
    tips: Array<{ type: 'error' | 'warning' | 'success'; title: string; message: string; action?: string }>;
  };
  formatting: {
    score: number;
    issues: number;
    checks: Array<{ type: 'error' | 'warning' | 'success'; title: string; message: string }>;
  };
}

interface ResumeScannerResultsProps {
  result: ScanResult;
  onUploadRescan: () => void;
  onOptimize?: () => void;
  onBack?: () => void;
}

export const ResumeScannerResults: React.FC<ResumeScannerResultsProps> = ({
  result,
  onUploadRescan,
  onOptimize,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'resume' | 'job'>('resume');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    searchability: true,
    hardSkills: false,
    softSkills: false,
    recruiterTips: false,
    formatting: false,
  });
  const [showGuideModal, setShowGuideModal] = useState(false);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleGuideMe = () => {
    setShowGuideModal(true);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBarColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getIssueIcon = (type: 'error' | 'warning' | 'success') => {
    switch (type) {
      case 'error':
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />;
      case 'success':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {/* Back Button */}
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 mb-3 transition-colors group"
            >
              <ArrowLeftIcon className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-medium">Back to Resume Scanner</span>
            </button>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <h1 className="text-base sm:text-lg font-semibold text-gray-900">Resume scan results</h1>
              <div className="flex items-center space-x-2">
                <span className="text-xs sm:text-sm text-gray-600">{result.company || 'Company'} -</span>
                <input
                  type="text"
                  defaultValue={result.jobTitle}
                  className="text-xs sm:text-sm font-medium text-gray-900 border-none focus:ring-0 p-0 bg-transparent max-w-[150px] sm:max-w-none"
                />
                <button className="text-gray-400 hover:text-gray-600">
                  <PencilIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-3">
              <button className="hidden sm:flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <span className="mr-2">📊</span>
                Track
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <PrinterIcon className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
                <span className="hidden sm:inline">Print</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Left Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            {/* Match Rate Card */}
            <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border border-gray-200">
              <h3 className="text-sm font-medium text-gray-700 mb-4">Match Rate</h3>
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto">
                <svg className="transform -rotate-90 w-24 h-24 sm:w-32 sm:h-32">
                  <circle
                    cx="48"
                    cy="48"
                    r="42"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="none"
                    className="text-gray-200 sm:hidden"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="42"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 42}`}
                    strokeDashoffset={`${2 * Math.PI * 42 * (1 - result.matchRate / 100)}`}
                    className={`${getScoreBarColor(result.matchRate)} transition-all duration-1000 sm:hidden`}
                    strokeLinecap="round"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-gray-200 hidden sm:block"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 56}`}
                    strokeDashoffset={`${2 * Math.PI * 56 * (1 - result.matchRate / 100)}`}
                    className={`${getScoreBarColor(result.matchRate)} transition-all duration-1000 hidden sm:block`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-2xl sm:text-3xl font-bold ${getScoreColor(result.matchRate)}`}>
                    {result.matchRate}%
                  </span>
                </div>
              </div>
              <button
                onClick={onUploadRescan}
                className="w-full mt-4 sm:mt-6 px-3 sm:px-4 py-2 bg-primary-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                Upload & rescan
              </button>
              {onOptimize && (
                <button
                  onClick={onOptimize}
                  className="w-full mt-2 px-3 sm:px-4 py-2 bg-white text-primary-600 text-xs sm:text-sm font-medium rounded-lg border border-primary-600 hover:bg-primary-50 transition-colors flex items-center justify-center"
                >
                  <span className="mr-2">✨</span>
                  One-Click Optimize
                </button>
              )}
            </div>

            {/* Score Breakdown */}
            <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border border-gray-200">
              <h3 className="text-sm font-medium text-gray-700 mb-3 sm:mb-4">Score Breakdown</h3>
              <div className="space-y-2 sm:space-y-3">
                {[
                  { label: 'Searchability', score: result.searchability.score, issues: result.searchability.issues.filter(i => i.type === 'error').length },
                  { label: 'Hard Skills', score: result.hardSkills.score, issues: result.hardSkills.issues },
                  { label: 'Soft Skills', score: result.softSkills.score, issues: result.softSkills.issues },
                  { label: 'Recruiter Tips', score: result.recruiterTips.score, issues: result.recruiterTips.issues },
                  { label: 'Formatting', score: result.formatting.score, issues: result.formatting.issues },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-[10px] sm:text-xs mb-1">
                      <span className="text-gray-600">{item.label}</span>
                      <span className="text-gray-900 font-medium">
                        {item.issues > 0 ? `${item.issues} issue${item.issues > 1 ? 's' : ''}` : '✓'}
                      </span>
                    </div>
                    <div className="h-1.5 sm:h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${getScoreBarColor(item.score)} transition-all duration-500`}
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Guide Me Button */}
            <button
              onClick={handleGuideMe}
              className="w-full flex items-center justify-center px-3 sm:px-4 py-2 sm:py-3 bg-white text-primary-600 text-xs sm:text-sm font-medium rounded-lg border border-primary-600 hover:bg-primary-50 transition-colors"
            >
              <InformationCircleIcon className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Guide me
            </button>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-4 sm:space-y-6">
            {/* Tab Navigation */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('resume')}
                  className={`flex-1 px-3 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-medium transition-colors ${
                    activeTab === 'resume'
                      ? 'text-primary-600 border-b-2 border-primary-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Resume
                </button>
                <button
                  onClick={() => setActiveTab('job')}
                  className={`flex-1 px-3 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-medium transition-colors ${
                    activeTab === 'job'
                      ? 'text-primary-600 border-b-2 border-primary-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Job Description
                </button>
              </div>
            </div>

            {/* Content Sections - Will be continued in next part */}
            {activeTab === 'resume' && (
              <div className="space-y-6">
                {/* Searchability Section */}
                <SearchabilitySection
                  data={result.searchability}
                  isExpanded={expandedSections.searchability}
                  onToggle={() => toggleSection('searchability')}
                />

                {/* Hard Skills Section */}
                <HardSkillsSection
                  data={result.hardSkills}
                  isExpanded={expandedSections.hardSkills}
                  onToggle={() => toggleSection('hardSkills')}
                />

                {/* Soft Skills Section */}
                <SoftSkillsSection
                  data={result.softSkills}
                  isExpanded={expandedSections.softSkills}
                  onToggle={() => toggleSection('softSkills')}
                />

                {/* Recruiter Tips Section */}
                <RecruiterTipsSection
                  data={result.recruiterTips}
                  isExpanded={expandedSections.recruiterTips}
                  onToggle={() => toggleSection('recruiterTips')}
                />

                {/* Formatting Section */}
                <FormattingSection
                  data={result.formatting}
                  isExpanded={expandedSections.formatting}
                  onToggle={() => toggleSection('formatting')}
                />
              </div>
            )}

            {/* Job Description Tab */}
            {activeTab === 'job' && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Job Description</h3>
                {result.jobDescription ? (
                  <div className="prose max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans bg-gray-50 p-4 rounded-lg">
                      {result.jobDescription}
                    </pre>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <DocumentMagnifyingGlassIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No job description available</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Guide Me Modal */}
      {showGuideModal && (
        <GuideModal
          result={result}
          onClose={() => setShowGuideModal(false)}
        />
      )}
    </div>
  );
};

// Section Components
interface SectionProps {
  isExpanded: boolean;
  onToggle: () => void;
}

const SearchabilitySection: React.FC<SectionProps & { data: ScanResult['searchability'] }> = ({
  data,
  isExpanded,
  onToggle,
}) => {
  const getIssueIcon = (type: 'error' | 'warning' | 'success') => {
    switch (type) {
      case 'error':
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />;
      case 'success':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold text-gray-900">Searchability</h3>
          <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded">
            IMPORTANT
          </span>
        </div>
        {isExpanded ? (
          <ChevronUpIcon className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDownIcon className="w-5 h-5 text-gray-400" />
        )}
      </button>
      {isExpanded && (
        <div className="px-6 pb-6 space-y-4">
          <p className="text-sm text-gray-600">
            An ATS (Applicant Tracking System) is a software used by 90% of companies and recruiters to search for resumes and manage the hiring process. Below is how well your resume appears in an ATS and a recruiter search.
          </p>
          {data.issues.map((issue, index) => (
            <div key={index} className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
              {getIssueIcon(issue.type)}
              <div className="flex-1">
                <p className="text-sm text-gray-900">{issue.message}</p>
                {issue.tip && (
                  <p className="text-sm text-primary-600 mt-1 cursor-pointer hover:underline">
                    {issue.tip}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const HardSkillsSection: React.FC<SectionProps & { data: ScanResult['hardSkills'] }> = ({
  data,
  isExpanded,
  onToggle,
}) => {
  const [showAll, setShowAll] = useState(false);
  const displayedSkills = showAll ? data.comparison : data.comparison.slice(0, 10);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold text-gray-900">Hard skills</h3>
          <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-medium rounded">
            HIGH SCORE IMPACT
          </span>
        </div>
        {isExpanded ? (
          <ChevronUpIcon className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDownIcon className="w-5 h-5 text-gray-400" />
        )}
      </button>
      {isExpanded && (
        <div className="px-6 pb-6 space-y-4">
          <p className="text-sm text-gray-600">
            Hard skills enable you to perform job-specific duties and responsibilities. You can learn hard skills in the classroom, training courses, and on the job. These skills are typically focused on specific tasks and processes such as the use of tools, equipment, or software. Hard skills have a high impact on your match score.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              <strong>Tip:</strong> Match the skills in your resume to the exact spelling in the job description. Prioritize skills that appear most frequently in the job description.
            </p>
          </div>

          {/* Skills Comparison Table */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900">Skills Comparison</h4>
              <div className="flex items-center space-x-4 text-xs text-gray-600">
                <span>Highlighted Skills</span>
              </div>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Skill</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600">Resume</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600">Job Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {displayedSkills.map((skill, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{skill.skill}</td>
                    <td className="px-4 py-3 text-center text-sm">
                      {typeof skill.inResume === 'boolean' ? (
                        skill.inResume ? (
                          <CheckCircleIcon className="w-5 h-5 text-green-500 mx-auto" />
                        ) : (
                          <XCircleIcon className="w-5 h-5 text-red-500 mx-auto" />
                        )
                      ) : (
                        <span className="text-gray-900">{skill.inResume}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-gray-900">{skill.inJob}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.comparison.length > 10 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              {showAll ? 'Show less' : 'Show more'}
            </button>
          )}

          <div className="pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-2">
              Don't see skills from the job description?
            </p>
            <button className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center">
              <span className="mr-1">+</span> Add Skill
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const SoftSkillsSection: React.FC<SectionProps & { data: ScanResult['softSkills'] }> = ({
  data,
  isExpanded,
  onToggle,
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold text-gray-900">Soft skills</h3>
          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded">
            MEDIUM SCORE IMPACT
          </span>
        </div>
        {isExpanded ? (
          <ChevronUpIcon className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDownIcon className="w-5 h-5 text-gray-400" />
        )}
      </button>
      {isExpanded && (
        <div className="px-6 pb-6 space-y-4">
          <p className="text-sm text-gray-600">
            Soft skills are your traits and abilities that are not unique to any job. Your soft skills are part of your personality, and can be learned also. These skills are the traits that make you a good employee such as time management skills, communication skills, and teamwork. Soft skills have a medium impact on your match score.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              <strong>Tip:</strong> Prioritize hard skills in your resume to get interviews, and then showcase your soft skills in the interview to get jobs.
            </p>
          </div>

          {/* Skills Comparison Table */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900">Skills Comparison</h4>
              <div className="flex items-center space-x-4 text-xs text-gray-600">
                <span>Highlighted Skills</span>
              </div>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Skill</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600">Resume</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600">Job Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.comparison.map((skill, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{skill.skill}</td>
                    <td className="px-4 py-3 text-center text-sm text-gray-900">{skill.inResume}</td>
                    <td className="px-4 py-3 text-center text-sm text-gray-900">{skill.inJob}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-2">
              Don't see skills from the job description?
            </p>
            <button className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center">
              <span className="mr-1">+</span> Add Skill
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const RecruiterTipsSection: React.FC<SectionProps & { data: ScanResult['recruiterTips'] }> = ({
  data,
  isExpanded,
  onToggle,
}) => {
  const getIssueIcon = (type: 'error' | 'warning' | 'success') => {
    switch (type) {
      case 'error':
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />;
      case 'success':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold text-gray-900">Recruiter tips</h3>
          <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded">
            IMPORTANT
          </span>
        </div>
        {isExpanded ? (
          <ChevronUpIcon className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDownIcon className="w-5 h-5 text-gray-400" />
        )}
      </button>
      {isExpanded && (
        <div className="px-6 pb-6 space-y-4">
          {data.tips.map((tip, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                {getIssueIcon(tip.type)}
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-gray-900 mb-1">{tip.title}</h4>
                  <p className="text-sm text-gray-600 mb-2">{tip.message}</p>
                  {tip.action && (
                    <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                      {tip.action}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const FormattingSection: React.FC<SectionProps & { data: ScanResult['formatting'] }> = ({
  data,
  isExpanded,
  onToggle,
}) => {
  const getIssueIcon = (type: 'error' | 'warning' | 'success') => {
    switch (type) {
      case 'error':
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />;
      case 'success':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
      >
        <h3 className="text-lg font-semibold text-gray-900">Formatting</h3>
        {isExpanded ? (
          <ChevronUpIcon className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDownIcon className="w-5 h-5 text-gray-400" />
        )}
      </button>
      {isExpanded && (
        <div className="px-6 pb-6 space-y-4">
          {data.checks.map((check, index) => (
            <div key={index} className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
              {getIssueIcon(check.type)}
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-gray-900 mb-1">{check.title}</h4>
                <p className="text-sm text-gray-600">{check.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Guide Modal Component
interface GuideModalProps {
  result: ScanResult;
  onClose: () => void;
}

const GuideModal: React.FC<GuideModalProps> = ({ result, onClose }) => {
  const getPriorityIssues = () => {
    const issues: Array<{ category: string; issue: string; solution: string; priority: 'high' | 'medium' | 'low' }> = [];

    // Searchability issues (highest priority)
    result.searchability.issues
      .filter(i => i.type === 'error')
      .forEach(issue => {
        issues.push({
          category: 'Searchability',
          issue: issue.message,
          solution: issue.tip || 'Review ATS best practices',
          priority: 'high'
        });
      });

    // Hard skills issues
    const missingSkills = result.hardSkills.comparison
      .filter(skill => !skill.inResume && skill.inJob > 0)
      .slice(0, 5);

    if (missingSkills.length > 0) {
      issues.push({
        category: 'Hard Skills',
        issue: `Missing ${missingSkills.length} key skills: ${missingSkills.map(s => s.skill).join(', ')}`,
        solution: 'Add these skills to your resume if you have experience with them. Include them in your skills section and demonstrate them in your work experience.',
        priority: 'high'
      });
    }

    // Recruiter tips (high priority errors)
    result.recruiterTips.tips
      .filter(tip => tip.type === 'error')
      .forEach(tip => {
        issues.push({
          category: 'Recruiter Tips',
          issue: tip.title,
          solution: tip.message + (tip.action ? ` Action: ${tip.action}` : ''),
          priority: 'high'
        });
      });

    // Formatting issues
    result.formatting.checks
      .filter(check => check.type === 'error')
      .forEach(check => {
        issues.push({
          category: 'Formatting',
          issue: check.title,
          solution: check.message,
          priority: 'medium'
        });
      });

    // Soft skills
    const missingSoftSkills = result.softSkills.comparison
      .filter(skill => skill.inResume === 0 && skill.inJob > 0)
      .slice(0, 3);

    if (missingSoftSkills.length > 0) {
      issues.push({
        category: 'Soft Skills',
        issue: `Missing soft skills: ${missingSoftSkills.map(s => s.skill).join(', ')}`,
        solution: 'Demonstrate these soft skills through specific examples in your work experience. Use action verbs and quantifiable results.',
        priority: 'medium'
      });
    }

    return issues.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  };

  const priorityIssues = getPriorityIssues();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AcademicCapIcon className="w-6 h-6 text-white" />
            <h2 className="text-xl font-bold text-white">Resume Improvement Guide</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Overview */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <InformationCircleIcon className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">Your Resume Score: {result.matchRate}%</h3>
                <p className="text-sm text-blue-800">
                  {result.matchRate >= 80
                    ? "Great job! Your resume is well-matched to this position. Focus on the remaining issues to make it perfect."
                    : result.matchRate >= 60
                    ? "Good start! Your resume has potential. Address the issues below to significantly improve your match rate."
                    : "Your resume needs significant improvements to match this job. Follow the guide below to increase your chances."}
                </p>
              </div>
            </div>
          </div>

          {/* Priority Issues */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <LightBulbIcon className="w-5 h-5 text-yellow-500 mr-2" />
              Priority Action Items ({priorityIssues.length})
            </h3>

            {priorityIssues.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-3" />
                <p className="text-gray-600">Excellent! No critical issues found.</p>
              </div>
            ) : (
              priorityIssues.map((item, index) => (
                <div
                  key={index}
                  className={`border-l-4 p-4 rounded-r-lg ${
                    item.priority === 'high'
                      ? 'border-red-500 bg-red-50'
                      : item.priority === 'medium'
                      ? 'border-yellow-500 bg-yellow-50'
                      : 'border-blue-500 bg-blue-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-semibold rounded ${
                        item.priority === 'high'
                          ? 'bg-red-100 text-red-700'
                          : item.priority === 'medium'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {item.priority.toUpperCase()}
                      </span>
                      <span className="text-xs font-medium text-gray-600">{item.category}</span>
                    </div>
                    <span className="text-xs text-gray-500">#{index + 1}</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">❌ {item.issue}</h4>
                  <div className="bg-white p-3 rounded border border-gray-200">
                    <p className="text-sm text-gray-700 flex items-start">
                      <CheckCircleIcon className="w-4 h-4 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                      <span><strong>Solution:</strong> {item.solution}</span>
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Quick Tips */}
          <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
            <h3 className="font-semibold text-purple-900 mb-3 flex items-center">
              <LightBulbIcon className="w-5 h-5 text-purple-600 mr-2" />
              Quick Tips for Success
            </h3>
            <ul className="space-y-2 text-sm text-purple-800">
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>Use keywords from the job description</strong> - ATS systems scan for exact matches</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>Quantify your achievements</strong> - Use numbers, percentages, and metrics</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>Tailor for each application</strong> - Customize your resume for every job</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>Keep it concise</strong> - 1-2 pages maximum, focus on relevant experience</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span><strong>Use action verbs</strong> - Start bullet points with strong verbs (Led, Developed, Increased)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
          <p className="text-sm text-gray-600">
            💡 Tip: Address high-priority issues first for maximum impact
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
};

