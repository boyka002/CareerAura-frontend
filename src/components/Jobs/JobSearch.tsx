import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MagnifyingGlassIcon,
  MapPinIcon,
  BriefcaseIcon,
  CurrencyDollarIcon,
  ClockIcon,
  BuildingOfficeIcon,
  StarIcon,
  BookmarkIcon,
  AdjustmentsHorizontalIcon,
  FunnelIcon,
  SparklesIcon,
  HeartIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid, BookmarkIcon as BookmarkIconSolid, HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';

export interface JobListing {
  id: string;
  title: string;
  company: {
    name: string;
    logo?: string;
    size: string;
    industry: string;
    rating: number;
    location: string;
  };
  location: {
    city: string;
    state: string;
    country: string;
    remote: boolean;
    hybrid: boolean;
  };
  salary: {
    min: number;
    max: number;
    currency: string;
    period: 'hourly' | 'monthly' | 'yearly';
    negotiable: boolean;
  };
  employment: {
    type: 'full-time' | 'part-time' | 'contract' | 'internship';
    level: 'entry' | 'mid' | 'senior' | 'lead' | 'executive';
    department: string;
  };
  description: string;
  requirements: string[];
  benefits: string[];
  skills: string[];
  postedDate: string;
  applicationDeadline?: string;
  applicants: number;
  matchScore: number;
  saved: boolean;
  applied: boolean;
  viewed: boolean;
  aiInsights: {
    matchReasons: string[];
    skillGaps: string[];
    recommendations: string[];
  };
}

export interface JobFilters {
  query: string;
  location: string;
  remote: boolean;
  employmentType: string[];
  experienceLevel: string[];
  salaryRange: [number, number];
  company: string;
  industry: string[];
  skills: string[];
  postedWithin: string;
  sortBy: 'relevance' | 'date' | 'salary' | 'match';
}

const mockJobs: JobListing[] = [
  {
    id: '1',
    title: 'Senior Software Engineer',
    company: {
      name: 'TechCorp',
      logo: 'https://via.placeholder.com/60x60?text=TC',
      size: '1000-5000',
      industry: 'Technology',
      rating: 4.5,
      location: 'San Francisco, CA'
    },
    location: {
      city: 'San Francisco',
      state: 'CA',
      country: 'USA',
      remote: true,
      hybrid: true
    },
    salary: {
      min: 150000,
      max: 200000,
      currency: 'USD',
      period: 'yearly',
      negotiable: true
    },
    employment: {
      type: 'full-time',
      level: 'senior',
      department: 'Engineering'
    },
    description: 'We are looking for a Senior Software Engineer to join our growing team. You will be responsible for designing and implementing scalable web applications using modern technologies.',
    requirements: [
      '5+ years of software development experience',
      'Strong proficiency in React, Node.js, and TypeScript',
      'Experience with cloud platforms (AWS, GCP, or Azure)',
      'Knowledge of microservices architecture',
      'Strong problem-solving and communication skills'
    ],
    benefits: [
      'Competitive salary and equity',
      'Health, dental, and vision insurance',
      'Flexible work arrangements',
      '401(k) with company matching',
      'Professional development budget'
    ],
    skills: ['React', 'Node.js', 'TypeScript', 'AWS', 'Docker', 'GraphQL'],
    postedDate: '2023-08-15',
    applicationDeadline: '2023-09-15',
    applicants: 45,
    matchScore: 92,
    saved: false,
    applied: false,
    viewed: false,
    aiInsights: {
      matchReasons: [
        'Strong match for React and TypeScript skills',
        'Experience level aligns with senior requirements',
        'Salary range matches your expectations'
      ],
      skillGaps: ['GraphQL', 'Docker'],
      recommendations: [
        'Highlight your microservices experience',
        'Mention any cloud platform certifications',
        'Prepare system design examples'
      ]
    }
  },
  {
    id: '2',
    title: 'Product Manager',
    company: {
      name: 'InnovateLab',
      logo: 'https://via.placeholder.com/60x60?text=IL',
      size: '100-500',
      industry: 'SaaS',
      rating: 4.2,
      location: 'Austin, TX'
    },
    location: {
      city: 'Austin',
      state: 'TX',
      country: 'USA',
      remote: false,
      hybrid: true
    },
    salary: {
      min: 120000,
      max: 160000,
      currency: 'USD',
      period: 'yearly',
      negotiable: true
    },
    employment: {
      type: 'full-time',
      level: 'mid',
      department: 'Product'
    },
    description: 'Join our product team to drive the strategy and execution of our core SaaS platform. You will work closely with engineering, design, and sales teams to deliver exceptional user experiences.',
    requirements: [
      '3+ years of product management experience',
      'Experience with SaaS products',
      'Strong analytical and data-driven mindset',
      'Excellent communication and leadership skills',
      'Experience with Agile methodologies'
    ],
    benefits: [
      'Competitive salary and stock options',
      'Health and wellness benefits',
      'Remote work flexibility',
      'Learning and development opportunities',
      'Team building events'
    ],
    skills: ['Product Strategy', 'Data Analysis', 'Agile', 'User Research', 'Roadmapping'],
    postedDate: '2023-08-12',
    applicants: 28,
    matchScore: 78,
    saved: true,
    applied: false,
    viewed: true,
    aiInsights: {
      matchReasons: [
        'Product management experience aligns well',
        'SaaS background is a strong match',
        'Location preference matches'
      ],
      skillGaps: ['User Research', 'Advanced Analytics'],
      recommendations: [
        'Emphasize your data-driven approach',
        'Prepare examples of successful product launches',
        'Research the company\'s current product challenges'
      ]
    }
  },
  {
    id: '3',
    title: 'Frontend Developer',
    company: {
      name: 'DesignStudio',
      logo: 'https://via.placeholder.com/60x60?text=DS',
      size: '50-100',
      industry: 'Design',
      rating: 4.7,
      location: 'Remote'
    },
    location: {
      city: 'Remote',
      state: '',
      country: 'USA',
      remote: true,
      hybrid: false
    },
    salary: {
      min: 80000,
      max: 120000,
      currency: 'USD',
      period: 'yearly',
      negotiable: false
    },
    employment: {
      type: 'full-time',
      level: 'mid',
      department: 'Engineering'
    },
    description: 'We are seeking a talented Frontend Developer to create beautiful and intuitive user interfaces for our clients. You will work with cutting-edge technologies and collaborate with our design team.',
    requirements: [
      '3+ years of frontend development experience',
      'Expert knowledge of React and modern JavaScript',
      'Strong CSS and responsive design skills',
      'Experience with design systems',
      'Portfolio of high-quality web applications'
    ],
    benefits: [
      'Fully remote work',
      'Flexible working hours',
      'Health insurance',
      'Professional development budget',
      'Modern equipment provided'
    ],
    skills: ['React', 'JavaScript', 'CSS', 'Figma', 'Responsive Design', 'Animation'],
    postedDate: '2023-08-10',
    applicants: 67,
    matchScore: 85,
    saved: false,
    applied: true,
    viewed: true,
    aiInsights: {
      matchReasons: [
        'Frontend skills are an excellent match',
        'Remote work preference aligns',
        'Design-focused role matches your interests'
      ],
      skillGaps: ['Animation', 'Advanced Figma'],
      recommendations: [
        'Showcase your best UI/UX projects',
        'Demonstrate responsive design expertise',
        'Prepare to discuss design system experience'
      ]
    }
  }
];

const defaultFilters: JobFilters = {
  query: '',
  location: '',
  remote: false,
  employmentType: [],
  experienceLevel: [],
  salaryRange: [0, 300000],
  company: '',
  industry: [],
  skills: [],
  postedWithin: '',
  sortBy: 'relevance'
};

interface JobSearchProps {
  onJobSelect?: (job: JobListing) => void;
  onSaveJob?: (jobId: string) => void;
  onApplyJob?: (jobId: string) => void;
  savedJobs?: string[];
  appliedJobs?: string[];
}

export const JobSearch: React.FC<JobSearchProps> = ({
  onJobSelect,
  onSaveJob,
  onApplyJob,
  savedJobs = [],
  appliedJobs = []
}) => {
  const [jobs, setJobs] = useState<JobListing[]>(mockJobs);
  const [filteredJobs, setFilteredJobs] = useState<JobListing[]>(mockJobs);
  const [filters, setFilters] = useState<JobFilters>(defaultFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  useEffect(() => {
    applyFilters();
  }, [filters, jobs]);

  const applyFilters = () => {
    let filtered = [...jobs];

    // Text search
    if (filters.query) {
      const query = filters.query.toLowerCase();
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(query) ||
        job.company.name.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        job.skills.some(skill => skill.toLowerCase().includes(query))
      );
    }

    // Location filter
    if (filters.location) {
      const location = filters.location.toLowerCase();
      filtered = filtered.filter(job =>
        job.location.city.toLowerCase().includes(location) ||
        job.location.state.toLowerCase().includes(location) ||
        (filters.remote && job.location.remote)
      );
    }

    // Remote filter
    if (filters.remote) {
      filtered = filtered.filter(job => job.location.remote);
    }

    // Employment type filter
    if (filters.employmentType.length > 0) {
      filtered = filtered.filter(job =>
        filters.employmentType.includes(job.employment.type)
      );
    }

    // Experience level filter
    if (filters.experienceLevel.length > 0) {
      filtered = filtered.filter(job =>
        filters.experienceLevel.includes(job.employment.level)
      );
    }

    // Salary range filter
    filtered = filtered.filter(job =>
      job.salary.min >= filters.salaryRange[0] &&
      job.salary.max <= filters.salaryRange[1]
    );

    // Industry filter
    if (filters.industry.length > 0) {
      filtered = filtered.filter(job =>
        filters.industry.includes(job.company.industry)
      );
    }

    // Skills filter
    if (filters.skills.length > 0) {
      filtered = filtered.filter(job =>
        filters.skills.some(skill =>
          job.skills.some(jobSkill =>
            jobSkill.toLowerCase().includes(skill.toLowerCase())
          )
        )
      );
    }

    // Posted within filter
    if (filters.postedWithin) {
      const now = new Date();
      const daysAgo = parseInt(filters.postedWithin);
      const cutoffDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      
      filtered = filtered.filter(job =>
        new Date(job.postedDate) >= cutoffDate
      );
    }

    // Sort results
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'date':
          return new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime();
        case 'salary':
          return b.salary.max - a.salary.max;
        case 'match':
          return b.matchScore - a.matchScore;
        case 'relevance':
        default:
          return b.matchScore - a.matchScore;
      }
    });

    setFilteredJobs(filtered);
  };

  const handleFilterChange = (key: keyof JobFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveJob = (jobId: string) => {
    setJobs(prev => prev.map(job =>
      job.id === jobId ? { ...job, saved: !job.saved } : job
    ));
    onSaveJob?.(jobId);
  };

  const handleApplyJob = (jobId: string) => {
    setJobs(prev => prev.map(job =>
      job.id === jobId ? { ...job, applied: true } : job
    ));
    onApplyJob?.(jobId);
  };

  const handleViewJob = (job: JobListing) => {
    setJobs(prev => prev.map(j =>
      j.id === job.id ? { ...j, viewed: true } : j
    ));
    onJobSelect?.(job);
  };

  const formatSalary = (salary: JobListing['salary']) => {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: salary.currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });

    const min = formatter.format(salary.min);
    const max = formatter.format(salary.max);
    const period = salary.period === 'yearly' ? '/year' : salary.period === 'monthly' ? '/month' : '/hour';

    return `${min} - ${max}${period}`;
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 75) return 'text-blue-600 bg-blue-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-gray-600 bg-gray-100';
  };

  const JobCard: React.FC<{ job: JobListing; index: number }> = ({ job, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className={`bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 cursor-pointer ${
        !job.viewed ? 'border-l-4 border-l-primary-500' : ''
      }`}
      onClick={() => handleViewJob(job)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start space-x-4">
          <img
            src={job.company.logo}
            alt={job.company.name}
            className="w-12 h-12 rounded-lg object-cover"
          />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{job.title}</h3>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="font-medium">{job.company.name}</span>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <StarIcon className="h-4 w-4 text-yellow-500" />
                <span>{job.company.rating}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${getMatchScoreColor(job.matchScore)}`}>
            {job.matchScore}% match
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSaveJob(job.id);
            }}
            className="text-gray-400 hover:text-primary-600 transition-colors"
          >
            {job.saved ? (
              <BookmarkIconSolid className="h-5 w-5 text-primary-600" />
            ) : (
              <BookmarkIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
        <div className="flex items-center space-x-1">
          <MapPinIcon className="h-4 w-4" />
          <span>
            {job.location.remote ? 'Remote' : `${job.location.city}, ${job.location.state}`}
            {job.location.hybrid && ' (Hybrid)'}
          </span>
        </div>
        <div className="flex items-center space-x-1">
          <CurrencyDollarIcon className="h-4 w-4" />
          <span>{formatSalary(job.salary)}</span>
        </div>
        <div className="flex items-center space-x-1">
          <BriefcaseIcon className="h-4 w-4" />
          <span className="capitalize">{job.employment.type}</span>
        </div>
        <div className="flex items-center space-x-1">
          <ClockIcon className="h-4 w-4" />
          <span>{new Date(job.postedDate).toLocaleDateString()}</span>
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{job.description}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {job.skills.slice(0, 5).map((skill, index) => (
          <span
            key={index}
            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
          >
            {skill}
          </span>
        ))}
        {job.skills.length > 5 && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            +{job.skills.length - 5} more
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <span>{job.applicants} applicants</span>
          {job.aiInsights.matchReasons.length > 0 && (
            <div className="flex items-center space-x-1">
              <SparklesIcon className="h-4 w-4 text-purple-500" />
              <span className="text-purple-600">AI Match</span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {job.applied ? (
            <span className="text-sm text-green-600 font-medium">Applied</span>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleApplyJob(job.id);
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 transition-colors"
            >
              Apply Now
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search jobs, companies, or skills..."
                value={filters.query}
                onChange={(e) => handleFilterChange('query', e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex-1">
            <div className="relative">
              <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Location or 'Remote'"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center space-x-2 px-4 py-3 border rounded-lg transition-colors ${
                showFilters
                  ? 'border-primary-500 text-primary-600 bg-primary-50'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <FunnelIcon className="h-5 w-5" />
              <span>Filters</span>
            </button>
            <button
              onClick={() => applyFilters()}
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            {filteredJobs.length} Jobs Found
          </h2>
          <p className="text-gray-600 text-sm mt-1">
            Showing results for "{filters.query || 'all jobs'}"
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={filters.sortBy}
            onChange={(e) => handleFilterChange('sortBy', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="relevance">Most Relevant</option>
            <option value="date">Most Recent</option>
            <option value="salary">Highest Salary</option>
            <option value="match">Best Match</option>
          </select>
        </div>
      </div>

      {/* Job Listings */}
      <div className="space-y-4">
        <AnimatePresence>
          {filteredJobs.map((job, index) => (
            <JobCard key={job.id} job={job} index={index} />
          ))}
        </AnimatePresence>

        {filteredJobs.length === 0 && (
          <div className="text-center py-12">
            <MagnifyingGlassIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your search criteria or filters to find more opportunities.
            </p>
            <button
              onClick={() => setFilters(defaultFilters)}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
