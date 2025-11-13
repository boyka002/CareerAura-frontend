import React, { useState } from 'react';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  BookOpenIcon,
  CodeBracketIcon,
  ChatBubbleLeftRightIcon,
  LightBulbIcon,
  TrashIcon,
  PencilIcon,
  CheckCircleIcon,
  StarIcon,
} from '@heroicons/react/24/outline';
import { UserQuestionBank, QuestionType } from '@/types/question-bank';
import { formatDistanceToNow } from 'date-fns';

interface QuestionBankDashboardProps {
  banks: UserQuestionBank[];
  isLoading: boolean;
  onCreateNew: () => void;
  onSelectBank: (bank: UserQuestionBank) => void;
  onDeleteBank: (bankId: string) => void;
  onRenameBank: (bankId: string, newTitle: string) => void;
}

export const QuestionBankDashboard: React.FC<QuestionBankDashboardProps> = ({
  banks,
  isLoading,
  onCreateNew,
  onSelectBank,
  onDeleteBank,
  onRenameBank,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<QuestionType | 'all'>('all');
  const [editingBankId, setEditingBankId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const filteredBanks = banks.filter((bank) => {
    const matchesSearch =
      bank.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bank.jobRole?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bank.customTopic?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter = filterType === 'all' || bank.questionType === filterType;

    return matchesSearch && matchesFilter;
  });

  const getTypeIcon = (type: QuestionType) => {
    switch (type) {
      case QuestionType.TECHNICAL:
        return <CodeBracketIcon className="h-5 w-5" />;
      case QuestionType.BEHAVIORAL:
        return <ChatBubbleLeftRightIcon className="h-5 w-5" />;
      case QuestionType.CUSTOM_TOPIC:
        return <LightBulbIcon className="h-5 w-5" />;
    }
  };

  const getTypeColor = (type: QuestionType) => {
    switch (type) {
      case QuestionType.TECHNICAL:
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case QuestionType.BEHAVIORAL:
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
      case QuestionType.CUSTOM_TOPIC:
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
    }
  };

  const handleStartEdit = (bank: UserQuestionBank) => {
    setEditingBankId(bank._id);
    setEditTitle(bank.title);
  };

  const handleSaveEdit = (bankId: string) => {
    if (editTitle.trim()) {
      onRenameBank(bankId, editTitle.trim());
    }
    setEditingBankId(null);
  };

  const handleCancelEdit = () => {
    setEditingBankId(null);
    setEditTitle('');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading question banks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            My Question Banks
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {banks.length} {banks.length === 1 ? 'bank' : 'banks'} created
          </p>
        </div>
        <button
          onClick={onCreateNew}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-primary-700 transition-all shadow-lg hover:shadow-xl"
        >
          <PlusIcon className="h-5 w-5" />
          <span>Create New Bank</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search question banks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:bg-gray-700 dark:text-white transition-all"
          />
        </div>
        <div className="relative">
          <FunnelIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as QuestionType | 'all')}
            className="pl-12 pr-8 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:bg-gray-700 dark:text-white transition-all appearance-none cursor-pointer"
          >
            <option value="all">All Types</option>
            <option value={QuestionType.TECHNICAL}>Technical</option>
            <option value={QuestionType.BEHAVIORAL}>Behavioral</option>
            <option value={QuestionType.CUSTOM_TOPIC}>Custom Topic</option>
          </select>
        </div>
      </div>

      {/* Question Banks Grid */}
      {filteredBanks.length === 0 ? (
        <div className="text-center py-20">
          <BookOpenIcon className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            {searchQuery || filterType !== 'all' ? 'No banks found' : 'No question banks yet'}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {searchQuery || filterType !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Create your first AI-powered question bank to get started'}
          </p>
          {!searchQuery && filterType === 'all' && (
            <button
              onClick={onCreateNew}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-primary-700 transition-all"
            >
              <PlusIcon className="h-5 w-5" />
              <span>Create Your First Bank</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBanks.map((bank) => (
            <div
              key={bank._id}
              className="group bg-white dark:bg-gray-800 rounded-2xl border-2 border-gray-200 dark:border-gray-700 hover:border-primary-500 dark:hover:border-primary-400 transition-all hover:shadow-xl cursor-pointer"
            >
              {/* Card Header */}
              <div
                onClick={() => onSelectBank(bank)}
                className="p-6 space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className={`p-3 rounded-xl ${getTypeColor(bank.questionType)}`}>
                    {getTypeIcon(bank.questionType)}
                  </div>
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                    {formatDistanceToNow(new Date(bank.createdAt), { addSuffix: true })}
                  </span>
                </div>

                {/* Title */}
                {editingBankId === bank._id ? (
                  <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-primary-500 rounded-lg dark:bg-gray-700 dark:text-white"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveEdit(bank._id);
                        if (e.key === 'Escape') handleCancelEdit();
                      }}
                    />
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleSaveEdit(bank._id)}
                        className="flex-1 px-3 py-1.5 bg-primary-500 text-white text-sm rounded-lg hover:bg-primary-600"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="flex-1 px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2">
                    {bank.title}
                  </h3>
                )}

                {/* Meta Info */}
                <div className="space-y-2">
                  {bank.jobRole && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-semibold">Role:</span> {bank.jobRole}
                    </p>
                  )}
                  {bank.customTopic && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-semibold">Topic:</span> {bank.customTopic}
                    </p>
                  )}
                  {bank.experienceLevel && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                      <span className="font-semibold">Level:</span> {bank.experienceLevel}
                    </p>
                  )}
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                      <BookOpenIcon className="h-4 w-4" />
                      <span>{bank.totalQuestions}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-green-600 dark:text-green-400">
                      <CheckCircleIcon className="h-4 w-4" />
                      <span>{bank.learnedCount}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-yellow-600 dark:text-yellow-400">
                      <StarIcon className="h-4 w-4" />
                      <span>{bank.importantCount}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Actions */}
              <div className="px-6 pb-4 flex space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStartEdit(bank);
                  }}
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
                >
                  <PencilIcon className="h-4 w-4" />
                  <span className="text-sm font-medium">Rename</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm('Are you sure you want to delete this question bank?')) {
                      onDeleteBank(bank._id);
                    }
                  }}
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-all"
                >
                  <TrashIcon className="h-4 w-4" />
                  <span className="text-sm font-medium">Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

