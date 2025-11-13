import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import { InterviewPractice, InterviewSession, InterviewQuestion } from '@/components/Interview/InterviewPractice';
import { QuestionBank, QuestionCategory, QuestionBank as QuestionBankType } from '@/components/Interview/QuestionBank';
import { PerformanceAnalytics } from '@/components/Interview/PerformanceAnalytics';
import InterviewScheduler from '@/components/interviews/InterviewScheduler';
import { RoleSelectionModal } from '@/components/Interview/RoleSelectionModal';
import { QuestionGenerationModal } from '@/components/Interview/QuestionGenerationModal';
import { QuestionBankDashboard } from '@/components/Interview/QuestionBankDashboard';
import { QuestionBankDetails } from '@/components/Interview/QuestionBankDetails';
import { MyNotes } from '@/components/Interview/MyNotes';
import { ImportantCodingQuestions } from '@/components/Interview/ImportantCodingQuestions';
import InterviewLoading from '@/components/Interview/InterviewLoading';
import QuestionBankLoading from '@/components/Interview/QuestionBankLoading';
import toast from 'react-hot-toast';
import {
  MicrophoneIcon,
  ChartBarIcon,
  CalendarIcon,
  BookOpenIcon,
  PlayIcon,
  PlusIcon,
  StarIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  LightBulbIcon,
} from '@heroicons/react/24/outline';
import {
  useInterviewHistory,
  useInterviewAnalytics,
  useQuestionCategories,
  useStartInterview,
  useSubmitAnswer,
  useEndInterview,
  Interview,
  useQuestionBanks,
  useQuestionBank,
  useCreateQuestionBank,
  useUpdateQuestionBank,
  useDeleteQuestionBank,
  useUpdateQuestion,
  useAllNotes,
} from '@/services';
import { CreateQuestionBankDto, UserQuestionBank } from '@/types/question-bank';

type InterviewTab = 'dashboard' | 'practice' | 'questions' | 'analytics' | 'schedule';
type QuestionSubView = 'dashboard' | 'details' | 'notes' | 'important';

// Enhanced mock data with more realistic interview questions
const mockInterviewSession: InterviewSession = {
  id: '1',
  title: 'Senior Software Engineer - Full Interview Simulation',
  type: 'mock',
  questions: [
    {
      id: '1',
      question: 'Tell me about yourself and walk me through your journey as a software engineer.',
      category: 'general',
      difficulty: 'easy',
      expectedDuration: 120,
      tips: [
        '🎯 Keep it concise (2-3 minutes) and relevant to the role',
        '💼 Focus on your technical skills, key projects, and career progression',
        '✨ End with why you\'re excited about this opportunity',
        '📊 Mention 2-3 key achievements with metrics'
      ],
      keywords: ['experience', 'skills', 'background', 'development', 'passion', 'achievements'],
      sampleAnswer: 'I\'m a software engineer with 5+ years of experience building scalable web applications. I started my career at a startup where I led the development of a React-based platform that grew to 100K+ users...'
    },
    {
      id: '2',
      question: 'Describe a time when you had to debug a critical production issue. How did you approach it?',
      category: 'behavioral',
      difficulty: 'medium',
      expectedDuration: 180,
      tips: [
        '📋 Use the STAR method (Situation, Task, Action, Result)',
        '🔍 Explain your debugging methodology and tools used',
        '⚡ Emphasize quick thinking and problem-solving under pressure',
        '📈 Quantify the impact: downtime prevented, users affected, etc.'
      ],
      keywords: ['problem-solving', 'debugging', 'production', 'critical thinking', 'impact', 'teamwork'],
      sampleAnswer: 'At my previous company, we had a critical API failure affecting 50K users. I immediately checked our monitoring dashboards, identified a memory leak in our Node.js service...'
    },
    {
      id: '3',
      question: 'How would you design a real-time collaborative document editing system like Google Docs?',
      category: 'technical',
      difficulty: 'hard',
      expectedDuration: 300,
      tips: [
        '📝 Start with requirements: functional (editing, real-time sync) and non-functional (latency, consistency)',
        '🏗️ Discuss architecture: WebSockets, operational transformation, CRDT',
        '💾 Database design: document storage, version history, conflict resolution',
        '📊 Scalability: load balancing, caching, CDN for static assets',
        '🔒 Security: authentication, authorization, data encryption'
      ],
      keywords: ['system design', 'scalability', 'real-time', 'architecture', 'performance', 'websockets', 'consistency'],
      sampleAnswer: 'I\'d start by clarifying requirements: number of concurrent users, document size limits, latency requirements. For the architecture, I\'d use WebSockets for real-time communication...'
    },
    {
      id: '4',
      question: 'Explain the difference between SQL and NoSQL databases. When would you choose one over the other?',
      category: 'technical',
      difficulty: 'medium',
      expectedDuration: 180,
      tips: [
        '📊 Compare structure: relational vs document/key-value',
        '⚖️ Discuss trade-offs: ACID vs BASE, consistency vs availability',
        '🎯 Provide real-world use cases for each',
        '💡 Mention specific databases: PostgreSQL, MongoDB, Redis'
      ],
      keywords: ['databases', 'SQL', 'NoSQL', 'architecture', 'trade-offs', 'scalability'],
      sampleAnswer: 'SQL databases like PostgreSQL are relational with strict schemas and ACID guarantees, ideal for financial systems. NoSQL databases like MongoDB offer flexibility and horizontal scaling...'
    },
    {
      id: '5',
      question: 'Tell me about a time you disagreed with a team member or manager. How did you handle it?',
      category: 'behavioral',
      difficulty: 'medium',
      expectedDuration: 180,
      tips: [
        '🤝 Show emotional intelligence and professionalism',
        '💬 Emphasize open communication and active listening',
        '🎯 Focus on finding common ground and data-driven decisions',
        '✅ Highlight positive outcome and what you learned'
      ],
      keywords: ['teamwork', 'communication', 'conflict resolution', 'leadership', 'collaboration'],
      sampleAnswer: 'During a sprint planning, I disagreed with our tech lead about using microservices for a new feature. I scheduled a meeting to discuss concerns, presented data on complexity vs benefits...'
    }
  ],
  duration: 1800,
  currentQuestionIndex: 0,
  responses: [],
  status: 'not-started'
};

const InterviewsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<InterviewTab>('dashboard');
  const [currentSession, setCurrentSession] = useState<InterviewSession | null>(null);
  const [selectedQuestionBank, setSelectedQuestionBank] = useState<QuestionBankType | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState<boolean>(false);
  const [interviewType, setInterviewType] = useState<'practice' | 'mock'>('practice');
  const [isStartingInterview, setIsStartingInterview] = useState<boolean>(false);
  const [selectedRole, setSelectedRole] = useState<string>('');

  // Question Bank states
  const [questionSubView, setQuestionSubView] = useState<QuestionSubView>('dashboard');
  const [isGenerationModalOpen, setIsGenerationModalOpen] = useState<boolean>(false);
  const [selectedBankId, setSelectedBankId] = useState<string | null>(null);
  const [generatingBankData, setGeneratingBankData] = useState<CreateQuestionBankDto | null>(null);

  const queryClient = useQueryClient();

  // API hooks
  const { data: interviewHistory, isLoading: isLoadingHistory } = useInterviewHistory(1, 10);
  const { data: analytics, isLoading: isLoadingAnalytics } = useInterviewAnalytics();
  const { data: questionCategories, isLoading: isLoadingCategories } = useQuestionCategories();
  const startInterviewMutation = useStartInterview();
  const submitAnswerMutation = useSubmitAnswer();
  const endInterviewMutation = useEndInterview();

  // Question Bank API hooks
  const { data: questionBanksData, isLoading: isLoadingBanks } = useQuestionBanks();
  const { data: selectedBank, isLoading: isLoadingBank } = useQuestionBank(selectedBankId || '', !!selectedBankId);
  const { data: allNotes, isLoading: isLoadingNotes } = useAllNotes();
  const createBankMutation = useCreateQuestionBank();
  const updateBankMutation = useUpdateQuestionBank();
  const deleteBankMutation = useDeleteQuestionBank();
  const updateQuestionMutation = useUpdateQuestion();

  const sessions = interviewHistory?.interviews || [];
  const questionBanks = questionBanksData?.banks || [];

  const handleStartPractice = () => {
    setInterviewType('practice');
    setIsRoleModalOpen(true);
  };

  const handleStartMockInterview = () => {
    setInterviewType('mock');
    setIsRoleModalOpen(true);
  };

  const handleRoleSelected = async (role: string, experience: string, difficulty: string) => {
    setIsRoleModalOpen(false);
    setSelectedRole(role);
    setIsStartingInterview(true);

    try {
      const isPractice = interviewType === 'practice';
      const session = await startInterviewMutation.mutateAsync({
        jobRole: role,
        difficulty: difficulty,
        experience: experience,
        categories: ['technical', 'behavioral'],
        questionCount: isPractice ? Math.floor(Math.random() * 4) + 5 : Math.floor(Math.random() * 6) + 15 // 5-8 for practice, 15-20 for mock
      });
      setCurrentSession(session);
      setActiveTab('practice');
      toast.success(`Starting ${isPractice ? 'Quick Practice' : 'Mock Interview'} for ${role} (${experience} level)`);
    } catch (error: any) {
      console.error('Failed to start interview:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to start interview';
      toast.error(errorMessage);
    } finally {
      setIsStartingInterview(false);
      setSelectedRole('');
    }
  };

  const handleQuestionBankSelect = (bank: QuestionBankType) => {
    setSelectedQuestionBank(bank);
    startSessionMutation.mutate({
      title: `${bank.name} Practice`,
      type: 'practice'
    });
  };

  const handleQuestionSelect = (question: InterviewQuestion) => {
    const session: InterviewSession = {
      id: Date.now().toString(),
      title: 'Single Question Practice',
      type: 'practice',
      questions: [question],
      duration: question.expectedDuration,
      currentQuestionIndex: 0,
      responses: [],
      status: 'not-started'
    };
    setCurrentSession(session);
    setActiveTab('practice');
  };

  const handleSessionUpdate = (session: InterviewSession) => {
    console.log('🔴 Parent - Session Update:', {
      currentQuestionIndex: session.currentQuestionIndex,
      totalQuestions: session.questions.length,
      responsesCount: session.responses.length
    });
    setCurrentSession(session);
  };

  const handleSessionComplete = async (session: InterviewSession) => {
    try {
      if (session.id) {
        await endInterviewMutation.mutateAsync(session.id);
      }
      setCurrentSession(null);
      setActiveTab('analytics');
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['interview-history'] });
      queryClient.invalidateQueries({ queryKey: ['interview-analytics'] });
    } catch (error) {
      console.error('Failed to complete interview session:', error);
    }
  };

  // Question Bank Handlers
  const handleCreateQuestionBank = async (data: CreateQuestionBankDto) => {
    try {
      setGeneratingBankData(data);
      setIsGenerationModalOpen(false);
      await createBankMutation.mutateAsync(data);
      setGeneratingBankData(null);
    } catch (error) {
      console.error('Failed to create question bank:', error);
      setGeneratingBankData(null);
    }
  };

  const handleSelectBank = (bank: UserQuestionBank) => {
    setSelectedBankId(bank._id);
    setQuestionSubView('details');
  };

  const handleDeleteBank = async (bankId: string) => {
    try {
      await deleteBankMutation.mutateAsync(bankId);
    } catch (error) {
      console.error('Failed to delete question bank:', error);
    }
  };

  const handleRenameBank = async (bankId: string, newTitle: string) => {
    try {
      await updateBankMutation.mutateAsync({ id: bankId, data: { title: newTitle } });
    } catch (error) {
      console.error('Failed to rename question bank:', error);
    }
  };

  const handleUpdateQuestion = async (questionId: string, updates: any) => {
    if (!selectedBankId) return;
    try {
      await updateQuestionMutation.mutateAsync({
        bankId: selectedBankId,
        data: { questionId, ...updates },
      });
    } catch (error) {
      console.error('Failed to update question:', error);
    }
  };

  const handleBackToDashboard = () => {
    setQuestionSubView('dashboard');
    setSelectedBankId(null);
  };

  const handleNavigateToBank = (bankId: string) => {
    setSelectedBankId(bankId);
    setQuestionSubView('details');
  };

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: StarIcon, description: 'Overview and quick actions' },
    { id: 'practice', name: 'Practice', icon: PlayIcon, description: 'Start interview practice' },
    { id: 'questions', name: 'Questions', icon: BookOpenIcon, description: 'Browse question banks' },
    { id: 'analytics', name: 'Analytics', icon: ChartBarIcon, description: 'Performance insights' },
    { id: 'schedule', name: 'Schedule', icon: CalendarIcon, description: 'Manage interviews' }
  ];

  const DashboardView: React.FC = () => (
    <div className="space-y-6 sm:space-y-8">
      {/* Quick Actions */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-text dark:text-white mb-4 sm:mb-6">Quick Start</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div
            className="group relative bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl border-2 border-gray-100 dark:border-gray-600 p-4 sm:p-6 hover:border-transparent hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
            onClick={handleStartPractice}
          >
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 opacity-0 group-hover:opacity-100 transition-opacity -z-10"></div>

            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center mb-3 sm:mb-4 transform group-hover:scale-110 transition-transform">
              <PlayIcon className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
            </div>

            <h3 className="text-base sm:text-lg md:text-xl font-bold text-text dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
              Quick Practice
            </h3>
            <p className="text-xs sm:text-sm text-text-light dark:text-gray-300 leading-relaxed mb-3 sm:mb-4 line-clamp-2">
              Jump into a 15-minute practice session with 5 curated questions
            </p>

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-light dark:text-gray-400">~15 minutes</span>
              <div className="flex items-center text-primary-600 dark:text-primary-400 font-semibold group-hover:translate-x-1 transition-transform">
                <span className="text-xs sm:text-sm">Start Now</span>
                <PlayIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 ml-1" />
              </div>
            </div>
          </div>

          <div
            className="group relative bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl border-2 border-gray-100 dark:border-gray-600 p-4 sm:p-6 hover:border-transparent hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
            onClick={handleStartMockInterview}
          >
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-secondary-500 to-secondary-600 opacity-0 group-hover:opacity-100 transition-opacity -z-10"></div>

            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 px-2 py-1 bg-secondary-100 dark:bg-secondary-900/30 text-secondary-700 dark:text-secondary-300 rounded-full text-xs font-bold">
              Popular
            </div>

            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-secondary-500 to-secondary-600 rounded-xl flex items-center justify-center mb-3 sm:mb-4 transform group-hover:scale-110 transition-transform">
              <MicrophoneIcon className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
            </div>

            <h3 className="text-base sm:text-lg md:text-xl font-bold text-text dark:text-white mb-2 group-hover:text-secondary-600 dark:group-hover:text-secondary-400 transition-colors">
              Mock Interview
            </h3>
            <p className="text-xs sm:text-sm text-text-light dark:text-gray-300 leading-relaxed mb-3 sm:mb-4 line-clamp-2">
              Experience a complete 45-minute interview with 10 questions
            </p>

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-light dark:text-gray-400">~45 minutes</span>
              <div className="flex items-center text-secondary-600 dark:text-secondary-400 font-semibold group-hover:translate-x-1 transition-transform">
                <span className="text-xs sm:text-sm">Start Now</span>
                <MicrophoneIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 ml-1" />
              </div>
            </div>
          </div>

          <div
            className="group relative bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl border-2 border-gray-100 dark:border-gray-600 p-4 sm:p-6 hover:border-transparent hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
            onClick={() => setActiveTab('questions')}
          >
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-accent-500 to-accent-600 opacity-0 group-hover:opacity-100 transition-opacity -z-10"></div>

            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-accent-500 to-accent-600 rounded-xl flex items-center justify-center mb-3 sm:mb-4 transform group-hover:scale-110 transition-transform">
              <BookOpenIcon className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
            </div>

            <h3 className="text-base sm:text-lg md:text-xl font-bold text-text dark:text-white mb-2 group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors">
              Question Banks
            </h3>
            <p className="text-xs sm:text-sm text-text-light dark:text-gray-300 leading-relaxed mb-3 sm:mb-4 line-clamp-2">
              Explore 500+ curated interview questions by category
            </p>

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-light dark:text-gray-400">500+ questions</span>
              <div className="flex items-center text-accent-600 dark:text-accent-400 font-semibold group-hover:translate-x-1 transition-transform">
                <span className="text-xs sm:text-sm">Browse</span>
                <BookOpenIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 ml-1" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-text dark:text-white">Recent Sessions</h2>
          <button
            onClick={() => setActiveTab('analytics')}
            className="text-xs sm:text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 flex items-center"
          >
            <span className="hidden sm:inline">View all</span>
            <span className="sm:hidden">All</span>
            <ChartBarIcon className="ml-1 h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl border border-gray-100 dark:border-gray-600 p-4 sm:p-6">
          {isLoadingHistory ? (
            <div className="space-y-3 sm:space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse flex items-center space-x-3 sm:space-x-4 p-3 sm:p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="bg-gray-300 dark:bg-gray-600 rounded-xl h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 sm:h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-1/2"></div>
                  </div>
                  <div className="h-3.5 sm:h-4 bg-gray-300 dark:bg-gray-600 rounded w-12 sm:w-16"></div>
                </div>
              ))}
            </div>
          ) : sessions.length > 0 ? (
            <div className="space-y-3 sm:space-y-4">
              {sessions.slice(0, 5).map((session) => {
                const statusColors = {
                  completed: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400',
                  'in-progress': 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
                  scheduled: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                };

                return (
                  <div key={session.id} className="flex items-center space-x-3 sm:space-x-4 p-3 sm:p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl transition-colors group">
                    <div className={`rounded-xl p-2 sm:p-3 flex-shrink-0 ${statusColors[session.status] || statusColors.scheduled}`}>
                      {session.status === 'completed' ? (
                        <CheckCircleIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                      ) : session.status === 'in-progress' ? (
                        <PlayIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                      ) : (
                        <CalendarIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm sm:text-base text-text dark:text-white mb-1 truncate">{session.jobRole || 'Software Engineer'} Interview</p>
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-text-light dark:text-gray-400">
                        {session.status === 'completed' && session.score && (
                          <span className="font-semibold text-cyan-600 dark:text-cyan-400">Score: {session.score}%</span>
                        )}
                        <span className="hidden sm:inline">{new Date(session.createdAt).toLocaleDateString()}</span>
                        <span className="sm:hidden">{new Date(session.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full text-xs font-medium">
                          {session.difficulty || 'Intermediate'}
                        </span>
                      </div>
                    </div>
                    <button className="btn-ghost text-xs sm:text-sm px-2 sm:px-3 py-1.5 sm:py-2 group-hover:translate-x-1 transition-transform hidden sm:block">
                      {session.status === 'completed' ? 'View' :
                       session.status === 'in-progress' ? 'Continue' : 'Prepare'}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-br from-secondary-100 to-accent-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <MicrophoneIcon className="h-8 w-8 text-secondary-600" />
              </div>
              <p className="text-text font-semibold mb-2">No sessions yet</p>
              <p className="text-text-light mb-4">Start your first interview practice to see your progress here</p>
              <button onClick={handleStartPractice} className="btn-primary">
                Start Practice
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Performance Stats */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-text dark:text-white mb-4 sm:mb-6">Your Performance</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
          {isLoadingAnalytics ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-600 p-4 sm:p-6 text-center animate-pulse">
                <div className="h-6 sm:h-8 bg-gray-300 dark:bg-gray-600 rounded mb-2 mx-auto w-12 sm:w-16"></div>
                <div className="h-3 sm:h-4 bg-gray-300 dark:bg-gray-600 rounded mx-auto w-20 sm:w-24"></div>
              </div>
            ))
          ) : (
            <>
              <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl border border-gray-100 dark:border-gray-600 p-4 sm:p-6 hover:shadow-lg transition-all">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-100 dark:bg-primary-500/10 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                  <CheckCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-text dark:text-white mb-1">
                  {analytics?.totalInterviews || 0}
                </div>
                <div className="text-xs sm:text-sm text-text-light dark:text-gray-400">Total Interviews</div>
              </div>

              <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl border border-gray-100 dark:border-gray-600 p-4 sm:p-6 hover:shadow-lg transition-all">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-cyan-100 dark:bg-cyan-500/10 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                  <CheckCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-text dark:text-white mb-1">
                  {analytics?.completedInterviews || 0}
                </div>
                <div className="text-xs sm:text-sm text-text-light dark:text-gray-400">Completed</div>
              </div>

              <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl border border-gray-100 dark:border-gray-600 p-4 sm:p-6 hover:shadow-lg transition-all">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-yellow-100 dark:bg-yellow-500/10 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                  <StarIcon className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-text dark:text-white mb-1">
                  {analytics?.averageScore ? `${analytics.averageScore}%` : '0%'}
                </div>
                <div className="text-xs sm:text-sm text-text-light dark:text-gray-400">Average Score</div>
              </div>

              <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl border border-gray-100 dark:border-gray-600 p-4 sm:p-6 hover:shadow-lg transition-all">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-accent-100 dark:bg-accent-500/10 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                  <BookOpenIcon className="h-5 w-5 sm:h-6 sm:w-6 text-accent-600 dark:text-accent-400" />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-text dark:text-white mb-1">
                  {analytics?.totalQuestions || 0}
                </div>
                <div className="text-xs sm:text-sm text-text-light dark:text-gray-400">Questions Answered</div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-white to-accent-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
        {/* Header */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-4 sm:py-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 sm:space-x-3 mb-2 sm:mb-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-secondary-500 to-accent-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <MicrophoneIcon className="h-5 w-5 sm:h-7 sm:w-7 text-white" />
                    </div>
                    <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 dark:text-white">
                      <span className="bg-gradient-to-r from-secondary-600 to-accent-600 bg-clip-text text-transparent dark:from-secondary-400 dark:to-accent-400">Interview</span>{' '}
                      <span className="text-accent-600 dark:text-accent-400">Practice</span>
                    </h1>
                  </div>
                  <p className="text-xs sm:text-sm lg:text-base text-text-light dark:text-gray-400 pr-2">
                    Master your interview skills with AI-powered practice
                  </p>
                </div>
                <button
                  onClick={handleStartPractice}
                  className="btn-primary flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base w-full sm:w-auto"
                >
                  <PlayIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Start Practice</span>
                </button>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-0.5 sm:gap-1 md:gap-2 overflow-x-auto pb-px scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as InterviewTab)}
                    className={`group relative flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 md:gap-2 px-2 sm:px-3 md:px-6 py-1.5 sm:py-2 md:py-3 rounded-t-xl font-semibold whitespace-nowrap transition-all flex-shrink-0 min-w-[60px] sm:min-w-0 ${
                      isActive
                        ? 'bg-white dark:bg-gray-800 text-secondary-600 dark:text-secondary-400 shadow-md'
                        : 'text-text-light dark:text-gray-400 hover:text-text dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-gray-800/50'
                    }`}
                  >
                    <Icon className={`h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5 flex-shrink-0 ${isActive ? 'text-secondary-600 dark:text-secondary-400' : ''}`} />
                    <span className="text-[9px] sm:text-xs md:text-sm leading-tight">{tab.name}</span>
                    {isActive && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 sm:h-1 bg-gradient-to-r from-secondary-500 to-accent-500 rounded-t-full"></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
          <div className="min-h-[400px] sm:min-h-[600px]">
            {activeTab === 'dashboard' && <DashboardView />}

          {activeTab === 'practice' && currentSession && (
            <InterviewPractice
              session={currentSession}
              onSessionUpdate={handleSessionUpdate}
              onComplete={handleSessionComplete}
              onSubmitAnswer={submitAnswerMutation.mutateAsync}
              enableRecording={true}
              enableAIFeedback={true}
              isSubmitting={submitAnswerMutation.isPending}
              onExit={() => {
                setCurrentSession(null);
                setActiveTab('dashboard');
              }}
            />
          )}

          {activeTab === 'practice' && !currentSession && (
            <div className="text-center py-12">
              <PlayIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Session</h3>
              <p className="text-gray-600 mb-4">Start a practice session to begin.</p>
              <button
                onClick={handleStartPractice}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
              >
                <PlayIcon className="h-4 w-4 mr-2" />
                Start Practice
              </button>
            </div>
          )}

          {activeTab === 'questions' && (
            <div className="space-y-6">
              {/* Sub-navigation for Questions */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setQuestionSubView('dashboard')}
                  className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all flex items-center space-x-2 ${
                    questionSubView === 'dashboard'
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  <BookOpenIcon className="h-4 w-4" />
                  <span>My Banks</span>
                </button>
                <button
                  onClick={() => setQuestionSubView('notes')}
                  className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all flex items-center space-x-2 ${
                    questionSubView === 'notes'
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  <DocumentTextIcon className="h-4 w-4" />
                  <span>My Notes</span>
                </button>
                <button
                  onClick={() => setQuestionSubView('important')}
                  className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all flex items-center space-x-2 ${
                    questionSubView === 'important'
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  <LightBulbIcon className="h-4 w-4" />
                  <span>Important Questions</span>
                </button>
              </div>

              {/* Sub-view Content */}
              {questionSubView === 'dashboard' && (
                <QuestionBankDashboard
                  banks={questionBanks}
                  isLoading={isLoadingBanks}
                  onCreateNew={() => setIsGenerationModalOpen(true)}
                  onSelectBank={handleSelectBank}
                  onDeleteBank={handleDeleteBank}
                  onRenameBank={handleRenameBank}
                />
              )}

              {questionSubView === 'details' && selectedBank && (
                <QuestionBankDetails
                  bank={selectedBank}
                  onBack={handleBackToDashboard}
                  onUpdateQuestion={handleUpdateQuestion}
                />
              )}

              {questionSubView === 'notes' && (
                <MyNotes
                  notes={allNotes || []}
                  isLoading={isLoadingNotes}
                  onBack={handleBackToDashboard}
                  onNavigateToBank={handleNavigateToBank}
                />
              )}

              {questionSubView === 'important' && (
                <ImportantCodingQuestions onBack={handleBackToDashboard} />
              )}
            </div>
          )}

          {activeTab === 'analytics' && (
            <PerformanceAnalytics
              analytics={analytics}
              isLoading={isLoadingAnalytics}
              sessions={sessions}
            />
          )}

          {activeTab === 'schedule' && <InterviewScheduler />}
          </div>
        </div>
      </div>

      {/* Role Selection Modal */}
      <RoleSelectionModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        onSelectRole={handleRoleSelected}
        interviewType={interviewType}
      />

      {/* Question Generation Modal */}
      <QuestionGenerationModal
        isOpen={isGenerationModalOpen}
        onClose={() => setIsGenerationModalOpen(false)}
        onGenerate={handleCreateQuestionBank}
        isGenerating={createBankMutation.isPending}
      />

      {/* Interview Loading */}
      {isStartingInterview && (
        <InterviewLoading
          type={interviewType}
          role={selectedRole}
        />
      )}

      {/* Question Bank Loading */}
      {generatingBankData && (
        <QuestionBankLoading
          questionType={generatingBankData.questionType}
          questionCount={generatingBankData.questionCount}
          jobRole={generatingBankData.jobRole}
          customTopic={generatingBankData.customTopic}
        />
      )}
    </ProtectedRoute>
  );
};

export default InterviewsPage;
