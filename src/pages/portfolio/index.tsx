import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import { ProjectShowcase, Project } from '@/components/Portfolio/ProjectShowcase';
import { SkillsShowcase, Skill } from '@/components/Portfolio/SkillsShowcase';
import { PortfolioManager, PortfolioItem } from '@/components/Portfolio/PortfolioManager';
import { PublicPortfolio, PublicPortfolioData } from '@/components/Portfolio/PublicPortfolio';
import {
  Squares2X2Icon,
  WrenchScrewdriverIcon,
  Cog6ToothIcon,
  EyeIcon,
  ShareIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import {
  useMyPortfolio,
  useCreatePortfolio,
  useUpdatePortfolio,
  useDeletePortfolio,
  useTogglePublish,
  usePortfolioTemplates,
  usePortfolioAnalytics,
  Portfolio
} from '@/services';

type PortfolioTab = 'projects' | 'skills' | 'manage' | 'preview' | 'settings';

// Enhanced mock data with more realistic projects
const mockProjects: Project[] = [
  {
    id: '1',
    title: 'ShopFlow - E-commerce Platform',
    description: 'A comprehensive full-stack e-commerce platform serving 50K+ monthly users. Built with React, Node.js, and MongoDB. Features include user authentication with JWT, advanced product catalog with filters, real-time inventory management, shopping cart with session persistence, Stripe payment integration, order tracking, admin dashboard with analytics, and automated email notifications. Achieved 99.9% uptime and 2.5s average page load time.',
    shortDescription: 'Full-stack e-commerce platform serving 50K+ monthly users with 99.9% uptime',
    technologies: ['React', 'Node.js', 'MongoDB', 'Stripe', 'Tailwind CSS', 'Redis', 'AWS S3', 'Docker'],
    category: 'Web Development',
    status: 'completed',
    startDate: '2023-01-15',
    endDate: '2023-04-20',
    media: [
      {
        id: '1',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop',
        alt: 'E-commerce platform screenshot'
      }
    ],
    liveUrl: 'https://shopflow-demo.vercel.app',
    githubUrl: 'https://github.com/johndoe/shopflow-platform',
    featured: true,
    likes: 234,
    views: 5420,
    tags: ['Full Stack', 'E-commerce', 'React', 'Payment Integration', 'High Traffic']
  },
  {
    id: '2',
    title: 'TeamSync - Collaborative Task Manager',
    description: 'Real-time collaborative task management application used by 15+ companies. Features include WebSocket-based real-time updates, drag-and-drop Kanban boards, team collaboration with @mentions, project tracking with Gantt charts, file attachments, time tracking, custom workflows, and detailed analytics. Reduced team coordination time by 40% based on user feedback.',
    shortDescription: 'Real-time task management used by 15+ companies, reducing coordination time by 40%',
    technologies: ['Next.js', 'Firebase', 'Socket.io', 'TypeScript', 'Chakra UI', 'Zustand'],
    category: 'Web Development',
    status: 'completed',
    startDate: '2023-05-01',
    endDate: '2023-07-15',
    media: [
      {
        id: '2',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800&h=600&fit=crop',
        alt: 'Task management app screenshot'
      }
    ],
    liveUrl: 'https://teamsync-app.vercel.app',
    githubUrl: 'https://github.com/johndoe/teamsync',
    featured: true,
    likes: 189,
    views: 3890,
    tags: ['Next.js', 'Real-time', 'Collaboration', 'Firebase', 'SaaS']
  },
  {
    id: '3',
    title: 'WeatherPro - Mobile Weather App',
    description: 'Beautiful cross-platform weather application with 10K+ downloads on App Store and Google Play. Features include location-based forecasts, severe weather alerts with push notifications, interactive radar maps, hourly and 10-day forecasts, beautiful weather animations, widget support, and offline mode. Rated 4.8/5 stars with 500+ reviews.',
    shortDescription: 'Cross-platform weather app with 10K+ downloads and 4.8/5 rating',
    technologies: ['React Native', 'TypeScript', 'OpenWeather API', 'Expo', 'Redux Toolkit', 'React Query'],
    category: 'Mobile Development',
    status: 'completed',
    startDate: '2023-08-01',
    endDate: '2023-10-15',
    media: [
      {
        id: '3',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=800&h=600&fit=crop',
        alt: 'Weather app screenshot'
      }
    ],
    liveUrl: 'https://apps.apple.com/app/weatherpro',
    githubUrl: 'https://github.com/johndoe/weatherpro',
    featured: true,
    likes: 156,
    views: 2890,
    tags: ['React Native', 'Mobile', 'Weather', 'TypeScript', 'Published']
  },
  {
    id: '4',
    title: 'DevPortfolio - Portfolio Builder SaaS',
    description: 'A SaaS platform for developers to create stunning portfolios without coding. Features include drag-and-drop builder, 20+ professional templates, custom domain support, SEO optimization, analytics dashboard, contact form integration, and blog functionality. Currently serving 500+ active users with $5K MRR.',
    shortDescription: 'Portfolio builder SaaS with 500+ users and $5K MRR',
    technologies: ['Vue.js', 'Nuxt.js', 'Supabase', 'Tailwind CSS', 'Stripe', 'Vercel'],
    category: 'Web Development',
    status: 'completed',
    startDate: '2023-11-01',
    endDate: '2024-02-28',
    media: [
      {
        id: '4',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
        alt: 'Portfolio builder screenshot'
      }
    ],
    liveUrl: 'https://devportfolio.io',
    githubUrl: 'https://github.com/johndoe/devportfolio',
    featured: false,
    likes: 98,
    views: 1670,
    tags: ['Vue.js', 'SaaS', 'Monetized', 'Nuxt.js', 'Full Stack']
  },
  {
    id: '5',
    title: 'AI Content Generator',
    description: 'AI-powered content generation tool using OpenAI GPT-4. Features include blog post generation, social media captions, email templates, SEO optimization, tone customization, multi-language support, and content scheduling. Processing 1000+ requests daily.',
    shortDescription: 'AI content generator processing 1000+ daily requests with GPT-4',
    technologies: ['Python', 'FastAPI', 'OpenAI API', 'React', 'PostgreSQL', 'Celery', 'Redis'],
    category: 'AI/ML',
    status: 'in-progress',
    startDate: '2024-03-01',
    media: [
      {
        id: '5',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=600&fit=crop',
        alt: 'AI content generator screenshot'
      }
    ],
    githubUrl: 'https://github.com/johndoe/ai-content-gen',
    featured: false,
    likes: 67,
    views: 1120,
    tags: ['AI', 'Python', 'GPT-4', 'FastAPI', 'In Progress']
  }
];

const mockSkills: Skill[] = [
  // Frontend
  {
    id: '1',
    name: 'React',
    category: 'Frontend',
    proficiency: 95,
    level: 'expert',
    yearsOfExperience: 5,
    projects: 25,
    certifications: ['Meta React Developer Professional Certificate'],
    description: 'Expert in building scalable React applications with hooks, context, Redux, and modern patterns. Specialized in performance optimization and component architecture.',
    icon: '⚛️',
    color: 'bg-blue-100'
  },
  {
    id: '2',
    name: 'TypeScript',
    category: 'Frontend',
    proficiency: 90,
    level: 'expert',
    yearsOfExperience: 4,
    projects: 20,
    description: 'Advanced TypeScript for type-safe applications. Expert in generics, utility types, and complex type definitions.',
    icon: '📘',
    color: 'bg-blue-100'
  },
  {
    id: '3',
    name: 'Next.js',
    category: 'Frontend',
    proficiency: 88,
    level: 'advanced',
    yearsOfExperience: 3,
    projects: 15,
    description: 'Proficient in building SSR and SSG applications with Next.js 13+, App Router, and Server Components.',
    icon: '▲',
    color: 'bg-gray-100'
  },
  {
    id: '4',
    name: 'Vue.js',
    category: 'Frontend',
    proficiency: 82,
    level: 'advanced',
    yearsOfExperience: 3,
    projects: 12,
    description: 'Strong experience with Vue 3 Composition API, Pinia state management, and Nuxt.js framework.',
    icon: '💚',
    color: 'bg-cyan-100'
  },
  // Backend
  {
    id: '5',
    name: 'Node.js',
    category: 'Backend',
    proficiency: 92,
    level: 'expert',
    yearsOfExperience: 5,
    projects: 22,
    description: 'Expert in building RESTful APIs, GraphQL servers, and microservices with Node.js, Express, and NestJS.',
    icon: '🟢',
    color: 'bg-cyan-100'
  },
  {
    id: '6',
    name: 'Python',
    category: 'Backend',
    proficiency: 85,
    level: 'advanced',
    yearsOfExperience: 4,
    projects: 16,
    description: 'Proficient in FastAPI, Django, and Flask for building scalable backend services and data processing pipelines.',
    icon: '🐍',
    color: 'bg-yellow-100'
  },
  {
    id: '7',
    name: 'PostgreSQL',
    category: 'Backend',
    proficiency: 88,
    level: 'advanced',
    yearsOfExperience: 4,
    projects: 18,
    description: 'Advanced SQL, query optimization, indexing strategies, and database design for high-performance applications.',
    icon: '🐘',
    color: 'bg-blue-100'
  },
  {
    id: '8',
    name: 'MongoDB',
    category: 'Backend',
    proficiency: 86,
    level: 'advanced',
    yearsOfExperience: 4,
    projects: 19,
    description: 'Expert in NoSQL database design, aggregation pipelines, and performance optimization with MongoDB.',
    icon: '🍃',
    color: 'bg-cyan-100'
  },
  // DevOps & Cloud
  {
    id: '9',
    name: 'AWS',
    category: 'DevOps & Cloud',
    proficiency: 84,
    level: 'advanced',
    yearsOfExperience: 3,
    projects: 14,
    certifications: ['AWS Solutions Architect Associate', 'AWS Developer Associate'],
    description: 'Experience with EC2, S3, Lambda, RDS, CloudFront, API Gateway, and infrastructure as code with CDK.',
    icon: '☁️',
    color: 'bg-orange-100'
  },
  {
    id: '10',
    name: 'Docker',
    category: 'DevOps & Cloud',
    proficiency: 87,
    level: 'advanced',
    yearsOfExperience: 3,
    projects: 17,
    description: 'Containerization expert with Docker and Docker Compose. Experience with multi-stage builds and optimization.',
    icon: '🐳',
    color: 'bg-blue-100'
  },
  {
    id: '11',
    name: 'CI/CD',
    category: 'DevOps & Cloud',
    proficiency: 83,
    level: 'advanced',
    yearsOfExperience: 3,
    projects: 15,
    description: 'Automated deployment pipelines with GitHub Actions, GitLab CI, and Jenkins. Infrastructure automation.',
    icon: '🔄',
    color: 'bg-orange-100'
  },
  // Tools & Others
  {
    id: '12',
    name: 'Git',
    category: 'Tools',
    proficiency: 93,
    level: 'expert',
    yearsOfExperience: 5,
    projects: 30,
    description: 'Advanced Git workflows, branching strategies, rebasing, and conflict resolution. Experience with Git hooks.',
    icon: '📦',
    color: 'bg-red-100'
  },
  {
    id: '13',
    name: 'System Design',
    category: 'Architecture',
    proficiency: 86,
    level: 'advanced',
    yearsOfExperience: 4,
    projects: 10,
    description: 'Designing scalable distributed systems, microservices architecture, and high-availability solutions.',
    icon: '🏗️',
    color: 'bg-gray-100'
  },
  // Soft Skills
  {
    id: '14',
    name: 'Leadership',
    category: 'Soft Skills',
    proficiency: 90,
    level: 'expert',
    yearsOfExperience: 4,
    projects: 8,
    description: 'Led cross-functional teams of 5-10 developers. Mentored 15+ junior developers. Agile/Scrum master.',
    icon: '👥',
    color: 'bg-orange-100'
  },
  {
    id: '15',
    name: 'Communication',
    category: 'Soft Skills',
    proficiency: 92,
    level: 'expert',
    yearsOfExperience: 5,
    projects: 20,
    description: 'Excellent technical communication, documentation, and presentation skills. Experience with stakeholder management.',
    icon: '💬',
    color: 'bg-blue-100'
  }
];

const mockPortfolioItems: PortfolioItem[] = [
  ...mockProjects.map(project => ({
    id: project.id,
    title: project.title,
    type: 'project' as const,
    category: project.category,
    status: project.status === 'completed' ? 'published' as const : 'draft' as const,
    featured: project.featured,
    createdAt: project.startDate,
    updatedAt: project.endDate || project.startDate,
    views: project.views,
    likes: project.likes,
    shares: Math.floor(project.likes * 0.3),
    tags: project.tags,
    thumbnail: project.media[0]?.url
  })),
  ...mockSkills.map(skill => ({
    id: `skill-${skill.id}`,
    title: skill.name,
    type: 'skill' as const,
    category: skill.category,
    status: 'published' as const,
    featured: skill.proficiency > 85,
    createdAt: '2023-01-01',
    updatedAt: '2023-08-01',
    views: skill.projects * 50,
    likes: skill.projects * 3,
    shares: skill.projects,
    tags: [skill.level, `${skill.yearsOfExperience}y exp`],
    thumbnail: undefined
  }))
];

const mockPublicPortfolio: PublicPortfolioData = {
  id: '1',
  slug: 'john-doe-developer',
  user: {
    name: 'John Doe',
    title: 'Full Stack Developer',
    bio: 'Passionate full-stack developer with 5+ years of experience building scalable web applications. I love creating user-centric solutions and working with cutting-edge technologies.',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
    location: 'San Francisco, CA',
    email: 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    website: 'https://johndoe.dev',
    social: {
      linkedin: 'https://linkedin.com/in/johndoe',
      github: 'https://github.com/johndoe',
      twitter: 'https://twitter.com/johndoe'
    }
  },
  theme: {
    primaryColor: '#0f62fe',
    secondaryColor: '#7c4dff',
    backgroundColor: '#f8fafc',
    fontFamily: 'Inter',
    layout: 'modern'
  },
  sections: {
    about: true,
    projects: true,
    skills: true,
    experience: true,
    education: true,
    contact: true
  },
  seo: {
    title: 'John Doe - Full Stack Developer Portfolio',
    description: 'Experienced full-stack developer specializing in React, Node.js, and modern web technologies. View my projects and get in touch.',
    keywords: ['full stack developer', 'react', 'node.js', 'web development', 'portfolio']
  },
  analytics: {
    views: 2847,
    likes: 156,
    shares: 43,
    lastViewed: '2023-08-15T10:30:00Z'
  },
  isPublic: true,
  customDomain: 'johndoe.dev'
};

const PortfolioPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PortfolioTab>('projects');
  const [projectViewMode, setProjectViewMode] = useState<'grid' | 'list' | 'masonry'>('grid');
  const [skillsViewMode, setSkillsViewMode] = useState<'grid' | 'bars' | 'radar' | 'categories'>('categories');

  const queryClient = useQueryClient();

  // API hooks with error handling
  const { data: portfolio, isLoading: isLoadingPortfolio, error: portfolioError } = useMyPortfolio();
  const { data: templates, isLoading: isLoadingTemplates } = usePortfolioTemplates();
  const { data: analytics, isLoading: isLoadingAnalytics } = usePortfolioAnalytics();
  const createPortfolioMutation = useCreatePortfolio();
  const updatePortfolioMutation = useUpdatePortfolio();
  const deletePortfolioMutation = useDeletePortfolio();
  const togglePublishMutation = useTogglePublish();

  // Check if portfolio doesn't exist (404 error)
  const portfolioNotFound = portfolioError && (portfolioError as any)?.response?.status === 404;

  // Extract data from portfolio or use mock data
  const projects = portfolio?.projects || mockProjects;
  const skills = portfolio?.skills || mockSkills;
  const portfolioItems = portfolio ? [portfolio] : mockPortfolioItems;

  const handleProjectClick = (project: Project) => {
    console.log('View project:', project);
    // Navigate to project detail page
  };

  const handleAddProject = async () => {
    try {
      if (!portfolio) {
        // Create new portfolio first
        await createPortfolioMutation.mutateAsync({
          title: 'My Portfolio',
          description: 'Professional portfolio showcasing my work',
          template: 'modern',
          isPublic: false
        });
      }
      console.log('Add new project');
      // Open project creation modal/page
    } catch (error) {
      console.error('Failed to create portfolio:', error);
    }
  };

  const handleItemEdit = (item: PortfolioItem) => {
    console.log('Edit item:', item);
    // Open edit modal/page
  };

  const handleItemDelete = async (itemId: string) => {
    try {
      await deletePortfolioMutation.mutateAsync(itemId);
    } catch (error) {
      console.error('Failed to delete portfolio item:', error);
    }
  };

  const handleItemToggleFeatured = async (itemId: string) => {
    try {
      const currentItem = portfolioItems.find(item => item.id === itemId);
      if (currentItem) {
        await updatePortfolioMutation.mutateAsync({
          id: itemId,
          isFeatured: !currentItem.isFeatured
        });
      }
    } catch (error) {
      console.error('Failed to toggle featured status:', error);
    }
  };

  const handleItemShare = (item: PortfolioItem) => {
    console.log('Share item:', item);
    // Open share modal
  };

  const handleTogglePublish = async (itemId: string) => {
    try {
      await togglePublishMutation.mutateAsync(itemId);
    } catch (error) {
      console.error('Failed to toggle publish status:', error);
    }
  };

  const handleAddNew = (type: string) => {
    console.log('Add new:', type);
    // Open creation modal for specific type
  };

  const tabs = [
    { id: 'projects', name: 'Projects', icon: Squares2X2Icon, description: 'Showcase your work' },
    { id: 'skills', name: 'Skills', icon: WrenchScrewdriverIcon, description: 'Highlight your expertise' },
    { id: 'manage', name: 'Manage', icon: Cog6ToothIcon, description: 'Organize your portfolio' },
    { id: 'preview', name: 'Preview', icon: EyeIcon, description: 'See public view' },
    { id: 'settings', name: 'Settings', icon: ShareIcon, description: 'Configure sharing' }
  ];

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-accent-50 via-white to-primary-50">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-accent-500 to-primary-500 rounded-xl flex items-center justify-center">
                      <Squares2X2Icon className="h-7 w-7 text-white" />
                    </div>
                    <h1 className="text-4xl font-extrabold gradient-text">Portfolio Builder</h1>
                  </div>
                  <p className="text-lg text-text-light">
                    Showcase your projects and skills with a stunning professional portfolio
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setActiveTab('preview')}
                    className="btn-outline flex items-center space-x-2"
                  >
                    <EyeIcon className="w-5 h-5" />
                    <span>Preview</span>
                  </button>
                  <button
                    onClick={handleAddProject}
                    className="btn-primary flex items-center space-x-2"
                  >
                    <PlusIcon className="w-5 h-5" />
                    <span>Add Project</span>
                  </button>
                  <button
                    onClick={() => console.log('Share portfolio')}
                    className="btn-accent flex items-center space-x-2"
                  >
                    <ShareIcon className="w-5 h-5" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex space-x-2 overflow-x-auto pb-px">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as PortfolioTab)}
                    className={`group relative flex items-center space-x-2 px-6 py-3 rounded-t-xl font-semibold text-sm whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-white text-accent-600 shadow-md'
                        : 'text-text-light hover:text-text hover:bg-white/50'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${isActive ? 'text-accent-600' : ''}`} />
                    <span>{tab.name}</span>
                    {isActive && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-accent-500 to-primary-500 rounded-t-full"></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="min-h-[600px]">
          {activeTab === 'projects' && (
            <div className="space-y-8">
              {/* Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                      <Squares2X2Icon className="h-6 w-6 text-primary-600" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-text mb-1">{projects.length}</div>
                  <div className="text-sm text-text-light">Total Projects</div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
                      <EyeIcon className="h-6 w-6 text-cyan-600" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-text mb-1">
                    {projects.reduce((sum, p) => sum + (p.views || 0), 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-text-light">Total Views</div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center">
                      <ShareIcon className="h-6 w-6 text-accent-600" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-text mb-1">
                    {projects.reduce((sum, p) => sum + (p.likes || 0), 0)}
                  </div>
                  <div className="text-sm text-text-light">Total Likes</div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                      <WrenchScrewdriverIcon className="h-6 w-6 text-secondary-600" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-text mb-1">
                    {projects.filter(p => p.status === 'completed').length}
                  </div>
                  <div className="text-sm text-text-light">Completed</div>
                </div>
              </div>

              {/* Projects Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-text mb-2">Your Projects</h2>
                  <p className="text-text-light">Showcase your best work and achievements</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-text-light">View:</span>
                  <select
                    value={projectViewMode}
                    onChange={(e) => setProjectViewMode(e.target.value as any)}
                    className="px-4 py-2 border-2 border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white hover:border-primary-300 transition-colors"
                  >
                    <option value="grid">🎯 Grid</option>
                    <option value="list">📋 List</option>
                    <option value="masonry">🧱 Masonry</option>
                  </select>
                </div>
              </div>

              {/* Projects Showcase */}
              <ProjectShowcase
                projects={projects}
                onProjectClick={handleProjectClick}
                onAddProject={handleAddProject}
                viewMode={projectViewMode}
                showAddButton={true}
                isLoading={isLoadingPortfolio}
              />
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="space-y-8">
              {/* Skills Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                      <WrenchScrewdriverIcon className="h-6 w-6 text-primary-600" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-text mb-1">{skills.length}</div>
                  <div className="text-sm text-text-light">Total Skills</div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                      <span className="text-2xl">⭐</span>
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-text mb-1">
                    {skills.filter(s => s.level === 'expert').length}
                  </div>
                  <div className="text-sm text-text-light">Expert Level</div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center">
                      <span className="text-2xl">📊</span>
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-text mb-1">
                    {Math.round(skills.reduce((sum, s) => sum + s.proficiency, 0) / skills.length)}%
                  </div>
                  <div className="text-sm text-text-light">Avg Proficiency</div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                      <span className="text-2xl">🎯</span>
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-text mb-1">
                    {skills.reduce((sum, s) => sum + (s.projects || 0), 0)}
                  </div>
                  <div className="text-sm text-text-light">Projects Used</div>
                </div>
              </div>

              {/* Skills Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-text mb-2">Your Skills</h2>
                  <p className="text-text-light">Highlight your technical expertise and proficiency levels</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-text-light">View:</span>
                  <select
                    value={skillsViewMode}
                    onChange={(e) => setSkillsViewMode(e.target.value as any)}
                    className="px-4 py-2 border-2 border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white hover:border-primary-300 transition-colors"
                  >
                    <option value="categories">📁 Categories</option>
                    <option value="grid">🎯 Grid</option>
                    <option value="bars">📊 Progress Bars</option>
                    <option value="radar">🎪 Radar Chart</option>
                  </select>
                </div>
              </div>

              {/* Skills Showcase */}
              <SkillsShowcase
                skills={skills}
                viewMode={skillsViewMode}
                showDetails={true}
                animated={true}
                isLoading={isLoadingPortfolio}
              />
            </div>
          )}

          {activeTab === 'manage' && (
            <PortfolioManager
              items={portfolioItems}
              onItemClick={(item) => console.log('View item:', item)}
              onItemEdit={handleItemEdit}
              onItemDelete={handleItemDelete}
              onItemToggleFeatured={handleItemToggleFeatured}
              onItemShare={handleItemShare}
              onTogglePublish={handleTogglePublish}
              onAddNew={handleAddNew}
              isLoading={isLoadingPortfolio}
              isDeleting={deletePortfolioMutation.isPending}
              isUpdating={updatePortfolioMutation.isPending}
            />
          )}

          {activeTab === 'preview' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center">
                  <EyeIcon className="h-5 w-5 text-blue-600 mr-2" />
                  <div>
                    <h3 className="text-sm font-medium text-blue-900">Public Portfolio Preview</h3>
                    <p className="text-sm text-blue-700">This is how your portfolio appears to visitors</p>
                  </div>
                </div>
              </div>
              <PublicPortfolio
                portfolio={portfolio ? {
                  id: portfolio.id,
                  title: portfolio.title,
                  description: portfolio.description,
                  owner: {
                    name: portfolio.owner?.name || 'Portfolio Owner',
                    title: portfolio.owner?.title || 'Professional',
                    avatar: portfolio.owner?.avatar || '',
                    bio: portfolio.owner?.bio || '',
                    location: portfolio.owner?.location || '',
                    email: portfolio.owner?.email || '',
                    website: portfolio.owner?.website || '',
                    social: portfolio.owner?.social || {}
                  },
                  projects: portfolio.projects || [],
                  skills: portfolio.skills || [],
                  experience: portfolio.experience || [],
                  education: portfolio.education || [],
                  testimonials: portfolio.testimonials || [],
                  contact: portfolio.contact || {},
                  theme: portfolio.theme || 'modern',
                  customization: portfolio.customization || {},
                  isPublic: portfolio.isPublic || false,
                  customDomain: portfolio.customDomain || ''
                } : mockPublicPortfolio}
                isOwner={true}
                onShare={(platform) => console.log('Share on:', platform)}
                onLike={() => console.log('Like portfolio')}
                onContact={() => console.log('Contact owner')}
              />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Portfolio Settings</h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Portfolio URL
                    </label>
                    <div className="flex">
                      <span className="inline-flex items-center px-3 py-2 border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm rounded-l-md">
                        careeraura.com/portfolio/
                      </span>
                      <input
                        type="text"
                        defaultValue="john-doe-developer"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        defaultChecked={true}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Make portfolio public</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SEO Title
                    </label>
                    <input
                      type="text"
                      defaultValue="John Doe - Full Stack Developer Portfolio"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SEO Description
                    </label>
                    <textarea
                      rows={3}
                      defaultValue="Experienced full-stack developer specializing in React, Node.js, and modern web technologies. View my projects and get in touch."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md font-medium transition-colors">
                      Save Settings
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default PortfolioPage;
