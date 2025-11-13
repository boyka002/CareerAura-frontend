import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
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
  SignalIcon
} from '@heroicons/react/24/outline';
import {
  useAdminStats,
  useSystemHealth,
  useUserManagement,
  useAdminAnalytics,
  useSystemLogs
} from '@/services';

type AdminTab = 'dashboard' | 'users' | 'analytics' | 'system' | 'logs' | 'settings';

// Enhanced mock data
const mockAdminStats = {
  totalUsers: 12847,
  newUsersToday: 234,
  monthlyRevenue: 45280,
  revenueGrowth: 12.5,
  activeSubscriptions: 3421,
  subscriptionGrowth: 8.3,
  apiRequests24h: 1847293,
  apiGrowth: -2.1
};

const mockSystemHealth = {
  database: 'healthy',
  redis: 'healthy',
  api: 'healthy',
  storage: 'healthy',
  cpu: 45,
  memory: 62,
  disk: 38,
  uptime: '99.98%'
};

const mockUsers = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    plan: 'Professional',
    status: 'active',
    joinedDate: '2024-01-15',
    lastActive: '2 hours ago',
    revenue: 19.00
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    plan: 'Enterprise',
    status: 'active',
    joinedDate: '2024-01-10',
    lastActive: '5 minutes ago',
    revenue: 49.00
  },
  {
    id: '3',
    name: 'Mike Johnson',
    email: 'mike.j@example.com',
    plan: 'Free',
    status: 'active',
    joinedDate: '2024-01-20',
    lastActive: '1 day ago',
    revenue: 0
  },
  {
    id: '4',
    name: 'Sarah Williams',
    email: 'sarah.w@example.com',
    plan: 'Professional',
    status: 'inactive',
    joinedDate: '2023-12-05',
    lastActive: '2 weeks ago',
    revenue: 19.00
  },
  {
    id: '5',
    name: 'David Brown',
    email: 'david.b@example.com',
    plan: 'Professional',
    status: 'active',
    joinedDate: '2024-01-08',
    lastActive: '30 minutes ago',
    revenue: 19.00
  }
];

const mockSystemLogs = [
  {
    id: '1',
    level: 'info',
    message: 'User authentication successful',
    service: 'Auth Service',
    timestamp: new Date().toISOString(),
    details: 'User john.doe@example.com logged in'
  },
  {
    id: '2',
    level: 'warning',
    message: 'High memory usage detected',
    service: 'System Monitor',
    timestamp: new Date(Date.now() - 300000).toISOString(),
    details: 'Memory usage at 85%'
  },
  {
    id: '3',
    level: 'info',
    message: 'Resume analysis completed',
    service: 'Resume Service',
    timestamp: new Date(Date.now() - 600000).toISOString(),
    details: 'Analysis for user ID: 12345'
  },
  {
    id: '4',
    level: 'error',
    message: 'Payment processing failed',
    service: 'Billing Service',
    timestamp: new Date(Date.now() - 900000).toISOString(),
    details: 'Card declined for subscription renewal'
  },
  {
    id: '5',
    level: 'info',
    message: 'Database backup completed',
    service: 'Backup Service',
    timestamp: new Date(Date.now() - 1200000).toISOString(),
    details: 'Backup size: 2.4 GB'
  }
];

const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  // API hooks
  const { data: adminStats, isLoading: isLoadingStats } = useAdminStats();
  const { data: systemHealth, isLoading: isLoadingHealth } = useSystemHealth();
  const { data: users, isLoading: isLoadingUsers } = useUserManagement(1, 20);
  const { data: analytics, isLoading: isLoadingAnalytics } = useAdminAnalytics();
  const { data: systemLogs, isLoading: isLoadingLogs } = useSystemLogs(1, 50);

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: ChartBarIcon, description: 'System overview and key metrics' },
    { id: 'users', name: 'Users', icon: UsersIcon, description: 'User management and accounts' },
    { id: 'analytics', name: 'Analytics', icon: DocumentTextIcon, description: 'Usage analytics and reports' },
    { id: 'system', name: 'System Health', icon: ServerIcon, description: 'Server status and performance' },
    { id: 'logs', name: 'Logs', icon: ClockIcon, description: 'System logs and audit trail' },
    { id: 'settings', name: 'Settings', icon: CogIcon, description: 'System configuration' }
  ];

  const DashboardView: React.FC = () => {
    const stats = adminStats || mockAdminStats;
    const health = systemHealth || mockSystemHealth;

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
                <span>+{stats.newUsersToday}</span>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">
              {stats.totalUsers.toLocaleString()}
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
                <span>+{stats.revenueGrowth}%</span>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">
              ${stats.monthlyRevenue.toLocaleString()}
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
                <span>+{stats.subscriptionGrowth}%</span>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">
              {stats.activeSubscriptions.toLocaleString()}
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
                <span>{Math.abs(stats.apiGrowth)}%</span>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-text mb-1">
              {stats.apiRequests24h.toLocaleString()}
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
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                      <CircleStackIcon className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-text">Database</p>
                      <p className="text-xs text-text-light">MongoDB</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                    Healthy
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                      <BoltIcon className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-text">Cache</p>
                      <p className="text-xs text-text-light">Redis</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                    Healthy
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                      <ServerIcon className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-text">API Server</p>
                      <p className="text-xs text-text-light">NestJS</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                    Healthy
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                      <SignalIcon className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-text">Storage</p>
                      <p className="text-xs text-text-light">AWS S3</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                    Healthy
                  </span>
                </div>
              </div>
            </div>

            {/* Resource Usage */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-text mb-4">Resource Usage</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <CpuChipIcon className="h-5 w-5 text-blue-600" />
                      <span className="text-sm font-semibold text-text">CPU</span>
                    </div>
                    <span className="text-sm font-bold text-text">{health.cpu}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${health.cpu}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <CircleStackIcon className="h-5 w-5 text-purple-600" />
                      <span className="text-sm font-semibold text-text">Memory</span>
                    </div>
                    <span className="text-sm font-bold text-text">{health.memory}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all"
                      style={{ width: `${health.memory}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <ServerIcon className="h-5 w-5 text-green-600" />
                      <span className="text-sm font-semibold text-text">Disk</span>
                    </div>
                    <span className="text-sm font-bold text-text">{health.disk}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all"
                      style={{ width: `${health.disk}%` }}
                    ></div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-text">Uptime</span>
                    <span className="text-lg font-bold text-green-600">{health.uptime}</span>
                  </div>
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
            ) : mockSystemLogs.length > 0 ? (
              <div className="space-y-3">
                {mockSystemLogs.map((log) => {
                  const levelConfig = {
                    error: { bg: 'bg-red-100', text: 'text-red-700', icon: ExclamationTriangleIcon, iconColor: 'text-red-600' },
                    warning: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: ExclamationTriangleIcon, iconColor: 'text-yellow-600' },
                    info: { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircleIcon, iconColor: 'text-green-600' }
                  };

                  const config = levelConfig[log.level as keyof typeof levelConfig];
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
                          {log.service} • {new Date(log.timestamp).toLocaleString()}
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

  const UsersView: React.FC = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <button className="btn-outline flex items-center space-x-2">
          <FunnelIcon className="h-5 w-5" />
          <span>Filters</span>
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">
                  Plan
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">
                  Last Active
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">
                  Revenue
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-text uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {mockUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center text-white font-bold mr-3">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-text">{user.name}</p>
                        <p className="text-xs text-text-light">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                      user.plan === 'Enterprise' ? 'bg-purple-100 text-purple-700' :
                      user.plan === 'Professional' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {user.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                      user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {user.status === 'active' && <CheckCircleIcon className="h-4 w-4 mr-1" />}
                      {user.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-text">
                    {new Date(user.joinedDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-text-light">
                    {user.lastActive}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-bold text-green-600">
                      ${user.revenue.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-primary-600 hover:text-primary-700">
                      <EllipsisVerticalIcon className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <ProtectedRoute>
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
                    className={`group relative flex items-center space-x-2 px-6 py-3 rounded-t-xl font-semibold text-sm whitespace-nowrap transition-all ${
                      isActive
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
                <div className="space-y-3">
                  {mockSystemLogs.map((log) => {
                    const levelConfig = {
                      error: { bg: 'bg-red-100', text: 'text-red-700', icon: ExclamationTriangleIcon, iconColor: 'text-red-600' },
                      warning: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: ExclamationTriangleIcon, iconColor: 'text-yellow-600' },
                      info: { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircleIcon, iconColor: 'text-green-600' }
                    };

                    const config = levelConfig[log.level as keyof typeof levelConfig];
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
                              {log.service} • {new Date(log.timestamp).toLocaleString()}
                            </p>
                            <p className="text-sm text-text-light">{log.details}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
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
    </ProtectedRoute>
  );
};

export default AdminPage;
