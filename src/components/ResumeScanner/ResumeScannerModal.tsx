import React, { useState, Fragment, useCallback } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, ArrowUpTrayIcon, StarIcon } from '@heroicons/react/24/outline';
import { useDropzone } from 'react-dropzone';
import { useAuth } from '@/hooks/useAuth';

interface ResumeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (resumeText: string, jobDescription: string, file?: File) => void;
  availableScans: number;
}

export const ResumeScannerModal: React.FC<ResumeScannerModalProps> = ({
  isOpen,
  onClose,
  onScan,
  availableScans,
}) => {
  const { user } = useAuth();
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadMethod, setUploadMethod] = useState<'file' | 'text'>('file');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setUploadedFile(file);
      setUploadMethod('file');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
  });

  const handleScan = () => {
    if (!jobDescription.trim()) {
      alert('Please enter a job description');
      return;
    }

    if (uploadMethod === 'file' && !uploadedFile) {
      alert('Please upload a resume file');
      return;
    }

    if (uploadMethod === 'text' && !resumeText.trim()) {
      alert('Please paste your resume text');
      return;
    }

    onScan(resumeText, jobDescription, uploadedFile || undefined);
    handleClose();
  };

  const handleClose = () => {
    setResumeText('');
    setJobDescription('');
    setUploadedFile(null);
    setUploadMethod('file');
    onClose();
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-5xl transform overflow-hidden rounded-2xl bg-white shadow-xl transition-all">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                  <Dialog.Title className="text-xl font-semibold text-gray-900">
                    New scan
                  </Dialog.Title>
                  <button
                    onClick={handleClose}
                    className="text-gray-400 hover:text-gray-500 transition-colors"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Step 1: Upload Resume */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-gray-900">
                          Step 1: Upload a resume
                        </h3>
                        <button className="flex items-center text-sm text-gray-600 hover:text-primary-600 transition-colors">
                          <StarIcon className="h-4 w-4 mr-1" />
                          Saved Resumes
                        </button>
                      </div>

                      {/* Upload Method Tabs */}
                      <div className="flex space-x-2 border-b border-gray-200">
                        <button
                          onClick={() => setUploadMethod('file')}
                          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                            uploadMethod === 'file'
                              ? 'border-primary-600 text-primary-600'
                              : 'border-transparent text-gray-500 hover:text-gray-700'
                          }`}
                        >
                          Upload File
                        </button>
                        <button
                          onClick={() => setUploadMethod('text')}
                          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                            uploadMethod === 'text'
                              ? 'border-primary-600 text-primary-600'
                              : 'border-transparent text-gray-500 hover:text-gray-700'
                          }`}
                        >
                          Paste Text
                        </button>
                      </div>

                      {/* Upload Area */}
                      {uploadMethod === 'file' ? (
                        <div
                          {...getRootProps()}
                          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                            isDragActive
                              ? 'border-primary-500 bg-primary-50'
                              : uploadedFile
                              ? 'border-green-500 bg-green-50'
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          <input {...getInputProps()} />
                          <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400" />
                          {uploadedFile ? (
                            <div className="mt-4">
                              <p className="text-sm font-medium text-green-600">
                                ✓ {uploadedFile.name}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {(uploadedFile.size / 1024).toFixed(2)} KB
                              </p>
                            </div>
                          ) : (
                            <div className="mt-4">
                              <p className="text-sm text-gray-600">
                                Drag & Drop or Upload
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                PDF or DOCX (Max 10MB)
                              </p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <textarea
                          value={resumeText}
                          onChange={(e) => setResumeText(e.target.value)}
                          placeholder="Paste resume text..."
                          className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none text-sm"
                        />
                      )}
                    </div>

                    {/* Step 2: Job Description */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-medium text-gray-900">
                        Step 2: Paste a job description
                      </h3>
                      <p className="text-xs text-gray-500">
                        Copy and paste job description here. Aim to exclude: Benefits, Perks, and Legal Disclaimers
                      </p>
                      <textarea
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        placeholder="Copy and paste job description here. Aim to exclude: Benefits, Perks, and Legal Disclaimers"
                        className="w-full h-80 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none text-sm"
                      />
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-600">
                        Available scans: <span className="font-semibold text-gray-900">{availableScans}</span>
                      </span>
                      {user?.plan === 'free' && (
                        <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                          Upgrade
                        </button>
                      )}
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={handleClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleScan}
                        disabled={availableScans <= 0}
                        className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                      >
                        Scan
                      </button>
                    </div>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

