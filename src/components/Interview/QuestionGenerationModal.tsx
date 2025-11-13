import React, { useState } from 'react';
import { XMarkIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { QuestionType, QuestionFormat, ExperienceLevel, CreateQuestionBankDto } from '@/types/question-bank';

interface QuestionGenerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (data: CreateQuestionBankDto) => void;
  isGenerating?: boolean;
}

export const QuestionGenerationModal: React.FC<QuestionGenerationModalProps> = ({
  isOpen,
  onClose,
  onGenerate,
  isGenerating = false,
}) => {
  const [jobRole, setJobRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(ExperienceLevel.MID);
  const [questionType, setQuestionType] = useState<QuestionType>(QuestionType.TECHNICAL);
  const [customTopic, setCustomTopic] = useState('');
  const [questionFormat, setQuestionFormat] = useState<QuestionFormat>(QuestionFormat.BOTH);
  const [questionCount, setQuestionCount] = useState(10);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data: CreateQuestionBankDto = {
      questionType,
      questionCount,
    };

    if (questionType === QuestionType.CUSTOM_TOPIC) {
      data.customTopic = customTopic;
      data.questionFormat = questionFormat;
    } else if (questionType === QuestionType.TECHNICAL) {
      data.jobRole = jobRole;
      data.experienceLevel = experienceLevel;
      data.questionFormat = questionFormat;
    } else {
      // Behavioral
      data.jobRole = jobRole;
      data.experienceLevel = experienceLevel;
    }

    onGenerate(data);
  };

  const isFormValid = () => {
    if (questionType === QuestionType.CUSTOM_TOPIC) {
      return customTopic.trim().length > 0;
    }
    return jobRole.trim().length > 0;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl transform transition-all">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                <SparklesIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Generate Question Bank
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  AI-powered personalized questions
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Question Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Question Type
              </label>
              <div className="space-y-2">
                <label className="flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-primary-500 dark:hover:border-primary-400 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 dark:has-[:checked]:bg-primary-900/20">
                  <input
                    type="radio"
                    name="questionType"
                    value={QuestionType.TECHNICAL}
                    checked={questionType === QuestionType.TECHNICAL}
                    onChange={(e) => setQuestionType(e.target.value as QuestionType)}
                    className="w-4 h-4 text-primary-600"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-900 dark:text-white">
                    Technical Questions
                  </span>
                </label>

                <label className="flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-primary-500 dark:hover:border-primary-400 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 dark:has-[:checked]:bg-primary-900/20">
                  <input
                    type="radio"
                    name="questionType"
                    value={QuestionType.BEHAVIORAL}
                    checked={questionType === QuestionType.BEHAVIORAL}
                    onChange={(e) => setQuestionType(e.target.value as QuestionType)}
                    className="w-4 h-4 text-primary-600"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-900 dark:text-white">
                    Behavioral Questions
                  </span>
                </label>

                <label className="flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-primary-500 dark:hover:border-primary-400 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 dark:has-[:checked]:bg-primary-900/20">
                  <input
                    type="radio"
                    name="questionType"
                    value={QuestionType.CUSTOM_TOPIC}
                    checked={questionType === QuestionType.CUSTOM_TOPIC}
                    onChange={(e) => setQuestionType(e.target.value as QuestionType)}
                    className="w-4 h-4 text-primary-600"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-900 dark:text-white">
                    Custom Topic
                  </span>
                </label>
              </div>
            </div>

            {/* Conditional Fields */}
            {questionType === QuestionType.CUSTOM_TOPIC ? (
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Topic
                </label>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="e.g., Binary Search, React Hooks, System Design"
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:bg-gray-700 dark:text-white transition-all"
                  required
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Job Role
                  </label>
                  <input
                    type="text"
                    value={jobRole}
                    onChange={(e) => setJobRole(e.target.value)}
                    placeholder="e.g., Software Engineer, Product Manager"
                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:bg-gray-700 dark:text-white transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Experience Level
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:bg-gray-700 dark:text-white transition-all"
                  >
                    <option value={ExperienceLevel.JUNIOR}>Junior (0-2 years)</option>
                    <option value={ExperienceLevel.MID}>Mid-Level (3-5 years)</option>
                    <option value={ExperienceLevel.SENIOR}>Senior (5+ years)</option>
                  </select>
                </div>
              </>
            )}

            {/* Question Format (for Technical and Custom Topic) */}
            {(questionType === QuestionType.TECHNICAL || questionType === QuestionType.CUSTOM_TOPIC) && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Question Format
                </label>
                <div className="flex flex-wrap gap-3">
                  <label className="flex items-center px-4 py-2 border-2 rounded-lg cursor-pointer transition-all hover:border-primary-500 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 dark:has-[:checked]:bg-primary-900/20">
                    <input
                      type="radio"
                      name="questionFormat"
                      value={QuestionFormat.TEXT}
                      checked={questionFormat === QuestionFormat.TEXT}
                      onChange={(e) => setQuestionFormat(e.target.value as QuestionFormat)}
                      className="w-4 h-4 text-primary-600"
                    />
                    <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                      Text-based
                    </span>
                  </label>

                  <label className="flex items-center px-4 py-2 border-2 rounded-lg cursor-pointer transition-all hover:border-primary-500 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 dark:has-[:checked]:bg-primary-900/20">
                    <input
                      type="radio"
                      name="questionFormat"
                      value={QuestionFormat.PROGRAMMING}
                      checked={questionFormat === QuestionFormat.PROGRAMMING}
                      onChange={(e) => setQuestionFormat(e.target.value as QuestionFormat)}
                      className="w-4 h-4 text-primary-600"
                    />
                    <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                      Programming
                    </span>
                  </label>

                  <label className="flex items-center px-4 py-2 border-2 rounded-lg cursor-pointer transition-all hover:border-primary-500 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 dark:has-[:checked]:bg-primary-900/20">
                    <input
                      type="radio"
                      name="questionFormat"
                      value={QuestionFormat.BOTH}
                      checked={questionFormat === QuestionFormat.BOTH}
                      onChange={(e) => setQuestionFormat(e.target.value as QuestionFormat)}
                      className="w-4 h-4 text-primary-600"
                    />
                    <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                      Both
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Question Count */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Number of Questions: <span className="text-primary-600">{questionCount}</span>
              </label>
              <input
                type="range"
                min="5"
                max="30"
                value={questionCount}
                onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
              />
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span>5</span>
                <span>30</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isGenerating}
                className="flex-1 px-6 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!isFormValid() || isGenerating}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <SparklesIcon className="h-5 w-5" />
                    <span>Generate Questions</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

