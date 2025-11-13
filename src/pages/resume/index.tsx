import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import {
  ResumeStartSelection,
  ResumeBuilderWizard,
  ResumeAIEnhancementLoader,
  // ResumeImport, // Commented out for next phase
  ResumeData
} from '@/components/Resume';
import {
  useUpdateResumeContent,
  useUpdateResumeTemplate,
  useExportResume,
  useResumeHistory,
  useAiResumeStats
} from '@/services';
import { ResumeService } from '@/services/resumeService';
import { toast } from 'react-hot-toast';

type FlowStep = 'start' | 'create-new' | 'import' | 'wizard';

const ResumeBuilderPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<FlowStep>('start');
  const [resumeData, setResumeData] = useState<Partial<ResumeData> | null>(null);
  const [currentResumeId, setCurrentResumeId] = useState<string | null>(null);
  const [isEnhancingWithAI, setIsEnhancingWithAI] = useState(false);

  // Fetch last 3 resumes
  const { data: historyData, refetch: refetchHistory } = useResumeHistory(1, 3);

  // Fetch AI resume stats
  const { data: aiStats } = useAiResumeStats();

  const updateResumeContentMutation = useUpdateResumeContent();
  const updateResumeTemplateMutation = useUpdateResumeTemplate();
  const exportResumeMutation = useExportResume();

  const handleCreateNew = () => {
    setCurrentStep('wizard');
    setResumeData(null);
  };

  // Commented out for next phase
  // const handleImportResume = () => {
  //   setCurrentStep('import');
  // };

  // const handleImportComplete = (parsedData: Partial<ResumeData>) => {
  //   setResumeData(parsedData);
  //   setCurrentStep('wizard');
  //   toast.success('Resume imported successfully!');
  // };

  const handleBackToStart = () => {
    setCurrentStep('start');
    setResumeData(null);
  };

  const handleWizardComplete = async (data: ResumeData, templateId: string) => {
    const loadingToast = toast.loading('Saving your resume...');

    try {
      let resumeId = currentResumeId;

      // Step 1: Create or update resume
      if (!resumeId) {
        console.log('Creating new resume...');

        // Generate a unique resume name based on user's name and timestamp
        const userName = data.personalInfo?.fullName || 'Resume';
        const timestamp = new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
        const resumeName = `${userName} - ${timestamp}`;

        const createResponse = await ResumeService.createResume(data, resumeName);
        resumeId = createResponse.id || (createResponse as any)._id;
        console.log('Resume created with ID:', resumeId);
        setCurrentResumeId(resumeId);
      } else {
        console.log('Updating existing resume:', resumeId);
        await updateResumeContentMutation.mutateAsync({
          id: resumeId,
          content: data
        });
        console.log('Resume content updated');
      }

      if (!resumeId) {
        throw new Error('Failed to create resume - no ID returned');
      }

      // Step 2: Update template
      toast.loading('Applying template...', { id: loadingToast });
      console.log('Updating template to:', templateId);
      await updateResumeTemplateMutation.mutateAsync({
        id: resumeId,
        template: { id: templateId }
      });
      console.log('Template updated');

      // Step 3: Export to PDF
      toast.loading('Generating PDF...', { id: loadingToast });
      console.log('Exporting resume to PDF...');
      await exportResumeMutation.mutateAsync(resumeId);
      console.log('Resume exported');

      // Step 4: Download the PDF
      toast.loading('Downloading...', { id: loadingToast });
      console.log('Downloading resume...');
      const blob = await ResumeService.downloadResume(resumeId);

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume-${resumeId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      console.log('Resume downloaded successfully');

      toast.dismiss(loadingToast);
      toast.success('Resume created and downloaded successfully!');

      // Refetch history to update the list
      refetchHistory();

      // Reset to start after a delay
      setTimeout(() => {
        setCurrentStep('start');
        setResumeData(null);
        setCurrentResumeId(null);
      }, 2000);
    } catch (error: any) {
      console.error('Error in resume workflow:', error);
      toast.dismiss(loadingToast);

      // Provide more specific error messages
      let errorMessage = 'Failed to create resume';
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      toast.error(errorMessage);
    }
  };

  const handleWizardCompleteWithAI = async (data: ResumeData, templateId: string) => {
    setIsEnhancingWithAI(true);

    try {
      let resumeId = currentResumeId;

      // Step 1: Create or update resume
      if (!resumeId) {
        console.log('Creating new resume...');

        const userName = data.personalInfo?.fullName || 'Resume';
        const timestamp = new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
        const resumeName = `${userName} - ${timestamp}`;

        const createResponse = await ResumeService.createResume(data, resumeName);
        resumeId = createResponse.id || (createResponse as any)._id;
        console.log('Resume created with ID:', resumeId);
        setCurrentResumeId(resumeId);
      } else {
        console.log('Updating existing resume:', resumeId);
        await updateResumeContentMutation.mutateAsync({
          id: resumeId,
          content: data
        });
        console.log('Resume content updated');
      }

      if (!resumeId) {
        throw new Error('Failed to create resume - no ID returned');
      }

      // Step 2: Update template
      console.log('Updating template to:', templateId);
      await updateResumeTemplateMutation.mutateAsync({
        id: resumeId,
        template: { id: templateId }
      });
      console.log('Template updated');

      // Step 3: Enhance with AI
      console.log('Enhancing resume with AI...');
      const aiEnhancedResume = await ResumeService.enhanceResumeWithAI(resumeId);
      console.log('AI-enhanced resume created:', aiEnhancedResume.id);

      // Step 4: Export AI-enhanced resume
      console.log('Exporting AI-enhanced resume to PDF...');
      await exportResumeMutation.mutateAsync(aiEnhancedResume.id || (aiEnhancedResume as any)._id);
      console.log('AI-enhanced resume exported');

      // Step 5: Download the AI-enhanced PDF
      console.log('Downloading AI-enhanced resume...');
      const blob = await ResumeService.downloadResume(aiEnhancedResume.id || (aiEnhancedResume as any)._id);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume-ai-enhanced-${aiEnhancedResume.id || (aiEnhancedResume as any)._id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      console.log('AI-enhanced resume downloaded successfully');

      setIsEnhancingWithAI(false);
      toast.success('✨ AI-enhanced resume created and downloaded successfully!');

      // Refetch history to show both versions
      refetchHistory();

      // Reset to start after a delay
      setTimeout(() => {
        setCurrentStep('start');
        setResumeData(null);
        setCurrentResumeId(null);
      }, 2000);
    } catch (error: any) {
      console.error('Error in AI enhancement workflow:', error);
      setIsEnhancingWithAI(false);

      let errorMessage = 'Failed to enhance resume with AI';
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      toast.error(errorMessage);
    }
  };

  const handleDownloadResume = async (resumeId: string) => {
    try {
      const blob = await ResumeService.downloadResume(resumeId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume-${resumeId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Resume downloaded successfully!');
    } catch (error: any) {
      toast.error(error?.message || 'Failed to download resume');
    }
  };

  const renderContent = () => {
    switch (currentStep) {
      case 'start':
        return (
          <ResumeStartSelection
            onCreateNew={handleCreateNew}
            // onImportResume={handleImportResume} // Commented out for next phase
            recentResumes={historyData?.resumes || []}
            onDownloadResume={handleDownloadResume}
          />
        );

      // Commented out for next phase
      // case 'import':
      //   return (
      //     <ResumeImport
      //       onImportComplete={handleImportComplete}
      //       onBack={handleBackToStart}
      //     />
      //   );

      case 'wizard':
        return (
          <>
            {isEnhancingWithAI && <ResumeAIEnhancementLoader />}
            <ResumeBuilderWizard
              {...(resumeData ? { initialData: resumeData } : {})}
              onComplete={handleWizardComplete}
              onCompleteWithAI={handleWizardCompleteWithAI}
              onBack={handleBackToStart}
              {...(aiStats ? { aiResumeStats: aiStats } : {})}
            />
          </>
        );

      default:
        return null;
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        {currentStep === 'start' && (
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="max-w-7xl mx-auto px-4 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Resume Builder</h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">Create a professional resume in minutes</p>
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
