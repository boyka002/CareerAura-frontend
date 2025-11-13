import React, { useState } from 'react';
import { useRouter } from 'next/router';
import {
  Bars3Icon,
  BellIcon,
  MagnifyingGlassIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import UserMenu from '@/components/Auth/UserMenu';
import { useAuth } from '@/hooks/useAuth';
import { ThemeToggle } from '@/components/Common/ThemeToggle';
import { ComingSoonModal } from '@/components/Common/ComingSoonModal';

interface HeaderProps {
  onToggleMobileSidebar: () => void;
}

interface BreadcrumbItem {
  name: string;
  href?: string;
}

const getBreadcrumbs = (pathname: string): BreadcrumbItem[] => {
  const segments = pathname.split('/').filter(Boolean);
  
  if (segments.length === 0 || pathname === '/') {
    return [{ name: 'Home' }];
  }

  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Dashboard', href: '/dashboard' }
  ];

  const routeMap: Record<string, string> = {
    'resume': 'Resume Builder',
    'resume-scanner': 'Resume Scanner',
    'portfolio': 'Portfolio',
    'jobs': 'Job Tracker',
    'interviews': 'Interview Practice',
    'billing': 'Billing',
    'settings': 'Settings',
    'profile': 'Profile',
  };

  segments.forEach((segment, index) => {
    if (segment === 'dashboard') return;

    const name = routeMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
    const isLast = index === segments.length - 1;

    if (isLast) {
      breadcrumbs.push({ name });
    } else {
      breadcrumbs.push({ name, href: `/${segments.slice(0, index + 1).join('/')}` });
    }
  });

  return breadcrumbs;
};

const getPageTitle = (pathname: string): string => {
  const segments = pathname.split('/').filter(Boolean);
  
  if (segments.length === 0 || pathname === '/') {
    return 'Welcome to CareerAura';
  }

  const routeMap: Record<string, string> = {
    'dashboard': 'Dashboard',
    'resume': 'Resume Builder',
    'portfolio': 'Portfolio',
    'jobs': 'Job Tracker',
    'interviews': 'Interview Practice',
    'billing': 'Billing & Plans',
    'settings': 'Settings',
    'profile': 'Profile',
    'login': 'Sign In',
    'signup': 'Create Account',
    'forgot-password': 'Reset Password',
  };

  const lastSegment = segments[segments.length - 1];
  if (!lastSegment) return 'Dashboard';
  return routeMap[lastSegment] || lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1);
};

export const Header: React.FC<HeaderProps> = ({ onToggleMobileSidebar }) => {
  const router = useRouter();
  const { user } = useAuth();
  const [showComingSoon, setShowComingSoon] = useState(false);

  const breadcrumbs = getBreadcrumbs(router.pathname);
  const pageTitle = getPageTitle(router.pathname);
  const showSearch = user && !['/login', '/signup', '/forgot-password', '/'].includes(router.pathname);

  // Pages that have their own custom titles and don't need the header title
  const pagesWithCustomTitles = ['/dashboard', '/jobs', '/interviews', '/portfolio', '/billing', '/admin'];

  return (
    <>
      <ComingSoonModal
        isOpen={showComingSoon}
        onClose={() => setShowComingSoon(false)}
        feature="Notifications"
      />
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3 sm:px-6 lg:px-8 flex-shrink-0 transition-colors">
      <div className="flex items-center justify-between">
        {/* Left side - Mobile menu button */}
        <div className="flex items-center">
          {/* Mobile menu button */}
          <button
            type="button"
            className="lg:hidden p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            onClick={onToggleMobileSidebar}
          >
            <Bars3Icon className="w-6 h-6" />
          </button>
        </div>

        {/* Right side - Search, notifications, theme toggle, and user menu */}
        <div className="flex items-center space-x-3">
          {/* Search bar */}
          {showSearch && (
            <div className="hidden md:block relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              </div>
              <input
                type="text"
                placeholder="Search..."
                className="block w-64 pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm
                         placeholder-gray-500 dark:placeholder-gray-400
                         bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                         focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
                         transition-colors"
              />
            </div>
          )}

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Notifications */}
          {user && (
            <button
              onClick={() => setShowComingSoon(true)}
              className="relative p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <BellIcon className="w-6 h-6" />
              {/* Notification badge */}
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            </button>
          )}

          {/* User menu */}
          {user ? (
            <UserMenu />
          ) : (
            <div className="flex items-center space-x-3">
              <button
                onClick={() => router.push('/login')}
                className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => router.push('/signup')}
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
    </>
  );
};
