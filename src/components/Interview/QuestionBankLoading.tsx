import React from 'react';
import { motion } from 'framer-motion';
import { 
  SparklesIcon, 
  CpuChipIcon, 
  LightBulbIcon,
  ClockIcon,
  BookOpenIcon,
  CodeBracketIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';

interface QuestionBankLoadingProps {
  questionType: 'technical' | 'behavioral' | 'custom_topic';
  questionCount: number;
  jobRole?: string;
  customTopic?: string;
}

const QuestionBankLoading: React.FC<QuestionBankLoadingProps> = ({ 
  questionType, 
  questionCount,
  jobRole,
  customTopic
}) => {
  const isTechnical = questionType === 'technical';
  const isBehavioral = questionType === 'behavioral';
  const isCustom = questionType === 'custom_topic';
  
  const getLoadingSteps = () => {
    if (isTechnical) {
      return [
        {
          icon: CpuChipIcon,
          text: 'Analyzing technical requirements...',
          delay: 0
        },
        {
          icon: CodeBracketIcon,
          text: 'Generating code examples and solutions...',
          delay: 1
        },
        {
          icon: LightBulbIcon,
          text: 'Creating detailed explanations...',
          delay: 2
        },
        {
          icon: BookOpenIcon,
          text: 'Finalizing your question bank...',
          delay: 3
        }
      ];
    } else if (isBehavioral) {
      return [
        {
          icon: ChatBubbleLeftRightIcon,
          text: 'Analyzing behavioral patterns...',
          delay: 0
        },
        {
          icon: SparklesIcon,
          text: 'Generating STAR method frameworks...',
          delay: 1
        },
        {
          icon: LightBulbIcon,
          text: 'Creating example answers...',
          delay: 2
        },
        {
          icon: BookOpenIcon,
          text: 'Finalizing your question bank...',
          delay: 3
        }
      ];
    } else {
      return [
        {
          icon: CpuChipIcon,
          text: `Analyzing "${customTopic}" topic...`,
          delay: 0
        },
        {
          icon: SparklesIcon,
          text: 'Generating targeted questions...',
          delay: 1
        },
        {
          icon: LightBulbIcon,
          text: 'Creating comprehensive explanations...',
          delay: 2
        },
        {
          icon: BookOpenIcon,
          text: 'Finalizing your question bank...',
          delay: 3
        }
      ];
    }
  };

  const loadingSteps = getLoadingSteps();

  const getTitle = () => {
    if (isTechnical) return 'Generating Technical Questions';
    if (isBehavioral) return 'Generating Behavioral Questions';
    return 'Generating Custom Questions';
  };

  const getDescription = () => {
    if (isTechnical) {
      return `Creating ${questionCount} technical questions for ${jobRole || 'Software Engineer'}`;
    } else if (isBehavioral) {
      return `Creating ${questionCount} behavioral questions for ${jobRole || 'Professional'}`;
    } else {
      return `Creating ${questionCount} questions about "${customTopic}"`;
    }
  };

  const getGradientColors = () => {
    if (isTechnical) return 'from-blue-500 to-blue-600';
    if (isBehavioral) return 'from-purple-500 to-purple-600';
    return 'from-green-500 to-green-600';
  };

  const getIconBgColors = () => {
    if (isTechnical) return 'bg-blue-100 text-blue-600';
    if (isBehavioral) return 'bg-purple-100 text-purple-600';
    return 'bg-green-100 text-green-600';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 text-center shadow-2xl"
      >
        {/* Header */}
        <div className="mb-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center bg-gradient-to-br ${getGradientColors()}`}
          >
            <SparklesIcon className="h-8 w-8 text-white" />
          </motion.div>
          
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {getTitle()}
          </h2>
          
          <p className="text-gray-600 dark:text-gray-300">
            {getDescription()}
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
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getIconBgColors()}`}>
                <step.icon className="h-4 w-4" />
              </div>
              <span className="text-gray-700 dark:text-gray-300 text-sm">{step.text}</span>
            </motion.div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 4, ease: "easeInOut" }}
              className={`h-2 rounded-full bg-gradient-to-r ${getGradientColors()}`}
            />
          </div>
        </div>

        {/* Estimated Time */}
        <div className="text-sm text-gray-500 dark:text-gray-400">
          <ClockIcon className="h-4 w-4 inline mr-1" />
          This usually takes 15-30 seconds
        </div>

        {/* Fun Fact */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-6 p-4 bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-gray-700 dark:to-gray-700 rounded-lg"
        >
          <p className="text-xs text-gray-600 dark:text-gray-300">
            💡 <span className="font-semibold">Pro Tip:</span> You can add personal notes to each question after generation!
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default QuestionBankLoading;

