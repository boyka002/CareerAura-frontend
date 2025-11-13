import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { JobListing, JobApplication } from '@/components/Jobs';
import { InterviewSession } from '@/components/Interview';

// Shared data types across modules
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  title: string;
  location: string;
  skills: string[];
  experience: string;
  targetRoles: string[];
  targetSalary: {
    min: number;
    max: number;
    currency: string;
  };
  preferences: {
    remote: boolean;
    hybrid: boolean;
    industries: string[];
    companySizes: string[];
  };
}

export interface ResumeData {
  id: string;
  name: string;
  version: string;
  content: {
    personalInfo: {
      name: string;
      email: string;
      phone: string;
      location: string;
      website?: string;
      linkedin?: string;
    };
    summary: string;
    experience: Array<{
      id: string;
      title: string;
      company: string;
      location: string;
      startDate: string;
      endDate?: string;
      current: boolean;
      description: string;
      achievements: string[];
    }>;
    education: Array<{
      id: string;
      degree: string;
      school: string;
      location: string;
      graduationDate: string;
      gpa?: string;
    }>;
    skills: Array<{
      category: string;
      items: string[];
    }>;
    projects: Array<{
      id: string;
      name: string;
      description: string;
      technologies: string[];
      url?: string;
    }>;
  };
  lastUpdated: string;
  isActive: boolean;
}

export interface PortfolioData {
  id: string;
  projects: Array<{
    id: string;
    title: string;
    description: string;
    technologies: string[];
    category: string;
    status: 'completed' | 'in-progress' | 'planned';
    featured: boolean;
    images: string[];
    liveUrl?: string;
    githubUrl?: string;
    metrics?: {
      views: number;
      likes: number;
      shares: number;
    };
  }>;
  skills: Array<{
    name: string;
    category: string;
    proficiency: number;
    yearsOfExperience: number;
    endorsed: boolean;
  }>;
  customization: {
    theme: string;
    layout: string;
    colors: {
      primary: string;
      secondary: string;
      accent: string;
    };
  };
  isPublic: boolean;
  publicUrl?: string;
}

export interface AppState {
  user: UserProfile | null;
  resume: ResumeData | null;
  portfolio: PortfolioData | null;
  savedJobs: string[];
  applications: JobApplication[];
  interviewSessions: InterviewSession[];
  preferences: {
    theme: 'light' | 'dark';
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
    privacy: {
      profileVisible: boolean;
      portfolioPublic: boolean;
      showSalaryData: boolean;
    };
  };
  loading: {
    resume: boolean;
    portfolio: boolean;
    jobs: boolean;
    interviews: boolean;
  };
  errors: {
    resume?: string;
    portfolio?: string;
    jobs?: string;
    interviews?: string;
  };
}

type AppAction =
  | { type: 'SET_USER'; payload: UserProfile }
  | { type: 'SET_RESUME'; payload: ResumeData }
  | { type: 'SET_PORTFOLIO'; payload: PortfolioData }
  | { type: 'ADD_SAVED_JOB'; payload: string }
  | { type: 'REMOVE_SAVED_JOB'; payload: string }
  | { type: 'ADD_APPLICATION'; payload: JobApplication }
  | { type: 'UPDATE_APPLICATION'; payload: { id: string; updates: Partial<JobApplication> } }
  | { type: 'ADD_INTERVIEW_SESSION'; payload: InterviewSession }
  | { type: 'UPDATE_INTERVIEW_SESSION'; payload: { id: string; updates: Partial<InterviewSession> } }
  | { type: 'SET_LOADING'; payload: { module: keyof AppState['loading']; loading: boolean } }
  | { type: 'SET_ERROR'; payload: { module: keyof AppState['errors']; error?: string } }
  | { type: 'UPDATE_PREFERENCES'; payload: Partial<AppState['preferences']> }
  | { type: 'SYNC_RESUME_TO_PORTFOLIO'; payload: void }
  | { type: 'SYNC_PORTFOLIO_TO_APPLICATIONS'; payload: void };

const initialState: AppState = {
  user: null,
  resume: null,
  portfolio: null,
  savedJobs: [],
  applications: [],
  interviewSessions: [],
  preferences: {
    theme: 'light',
    notifications: {
      email: true,
      push: true,
      sms: false
    },
    privacy: {
      profileVisible: true,
      portfolioPublic: false,
      showSalaryData: true
    }
  },
  loading: {
    resume: false,
    portfolio: false,
    jobs: false,
    interviews: false
  },
  errors: {}
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };

    case 'SET_RESUME':
      return { ...state, resume: action.payload };

    case 'SET_PORTFOLIO':
      return { ...state, portfolio: action.payload };

    case 'ADD_SAVED_JOB':
      return {
        ...state,
        savedJobs: [...state.savedJobs, action.payload]
      };

    case 'REMOVE_SAVED_JOB':
      return {
        ...state,
        savedJobs: state.savedJobs.filter(id => id !== action.payload)
      };

    case 'ADD_APPLICATION':
      return {
        ...state,
        applications: [...state.applications, action.payload]
      };

    case 'UPDATE_APPLICATION':
      return {
        ...state,
        applications: state.applications.map(app =>
          app.id === action.payload.id
            ? { ...app, ...action.payload.updates }
            : app
        )
      };

    case 'ADD_INTERVIEW_SESSION':
      return {
        ...state,
        interviewSessions: [...state.interviewSessions, action.payload]
      };

    case 'UPDATE_INTERVIEW_SESSION':
      return {
        ...state,
        interviewSessions: state.interviewSessions.map(session =>
          session.id === action.payload.id
            ? { ...session, ...action.payload.updates }
            : session
        )
      };

    case 'SET_LOADING':
      return {
        ...state,
        loading: {
          ...state.loading,
          [action.payload.module]: action.payload.loading
        }
      };

    case 'SET_ERROR':
      return {
        ...state,
        errors: {
          ...state.errors,
          [action.payload.module]: action.payload.error
        }
      };

    case 'UPDATE_PREFERENCES':
      return {
        ...state,
        preferences: {
          ...state.preferences,
          ...action.payload
        }
      };

    case 'SYNC_RESUME_TO_PORTFOLIO':
      if (!state.resume || !state.portfolio) return state;
      
      // Sync resume projects to portfolio
      const resumeProjects = state.resume.content.projects.map(project => ({
        id: project.id,
        title: project.name,
        description: project.description,
        technologies: project.technologies,
        category: 'Development',
        status: 'completed' as const,
        featured: false,
        images: [],
        githubUrl: project.url,
        metrics: { views: 0, likes: 0, shares: 0 }
      }));

      // Sync resume skills to portfolio
      const resumeSkills = state.resume.content.skills.flatMap(skillGroup =>
        skillGroup.items.map(skill => ({
          name: skill,
          category: skillGroup.category,
          proficiency: 80, // Default proficiency
          yearsOfExperience: 2, // Default experience
          endorsed: false
        }))
      );

      return {
        ...state,
        portfolio: {
          ...state.portfolio,
          projects: [
            ...state.portfolio.projects.filter(p => !resumeProjects.find(rp => rp.id === p.id)),
            ...resumeProjects
          ],
          skills: [
            ...state.portfolio.skills.filter(s => !resumeSkills.find(rs => rs.name === s.name)),
            ...resumeSkills
          ]
        }
      };

    case 'SYNC_PORTFOLIO_TO_APPLICATIONS':
      if (!state.portfolio) return state;
      
      // Update applications with portfolio URL for relevant ones
      return {
        ...state,
        applications: state.applications.map(app => ({
          ...app,
          documents: [
            ...app.documents.filter(doc => doc.type !== 'portfolio'),
            ...(state.portfolio?.isPublic && state.portfolio?.publicUrl ? [{
              name: 'Portfolio',
              type: 'portfolio' as const,
              url: state.portfolio.publicUrl,
              uploadDate: new Date().toISOString().split('T')[0]
            }] : [])
          ]
        }))
      };

    default:
      return state;
  }
}

interface AppDataContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Helper functions
  syncResumeToPortfolio: () => void;
  syncPortfolioToApplications: () => void;
  getRelevantSkills: (jobTitle: string) => string[];
  getApplicationsByStatus: (status: string) => JobApplication[];
  getUpcomingInterviews: () => InterviewSession[];
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export const useAppData = () => {
  const context = useContext(AppDataContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
};

interface AppDataProviderProps {
  children: ReactNode;
}

export const AppDataProvider: React.FC<AppDataProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const syncResumeToPortfolio = () => {
    dispatch({ type: 'SYNC_RESUME_TO_PORTFOLIO', payload: void 0 });
  };

  const syncPortfolioToApplications = () => {
    dispatch({ type: 'SYNC_PORTFOLIO_TO_APPLICATIONS', payload: void 0 });
  };

  const getRelevantSkills = (jobTitle: string): string[] => {
    if (!state.resume) return [];
    
    const allSkills = state.resume.content.skills.flatMap(group => group.items);
    const jobTitleLower = jobTitle.toLowerCase();
    
    // Simple relevance matching - in a real app, this would be more sophisticated
    return allSkills.filter(skill => {
      const skillLower = skill.toLowerCase();
      return jobTitleLower.includes(skillLower) || 
             skillLower.includes('javascript') && jobTitleLower.includes('developer') ||
             skillLower.includes('react') && jobTitleLower.includes('frontend') ||
             skillLower.includes('python') && jobTitleLower.includes('data');
    });
  };

  const getApplicationsByStatus = (status: string): JobApplication[] => {
    return state.applications.filter(app => app.status === status);
  };

  const getUpcomingInterviews = (): InterviewSession[] => {
    const now = new Date();
    return state.interviewSessions.filter(session => {
      if (session.status === 'completed') return false;
      // In a real app, you'd check actual interview dates
      return true;
    });
  };

  const value: AppDataContextType = {
    state,
    dispatch,
    syncResumeToPortfolio,
    syncPortfolioToApplications,
    getRelevantSkills,
    getApplicationsByStatus,
    getUpcomingInterviews
  };

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  );
};
