// User and Authentication Types
export type PlanType = 'free' | 'pro' | 'enterprise';

export interface Feature {
  id: string;
  name: string;
  enabled: boolean;
  limit?: number;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  resumeCredits: number;
  interviewCredits: number;
  plan: PlanType;
  features: Feature[];
  createdAt: string;
  lastActive: string;
}

export interface AuthSyncRequest {
  username: string;
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
}

export interface AuthSyncResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    firebaseUid: string;
    email: string;
    username: string;
    firstName?: string;
    lastName?: string;
    profilePicture?: string;
    tier: 'free' | 'premium';
    resumeCredits: number;
    interviewCredits: number;
    subscriptionPlan?: string;
    subscriptionExpiry?: Date;
    isActive: boolean;
    isNewUser: boolean;
  };
}

// Resume Analysis Types
export type SuggestionCategory = 'content' | 'format' | 'keywords' | 'skills';
export type SuggestionPriority = 'high' | 'medium' | 'low';
export type AnalysisModel = 'default' | 'advanced';

export interface Suggestion {
  category: SuggestionCategory;
  priority: SuggestionPriority;
  text: string;
  impact: number;
}

export interface ResumeUploadRequest {
  file: File;
  metadata?: Record<string, any>;
}

export interface ResumeUploadResponse {
  resumeId: string;
  filename: string;
  uploadedAt: string;
}

export interface ResumeAnalysisRequest {
  resumeId: string;
  model?: AnalysisModel;
}

export interface ResumeAnalysisResponse {
  score: number;
  suggestions: Suggestion[];
  creditsLeft: number;
  analysisId: string;
}

export interface Analysis {
  id: string;
  resumeId: string;
  score: number;
  suggestions: Suggestion[];
  analyzedAt: string;
  model: AnalysisModel;
}

export interface ResumeHistoryResponse {
  analyses: Analysis[];
  total: number;
}

// Portfolio Types
export interface Skill {
  id: string;
  name: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  imageUrl?: string;
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  completedAt: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  description: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'internship';
}

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
  website?: string;
  email?: string;
}

export type PortfolioTheme = 'light' | 'dark' | 'gradient';

export interface Portfolio {
  id: string;
  username: string;
  displayName: string;
  about: string;
  skills: Skill[];
  projects: Project[];
  experience: Experience[];
  social: SocialLinks;
  theme: PortfolioTheme;
  isPublic: boolean;
  viewCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type PortfolioData = Omit<Portfolio, 'id' | 'viewCount' | 'createdAt' | 'updatedAt'>;

// Interview Types
export type InterviewDifficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  text: string;
  category: string;
  difficulty: InterviewDifficulty;
  timeLimit?: number;
  hints?: string[];
}

export interface InterviewStartRequest {
  role: string;
  difficulty: InterviewDifficulty;
}

export interface InterviewStartResponse {
  sessionId: string;
  questions: Question[];
  timeLimit: number;
}

export interface InterviewAnswerRequest {
  sessionId: string;
  questionId: string;
  answer: string;
}

export interface InterviewAnswerResponse {
  feedback: string;
  score: number;
  nextQuestion?: Question;
}

export interface InterviewSession {
  id: string;
  role: string;
  difficulty: InterviewDifficulty;
  questions: Question[];
  answers: Array<{
    questionId: string;
    answer: string;
    score: number;
    feedback: string;
  }>;
  totalScore: number;
  startedAt: string;
  completedAt?: string;
  status: 'active' | 'completed' | 'abandoned';
}

// Job Tracker Types
export type JobStatus = 'applied' | 'interviewing' | 'offer' | 'rejected';
export type JobType = 'remote' | 'hybrid' | 'onsite';

export interface SalaryRange {
  min: number;
  max: number;
  currency: string;
}

export interface Job {
  id: string;
  company: string;
  position: string;
  status: JobStatus;
  appliedDate: string;
  notes: string;
  salary?: SalaryRange;
  location: string;
  type: JobType;
  jobUrl?: string;
  contactPerson?: string;
  nextFollowUp?: string;
  createdAt: string;
  updatedAt: string;
}

export type JobData = Omit<Job, 'id' | 'createdAt' | 'updatedAt'>;

export interface JobsResponse {
  jobs: Job[];
  categories: string[];
  total: number;
}

// Common API Types
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FilterParams {
  search?: string;
  category?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface SignupFormData {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
  acceptTerms: boolean;
}

export interface ResetPasswordFormData {
  email: string;
}

// UI Component Types
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

// Error Types
export interface AppError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: any;
}

// Loading States
export interface LoadingState {
  isLoading: boolean;
  error?: AppError | null;
}

// Theme Types
export interface ThemeConfig {
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  borderRadius: string;
}
