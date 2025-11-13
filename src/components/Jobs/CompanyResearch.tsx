import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BuildingOfficeIcon,
  StarIcon,
  UsersIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  GlobeAltIcon,
  ChartBarIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
  ChatBubbleLeftRightIcon,
  AcademicCapIcon,
  TrophyIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  BookmarkIcon,
  EyeIcon,
  BriefcaseIcon,
  XCircleIcon,
  ArrowTopRightOnSquareIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid, HeartIcon as HeartIconSolid, BookmarkIcon as BookmarkIconSolid } from '@heroicons/react/24/solid';

export interface CompanyProfile {
  id: string;
  name: string;
  logo: string;
  website: string;
  industry: string;
  size: string;
  founded: number;
  headquarters: string;
  locations: string[];
  description: string;
  mission: string;
  values: string[];
  rating: {
    overall: number;
    culture: number;
    compensation: number;
    workLifeBalance: number;
    careerGrowth: number;
    management: number;
  };
  reviews: {
    total: number;
    positive: number;
    negative: number;
    recent: CompanyReview[];
  };
  salaryData: {
    averageSalary: number;
    salaryRange: {
      min: number;
      max: number;
    };
    byRole: {
      role: string;
      average: number;
      range: { min: number; max: number };
    }[];
  };
  benefits: string[];
  perks: string[];
  culture: {
    workEnvironment: string;
    diversity: number;
    inclusion: number;
    flexibility: number;
    innovation: number;
  };
  interviewProcess: {
    difficulty: number;
    duration: string;
    stages: string[];
    commonQuestions: string[];
    tips: string[];
  };
  recentNews: {
    title: string;
    date: string;
    summary: string;
    source: string;
  }[];
  competitors: string[];
  techStack: string[];
  openPositions: number;
  growthTrend: 'growing' | 'stable' | 'declining';
  saved: boolean;
  viewed: boolean;
}

export interface CompanyReview {
  id: string;
  rating: number;
  title: string;
  pros: string;
  cons: string;
  advice: string;
  role: string;
  location: string;
  employment: 'current' | 'former';
  date: string;
  helpful: number;
}

const mockCompanies: CompanyProfile[] = [
  {
    id: '1',
    name: 'TechCorp',
    logo: 'https://via.placeholder.com/80x80?text=TC',
    website: 'https://techcorp.com',
    industry: 'Technology',
    size: '1,000-5,000',
    founded: 2010,
    headquarters: 'San Francisco, CA',
    locations: ['San Francisco, CA', 'New York, NY', 'Austin, TX', 'Remote'],
    description: 'TechCorp is a leading technology company specializing in cloud infrastructure and enterprise software solutions. We help businesses scale and modernize their operations through innovative technology.',
    mission: 'To empower businesses worldwide with cutting-edge technology solutions that drive growth and innovation.',
    values: ['Innovation', 'Collaboration', 'Integrity', 'Customer Success', 'Continuous Learning'],
    rating: {
      overall: 4.2,
      culture: 4.1,
      compensation: 4.5,
      workLifeBalance: 3.8,
      careerGrowth: 4.0,
      management: 3.9
    },
    reviews: {
      total: 1247,
      positive: 892,
      negative: 355,
      recent: [
        {
          id: '1',
          rating: 5,
          title: 'Great place to grow your career',
          pros: 'Excellent learning opportunities, supportive team, competitive compensation, flexible work arrangements.',
          cons: 'Fast-paced environment can be stressful at times, some processes could be more streamlined.',
          advice: 'Be prepared to learn quickly and take initiative. The company rewards proactive employees.',
          role: 'Software Engineer',
          location: 'San Francisco, CA',
          employment: 'current',
          date: '2023-08-10',
          helpful: 23
        },
        {
          id: '2',
          rating: 3,
          title: 'Good company with room for improvement',
          pros: 'Good benefits, interesting projects, smart colleagues.',
          cons: 'Work-life balance could be better, management communication needs improvement.',
          advice: 'Set clear boundaries and communicate your needs to your manager.',
          role: 'Product Manager',
          location: 'New York, NY',
          employment: 'former',
          date: '2023-07-28',
          helpful: 15
        }
      ]
    },
    salaryData: {
      averageSalary: 145000,
      salaryRange: {
        min: 80000,
        max: 250000
      },
      byRole: [
        {
          role: 'Software Engineer',
          average: 155000,
          range: { min: 120000, max: 200000 }
        },
        {
          role: 'Product Manager',
          average: 165000,
          range: { min: 130000, max: 220000 }
        },
        {
          role: 'Data Scientist',
          average: 150000,
          range: { min: 125000, max: 190000 }
        }
      ]
    },
    benefits: [
      'Health, dental, and vision insurance',
      '401(k) with company matching',
      'Unlimited PTO',
      'Stock options',
      'Professional development budget',
      'Flexible work arrangements'
    ],
    perks: [
      'Free meals and snacks',
      'On-site gym',
      'Commuter benefits',
      'Team building events',
      'Latest tech equipment',
      'Pet-friendly office'
    ],
    culture: {
      workEnvironment: 'Collaborative and fast-paced with emphasis on innovation and continuous learning.',
      diversity: 4.1,
      inclusion: 4.0,
      flexibility: 4.3,
      innovation: 4.5
    },
    interviewProcess: {
      difficulty: 4.2,
      duration: '2-3 weeks',
      stages: ['Phone Screen', 'Technical Interview', 'System Design', 'Behavioral Interview', 'Final Round'],
      commonQuestions: [
        'Tell me about a challenging project you worked on',
        'How do you handle tight deadlines?',
        'Design a scalable system for X',
        'What interests you about our company?'
      ],
      tips: [
        'Prepare system design examples',
        'Practice coding problems',
        'Research the company\'s products',
        'Be ready to discuss your past projects in detail'
      ]
    },
    recentNews: [
      {
        title: 'TechCorp Announces $100M Series C Funding',
        date: '2023-08-15',
        summary: 'Company plans to expand internationally and hire 500 new employees.',
        source: 'TechCrunch'
      },
      {
        title: 'TechCorp Launches New AI Platform',
        date: '2023-07-22',
        summary: 'Revolutionary AI platform aims to transform enterprise automation.',
        source: 'VentureBeat'
      }
    ],
    competitors: ['CompetitorA', 'CompetitorB', 'CompetitorC'],
    techStack: ['React', 'Node.js', 'Python', 'AWS', 'Docker', 'Kubernetes', 'PostgreSQL'],
    openPositions: 47,
    growthTrend: 'growing',
    saved: false,
    viewed: false
  },
  {
    id: '2',
    name: 'InnovateLab',
    logo: 'https://via.placeholder.com/80x80?text=IL',
    website: 'https://innovatelab.com',
    industry: 'SaaS',
    size: '100-500',
    founded: 2018,
    headquarters: 'Austin, TX',
    locations: ['Austin, TX', 'Remote'],
    description: 'InnovateLab is a fast-growing SaaS company focused on productivity and collaboration tools for modern teams.',
    mission: 'To revolutionize how teams collaborate and achieve their goals through innovative software solutions.',
    values: ['Innovation', 'Transparency', 'Customer-Centricity', 'Agility', 'Growth Mindset'],
    rating: {
      overall: 4.0,
      culture: 4.2,
      compensation: 3.8,
      workLifeBalance: 4.1,
      careerGrowth: 4.3,
      management: 3.9
    },
    reviews: {
      total: 156,
      positive: 118,
      negative: 38,
      recent: [
        {
          id: '1',
          rating: 4,
          title: 'Exciting startup environment',
          pros: 'Fast growth, learning opportunities, flexible culture, direct impact on product.',
          cons: 'Limited resources, some uncertainty, need to wear multiple hats.',
          advice: 'Great place if you want to learn quickly and make a real impact.',
          role: 'Frontend Developer',
          location: 'Austin, TX',
          employment: 'current',
          date: '2023-08-05',
          helpful: 8
        }
      ]
    },
    salaryData: {
      averageSalary: 95000,
      salaryRange: {
        min: 60000,
        max: 140000
      },
      byRole: [
        {
          role: 'Software Engineer',
          average: 105000,
          range: { min: 85000, max: 130000 }
        },
        {
          role: 'Product Manager',
          average: 115000,
          range: { min: 95000, max: 140000 }
        }
      ]
    },
    benefits: [
      'Health and dental insurance',
      '401(k) matching',
      'Flexible PTO',
      'Stock options',
      'Learning stipend',
      'Remote work options'
    ],
    perks: [
      'Catered lunches',
      'Standing desks',
      'Team retreats',
      'Conference attendance',
      'Flexible hours'
    ],
    culture: {
      workEnvironment: 'Startup culture with emphasis on innovation, flexibility, and rapid growth.',
      diversity: 3.8,
      inclusion: 3.9,
      flexibility: 4.4,
      innovation: 4.6
    },
    interviewProcess: {
      difficulty: 3.5,
      duration: '1-2 weeks',
      stages: ['Phone Screen', 'Technical Challenge', 'Team Interview', 'Culture Fit'],
      commonQuestions: [
        'Why do you want to work at a startup?',
        'How do you handle ambiguity?',
        'Tell me about a time you had to learn something quickly'
      ],
      tips: [
        'Show enthusiasm for startup environment',
        'Demonstrate adaptability',
        'Research their product thoroughly'
      ]
    },
    recentNews: [
      {
        title: 'InnovateLab Raises $15M Series A',
        date: '2023-07-10',
        summary: 'Funding will be used to expand product features and grow the team.',
        source: 'Austin Business Journal'
      }
    ],
    competitors: ['Slack', 'Asana', 'Monday.com'],
    techStack: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'AWS'],
    openPositions: 12,
    growthTrend: 'growing',
    saved: true,
    viewed: true
  }
];

interface CompanyResearchProps {
  companies?: CompanyProfile[];
  onCompanySelect?: (company: CompanyProfile) => void;
  onSaveCompany?: (companyId: string) => void;
}

export const CompanyResearch: React.FC<CompanyResearchProps> = ({
  companies = mockCompanies,
  onCompanySelect,
  onSaveCompany
}) => {
  const [selectedCompany, setSelectedCompany] = useState<CompanyProfile | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterIndustry, setFilterIndustry] = useState('all');
  const [filterSize, setFilterSize] = useState('all');
  const [sortBy, setSortBy] = useState<'rating' | 'size' | 'name'>('rating');

  const filteredCompanies = companies
    .filter(company => {
      const matchesSearch = company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           company.industry.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesIndustry = filterIndustry === 'all' || company.industry === filterIndustry;
      const matchesSize = filterSize === 'all' || company.size === filterSize;
      
      return matchesSearch && matchesIndustry && matchesSize;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating.overall - a.rating.overall;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'size':
          return parseInt(b.size.split('-')[1] || '0') - parseInt(a.size.split('-')[1] || '0');
        default:
          return 0;
      }
    });

  const handleCompanySelect = (company: CompanyProfile) => {
    setSelectedCompany(company);
    onCompanySelect?.(company);
  };

  const handleSaveCompany = (companyId: string) => {
    onSaveCompany?.(companyId);
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.0) return 'text-green-600';
    if (rating >= 3.0) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getGrowthIcon = (trend: string) => {
    switch (trend) {
      case 'growing':
        return <ChartBarIcon className="h-4 w-4 text-green-500" />;
      case 'stable':
        return <ClockIcon className="h-4 w-4 text-blue-500" />;
      case 'declining':
        return <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />;
      default:
        return <ChartBarIcon className="h-4 w-4 text-gray-500" />;
    }
  };

  const CompanyCard: React.FC<{ company: CompanyProfile; index: number }> = ({ company, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className={`bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 cursor-pointer ${
        !company.viewed ? 'border-l-4 border-l-primary-500' : ''
      }`}
      onClick={() => handleCompanySelect(company)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start space-x-4">
          <img
            src={company.logo}
            alt={company.name}
            className="w-16 h-16 rounded-lg object-cover"
          />
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-1">{company.name}</h3>
            <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
              <span className="font-medium">{company.industry}</span>
              <span>•</span>
              <span>{company.size} employees</span>
              <span>•</span>
              <span>Founded {company.founded}</span>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <MapPinIcon className="h-4 w-4" />
                <span>{company.headquarters}</span>
              </div>
              <div className="flex items-center space-x-1">
                <BriefcaseIcon className="h-4 w-4" />
                <span>{company.openPositions} open positions</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">
            {getGrowthIcon(company.growthTrend)}
            <span className="text-sm text-gray-600 capitalize">{company.growthTrend}</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSaveCompany(company.id);
            }}
            className="text-gray-400 hover:text-primary-600 transition-colors"
          >
            {company.saved ? (
              <BookmarkIconSolid className="h-5 w-5 text-primary-600" />
            ) : (
              <BookmarkIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{company.description}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 mb-1">
            <StarIcon className="h-4 w-4 text-yellow-500" />
            <span className={`font-semibold ${getRatingColor(company.rating.overall)}`}>
              {company.rating.overall.toFixed(1)}
            </span>
          </div>
          <span className="text-xs text-gray-500">Overall</span>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 mb-1">
            <CurrencyDollarIcon className="h-4 w-4 text-green-500" />
            <span className="font-semibold text-gray-900">
              ${Math.round(company.salaryData.averageSalary / 1000)}k
            </span>
          </div>
          <span className="text-xs text-gray-500">Avg Salary</span>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 mb-1">
            <HeartIcon className="h-4 w-4 text-red-500" />
            <span className={`font-semibold ${getRatingColor(company.rating.culture)}`}>
              {company.rating.culture.toFixed(1)}
            </span>
          </div>
          <span className="text-xs text-gray-500">Culture</span>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 mb-1">
            <UsersIcon className="h-4 w-4 text-blue-500" />
            <span className="font-semibold text-gray-900">{company.reviews.total}</span>
          </div>
          <span className="text-xs text-gray-500">Reviews</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {company.techStack.slice(0, 4).map((tech, index) => (
          <span
            key={index}
            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
          >
            {tech}
          </span>
        ))}
        {company.techStack.length > 4 && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            +{company.techStack.length - 4} more
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <span>{company.locations.length} locations</span>
          <span>{company.benefits.length} benefits</span>
        </div>
        <div className="flex items-center space-x-2">
          <a
            href={company.website}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center space-x-1"
          >
            <span>Visit Website</span>
            <ArrowTopRightOnSquareIcon className="h-4 w-4" />
          </a>
        </div>
      </div>
    </motion.div>
  );

  const CompanyDetail: React.FC<{ company: CompanyProfile }> = ({ company }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-start space-x-6">
          <img
            src={company.logo}
            alt={company.name}
            className="w-20 h-20 rounded-lg object-cover"
          />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{company.name}</h1>
            <div className="flex items-center space-x-4 text-gray-600 mb-3">
              <span className="font-medium">{company.industry}</span>
              <span>•</span>
              <span>{company.size} employees</span>
              <span>•</span>
              <span>Founded {company.founded}</span>
            </div>
            <div className="flex items-center space-x-1 mb-3">
              <StarIcon className="h-5 w-5 text-yellow-500" />
              <span className={`text-lg font-semibold ${getRatingColor(company.rating.overall)}`}>
                {company.rating.overall.toFixed(1)}
              </span>
              <span className="text-gray-600">({company.reviews.total} reviews)</span>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <MapPinIcon className="h-4 w-4" />
                <span>{company.headquarters}</span>
              </div>
              <div className="flex items-center space-x-1">
                <GlobeAltIcon className="h-4 w-4" />
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:text-primary-700"
                >
                  {company.website}
                </a>
              </div>
            </div>
          </div>
        </div>
        <button
          onClick={() => setSelectedCompany(null)}
          className="text-gray-400 hover:text-gray-600"
        >
          <XCircleIcon className="h-6 w-6" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* About */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">About {company.name}</h2>
            <p className="text-gray-700 mb-4">{company.description}</p>
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Mission</h3>
              <p className="text-gray-700 text-sm">{company.mission}</p>
            </div>
          </div>

          {/* Values */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Company Values</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {company.values.map((value, index) => (
                <div key={index} className="bg-blue-50 rounded-lg p-3 text-center">
                  <span className="text-blue-800 font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Reviews */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Reviews</h2>
            <div className="space-y-4">
              {company.reviews.recent.map((review) => (
                <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <StarIcon
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating ? 'text-yellow-500' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="font-medium text-gray-900">{review.title}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {review.role} • {review.location} • {review.employment}
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(review.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium text-green-700">Pros: </span>
                      <span className="text-gray-700">{review.pros}</span>
                    </div>
                    <div>
                      <span className="font-medium text-red-700">Cons: </span>
                      <span className="text-gray-700">{review.cons}</span>
                    </div>
                    {review.advice && (
                      <div>
                        <span className="font-medium text-blue-700">Advice: </span>
                        <span className="text-gray-700">{review.advice}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interview Process */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Interview Process</h2>
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="font-medium text-gray-900">Difficulty:</span>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <StarIcon
                          key={i}
                          className={`h-4 w-4 ${
                            i < company.interviewProcess.difficulty ? 'text-red-500' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    Duration: {company.interviewProcess.duration}
                  </div>
                </div>
                <div>
                  <span className="font-medium text-gray-900">Stages:</span>
                  <ul className="text-sm text-gray-600 mt-1">
                    {company.interviewProcess.stages.map((stage, index) => (
                      <li key={index}>• {stage}</li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Common Questions:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {company.interviewProcess.commonQuestions.map((question, index) => (
                      <li key={index}>• {question}</li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Tips:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {company.interviewProcess.tips.map((tip, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <LightBulbIcon className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Overall Rating:</span>
                <span className={`font-medium ${getRatingColor(company.rating.overall)}`}>
                  {company.rating.overall.toFixed(1)}/5.0
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Open Positions:</span>
                <span className="font-medium">{company.openPositions}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Avg Salary:</span>
                <span className="font-medium">${company.salaryData.averageSalary.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Growth Trend:</span>
                <div className="flex items-center space-x-1">
                  {getGrowthIcon(company.growthTrend)}
                  <span className="font-medium capitalize">{company.growthTrend}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Ratings Breakdown */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Ratings Breakdown</h3>
            <div className="space-y-3">
              {Object.entries(company.rating).map(([key, value]) => {
                if (key === 'overall') return null;
                return (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-gray-600 capitalize text-sm">
                      {key.replace(/([A-Z])/g, ' $1').trim()}:
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: `${(value / 5) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{value.toFixed(1)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tech Stack */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Tech Stack</h3>
            <div className="flex flex-wrap gap-2">
              {company.techStack.map((tech, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Benefits */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Benefits & Perks</h3>
            <div className="space-y-2">
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Benefits:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  {company.benefits.slice(0, 4).map((benefit, index) => (
                    <li key={index}>• {benefit}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Perks:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  {company.perks.slice(0, 4).map((perk, index) => (
                    <li key={index}>• {perk}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Recent News */}
          {company.recentNews.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Recent News</h3>
              <div className="space-y-3">
                {company.recentNews.map((news, index) => (
                  <div key={index} className="border-l-2 border-primary-500 pl-3">
                    <h4 className="text-sm font-medium text-gray-900">{news.title}</h4>
                    <p className="text-xs text-gray-600 mt-1">{news.summary}</p>
                    <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                      <span>{news.source}</span>
                      <span>{new Date(news.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {selectedCompany ? (
        <CompanyDetail company={selectedCompany} />
      ) : (
        <>
          {/* Header */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Company Research</h2>
            <p className="text-gray-600 mt-1">Research companies, read reviews, and get insights</p>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search companies..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <select
                  value={filterIndustry}
                  onChange={(e) => setFilterIndustry(e.target.value)}
                  className="px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="all">All Industries</option>
                  <option value="Technology">Technology</option>
                  <option value="SaaS">SaaS</option>
                  <option value="Finance">Finance</option>
                  <option value="Healthcare">Healthcare</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'rating' | 'size' | 'name')}
                  className="px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="rating">Sort by Rating</option>
                  <option value="name">Sort by Name</option>
                  <option value="size">Sort by Size</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {filteredCompanies.length} Companies Found
              </h3>
            </div>

            <div className="space-y-6">
              <AnimatePresence>
                {filteredCompanies.map((company, index) => (
                  <CompanyCard key={company.id} company={company} index={index} />
                ))}
              </AnimatePresence>

              {filteredCompanies.length === 0 && (
                <div className="text-center py-12">
                  <BuildingOfficeIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No companies found</h3>
                  <p className="text-gray-600">
                    Try adjusting your search criteria to find more companies.
                  </p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
