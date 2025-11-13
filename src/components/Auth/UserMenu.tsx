import { Fragment } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { 
  UserCircleIcon, 
  Cog6ToothIcon, 
  ArrowRightOnRectangleIcon,
  CreditCardIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export default function UserMenu() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (!user) return null;

  return (
    <Menu as="div" className="relative inline-block text-left">
      <div>
        <Menu.Button className="flex items-center space-x-2 text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
          {user.photoURL ? (
            <img
              className="h-8 w-8 rounded-full"
              src={user.photoURL}
              alt={user.displayName}
            />
          ) : (
            <UserCircleIcon className="h-8 w-8 text-muted" />
          )}
          <span className="hidden md:block text-text font-medium">
            {user.displayName}
          </span>
        </Menu.Button>
      </div>

      <Transition
        as={Fragment}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <Menu.Items className="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-lg bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
          <div className="py-1">
            {/* User Info */}
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-sm font-medium text-text">{user.displayName}</p>
              <p className="text-sm text-muted">{user.email}</p>
              <div className="flex items-center space-x-4 mt-2">
                <span className="text-xs text-muted">
                  Plan: <span className="font-medium capitalize">{user.plan}</span>
                </span>
                <span className="text-xs text-muted">
                  Credits: {user.resumeCredits + user.interviewCredits}
                </span>
              </div>
            </div>

            {/* Menu Items */}
            <Menu.Item>
              {({ active }) => (
                <Link
                  href="/dashboard"
                  className={`${
                    active ? 'bg-gray-50' : ''
                  } flex items-center px-4 py-2 text-sm text-text`}
                >
                  <ChartBarIcon className="mr-3 h-4 w-4" />
                  Dashboard
                </Link>
              )}
            </Menu.Item>

            <Menu.Item>
              {({ active }) => (
                <Link
                  href="/profile"
                  className={`${
                    active ? 'bg-gray-50' : ''
                  } flex items-center px-4 py-2 text-sm text-text`}
                >
                  <UserCircleIcon className="mr-3 h-4 w-4" />
                  Profile
                </Link>
              )}
            </Menu.Item>

            <Menu.Item>
              {({ active }) => (
                <Link
                  href="/settings"
                  className={`${
                    active ? 'bg-gray-50' : ''
                  } flex items-center px-4 py-2 text-sm text-text`}
                >
                  <Cog6ToothIcon className="mr-3 h-4 w-4" />
                  Settings
                </Link>
              )}
            </Menu.Item>

            <Menu.Item>
              {({ active }) => (
                <Link
                  href="/billing"
                  className={`${
                    active ? 'bg-gray-50' : ''
                  } flex items-center px-4 py-2 text-sm text-text`}
                >
                  <CreditCardIcon className="mr-3 h-4 w-4" />
                  Billing
                </Link>
              )}
            </Menu.Item>

            <div className="border-t border-gray-100">
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={handleLogout}
                    className={`${
                      active ? 'bg-gray-50' : ''
                    } flex w-full items-center px-4 py-2 text-sm text-text`}
                  >
                    <ArrowRightOnRectangleIcon className="mr-3 h-4 w-4" />
                    Sign out
                  </button>
                )}
              </Menu.Item>
            </div>
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );
}
