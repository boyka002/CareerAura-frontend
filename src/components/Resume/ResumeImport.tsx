import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { DocumentArrowUpIcon, XMarkIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { ResumeData } from './ResumeBuilder';
import { ResumeService } from '@/services/resumeService';

interface ResumeImportProps {
  onImportComplete: (data: Partial<ResumeData>) => void;
  onBack?: () => void;
}

export const ResumeImport: React.FC<ResumeImportProps> = ({
  onImportComplete,
  onBack
}) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];

      if (!file) return;

      // Validate file type
      const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!validTypes.includes(file.type)) {
        setError('Please upload a PDF or DOCX file');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }

      setUploadedFile(file);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    multiple: false
  });

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setError(null);
  };

  const handleParseResume = async () => {
    if (!uploadedFile) return;

    setIsParsing(true);
    setError(null);

    try {
      // Call backend API to parse resume using the service
      const parsedData = await ResumeService.parseResume(uploadedFile);

      // Call the callback with parsed data
      onImportComplete(parsedData);
    } catch (err: any) {
      console.error('Error parsing resume:', err);
      setError(err.message || 'Failed to parse resume. Please try again.');
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="min-h-[600px] flex flex-col items-center justify-center py-12 px-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Import Your Resume
          </h1>
          <p className="text-lg text-gray-600 mb-2">
            Upload your existing resume and we'll automatically extract your information
          </p>
          <p className="text-sm text-gray-500">
            Save time by importing your data instead of typing it manually
          </p>
        </div>

        {/* Upload Area */}
        {!uploadedFile ? (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
              isDragActive
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
            }`}
          >
            <input {...getInputProps()} />
            <DocumentArrowUpIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            
            {isDragActive ? (
              <p className="text-lg text-primary-600 font-medium">Drop your resume here...</p>
            ) : (
              <>
                <p className="text-lg text-gray-900 font-medium mb-2">
                  Drag and drop your resume here
                </p>
                <p className="text-sm text-gray-600 mb-4">or</p>
                <button
                  type="button"
                  className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                >
                  Browse Files
                </button>
                <p className="text-xs text-gray-500 mt-4">
                  Supported formats: PDF, DOCX (Max 10MB)
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="border-2 border-gray-200 rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start space-x-3">
                <CheckCircleIcon className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-gray-900">{uploadedFile.name}</p>
                  <p className="text-sm text-gray-500">
                    {(uploadedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={handleRemoveFile}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={handleParseResume}
              disabled={isParsing}
              className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isParsing ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Parsing Resume...
                </span>
              ) : (
                'Continue'
              )}
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            How it works
          </h3>
          <ul className="text-sm text-blue-900 space-y-2">
            <li className="flex items-start">
              <span className="font-semibold mr-2 text-blue-600">1.</span>
              <span><strong>AI Extraction:</strong> Our AI reads your resume and extracts all information (work experience, education, skills, etc.)</span>
            </li>
            <li className="flex items-start">
              <span className="font-semibold mr-2 text-blue-600">2.</span>
              <span><strong>Review & Edit:</strong> You can review and modify any extracted data in our easy-to-use form</span>
            </li>
            <li className="flex items-start">
              <span className="font-semibold mr-2 text-blue-600">3.</span>
              <span><strong>Choose Template:</strong> Select from our ATS-friendly professional templates</span>
            </li>
            <li className="flex items-start">
              <span className="font-semibold mr-2 text-blue-600">4.</span>
              <span><strong>Download:</strong> Get your beautifully formatted, ATS-optimized resume</span>
            </li>
          </ul>
        </div>

        {/* Back Button */}
        {onBack && (
          <div className="mt-6 text-center">
            <button
              onClick={onBack}
              className="text-gray-600 hover:text-gray-900 text-sm"
            >
              ← Back to options
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

