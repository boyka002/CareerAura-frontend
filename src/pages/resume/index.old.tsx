import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import { ResumeUpload } from '@/components/Resume/ResumeUpload';
import { ResumeAnalysis, ResumeAnalysisData } from '@/components/Resume/ResumeAnalysis';
import { ResumeBuilder, ResumeData } from '@/components/Resume/ResumeBuilder';
import { ResumeTemplates } from '@/components/Resume/ResumeTemplates';
import {
  DocumentTextIcon,
  CloudArrowUpIcon,
  ChartBarIcon,
  PencilSquareIcon,
  SwatchIcon,
  DocumentArrowDownIcon
} from '@heroicons/react/24/outline';
import {
  useResumeHistory,
  useUploadResume,
  useAnalyzeResume,
  useDeleteResume,
  useUpdateResumeContent,
  useUpdateResumeTemplate,
  useExportResume,
  useDownloadResume,
  Resume
} from '@/services';
import { toast } from 'react-hot-toast';

type ResumeTab = 'upload' | 'analyze' | 'build' | 'templates' | 'export';

// Enhanced mock data with more realistic details
const mockAnalysisData: ResumeAnalysisData = {
  score: {
    overall: 87,
    categories: {
      content: 92,
      formatting: 85,
      keywords: 78,
      experience: 95,
      education: 88,
      skills: 82
    }
  },
  strengths: [
    '🎯 Strong technical skills section with 15+ relevant technologies and frameworks',
    '📊 Excellent use of quantifiable achievements - 8 out of 10 bullet points include metrics',
    '🏆 Well-structured work experience showing clear career progression and impact',
    '✨ Professional summary effectively highlights 5+ years of experience and key qualifications',
    '🎓 Education section includes relevant certifications and coursework',
    '💼 Clear demonstration of leadership and team collaboration skills'
  ],
  improvements: [
    '🔑 Add 5-7 more industry-specific keywords to improve ATS compatibility by 15%',
    '📈 Include ROI metrics in 2 more project descriptions to strengthen impact',
    '🚀 Consider adding a dedicated "Key Projects" section to showcase technical depth',
    '🎨 Optimize formatting with consistent bullet styles and better spacing',
    '🌟 Add links to GitHub, LinkedIn, and portfolio for better online presence',
    '📝 Expand on soft skills with specific examples of leadership and communication'
  ],
  keywords: {
    found: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'Git', 'Agile', 'REST APIs', 'MongoDB', 'Express.js', 'HTML/CSS', 'Redux'],
    missing: ['TypeScript', 'AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Microservices', 'GraphQL', 'Jest', 'Next.js'],
    suggestions: ['Machine Learning', 'Cloud Architecture', 'DevOps', 'System Design', 'API Development', 'Performance Optimization', 'Security Best Practices']
  },
  sections: [
    { name: 'Contact Information', status: 'complete', feedback: '✅ All required contact details present. Consider adding LinkedIn and GitHub links.' },
    { name: 'Professional Summary', status: 'complete', feedback: '✅ Strong 4-line summary effectively highlighting 5+ years experience and key achievements.' },
    { name: 'Work Experience', status: 'complete', feedback: '✅ Excellent section with 3 positions showing clear progression. 80% of bullets include metrics.' },
    { name: 'Education', status: 'complete', feedback: '✅ Complete with degree, institution, and graduation year. Includes relevant coursework.' },
    { name: 'Skills', status: 'incomplete', feedback: '⚠️ Good technical skills list. Consider organizing by category (Languages, Frameworks, Tools, Soft Skills).' },
    { name: 'Projects', status: 'missing', feedback: '❌ Adding 2-3 key projects would significantly strengthen your technical profile and demonstrate hands-on experience.' },
    { name: 'Certifications', status: 'incomplete', feedback: '⚠️ AWS certification mentioned but could be more prominent. Consider adding completion dates.' }
  ],
  recommendations: [
    {
      priority: 'high',
      title: 'Boost ATS Score by 15% - Add Critical Keywords',
      description: 'Your resume is missing 9 high-impact keywords that appear in 80% of job postings for Senior Software Engineer roles. Adding these could significantly improve your ATS pass rate.',
      action: 'Naturally incorporate: TypeScript (3x), AWS/Cloud (2x), Docker/Kubernetes (2x), CI/CD (1x), and Microservices (1x) into your experience descriptions and skills section. Focus on actual experience with these technologies.'
    },
    {
      priority: 'high',
      title: 'Add Projects Section - Stand Out from 70% of Candidates',
      description: 'Only 30% of resumes include a dedicated projects section, but it\'s one of the most impactful additions for technical roles. This demonstrates hands-on experience and passion.',
      action: 'Add 2-3 impressive projects with: project name, tech stack, brief description (1-2 lines), and quantifiable impact. Include GitHub links if available. Example: "E-commerce Platform - Built with React, Node.js, MongoDB. Handles 10K+ daily users with 99.9% uptime."'
    },
    {
      priority: 'medium',
      title: 'Enhance 3 Bullet Points with ROI Metrics',
      description: 'Your resume already has good metrics, but 3 accomplishments could be even more impactful with specific ROI, time savings, or business impact numbers.',
      action: 'Transform generic statements into powerful metrics: "Improved performance" → "Reduced page load time by 40%, increasing user engagement by 25%". "Led team project" → "Led 5-person team to deliver project 2 weeks ahead of schedule, saving $50K in costs."'
    },
    {
      priority: 'medium',
      title: 'Optimize for Visual Scanning - Improve Readability by 30%',
      description: 'Recruiters spend an average of 6-7 seconds on initial resume scan. Better formatting helps them quickly identify your key qualifications.',
      action: 'Use consistent bullet styles, add strategic white space between sections, bold key achievements and technologies, and ensure section headers are clearly distinguished. Consider using a subtle color accent for headers.'
    },
    {
      priority: 'low',
      title: 'Add Online Presence Links',
      description: 'Resumes with LinkedIn and GitHub links receive 30% more interview callbacks for technical roles.',
      action: 'Add clickable links to: LinkedIn profile (ensure it\'s updated), GitHub (pin your best 3-4 repos), personal portfolio/website if available. Place these prominently in your contact section.'
    }
  ]
};

const ResumePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ResumeTab>('upload');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [currentResumeId, setCurrentResumeId] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('modern-professional');
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);

  const queryClient = useQueryClient();

  // API hooks
  const { data: resumeHistory, isLoading: isLoadingHistory } = useResumeHistory(1, 10);
  const uploadResumeMutation = useUploadResume();
  const analyzeResumeMutation = useAnalyzeResume();
  const deleteResumeMutation = useDeleteResume();
  const updateResumeContentMutation = useUpdateResumeContent();
  const updateResumeTemplateMutation = useUpdateResumeTemplate();
  const exportResumeMutation = useExportResume();
  const downloadResumeMutation = useDownloadResume();

  // Ensure there is a resume ID by creating a lightweight draft upload if missing
  const createDraftPdfFile = (): File => {
    const pdfContent = '%PDF-1.3\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF';
    return new File([pdfContent], 'draft.pdf', { type: 'application/pdf' });
  };

  const ensureResumeId = async (): Promise<string> => {
    if (currentResumeId) return currentResumeId;
    try {
      const draftFile = createDraftPdfFile();
      const uploaded = await uploadResumeMutation.mutateAsync(draftFile);
      setCurrentResumeId(uploaded.id);
      return uploaded.id;
    } catch (e: any) {
      console.error('Failed to create draft resume:', e);
      const msg = e?.response?.data?.message || e?.message || 'Could not create a draft resume. Please upload a resume file first.';
      toast.error(msg);
      throw e;
    }
  };

  // Get current resume data if we have an ID
  const currentResume = resumeHistory?.resumes.find(r => r.id === currentResumeId);
  const analysisData = currentResume?.analysis || currentResume?.analysisResult;
  const isAnalyzing = analyzeResumeMutation.isPending;

  // Transform backend analysis data to component format
  const transformedAnalysisData: ResumeAnalysisData | null = analysisData ? {
    score: {
      overall: analysisData.score || 0,
      categories: {
        content: analysisData.categoryScores?.content || analysisData.score || 0,
        formatting: analysisData.categoryScores?.formatting || analysisData.score || 0,
        keywords: analysisData.categoryScores?.keywords || analysisData.atsCompatibility || 0,
        experience: analysisData.categoryScores?.experience || analysisData.score || 0,
        education: analysisData.categoryScores?.education || analysisData.score || 0,
        skills: analysisData.categoryScores?.skills || analysisData.score || 0
      }
    },
    strengths: analysisData.strengths || [],
    improvements: analysisData.weaknesses || analysisData.suggestions || [],
    keywords: {
      found: analysisData.keywordAnalysis?.found || analysisData.keywords || [],
      missing: analysisData.keywordAnalysis?.missing || [],
      suggestions: analysisData.keywordAnalysis?.suggestions || []
    },
    sections: analysisData.sectionFeedback || [],
    recommendations: analysisData.recommendations || []
  } : null;

  const handleFileUpload = async (file: File, text: string) => {
    setUploadedFile(file);
    try {
      const uploadedResume = await uploadResumeMutation.mutateAsync(file);
      setCurrentResumeId(uploadedResume.id);
      setActiveTab('analyze');
    } catch (error) {
      console.error('Failed to upload resume:', error);
    }
  };

  const handleFileRemove = (fileId: string) => {
    if (fileId && fileId !== 'temp') {
      deleteResumeMutation.mutate(fileId, {
        onSuccess: () => {
          // Clear current resume if it was deleted
          if (currentResumeId === fileId) {
            setCurrentResumeId(null);
            setUploadedFile(null);
          }
        }
      });
    } else {
      setUploadedFile(null);
      setCurrentResumeId(null);
    }
  };

  const handleAnalyzeResume = async (jobDescription?: string, targetRole?: string) => {
    if (!currentResumeId) return;

    try {
      await analyzeResumeMutation.mutateAsync({
        resumeId: currentResumeId,
        jobDescription,
        targetRole,
      });
    } catch (error) {
      console.error('Failed to analyze resume:', error);
    }
  };

  const handleResumeSave = async (data: ResumeData) => {
    console.log('handleResumeSave called with:', data);
    setResumeData(data);
    try {
      const id = await ensureResumeId();
      await updateResumeContentMutation.mutateAsync({ id, content: data });
      toast.success('Resume saved successfully!');
    } catch (e) {
      console.error('Failed to save resume content', e);
      toast.error('Failed to save resume');
    }
  };

  const handleSaveDraft = async (data: Partial<ResumeData>) => {
    console.log('handleSaveDraft called with:', data);
    setResumeData(data as ResumeData);
    try {
      const id = await ensureResumeId();
      await updateResumeContentMutation.mutateAsync({ id, content: data });
      toast.success('Draft saved successfully!');
    } catch (e) {
      console.error('Failed to save draft', e);
      toast.error('Failed to save draft');
    }
  };

  const handleResumePreview = async (data: ResumeData) => {
    console.log('handleResumePreview called');
    setResumeData(data);
    try {
      const id = await ensureResumeId();
      await updateResumeContentMutation.mutateAsync({ id, content: data });
    } catch (e) {
      console.warn('Proceeding to templates without saving due to error creating draft:', e);
    }
    setActiveTab('templates');
  };

  const handleTemplateSelect = async (templateId: string, options?: any) => {
    console.log('handleTemplateSelect called with:', templateId, options);
    setSelectedTemplate(templateId);
    try {
      const id = await ensureResumeId();
      const templateData: any = { id: templateId };
      if (options) {
        templateData.options = options; // colors, typography, layout
      }
      updateResumeTemplateMutation.mutate({ id, template: templateData });
      toast.success('Template saved!');
    } catch (e) {
      console.error('Failed to save template', e);
      toast.error('Failed to save template');
    }
  };

  const handleExport = async () => {
    console.log('=== EXPORT STARTED ===');
    console.log('Current Resume ID:', currentResumeId);
    console.log('Resume Data (may be null after refresh):', resumeData);

    const loadingToast = toast.loading('Generating PDF...');

    try {
      const id = await ensureResumeId();

      console.log('Step 1: Calling exportResume API for ID:', id);
      const exportResult = await exportResumeMutation.mutateAsync(id);
      console.log('Export result:', exportResult);

      console.log('Step 2: Calling downloadResume API for ID:', id);
      await downloadResumeMutation.mutateAsync(id);
      console.log('Download completed');

      toast.dismiss(loadingToast);
      toast.success('Resume exported successfully!');
      console.log('=== EXPORT COMPLETED ===');
    } catch (error: any) {
      toast.dismiss(loadingToast);
      console.error('=== EXPORT FAILED ===');
      console.error('Error details:', error);
      console.error('Error response:', error?.response);
      console.error('Error message:', error?.message);

      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to export resume';
      toast.error(errorMessage);
    }
  };

  const tabs = [
    { id: 'upload', name: 'Upload', icon: CloudArrowUpIcon, description: 'Upload your existing resume' },
    { id: 'analyze', name: 'Analyze', icon: ChartBarIcon, description: 'Get AI-powered feedback', disabled: !currentResumeId },
    { id: 'build', name: 'Build', icon: PencilSquareIcon, description: 'Create or edit your resume' },
    { id: 'templates', name: 'Templates', icon: SwatchIcon, description: 'Choose a professional template' },
    { id: 'export', name: 'Export', icon: DocumentArrowDownIcon, description: 'Download your resume', disabled: false }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'upload':
        return (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <DocumentTextIcon className="mx-auto h-12 w-12 text-primary-600 mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Your Resume</h2>
              <p className="text-gray-600">
                Upload your existing resume to get started with AI-powered analysis and improvements.
              </p>
            </div>

            <ResumeUpload
              onFileUpload={handleFileUpload}
              onFileRemove={handleFileRemove}
              maxFiles={1}
              isUploading={uploadResumeMutation.isPending}
            />

            {/* Resume History - Last 3 Analyzed Resumes */}
            {resumeHistory && resumeHistory.resumes.length > 0 && (
              <div className="mt-8 bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Resume Analysis</h3>
                  <span className="text-sm text-gray-500">Last 3 resumes</span>
                </div>
                <div className="space-y-4">
                  {resumeHistory.resumes.slice(0, 3).map((resume) => {
                    const analysis = resume.analysis || resume.analysisResult;
                    const score = analysis?.overallScore || analysis?.score || 0;

                    return (
                      <div key={resume.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-start space-x-3 flex-1">
                            <DocumentTextIcon className="h-6 w-6 text-gray-400 flex-shrink-0 mt-1" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-gray-900 truncate">{resume.fileName}</p>
                              <p className="text-xs text-gray-500 mt-1">
                                {new Date(resume.createdAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          </div>

                          {/* Score Badge */}
                          {resume.status === 'completed' && score > 0 && (
                            <div className="flex-shrink-0 ml-3">
                              <div className={`px-3 py-1 rounded-full text-sm font-bold ${
                                score >= 80 ? 'bg-green-100 text-green-700' :
                                score >= 60 ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {score}/100
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center space-x-2 mb-3">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            resume.status === 'completed' ? 'bg-green-100 text-green-800' :
                            resume.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                            resume.status === 'failed' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {resume.status === 'completed' ? '✓ Analyzed' :
                             resume.status === 'processing' ? '⏳ Processing' :
                             resume.status === 'failed' ? '✗ Failed' :
                             '⏸ Pending'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {(resume.fileSize / 1024).toFixed(1)} KB
                          </span>
                        </div>

                        {/* Analysis Preview */}
                        {resume.status === 'completed' && analysis && (
                          <div className="bg-gray-50 rounded-md p-3 mb-3">
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              {analysis.strengths && analysis.strengths.length > 0 && (
                                <div>
                                  <span className="font-medium text-green-700">✓ Strengths:</span>
                                  <span className="text-gray-600 ml-1">{analysis.strengths.length}</span>
                                </div>
                              )}
                              {(analysis.improvements || analysis.suggestions || analysis.weaknesses) && (
                                <div>
                                  <span className="font-medium text-orange-700">⚠ Improvements:</span>
                                  <span className="text-gray-600 ml-1">
                                    {(analysis.improvements?.length || analysis.suggestions?.length || analysis.weaknesses?.length || 0)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex items-center space-x-2">
                          {resume.status === 'completed' && (
                            <button
                              onClick={() => {
                                setCurrentResumeId(resume.id);
                                setActiveTab('analyze');
                              }}
                              className="flex-1 px-3 py-2 bg-primary-600 text-white text-sm font-medium rounded-md hover:bg-primary-700 transition-colors"
                            >
                              View Full Analysis
                            </button>
                          )}
                          {resume.status === 'pending' && (
                            <button
                              onClick={() => {
                                setCurrentResumeId(resume.id);
                                setActiveTab('analyze');
                              }}
                              className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
                            >
                              Analyze Now
                            </button>
                          )}
                          <button
                            onClick={() => handleFileRemove(resume.id)}
                            className="px-3 py-2 border border-red-300 text-red-600 text-sm font-medium rounded-md hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={deleteResumeMutation.isPending}
                          >
                            {deleteResumeMutation.isPending ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {isLoadingHistory && (
              <div className="mt-8 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <p className="mt-2 text-sm text-gray-600">Loading resume history...</p>
              </div>
            )}
          </div>
        );

      case 'analyze':
        return (
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <ChartBarIcon className="mx-auto h-12 w-12 text-primary-600 mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Resume Analysis</h2>
              <p className="text-gray-600">
                AI-powered insights to help you improve your resume and increase your chances of getting hired.
              </p>
            </div>

            <ResumeAnalysis
              analysis={transformedAnalysisData!}
              isLoading={isAnalyzing}
              onAnalyze={handleAnalyzeResume}
              resumeId={currentResumeId}
            />
          </div>
        );

      case 'build':
        return (
          <div className="h-full">
            <div className="text-center mb-6">
              <PencilSquareIcon className="mx-auto h-12 w-12 text-primary-600 mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Resume Builder</h2>
              <p className="text-gray-600">
                Create or edit your resume with our intuitive builder and real-time preview.
              </p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 h-full">
              <ResumeBuilder
                initialData={resumeData || undefined}
                onSave={handleResumeSave}
                onSaveDraft={handleSaveDraft}
                onPreview={handleResumePreview}
                isLoading={updateResumeContentMutation.isPending}
              />
            </div>
          </div>
        );

      case 'templates':
        return (
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <SwatchIcon className="mx-auto h-12 w-12 text-primary-600 mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose a Template</h2>
              <p className="text-gray-600">
                Select from our collection of professional resume templates designed to impress employers.
              </p>
            </div>

            <ResumeTemplates
              selectedTemplate={selectedTemplate}
              onTemplateSelect={handleTemplateSelect}
              resumeData={resumeData || undefined}
            />
          </div>
        );

      case 'export':
        return (
          <div className="max-w-4xl mx-auto text-center">
            <DocumentArrowDownIcon className="mx-auto h-12 w-12 text-primary-600 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Export Your Resume</h2>
            <p className="text-gray-600 mb-8">
              Download your resume in various formats optimized for different use cases.
            </p>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">PDF Format</h3>
                <p className="text-gray-600 mb-4">Perfect for email attachments and online applications</p>
                <button
                  className="w-full bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleExport}
                  disabled={exportResumeMutation.isPending || downloadResumeMutation.isPending}
                >
                  {(exportResumeMutation.isPending || downloadResumeMutation.isPending) ? 'Generating PDF...' : 'Download PDF'}
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6 opacity-60">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Word Format</h3>
                <p className="text-gray-600 mb-4">Editable format for further customization</p>
                <button className="w-full bg-gray-200 text-gray-500 px-4 py-2 rounded-md cursor-not-allowed" disabled title="Coming soon">
                  Download DOCX (Coming soon)
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6 opacity-60">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Plain Text</h3>
                <p className="text-gray-600 mb-4">ATS-friendly format for online forms</p>
                <button className="w-full bg-gray-200 text-gray-500 px-4 py-2 rounded-md cursor-not-allowed" disabled title="Coming soon">
                  Download TXT (Coming soon)
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-8">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                      <DocumentTextIcon className="h-7 w-7 text-white" />
                    </div>
                    <h1 className="text-4xl font-extrabold gradient-text">Resume Builder</h1>
                  </div>
                  <p className="text-lg text-text-light">
                    Create, analyze, and optimize your professional resume with AI-powered insights
                  </p>
                </div>
                {currentResumeId && (
                  <div className="hidden md:flex items-center space-x-3">
                    <div className="text-right">
                      <p className="text-sm text-text-light">Current Score</p>
                      <p className="text-3xl font-extrabold gradient-text">
                        {transformedAnalysisData?.score.overall || currentResume?.analysis?.overallScore || mockAnalysisData.score.overall}/100
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex space-x-2 overflow-x-auto pb-px">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                const isDisabled = tab.disabled;

                return (
                  <button
                    key={tab.id}
                    onClick={() => !isDisabled && setActiveTab(tab.id as ResumeTab)}
                    disabled={isDisabled}
                    className={`group relative flex items-center space-x-2 px-6 py-3 rounded-t-xl font-semibold text-sm whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-white text-primary-600 shadow-md'
                        : isDisabled
                        ? 'text-gray-400 cursor-not-allowed'
                        : 'text-text-light hover:text-text hover:bg-white/50'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${isActive ? 'text-primary-600' : ''}`} />
                    <span>{tab.name}</span>
                    {isActive && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-t-full"></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderTabContent()}
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default ResumePage;
