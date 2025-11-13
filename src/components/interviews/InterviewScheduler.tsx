import React, { useState, useEffect } from 'react';
import {
  CalendarIcon,
  PlusIcon,
  ClockIcon,
  MapPinIcon,
  VideoCameraIcon,
  CheckCircleIcon,
  XCircleIcon,
  PencilIcon,
  TrashIcon,
  BellIcon,
} from '@heroicons/react/24/outline';
import {
  getUpcomingInterviews,
  getPastInterviews,
  getInterviewScheduleStatistics,
  deleteInterviewSchedule,
  cancelInterview,
  completeInterview,
  InterviewSchedule,
  InterviewScheduleStatistics,
  formatInterviewType,
  formatInterviewStatus,
  getStatusColor,
  InterviewStatus,
} from '../../services/interviewSchedule';
import ScheduleInterviewModal from './ScheduleInterviewModal';
import toast from 'react-hot-toast';
import { format, formatDistanceToNow, isPast, isFuture } from 'date-fns';

const InterviewScheduler: React.FC = () => {
  const [upcomingInterviews, setUpcomingInterviews] = useState<InterviewSchedule[]>([]);
  const [pastInterviews, setPastInterviews] = useState<InterviewSchedule[]>([]);
  const [statistics, setStatistics] = useState<InterviewScheduleStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeView, setActiveView] = useState<'upcoming' | 'past'>('upcoming');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      console.log('Current date (frontend):', new Date().toISOString());

      const [upcoming, past, stats] = await Promise.all([
        getUpcomingInterviews(10).catch(() => []),
        getPastInterviews(10).catch(() => []),
        getInterviewScheduleStatistics().catch(() => ({
          total: 0, upcoming: 0, completed: 0, cancelled: 0, missed: 0, thisMonth: 0, averageRating: 0
        })),
      ]);

      console.log('Upcoming interviews:', upcoming);
      console.log('Past interviews:', past);

      setUpcomingInterviews(upcoming || []);
      setPastInterviews(past || []);
      setStatistics(stats);
    } catch (error) {
      console.error('Error loading interview schedules:', error);
      // Don't show error toast on initial load, just show empty state
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this interview?')) return;

    try {
      await deleteInterviewSchedule(id);
      toast.success('Interview deleted successfully');
      loadData();
    } catch (error) {
      toast.error('Failed to delete interview');
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this interview?')) return;

    try {
      await cancelInterview(id);
      toast.success('Interview cancelled successfully');
      loadData();
    } catch (error) {
      toast.error('Failed to cancel interview');
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await completeInterview(id, {});
      toast.success('Interview marked as completed');
      loadData();
    } catch (error) {
      toast.error('Failed to mark interview as completed');
    }
  };

  const InterviewCard: React.FC<{ interview: InterviewSchedule }> = ({ interview }) => {
    const interviewDate = new Date(interview.scheduledDate);
    const isUpcoming = isFuture(interviewDate);
    const statusColor = getStatusColor(interview.status);

    return (
      <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-600 p-4 sm:p-6 hover:shadow-lg transition-all">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-1">
              {interview.companyName}
            </h3>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">{interview.position}</p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              statusColor === 'blue'
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                : statusColor === 'green'
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                : statusColor === 'red'
                ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                : statusColor === 'yellow'
                ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
            }`}
          >
            {formatInterviewStatus(interview.status)}
          </span>
        </div>

        {/* Details */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <CalendarIcon className="h-4 w-4 flex-shrink-0" />
            <span>{format(interviewDate, 'EEEE, MMMM d, yyyy')}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <ClockIcon className="h-4 w-4 flex-shrink-0" />
            <span>
              {format(interviewDate, 'h:mm a')} • {interview.duration} minutes
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">
              {formatInterviewType(interview.interviewType)}
            </span>
          </div>
          {interview.meetingLink && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <VideoCameraIcon className="h-4 w-4 flex-shrink-0" />
              <a
                href={interview.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 dark:text-primary-400 hover:underline truncate"
              >
                {interview.meetingPlatform || 'Join Meeting'}
              </a>
            </div>
          )}
          {interview.location && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <MapPinIcon className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{interview.location}</span>
            </div>
          )}
          {(interview.emailReminder || interview.pushReminder) && (
            <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
              <BellIcon className="h-4 w-4 flex-shrink-0" />
              <span>Reminders enabled</span>
            </div>
          )}
        </div>

        {/* Time Until */}
        {isUpcoming && interview.status === InterviewStatus.SCHEDULED && (
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
              {formatDistanceToNow(interviewDate, { addSuffix: true })}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          {isUpcoming && interview.status === InterviewStatus.SCHEDULED && (
            <>
              <button
                onClick={() => handleComplete(interview._id)}
                className="flex items-center gap-1 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors text-sm"
              >
                <CheckCircleIcon className="h-4 w-4" />
                Complete
              </button>
              <button
                onClick={() => handleCancel(interview._id)}
                className="flex items-center gap-1 px-3 py-1.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-lg hover:bg-yellow-200 dark:hover:bg-yellow-900/50 transition-colors text-sm"
              >
                <XCircleIcon className="h-4 w-4" />
                Cancel
              </button>
            </>
          )}
          <button
            onClick={() => handleDelete(interview._id)}
            className="flex items-center gap-1 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors text-sm"
          >
            <TrashIcon className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics */}
      {statistics && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-600 p-4">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1">Total</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{statistics.total}</p>
          </div>
          <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-600 p-4">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1">Upcoming</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400">{statistics.upcoming}</p>
          </div>
          <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-600 p-4">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1">Completed</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">{statistics.completed}</p>
          </div>
          <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-600 p-4">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1">This Month</p>
            <p className="text-2xl sm:text-3xl font-bold text-purple-600 dark:text-purple-400">{statistics.thisMonth}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveView('upcoming')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeView === 'upcoming'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Upcoming ({upcomingInterviews.length})
          </button>
          <button
            onClick={() => setActiveView('past')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeView === 'past'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Past ({pastInterviews.length})
          </button>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-lg hover:from-primary-700 hover:to-secondary-700 transition-all shadow-md"
        >
          <PlusIcon className="h-5 w-5" />
          Schedule Interview
        </button>
      </div>

      {/* Interview List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {activeView === 'upcoming' ? (
          upcomingInterviews.length > 0 ? (
            upcomingInterviews.map((interview) => (
              <InterviewCard key={interview._id} interview={interview} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <CalendarIcon className="h-16 w-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 mb-4">No upcoming interviews scheduled</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Schedule Your First Interview
              </button>
            </div>
          )
        ) : pastInterviews.length > 0 ? (
          pastInterviews.map((interview) => <InterviewCard key={interview._id} interview={interview} />)
        ) : (
          <div className="col-span-full text-center py-12">
            <CalendarIcon className="h-16 w-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No past interviews</p>
          </div>
        )}
      </div>

      {/* Schedule Modal */}
      <ScheduleInterviewModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadData}
      />
    </div>
  );
};

export default InterviewScheduler;

