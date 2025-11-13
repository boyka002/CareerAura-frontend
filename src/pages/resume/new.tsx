import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import {
  ResumeStartSelection,
  ResumeBuilderWizard,
  ResumeImport,
  ResumeData
} from '@/components/Resume';
import {
  useUpdateResumeContent,
  useUpdateResumeTemplate,
  useExportResume,
  useDownloadResume
} from '@/services';
import { toast } from 'react-hot-toast';

type FlowStep = 'start' | 'create-new' | 'import' | 'wizard';

const ResumeBuilderPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<FlowStep>('start');
  const [resumeData, setResumeData] = useState<Partial<ResumeData> | null>(null);
  const [currentResumeId, setCurrentResumeId] = useState<string | null>(null);

  const updateResumeContentMutation = useUpdateResumeContent();
  const updateResumeTemplateMutation = useUpdateResumeTemplate();
  const exportResumeMutation = useExportResume();
  const downloadResumeMutation = useDownloadResume();

  const handleCreateNew = () => {
    setCurrentStep('wizard');
    setResumeData(null);
  };

  const handleImportResume = () => {
    setCurrentStep('import');
  };

  const handleImportComplete = (parsedData: Partial<ResumeData>) => {
    setResumeData(parsedData);
    setCurrentStep('wizard');
    toast.success('Resume imported successfully!');
  };

  const handleBackToStart = () => {
    setCurrentStep('start');
    setResumeData(null);
  };

  const handleWizardComplete = async (data: ResumeData, templateId: string) => {
    try {
      // Create a new resume entry
      const loadingToast = toast.loading('Saving your resume...');

      // First, save the content
      const contentResponse = await updateResumeContentMutation.mutateAsync({
        id: currentResumeId || 'new',
        content: data
      });

      const resumeId = contentResponse.id || contentResponse._id;
      setCurrentResumeId(resumeId);

      // Then, save the template
      await updateResumeTemplateMutation.mutateAsync({
        id: resumeId,
        template: { id: templateId }
      });

      // Export to PDF
      await exportResumeMutation.mutateAsync(resumeId);

      // Download the PDF
      await downloadResumeMutation.mutateAsync(resumeId);

      toast.dismiss(loadingToast);
      toast.success('Resume created and downloaded successfully!');

      // Reset to start after a delay
      setTimeout(() => {
        setCurrentStep('start');
        setResumeData(null);
        setCurrentResumeId(null);
      }, 2000);
    } catch (error: any) {
      console.error('Error creating resume:', error);
      toast.error(error?.message || 'Failed to create resume');
    }
  };

  const renderContent = () => {
    switch (currentStep) {
      case 'start':
        return (
          <ResumeStartSelection
            onCreateNew={handleCreateNew}
            onImportResume={handleImportResume}
          />
        );

      case 'import':
        return (
          <ResumeImport
            onImportComplete={handleImportComplete}
            onBack={handleBackToStart}
          />
        );

      case 'wizard':
        return (
          <ResumeBuilderWizard
            {...(resumeData ? { initialData: resumeData } : {})}
            onComplete={handleWizardComplete}
            onBack={handleBackToStart}
          />
        );

      default:
        return null;
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        {currentStep === 'start' && (
          <div className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Resume Builder</h1>
                  <p className="text-gray-600 mt-1">Create a professional resume in minutes</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="w-full">
          {renderContent()}
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default ResumeBuilderPage;
