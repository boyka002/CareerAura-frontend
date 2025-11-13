import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChartBarIcon,
  ArrowTrendingUpIcon as TrendingUpIcon,
  ArrowTrendingDownIcon as TrendingDownIcon,
  ClockIcon,
  StarIcon,
  CheckCircleIcon,
  XCircleIcon,
  LightBulbIcon,
  CalendarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

export interface PerformanceMetrics {
  totalSessions: number;
  totalQuestions: number;
  averageScore: number;
  averageConfidence: number;
  averageClarity: number;
  averageRelevance: number;
  improvementRate: number;
  streakDays: number;
  timeSpent: number; // in minutes
  lastSessionDate: string;
}

export interface CategoryPerformance {
  category: string;
  questionsAnswered: number;
  averageScore: number;
  improvement: number;
  strengths: string[];
  weaknesses: string[];
}

export interface SessionHistory {
  id: string;
  date: string;
  title: string;
  questionsAnswered: number;
  averageScore: number;
  duration: number;
  categories: string[];
  improvements: string[];
}

export interface ImprovementSuggestion {
  id: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionItems: string[];
  estimatedTime: number;
}

const mockMetrics: PerformanceMetrics = {
  totalSessions: 24,
  totalQuestions: 156,
  averageScore: 78.5,
  averageConfidence: 82.3,
  averageClarity: 75.8,
  averageRelevance: 80.1,
  improvementRate: 15.2,
  streakDays: 7,
  timeSpent: 480,
  lastSessionDate: '2023-08-15'
};

const mockCategoryPerformance: CategoryPerformance[] = [
  {
    category: 'Behavioral',
    questionsAnswered: 45,
    averageScore: 85.2,
    improvement: 12.5,
    strengths: ['STAR method usage', 'Specific examples', 'Clear communication'],
    weaknesses: ['Quantifying results', 'Handling failure scenarios']
  },
  {
    category: 'Technical',
    questionsAnswered: 38,
    averageScore: 72.8,
    improvement: 18.3,
    strengths: ['Problem-solving approach', 'Code structure'],
    weaknesses: ['System design', 'Optimization techniques', 'Edge cases']
  },
  {
    category: 'Situational',
    questionsAnswered: 28,
    averageScore: 79.1,
    improvement: 8.7,
    strengths: ['Creative solutions', 'Stakeholder consideration'],
    weaknesses: ['Risk assessment', 'Timeline estimation']
  },
  {
    category: 'General',
    questionsAnswered: 45,
    averageScore: 81.4,
    improvement: 14.2,
    strengths: ['Company research', 'Career goals clarity'],
    weaknesses: ['Salary negotiation', 'Weakness discussion']
  }
];

const mockSessionHistory: SessionHistory[] = [
  {
    id: '1',
    date: '2023-08-15',
    title: 'Software Engineer - FAANG Practice',
    questionsAnswered: 8,
    averageScore: 82.5,
    duration: 45,
    categories: ['Technical', 'Behavioral'],
    improvements: ['Better system design explanation', 'More specific examples']
  },
  {
    id: '2',
    date: '2023-08-12',
    title: 'Behavioral Questions Deep Dive',
    questionsAnswered: 6,
    averageScore: 88.2,
    duration: 35,
    categories: ['Behavioral'],
    improvements: ['Excellent STAR method usage', 'Clear impact metrics']
  },
  {
    id: '3',
    date: '2023-08-10',
    title: 'Product Manager Mock Interview',
    questionsAnswered: 10,
    averageScore: 75.8,
    duration: 60,
    categories: ['Situational', 'General'],
    improvements: ['Better prioritization framework', 'More data-driven approach']
  }
];

const mockSuggestions: ImprovementSuggestion[] = [
  {
    id: '1',
    category: 'Technical',
    priority: 'high',
    title: 'Improve System Design Skills',
    description: 'Your technical scores show room for improvement in system design questions.',
    actionItems: [
      'Practice designing scalable systems',
      'Study common architecture patterns',
      'Review trade-offs between different approaches'
    ],
    estimatedTime: 120
  },
  {
    id: '2',
    category: 'Behavioral',
    priority: 'medium',
    title: 'Quantify Your Impact',
    description: 'Add more specific metrics and numbers to your behavioral responses.',
    actionItems: [
      'Prepare specific metrics for each experience',
      'Practice the STAR method with quantified results',
      'Create a personal achievement database'
    ],
    estimatedTime: 60
  },
  {
    id: '3',
    category: 'General',
    priority: 'low',
    title: 'Salary Negotiation Preparation',
    description: 'Strengthen your approach to salary and compensation discussions.',
    actionItems: [
      'Research market rates for your role',
      'Practice negotiation scenarios',
      'Prepare your value proposition'
    ],
    estimatedTime: 45
  }
];

interface PerformanceAnalyticsProps {
  analytics?: any;
  isLoading?: boolean;
  sessions?: any[];
  metrics?: PerformanceMetrics;
  categoryPerformance?: CategoryPerformance[];
  sessionHistory?: SessionHistory[];
  suggestions?: ImprovementSuggestion[];
}

export const PerformanceAnalytics: React.FC<PerformanceAnalyticsProps> = ({
  analytics,
  isLoading = false,
  sessions = [],
  metrics: propMetrics,
  categoryPerformance: propCategoryPerformance,
  sessionHistory: propSessionHistory,
  suggestions: propSuggestions
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'categories' | 'history' | 'suggestions'>('overview');

  // Transform analytics data to metrics format
  const metrics: PerformanceMetrics = propMetrics || (analytics ? {
    totalSessions: analytics.totalInterviews || 0,
    totalQuestions: analytics.totalQuestions || 0,
    averageScore: analytics.averageScore || 0,
    averageConfidence: 75, // Default value
    averageClarity: 75, // Default value
    averageRelevance: 75, // Default value
    improvementRate: 0, // Calculate from recent performance
    streakDays: 0, // Would need additional data
    timeSpent: 0, // Would need additional data
    lastSessionDate: new Date().toISOString()
  } : mockMetrics);

  // Transform sessions to session history format
  const sessionHistory: SessionHistory[] = propSessionHistory || sessions.map((session: any) => ({
    id: session.id || session._id,
    date: session.createdAt || new Date().toISOString(),
    title: `${session.jobRole || 'Interview'} Practice`,
    questionsAnswered: session.questions?.length || 0,
    averageScore: session.overallScore || 0,
    duration: Math.round((session.questions?.length || 0) * 2), // Estimate 2 min per question
    categories: session.categories || ['Technical', 'Behavioral'],
    improvements: []
  }));

  const categoryPerformance = propCategoryPerformance || mockCategoryPerformance;
  const suggestions = propSuggestions || mockSuggestions;

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 85) return 'bg-green-100';
    if (score >= 70) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const MetricCard: React.FC<{ title: string; value: string | number; change?: number; icon: React.ComponentType<any>; color?: string }> = ({ 
    title, value, change, icon: Icon, color = 'primary' 
  }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change !== undefined && (
            <div className={`flex items-center mt-2 text-sm ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? <ArrowTrendingUpIcon className="h-4 w-4 mr-1" /> : <ArrowTrendingDownIcon className="h-4 w-4 mr-1" />}
              <span>{Math.abs(change)}% from last month</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${color === 'primary' ? 'bg-primary-100' : `bg-${color}-100`}`}>
          <Icon className={`h-6 w-6 ${color === 'primary' ? 'text-primary-600' : `text-${color}-600`}`} />
        </div>
      </div>
    </div>
  );

  const CategoryCard: React.FC<{ category: CategoryPerformance; index: number }> = ({ category, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="bg-white rounded-lg border border-gray-200 p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{category.category}</h3>
        <div className="flex items-center space-x-2">
          <span className={`text-2xl font-bold ${getScoreColor(category.averageScore)}`}>
            {category.averageScore.toFixed(1)}
          </span>
          <div className={`flex items-center text-sm ${category.improvement >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {category.improvement >= 0 ? <TrendingUpIcon className="h-4 w-4 mr-1" /> : <TrendingDownIcon className="h-4 w-4 mr-1" />}
            <span>{Math.abs(category.improvement).toFixed(1)}%</span>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Questions Answered</span>
          <span className="font-medium">{category.questionsAnswered}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full"
            style={{ width: `${(category.averageScore / 100) * 100}%` }}
          />
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h4 className="text-sm font-medium text-green-700 mb-2 flex items-center">
            <CheckCircleIcon className="h-4 w-4 mr-1" />
            Strengths
          </h4>
          <div className="flex flex-wrap gap-1">
            {category.strengths.map((strength, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"
              >
                {strength}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-red-700 mb-2 flex items-center">
            <XCircleIcon className="h-4 w-4 mr-1" />
            Areas for Improvement
          </h4>
          <div className="flex flex-wrap gap-1">
            {category.weaknesses.map((weakness, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800"
              >
                {weakness}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const SessionCard: React.FC<{ session: SessionHistory; index: number }> = ({ session, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="bg-white rounded-lg border border-gray-200 p-6"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{session.title}</h3>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <CalendarIcon className="h-4 w-4" />
              <span>{new Date(session.date).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center space-x-1">
              <ClockIcon className="h-4 w-4" />
              <span>{session.duration}m</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className={`text-2xl font-bold ${getScoreColor(session.averageScore)}`}>
            {session.averageScore.toFixed(1)}
          </div>
          <div className="text-sm text-gray-600">{session.questionsAnswered} questions</div>
        </div>
      </div>

      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Categories</h4>
        <div className="flex flex-wrap gap-1">
          {session.categories.map((category, index) => (
            <span
              key={index}
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
            >
              {category}
            </span>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-2">Key Improvements</h4>
        <ul className="space-y-1">
          {session.improvements.map((improvement, index) => (
            <li key={index} className="text-sm text-gray-600 flex items-start">
              <span className="text-green-600 mr-2">•</span>
              {improvement}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );

  const SuggestionCard: React.FC<{ suggestion: ImprovementSuggestion; index: number }> = ({ suggestion, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="bg-white rounded-lg border border-gray-200 p-6"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">{suggestion.title}</h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(suggestion.priority)}`}>
              {suggestion.priority} priority
            </span>
          </div>
          <p className="text-gray-600 text-sm mb-3">{suggestion.description}</p>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span className="capitalize">{suggestion.category}</span>
            <div className="flex items-center space-x-1">
              <ClockIcon className="h-4 w-4" />
              <span>{suggestion.estimatedTime}m</span>
            </div>
          </div>
        </div>
        <LightBulbIcon className="h-6 w-6 text-yellow-500" />
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-2">Action Items</h4>
        <ul className="space-y-2">
          {suggestion.actionItems.map((item, index) => (
            <li key={index} className="text-sm text-gray-600 flex items-start">
              <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
          Start Improvement Plan
        </button>
      </div>
    </motion.div>
  );

  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'categories', name: 'By Category', icon: StarIcon },
    { id: 'history', name: 'Session History', icon: CalendarIcon },
    { id: 'suggestions', name: 'Suggestions', icon: LightBulbIcon }
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Performance Analytics</h2>
          <p className="text-gray-600 mt-1">Loading your performance data...</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
              <div className="h-8 bg-gray-300 rounded mb-2"></div>
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Performance Analytics</h2>
        <p className="text-gray-600 mt-1">Track your interview preparation progress and identify areas for improvement</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className={`mr-2 h-5 w-5 ${
                  activeTab === tab.id ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-500'
                }`} />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Total Sessions"
                value={metrics.totalSessions}
                change={12.5}
                icon={ChartBarIcon}
              />
              <MetricCard
                title="Questions Answered"
                value={metrics.totalQuestions}
                change={8.3}
                icon={StarIcon}
              />
              <MetricCard
                title="Average Score"
                value={`${metrics.averageScore.toFixed(1)}%`}
                change={metrics.improvementRate}
                icon={TrendingUpIcon}
              />
              <MetricCard
                title="Current Streak"
                value={`${metrics.streakDays} days`}
                icon={CalendarIcon}
              />
            </div>

            {/* Detailed Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Breakdown</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Confidence</span>
                      <span className="font-medium">{metrics.averageConfidence.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${metrics.averageConfidence}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Clarity</span>
                      <span className="font-medium">{metrics.averageClarity.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${metrics.averageClarity}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Relevance</span>
                      <span className="font-medium">{metrics.averageRelevance.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{ width: `${metrics.averageRelevance}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Time Spent</span>
                    <span className="font-medium">{Math.round(metrics.timeSpent / 60)}h {metrics.timeSpent % 60}m</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Last Session</span>
                    <span className="font-medium">{new Date(metrics.lastSessionDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Improvement Rate</span>
                    <span className="font-medium text-green-600">+{metrics.improvementRate.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Best Category</span>
                    <span className="font-medium">Behavioral</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Focus Area</span>
                    <span className="font-medium">Technical</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Next Goal</span>
                    <span className="font-medium">85% Average</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categoryPerformance.map((category, index) => (
              <CategoryCard key={category.category} category={category} index={index} />
            ))}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            {sessionHistory.map((session, index) => (
              <SessionCard key={session.id} session={session} index={index} />
            ))}
          </div>
        )}

        {activeTab === 'suggestions' && (
          <div className="space-y-6">
            {suggestions.map((suggestion, index) => (
              <SuggestionCard key={suggestion.id} suggestion={suggestion} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
