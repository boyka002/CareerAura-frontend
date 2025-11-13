import React, { useState } from 'react';
import {
  ArrowLeftIcon,
  CodeBracketIcon,
  FunnelIcon,
  BookmarkIcon,
} from '@heroicons/react/24/outline';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism';

interface ImportantQuestion {
  id: string;
  title: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  code: string;
  language: string;
  explanation: string;
  timeComplexity?: string;
  spaceComplexity?: string;
}

interface ImportantCodingQuestionsProps {
  onBack: () => void;
}

// Curated list of important coding questions
const IMPORTANT_QUESTIONS: ImportantQuestion[] = [
  {
    id: '1',
    title: 'Two Sum',
    category: 'Arrays',
    difficulty: 'Easy',
    question: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    code: `function twoSum(nums, target) {
  const map = new Map();
  
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    
    map.set(nums[i], i);
  }
  
  return [];
}`,
    language: 'javascript',
    explanation: 'Use a hash map to store numbers and their indices. For each number, check if its complement (target - current number) exists in the map. This gives us O(n) time complexity instead of O(n²) with nested loops.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: '2',
    title: 'Binary Search',
    category: 'Searching',
    difficulty: 'Easy',
    question: 'Implement binary search algorithm to find the index of a target value in a sorted array.',
    code: `function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    
    if (arr[mid] === target) {
      return mid;
    } else if (arr[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  
  return -1;
}`,
    language: 'javascript',
    explanation: 'Binary search works on sorted arrays by repeatedly dividing the search interval in half. Compare the target with the middle element and eliminate half of the remaining elements each time.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: '3',
    title: 'Reverse Linked List',
    category: 'Linked Lists',
    difficulty: 'Medium',
    question: 'Reverse a singly linked list iteratively.',
    code: `function reverseList(head) {
  let prev = null;
  let current = head;
  
  while (current !== null) {
    const next = current.next;
    current.next = prev;
    prev = current;
    current = next;
  }
  
  return prev;
}`,
    language: 'javascript',
    explanation: 'Use three pointers: prev, current, and next. Iterate through the list, reversing the next pointer of each node to point to the previous node.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: '4',
    title: 'Valid Parentheses',
    category: 'Stack',
    difficulty: 'Easy',
    question: 'Given a string containing just the characters "(", ")", "{", "}", "[" and "]", determine if the input string is valid.',
    code: `function isValid(s) {
  const stack = [];
  const pairs = {
    '(': ')',
    '{': '}',
    '[': ']'
  };
  
  for (let char of s) {
    if (pairs[char]) {
      stack.push(char);
    } else {
      const last = stack.pop();
      if (pairs[last] !== char) {
        return false;
      }
    }
  }
  
  return stack.length === 0;
}`,
    language: 'javascript',
    explanation: 'Use a stack to track opening brackets. When encountering a closing bracket, check if it matches the most recent opening bracket. The string is valid if the stack is empty at the end.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: '5',
    title: 'Maximum Subarray (Kadane\'s Algorithm)',
    category: 'Dynamic Programming',
    difficulty: 'Medium',
    question: 'Find the contiguous subarray with the largest sum.',
    code: `function maxSubArray(nums) {
  let maxSum = nums[0];
  let currentSum = nums[0];
  
  for (let i = 1; i < nums.length; i++) {
    currentSum = Math.max(nums[i], currentSum + nums[i]);
    maxSum = Math.max(maxSum, currentSum);
  }
  
  return maxSum;
}`,
    language: 'javascript',
    explanation: 'Kadane\'s algorithm: at each position, decide whether to extend the current subarray or start a new one. Keep track of the maximum sum seen so far.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: '6',
    title: 'Merge Two Sorted Lists',
    category: 'Linked Lists',
    difficulty: 'Easy',
    question: 'Merge two sorted linked lists and return it as a sorted list.',
    code: `function mergeTwoLists(l1, l2) {
  const dummy = { next: null };
  let current = dummy;
  
  while (l1 && l2) {
    if (l1.val <= l2.val) {
      current.next = l1;
      l1 = l1.next;
    } else {
      current.next = l2;
      l2 = l2.next;
    }
    current = current.next;
  }
  
  current.next = l1 || l2;
  return dummy.next;
}`,
    language: 'javascript',
    explanation: 'Use a dummy node to simplify edge cases. Compare nodes from both lists and attach the smaller one to the result. Attach any remaining nodes at the end.',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(1)',
  },
];

export const ImportantCodingQuestions: React.FC<ImportantCodingQuestionsProps> = ({ onBack }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());

  const categories = ['all', ...Array.from(new Set(IMPORTANT_QUESTIONS.map(q => q.category)))];
  const difficulties = ['all', 'Easy', 'Medium', 'Hard'];

  const filteredQuestions = IMPORTANT_QUESTIONS.filter((q) => {
    const matchesCategory = selectedCategory === 'all' || q.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || q.difficulty === selectedDifficulty;
    return matchesCategory && matchesDifficulty;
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

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'Hard':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
    }
  };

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
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
            <CodeBracketIcon className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Important Coding Questions
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Curated list of must-know coding problems
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:bg-gray-700 dark:text-white transition-all"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Difficulty
          </label>
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:bg-gray-700 dark:text-white transition-all"
          >
            {difficulties.map((diff) => (
              <option key={diff} value={diff}>
                {diff === 'all' ? 'All Difficulties' : diff}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.map((question, index) => {
          const isExpanded = expandedQuestions.has(question.id);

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
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(question.difficulty)}`}>
                        {question.difficulty}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                        {question.category}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                      {question.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {question.question}
                    </p>
                  </div>
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="px-6 pb-6 space-y-6 border-t border-gray-200 dark:border-gray-700 pt-6">
                  {/* Code */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                      Solution ({question.language})
                    </h4>
                    <div className="rounded-lg overflow-hidden">
                      <SyntaxHighlighter
                        language={question.language}
                        style={vscDarkPlus}
                        customStyle={{
                          margin: 0,
                          borderRadius: '0.5rem',
                          fontSize: '0.875rem',
                        }}
                      >
                        {question.code}
                      </SyntaxHighlighter>
                    </div>
                  </div>

                  {/* Explanation */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                      Explanation
                    </h4>
                    <p className="text-gray-700 dark:text-gray-300">
                      {question.explanation}
                    </p>
                  </div>

                  {/* Complexity */}
                  {(question.timeComplexity || question.spaceComplexity) && (
                    <div className="flex gap-4">
                      {question.timeComplexity && (
                        <div className="flex-1 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                          <p className="text-sm font-semibold text-blue-700 dark:text-blue-300 mb-1">
                            Time Complexity
                          </p>
                          <p className="text-lg font-bold text-blue-900 dark:text-blue-100">
                            {question.timeComplexity}
                          </p>
                        </div>
                      )}
                      {question.spaceComplexity && (
                        <div className="flex-1 bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                          <p className="text-sm font-semibold text-purple-700 dark:text-purple-300 mb-1">
                            Space Complexity
                          </p>
                          <p className="text-lg font-bold text-purple-900 dark:text-purple-100">
                            {question.spaceComplexity}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

