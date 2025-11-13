import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { useAuth } from '@/hooks/useAuth';

interface MainLayoutProps {
  children: React.ReactNode;
}

// Routes that don't need the sidebar
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/signup',
  '/forgot-password',
];

// Routes that should show the sidebar
const DASHBOARD_ROUTES = [
  '/dashboard',
  '/resume',
  '/resume-scanner',
  '/portfolio',
  '/jobs',
  '/interviews',
  '/billing',
  '/settings',
  '/profile',
];

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Landing page should not use the layout at all
  const isLandingPage = router.pathname === '/';

  // Determine if we should show the sidebar
  const isPublicRoute = PUBLIC_ROUTES.includes(router.pathname);
  const isDashboardRoute = DASHBOARD_ROUTES.some(route =>
    router.pathname.startsWith(route)
  );
  const showSidebar = !isPublicRoute && (user || isDashboardRoute);

  // Handle responsive sidebar collapse
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setSidebarCollapsed(false);
        setMobileSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Check initial size

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [router.pathname]);

  const handleToggleSidebarCollapse = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleToggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  const handleCloseMobileSidebar = () => {
    setMobileSidebarOpen(false);
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 dark:border-t-primary-400 rounded-full animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Landing page should render without any layout wrapper
  if (isLandingPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex transition-colors">
      {/* Sidebar */}
      {showSidebar && (
        <Sidebar
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleSidebarCollapse}
          isMobileOpen={mobileSidebarOpen}
          onCloseMobile={handleCloseMobileSidebar}
        />
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <Header onToggleMobileSidebar={handleToggleMobileSidebar} />

        {/* Main content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        {/* Footer for public pages */}
        {isPublicRoute && (
          <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 transition-colors">
            <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-sm">
                    <span className="text-white font-bold text-sm">CA</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900 dark:text-gray-100">CareerAura</span>
                </div>

                <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
                  <a href="#" className="hover:text-gray-900 dark:hover:text-gray-200 transition-colors">Privacy Policy</a>
                  <a href="#" className="hover:text-gray-900 dark:hover:text-gray-200 transition-colors">Terms of Service</a>
                  <a href="#" className="hover:text-gray-900 dark:hover:text-gray-200 transition-colors">Support</a>
                </div>

                <p className="text-sm text-gray-500 dark:text-gray-400">
                  © 2024 CareerAura. All rights reserved.
                </p>
              </div>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};
