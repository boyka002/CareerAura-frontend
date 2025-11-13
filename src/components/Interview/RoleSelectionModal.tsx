import React, { useState, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, BriefcaseIcon, CodeBracketIcon, ServerIcon, ChartBarIcon, DevicePhoneMobileIcon, CpuChipIcon } from '@heroicons/react/24/outline';

interface RoleSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRole: (role: string, experience: string, difficulty: string) => void;
  interviewType: 'practice' | 'mock';
}

const POPULAR_ROLES = [
  { name: 'Frontend Developer', icon: CodeBracketIcon, color: 'from-blue-500 to-blue-600' },
  { name: 'Backend Developer', icon: ServerIcon, color: 'from-green-500 to-green-600' },
  { name: 'Full Stack Developer', icon: CpuChipIcon, color: 'from-purple-500 to-purple-600' },
  { name: 'Mobile Developer', icon: DevicePhoneMobileIcon, color: 'from-pink-500 to-pink-600' },
  { name: 'Data Scientist', icon: ChartBarIcon, color: 'from-yellow-500 to-yellow-600' },
  { name: 'DevOps Engineer', icon: ServerIcon, color: 'from-red-500 to-red-600' },
  { name: 'UI/UX Designer', icon: DevicePhoneMobileIcon, color: 'from-indigo-500 to-indigo-600' },
  { name: 'Product Manager', icon: BriefcaseIcon, color: 'from-teal-500 to-teal-600' },
];

const EXPERIENCE_LEVELS = [
  { value: 'fresher', label: 'Fresher', description: '0-1 years', color: 'from-green-500 to-green-600' },
  { value: 'junior', label: 'Junior', description: '1-3 years', color: 'from-blue-500 to-blue-600' },
  { value: 'mid', label: 'Mid-Level', description: '3-5 years', color: 'from-purple-500 to-purple-600' },
  { value: 'senior', label: 'Senior', description: '5-8 years', color: 'from-orange-500 to-orange-600' },
  { value: 'lead', label: 'Lead/Principal', description: '8+ years', color: 'from-red-500 to-red-600' },
];

const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy', description: 'Basic concepts & fundamentals', color: 'from-green-500 to-green-600' },
  { value: 'medium', label: 'Medium', description: 'Practical applications', color: 'from-yellow-500 to-yellow-600' },
  { value: 'hard', label: 'Hard', description: 'Advanced & complex scenarios', color: 'from-red-500 to-red-600' },
  { value: 'mixed', label: 'Mixed', description: 'Variety of difficulty levels', color: 'from-purple-500 to-purple-600' },
];

export const RoleSelectionModal: React.FC<RoleSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelectRole,
  interviewType,
}) => {
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [customRole, setCustomRole] = useState<string>('');
  const [useCustom, setUseCustom] = useState<boolean>(false);
  const [selectedExperience, setSelectedExperience] = useState<string>('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('');

  const handleSubmit = () => {
    const role = useCustom ? customRole.trim() : selectedRole;
    if (role && selectedExperience && selectedDifficulty) {
      onSelectRole(role, selectedExperience, selectedDifficulty);
      // Reset state
      setSelectedRole('');
      setCustomRole('');
      setUseCustom(false);
      setSelectedExperience('');
      setSelectedDifficulty('');
    }
  };

  const handleRoleClick = (roleName: string) => {
    setSelectedRole(roleName);
    setUseCustom(false);
  };

  const handleCustomInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomRole(e.target.value);
    setUseCustom(true);
    setSelectedRole('');
  };

  const isValid = (useCustom ? customRole.trim().length > 0 : selectedRole.length > 0) &&
                  selectedExperience.length > 0 &&
                  selectedDifficulty.length > 0;

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <Dialog.Title
                      as="h3"
                      className="text-2xl font-bold text-gray-900"
                    >
                      {interviewType === 'practice' ? '⚡ Quick Practice' : '🎯 Mock Interview'}
                    </Dialog.Title>
                    <p className="text-sm text-gray-600 mt-1">
                      {interviewType === 'practice' 
                        ? '5-8 questions • ~15 minutes • Technical & Behavioral'
                        : '15-20 questions • ~45 minutes • Comprehensive Assessment'
                      }
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                {/* Content */}
                <div className="space-y-6">
                  {/* Popular Roles */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      Popular Roles
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {POPULAR_ROLES.map((role) => {
                        const Icon = role.icon;
                        const isSelected = selectedRole === role.name && !useCustom;
                        
                        return (
                          <button
                            key={role.name}
                            onClick={() => handleRoleClick(role.name)}
                            className={`
                              relative p-4 rounded-xl border-2 transition-all duration-200
                              ${isSelected
                                ? 'border-primary-500 bg-primary-50 shadow-md'
                                : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                              }
                            `}
                          >
                            <div className={`
                              w-10 h-10 mx-auto mb-2 rounded-lg flex items-center justify-center
                              bg-gradient-to-br ${role.color}
                            `}>
                              <Icon className="h-5 w-5 text-white" />
                            </div>
                            <p className="text-xs font-medium text-gray-900 text-center leading-tight">
                              {role.name}
                            </p>
                            {isSelected && (
                              <div className="absolute top-2 right-2 w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center">
                                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-white text-gray-500 font-medium">OR</span>
                    </div>
                  </div>

                  {/* Custom Role Input */}
                  <div>
                    <label htmlFor="customRole" className="block text-sm font-semibold text-gray-700 mb-2">
                      Enter Custom Role
                    </label>
                    <input
                      id="customRole"
                      type="text"
                      value={customRole}
                      onChange={handleCustomInputChange}
                      placeholder="e.g., Machine Learning Engineer, Cloud Architect..."
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all text-gray-900 placeholder-gray-400"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      💡 Tip: Be specific for better tailored questions
                    </p>
                  </div>

                  {/* Experience Level */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      Experience Level
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {EXPERIENCE_LEVELS.map((exp) => {
                        const isSelected = selectedExperience === exp.value;

                        return (
                          <button
                            key={exp.value}
                            onClick={() => setSelectedExperience(exp.value)}
                            className={`
                              relative p-3 rounded-xl border-2 transition-all duration-200 text-center
                              ${isSelected
                                ? 'border-primary-500 bg-primary-50 shadow-md'
                                : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                              }
                            `}
                          >
                            <div className={`
                              w-8 h-8 mx-auto mb-2 rounded-lg flex items-center justify-center text-white text-xs font-bold
                              bg-gradient-to-br ${exp.color}
                            `}>
                              {exp.label.charAt(0)}
                            </div>
                            <p className="text-xs font-medium text-gray-900 mb-1">
                              {exp.label}
                            </p>
                            <p className="text-xs text-gray-500">
                              {exp.description}
                            </p>
                            {isSelected && (
                              <div className="absolute top-2 right-2 w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center">
                                <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Difficulty Level */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      Difficulty Level
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {DIFFICULTY_LEVELS.map((diff) => {
                        const isSelected = selectedDifficulty === diff.value;

                        return (
                          <button
                            key={diff.value}
                            onClick={() => setSelectedDifficulty(diff.value)}
                            className={`
                              relative p-3 rounded-xl border-2 transition-all duration-200 text-center
                              ${isSelected
                                ? 'border-primary-500 bg-primary-50 shadow-md'
                                : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                              }
                            `}
                          >
                            <div className={`
                              w-8 h-8 mx-auto mb-2 rounded-lg flex items-center justify-center text-white text-xs font-bold
                              bg-gradient-to-br ${diff.color}
                            `}>
                              {diff.label.charAt(0)}
                            </div>
                            <p className="text-xs font-medium text-gray-900 mb-1">
                              {diff.label}
                            </p>
                            <p className="text-xs text-gray-500">
                              {diff.description}
                            </p>
                            {isSelected && (
                              <div className="absolute top-2 right-2 w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center">
                                <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                    <button
                      onClick={onClose}
                      className="px-6 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={!isValid}
                      className={`
                        px-6 py-2.5 text-sm font-semibold text-white rounded-lg transition-all
                        ${isValid
                          ? 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 shadow-md hover:shadow-lg'
                          : 'bg-gray-300 cursor-not-allowed'
                        }
                      `}
                    >
                      Start Interview →
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

