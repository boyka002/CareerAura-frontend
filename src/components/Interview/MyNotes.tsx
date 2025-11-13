import React, { useState } from 'react';
import {
  BookOpenIcon,
  MagnifyingGlassIcon,
  CalendarIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';
import { AllNotesItem } from '@/types/question-bank';
import { formatDistanceToNow } from 'date-fns';

interface MyNotesProps {
  notes: AllNotesItem[];
  isLoading: boolean;
  onBack: () => void;
  onNavigateToBank: (bankId: string) => void;
}

export const MyNotes: React.FC<MyNotesProps> = ({
  notes,
  isLoading,
  onBack,
  onNavigateToBank,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotes = notes.filter((note) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      note.question.toLowerCase().includes(searchLower) ||
      note.note.content.toLowerCase().includes(searchLower) ||
      note.bankTitle.toLowerCase().includes(searchLower)
    );
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading notes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 mb-4 transition-colors"
        >
          <ArrowLeftIcon className="h-5 w-5" />
          <span className="font-medium">Back to Question Banks</span>
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              My Notes
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {notes.length} {notes.length === 1 ? 'note' : 'notes'} across all question banks
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search notes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:bg-gray-700 dark:text-white transition-all"
        />
      </div>

      {/* Notes List */}
      {filteredNotes.length === 0 ? (
        <div className="text-center py-20">
          <BookOpenIcon className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            {searchQuery ? 'No notes found' : 'No notes yet'}
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {searchQuery
              ? 'Try adjusting your search query'
              : 'Start adding notes to questions to see them here'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotes.map((note) => (
            <div
              key={`${note.bankId}-${note.questionId}`}
              className="bg-white dark:bg-gray-800 rounded-xl border-2 border-gray-200 dark:border-gray-700 hover:border-primary-500 dark:hover:border-primary-400 transition-all p-6 space-y-4"
            >
              {/* Bank Title */}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => onNavigateToBank(note.bankId)}
                  className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  📚 {note.bankTitle}
                </button>
                <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                  <CalendarIcon className="h-4 w-4" />
                  <span>{formatDistanceToNow(new Date(note.note.updatedAt), { addSuffix: true })}</span>
                </div>
              </div>

              {/* Question */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {note.question}
                </h3>
              </div>

              {/* Note Content */}
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-500 p-4 rounded-r-lg">
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {note.note.content}
                </p>
              </div>

              {/* Metadata */}
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-200 dark:border-gray-700">
                <span>
                  Created: {new Date(note.note.createdAt).toLocaleDateString()}
                </span>
                {note.note.createdAt !== note.note.updatedAt && (
                  <span>
                    Updated: {new Date(note.note.updatedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

