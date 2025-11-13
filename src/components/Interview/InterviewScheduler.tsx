import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarIcon,
  ClockIcon,
  UserIcon,
  VideoCameraIcon,
  PhoneIcon,
  MapPinIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

export interface ScheduledInterview {
  id: string;
  title: string;
  type: 'mock' | 'practice' | 'real';
  date: string;
  time: string;
  duration: number; // in minutes
  interviewer?: {
    name: string;
    role: string;
    company: string;
    avatar?: string;
  };
  format: 'video' | 'phone' | 'in-person';
  location?: string;
  meetingLink?: string;
  phoneNumber?: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  reminders: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  preparation: {
    questionBank?: string;
    materials: string[];
    checklist: { item: string; completed: boolean }[];
  };
}

const mockScheduledInterviews: ScheduledInterview[] = [
  {
    id: '1',
    title: 'Software Engineer Mock Interview',
    type: 'mock',
    date: '2023-08-20',
    time: '14:00',
    duration: 60,
    interviewer: {
      name: 'Sarah Chen',
      role: 'Senior Software Engineer',
      company: 'Google',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
    },
    format: 'video',
    meetingLink: 'https://meet.google.com/abc-defg-hij',
    status: 'confirmed',
    notes: 'Focus on system design and behavioral questions',
    reminders: { email: true, sms: true, push: true },
    preparation: {
      questionBank: 'Software Engineer - FAANG',
      materials: ['Resume', 'Portfolio', 'System Design Examples'],
      checklist: [
        { item: 'Review system design basics', completed: true },
        { item: 'Prepare STAR method examples', completed: true },
        { item: 'Test video/audio setup', completed: false },
        { item: 'Research interviewer background', completed: false }
      ]
    }
  },
  {
    id: '2',
    title: 'Product Manager Practice Session',
    type: 'practice',
    date: '2023-08-18',
    time: '10:30',
    duration: 45,
    format: 'video',
    status: 'scheduled',
    notes: 'Self-paced practice with AI feedback',
    reminders: { email: true, sms: false, push: true },
    preparation: {
      questionBank: 'Product Manager Essentials',
      materials: ['Product Case Studies', 'Market Research'],
      checklist: [
        { item: 'Review product frameworks', completed: false },
        { item: 'Prepare metrics examples', completed: false }
      ]
    }
  },
  {
    id: '3',
    title: 'Real Interview - TechCorp',
    type: 'real',
    date: '2023-08-25',
    time: '15:30',
    duration: 90,
    interviewer: {
      name: 'Michael Rodriguez',
      role: 'Engineering Manager',
      company: 'TechCorp',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
    },
    format: 'in-person',
    location: '123 Tech Street, San Francisco, CA',
    status: 'scheduled',
    notes: 'Final round interview - technical and cultural fit',
    reminders: { email: true, sms: true, push: true },
    preparation: {
      materials: ['Resume', 'References', 'Questions for interviewer'],
      checklist: [
        { item: 'Research company culture', completed: false },
        { item: 'Prepare technical examples', completed: false },
        { item: 'Plan route to office', completed: false },
        { item: 'Prepare questions to ask', completed: false }
      ]
    }
  }
];

interface InterviewSchedulerProps {
  interviews?: ScheduledInterview[];
  onScheduleInterview?: (interview: Partial<ScheduledInterview>) => void;
  onUpdateInterview?: (id: string, updates: Partial<ScheduledInterview>) => void;
  onDeleteInterview?: (id: string) => void;
}

export const InterviewScheduler: React.FC<InterviewSchedulerProps> = ({
  interviews = mockScheduledInterviews,
  onScheduleInterview,
  onUpdateInterview,
  onDeleteInterview
}) => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'schedule'>('upcoming');
  const [selectedInterview, setSelectedInterview] = useState<ScheduledInterview | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  const upcomingInterviews = interviews.filter(interview => 
    interview.status === 'scheduled' || interview.status === 'confirmed'
  );
  const completedInterviews = interviews.filter(interview => 
    interview.status === 'completed' || interview.status === 'cancelled'
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'mock': return 'bg-purple-100 text-purple-800';
      case 'practice': return 'bg-blue-100 text-blue-800';
      case 'real': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'video': return VideoCameraIcon;
      case 'phone': return PhoneIcon;
      case 'in-person': return MapPinIcon;
      default: return VideoCameraIcon;
    }
  };

  const formatDateTime = (date: string, time: string) => {
    const dateObj = new Date(`${date}T${time}`);
    return {
      date: dateObj.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }),
      time: dateObj.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      })
    };
  };

  const InterviewCard: React.FC<{ interview: ScheduledInterview; index: number }> = ({ interview, index }) => {
    const { date, time } = formatDateTime(interview.date, interview.time);
    const FormatIcon = getFormatIcon(interview.format);
    const completedTasks = interview.preparation.checklist.filter(item => item.completed).length;
    const totalTasks = interview.preparation.checklist.length;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.1 }}
        className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 cursor-pointer"
        onClick={() => setSelectedInterview(interview)}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-lg font-semibold text-gray-900">{interview.title}</h3>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(interview.type)}`}>
                {interview.type}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(interview.status)}`}>
                {interview.status}
              </span>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <CalendarIcon className="h-4 w-4" />
                <span>{date}</span>
              </div>
              <div className="flex items-center space-x-1">
                <ClockIcon className="h-4 w-4" />
                <span>{time} ({interview.duration}m)</span>
              </div>
              <div className="flex items-center space-x-1">
                <FormatIcon className="h-4 w-4" />
                <span className="capitalize">{interview.format}</span>
              </div>
            </div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                // Edit interview
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <PencilIcon className="h-4 w-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteInterview?.(interview.id);
              }}
              className="text-gray-400 hover:text-red-600"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {interview.interviewer && (
          <div className="flex items-center space-x-3 mb-4">
            <img
              src={interview.interviewer.avatar || 'https://via.placeholder.com/40'}
              alt={interview.interviewer.name}
              className="w-10 h-10 rounded-full"
            />
            <div>
              <p className="font-medium text-gray-900">{interview.interviewer.name}</p>
              <p className="text-sm text-gray-600">{interview.interviewer.role} at {interview.interviewer.company}</p>
            </div>
          </div>
        )}

        {interview.notes && (
          <p className="text-sm text-gray-600 mb-4">{interview.notes}</p>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {interview.format === 'video' && interview.meetingLink && (
              <a
                href={interview.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Join Meeting
              </a>
            )}
            {interview.format === 'in-person' && interview.location && (
              <span className="text-sm text-gray-600">{interview.location}</span>
            )}
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>Prep: {completedTasks}/{totalTasks}</span>
            <div className="w-16 bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full"
                style={{ width: `${(completedTasks / totalTasks) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  const ScheduleForm: React.FC = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Schedule New Interview</h3>
      
      <form className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Interview Title
            </label>
            <input
              type="text"
              placeholder="e.g., Software Engineer Mock Interview"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Interview Type
            </label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option value="practice">Practice Session</option>
              <option value="mock">Mock Interview</option>
              <option value="real">Real Interview</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date
            </label>
            <input
              type="date"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time
            </label>
            <input
              type="time"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duration (minutes)
            </label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">1 hour</option>
              <option value="90">1.5 hours</option>
              <option value="120">2 hours</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Format
            </label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option value="video">Video Call</option>
              <option value="phone">Phone Call</option>
              <option value="in-person">In Person</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <textarea
            rows={3}
            placeholder="Add any additional notes or preparation instructions..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Reminders
          </label>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 mr-2"
              />
              <span className="text-sm text-gray-700">Email reminder</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 mr-2"
              />
              <span className="text-sm text-gray-700">SMS reminder</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 mr-2"
              />
              <span className="text-sm text-gray-700">Push notification</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => setShowScheduleModal(false)}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 transition-colors"
          >
            Schedule Interview
          </button>
        </div>
      </form>
    </div>
  );

  const InterviewDetail: React.FC<{ interview: ScheduledInterview }> = ({ interview }) => {
    const { date, time } = formatDateTime(interview.date, interview.time);
    const FormatIcon = getFormatIcon(interview.format);

    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">{interview.title}</h3>
            <div className="flex items-center space-x-2 mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(interview.type)}`}>
                {interview.type}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(interview.status)}`}>
                {interview.status}
              </span>
            </div>
          </div>
          <button
            onClick={() => setSelectedInterview(null)}
            className="text-gray-400 hover:text-gray-600"
          >
            <XCircleIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900">{date}</p>
                <p className="text-sm text-gray-600">{time} ({interview.duration} minutes)</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <FormatIcon className="h-5 w-5 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900 capitalize">{interview.format}</p>
                {interview.meetingLink && (
                  <a
                    href={interview.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    Join Meeting
                  </a>
                )}
                {interview.location && (
                  <p className="text-sm text-gray-600">{interview.location}</p>
                )}
              </div>
            </div>

            {interview.interviewer && (
              <div className="flex items-center space-x-3">
                <UserIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="font-medium text-gray-900">{interview.interviewer.name}</p>
                  <p className="text-sm text-gray-600">
                    {interview.interviewer.role} at {interview.interviewer.company}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div>
            {interview.notes && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">Notes</h4>
                <p className="text-sm text-gray-600">{interview.notes}</p>
              </div>
            )}

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Reminders</h4>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  {interview.reminders.email ? (
                    <CheckCircleIcon className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircleIcon className="h-4 w-4 text-gray-400" />
                  )}
                  <span className="text-sm text-gray-600">Email</span>
                </div>
                <div className="flex items-center space-x-2">
                  {interview.reminders.sms ? (
                    <CheckCircleIcon className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircleIcon className="h-4 w-4 text-gray-400" />
                  )}
                  <span className="text-sm text-gray-600">SMS</span>
                </div>
                <div className="flex items-center space-x-2">
                  {interview.reminders.push ? (
                    <CheckCircleIcon className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircleIcon className="h-4 w-4 text-gray-400" />
                  )}
                  <span className="text-sm text-gray-600">Push Notification</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-gray-900 mb-4">Preparation Checklist</h4>
          <div className="space-y-3">
            {interview.preparation.checklist.map((item, index) => (
              <div key={index} className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => {
                    // Update checklist item
                  }}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className={`text-sm ${item.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                  {item.item}
                </span>
              </div>
            ))}
          </div>

          {interview.preparation.materials.length > 0 && (
            <div className="mt-4">
              <h5 className="font-medium text-gray-900 mb-2">Materials to Prepare</h5>
              <div className="flex flex-wrap gap-2">
                {interview.preparation.materials.map((material, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                  >
                    {material}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const tabs = [
    { id: 'upcoming', name: 'Upcoming', count: upcomingInterviews.length },
    { id: 'completed', name: 'Completed', count: completedInterviews.length },
    { id: 'schedule', name: 'Schedule New', count: null }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Interview Scheduler</h2>
          <p className="text-gray-600 mt-1">Manage your interview schedule and preparation</p>
        </div>
        <button
          onClick={() => setActiveTab('schedule')}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Schedule Interview
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span>{tab.name}</span>
              {tab.count !== null && (
                <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                  activeTab === tab.id ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-500'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="min-h-[600px]">
        {selectedInterview ? (
          <InterviewDetail interview={selectedInterview} />
        ) : (
          <>
            {activeTab === 'upcoming' && (
              <div className="space-y-6">
                {upcomingInterviews.map((interview, index) => (
                  <InterviewCard key={interview.id} interview={interview} index={index} />
                ))}
                {upcomingInterviews.length === 0 && (
                  <div className="text-center py-12">
                    <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming interviews</h3>
                    <p className="text-gray-600 mb-4">Schedule your first interview to get started.</p>
                    <button
                      onClick={() => setActiveTab('schedule')}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
                    >
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Schedule Interview
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'completed' && (
              <div className="space-y-6">
                {completedInterviews.map((interview, index) => (
                  <InterviewCard key={interview.id} interview={interview} index={index} />
                ))}
                {completedInterviews.length === 0 && (
                  <div className="text-center py-12">
                    <CheckCircleIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No completed interviews</h3>
                    <p className="text-gray-600">Your completed interviews will appear here.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'schedule' && <ScheduleForm />}
          </>
        )}
      </div>
    </div>
  );
};
