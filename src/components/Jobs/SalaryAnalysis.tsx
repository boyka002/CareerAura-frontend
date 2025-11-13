import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CurrencyDollarIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  MapPinIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  ClockIcon,
  LightBulbIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  CalculatorIcon,
  DocumentTextIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';

export interface SalaryData {
  role: string;
  location: string;
  experience: string;
  industry: string;
  companySize: string;
  baseSalary: {
    min: number;
    max: number;
    median: number;
    average: number;
  };
  totalCompensation: {
    min: number;
    max: number;
    median: number;
    average: number;
  };
  breakdown: {
    baseSalary: number;
    bonus: number;
    equity: number;
    benefits: number;
  };
  marketTrend: 'increasing' | 'stable' | 'decreasing';
  trendPercentage: number;
  dataPoints: number;
  lastUpdated: string;
}

export interface NegotiationStrategy {
  id: string;
  title: string;
  description: string;
  tips: string[];
  examples: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  effectiveness: number;
}

export interface SalaryComparison {
  yourSalary: number;
  marketMedian: number;
  percentile: number;
  difference: number;
  differencePercentage: number;
  recommendation: string;
}

const mockSalaryData: SalaryData[] = [
  {
    role: 'Software Engineer',
    location: 'San Francisco, CA',
    experience: '3-5 years',
    industry: 'Technology',
    companySize: '1000-5000',
    baseSalary: {
      min: 120000,
      max: 180000,
      median: 150000,
      average: 152000
    },
    totalCompensation: {
      min: 150000,
      max: 250000,
      median: 200000,
      average: 205000
    },
    breakdown: {
      baseSalary: 150000,
      bonus: 25000,
      equity: 20000,
      benefits: 10000
    },
    marketTrend: 'increasing',
    trendPercentage: 8.5,
    dataPoints: 1247,
    lastUpdated: '2023-08-15'
  },
  {
    role: 'Product Manager',
    location: 'New York, NY',
    experience: '5-7 years',
    industry: 'Technology',
    companySize: '500-1000',
    baseSalary: {
      min: 130000,
      max: 190000,
      median: 160000,
      average: 162000
    },
    totalCompensation: {
      min: 160000,
      max: 280000,
      median: 220000,
      average: 225000
    },
    breakdown: {
      baseSalary: 160000,
      bonus: 35000,
      equity: 25000,
      benefits: 12000
    },
    marketTrend: 'stable',
    trendPercentage: 2.1,
    dataPoints: 892,
    lastUpdated: '2023-08-12'
  }
];

const negotiationStrategies: NegotiationStrategy[] = [
  {
    id: '1',
    title: 'Research-Based Approach',
    description: 'Use market data and industry benchmarks to support your negotiation.',
    tips: [
      'Gather salary data from multiple sources',
      'Consider total compensation, not just base salary',
      'Factor in location, experience, and company size',
      'Present data professionally and objectively'
    ],
    examples: [
      '"Based on my research, the market rate for this position is $X-Y, and given my experience..."',
      '"According to industry reports, professionals with my background typically earn..."'
    ],
    difficulty: 'beginner',
    effectiveness: 85
  },
  {
    id: '2',
    title: 'Value Proposition Method',
    description: 'Highlight your unique value and contributions to justify higher compensation.',
    tips: [
      'Quantify your achievements and impact',
      'Highlight unique skills and experiences',
      'Show how you solve company problems',
      'Demonstrate ROI of hiring you'
    ],
    examples: [
      '"In my previous role, I increased revenue by 25% through..."',
      '"My expertise in X technology could help the team achieve..."'
    ],
    difficulty: 'intermediate',
    effectiveness: 90
  },
  {
    id: '3',
    title: 'Package Negotiation',
    description: 'Negotiate the entire compensation package, not just salary.',
    tips: [
      'Consider equity, bonuses, and benefits',
      'Negotiate flexible work arrangements',
      'Ask for professional development budget',
      'Discuss vacation time and other perks'
    ],
    examples: [
      '"While the base salary is important, I\'d also like to discuss..."',
      '"Could we explore additional equity or performance bonuses?"'
    ],
    difficulty: 'advanced',
    effectiveness: 88
  }
];

interface SalaryAnalysisProps {
  onCalculateSalary?: (criteria: any) => void;
  onGenerateNegotiationPlan?: (strategy: NegotiationStrategy) => void;
}

export const SalaryAnalysis: React.FC<SalaryAnalysisProps> = ({
  onCalculateSalary,
  onGenerateNegotiationPlan
}) => {
  const [activeTab, setActiveTab] = useState<'analysis' | 'calculator' | 'negotiation' | 'comparison'>('analysis');
  const [selectedRole, setSelectedRole] = useState('Software Engineer');
  const [selectedLocation, setSelectedLocation] = useState('San Francisco, CA');
  const [selectedExperience, setSelectedExperience] = useState('3-5 years');
  const [currentSalary, setCurrentSalary] = useState<number>(140000);
  const [targetSalary, setTargetSalary] = useState<number>(160000);

  const currentData = mockSalaryData.find(data => 
    data.role === selectedRole && 
    data.location === selectedLocation && 
    data.experience === selectedExperience
  ) || mockSalaryData[0];

  const calculateComparison = (): SalaryComparison => {
    const marketMedian = currentData?.baseSalary?.median || 0;
    const difference = currentSalary - marketMedian;
    const differencePercentage = marketMedian > 0 ? (difference / marketMedian) * 100 : 0;

    let percentile = 50;
    if (currentData && currentSalary >= currentData.baseSalary.max) percentile = 95;
    else if (currentData && currentSalary >= currentData.baseSalary.average) percentile = 75;
    else if (currentData && currentSalary >= currentData.baseSalary.median) percentile = 60;
    else if (currentData && currentSalary >= currentData.baseSalary.min) percentile = 25;
    else percentile = 10;

    let recommendation = '';
    if (differencePercentage > 10) {
      recommendation = 'Your salary is above market rate. You\'re in a strong position.';
    } else if (differencePercentage > 0) {
      recommendation = 'Your salary is slightly above market median. Consider negotiating for additional benefits.';
    } else if (differencePercentage > -10) {
      recommendation = 'Your salary is close to market rate. There\'s room for negotiation.';
    } else {
      recommendation = 'Your salary is below market rate. You should consider negotiating for an increase.';
    }

    return {
      yourSalary: currentSalary,
      marketMedian,
      percentile,
      difference,
      differencePercentage,
      recommendation
    };
  };

  const getTrendIcon = (trend: string, percentage: number) => {
    if (trend === 'increasing') {
      return <ArrowTrendingUpIcon className="h-5 w-5 text-green-500" />;
    } else if (trend === 'decreasing') {
      return <ArrowTrendingDownIcon className="h-5 w-5 text-red-500" />;
    }
    return <ChartBarIcon className="h-5 w-5 text-blue-500" />;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const SalaryOverview: React.FC = () => (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Salary Analysis Criteria</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="Software Engineer">Software Engineer</option>
              <option value="Product Manager">Product Manager</option>
              <option value="Data Scientist">Data Scientist</option>
              <option value="Designer">Designer</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="San Francisco, CA">San Francisco, CA</option>
              <option value="New York, NY">New York, NY</option>
              <option value="Seattle, WA">Seattle, WA</option>
              <option value="Austin, TX">Austin, TX</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Experience</label>
            <select
              value={selectedExperience}
              onChange={(e) => setSelectedExperience(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="0-2 years">0-2 years</option>
              <option value="3-5 years">3-5 years</option>
              <option value="5-7 years">5-7 years</option>
              <option value="7+ years">7+ years</option>
            </select>
          </div>
        </div>
      </div>

      {/* Salary Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Base Salary Range</h3>
            {currentData && (
            <div className="flex items-center space-x-1">
              {getTrendIcon(currentData.marketTrend, currentData.trendPercentage)}
              <span className={`text-sm font-medium ${
                currentData.marketTrend === 'increasing' ? 'text-green-600' :
                currentData.marketTrend === 'decreasing' ? 'text-red-600' : 'text-blue-600'
              }`}>
                {currentData.trendPercentage > 0 ? '+' : ''}{currentData.trendPercentage.toFixed(1)}%
              </span>
            </div>
            )}
          </div>

          {currentData && (
          <>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Minimum:</span>
              <span className="font-semibold text-gray-900">{formatCurrency(currentData.baseSalary.min)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Median:</span>
              <span className="font-semibold text-primary-600 text-lg">{formatCurrency(currentData.baseSalary.median)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Average:</span>
              <span className="font-semibold text-gray-900">{formatCurrency(currentData.baseSalary.average)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Maximum:</span>
              <span className="font-semibold text-gray-900">{formatCurrency(currentData.baseSalary.max)}</span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Based on {currentData.dataPoints.toLocaleString()} data points</span>
              <span>Updated {new Date(currentData.lastUpdated).toLocaleDateString()}</span>
            </div>
          </div>
          </>
          )}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Total Compensation</h3>

          {currentData && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Base Salary:</span>
              <span className="font-semibold text-gray-900">{formatCurrency(currentData.breakdown.baseSalary)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Annual Bonus:</span>
              <span className="font-semibold text-gray-900">{formatCurrency(currentData.breakdown.bonus)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Equity (Annual):</span>
              <span className="font-semibold text-gray-900">{formatCurrency(currentData.breakdown.equity)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Benefits Value:</span>
              <span className="font-semibold text-gray-900">{formatCurrency(currentData.breakdown.benefits)}</span>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-900 font-medium">Total Package:</span>
                <span className="font-bold text-primary-600 text-xl">
                  {formatCurrency(Object.values(currentData.breakdown).reduce((a, b) => a + b, 0))}
                </span>
              </div>
            </div>
          </div>
          )}
        </div>
      </div>

      {/* Salary Distribution Chart */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Salary Distribution</h3>
        {currentData && (
        <div className="relative">
          <div className="flex items-end space-x-2 h-32">
            {[
              { label: '10th', value: currentData.baseSalary.min, height: 20 },
              { label: '25th', value: currentData.baseSalary.min * 1.15, height: 40 },
              { label: '50th', value: currentData.baseSalary.median, height: 80 },
              { label: '75th', value: currentData.baseSalary.average, height: 60 },
              { label: '90th', value: currentData.baseSalary.max, height: 35 }
            ].map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-primary-500 rounded-t"
                  style={{ height: `${item.height}px` }}
                />
                <div className="text-xs text-gray-600 mt-2 text-center">
                  <div>{item.label}</div>
                  <div className="font-medium">{formatCurrency(item.value)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        )}
      </div>
    </div>
  );

  const SalaryCalculator: React.FC = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Salary Calculator</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Current Salary</label>
            <div className="relative">
              <CurrencyDollarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="number"
                value={currentSalary}
                onChange={(e) => setCurrentSalary(Number(e.target.value))}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter your current salary"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Target Salary</label>
            <div className="relative">
              <CurrencyDollarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="number"
                value={targetSalary}
                onChange={(e) => setTargetSalary(Number(e.target.value))}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter your target salary"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Results */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Salary Comparison</h3>
        {(() => {
          const comparison = calculateComparison();
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {formatCurrency(comparison.yourSalary)}
                  </div>
                  <div className="text-sm text-gray-600">Your Salary</div>
                </div>
                <div className="text-center p-4 bg-primary-50 rounded-lg">
                  <div className="text-2xl font-bold text-primary-600 mb-1">
                    {formatCurrency(comparison.marketMedian)}
                  </div>
                  <div className="text-sm text-gray-600">Market Median</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {comparison.percentile}th
                  </div>
                  <div className="text-sm text-gray-600">Percentile</div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  {comparison.difference >= 0 ? (
                    <ArrowUpIcon className="h-5 w-5 text-green-500" />
                  ) : (
                    <ArrowDownIcon className="h-5 w-5 text-red-500" />
                  )}
                  <span className={`font-semibold ${
                    comparison.difference >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {comparison.difference >= 0 ? '+' : ''}{formatCurrency(comparison.difference)}
                  </span>
                  <span className="text-gray-600">
                    ({comparison.differencePercentage >= 0 ? '+' : ''}{comparison.differencePercentage.toFixed(1)}%)
                  </span>
                </div>
                <p className="text-gray-700">{comparison.recommendation}</p>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );

  const NegotiationGuide: React.FC = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Negotiation Strategies</h3>
        <div className="space-y-6">
          {negotiationStrategies.map((strategy) => (
            <div key={strategy.id} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">{strategy.title}</h4>
                  <p className="text-gray-600 mb-3">{strategy.description}</p>
                  <div className="flex items-center space-x-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      strategy.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                      strategy.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {strategy.difficulty}
                    </span>
                    <div className="flex items-center space-x-1">
                      <span className="text-sm text-gray-600">Effectiveness:</span>
                      <span className="font-medium text-primary-600">{strategy.effectiveness}%</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onGenerateNegotiationPlan?.(strategy)}
                  className="px-4 py-2 text-sm font-medium text-primary-600 border border-primary-600 rounded-md hover:bg-primary-50 transition-colors"
                >
                  Use Strategy
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Key Tips:</h5>
                  <ul className="space-y-1">
                    {strategy.tips.map((tip, index) => (
                      <li key={index} className="flex items-start space-x-2 text-sm text-gray-600">
                        <LightBulbIcon className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Example Phrases:</h5>
                  <div className="space-y-2">
                    {strategy.examples.map((example, index) => (
                      <div key={index} className="bg-gray-50 rounded p-3">
                        <p className="text-sm text-gray-700 italic">"{example}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Negotiation Checklist */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Pre-Negotiation Checklist</h3>
        <div className="space-y-3">
          {[
            'Research market rates for your role and location',
            'Document your achievements and quantifiable impact',
            'Prepare your value proposition and unique selling points',
            'Practice your negotiation conversation',
            'Consider the entire compensation package',
            'Set your minimum acceptable offer',
            'Plan your timing (avoid busy periods)',
            'Prepare for potential counteroffers'
          ].map((item, index) => (
            <div key={index} className="flex items-start space-x-3">
              <input
                type="checkbox"
                className="mt-1 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-gray-700">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'analysis', name: 'Market Analysis', icon: ChartBarIcon },
    { id: 'calculator', name: 'Salary Calculator', icon: CalculatorIcon },
    { id: 'negotiation', name: 'Negotiation Guide', icon: ChatBubbleLeftRightIcon }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Salary Analysis & Negotiation</h2>
        <p className="text-gray-600 mt-1">Research market rates and develop negotiation strategies</p>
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
        {activeTab === 'analysis' && <SalaryOverview />}
        {activeTab === 'calculator' && <SalaryCalculator />}
        {activeTab === 'negotiation' && <NegotiationGuide />}
      </div>
    </div>
  );
};
