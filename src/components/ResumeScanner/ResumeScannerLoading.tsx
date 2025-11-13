import React, { useState, useEffect } from 'react';
import { 
  DocumentMagnifyingGlassIcon, 
  CheckCircleIcon,
  SparklesIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

interface ResumeScannerLoadingProps {
  onComplete?: () => void;
}

const loadingSteps = [
  { id: 1, text: 'Analyzing resume structure...', icon: DocumentMagnifyingGlassIcon, duration: 3000 },
  { id: 2, text: 'Extracting skills and experience...', icon: SparklesIcon, duration: 3500 },
  { id: 3, text: 'Comparing with job description...', icon: ChartBarIcon, duration: 3000 },
  { id: 4, text: 'Generating recommendations...', icon: CheckCircleIcon, duration: 2500 },
];

export const ResumeScannerLoading: React.FC<ResumeScannerLoadingProps> = ({ onComplete }) => {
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
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full mb-4 animate-pulse">
              <DocumentMagnifyingGlassIcon className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              Scanning Your Resume
            </h2>
            <p className="text-gray-600">
              Our AI is analyzing your resume against the job description
            </p>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span className="font-semibold">{Math.round(progress)}%</span>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Loading Steps */}
          <div className="space-y-4">
            {loadingSteps.map((step, index) => {
              const isCompleted = completedSteps.includes(index);
              const isCurrent = currentStep === index;
              const isPending = currentStep < index;
              const Icon = step.icon;

              return (
                <div
                  key={step.id}
                  className={`flex items-center space-x-4 p-4 rounded-lg transition-all duration-300 ${
                    isCompleted
                      ? 'bg-green-50 border border-green-200'
                      : isCurrent
                      ? 'bg-primary-50 border border-primary-200'
                      : 'bg-gray-50 border border-gray-200'
                  }`}
                >
                  {/* Icon */}
                  <div
                    className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isCompleted
                        ? 'bg-green-500'
                        : isCurrent
                        ? 'bg-primary-500 animate-pulse'
                        : 'bg-gray-300'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircleIcon className="w-6 h-6 text-white" />
                    ) : (
                      <Icon
                        className={`w-6 h-6 ${
                          isCurrent ? 'text-white' : 'text-gray-500'
                        }`}
                      />
                    )}
                  </div>

                  {/* Text */}
                  <div className="flex-1">
                    <p
                      className={`text-sm font-medium transition-colors ${
                        isCompleted
                          ? 'text-green-700'
                          : isCurrent
                          ? 'text-primary-700'
                          : 'text-gray-500'
                      }`}
                    >
                      {step.text}
                    </p>
                  </div>

                  {/* Status Indicator */}
                  {isCurrent && (
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Fun Fact or Tip */}
          <div className="mt-8 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
            <div className="flex items-start space-x-3">
              <SparklesIcon className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-purple-900 mb-1">
                  💡 Pro Tip
                </p>
                <p className="text-sm text-purple-700">
                  Tailoring your resume to match the job description can increase your chances of getting an interview by up to 40%!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            This usually takes 15-30 seconds
          </p>
        </div>
      </div>
    </div>
  );
};

