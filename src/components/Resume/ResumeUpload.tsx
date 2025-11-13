import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { DocumentArrowUpIcon, DocumentTextIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/solid';

interface UploadedFile {
  file: File;
  id: string;
  status: 'uploading' | 'success' | 'error';
  progress: number;
  extractedText?: string;
  error?: string;
}

interface ResumeUploadProps {
  onFileUpload: (file: File, extractedText: string) => void;
  onFileRemove: (fileId: string) => void;
  maxFiles?: number;
  acceptedFormats?: string[];
  isUploading?: boolean;
}

export const ResumeUpload: React.FC<ResumeUploadProps> = ({
  onFileUpload,
  onFileRemove,
  maxFiles = 1,
  acceptedFormats = ['.pdf', '.doc', '.docx'],
  isUploading = false
}) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const extractTextFromFile = async (file: File): Promise<string> => {
    const fileType = file.type;
    const fileName = file.name.toLowerCase();

    try {
      if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
        return await extractTextFromPDF(file);
      } else if (
        fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        fileName.endsWith('.docx')
      ) {
        return await extractTextFromDOCX(file);
      } else if (fileType === 'application/msword' || fileName.endsWith('.doc')) {
        return await extractTextFromDOC(file);
      } else if (fileType === 'text/plain' || fileName.endsWith('.txt')) {
        return await extractTextFromTXT(file);
      } else {
        throw new Error('Unsupported file format');
      }
    } catch (error) {
      console.error('Error extracting text:', error);
      throw error;
    }
  };

  const extractTextFromPDF = async (file: File): Promise<string> => {
    // For now, return a placeholder. In production, you'd use pdf-parse or similar
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        // Simulate PDF text extraction
        resolve(`[PDF Content from ${file.name}]\n\nThis is extracted text from the PDF resume. In production, this would contain the actual parsed content from the PDF file including sections like:\n\n• Personal Information\n• Work Experience\n• Education\n• Skills\n• Achievements`);
      };
      reader.readAsArrayBuffer(file);
    });
  };

  const extractTextFromDOCX = async (file: File): Promise<string> => {
    // For now, return a placeholder. In production, you'd use mammoth.js
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(`[DOCX Content from ${file.name}]\n\nThis is extracted text from the DOCX resume. In production, this would contain the actual parsed content.`);
      };
      reader.readAsArrayBuffer(file);
    });
  };

  const extractTextFromDOC = async (file: File): Promise<string> => {
    // For now, return a placeholder. In production, you'd need a DOC parser
    return new Promise((resolve) => {
      resolve(`[DOC Content from ${file.name}]\n\nThis is extracted text from the DOC resume. In production, this would contain the actual parsed content.`);
    });
  };

  const extractTextFromTXT = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.onerror = () => reject(new Error('Failed to read text file'));
      reader.readAsText(file);
    });
  };

  const processFile = async (file: File): Promise<void> => {
    const fileId = `${file.name}-${Date.now()}`;
    
    // Add file to state with uploading status
    const newFile: UploadedFile = {
      file,
      id: fileId,
      status: 'uploading',
      progress: 0
    };

    setUploadedFiles(prev => [...prev, newFile]);
    setIsProcessing(true);

    try {
      // Simulate progress updates
      for (let progress = 0; progress <= 100; progress += 20) {
        await new Promise(resolve => setTimeout(resolve, 200));
        setUploadedFiles(prev => 
          prev.map(f => f.id === fileId ? { ...f, progress } : f)
        );
      }

      // Extract text from file
      const extractedText = await extractTextFromFile(file);

      // Update file status to success
      setUploadedFiles(prev => 
        prev.map(f => f.id === fileId ? { 
          ...f, 
          status: 'success', 
          extractedText,
          progress: 100 
        } : f)
      );

      // Call the callback with extracted text
      onFileUpload(file, extractedText);

    } catch (error) {
      // Update file status to error
      setUploadedFiles(prev => 
        prev.map(f => f.id === fileId ? { 
          ...f, 
          status: 'error', 
          error: error instanceof Error ? error.message : 'Unknown error',
          progress: 0 
        } : f)
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (uploadedFiles.length + acceptedFiles.length > maxFiles) {
      alert(`Maximum ${maxFiles} file(s) allowed`);
      return;
    }

    for (const file of acceptedFiles) {
      await processFile(file);
    }
  }, [uploadedFiles.length, maxFiles]);

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
    onFileRemove(fileId);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles,
    disabled: isProcessing
  });

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full">
      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
          }
          ${isProcessing || isUploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        <DocumentArrowUpIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        
        <div className="space-y-2">
          <p className="text-lg font-medium text-gray-900">
            {isDragActive ? 'Drop your resume here' : 'Upload your resume'}
          </p>
          <p className="text-sm text-gray-500">
            Drag and drop your resume, or click to browse
          </p>
          <p className="text-xs text-gray-400">
            Supports: {acceptedFormats.join(', ')} (Max {maxFiles} file{maxFiles > 1 ? 's' : ''})
          </p>
        </div>

        {(isProcessing || isUploading) && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center rounded-lg">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">
                {isUploading ? 'Uploading resume...' : 'Processing file...'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="mt-6 space-y-3">
          <h4 className="text-sm font-medium text-gray-900">Uploaded Files</h4>
          
          {uploadedFiles.map((uploadedFile) => (
            <div
              key={uploadedFile.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border"
            >
              <div className="flex items-center space-x-3 flex-1">
                <DocumentTextIcon className="h-8 w-8 text-gray-400 flex-shrink-0" />
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {uploadedFile.file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(uploadedFile.file.size)}
                  </p>
                  
                  {/* Progress Bar */}
                  {uploadedFile.status === 'uploading' && (
                    <div className="mt-2">
                      <div className="bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${uploadedFile.progress}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {uploadedFile.progress}% complete
                      </p>
                    </div>
                  )}
                  
                  {/* Error Message */}
                  {uploadedFile.status === 'error' && (
                    <p className="text-xs text-red-600 mt-1">
                      Error: {uploadedFile.error}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {/* Status Icon */}
                {uploadedFile.status === 'success' && (
                  <CheckCircleIcon className="h-5 w-5 text-green-500" />
                )}
                {uploadedFile.status === 'error' && (
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
                )}
                
                {/* Remove Button */}
                <button
                  onClick={() => removeFile(uploadedFile.id)}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                  disabled={uploadedFile.status === 'uploading'}
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
