import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import {
  BriefcaseIcon,
  ChartBarIcon,
  BellIcon,
  StarIcon,
  MagnifyingGlassIcon,
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowTrendingUpIcon,
  BookmarkIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline';
import {
  useJobs,
  useCreateJob,
  useUpdateJob,
  useDeleteJob,
  useJobStatistics,
  useJobSearch,
  Job
} from '@/services';

type JobsTab = 'dashboard' | 'search' | 'applications' | 'companies' | 'salary' | 'alerts';

// Enhanced mock data for realistic job applications
const mockJobApplications = [
  {
    id: '1',
    title: 'Senior Software Engineer',
    company: 'Google',
    location: 'Mountain View, CA',
    type: 'Full-time',
    salary: '$180K - $250K',
    status: 'interview',
    appliedDate: '2024-01-15',
    lastUpdate: '2024-01-20',
    description: 'Join our team building next-generation cloud infrastructure...',
    logo: 'https://logo.clearbit.com/google.com',
    skills: ['React', 'Node.js', 'Kubernetes', 'AWS'],
    remote: 'Hybrid',
    nextStep: 'Technical Interview - Jan 25, 2024'
  },
  {
    id: '2',
    title: 'Full Stack Developer',
    company: 'Meta',
    location: 'Menlo Park, CA',
    type: 'Full-time',
    salary: '$160K - $220K',
    status: 'applied',
    appliedDate: '2024-01-18',
    lastUpdate: '2024-01-18',
    description: 'Build innovative social experiences for billions of users...',
    logo: 'https://logo.clearbit.com/meta.com',
    skills: ['React', 'GraphQL', 'Python', 'TypeScript'],
    remote: 'On-site',
    nextStep: 'Waiting for response'
  },
  {
    id: '3',
    title: 'Frontend Engineer',
    company: 'Netflix',
    location: 'Los Gatos, CA',
    type: 'Full-time',
    salary: '$150K - $200K',
    status: 'offer',
    appliedDate: '2024-01-10',
    lastUpdate: '2024-01-22',
    description: 'Create amazing streaming experiences for millions...',
    logo: 'https://logo.clearbit.com/netflix.com',
    skills: ['React', 'TypeScript', 'Next.js', 'Testing'],
    remote: 'Remote',
    nextStep: 'Offer received - Respond by Jan 30'
  },
  {
    id: '4',
    title: 'Backend Engineer',
    company: 'Amazon',
    location: 'Seattle, WA',
    type: 'Full-time',
    salary: '$170K - $230K',
    status: 'rejected',
    appliedDate: '2024-01-05',
    lastUpdate: '2024-01-12',
    description: 'Build scalable backend services for AWS...',
    logo: 'https://logo.clearbit.com/amazon.com',
    skills: ['Java', 'AWS', 'Microservices', 'DynamoDB'],
    remote: 'Hybrid',
    nextStep: 'Application not selected'
  },
  {
    id: '5',
    title: 'DevOps Engineer',
    company: 'Microsoft',
    location: 'Redmond, WA',
    type: 'Full-time',
    salary: '$155K - $210K',
    status: 'interview',
    appliedDate: '2024-01-12',
    lastUpdate: '2024-01-19',
    description: 'Manage Azure infrastructure and CI/CD pipelines...',
    logo: 'https://logo.clearbit.com/microsoft.com',
    skills: ['Azure', 'Docker', 'Kubernetes', 'Terraform'],
    remote: 'Hybrid',
    nextStep: 'System Design Interview - Jan 26, 2024'
  }
];

const mockJobStats = {
  totalApplications: 24,
  interviews: 8,
  offers: 2,
  responseRate: 67,
  avgResponseTime: '5 days',
  activeApplications: 18
};

const JobsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<JobsTab>('dashboard');

  // API hooks
  const { data: jobs, isLoading: isLoadingJobs } = useJobs(1, 20);
  const { data: jobStats, isLoading: isLoadingStats } = useJobStatistics();
  const createJobMutation = useCreateJob();
  const updateJobMutation = useUpdateJob();
  const deleteJobMutation = useDeleteJob();

  const handleJobSave = async (jobId: string) => {
    try {
      await updateJobMutation.mutateAsync({
        id: jobId,
        isSaved: true
      });
    } catch (error) {
      console.error('Failed to save job:', error);
    }
  };

  const handleJobApply = async (jobId: string) => {
    try {
      await updateJobMutation.mutateAsync({
        id: jobId,
        status: 'applied',
        appliedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to apply to job:', error);
    }
  };

  const handleJobSelect = (job: Job) => {
    console.log('Selected job:', job);
    // Could navigate to job detail page or open modal
  };

  const handleAddJob = async (jobData: Partial<Job>) => {
    try {
      await createJobMutation.mutateAsync(jobData);
    } catch (error) {
      console.error('Failed to add job:', error);
    }
  };

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: StarIcon, description: 'Overview and quick actions' },
    { id: 'search', name: 'Job Search', icon: MagnifyingGlassIcon, description: 'Find new opportunities' },
    { id: 'applications', name: 'Applications', icon: BriefcaseIcon, description: 'Track your applications' },
    { id: 'companies', name: 'Companies', icon: BuildingOfficeIcon, description: 'Research employers' },
    { id: 'salary', name: 'Salary', icon: CurrencyDollarIcon, description: 'Analyze compensation' },
    { id: 'alerts', name: 'Alerts', icon: BellIcon, description: 'Job notifications' }
  ];

  const DashboardView: React.FC = () => {
    const stats = jobStats || mockJobStats;

    return (
      <div className="space-y-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                <BriefcaseIcon className="h-6 w-6 text-primary-600" />
              </div>
              <div className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                +5 this week
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">{stats.totalApplications}</div>
            <div className="text-sm text-text-light">Total Applications</div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                <ChartBarIcon className="h-6 w-6 text-secondary-600" />
              </div>
              <div className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold">
                +2 scheduled
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">{stats.interviews}</div>
            <div className="text-sm text-text-light">Interviews</div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
                <CheckCircleIcon className="h-6 w-6 text-cyan-600" />
              </div>
              <div className="px-2 py-1 bg-cyan-100 text-cyan-700 rounded-full text-xs font-bold">
                🎉 New!
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">{stats.offers}</div>
            <div className="text-sm text-text-light">Offers Received</div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center">
                <ArrowTrendingUpIcon className="h-6 w-6 text-accent-600" />
              </div>
              <div className="px-2 py-1 bg-accent-100 text-accent-700 rounded-full text-xs font-bold">
                +12% ↑
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">{stats.responseRate}%</div>
            <div className="text-sm text-text-light">Response Rate</div>
          </div>
        </div>

        {/* Recent Applications */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-text mb-2">Recent Applications</h2>
              <p className="text-text-light">Track your latest job applications and their status</p>
            </div>
            <button
              onClick={() => setActiveTab('applications')}
              className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center"
            >
              View all
              <BriefcaseIcon className="ml-1 h-4 w-4" />
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            {isLoadingJobs ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                    <div className="h-14 w-14 bg-gray-200 rounded-xl"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                    <div className="h-6 bg-gray-200 rounded w-20"></div>
                  </div>
                ))}
              </div>
            ) : mockJobApplications.length > 0 ? (
              <div className="space-y-4">
                {mockJobApplications.map((job) => {
                  const statusConfig = {
                    applied: { bg: 'bg-blue-100', text: 'text-blue-700', icon: PaperAirplaneIcon, label: 'Applied' },
                    interview: { bg: 'bg-orange-100', text: 'text-orange-700', icon: ChartBarIcon, label: 'Interview' },
                    offer: { bg: 'bg-cyan-100', text: 'text-cyan-700', icon: CheckCircleIcon, label: 'Offer' },
                    rejected: { bg: 'bg-red-100', text: 'text-red-700', icon: XCircleIcon, label: 'Rejected' }
                  };

                  const config = statusConfig[job.status as keyof typeof statusConfig];
                  const StatusIcon = config.icon;

                  return (
                    <div
                      key={job.id}
                      className="flex items-center space-x-4 p-4 hover:bg-gray-50 rounded-xl transition-colors group cursor-pointer"
                      onClick={() => handleJobSelect(job as any)}
                    >
                      <div className="flex-shrink-0">
                        <div className="w-14 h-14 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl flex items-center justify-center overflow-hidden">
                          {job.logo ? (
                            <img src={job.logo} alt={job.company} className="w-10 h-10 object-contain" />
                          ) : (
                            <BuildingOfficeIcon className="h-8 w-8 text-primary-600" />
                          )}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="text-base font-semibold text-text mb-1 group-hover:text-primary-600 transition-colors">
                          {job.title}
                        </h4>
                        <div className="flex items-center space-x-3 text-sm text-text-light mb-2">
                          <span className="font-medium">{job.company}</span>
                          <span className="flex items-center">
                            <MapPinIcon className="h-4 w-4 mr-1" />
                            {job.location}
                          </span>
                          <span className="flex items-center">
                            <ClockIcon className="h-4 w-4 mr-1" />
                            {job.appliedDate}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-semibold text-cyan-600">{job.salary}</span>
                          <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full">{job.remote}</span>
                          {job.skills.slice(0, 3).map((skill, idx) => (
                            <span key={idx} className="text-xs px-2 py-0.5 bg-primary-50 text-primary-700 rounded-full">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex-shrink-0 text-right">
                        <div className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold ${config.bg} ${config.text} mb-2`}>
                          <StatusIcon className="h-4 w-4 mr-1" />
                          {config.label}
                        </div>
                        <p className="text-xs text-text-light">{job.nextStep}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gradient-to-br from-cyan-100 to-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <BriefcaseIcon className="h-8 w-8 text-cyan-600" />
                </div>
                <p className="text-text font-semibold mb-2">No applications yet</p>
                <p className="text-text-light mb-4">Start tracking your job search journey</p>
                <button onClick={() => setActiveTab('search')} className="btn-primary">
                  Find Jobs
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const AlertsView: React.FC = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 p-8">
        <h3 className="text-2xl font-bold text-text mb-2">Job Alerts</h3>
        <p className="text-text-light mb-8">
          Set up personalized job alerts to get notified about new opportunities that match your criteria
        </p>

        <div className="bg-gradient-to-br from-primary-50 to-secondary-50 rounded-2xl p-8 text-center border-2 border-primary-100">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <BellIcon className="h-10 w-10 text-white" />
          </div>
          <h4 className="text-2xl font-bold text-text mb-3">Stay Updated with Job Alerts</h4>
          <p className="text-text-light mb-6 max-w-md mx-auto">
            Get instant notifications about new job opportunities that match your skills, experience, and preferences. Never miss your dream job!
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 max-w-2xl mx-auto">
            <div className="bg-white rounded-xl p-4">
              <div className="text-3xl mb-2">🎯</div>
              <p className="text-sm font-semibold text-text">Personalized Matches</p>
            </div>
            <div className="bg-white rounded-xl p-4">
              <div className="text-3xl mb-2">⚡</div>
              <p className="text-sm font-semibold text-text">Instant Notifications</p>
            </div>
            <div className="bg-white rounded-xl p-4">
              <div className="text-3xl mb-2">📧</div>
              <p className="text-sm font-semibold text-text">Email & Push Alerts</p>
            </div>
          </div>

          <button className="btn-primary px-8 py-3 text-lg">
            Set Up Alerts
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-primary-50">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-primary-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
                      <BriefcaseIcon className="h-7 w-7 text-white" />
                    </div>
                    <h1 className="text-4xl font-extrabold gradient-text">Job Tracker</h1>
                  </div>
                  <p className="text-lg text-text-light">
                    Find opportunities and manage your job search journey
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setActiveTab('search')}
                    className="btn-success flex items-center space-x-2"
                  >
                    <MagnifyingGlassIcon className="w-5 h-5" />
                    <span>Find Jobs</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('applications')}
                    className="btn-outline flex items-center space-x-2"
                  >
                    <BriefcaseIcon className="w-5 h-5" />
                    <span>My Applications</span>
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
                    onClick={() => setActiveTab(tab.id as JobsTab)}
                    className={`group relative flex items-center space-x-2 px-6 py-3 rounded-t-xl font-semibold text-sm whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-white text-cyan-600 shadow-md'
                        : 'text-text-light hover:text-text hover:bg-white/50'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${isActive ? 'text-cyan-600' : ''}`} />
                    <span>{tab.name}</span>
                    {isActive && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-primary-500 rounded-t-full"></div>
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
          {activeTab === 'dashboard' && <DashboardView />}

          {activeTab === 'search' && (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
              <MagnifyingGlassIcon className="h-16 w-16 text-cyan-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-text mb-2">Job Search</h3>
              <p className="text-text-light mb-6">
                Search and discover thousands of job opportunities from top companies
              </p>
              <button className="btn-success">
                Coming Soon
              </button>
            </div>
          )}

          {activeTab === 'applications' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="text-2xl font-bold text-text mb-4">Application Tracker</h3>
                <p className="text-text-light mb-6">
                  Manage and track all your job applications in one place
                </p>

                <div className="space-y-4">
                  {mockJobApplications.map((job) => {
                    const statusConfig = {
                      applied: { bg: 'bg-blue-100', text: 'text-blue-700', icon: PaperAirplaneIcon },
                      interview: { bg: 'bg-orange-100', text: 'text-orange-700', icon: ChartBarIcon },
                      offer: { bg: 'bg-cyan-100', text: 'text-cyan-700', icon: CheckCircleIcon },
                      rejected: { bg: 'bg-red-100', text: 'text-red-700', icon: XCircleIcon }
                    };

                    const config = statusConfig[job.status as keyof typeof statusConfig];
                    const StatusIcon = config.icon;

                    return (
                      <div key={job.id} className="p-6 border-2 border-gray-100 rounded-xl hover:border-primary-200 transition-all">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl flex items-center justify-center">
                              {job.logo ? (
                                <img src={job.logo} alt={job.company} className="w-8 h-8 object-contain" />
                              ) : (
                                <BuildingOfficeIcon className="h-6 w-6 text-primary-600" />
                              )}
                            </div>
                            <div>
                              <h4 className="text-lg font-bold text-text">{job.title}</h4>
                              <p className="text-sm text-text-light">{job.company} • {job.location}</p>
                            </div>
                          </div>
                          <div className={`inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-bold ${config.bg} ${config.text}`}>
                            <StatusIcon className="h-4 w-4 mr-1" />
                            {job.status}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <p className="text-xs text-text-light mb-1">Applied Date</p>
                            <p className="text-sm font-semibold text-text">{job.appliedDate}</p>
                          </div>
                          <div>
                            <p className="text-xs text-text-light mb-1">Salary Range</p>
                            <p className="text-sm font-semibold text-cyan-600">{job.salary}</p>
                          </div>
                          <div>
                            <p className="text-xs text-text-light mb-1">Work Type</p>
                            <p className="text-sm font-semibold text-text">{job.remote}</p>
                          </div>
                          <div>
                            <p className="text-xs text-text-light mb-1">Last Update</p>
                            <p className="text-sm font-semibold text-text">{job.lastUpdate}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {job.skills.map((skill, idx) => (
                              <span key={idx} className="text-xs px-2 py-1 bg-primary-50 text-primary-700 rounded-lg font-medium">
                                {skill}
                              </span>
                            ))}
                          </div>
                          <button className="btn-ghost text-sm">
                            View Details
                          </button>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <p className="text-sm text-text-light">
                            <span className="font-semibold">Next Step:</span> {job.nextStep}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'companies' && (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
              <BuildingOfficeIcon className="h-16 w-16 text-primary-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-text mb-2">Company Research</h3>
              <p className="text-text-light mb-6">
                Research companies, read reviews, and learn about company culture
              </p>
              <button className="btn-primary">
                Coming Soon
              </button>
            </div>
          )}

          {activeTab === 'salary' && (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
              <CurrencyDollarIcon className="h-16 w-16 text-cyan-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-text mb-2">Salary Insights</h3>
              <p className="text-text-light mb-6">
                Analyze salary data and get insights for better negotiation
              </p>
              <button className="btn-success">
                Coming Soon
              </button>
            </div>
          )}

          {activeTab === 'alerts' && <AlertsView />}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default JobsPage;
