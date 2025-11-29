import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  HomeIcon,
  DocumentTextIcon,
  BriefcaseIcon,
  UserIcon,
  ChatBubbleLeftRightIcon,
  CreditCardIcon,
  Cog6ToothIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DocumentMagnifyingGlassIcon,
  ChatBubbleBottomCenterTextIcon
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeIconSolid,
  DocumentTextIcon as DocumentTextIconSolid,
  BriefcaseIcon as BriefcaseIconSolid,
  UserIcon as UserIconSolid,
  ChatBubbleLeftRightIcon as ChatBubbleLeftRightIconSolid,
  CreditCardIcon as CreditCardIconSolid,
  Cog6ToothIcon as Cog6ToothIconSolid,
  DocumentMagnifyingGlassIcon as DocumentMagnifyingGlassIconSolid
} from '@heroicons/react/24/solid';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import { FeedbackModal } from '@/components/Common/FeedbackModal';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  iconSolid: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  badge?: string;
  requiresAuth?: boolean;
}

const navigation: NavigationItem[] = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: HomeIcon,
    iconSolid: HomeIconSolid,
    requiresAuth: true,
  },
  {
    name: 'Resume Builder',
    href: '/resume',
    icon: DocumentTextIcon,
    iconSolid: DocumentTextIconSolid,
    requiresAuth: true,
  },
  {
    name: 'Resume Scanner',
    href: '/resume-scanner',
    icon: DocumentMagnifyingGlassIcon,
    iconSolid: DocumentMagnifyingGlassIconSolid,
    requiresAuth: true,
  },
  // Temporarily hiding Portfolio from the sidebar
  // {
  //   name: 'Portfolio',
  //   href: '/portfolio',
  //   icon: UserIcon,
  //   iconSolid: UserIconSolid,
  //   requiresAuth: true,
  // },
  {
    name: 'Interview Practice',
    href: '/interviews',
    icon: ChatBubbleLeftRightIcon,
    iconSolid: ChatBubbleLeftRightIconSolid,
    requiresAuth: true,
  },
  // {
  //   name: 'Job Tracker',
  //   href: '/jobs',
  //   icon: BriefcaseIcon,
  //   iconSolid: BriefcaseIconSolid,
  //   requiresAuth: true,
  // },
  {
    name: 'Billing',
    href: '/billing',
    icon: CreditCardIcon,
    iconSolid: CreditCardIconSolid,
    requiresAuth: true,
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: Cog6ToothIcon,
    iconSolid: Cog6ToothIconSolid,
    requiresAuth: true,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) => {
  const router = useRouter();
  const { user } = useAuth();
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const isActive = (href: string) => {
    // Exact match for dashboard
    if (href === '/dashboard') {
      return router.pathname === '/dashboard';
    }

    // For other routes, check if pathname matches exactly or starts with href followed by /
    // This prevents /resume from matching /resume-scanner
    if (router.pathname === href) {
      return true;
    }

    // Only match if it's a sub-route (e.g., /resume/new matches /resume)
    return router.pathname.startsWith(href + '/');
  };

  const filteredNavigation = navigation.filter(item =>
    !item.requiresAuth || user
  );

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600 dark:bg-gray-900 bg-opacity-75 dark:bg-opacity-80 lg:hidden transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          bg-white dark:bg-gray-900
          border-r border-gray-200 dark:border-gray-700
          transition-all duration-300 ease-in-out
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
          ${isCollapsed ? 'w-16' : 'w-64'}
          lg:translate-x-0 lg:relative lg:flex-shrink-0
        `}
      >
        {/* Logo and collapse button */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
          {!isCollapsed && (
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-sm">CA</span>
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-gray-100">CareerAura</span>
            </Link>
          )}

          {isCollapsed && (
            <Link href="/" className="flex items-center justify-center w-full">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-sm">CA</span>
              </div>
            </Link>
          )}

          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex items-center justify-center w-8 h-8
                     text-gray-500 dark:text-gray-400
                     hover:text-gray-700 dark:hover:text-gray-200
                     hover:bg-gray-100 dark:hover:bg-gray-800
                     rounded-lg transition-colors"
          >
            {isCollapsed ? (
              <ChevronRightIcon className="w-5 h-5" />
            ) : (
              <ChevronLeftIcon className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {filteredNavigation.map((item) => {
            const active = isActive(item.href);
            const Icon = active ? item.iconSolid : item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`
                  flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors group
                  ${active
                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 border border-primary-200 dark:border-primary-700'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
                  }
                  ${isCollapsed ? 'justify-center' : 'justify-start'}
                `}
                onClick={onCloseMobile}
              >
                <Icon className={`flex-shrink-0 w-5 h-5 ${isCollapsed ? '' : 'mr-3'}`} />
                {!isCollapsed && (
                  <>
                    <span className="truncate">{item.name}</span>
                    {item.badge && (
                      <span className="ml-auto bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 text-xs font-medium px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
          {/* Feedback Button */}
          <button
            onClick={() => setIsFeedbackOpen(true)}
            className={`
              flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors group w-full
              text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100
              ${isCollapsed ? 'justify-center' : 'justify-start'}
            `}
          >
            <ChatBubbleBottomCenterTextIcon className={`flex-shrink-0 w-5 h-5 ${isCollapsed ? '' : 'mr-3'}`} />
            {!isCollapsed && <span className="truncate">Feedback</span>}
          </button>
        </nav>

        {/* User info (collapsed state) */}
        {isCollapsed && user && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-center">
              <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/50 rounded-full flex items-center justify-center">
                <span className="text-primary-600 dark:text-primary-400 font-medium text-sm">
                  {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </>
  );
};
