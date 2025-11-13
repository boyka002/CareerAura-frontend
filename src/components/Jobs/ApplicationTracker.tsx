import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BriefcaseIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  CalendarIcon,
  DocumentTextIcon,
  ChatBubbleLeftRightIcon,
  PhoneIcon,
  VideoCameraIcon,
  BuildingOfficeIcon,
  UserIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  BellIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

export type ApplicationStatus = 
  | 'applied' 
  | 'under-review' 
  | 'phone-screen' 
  | 'technical-interview' 
  | 'final-interview' 
  | 'offer' 
  | 'rejected' 
  | 'withdrawn';

export interface ApplicationActivity {
  id: string;
  type: 'application' | 'email' | 'call' | 'interview' | 'follow-up' | 'status-change';
  title: string;
  description: string;
  date: string;
  time?: string;
  completed: boolean;
  important: boolean;
}

export interface JobApplication {
  id: string;
  jobTitle: string;
  company: {
    name: string;
    logo?: string;
    website?: string;
    size: string;
    industry: string;
  };
  location: string;
  salary?: {
    min: number;
    max: number;
    currency: string;
  };
  status: ApplicationStatus;
  appliedDate: string;
  lastUpdated: string;
  source: string;
  jobUrl?: string;
  resumeVersion?: string;
  coverLetter?: string;
  contacts: {
    name: string;
    role: string;
    email?: string;
    phone?: string;
    linkedIn?: string;
  }[];
  timeline: ApplicationActivity[];
  notes: string;
  followUpDate?: string;
  interviewDates: {
    type: string;
    date: string;
    time: string;
    location: string;
    interviewer?: string;
    completed: boolean;
  }[];
  documents: {
    name: string;
    type: 'resume' | 'cover-letter' | 'portfolio' | 'other';
    url: string;
    uploadDate: string;
  }[];
  priority: 'low' | 'medium' | 'high';
  tags: string[];
}

const mockApplications: JobApplication[] = [
  {
    id: '1',
    jobTitle: 'Senior Software Engineer',
    company: {
      name: 'TechCorp',
      logo: 'https://via.placeholder.com/60x60?text=TC',
      website: 'https://techcorp.com',
      size: '1000-5000',
      industry: 'Technology'
    },
    location: 'San Francisco, CA',
    salary: {
      min: 150000,
      max: 200000,
      currency: 'USD'
    },
    status: 'technical-interview',
    appliedDate: '2023-08-15',
    lastUpdated: '2023-08-20',
    source: 'LinkedIn',
    jobUrl: 'https://linkedin.com/jobs/123',
    resumeVersion: 'Software Engineer Resume v2.1',
    coverLetter: 'TechCorp Cover Letter',
    contacts: [
      {
        name: 'Sarah Johnson',
        role: 'Engineering Manager',
        email: 'sarah.johnson@techcorp.com',
        linkedIn: 'https://linkedin.com/in/sarahjohnson'
      },
      {
        name: 'Mike Chen',
        role: 'Senior Engineer',
        email: 'mike.chen@techcorp.com'
      }
    ],
    timeline: [
      {
        id: '1',
        type: 'application',
        title: 'Application Submitted',
        description: 'Applied through LinkedIn with resume and cover letter',
        date: '2023-08-15',
        time: '10:30 AM',
        completed: true,
        important: false
      },
      {
        id: '2',
        type: 'email',
        title: 'Application Acknowledged',
        description: 'Received confirmation email from HR',
        date: '2023-08-16',
        time: '2:15 PM',
        completed: true,
        important: false
      },
      {
        id: '3',
        type: 'call',
        title: 'Phone Screen Scheduled',
        description: 'HR called to schedule initial phone screen',
        date: '2023-08-17',
        time: '11:00 AM',
        completed: true,
        important: true
      },
      {
        id: '4',
        type: 'interview',
        title: 'Phone Screen Completed',
        description: '30-minute phone screen with Sarah Johnson',
        date: '2023-08-18',
        time: '3:00 PM',
        completed: true,
        important: true
      },
      {
        id: '5',
        type: 'status-change',
        title: 'Technical Interview Scheduled',
        description: 'Moved to technical interview round',
        date: '2023-08-19',
        time: '9:00 AM',
        completed: true,
        important: true
      },
      {
        id: '6',
        type: 'interview',
        title: 'Technical Interview',
        description: 'System design and coding interview with Mike Chen',
        date: '2023-08-22',
        time: '2:00 PM',
        completed: false,
        important: true
      }
    ],
    notes: 'Great company culture. Focus on system design and scalability. Prepare examples of microservices architecture.',
    followUpDate: '2023-08-25',
    interviewDates: [
      {
        type: 'Phone Screen',
        date: '2023-08-18',
        time: '3:00 PM',
        location: 'Phone Call',
        interviewer: 'Sarah Johnson',
        completed: true
      },
      {
        type: 'Technical Interview',
        date: '2023-08-22',
        time: '2:00 PM',
        location: 'Video Call - Zoom',
        interviewer: 'Mike Chen',
        completed: false
      }
    ],
    documents: [
      {
        name: 'Software Engineer Resume v2.1.pdf',
        type: 'resume',
        url: '/documents/resume-v2.1.pdf',
        uploadDate: '2023-08-15'
      },
      {
        name: 'TechCorp Cover Letter.pdf',
        type: 'cover-letter',
        url: '/documents/techcorp-cover.pdf',
        uploadDate: '2023-08-15'
      }
    ],
    priority: 'high',
    tags: ['Remote', 'Senior Level', 'React', 'Node.js']
  },
  {
    id: '2',
    jobTitle: 'Product Manager',
    company: {
      name: 'InnovateLab',
      logo: 'https://via.placeholder.com/60x60?text=IL',
      website: 'https://innovatelab.com',
      size: '100-500',
      industry: 'SaaS'
    },
    location: 'Austin, TX',
    salary: {
      min: 120000,
      max: 160000,
      currency: 'USD'
    },
    status: 'under-review',
    appliedDate: '2023-08-12',
    lastUpdated: '2023-08-16',
    source: 'Company Website',
    resumeVersion: 'Product Manager Resume v1.3',
    contacts: [
      {
        name: 'Jennifer Liu',
        role: 'Head of Product',
        email: 'jennifer.liu@innovatelab.com'
      }
    ],
    timeline: [
      {
        id: '1',
        type: 'application',
        title: 'Application Submitted',
        description: 'Applied through company website',
        date: '2023-08-12',
        time: '4:45 PM',
        completed: true,
        important: false
      },
      {
        id: '2',
        type: 'email',
        title: 'Application Under Review',
        description: 'Received email that application is being reviewed',
        date: '2023-08-14',
        time: '10:00 AM',
        completed: true,
        important: false
      },
      {
        id: '3',
        type: 'follow-up',
        title: 'Follow-up Email',
        description: 'Send follow-up email to express continued interest',
        date: '2023-08-25',
        completed: false,
        important: false
      }
    ],
    notes: 'Startup environment with good growth potential. Research their recent product launches.',
    followUpDate: '2023-08-25',
    interviewDates: [],
    documents: [
      {
        name: 'Product Manager Resume v1.3.pdf',
        type: 'resume',
        url: '/documents/pm-resume-v1.3.pdf',
        uploadDate: '2023-08-12'
      }
    ],
    priority: 'medium',
    tags: ['SaaS', 'Startup', 'Product Strategy']
  },
  {
    id: '3',
    jobTitle: 'Frontend Developer',
    company: {
      name: 'DesignStudio',
      logo: 'https://via.placeholder.com/60x60?text=DS',
      size: '50-100',
      industry: 'Design'
    },
    location: 'Remote',
    status: 'offer',
    appliedDate: '2023-08-10',
    lastUpdated: '2023-08-21',
    source: 'AngelList',
    contacts: [
      {
        name: 'Alex Rodriguez',
        role: 'CTO',
        email: 'alex@designstudio.com'
      }
    ],
    timeline: [
      {
        id: '1',
        type: 'application',
        title: 'Application Submitted',
        description: 'Applied through AngelList',
        date: '2023-08-10',
        completed: true,
        important: false
      },
      {
        id: '2',
        type: 'interview',
        title: 'Portfolio Review',
        description: 'Technical interview focused on portfolio projects',
        date: '2023-08-15',
        completed: true,
        important: true
      },
      {
        id: '3',
        type: 'interview',
        title: 'Culture Fit Interview',
        description: 'Final interview with team leads',
        date: '2023-08-18',
        completed: true,
        important: true
      },
      {
        id: '4',
        type: 'status-change',
        title: 'Offer Received',
        description: 'Received job offer with salary and benefits details',
        date: '2023-08-21',
        completed: true,
        important: true
      }
    ],
    notes: 'Great team and interesting projects. Offer expires on August 28th. Need to negotiate salary.',
    interviewDates: [
      {
        type: 'Portfolio Review',
        date: '2023-08-15',
        time: '1:00 PM',
        location: 'Video Call',
        interviewer: 'Alex Rodriguez',
        completed: true
      },
      {
        type: 'Culture Fit',
        date: '2023-08-18',
        time: '10:00 AM',
        location: 'Video Call',
        interviewer: 'Team Leads',
        completed: true
      }
    ],
    documents: [
      {
        name: 'Frontend Developer Resume.pdf',
        type: 'resume',
        url: '/documents/frontend-resume.pdf',
        uploadDate: '2023-08-10'
      },
      {
        name: 'Portfolio Presentation.pdf',
        type: 'portfolio',
        url: '/documents/portfolio.pdf',
        uploadDate: '2023-08-15'
      }
    ],
    priority: 'high',
    tags: ['Remote', 'Frontend', 'React', 'Design']
  }
];

interface ApplicationTrackerProps {
  applications?: JobApplication[];
  onUpdateApplication?: (id: string, updates: Partial<JobApplication>) => void;
  onDeleteApplication?: (id: string) => void;
  onAddActivity?: (applicationId: string, activity: Omit<ApplicationActivity, 'id'>) => void;
}

export const ApplicationTracker: React.FC<ApplicationTrackerProps> = ({
  applications = mockApplications,
  onUpdateApplication,
  onDeleteApplication,
  onAddActivity
}) => {
  const [selectedApplication, setSelectedApplication] = useState<JobApplication | null>(null);
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'status' | 'priority'>('date');
  const [showAddForm, setShowAddForm] = useState(false);

  const getStatusColor = (status: ApplicationStatus) => {
    const colors = {
      'applied': 'bg-blue-100 text-blue-800',
      'under-review': 'bg-yellow-100 text-yellow-800',
      'phone-screen': 'bg-purple-100 text-purple-800',
      'technical-interview': 'bg-indigo-100 text-indigo-800',
      'final-interview': 'bg-orange-100 text-orange-800',
      'offer': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800',
      'withdrawn': 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: ApplicationStatus) => {
    switch (status) {
      case 'applied':
        return <DocumentTextIcon className="h-4 w-4" />;
      case 'under-review':
        return <ClockIcon className="h-4 w-4" />;
      case 'phone-screen':
        return <PhoneIcon className="h-4 w-4" />;
      case 'technical-interview':
      case 'final-interview':
        return <VideoCameraIcon className="h-4 w-4" />;
      case 'offer':
        return <CheckCircleIcon className="h-4 w-4" />;
      case 'rejected':
        return <XCircleIcon className="h-4 w-4" />;
      case 'withdrawn':
        return <ExclamationTriangleIcon className="h-4 w-4" />;
      default:
        return <BriefcaseIcon className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-300';
    }
  };

  const filteredApplications = applications
    .filter(app => filterStatus === 'all' || app.status === filterStatus)
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
        case 'status':
          return a.status.localeCompare(b.status);
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        default:
          return 0;
      }
    });

  const getActivityIcon = (type: ApplicationActivity['type']) => {
    switch (type) {
      case 'application':
        return <DocumentTextIcon className="h-4 w-4" />;
      case 'email':
        return <ChatBubbleLeftRightIcon className="h-4 w-4" />;
      case 'call':
        return <PhoneIcon className="h-4 w-4" />;
      case 'interview':
        return <VideoCameraIcon className="h-4 w-4" />;
      case 'follow-up':
        return <BellIcon className="h-4 w-4" />;
      case 'status-change':
        return <ArrowPathIcon className="h-4 w-4" />;
      default:
        return <ClockIcon className="h-4 w-4" />;
    }
  };

  const ApplicationCard: React.FC<{ application: JobApplication; index: number }> = ({ application, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className={`bg-white rounded-lg border-l-4 ${getPriorityColor(application.priority)} border-r border-t border-b border-gray-200 p-6 hover:shadow-lg transition-all duration-300 cursor-pointer`}
      onClick={() => setSelectedApplication(application)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start space-x-4">
          <img
            src={application.company.logo}
            alt={application.company.name}
            className="w-12 h-12 rounded-lg object-cover"
          />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{application.jobTitle}</h3>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="font-medium">{application.company.name}</span>
              <span>•</span>
              <span>{application.location}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
            {getStatusIcon(application.status)}
            <span className="ml-1 capitalize">{application.status.replace('-', ' ')}</span>
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
        <div className="flex items-center space-x-1">
          <CalendarIcon className="h-4 w-4" />
          <span>Applied {new Date(application.appliedDate).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center space-x-1">
          <ClockIcon className="h-4 w-4" />
          <span>Updated {new Date(application.lastUpdated).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center space-x-1">
          <BuildingOfficeIcon className="h-4 w-4" />
          <span>{application.source}</span>
        </div>
      </div>

      {application.salary && (
        <div className="flex items-center space-x-1 text-sm text-gray-600 mb-4">
          <span className="font-medium">
            ${application.salary.min.toLocaleString()} - ${application.salary.max.toLocaleString()} {application.salary.currency}
          </span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        {application.tags.map((tag, index) => (
          <span
            key={index}
            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <span>{application.timeline.length} activities</span>
          <span>{application.contacts.length} contacts</span>
          {application.followUpDate && (
            <span className="text-orange-600">
              Follow-up: {new Date(application.followUpDate).toLocaleDateString()}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <span className={`w-2 h-2 rounded-full ${
            application.priority === 'high' ? 'bg-red-500' :
            application.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
          }`} />
          <span className="text-xs text-gray-500 capitalize">{application.priority} priority</span>
        </div>
      </div>
    </motion.div>
  );

  const ApplicationDetail: React.FC<{ application: JobApplication }> = ({ application }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{application.jobTitle}</h2>
          <div className="flex items-center space-x-4 text-gray-600">
            <span className="font-medium">{application.company.name}</span>
            <span>•</span>
            <span>{application.location}</span>
            <span>•</span>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
              {getStatusIcon(application.status)}
              <span className="ml-1 capitalize">{application.status.replace('-', ' ')}</span>
            </span>
          </div>
        </div>
        <button
          onClick={() => setSelectedApplication(null)}
          className="text-gray-400 hover:text-gray-600"
        >
          <XCircleIcon className="h-6 w-6" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Timeline */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Timeline</h3>
            <div className="space-y-4">
              {application.timeline.map((activity, index) => (
                <div key={activity.id} className="flex items-start space-x-4">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    activity.completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span>{new Date(activity.date).toLocaleDateString()}</span>
                        {activity.time && <span>{activity.time}</span>}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                    {activity.important && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 mt-2">
                        Important
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          {application.notes && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700">{application.notes}</p>
              </div>
            </div>
          )}

          {/* Interviews */}
          {application.interviewDates.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Interviews</h3>
              <div className="space-y-3">
                {application.interviewDates.map((interview, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{interview.type}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        interview.completed ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {interview.completed ? 'Completed' : 'Scheduled'}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Date: {new Date(interview.date).toLocaleDateString()} at {interview.time}</p>
                      <p>Location: {interview.location}</p>
                      {interview.interviewer && <p>Interviewer: {interview.interviewer}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Quick Info</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Applied:</span>
                <span className="font-medium">{new Date(application.appliedDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Source:</span>
                <span className="font-medium">{application.source}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Priority:</span>
                <span className={`font-medium capitalize ${
                  application.priority === 'high' ? 'text-red-600' :
                  application.priority === 'medium' ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {application.priority}
                </span>
              </div>
              {application.followUpDate && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Follow-up:</span>
                  <span className="font-medium text-orange-600">
                    {new Date(application.followUpDate).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Contacts */}
          {application.contacts.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Contacts</h3>
              <div className="space-y-3">
                {application.contacts.map((contact, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <UserIcon className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-gray-900">{contact.name}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{contact.role}</p>
                    {contact.email && (
                      <a href={`mailto:${contact.email}`} className="text-xs text-primary-600 hover:text-primary-700">
                        {contact.email}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          {application.documents.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Documents</h3>
              <div className="space-y-2">
                {application.documents.map((doc, index) => (
                  <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                    <DocumentTextIcon className="h-4 w-4 text-gray-400" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                      <p className="text-xs text-gray-500 capitalize">{doc.type.replace('-', ' ')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {selectedApplication ? (
        <ApplicationDetail application={selectedApplication} />
      ) : (
        <>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Application Tracker</h2>
              <p className="text-gray-600 mt-1">Track and manage your job applications</p>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Add Application
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as ApplicationStatus | 'all')}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="applied">Applied</option>
                <option value="under-review">Under Review</option>
                <option value="phone-screen">Phone Screen</option>
                <option value="technical-interview">Technical Interview</option>
                <option value="final-interview">Final Interview</option>
                <option value="offer">Offer</option>
                <option value="rejected">Rejected</option>
                <option value="withdrawn">Withdrawn</option>
              </select>
            </div>
            <div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'status' | 'priority')}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="date">Sort by Date</option>
                <option value="status">Sort by Status</option>
                <option value="priority">Sort by Priority</option>
              </select>
            </div>
          </div>

          {/* Applications List */}
          <div className="space-y-4">
            <AnimatePresence>
              {filteredApplications.map((application, index) => (
                <ApplicationCard key={application.id} application={application} index={index} />
              ))}
            </AnimatePresence>

            {filteredApplications.length === 0 && (
              <div className="text-center py-12">
                <BriefcaseIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No applications found</h3>
                <p className="text-gray-600 mb-4">
                  {filterStatus === 'all' 
                    ? "You haven't added any job applications yet."
                    : `No applications with status "${filterStatus}".`
                  }
                </p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Add Your First Application
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
