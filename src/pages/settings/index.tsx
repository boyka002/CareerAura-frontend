import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import {
  Cog6ToothIcon,
  UserCircleIcon,
  BellIcon,
  ShieldCheckIcon,
  LinkIcon,
  PaintBrushIcon,
  GlobeAltIcon,
  CheckCircleIcon,
  XMarkIcon,
  PhotoIcon,
  KeyIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';
import { UserService } from '@/services/userService';
import { User } from '@/types/api';
import toast from 'react-hot-toast';
import { useTheme } from '@/contexts/ThemeContext';
import { ComingSoonModal } from '@/components/Common/ComingSoonModal';

type SettingsTab = 'profile' | 'notifications' | 'security' | 'connections' | 'preferences' | 'privacy';

// Move tabs outside component to prevent re-creation
const SETTINGS_TABS = [
  { id: 'profile' as const, name: 'Profile', icon: UserCircleIcon, description: 'Personal information' },
  { id: 'notifications' as const, name: 'Notifications', icon: BellIcon, description: 'Email & push alerts' },
  { id: 'security' as const, name: 'Security', icon: ShieldCheckIcon, description: 'Password & 2FA' },
  { id: 'connections' as const, name: 'Connections', icon: LinkIcon, description: 'Connected accounts' },
  { id: 'preferences' as const, name: 'Preferences', icon: PaintBrushIcon, description: 'App settings' },
  { id: 'privacy' as const, name: 'Privacy', icon: GlobeAltIcon, description: 'Data & privacy' }
];

const SettingsPage: React.FC = () => {
  const router = useRouter();
  const { user: authUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [comingSoonFeature, setComingSoonFeature] = useState('');

  // Form states
  const [profileForm, setProfileForm] = useState({
    username: '',
    firstName: '',
    lastName: '',
    profilePicture: ''
  });

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const data = await UserService.getProfile();
        setUserData(data);
        setProfileForm({
          username: data.username || '',
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          profilePicture: data.profilePicture || ''
        });
      } catch (error) {
        console.error('Failed to fetch user data:', error);
        toast.error('Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };

    if (authUser) {
      fetchUserData();
    }
  }, [authUser]);

  // Handle input change - useCallback to prevent re-renders
  const handleInputChange = useCallback((field: keyof typeof profileForm, value: string) => {
    setProfileForm(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  // Handle profile update
  const handleProfileUpdate = useCallback(async () => {
    try {
      setSaving(true);
      const updatedUser = await UserService.updateProfile(profileForm);
      setUserData(updatedUser);
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      console.error('Failed to update profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  }, [profileForm]);

  const showComingSoonModal = useCallback((feature: string) => {
    setComingSoonFeature(feature);
    setShowComingSoon(true);
  }, []);

  // Profile View Content
  const renderProfileView = () => (
    <div className="space-y-6">
      {/* Profile Picture */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 transition-colors">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Profile Picture</h3>
        <div className="flex items-center space-x-6">
          <div className="relative">
            {profileForm.profilePicture ? (
              <img
                src={profileForm.profilePicture}
                alt="Profile"
                className="w-24 h-24 rounded-2xl object-cover"
              />
            ) : (
              <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center text-white text-3xl font-bold">
                {profileForm.firstName?.[0] || profileForm.username?.[0] || 'U'}
              </div>
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Upload a professional photo to personalize your profile
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => showComingSoonModal('Photo Upload')}
                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors text-sm"
              >
                <PhotoIcon className="w-4 h-4 inline mr-2" />
                Upload Photo
              </button>
              {profileForm.profilePicture && (
                <button
                  onClick={() => setProfileForm({ ...profileForm, profilePicture: '' })}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg font-medium transition-colors text-sm"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Basic Information */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 transition-colors">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Basic Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Username
            </label>
            <input
              type="text"
              value={profileForm.username}
              onChange={(e) => handleInputChange('username', e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
                       focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="Enter username"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Email
            </label>
            <input
              type="email"
              value={userData?.email || ''}
              disabled
              className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl
                       bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400
                       cursor-not-allowed"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Email cannot be changed</p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              First Name
            </label>
            <input
              type="text"
              value={profileForm.firstName}
              onChange={(e) => handleInputChange('firstName', e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
                       focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="Enter first name"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Last Name
            </label>
            <input
              type="text"
              value={profileForm.lastName}
              onChange={(e) => handleInputChange('lastName', e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
                       focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="Enter last name"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleProfileUpdate}
            disabled={saving}
            className="px-6 py-2 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700
                     text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Account Information */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 transition-colors">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Account Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Subscription Plan</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100 capitalize">
              {userData?.subscriptionPlan || 'Free'}
            </p>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Account Tier</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100 capitalize">
              {userData?.tier || 'Free'}
            </p>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Resume Credits</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {userData?.resumeCredits === -1 ? 'Unlimited' : userData?.resumeCredits || 0}
            </p>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Interview Credits</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {userData?.interviewCredits === -1 ? 'Unlimited' : userData?.interviewCredits || 0}
            </p>
          </div>
        </div>
        {(!userData?.subscriptionPlan || userData?.subscriptionPlan === 'free') && (
          <div className="mt-4 p-4 bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-xl border border-primary-200 dark:border-primary-800">
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
              ✨ Upgrade to Pro for unlimited resume scans and interview practice!
            </p>
            <button
              onClick={() => router.push('/billing')}
              className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
            >
              View Plans →
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // Other tab views - Coming Soon
  const renderNotificationsView = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center transition-colors">
        <BellIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Notification Settings</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Configure your email and push notification preferences
        </p>
        <button
          onClick={() => showComingSoonModal('Notification Settings')}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
        >
          Configure Notifications
        </button>
      </div>
    </div>
  );

  const renderSecurityView = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center transition-colors">
        <ShieldCheckIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Security Settings</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Manage your password, two-factor authentication, and active sessions
        </p>
        <button
          onClick={() => showComingSoonModal('Security Settings')}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
        >
          Manage Security
        </button>
      </div>
    </div>
  );

  const renderConnectionsView = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center transition-colors">
        <LinkIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Connected Accounts</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Link your LinkedIn, GitHub, and other professional accounts
        </p>
        <button
          onClick={() => showComingSoonModal('Account Connections')}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
        >
          Connect Accounts
        </button>
      </div>
    </div>
  );

  const renderPreferencesView = () => (
    <div className="space-y-6">
      {/* Theme Preference - Functional */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 transition-colors">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Appearance</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Theme</label>
            <div className="grid grid-cols-3 gap-4">
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  checked={theme === 'light'}
                  onChange={() => setTheme('light')}
                  className="sr-only peer"
                />
                <div className="p-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl peer-checked:border-primary-500 peer-checked:bg-primary-50 dark:peer-checked:bg-primary-900/20 transition-all">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-white rounded-lg mx-auto mb-2 shadow-sm border border-gray-200"></div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Light</p>
                  </div>
                </div>
              </label>
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  checked={theme === 'dark'}
                  onChange={() => setTheme('dark')}
                  className="sr-only peer"
                />
                <div className="p-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl peer-checked:border-primary-500 peer-checked:bg-primary-50 dark:peer-checked:bg-primary-900/20 transition-all">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gray-900 rounded-lg mx-auto mb-2 shadow-sm"></div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Dark</p>
                  </div>
                </div>
              </label>
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  checked={theme === 'system'}
                  onChange={() => setTheme('system')}
                  className="sr-only peer"
                />
                <div className="p-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl peer-checked:border-primary-500 peer-checked:bg-primary-50 dark:peer-checked:bg-primary-900/20 transition-all">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-white to-gray-900 rounded-lg mx-auto mb-2 shadow-sm"></div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">System</p>
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Other Preferences - Coming Soon */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center transition-colors">
        <PaintBrushIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Additional Preferences</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Customize language, timezone, and display preferences
        </p>
        <button
          onClick={() => showComingSoonModal('Additional Preferences')}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
        >
          Configure Preferences
        </button>
      </div>
    </div>
  );

  const renderPrivacyView = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center transition-colors">
        <GlobeAltIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Privacy Settings</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Control your data privacy, profile visibility, and data export options
        </p>
        <button
          onClick={() => showComingSoonModal('Privacy Settings')}
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
        >
          Manage Privacy
        </button>
      </div>
    </div>
  );

  // Loading state
  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading settings...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <ComingSoonModal
        isOpen={showComingSoon}
        onClose={() => setShowComingSoon(false)}
        feature={comingSoonFeature}
      />

      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        {/* Header */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                <div>
                  <div className="flex items-center space-x-2 sm:space-x-3 mb-2 sm:mb-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Cog6ToothIcon className="h-5 w-5 sm:h-7 sm:w-7 text-white" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                      Settings
                    </h1>
                  </div>
                  <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-400">
                    Manage your account settings and preferences
                  </p>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-0.5 sm:gap-1 md:gap-2 overflow-x-auto pb-px scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
              {SETTINGS_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as SettingsTab)}
                    className={`group relative flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 md:gap-2 px-2 sm:px-3 md:px-6 py-1.5 sm:py-2 md:py-3 rounded-t-xl font-semibold whitespace-nowrap transition-all flex-shrink-0 min-w-[56px] sm:min-w-0 ${
                      isActive
                        ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-md'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-gray-800/50'
                    }`}
                  >
                    <Icon className={`h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5 flex-shrink-0 ${isActive ? 'text-primary-600 dark:text-primary-400' : ''}`} />
                    <span className="text-[9px] sm:text-xs md:text-sm leading-tight text-center">{tab.name}</span>
                    {isActive && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 sm:h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-t-full"></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="min-h-[600px]">
            {activeTab === 'profile' && renderProfileView()}
            {activeTab === 'notifications' && renderNotificationsView()}
            {activeTab === 'security' && renderSecurityView()}
            {activeTab === 'connections' && renderConnectionsView()}
            {activeTab === 'preferences' && renderPreferencesView()}
            {activeTab === 'privacy' && renderPrivacyView()}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default SettingsPage;



