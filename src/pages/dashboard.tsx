import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import toast from 'react-hot-toast';
import {
  ChartBarIcon,
  UserGroupIcon,
  BriefcaseIcon,
  DocumentTextIcon,
  CreditCardIcon,
  ArrowRightIcon,
  SparklesIcon,
  TrophyIcon,
  FireIcon,
  ClockIcon,
  CheckCircleIcon,
  ArrowTrendingUpIcon,
  RocketLaunchIcon,
  AcademicCapIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { useInterviewHistory, useInterviewAnalytics, InterviewService } from '@/services/interviewService';
import { ResumeService } from '@/services/resumeService';
import { JobService } from '@/services/jobService';

// Dashboard data fetching functions
const fetchDashboardData = async () => {
  try {
    const [userProfile, resumeHistory, interviewHistory, jobsData] = await Promise.all([
      apiClient.get('/users/profile').catch(() => null),
      ResumeService.getHistory(1, 5).catch(() => ({ resumes: [], total: 0, totalPages: 1 })),
      InterviewService.getHistory(1, 5).catch(() => ({ interviews: [], total: 0, totalPages: 1 })),
      JobService.getJobs({ page: 1, limit: 5 }).catch(() => ({ jobs: [], total: 0, totalPages: 1 }))
    ]);

    return {
      userProfile,
      resumeHistory,
      interviewHistory,
      jobsData
    };
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error);
    return null;
  }
};

export default function DashboardPage() {
  const { user } = useAuth();

  // Fetch dashboard data
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardData,
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 1
  });

  // Fetch interview-specific data
  const { data: interviewHistoryData } = useInterviewHistory(1, 5);
  const { data: interviewAnalyticsData } = useInterviewAnalytics();

  // Calculate stats from real data or use mock data
  const resumeCount = dashboardData?.resumeHistory?.resumes?.length || 0;
  const latestResumeScore = dashboardData?.resumeHistory?.resumes?.[0]?.analysisResult?.score || 0;
  const interviewCount = dashboardData?.interviewHistory?.interviews?.length || 0;
  const jobCount = dashboardData?.jobsData?.jobs?.length || 0;

  // Get user credits from profile or use defaults
  const resumeCredits = user?.resumeCredits || dashboardData?.userProfile?.resumeCredits || 3;
  const interviewCredits = user?.interviewCredits || dashboardData?.userProfile?.interviewCredits || 3;

  // Calculate activity streak based on user activity
  const calculateStreak = () => {
    const activities: Date[] = [];

    // Collect all activity dates
    if (dashboardData?.resumeHistory?.resumes) {
      dashboardData.resumeHistory.resumes.forEach((resume: any) => {
        if (resume.createdAt) activities.push(new Date(resume.createdAt));
      });
    }

    if (dashboardData?.interviewHistory?.interviews) {
      dashboardData.interviewHistory.interviews.forEach((interview: any) => {
        if (interview.createdAt) activities.push(new Date(interview.createdAt));
      });
    }

    if (activities.length === 0) return 0;

    // Sort activities by date (most recent first)
    activities.sort((a, b) => b.getTime() - a.getTime());

    // Get unique days (ignore time)
    const uniqueDays = new Set(
      activities.map(date => {
        const d = new Date(date);
        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      })
    );

    const sortedDays = Array.from(uniqueDays).sort().reverse();

    if (sortedDays.length === 0) return 0;

    // Check if there's activity today or yesterday
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${yesterday.getMonth()}-${yesterday.getDate()}`;

    // If no activity today or yesterday, streak is broken
    if (sortedDays[0] !== todayStr && sortedDays[0] !== yesterdayStr) {
      return 0;
    }

    // Count consecutive days
    let streak = 1;
    let currentDate = new Date(sortedDays[0]);

    for (let i = 1; i < sortedDays.length; i++) {
      const prevDate = new Date(currentDate);
      prevDate.setDate(prevDate.getDate() - 1);
      const prevDateStr = `${prevDate.getFullYear()}-${prevDate.getMonth()}-${prevDate.getDate()}`;

      if (sortedDays[i] === prevDateStr) {
        streak++;
        currentDate = prevDate;
      } else {
        break;
      }
    }

    return streak;
  };

  const activityStreak = calculateStreak();

  // Calculate weekly goal progress
  const calculateWeeklyProgress = () => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    let weeklyActivities = 0;

    // Count resumes created this week
    if (dashboardData?.resumeHistory?.resumes) {
      weeklyActivities += dashboardData.resumeHistory.resumes.filter((resume: any) =>
        new Date(resume.createdAt) >= oneWeekAgo
      ).length;
    }

    // Count interviews completed this week
    if (dashboardData?.interviewHistory?.interviews) {
      weeklyActivities += dashboardData.interviewHistory.interviews.filter((interview: any) =>
        new Date(interview.createdAt) >= oneWeekAgo
      ).length;
    }

    const weeklyGoal = 10; // Target: 10 activities per week
    const progress = Math.min(weeklyActivities, weeklyGoal);
    const percentage = (progress / weeklyGoal) * 100;

    return {
      current: progress,
      goal: weeklyGoal,
      percentage,
      remaining: Math.max(0, weeklyGoal - progress)
    };
  };

  const weeklyProgress = calculateWeeklyProgress();

  const stats = [
    {
      label: 'Resume Score',
      value: latestResumeScore.toString(),
      change: resumeCount > 0 ? `${resumeCount} analyzed` : 'Upload first',
      trend: 'up',
      icon: DocumentTextIcon,
      color: 'primary',
      subtitle: latestResumeScore >= 80 ? 'Above average' : 'Room for improvement'
    },
    {
      label: 'Interviews Completed',
      value: interviewCount.toString(),
      change: interviewCount > 0 ? `+${Math.min(interviewCount, 3)}` : 'Start now',
      trend: 'up',
      icon: UserGroupIcon,
      color: 'secondary',
      subtitle: 'This month'
    },
    {
      label: 'Resume Credits',
      value: resumeCredits.toString(),
      change: resumeCredits > 5 ? 'Good balance' : 'Low credits',
      trend: resumeCredits > 5 ? 'up' : 'down',
      icon: SparklesIcon,
      color: 'accent',
      subtitle: 'Available credits'
    },
    {
      label: 'Interview Credits',
      value: interviewCredits.toString(),
      change: interviewCredits > 3 ? 'Good balance' : 'Low credits',
      trend: interviewCredits > 3 ? 'up' : 'down',
      icon: RocketLaunchIcon,
      color: 'success',
      subtitle: 'Available credits'
    }
  ];

  // Build recent activity from real data
  const buildRecentActivity = () => {
    const activities: any[] = [];

    // Add resume activities
    if (dashboardData?.resumeHistory?.resumes?.length > 0) {
      const latestResume = dashboardData.resumeHistory.resumes[0];
      activities.push({
        type: 'resume',
        title: 'Resume analyzed',
        description: `Your resume received a score of ${latestResume.analysisResult?.score ?? 'N/A'}/100`,
        time: formatTimeAgo(latestResume.createdAt),
        icon: DocumentTextIcon,
        color: 'primary'
      });
    }

    // Add interview activities
    if (dashboardData?.interviewHistory?.interviews?.length > 0) {
      const latestInterview = dashboardData.interviewHistory.interviews[0];
      activities.push({
        type: 'interview',
        title: 'Interview practice completed',
        description: `${latestInterview.type || 'Mock'} interview - ${latestInterview.level || 'General'} level`,
        time: formatTimeAgo(latestInterview.createdAt),
        icon: UserGroupIcon,
        color: 'secondary'
      });
    }

    // Add job application activities
    if (dashboardData?.jobsData?.jobs?.length > 0) {
      const latestJob = dashboardData.jobsData.jobs[0];
      activities.push({
        type: 'application',
        title: 'Application tracked',
        description: `${latestJob.company} - ${latestJob.title}`,
        time: formatTimeAgo(latestJob.createdAt),
        icon: BriefcaseIcon,
        color: 'accent'
      });
    }

    // Add achievement if user has completed milestones
    if (interviewCount >= 5) {
      activities.push({
        type: 'achievement',
        title: 'Achievement unlocked',
        description: 'Completed 5 mock interviews - Keep it up!',
        time: 'Recently',
        icon: TrophyIcon,
        color: 'warning'
      });
    }

    // If no activities, show welcome message
    if (activities.length === 0) {
      activities.push({
        type: 'welcome',
        title: 'Welcome to CareerAura!',
        description: 'Start by analyzing your resume or practicing interviews',
        time: 'Just now',
        icon: SparklesIcon,
        color: 'primary'
      });
    }

    return activities.slice(0, 4); // Show max 4 activities
  };

  const recentActivity = buildRecentActivity();

  // Helper function to format time ago (use function declaration so it's hoisted)
  function formatTimeAgo(dateString: string) {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    if (diffDays < 30) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  }

  const quickActions = [
    {
      title: 'Analyze Resume',
      description: 'Upload your resume and get AI-powered feedback to improve your chances',
      icon: DocumentTextIcon,
      color: 'primary',
      href: '/resume',
      badge: 'Popular',
      stats: `${resumeCredits} credit${resumeCredits !== 1 ? 's' : ''} left`
    },
    {
      title: 'Practice Interview',
      description: 'Practice with AI-powered mock interviews tailored to your target role',
      icon: UserGroupIcon,
      color: 'secondary',
      href: '/interviews',
      badge: 'Recommended',
      stats: `${interviewCredits} credit${interviewCredits !== 1 ? 's' : ''} left`
    }
  ];

  const achievements = [
    { title: 'First Resume', icon: DocumentTextIcon, unlocked: resumeCount > 0 },
    { title: '5 Interviews', icon: UserGroupIcon, unlocked: interviewCount >= 5 },
    { title: '10 Applications', icon: BriefcaseIcon, unlocked: jobCount >= 10 },
    { title: 'Portfolio Pro', icon: SparklesIcon, unlocked: false }
  ];

  // Loading skeleton
  if (isLoading) {
    return (
      <ProtectedRoute>
        <Head>
          <title>Dashboard - CareerAura</title>
        </Head>
        <div className="space-y-8 animate-pulse">
          <div className="h-48 bg-gray-200 rounded-3xl"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-96 bg-gray-200 rounded-2xl"></div>
            <div className="h-96 bg-gray-200 rounded-2xl"></div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Head>
        <title>Dashboard - CareerAura</title>
        <meta name="description" content="Your CareerAura dashboard - track your progress and access AI-powered career tools." />
      </Head>

      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="relative overflow-hidden bg-gradient-to-br from-primary-500 via-secondary-500 to-accent-500 rounded-3xl p-8 text-white">
          <div className="absolute inset-0 pattern-dots opacity-10"></div>
          <div className="relative">
            <div className="flex items-center justify-between">
              <div>
                {activityStreak > 0 && (
                  <div className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold mb-4">
                    <FireIcon className="h-4 w-4 mr-2" />
                    <span>{activityStreak} day streak!</span>
                  </div>
                )}
                <h1 className="text-4xl font-extrabold mb-2">
                  Welcome back, {user?.displayName || user?.email?.split('@')[0] || 'User'}! 👋
                </h1>
                <p className="text-xl text-white/90">
                  {activityStreak > 0
                    ? "You're making great progress on your career journey. Keep it up!"
                    : "Ready to start your career journey? Let's build something amazing today!"}
                </p>
              </div>
              <div className="hidden lg:block">
                <RocketLaunchIcon className="h-32 w-32 text-white/20" />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            const colorClasses = {
              primary: 'from-primary-500 to-primary-600 bg-primary-50 text-primary-700',
              secondary: 'from-secondary-500 to-secondary-600 bg-secondary-50 text-secondary-700',
              accent: 'from-accent-500 to-accent-600 bg-accent-50 text-accent-700',
              success: 'from-cyan-500 to-cyan-600 bg-cyan-50 text-cyan-700'
            };

            return (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-300 group">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-14 h-14 bg-gradient-to-br ${colorClasses[stat.color].split(' ')[0]} ${colorClasses[stat.color].split(' ')[1]} rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform`}>
                    <Icon className="h-7 w-7 text-white" />
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                    stat.trend === 'up' ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                  }`}>
                    {stat.change}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 font-medium mb-1">{stat.label}</p>
                  <p className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mb-1">{stat.value}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{stat.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Quick Actions</h2>
            <Link href="/billing" className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center">
              View all features
              <ArrowRightIcon className="ml-1 h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              const colorClasses = {
                primary: 'from-primary-500 to-primary-600 bg-primary-50 text-primary-700 border-primary-200',
                secondary: 'from-secondary-500 to-secondary-600 bg-secondary-50 text-secondary-700 border-secondary-200',
                accent: 'from-accent-500 to-accent-600 bg-accent-50 text-accent-700 border-accent-200',
                success: 'from-cyan-500 to-cyan-600 bg-cyan-50 text-cyan-700 border-cyan-200'
              };

              return (
                <Link
                  key={index}
                  href={action.href}
                  className="group relative bg-white dark:bg-gray-800 rounded-2xl border-2 border-gray-100 dark:border-gray-700 p-6 hover:border-transparent hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  {/* Gradient Border on Hover */}
                  <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${colorClasses[action.color].split(' ')[0]} ${colorClasses[action.color].split(' ')[1]} opacity-0 group-hover:opacity-100 transition-opacity -z-10`}></div>

                  {/* Badge */}
                  {action.badge && (
                    <div className={`absolute top-4 right-4 px-2 py-1 ${colorClasses[action.color].split(' ')[2]} ${colorClasses[action.color].split(' ')[3]} rounded-full text-xs font-bold`}>
                      {action.badge}
                    </div>
                  )}

                  {/* Icon */}
                  <div className={`w-14 h-14 bg-gradient-to-br ${colorClasses[action.color].split(' ')[0]} ${colorClasses[action.color].split(' ')[1]} rounded-xl flex items-center justify-center mb-4 transform group-hover:scale-110 transition-transform`}>
                    <Icon className="h-7 w-7 text-white" />
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2 group-hover:text-primary-600 transition-colors">
                    {action.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                    {action.description}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">{action.stats}</span>
                    <ArrowRightIcon className={`h-5 w-5 ${colorClasses[action.color].split(' ')[3]} group-hover:translate-x-1 transition-transform`} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Interview Practice Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-text">Interview Practice</h2>
            <Link href="/interviews" className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center">
              View all
              <ArrowRightIcon className="ml-1 h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Sessions */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Recent Sessions</h3>
                <CalendarIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              </div>

              {interviewHistoryData?.interviews && interviewHistoryData.interviews.length > 0 ? (
                <div className="space-y-3">
                  {interviewHistoryData.interviews.slice(0, 3).map((interview: any, index: number) => (
                    <div key={index} className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{interview.jobRole || 'Interview Practice'}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 capitalize">{interview.difficulty} • {interview.categories?.join(', ')}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          interview.status === 'completed' ? 'bg-cyan-100 dark:bg-cyan-900 text-cyan-700 dark:text-cyan-300' :
                          interview.status === 'active' ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {interview.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-text-light">
                        <span>{interview.questions?.length || 0} questions</span>
                        {interview.overallScore && (
                          <span className="font-semibold text-primary-600">{interview.overallScore}%</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <AcademicCapIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-text-light mb-3">No interview sessions yet</p>
                  <Link href="/interviews">
                    <button className="btn-primary text-sm px-4 py-2">
                      Start Practice
                    </button>
                  </Link>
                </div>
              )}
            </div>

            {/* Your Performance */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Your Performance</h3>
                <ChartBarIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              </div>

              {interviewAnalyticsData ? (
                <div className="space-y-4">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-primary-50">
                      <p className="text-2xl font-bold text-primary-600">{interviewAnalyticsData.totalInterviews}</p>
                      <p className="text-xs text-text-light">Total Interviews</p>
                    </div>
                    <div className="p-4 rounded-xl bg-secondary-50">
                      <p className="text-2xl font-bold text-secondary-600">{interviewAnalyticsData.completedInterviews}</p>
                      <p className="text-xs text-text-light">Completed</p>
                    </div>
                    <div className="p-4 rounded-xl bg-accent-50">
                      <p className="text-2xl font-bold text-accent-600">{interviewAnalyticsData.averageScore}%</p>
                      <p className="text-xs text-text-light">Avg Score</p>
                    </div>
                    <div className="p-4 rounded-xl bg-cyan-50">
                      <p className="text-2xl font-bold text-cyan-600">{interviewAnalyticsData.totalAnswers}</p>
                      <p className="text-xs text-text-light">Questions Answered</p>
                    </div>
                  </div>

                  {/* Recent Performance Trend */}
                  {interviewAnalyticsData.recentPerformance && interviewAnalyticsData.recentPerformance.length > 0 && (
                    <div className="pt-4 border-t border-gray-100">
                      <p className="text-sm font-semibold text-text mb-3">Recent Scores</p>
                      <div className="space-y-2">
                        {interviewAnalyticsData.recentPerformance.map((perf: any, index: number) => (
                          <div key={index} className="flex items-center justify-between">
                            <span className="text-xs text-text-light capitalize">{perf.difficulty}</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full"
                                  style={{ width: `${perf.score}%` }}
                                />
                              </div>
                              <span className="text-xs font-semibold text-text w-8">{perf.score}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <ChartBarIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-text-light">No performance data yet</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Activity & Achievements */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-text">Recent Activity</h2>
              <Link href="/activity" className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center">
                View all
                <ArrowRightIcon className="ml-1 h-4 w-4" />
              </Link>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 space-y-4">
              {recentActivity.map((activity, index) => {
                const Icon = activity.icon;
                const colorClasses = {
                  primary: 'bg-primary-100 text-primary-600',
                  secondary: 'bg-secondary-100 text-secondary-600',
                  accent: 'bg-accent-100 text-accent-600',
                  success: 'bg-cyan-100 text-cyan-600',
                  warning: 'bg-amber-100 text-amber-600'
                };

                return (
                  <div key={index} className="flex items-start p-4 rounded-xl hover:bg-gray-50 transition-colors group">
                    <div className={`w-12 h-12 ${colorClasses[activity.color]} rounded-xl flex items-center justify-center mr-4 flex-shrink-0 group-hover:scale-110 transition-transform`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-text mb-1">{activity.title}</p>
                      <p className="text-sm text-text-light mb-2">{activity.description}</p>
                      <div className="flex items-center text-xs text-text-light">
                        <ClockIcon className="h-4 w-4 mr-1" />
                        {activity.time}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Achievements & Progress */}
          <div className="space-y-6">
            {/* Achievements */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Achievements</h2>
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                <div className="grid grid-cols-2 gap-4">
                  {achievements.map((achievement, index) => {
                    const Icon = achievement.icon;
                    return (
                      <div
                        key={index}
                        className={`p-4 rounded-xl text-center transition-all ${
                          achievement.unlocked
                            ? 'bg-gradient-to-br from-primary-50 to-secondary-50 border-2 border-primary-200'
                            : 'bg-gray-50 border-2 border-gray-200 opacity-50'
                        }`}
                      >
                        <div className={`w-12 h-12 mx-auto mb-2 rounded-xl flex items-center justify-center ${
                          achievement.unlocked
                            ? 'bg-gradient-to-br from-primary-500 to-secondary-500'
                            : 'bg-gray-300'
                        }`}>
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                        <p className="text-xs font-semibold text-text">{achievement.title}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Current Plan */}
            <div className="bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Current Plan</h3>
                <CreditCardIcon className="h-6 w-6 text-white/80" />
              </div>
              <p className="text-3xl font-extrabold mb-2">{(user?.plan?.charAt(0).toUpperCase() + user?.plan?.slice(1)) || 'Free'}</p>
              <p className="text-white/90 text-sm mb-4">
                {user?.plan === 'free' ? 'Upgrade to unlock unlimited features' : 'Enjoying all premium features'}
              </p>
              <Link href="/billing">
                <button className="w-full btn bg-white text-primary-600 hover:bg-gray-50">
                  {user?.plan === 'free' ? 'Upgrade Plan' : 'Manage Plan'}
                </button>
              </Link>
            </div>

            {/* Progress Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 dark:text-gray-100">Weekly Goal</h3>
                <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                  {weeklyProgress.current}/{weeklyProgress.goal}
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-4">
                <div
                  className="bg-gradient-to-r from-primary-500 to-secondary-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${weeklyProgress.percentage}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {weeklyProgress.remaining > 0
                  ? `Complete ${weeklyProgress.remaining} more ${weeklyProgress.remaining === 1 ? 'activity' : 'activities'} to reach your weekly goal!`
                  : '🎉 Congratulations! You\'ve reached your weekly goal!'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}


