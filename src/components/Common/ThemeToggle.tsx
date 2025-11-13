import React from 'react';
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { useTheme } from '@/contexts/ThemeContext';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="relative p-2 rounded-lg transition-all duration-300 hover:scale-110
                 bg-gray-100 dark:bg-gray-800 
                 text-gray-800 dark:text-gray-200
                 hover:bg-gray-200 dark:hover:bg-gray-700
                 border border-gray-300 dark:border-gray-600
                 shadow-sm hover:shadow-md"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      <div className="relative w-5 h-5">
        {/* Sun Icon - visible in dark mode */}
        <SunIcon 
          className={`absolute inset-0 w-5 h-5 transition-all duration-300 transform
                     ${theme === 'dark' 
                       ? 'rotate-0 opacity-100 scale-100' 
                       : 'rotate-90 opacity-0 scale-0'}`}
        />
        
        {/* Moon Icon - visible in light mode */}
        <MoonIcon 
          className={`absolute inset-0 w-5 h-5 transition-all duration-300 transform
                     ${theme === 'light' 
                       ? 'rotate-0 opacity-100 scale-100' 
                       : '-rotate-90 opacity-0 scale-0'}`}
        />
      </div>
    </button>
  );
};

// Alternative: Compact version for mobile
export const ThemeToggleCompact: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full transition-colors
                 text-gray-600 dark:text-gray-300
                 hover:bg-gray-100 dark:hover:bg-gray-800"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        <MoonIcon className="w-5 h-5" />
      ) : (
        <SunIcon className="w-5 h-5" />
      )}
    </button>
  );
};

// Alternative: Toggle switch style
export const ThemeToggleSwitch: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="relative inline-flex items-center h-8 w-16 rounded-full transition-colors
                 bg-gray-300 dark:bg-gray-700
                 hover:bg-gray-400 dark:hover:bg-gray-600
                 border-2 border-gray-400 dark:border-gray-500"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {/* Toggle circle */}
      <span
        className={`inline-block h-6 w-6 transform rounded-full transition-transform duration-300
                   bg-white dark:bg-gray-900 shadow-md
                   ${theme === 'dark' ? 'translate-x-9' : 'translate-x-1'}`}
      >
        {theme === 'light' ? (
          <SunIcon className="w-4 h-4 m-1 text-yellow-500" />
        ) : (
          <MoonIcon className="w-4 h-4 m-1 text-blue-400" />
        )}
      </span>
    </button>
  );
};

