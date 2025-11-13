import React from 'react';
import { XMarkIcon, RocketLaunchIcon } from '@heroicons/react/24/outline';

interface ComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
  feature?: string;
}

export const ComingSoonModal: React.FC<ComingSoonModalProps> = ({ 
  isOpen, 
  onClose,
  feature = 'This feature'
}) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop with blur */}
      <div 
        className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm z-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-8 pointer-events-auto transform transition-all animate-scale-in"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>

          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center shadow-lg">
              <RocketLaunchIcon className="w-10 h-10 text-white" />
            </div>
          </div>

          {/* Content */}
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">
              Coming Soon! 🚀
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {feature} is currently under development. We're working hard to bring you this exciting feature!
            </p>

            {/* Features list */}
            <div className="bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-xl p-4 mb-6">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                What to expect:
              </p>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>✨ Real-time notifications</li>
                <li>📧 Email alerts</li>
                <li>🔔 Push notifications</li>
                <li>⚙️ Customizable preferences</li>
              </ul>
            </div>

            {/* Action button */}
            <button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-md hover:shadow-lg"
            >
              Got it!
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

