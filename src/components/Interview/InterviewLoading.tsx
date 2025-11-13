import React from 'react';
import { motion } from 'framer-motion';
import { 
  SparklesIcon, 
  CpuChipIcon, 
  LightBulbIcon,
  ClockIcon 
} from '@heroicons/react/24/outline';

interface InterviewLoadingProps {
  type: 'practice' | 'mock';
  role: string;
}

const InterviewLoading: React.FC<InterviewLoadingProps> = ({ type, role }) => {
  const isPractice = type === 'practice';
  
  const loadingSteps = [
    {
      icon: CpuChipIcon,
      text: 'Analyzing your role requirements...',
      delay: 0
    },
    {
      icon: SparklesIcon,
      text: 'Generating AI-powered questions...',
      delay: 1
    },
    {
      icon: LightBulbIcon,
      text: 'Customizing difficulty level...',
      delay: 2
    },
    {
      icon: ClockIcon,
      text: 'Preparing your interview session...',
      delay: 3
    }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 text-center"
      >
        {/* Header */}
        <div className="mb-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
              isPractice 
                ? 'bg-gradient-to-br from-primary-500 to-primary-600' 
                : 'bg-gradient-to-br from-secondary-500 to-secondary-600'
            }`}
          >
            <SparklesIcon className="h-8 w-8 text-white" />
          </motion.div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Setting up your {isPractice ? 'Quick Practice' : 'Mock Interview'}
          </h2>
          
          <p className="text-gray-600">
            Preparing {isPractice ? '5-8' : '15-20'} questions for <span className="font-semibold text-gray-900">{role}</span>
          </p>
        </div>

        {/* Loading Steps */}
        <div className="space-y-4 mb-8">
          {loadingSteps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: step.delay * 0.5, duration: 0.5 }}
              className="flex items-center space-x-3 text-left"
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                isPractice 
                  ? 'bg-primary-100 text-primary-600' 
                  : 'bg-secondary-100 text-secondary-600'
              }`}>
                <step.icon className="h-4 w-4" />
              </div>
              <span className="text-gray-700 text-sm">{step.text}</span>
            </motion.div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 4, ease: "easeInOut" }}
              className={`h-2 rounded-full ${
                isPractice 
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600' 
                  : 'bg-gradient-to-r from-secondary-500 to-secondary-600'
              }`}
            />
          </div>
        </div>

        {/* Estimated Time */}
        <div className="text-sm text-gray-500">
          <ClockIcon className="h-4 w-4 inline mr-1" />
          This usually takes 10-15 seconds
        </div>
      </motion.div>
    </div>
  );
};

export default InterviewLoading;
