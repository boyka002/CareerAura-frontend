import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  SparklesIcon, 
  DocumentTextIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  PencilSquareIcon
} from '@heroicons/react/24/outline';

interface ResumeAIEnhancementLoaderProps {
  onComplete?: () => void;
}

const loadingSteps = [
  { id: 1, text: 'Analyzing your resume content...', icon: DocumentTextIcon, duration: 3000 },
  { id: 2, text: 'Optimizing keywords for ATS...', icon: SparklesIcon, duration: 3500 },
  { id: 3, text: 'Enhancing job descriptions...', icon: PencilSquareIcon, duration: 3000 },
  { id: 4, text: 'Restructuring for maximum impact...', icon: ArrowPathIcon, duration: 3000 },
  { id: 5, text: 'Generating PDF...', icon: CheckCircleIcon, duration: 2500 },
];

export const ResumeAIEnhancementLoader: React.FC<ResumeAIEnhancementLoaderProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    if (currentStep < loadingSteps.length) {
      const timer = setTimeout(() => {
        setCompletedSteps(prev => [...prev, currentStep]);
        setCurrentStep(prev => prev + 1);
      }, loadingSteps[currentStep].duration);

      return () => clearTimeout(timer);
    } else if (currentStep === loadingSteps.length && onComplete) {
      const finalTimer = setTimeout(() => {
        onComplete();
      }, 500);
      return () => clearTimeout(finalTimer);
    }
  }, [currentStep, onComplete]);

  const progress = ((currentStep) / loadingSteps.length) * 100;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-8 md:p-12 max-w-2xl w-full mx-4 shadow-2xl"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full mb-4"
          >
            <SparklesIcon className="w-10 h-10 text-white" />
          </motion.div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            ✨ Enhancing Your Resume with AI
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Our AI is making your resume more professional and ATS-friendly
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
            <span>Progress</span>
            <span className="font-semibold">{Math.round(progress)}%</span>
          </div>
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-purple-500 to-pink-600 rounded-full"
            />
          </div>
        </div>

        {/* Loading Steps */}
        <div className="space-y-4 mb-8">
          {loadingSteps.map((step, index) => {
            const isCompleted = completedSteps.includes(index);
            const isCurrent = currentStep === index;
            const isPending = currentStep < index;
            const Icon = step.icon;

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex items-center space-x-4 p-4 rounded-lg transition-all ${
                  isCompleted 
                    ? 'bg-green-50 dark:bg-green-900/20' 
                    : isCurrent 
                    ? 'bg-purple-50 dark:bg-purple-900/20' 
                    : 'bg-gray-50 dark:bg-gray-700/50'
                }`}
              >
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  isCompleted 
                    ? 'bg-green-500' 
                    : isCurrent 
                    ? 'bg-purple-500 animate-pulse' 
                    : 'bg-gray-300 dark:bg-gray-600'
                }`}>
                  {isCompleted ? (
                    <CheckCircleIcon className="w-6 h-6 text-white" />
                  ) : (
                    <Icon className={`w-5 h-5 ${isCurrent ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`} />
                  )}
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-medium ${
                    isCompleted 
                      ? 'text-green-700 dark:text-green-300' 
                      : isCurrent 
                      ? 'text-purple-700 dark:text-purple-300' 
                      : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {step.text}
                  </p>
                </div>
                {isCurrent && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="flex-shrink-0"
                  >
                    <ArrowPathIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Info Box */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-700 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <SparklesIcon className="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-purple-900 dark:text-purple-200">
              <p className="font-semibold mb-1">What's being enhanced:</p>
              <ul className="space-y-1 text-purple-700 dark:text-purple-300">
                <li>• Rewriting content for clarity and impact</li>
                <li>• Adding industry-standard keywords</li>
                <li>• Improving grammar and formatting</li>
                <li>• Optimizing for ATS compatibility</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Estimated Time */}
        <div className="text-center mt-6 text-sm text-gray-500 dark:text-gray-400">
          ⏱️ This usually takes 15-20 seconds
        </div>
      </motion.div>
    </div>
  );
};

export default ResumeAIEnhancementLoader;

