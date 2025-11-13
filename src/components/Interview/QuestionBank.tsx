import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  BookOpenIcon,
  ClockIcon,
  TagIcon,
  StarIcon,
  PlayIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { InterviewQuestion } from './InterviewPractice';

export interface QuestionCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  questionCount: number;
}

export interface QuestionBank {
  id: string;
  name: string;
  description: string;
  industry: string;
  role: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  questions: InterviewQuestion[];
  tags: string[];
  isPublic: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  rating: number;
  usageCount: number;
}

const mockCategories: QuestionCategory[] = [
  {
    id: 'behavioral',
    name: 'Behavioral',
    description: 'Questions about past experiences and behavior patterns',
    icon: '🧠',
    color: 'blue',
    questionCount: 45
  },
  {
    id: 'technical',
    name: 'Technical',
    description: 'Role-specific technical knowledge and problem-solving',
    icon: '💻',
    color: 'green',
    questionCount: 78
  },
  {
    id: 'situational',
    name: 'Situational',
    description: 'Hypothetical scenarios and problem-solving approaches',
    icon: '🎯',
    color: 'purple',
    questionCount: 32
  },
  {
    id: 'general',
    name: 'General',
    description: 'Common interview questions for all roles',
    icon: '💼',
    color: 'orange',
    questionCount: 28
  }
];

const mockQuestionBanks: QuestionBank[] = [
  {
    id: '1',
    name: 'Software Engineer - FAANG',
    description: 'Comprehensive question bank for software engineering roles at top tech companies',
    industry: 'Technology',
    role: 'Software Engineer',
    difficulty: 'advanced',
    questions: [],
    tags: ['FAANG', 'Algorithms', 'System Design', 'Coding'],
    isPublic: true,
    createdBy: 'CareerAura Team',
    createdAt: '2023-01-15',
    updatedAt: '2023-08-10',
    rating: 4.8,
    usageCount: 1250
  },
  {
    id: '2',
    name: 'Product Manager Essentials',
    description: 'Essential questions for product management interviews across industries',
    industry: 'Product',
    role: 'Product Manager',
    difficulty: 'intermediate',
    questions: [],
    tags: ['Strategy', 'Analytics', 'Leadership', 'Prioritization'],
    isPublic: true,
    createdBy: 'CareerAura Team',
    createdAt: '2023-02-20',
    updatedAt: '2023-08-05',
    rating: 4.6,
    usageCount: 890
  },
  {
    id: '3',
    name: 'Data Science & ML',
    description: 'Machine learning and data science interview questions',
    industry: 'Technology',
    role: 'Data Scientist',
    difficulty: 'advanced',
    questions: [],
    tags: ['Machine Learning', 'Statistics', 'Python', 'SQL'],
    isPublic: true,
    createdBy: 'CareerAura Team',
    createdAt: '2023-03-10',
    updatedAt: '2023-07-28',
    rating: 4.7,
    usageCount: 675
  },
  {
    id: '4',
    name: 'Marketing Manager',
    description: 'Marketing strategy and campaign management questions',
    industry: 'Marketing',
    role: 'Marketing Manager',
    difficulty: 'intermediate',
    questions: [],
    tags: ['Digital Marketing', 'Analytics', 'Brand Strategy', 'Growth'],
    isPublic: true,
    createdBy: 'CareerAura Team',
    createdAt: '2023-04-05',
    updatedAt: '2023-08-12',
    rating: 4.5,
    usageCount: 445
  }
];

const mockQuestions: InterviewQuestion[] = [
  {
    id: '1',
    question: 'Tell me about a time when you had to work with a difficult team member. How did you handle the situation?',
    category: 'behavioral',
    difficulty: 'medium',
    expectedDuration: 180,
    tips: [
      'Use the STAR method (Situation, Task, Action, Result)',
      'Focus on your actions and what you learned',
      'Show emotional intelligence and conflict resolution skills'
    ],
    keywords: ['teamwork', 'conflict resolution', 'communication', 'leadership'],
    sampleAnswer: 'In my previous role as a project manager, I worked with a team member who consistently missed deadlines...'
  },
  {
    id: '2',
    question: 'Explain the difference between supervised and unsupervised machine learning. Give examples of each.',
    category: 'technical',
    difficulty: 'medium',
    expectedDuration: 240,
    tips: [
      'Define both concepts clearly',
      'Provide concrete examples',
      'Mention use cases for each approach'
    ],
    keywords: ['supervised learning', 'unsupervised learning', 'algorithms', 'training data'],
    sampleAnswer: 'Supervised learning uses labeled training data to learn a mapping function...'
  },
  {
    id: '3',
    question: 'If you were tasked with increasing user engagement by 20% in the next quarter, what would be your approach?',
    category: 'situational',
    difficulty: 'hard',
    expectedDuration: 300,
    tips: [
      'Break down the problem systematically',
      'Consider multiple approaches',
      'Mention metrics and measurement'
    ],
    keywords: ['user engagement', 'metrics', 'strategy', 'analysis', 'experimentation'],
    sampleAnswer: 'I would start by analyzing current engagement metrics to identify key areas for improvement...'
  }
];

interface QuestionBankProps {
  onQuestionSelect?: (question: InterviewQuestion) => void;
  onBankSelect?: (bank: QuestionBank) => void;
  onCreateCustomBank?: () => void;
  showActions?: boolean;
}

export const QuestionBank: React.FC<QuestionBankProps> = ({
  onQuestionSelect,
  onBankSelect,
  onCreateCustomBank,
  showActions = true
}) => {
  const [activeTab, setActiveTab] = useState<'categories' | 'banks' | 'questions'>('categories');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  const industries = ['all', ...Array.from(new Set(mockQuestionBanks.map(bank => bank.industry)))];
  const difficulties = ['all', 'beginner', 'intermediate', 'advanced', 'expert'];

  const filteredBanks = useMemo(() => {
    return mockQuestionBanks.filter(bank => {
      const matchesSearch = bank.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           bank.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           bank.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesIndustry = selectedIndustry === 'all' || bank.industry === selectedIndustry;
      const matchesDifficulty = selectedDifficulty === 'all' || bank.difficulty === selectedDifficulty;
      
      return matchesSearch && matchesIndustry && matchesDifficulty;
    });
  }, [searchQuery, selectedIndustry, selectedDifficulty]);

  const filteredQuestions = useMemo(() => {
    return mockQuestions.filter(question => {
      const matchesSearch = question.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           question.keywords.some(keyword => keyword.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === 'all' || question.category === selectedCategory;
      const matchesDifficulty = selectedDifficulty === 'all' || question.difficulty === selectedDifficulty;
      
      return matchesSearch && matchesCategory && matchesDifficulty;
    });
  }, [searchQuery, selectedCategory, selectedDifficulty]);

  const getCategoryColor = (color: string) => {
    const colors = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      purple: 'bg-purple-500',
      orange: 'bg-orange-500',
      red: 'bg-red-500'
    };
    return colors[color as keyof typeof colors] || 'bg-gray-500';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'medium':
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'hard':
      case 'advanced': return 'bg-orange-100 text-orange-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const CategoryCard: React.FC<{ category: QuestionCategory; index: number }> = ({ category, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 cursor-pointer group"
      onClick={() => {
        setSelectedCategory(category.id);
        setActiveTab('questions');
      }}
    >
      <div className="flex items-center space-x-4 mb-4">
        <div className={`w-12 h-12 rounded-lg ${getCategoryColor(category.color)} flex items-center justify-center text-2xl`}>
          {category.icon}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
            {category.name}
          </h3>
          <p className="text-gray-600 text-sm">{category.description}</p>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold text-primary-600">{category.questionCount}</span>
        <span className="text-sm text-gray-500">questions</span>
      </div>
    </motion.div>
  );

  const BankCard: React.FC<{ bank: QuestionBank; index: number }> = ({ bank, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 cursor-pointer group"
      onClick={() => onBankSelect?.(bank)}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors mb-2">
            {bank.name}
          </h3>
          <p className="text-gray-600 text-sm mb-3">{bank.description}</p>
          <div className="flex items-center space-x-2 mb-3">
            <span className="text-sm text-gray-500">{bank.industry}</span>
            <span className="text-gray-300">•</span>
            <span className="text-sm text-gray-500">{bank.role}</span>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(bank.difficulty)}`}>
          {bank.difficulty}
        </span>
      </div>

      <div className="flex flex-wrap gap-1 mb-4">
        {bank.tags.slice(0, 4).map((tag, index) => (
          <span
            key={index}
            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
          >
            {tag}
          </span>
        ))}
        {bank.tags.length > 4 && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            +{bank.tags.length - 4}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <StarIconSolid className="h-4 w-4 text-yellow-400" />
            <span>{bank.rating}</span>
          </div>
          <div className="flex items-center space-x-1">
            <PlayIcon className="h-4 w-4" />
            <span>{bank.usageCount}</span>
          </div>
        </div>
        <span className="text-sm text-gray-500">by {bank.createdBy}</span>
      </div>

      {showActions && (
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onBankSelect?.(bank);
            }}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            Use Bank
          </button>
          <div className="flex space-x-2">
            <button
              onClick={(e) => e.stopPropagation()}
              className="text-sm text-gray-600 hover:text-gray-700"
            >
              <EyeIcon className="h-4 w-4" />
            </button>
            <button
              onClick={(e) => e.stopPropagation()}
              className="text-sm text-gray-600 hover:text-gray-700"
            >
              <PencilIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );

  const QuestionCard: React.FC<{ question: InterviewQuestion; index: number }> = ({ question, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 cursor-pointer group"
      onClick={() => onQuestionSelect?.(question)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
            {question.difficulty}
          </span>
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
            {question.category}
          </span>
        </div>
        <div className="flex items-center space-x-1 text-gray-500">
          <ClockIcon className="h-4 w-4" />
          <span className="text-sm">{Math.round(question.expectedDuration / 60)}m</span>
        </div>
      </div>

      <h3 className="text-md font-medium text-gray-900 group-hover:text-primary-600 transition-colors mb-3 line-clamp-2">
        {question.question}
      </h3>

      <div className="flex flex-wrap gap-1 mb-4">
        {question.keywords.slice(0, 4).map((keyword, index) => (
          <span
            key={index}
            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600"
          >
            {keyword}
          </span>
        ))}
        {question.keywords.length > 4 && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            +{question.keywords.length - 4}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">{question.tips.length} tips available</span>
        {showActions && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuestionSelect?.(question);
            }}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            Practice
          </button>
        )}
      </div>
    </motion.div>
  );

  const tabs = [
    { id: 'categories', name: 'Categories', icon: TagIcon, count: mockCategories.length },
    { id: 'banks', name: 'Question Banks', icon: BookOpenIcon, count: mockQuestionBanks.length },
    { id: 'questions', name: 'All Questions', icon: StarIcon, count: mockQuestions.length }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Question Bank</h2>
          <p className="text-gray-600 mt-1">Browse and practice with curated interview questions</p>
        </div>
        {showActions && (
          <button
            onClick={onCreateCustomBank}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Create Custom Bank
          </button>
        )}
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
                <span>{tab.name}</span>
                <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                  activeTab === tab.id ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-500'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Search and Filters */}
      {(activeTab === 'banks' || activeTab === 'questions') && (
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <FunnelIcon className="h-4 w-4 mr-2" />
            Filters
          </button>
        </div>
      )}

      {/* Filters Panel */}
      {showFilters && (activeTab === 'banks' || activeTab === 'questions') && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-gray-50 rounded-lg p-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {activeTab === 'banks' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
                <select
                  value={selectedIndustry}
                  onChange={(e) => setSelectedIndustry(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {industries.map(industry => (
                    <option key={industry} value={industry}>
                      {industry === 'all' ? 'All Industries' : industry}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {activeTab === 'questions' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="all">All Categories</option>
                  {mockCategories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {difficulties.map(difficulty => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty === 'all' ? 'All Difficulties' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>
      )}

      {/* Content */}
      <div className="min-h-[400px]">
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockCategories.map((category, index) => (
              <CategoryCard key={category.id} category={category} index={index} />
            ))}
          </div>
        )}

        {activeTab === 'banks' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBanks.map((bank, index) => (
              <BankCard key={bank.id} bank={bank} index={index} />
            ))}
          </div>
        )}

        {activeTab === 'questions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredQuestions.map((question, index) => (
              <QuestionCard key={question.id} question={question} index={index} />
            ))}
          </div>
        )}

        {/* Empty States */}
        {activeTab === 'banks' && filteredBanks.length === 0 && (
          <div className="text-center py-12">
            <BookOpenIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No question banks found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your search or filters to see more results.</p>
          </div>
        )}

        {activeTab === 'questions' && filteredQuestions.length === 0 && (
          <div className="text-center py-12">
            <StarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No questions found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your search or filters to see more results.</p>
          </div>
        )}
      </div>
    </div>
  );
};
