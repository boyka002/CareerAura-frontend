import React, { useState } from 'react';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  StarIcon,
  BookmarkIcon,
  FunnelIcon,
  CodeBracketIcon,
  ChatBubbleLeftRightIcon,
  LightBulbIcon,
} from '@heroicons/react/24/outline';
import {
  CheckCircleIcon as CheckCircleIconSolid,
  StarIcon as StarIconSolid,
} from '@heroicons/react/24/solid';
import { UserQuestionBank, BankQuestion, QuestionType } from '@/types/question-bank';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism';

interface QuestionBankDetailsProps {
  bank: UserQuestionBank;
  onBack: () => void;
  onUpdateQuestion: (questionId: string, updates: {
    isLearned?: boolean;
    isImportant?: boolean;
    note?: string;
  }) => void;
}

type FilterType = 'all' | 'learned' | 'unlearned' | 'important' | QuestionType;

export const QuestionBankDetails: React.FC<QuestionBankDetailsProps> = ({
  bank,
  onBack,
  onUpdateQuestion,
}) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());
  const [editingNotes, setEditingNotes] = useState<Map<string, string>>(new Map());

  const filteredQuestions = bank.questions.filter((q) => {
    if (filter === 'all') return true;
    if (filter === 'learned') return q.isLearned;
    if (filter === 'unlearned') return !q.isLearned;
    if (filter === 'important') return q.isImportant;
    return q.type === filter;
  });

  const toggleExpanded = (questionId: string) => {
    const newExpanded = new Set(expandedQuestions);
    if (newExpanded.has(questionId)) {
      newExpanded.delete(questionId);
    } else {
      newExpanded.add(questionId);
    }
    setExpandedQuestions(newExpanded);
  };

  const handleToggleLearned = (question: BankQuestion) => {
    onUpdateQuestion(question.id, { isLearned: !question.isLearned });
  };

  const handleToggleImportant = (question: BankQuestion) => {
    onUpdateQuestion(question.id, { isImportant: !question.isImportant });
  };

  const handleNoteChange = (questionId: string, note: string) => {
    const newNotes = new Map(editingNotes);
    newNotes.set(questionId, note);
    setEditingNotes(newNotes);
  };

  const handleSaveNote = (questionId: string) => {
    const note = editingNotes.get(questionId) || '';
    onUpdateQuestion(questionId, { note });
    const newNotes = new Map(editingNotes);
    newNotes.delete(questionId);
    setEditingNotes(newNotes);
  };

  const getTypeIcon = (type: QuestionType) => {
    switch (type) {
      case QuestionType.TECHNICAL:
        return <CodeBracketIcon className="h-4 w-4" />;
      case QuestionType.BEHAVIORAL:
        return <ChatBubbleLeftRightIcon className="h-4 w-4" />;
      case QuestionType.CUSTOM_TOPIC:
        return <LightBulbIcon className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 mb-4 transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            <span className="font-medium">Back to Question Banks</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {bank.title}
          </h1>
          <div className="flex flex-wrap gap-3 text-sm text-gray-600 dark:text-gray-400">
            {bank.jobRole && <span>Role: {bank.jobRole}</span>}
            {bank.customTopic && <span>Topic: {bank.customTopic}</span>}
            {bank.experienceLevel && <span className="capitalize">Level: {bank.experienceLevel}</span>}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Total Questions</p>
              <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{bank.totalQuestions}</p>
            </div>
            <BookmarkIcon className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 dark:text-green-400 font-medium">Learned</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">{bank.learnedCount}</p>
            </div>
            <CheckCircleIcon className="h-8 w-8 text-green-500" />
          </div>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">Important</p>
              <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{bank.importantCount}</p>
            </div>
            <StarIcon className="h-8 w-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        <FunnelIcon className="h-5 w-5 text-gray-400 flex-shrink-0" />
        {[
          { value: 'all', label: 'All' },
          { value: 'learned', label: 'Learned' },
          { value: 'unlearned', label: 'Unlearned' },
          { value: 'important', label: 'Important' },
          { value: QuestionType.TECHNICAL, label: 'Technical' },
          { value: QuestionType.BEHAVIORAL, label: 'Behavioral' },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value as FilterType)}
            className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
              filter === f.value
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400">No questions match the selected filter</p>
          </div>
        ) : (
          filteredQuestions.map((question, index) => {
            const isExpanded = expandedQuestions.has(question.id);
            const currentNote = editingNotes.has(question.id)
              ? editingNotes.get(question.id)
              : question.note?.content || '';

            return (
              <div
                key={question.id}
                className="bg-white dark:bg-gray-800 rounded-xl border-2 border-gray-200 dark:border-gray-700 overflow-hidden"
              >
                {/* Question Header */}
                <div
                  onClick={() => toggleExpanded(question.id)}
                  className="p-6 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="flex items-center justify-center w-8 h-8 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-lg font-bold text-sm">
                          {index + 1}
                        </span>
                        <div className="flex items-center space-x-2">
                          {getTypeIcon(question.type)}
                          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 capitalize">
                            {question.type.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {question.question}
                      </h3>
                    </div>
                    <div className="flex items-center space-x-2 flex-shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleLearned(question);
                        }}
                        className={`p-2 rounded-lg transition-all ${
                          question.isLearned
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-400 hover:text-green-600'
                        }`}
                        title={question.isLearned ? 'Mark as unlearned' : 'Mark as learned'}
                      >
                        {question.isLearned ? (
                          <CheckCircleIconSolid className="h-5 w-5" />
                        ) : (
                          <CheckCircleIcon className="h-5 w-5" />
                        )}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleImportant(question);
                        }}
                        className={`p-2 rounded-lg transition-all ${
                          question.isImportant
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-400 hover:text-yellow-600'
                        }`}
                        title={question.isImportant ? 'Remove from important' : 'Mark as important'}
                      >
                        {question.isImportant ? (
                          <StarIconSolid className="h-5 w-5" />
                        ) : (
                          <StarIcon className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="px-6 pb-6 space-y-6 border-t border-gray-200 dark:border-gray-700 pt-6">
                    {/* Answer */}
                    <div>
                      <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                        Answer
                      </h4>
                      <div className="prose dark:prose-invert max-w-none">
                        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                          {question.answer}
                        </p>
                      </div>
                    </div>

                    {/* Explanation */}
                    {question.explanation && (
                      <div>
                        <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                          Explanation
                        </h4>
                        <div className="prose dark:prose-invert max-w-none">
                          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                            {question.explanation}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Code Snippet */}
                    {question.codeSnippet && (
                      <div>
                        <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                          Code Example {question.codeLanguage && `(${question.codeLanguage})`}
                        </h4>
                        <div className="rounded-lg overflow-hidden">
                          <SyntaxHighlighter
                            language={question.codeLanguage || 'javascript'}
                            style={vscDarkPlus}
                            customStyle={{
                              margin: 0,
                              borderRadius: '0.5rem',
                              fontSize: '0.875rem',
                            }}
                          >
                            {question.codeSnippet}
                          </SyntaxHighlighter>
                        </div>
                      </div>
                    )}

                    {/* Notes */}
                    <div>
                      <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                        My Notes
                      </h4>
                      <textarea
                        value={currentNote}
                        onChange={(e) => handleNoteChange(question.id, e.target.value)}
                        onBlur={() => handleSaveNote(question.id)}
                        placeholder="Add your personal notes here..."
                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:bg-gray-700 dark:text-white transition-all resize-none"
                        rows={4}
                      />
                      {question.note && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          Last updated: {new Date(question.note.updatedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

