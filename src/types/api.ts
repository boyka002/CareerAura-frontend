// Common API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}

// User Types
export interface User {
  id: string;
  firebaseUid: string;
  email: string;
  username: string;
  displayName: string;
  photoURL?: string;
  bio?: string;
  location?: string;
  website?: string;
  resumeCredits: number;
  interviewCredits: number;
  subscriptionPlan?: 'free' | 'pro' | 'enterprise' | 'premium';
  subscriptionStatus?: 'active' | 'inactive' | 'cancelled';
  tier: 'free' | 'pro' | 'enterprise' | 'premium';
  features: UserFeature[];
  createdAt: string;
  updatedAt: string;
  lastActive: string;
}

export interface UserFeature {
  id: string;
  name: string;
  enabled: boolean;
  limit?: number;
  used?: number;
}

export interface UpdateUserDto {
  username?: string;
  displayName?: string;
  bio?: string;
  location?: string;
  website?: string;
}

// Resume Types
export interface Resume {
  id: string;
  userId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileType: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  analysisResult?: ResumeAnalysis;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
  processedAt?: string;
}

export interface ResumeAnalysis {
  overallScore: number;
  sections: {
    contact: SectionAnalysis;
    summary: SectionAnalysis;
    experience: SectionAnalysis;
    education: SectionAnalysis;
    skills: SectionAnalysis;
    formatting: SectionAnalysis;
  };
  suggestions: string[];
  keywords: {
    found: string[];
    missing: string[];
    score: number;
  };
  atsCompatibility: {
    score: number;
    issues: string[];
  };
}

export interface SectionAnalysis {
  score: number;
  feedback: string;
  suggestions: string[];
}

export interface AnalyzeResumeDto {
  resumeId: string;
  jobDescription?: string;
  targetRole?: string;
}

// Interview Types
export interface Interview {
  id: string;
  userId: string;
  sessionId: string;
  jobRole: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  categories: string[];
  questions: InterviewQuestion[];
  responses: InterviewResponse[];
  status: 'active' | 'completed' | 'abandoned';
  score?: number;
  feedback?: string;
  duration?: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  expectedAnswer?: string;
  keywords?: string[];
}

export interface InterviewResponse {
  questionId: string;
  answer: string;
  score?: number;
  feedback?: string;
  duration?: number;
  timestamp: string;
}

export interface StartInterviewDto {
  jobRole: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  categories?: string[];
  questionCount?: number;
}

export interface SubmitAnswerDto {
  sessionId: string;
  questionId: string;
  answer: string;
  duration?: number;
}

// Portfolio Types
export interface Portfolio {
  id: string;
  userId: string;
  username: string;
  title: string;
  description?: string;
  template: string;
  theme: PortfolioTheme;
  sections: PortfolioSection[];
  isPublic: boolean;
  isPublished: boolean;
  customDomain?: string;
  seoSettings?: SEOSettings;
  viewCount: number;
  lastViewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioTheme {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
}

export interface PortfolioSection {
  id: string;
  type: 'hero' | 'about' | 'projects' | 'skills' | 'experience' | 'education' | 'contact';
  title: string;
  content: any;
  order: number;
  isVisible: boolean;
}

export interface SEOSettings {
  title?: string;
  description?: string;
  keywords?: string[];
  ogImage?: string;
}

export interface CreatePortfolioDto {
  username: string;
  title: string;
  description?: string;
  template?: string;
  theme?: Partial<PortfolioTheme>;
}

export interface UpdatePortfolioDto {
  title?: string;
  description?: string;
  template?: string;
  theme?: Partial<PortfolioTheme>;
  sections?: PortfolioSection[];
  isPublic?: boolean;
  isPublished?: boolean;
  customDomain?: string;
  seoSettings?: SEOSettings;
}

// Job Types
export interface Job {
  id: string;
  userId: string;
  title: string;
  company: string;
  location?: string;
  jobType: 'full-time' | 'part-time' | 'contract' | 'internship' | 'remote';
  salary?: {
    min?: number;
    max?: number;
    currency: string;
  };
  description?: string;
  requirements?: string[];
  benefits?: string[];
  applicationUrl?: string;
  contactEmail?: string;
  status: 'saved' | 'applied' | 'interviewing' | 'offered' | 'rejected' | 'withdrawn';
  priority: 1 | 2 | 3 | 4 | 5;
  notes?: JobNote[];
  activities?: JobActivity[];
  applicationDate?: string;
  followUpDate?: string;
  interviewDate?: string;
  isArchived: boolean;
  tags?: string[];
  source?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobNote {
  id: string;
  content: string;
  createdAt: string;
}

export interface JobActivity {
  id: string;
  type: 'applied' | 'interview_scheduled' | 'interview_completed' | 'follow_up' | 'offer_received' | 'rejected' | 'note_added';
  description: string;
  date: string;
  createdAt: string;
}

export interface CreateJobDto {
  title: string;
  company: string;
  location?: string;
  jobType: 'full-time' | 'part-time' | 'contract' | 'internship' | 'remote';
  salary?: {
    min?: number;
    max?: number;
    currency: string;
  };
  description?: string;
  requirements?: string[];
  benefits?: string[];
  applicationUrl?: string;
  contactEmail?: string;
  priority?: 1 | 2 | 3 | 4 | 5;
  tags?: string[];
  source?: string;
}

export interface UpdateJobDto {
  title?: string;
  company?: string;
  location?: string;
  jobType?: 'full-time' | 'part-time' | 'contract' | 'internship' | 'remote';
  salary?: {
    min?: number;
    max?: number;
    currency: string;
  };
  description?: string;
  requirements?: string[];
  benefits?: string[];
  applicationUrl?: string;
  contactEmail?: string;
  status?: 'saved' | 'applied' | 'interviewing' | 'offered' | 'rejected' | 'withdrawn';
  priority?: 1 | 2 | 3 | 4 | 5;
  applicationDate?: string;
  followUpDate?: string;
  interviewDate?: string;
  isArchived?: boolean;
  tags?: string[];
  source?: string;
}

export interface AddNoteDto {
  content: string;
}

export interface JobSearchDto {
  page?: number;
  limit?: number;
  status?: string;
  company?: string;
  location?: string;
  jobType?: string;
  search?: string;
  isArchived?: boolean;
}

export interface JobStatistics {
  totalApplications: number;
  activeApplications: number;
  interviews: number;
  offers: number;
  rejections: number;
  responseRate: number;
  averageResponseTime: number;
  applicationsByStatus: Record<string, number>;
  applicationsByMonth: Array<{
    month: string;
    count: number;
  }>;
}

// Billing Types
export interface Payment {
  id: string;
  userId: string;
  stripePaymentIntentId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed' | 'cancelled';
  type: 'subscription' | 'credits' | 'one-time';
  description?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentIntentDto {
  type: 'subscription' | 'credits';
  planId?: string;
  creditsAmount?: number;
}

export interface PurchaseCreditsDto {
  amount: number;
}

export interface CreateSubscriptionDto {
  planId: string;
  paymentMethodId?: string;
}

export interface SubscriptionStatus {
  isActive: boolean;
  plan?: string;
  status?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: string[];
  limits: {
    resumeCredits: number;
    interviewCredits: number;
    portfolios: number;
  };
  isPopular?: boolean;
}
