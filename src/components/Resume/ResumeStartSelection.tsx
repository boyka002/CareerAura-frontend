import React from 'react';
import { PlusIcon, DocumentArrowUpIcon, ClockIcon, DocumentTextIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

interface Resume {
  id: string;
  fileName: string;
  createdAt: string;
  template?: {
    id: string;
  };
}

interface ResumeStartSelectionProps {
  onCreateNew: () => void;
  onImportResume?: () => void; // Made optional for next phase
  recentResumes?: Resume[];
  onDownloadResume?: (resumeId: string) => void;
}

export const ResumeStartSelection: React.FC<ResumeStartSelectionProps> = ({
  onCreateNew,
  onImportResume,
  recentResumes = [],
  onDownloadResume
}) => {
  return (
    <div className="min-h-[600px] py-12 px-4">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">
          How do you want to start?
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Build a free resume that gets you interviewed by employers
        </p>
      </div>

      {/* Recent Resumes Section */}
      {recentResumes && recentResumes.length > 0 && (
        <div className="max-w-6xl mx-auto mb-12">
          <div className="flex items-center space-x-2 mb-4">
            <ClockIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Resumes</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentResumes.slice(0, 3).map((resume) => (
              <div
                key={resume.id}
                className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm border border-gray-200 dark:border-gray-600 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <div className="flex-shrink-0">
                      <DocumentTextIcon className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 dark:text-white truncate">
                        {resume.fileName || 'Untitled Resume'}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(resume.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {resume.template?.id === 'modern-professional' ? 'Modern' :
                     resume.template?.id === 'classic-professional' ? 'Classic' :
                     resume.template?.id === 'minimal-clean' ? 'Minimal' : 'Template'}
                  </span>
                  {onDownloadResume && (
                    <button
                      onClick={() => onDownloadResume(resume.id)}
                      className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-500/10 rounded-md transition-colors"
                    >
                      <ArrowDownTrayIcon className="w-4 h-4 mr-1" />
                      Download
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Options Grid */}
      <div className={`grid gap-6 max-w-4xl mx-auto w-full ${onImportResume ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-xl'}`}>
        {/* Create New Resume Option */}
        <button
          onClick={onCreateNew}
          className="group bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm border-2 border-gray-200 dark:border-gray-600 rounded-xl p-8 hover:border-primary-500 dark:hover:border-primary-400 hover:shadow-lg dark:hover:bg-gray-800/70 transition-all duration-200 text-center"
        >
          <div className="flex flex-col items-center space-y-4">
            {/* Icon */}
            <div className="w-20 h-20 bg-primary-50 dark:bg-primary-500/10 rounded-lg flex items-center justify-center group-hover:bg-primary-100 dark:group-hover:bg-primary-500/20 transition-colors">
              <PlusIcon className="w-10 h-10 text-primary-600 dark:text-primary-400" />
            </div>

            {/* Title */}
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Create a new resume
            </h3>

            {/* Description */}
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Start from scratch with our guided step-by-step builder
            </p>

            {/* Features */}
            <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
              <div>✓ Choose from professional templates</div>
              <div>✓ Fill in your details step-by-step</div>
              <div>✓ Live preview as you build</div>
            </div>
          </div>
        </button>

        {/* Import Resume Option - Commented out for next phase */}
        {onImportResume && (
          <button
            onClick={onImportResume}
            className="group bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm border-2 border-gray-200 dark:border-gray-600 rounded-xl p-8 hover:border-primary-500 dark:hover:border-primary-400 hover:shadow-lg dark:hover:bg-gray-800/70 transition-all duration-200 text-center"
          >
            <div className="flex flex-col items-center space-y-4">
              {/* Icon */}
              <div className="w-20 h-20 bg-blue-50 dark:bg-blue-500/10 rounded-lg flex items-center justify-center group-hover:bg-blue-100 dark:group-hover:bg-blue-500/20 transition-colors">
                <DocumentArrowUpIcon className="w-10 h-10 text-blue-600 dark:text-blue-400" />
              </div>

              {/* Title */}
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Import my resume
              </h3>

              {/* Description */}
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Upload your existing resume and let AI extract your information
              </p>

              {/* Features */}
              <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                <div>✓ AI-powered data extraction</div>
                <div>✓ Review and edit extracted data</div>
                <div>✓ Save time with auto-fill</div>
              </div>
            </div>
          </button>
        )}
      </div>

      {/* Additional Info */}
      <div className="mt-12 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          ✨ Free to use • 🎨 Professional templates • 📄 ATS-friendly formats
        </p>
      </div>
    </div>
  );
};

