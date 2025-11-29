import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AdminProtectedRoute } from '@/components/Auth/AdminProtectedRoute';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import {
  UsersIcon,
  ChartBarIcon,
  ServerIcon,
  CogIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EllipsisVerticalIcon,
  BoltIcon,
  CpuChipIcon,
  CircleStackIcon,
  SignalIcon,
  XMarkIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';
import {
  useAdminStats,
  useSystemHealth,
  useUserManagement,
  useAdminAnalytics,
  useSystemLogs,
  useBlockUser,
  useUnblockUser
} from '@/services';
import type { AdminStats, SystemHealth, SystemLog, AdminUser, AdminUserSearchDto } from '@/services/adminService';
import { feedbackService, Feedback } from '@/services/feedbackService';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

type AdminTab = 'dashboard' | 'users' | 'analytics' | 'system' | 'logs' | 'settings' | 'feedback';

const defaultStats: AdminStats = {
  totalUsers: 0,
  newUsersToday: 0,
  monthlyRevenue: 0,
  revenueGrowth: 0,
  activeSubscriptions: 0,
  subscriptionGrowth: 0,
  apiRequests24h: 0,
  apiGrowth: 0,
};

const defaultHealth: SystemHealth = {
  status: 'warning',
  database: { status: 'disconnected', responseTime: 0 },
  redis: { status: 'disconnected', responseTime: 0 },
  storage: { status: 'unavailable', usage: 0, details: {} },
  api: { status: 'unknown', responseTime: 0, errorRate: 0 },
};

const AdminPage: React.FC = () => {
  const { isAuthenticated } = useAdminAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [userPage, setUserPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [draftTierFilter, setDraftTierFilter] = useState('');
  const [draftPlanFilter, setDraftPlanFilter] = useState('');
  const filterRef = useRef<HTMLDivElement | null>(null);

  const limit = 20;
  const usersQueryParams = useMemo(() => {
    const params: AdminUserSearchDto = { page: userPage, limit };
    if (searchTerm) params.search = searchTerm;
    if (tierFilter) params.tier = tierFilter as 'free' | 'premium';
    if (planFilter) params.subscriptionPlan = planFilter;
    return params;
  }, [userPage, limit, searchTerm, tierFilter, planFilter]);

  useEffect(() => {
    const timeout = setTimeout(() => setSearchTerm(searchInput.trim()), 350);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    setUserPage(1);
  }, [searchTerm, tierFilter, planFilter]);

  useEffect(() => {
    if (!isFilterOpen) return;
    const handleClick = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isFilterOpen]);

  useEffect(() => {
    if (!isFilterOpen) return;
    setDraftTierFilter(tierFilter);
    setDraftPlanFilter(planFilter);
  }, [isFilterOpen, tierFilter, planFilter]);

  useEffect(() => {
    if (!openActionMenu) return;
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('[data-admin-action-menu]')) {
        setOpenActionMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [openActionMenu]);

  // API hooks
  const queryEnabled = !!isAuthenticated;
  const { data: adminStats, isLoading: isLoadingStats } = useAdminStats({ enabled: queryEnabled });
  const { data: systemHealth, isLoading: isLoadingHealth } = useSystemHealth({ enabled: queryEnabled });
  const { data: users, isLoading: isLoadingUsers } = useUserManagement(usersQueryParams, { enabled: queryEnabled });
  const { data: analytics, isLoading: isLoadingAnalytics } = useAdminAnalytics({ enabled: queryEnabled });
  const { data: systemLogs, isLoading: isLoadingLogs } = useSystemLogs(1, 50, { enabled: queryEnabled });
  const blockUserMutation = useBlockUser();
  const unblockUserMutation = useUnblockUser();

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: ChartBarIcon, description: 'System overview and key metrics' },
    { id: 'users', name: 'Users', icon: UsersIcon, description: 'User management and accounts' },
    { id: 'analytics', name: 'Analytics', icon: DocumentTextIcon, description: 'Usage analytics and reports' },
    { id: 'system', name: 'System Health', icon: ServerIcon, description: 'Server status and performance' },
    { id: 'logs', name: 'Logs', icon: ClockIcon, description: 'System logs and audit trail' },
    { id: 'feedback', name: 'Feedback', icon: ChatBubbleLeftRightIcon, description: 'User feedback and bug reports' },
    { id: 'settings', name: 'Settings', icon: CogIcon, description: 'System configuration' }
  ];

  const handleApplyFilters = () => {
    setTierFilter(draftTierFilter);
    setPlanFilter(draftPlanFilter);
    setIsFilterOpen(false);
  };

  const handleResetFilters = () => {
    setTierFilter('');
    setPlanFilter('');
    setDraftTierFilter('');
    setDraftPlanFilter('');
    setIsFilterOpen(false);
  };

  const handleActionMenuToggle = (userId: string) => {
    setOpenActionMenu(prev => (prev === userId ? null : userId));
  };

  const handleViewDetails = (user: AdminUser) => {
    setSelectedUser(user);
    setOpenActionMenu(null);
  };

  const handleBlockUser = (user: AdminUser) => {
    const reason = window.prompt('Enter a reason for blocking this user', 'Policy violation');
    if (!reason) return;
    blockUserMutation.mutate({ userId: user.id, data: { reason } });
    setOpenActionMenu(null);
  };

  const handleUnblockUser = (user: AdminUser) => {
    unblockUserMutation.mutate(user.id);
    setOpenActionMenu(null);
  };

  const DashboardView: React.FC = () => {
    const stats = adminStats || defaultStats;
    const health = systemHealth || defaultHealth;
    const recentLogs = systemLogs?.logs || [];
    const dbHealthy = health?.database?.status === 'connected';
    const cacheHealthy = health?.redis?.status === 'connected';
    const apiHealthy = health?.api?.status === 'operational';
    const storageHealthy = health?.storage?.status === 'available';
    const serviceStatuses = [
      {
        title: 'Database',
        subtitle: 'MongoDB',
        healthy: dbHealthy,
        statusText: dbHealthy ? 'Healthy' : 'Issue',
        icon: CircleStackIcon,
      },
      {
        title: 'Cache',
        subtitle: 'Redis',
        healthy: cacheHealthy,
        statusText: cacheHealthy ? 'Healthy' : 'Offline',
        icon: BoltIcon,
      },
      {
        title: 'API Server',
        subtitle: 'NestJS',
        healthy: apiHealthy,
        statusText: health?.api?.status || (apiHealthy ? 'Operational' : 'Degraded'),
        icon: ServerIcon,
      },
      {
        title: 'Storage',
        subtitle: 'AWS S3',
        healthy: storageHealthy,
        statusText: storageHealthy ? 'Available' : 'Unavailable',
        icon: SignalIcon,
      },
    ];

    return (
      <div className="space-y-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <UsersIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="flex items-center space-x-1 text-xs font-bold text-green-600">
                <ArrowTrendingUpIcon className="h-4 w-4" />
                <span>+{stats?.newUsersToday || 0}</span>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">
              {stats?.totalUsers?.toLocaleString() || 0}
            </div>
            <div className="text-sm text-text-light">Total Users</div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CurrencyDollarIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="flex items-center space-x-1 text-xs font-bold text-green-600">
                <ArrowTrendingUpIcon className="h-4 w-4" />
                <span>+{stats?.revenueGrowth || 0}%</span>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">
              ${stats?.monthlyRevenue?.toLocaleString() || 0}
            </div>
            <div className="text-sm text-text-light">Monthly Revenue</div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <DocumentTextIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="flex items-center space-x-1 text-xs font-bold text-green-600">
                <ArrowTrendingUpIcon className="h-4 w-4" />
                <span>+{stats?.subscriptionGrowth || 0}%</span>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">
              {stats?.activeSubscriptions?.toLocaleString() || 0}
            </div>
            <div className="text-sm text-text-light">Active Subscriptions</div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <ChartBarIcon className="h-6 w-6 text-orange-600" />
              </div>
              <div className="flex items-center space-x-1 text-xs font-bold text-red-600">
                <ArrowTrendingDownIcon className="h-4 w-4" />
                <span>{Math.abs(stats?.apiGrowth || 0)}%</span>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">
              {stats?.apiRequests24h?.toLocaleString() || 0}
            </div>
            <div className="text-sm text-text-light">API Requests (24h)</div>
          </div>
        </div>

        {/* System Health */}
        <div>
          <h2 className="text-2xl font-bold text-text mb-6">System Health</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Services Status */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-text mb-4">Services</h3>
              <div className="space-y-4">
                {serviceStatuses.map((service) => {
                  const Icon = service.icon;
                  return (
                    <div key={service.title} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 ${service.healthy ? 'bg-green-100' : 'bg-yellow-100'} rounded-xl flex items-center justify-center`}>
                          <Icon className={`h-6 w-6 ${service.healthy ? 'text-green-600' : 'text-yellow-600'}`} />
                        </div>
                        <div>
                          <p className="font-semibold text-text">{service.title}</p>
                          <p className="text-xs text-text-light">{service.subtitle}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center ${service.healthy ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        <div className={`w-2 h-2 rounded-full mr-2 animate-pulse ${service.healthy ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                        {service.statusText}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Resource Usage */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-text mb-4">Performance</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <CpuChipIcon className="h-5 w-5 text-blue-600" />
                      <span className="text-sm font-semibold text-text">Database Response</span>
                    </div>
                    <span className="text-sm font-bold text-text">{health?.database?.responseTime || 0} ms</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${Math.min(((health?.database?.responseTime || 0) / 1000) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <ServerIcon className="h-5 w-5 text-purple-600" />
                      <span className="text-sm font-semibold text-text">API Response</span>
                    </div>
                    <span className="text-sm font-bold text-text">{health?.api?.responseTime || 0} ms</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all"
                      style={{ width: `${Math.min(((health?.api?.responseTime || 0) / 1000) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div>
                    <p className="text-sm font-semibold text-text">API Error Rate</p>
                    <p className="text-xs text-text-light">Rolling 5 min window</p>
                  </div>
                  <span className="text-lg font-bold text-text">
                    {((health?.api?.errorRate || 0) * 100).toFixed(2)}%
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <SignalIcon className="h-5 w-5 text-green-600" />
                      <span className="text-sm font-semibold text-text">Storage Usage</span>
                    </div>
                    <span className="text-sm font-bold text-text">{health?.storage?.usage || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all"
                      style={{ width: `${health?.storage?.usage || 0}%` }}
                    ></div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-text">Overall Status</p>
                    <p className="text-xs text-text-light">Based on latest heartbeat</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${health?.status === 'healthy'
                    ? 'bg-green-100 text-green-700'
                    : health?.status === 'warning'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                    }`}>
                    {health?.status?.toUpperCase() || 'UNKNOWN'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-text">Recent Activity</h2>
            <button
              onClick={() => setActiveTab('logs')}
              className="text-sm font-semibold text-primary-600 hover:text-primary-700"
            >
              View all logs
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            {isLoadingLogs ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                    <div className="h-10 w-10 bg-gray-200 rounded-xl"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                  </div>
                ))}
              </div>
            ) : recentLogs.length > 0 ? (
              <div className="space-y-3">
                {recentLogs.slice(0, 5).map((log) => {
                  const levelConfig = {
                    error: { bg: 'bg-red-100', text: 'text-red-700', icon: ExclamationTriangleIcon, iconColor: 'text-red-600' },
                    warning: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: ExclamationTriangleIcon, iconColor: 'text-yellow-600' },
                    info: { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircleIcon, iconColor: 'text-green-600' }
                  };

                  const config = levelConfig[log.level as keyof typeof levelConfig] || levelConfig.info;
                  const Icon = config.icon;

                  return (
                    <div key={log.id} className="flex items-center space-x-4 p-4 hover:bg-gray-50 rounded-xl transition-colors">
                      <div className="flex-shrink-0">
                        <div className={`w-10 h-10 ${config.bg} rounded-xl flex items-center justify-center`}>
                          <Icon className={`h-6 w-6 ${config.iconColor}`} />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text mb-1">{log.message}</p>
                        <p className="text-xs text-text-light">
                          {log.source || 'System'} • {new Date(log.timestamp || new Date()).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex-shrink-0">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${config.bg} ${config.text}`}>
                          {log.level.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <ClockIcon className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-text-light">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const UsersView: React.FC = () => {
    const userList = users?.users || [];
    const totalUsers = users?.total || 0;
    const planOptions = ['free', 'basic', 'pro', 'premium', 'enterprise'];
    const activeFilterCount = [tierFilter, planFilter].filter(Boolean).length;
    const startIndex = totalUsers === 0 ? 0 : (userPage - 1) * limit + 1;
    const endIndex = totalUsers === 0 ? 0 : Math.min(userPage * limit, totalUsers);

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchInput}
              placeholder="Search by name, email, or username..."
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  setSearchTerm(searchInput.trim());
                }
              }}
              className="w-full rounded-xl border border-gray-200 py-2 pl-10 pr-4 text-sm focus:border-transparent focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="relative flex items-center gap-3" ref={filterRef}>
            <button
              type="button"
              onClick={() => setIsFilterOpen(prev => !prev)}
              className="btn-outline flex items-center space-x-2"
            >
              <FunnelIcon className="h-5 w-5" />
              <span>{activeFilterCount ? `Filters (${activeFilterCount})` : 'Filters'}</span>
            </button>
            {isFilterOpen && (
              <div className="absolute right-4 top-full z-30 mt-2 w-72 rounded-2xl border border-gray-100 bg-white p-4 shadow-xl">
                <div className="space-y-4 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-text-light mb-1">Tier</label>
                    <select
                      value={draftTierFilter}
                      onChange={(event) => setDraftTierFilter(event.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    >
                      <option value="">All tiers</option>
                      <option value="free">Free</option>
                      <option value="premium">Premium</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-text-light mb-1">Subscription Plan</label>
                    <select
                      value={draftPlanFilter}
                      onChange={(event) => setDraftPlanFilter(event.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    >
                      <option value="">All plans</option>
                      {planOptions.map(plan => (
                        <option key={plan} value={plan}>
                          {plan.replace(/^\w/, c => c.toUpperCase())}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <button type="button" onClick={handleResetFilters} className="text-xs font-semibold text-text-light hover:text-text">
                      Reset
                    </button>
                    <button type="button" onClick={handleApplyFilters} className="btn-primary text-xs px-4 py-2">
                      Apply filters
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {(searchTerm || tierFilter || planFilter) && (
          <div className="flex flex-wrap gap-2 text-xs font-semibold text-text-light">
            {searchTerm && (
              <span className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1">
                Search: "{searchTerm}"
                <button onClick={() => { setSearchInput(''); setSearchTerm(''); }} className="text-gray-500 hover:text-text">
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </span>
            )}
            {tierFilter && (
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-blue-700">
                Tier: {tierFilter}
                <button onClick={() => setTierFilter('')} className="text-blue-500 hover:text-blue-700">
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </span>
            )}
            {planFilter && (
              <span className="inline-flex items-center gap-2 rounded-full bg-purple-50 px-3 py-1 text-purple-700">
                Plan: {planFilter}
                <button onClick={() => setPlanFilter('')} className="text-purple-500 hover:text-purple-700">
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </span>
            )}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">User</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">Plan</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">Last Active</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">Credits</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {isLoadingUsers ? (
                  Array.from({ length: 6 }).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="h-10 w-10 rounded-xl bg-gray-200" />
                          <div className="space-y-2">
                            <div className="h-3 w-24 rounded bg-gray-200" />
                            <div className="h-3 w-16 rounded bg-gray-100" />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-5 w-16 rounded-full bg-gray-200" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-5 w-16 rounded-full bg-gray-200" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-20 rounded bg-gray-200" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-20 rounded bg-gray-200" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-14 rounded bg-gray-200" />
                      </td>
                      <td className="px-6 py-4" />
                    </tr>
                  ))
                ) : userList.length > 0 ? (
                  userList.map(user => {
                    const displayName =
                      [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || user.email;
                    const initials = displayName ? displayName.split(' ').map(word => word[0]).join('').slice(0, 2) : 'CA';
                    const planKey = user.subscriptionPlan || (user.tier === 'premium' ? 'premium' : 'free');
                    const plan = planKey.replace(/^\w/, char => char.toUpperCase());
                    const isActive = user.isBlocked ? false : user.isActive;
                    const statusLabel = user.isBlocked ? 'blocked' : isActive ? 'active' : 'inactive';
                    const resumeCredits = typeof user.resumeCredits === 'number' ? user.resumeCredits : 0;

                    return (
                      <tr key={user.id} className="transition-colors hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 text-sm font-bold text-white">
                              {initials}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-text">{displayName}</p>
                              <p className="text-xs text-text-light">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${plan === 'Premium'
                              ? 'bg-purple-100 text-purple-700'
                              : plan === 'Pro'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-gray-100 text-gray-700'
                              }`}
                          >
                            {plan}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${statusLabel === 'active'
                              ? 'bg-green-100 text-green-700'
                              : statusLabel === 'blocked'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                              }`}
                          >
                            {statusLabel === 'active' && <CheckCircleIcon className="mr-1 h-4 w-4" />}
                            {statusLabel.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-text">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-text">
                            {user.lastActive ? new Date(user.lastActive).toLocaleDateString() : 'Never'}
                          </div>
                          <div className="text-xs text-text-light">
                            {user.lastActive ? new Date(user.lastActive).toLocaleTimeString() : ''}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-bold text-green-600">
                            {resumeCredits === -1 ? '∞' : resumeCredits}
                          </span>
                        </td>
                        <td className="relative px-6 py-4 text-right text-sm font-medium" data-admin-action-menu>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              handleActionMenuToggle(user.id);
                            }}
                            className="rounded-full p-1 text-primary-600 transition hover:bg-primary-50"
                          >
                            <EllipsisVerticalIcon className="h-5 w-5" />
                          </button>
                          {openActionMenu === user.id && (
                            <div className="absolute right-6 z-30 mt-2 w-44 rounded-2xl border border-gray-100 bg-white py-2 shadow-xl">
                              <button
                                onClick={() => handleViewDetails(user)}
                                className="block w-full px-4 py-2 text-left text-sm text-text hover:bg-gray-50"
                              >
                                View details
                              </button>
                              {user.isBlocked ? (
                                <button
                                  onClick={() => handleUnblockUser(user)}
                                  className="block w-full px-4 py-2 text-left text-sm text-green-600 hover:bg-gray-50"
                                >
                                  Unblock user
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleBlockUser(user)}
                                  className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-50"
                                >
                                  Block user
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-text-light">
                      No users found for the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4 text-xs text-text-light">
            <span>
              Showing {startIndex}-{endIndex} of {totalUsers} users
            </span>
            <div className="flex items-center gap-3">
              <button
                disabled={userPage === 1}
                onClick={() => setUserPage((prev) => Math.max(prev - 1, 1))}
                className="rounded-full border border-gray-200 px-3 py-1 font-semibold disabled:opacity-50"
              >
                Prev
              </button>
              <button
                disabled={userPage * limit >= totalUsers}
                onClick={() => setUserPage((prev) => prev + 1)}
                className="rounded-full border border-gray-200 px-3 py-1 font-semibold disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {selectedUser && (
          <div className="rounded-2xl border border-gray-100 bg-white p-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <p className="text-sm font-semibold text-text-light">Selected User</p>
                <h3 className="text-lg font-bold text-text">
                  {selectedUser.displayName || selectedUser.username || selectedUser.email}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-full p-2 text-text-light hover:bg-gray-100"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-4 pt-4 text-sm text-text">
              <div className="grid gap-2 sm:grid-cols-3">
                <div>
                  <p className="text-text-light text-xs uppercase">Email</p>
                  <p className="font-semibold">{selectedUser.email}</p>
                </div>
                <div>
                  <p className="text-text-light text-xs uppercase">Tier</p>
                  <p className="font-semibold capitalize">{selectedUser.tier}</p>
                </div>
                <div>
                  <p className="text-text-light text-xs uppercase">Plan</p>
                  <p className="font-semibold capitalize">
                    {selectedUser.subscriptionPlan || (selectedUser.tier === 'premium' ? 'premium' : 'free')}
                  </p>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <div>
                  <p className="text-text-light text-xs uppercase">Resume credits</p>
                  <p className="font-semibold">
                    {selectedUser.resumeCredits === -1 ? 'Unlimited' : selectedUser.resumeCredits}
                  </p>
                </div>
                <div>
                  <p className="text-text-light text-xs uppercase">Interview credits</p>
                  <p className="font-semibold">
                    {selectedUser.interviewCredits === -1 ? 'Unlimited' : selectedUser.interviewCredits}
                  </p>
                </div>
                <div>
                  <p className="text-text-light text-xs uppercase">Last login</p>
                  <p className="font-semibold">
                    {selectedUser.lastActive ? new Date(selectedUser.lastActive).toLocaleString() : 'Never'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const FeedbackView: React.FC = () => {
    const [page, setPage] = useState(1);
    const { data, isLoading, refetch } = useQuery({
      queryKey: ['feedback', page],
      queryFn: () => feedbackService.getAll(page, 20),
    });

    const updateStatusMutation = useMutation({
      mutationFn: ({ id, status, adminResponse }: { id: string; status: string; adminResponse?: string }) =>
        feedbackService.updateStatus(id, status, adminResponse),
      onSuccess: () => {
        toast.success('Status updated');
        refetch();
      },
      onError: () => toast.error('Failed to update status'),
    });

    const handleStatusChange = (id: string, status: string) => {
      updateStatusMutation.mutate({ id, status });
    };

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">User</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">Type</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">Title</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-text-light">
                      Loading feedback...
                    </td>
                  </tr>
                ) : data?.feedbacks && data.feedbacks.length > 0 ? (
                  data.feedbacks.map((item: Feedback) => (
                    <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-sm font-semibold text-text">
                          {item.user?.displayName}
                        </div>
                        <div className="text-xs text-text-light">{item.user?.email || 'No email'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${!item.user?.isBlocked ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                          {!item.user?.isBlocked ? 'Active' : 'Blocked'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                          ${item.type === 'bug' ? 'bg-red-100 text-red-800' :
                            item.type === 'feature_request' ? 'bg-blue-100 text-blue-800' :
                              'bg-green-100 text-green-800'}`}>
                          {item.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-text font-medium">{item.title}</div>
                        <div className="text-xs text-text-light truncate max-w-xs">{item.description}</div>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={item.status}
                          onChange={(e) => handleStatusChange(item._id, e.target.value)}
                          className="text-sm border-gray-300 rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500"
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-light">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => {
                            const response = window.prompt('Admin Response:', item.adminResponse || '');
                            if (response !== null) {
                              updateStatusMutation.mutate({ id: item._id, status: item.status, adminResponse: response });
                            }
                          }}
                          className="text-primary-600 hover:text-primary-900 text-sm font-medium"
                        >
                          Reply
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-text-light">
                      No feedback found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <AdminProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-primary-50">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-primary-500 rounded-xl flex items-center justify-center">
                      <ShieldCheckIcon className="h-7 w-7 text-white" />
                    </div>
                    <h1 className="text-4xl font-extrabold gradient-text">Admin Dashboard</h1>
                  </div>
                  <p className="text-lg text-text-light">
                    System administration and monitoring
                  </p>
                </div>
                <div className="flex items-center space-x-2 px-4 py-2 bg-green-100 rounded-xl">
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                  <span className="text-sm text-green-700 font-bold">Admin Access</span>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex space-x-2 overflow-x-auto pb-px">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as AdminTab)}
                    className={`group relative flex items-center space-x-2 px-6 py-3 rounded-t-xl font-semibold text-sm whitespace-nowrap transition-all ${isActive
                      ? 'bg-white text-red-600 shadow-md'
                      : 'text-text-light hover:text-text hover:bg-white/50'
                      }`}
                  >
                    <Icon className={`h-5 w-5 ${isActive ? 'text-red-600' : ''}`} />
                    <span>{tab.name}</span>
                    {isActive && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-primary-500 rounded-t-full"></div>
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
            {activeTab === 'dashboard' && <DashboardView />}
            {activeTab === 'users' && <UsersView />}
            {activeTab === 'feedback' && <FeedbackView />}
            {activeTab === 'analytics' && (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <ChartBarIcon className="h-10 w-10 text-primary-600" />
                </div>
                <h3 className="text-2xl font-bold text-text mb-3">Analytics & Reports</h3>
                <p className="text-text-light mb-6 max-w-md mx-auto">
                  View detailed analytics, generate reports, and track key performance metrics
                </p>
                <button className="btn-primary">
                  Coming Soon
                </button>
              </div>
            )}
            {activeTab === 'system' && (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-accent-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <ServerIcon className="h-10 w-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-text mb-3">System Health Monitor</h3>
                <p className="text-text-light mb-6 max-w-md mx-auto">
                  Monitor system performance, health metrics, and server status in real-time
                </p>
                <button className="btn-success">
                  Coming Soon
                </button>
              </div>
            )}
            {activeTab === 'logs' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-text mb-2">System Logs</h2>
                    <p className="text-text-light">View system logs and audit trails</p>
                  </div>
                  <button className="btn-outline flex items-center space-x-2">
                    <FunnelIcon className="h-5 w-5" />
                    <span>Filter</span>
                  </button>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  {isLoadingLogs ? (
                    <div className="space-y-3">
                      {Array.from({ length: 6 }).map((_, idx) => (
                        <div key={idx} className="p-4 border-2 border-gray-100 rounded-xl animate-pulse">
                          <div className="flex items-start space-x-4">
                            <div className="w-10 h-10 bg-gray-200 rounded-xl flex-shrink-0" />
                            <div className="flex-1 space-y-3">
                              <div className="w-1/3 h-4 bg-gray-200 rounded" />
                              <div className="w-1/2 h-3 bg-gray-100 rounded" />
                              <div className="w-full h-3 bg-gray-100 rounded" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : systemLogs?.logs && systemLogs.logs.length > 0 ? (
                    <div className="space-y-3">
                      {systemLogs.logs.map((log) => {
                        const levelConfig = {
                          error: { bg: 'bg-red-100', text: 'text-red-700', icon: ExclamationTriangleIcon, iconColor: 'text-red-600' },
                          warning: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: ExclamationTriangleIcon, iconColor: 'text-yellow-600' },
                          info: { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircleIcon, iconColor: 'text-green-600' }
                        };

                        const config = levelConfig[log.level as keyof typeof levelConfig] || levelConfig.info;
                        const Icon = config.icon;

                        return (
                          <div key={log.id} className="p-4 border-2 border-gray-100 rounded-xl hover:border-primary-200 transition-all">
                            <div className="flex items-start space-x-4">
                              <div className={`w-10 h-10 ${config.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                                <Icon className={`h-6 w-6 ${config.iconColor}`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-sm font-bold text-text">{log.message}</p>
                                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${config.bg} ${config.text}`}>
                                    {log.level.toUpperCase()}
                                  </span>
                                </div>
                                <p className="text-xs text-text-light mb-2">
                                  {log.source || 'System'} • {new Date(log.timestamp || new Date()).toLocaleString()}
                                </p>
                                {log.metadata && (
                                  <p className="text-sm text-text-light">
                                    {Object.entries(log.metadata)
                                      .map(([key, value]) => `${key}: ${value}`)
                                      .join(' • ')}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-text-light">
                      No system logs available.
                    </div>
                  )}
                </div>
              </div>
            )}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <CogIcon className="h-10 w-10 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold text-text mb-3">System Settings</h3>
                <p className="text-text-light mb-6 max-w-md mx-auto">
                  Configure system settings, preferences, and administrative options
                </p>
                <button className="btn-secondary">
                  Coming Soon
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminProtectedRoute>
  );
};

export default AdminPage;
