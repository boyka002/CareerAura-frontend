import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/24/outline';

interface BreadcrumbItem {
  name: string;
  href?: string;
  current?: boolean;
}

interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
  className?: string;
}

const generateBreadcrumbs = (pathname: string): BreadcrumbItem[] => {
  const segments = pathname.split('/').filter(Boolean);
  
  if (segments.length === 0) {
    return [{ name: 'Home', href: '/', current: true }];
  }

  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Dashboard', href: '/dashboard' }
  ];

  const routeMap: Record<string, string> = {
    'resume': 'Resume Builder',
    'portfolio': 'Portfolio',
    'jobs': 'Job Tracker',
    'interviews': 'Interview Practice',
    'billing': 'Billing',
    'settings': 'Settings',
    'profile': 'Profile',
    'create': 'Create',
    'edit': 'Edit',
    'view': 'View',
    'new': 'New',
  };

  let currentPath = '';
  
  segments.forEach((segment, index) => {
    if (segment === 'dashboard' && index === 0) return;
    
    currentPath += `/${segment}`;
    const isLast = index === segments.length - 1;
    const name = routeMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
    
    if (isLast) {
      breadcrumbs.push({
        name,
        current: isLast,
      });
    } else {
      breadcrumbs.push({
        name,
        href: currentPath,
        current: isLast,
      });
    }
  });

  // Mark the last item as current
  if (breadcrumbs.length > 0) {
    const lastItem = breadcrumbs[breadcrumbs.length - 1];
    if (lastItem) {
      lastItem.current = true;
    }
  }

  return breadcrumbs;
};

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ 
  items, 
  className = '' 
}) => {
  const router = useRouter();
  const breadcrumbs = items || generateBreadcrumbs(router.pathname);

  if (breadcrumbs.length <= 1) {
    return null;
  }

  return (
    <nav className={`flex ${className}`} aria-label="Breadcrumb">
      <ol className="flex items-center space-x-1 text-sm text-gray-500">
        {breadcrumbs.map((item, index) => (
          <li key={item.name} className="flex items-center">
            {index > 0 && (
              <ChevronRightIcon className="flex-shrink-0 w-4 h-4 text-gray-400 mx-2" />
            )}
            
            {index === 0 && (
              <HomeIcon className="flex-shrink-0 w-4 h-4 mr-2" />
            )}
            
            {item.current ? (
              <span className="font-medium text-gray-900" aria-current="page">
                {item.name}
              </span>
            ) : (
              <Link
                href={item.href!}
                className="hover:text-gray-700 transition-colors"
              >
                {item.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};
