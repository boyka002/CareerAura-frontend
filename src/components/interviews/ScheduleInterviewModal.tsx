import React, { useState } from 'react';
import { XMarkIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { 
  createInterviewSchedule, 
  CreateInterviewScheduleDto, 
  InterviewType 
} from '../../services/interviewSchedule';
import toast from 'react-hot-toast';

interface ScheduleInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const ScheduleInterviewModal: React.FC<ScheduleInterviewModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateInterviewScheduleDto>({
    companyName: '',
    position: '',
    companyWebsite: '',
    jobDescription: '',
    scheduledDate: '',
    duration: 60,
    interviewType: InterviewType.TECHNICAL,
    interviewerName: '',
    interviewerEmail: '',
    interviewerPhone: '',
    meetingLink: '',
    location: '',
    meetingPlatform: '',
    preparationNotes: [],
    researchLinks: [],
    keyTopics: [],
    additionalNotes: '',
    emailReminder: true,
    pushReminder: true,
  });

  const [newNote, setNewNote] = useState('');
  const [newLink, setNewLink] = useState('');
  const [newTopic, setNewTopic] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate date is in the future
      const scheduledDate = new Date(formData.scheduledDate);
      const now = new Date();

      if (scheduledDate <= now) {
        toast.error(`Please select a future date. Current date: ${now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`);
        setLoading(false);
        return;
      }

      // Clean up empty optional fields
      const cleanedData: any = { ...formData };

      // Remove empty string fields
      Object.keys(cleanedData).forEach(key => {
        if (cleanedData[key] === '') {
          delete cleanedData[key];
        }
      });

      console.log('Submitting interview schedule:', cleanedData);

      const result = await createInterviewSchedule(cleanedData);
      console.log('Interview scheduled successfully:', result);

      toast.success('Interview scheduled successfully!');
      onSuccess();
      onClose();
      // Reset form
      setFormData({
        companyName: '',
        position: '',
        companyWebsite: '',
        jobDescription: '',
        scheduledDate: '',
        duration: 60,
        interviewType: InterviewType.TECHNICAL,
        interviewerName: '',
        interviewerEmail: '',
        interviewerPhone: '',
        meetingLink: '',
        location: '',
        meetingPlatform: '',
        preparationNotes: [],
        researchLinks: [],
        keyTopics: [],
        additionalNotes: '',
        emailReminder: true,
        pushReminder: true,
      });
    } catch (error: any) {
      console.error('Error scheduling interview:', error);
      console.error('Error response:', error.response);
      toast.error(error.response?.data?.message || 'Failed to schedule interview');
    } finally {
      setLoading(false);
    }
  };

  const addItem = (type: 'note' | 'link' | 'topic') => {
    if (type === 'note' && newNote.trim()) {
      setFormData({ ...formData, preparationNotes: [...(formData.preparationNotes || []), newNote.trim()] });
      setNewNote('');
    } else if (type === 'link' && newLink.trim()) {
      setFormData({ ...formData, researchLinks: [...(formData.researchLinks || []), newLink.trim()] });
      setNewLink('');
    } else if (type === 'topic' && newTopic.trim()) {
      setFormData({ ...formData, keyTopics: [...(formData.keyTopics || []), newTopic.trim()] });
      setNewTopic('');
    }
  };

  const removeItem = (type: 'note' | 'link' | 'topic', index: number) => {
    if (type === 'note') {
      setFormData({ ...formData, preparationNotes: formData.preparationNotes?.filter((_, i) => i !== index) });
    } else if (type === 'link') {
      setFormData({ ...formData, researchLinks: formData.researchLinks?.filter((_, i) => i !== index) });
    } else if (type === 'topic') {
      setFormData({ ...formData, keyTopics: formData.keyTopics?.filter((_, i) => i !== index) });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Backdrop */}
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

        {/* Modal */}
        <div className="relative w-full max-w-3xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between z-10">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Schedule Interview</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <XMarkIcon className="h-6 w-6 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Company & Position */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  placeholder="e.g., Google"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Position *
                </label>
                <input
                  type="text"
                  required
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  placeholder="e.g., Senior Software Engineer"
                />
              </div>
            </div>

            {/* Date, Time & Duration */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Date & Time * <span className="text-xs text-gray-500">(Must be a future date)</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  min={new Date().toISOString().slice(0, 16)}
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  placeholder={`Today: ${new Date().toLocaleDateString()}`}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Current date: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Duration (min) *
                </label>
                <input
                  type="number"
                  required
                  min="15"
                  max="480"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            {/* Interview Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Interview Type *
              </label>
              <select
                required
                value={formData.interviewType}
                onChange={(e) => setFormData({ ...formData, interviewType: e.target.value as InterviewType })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              >
                <option value={InterviewType.PHONE_SCREEN}>Phone Screen</option>
                <option value={InterviewType.TECHNICAL}>Technical</option>
                <option value={InterviewType.BEHAVIORAL}>Behavioral</option>
                <option value={InterviewType.SYSTEM_DESIGN}>System Design</option>
                <option value={InterviewType.CODING}>Coding</option>
                <option value={InterviewType.HR_ROUND}>HR Round</option>
                <option value={InterviewType.FINAL_ROUND}>Final Round</option>
                <option value={InterviewType.OTHER}>Other</option>
              </select>
            </div>

            {/* Meeting Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Meeting Link
                </label>
                <input
                  type="url"
                  value={formData.meetingLink}
                  onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  placeholder="https://meet.google.com/..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Platform
                </label>
                <input
                  type="text"
                  value={formData.meetingPlatform}
                  onChange={(e) => setFormData({ ...formData, meetingPlatform: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  placeholder="e.g., Zoom, Google Meet"
                />
              </div>
            </div>

            {/* Interviewer Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Interviewer Name
                </label>
                <input
                  type="text"
                  value={formData.interviewerName}
                  onChange={(e) => setFormData({ ...formData, interviewerName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Interviewer Email
                </label>
                <input
                  type="email"
                  value={formData.interviewerEmail}
                  onChange={(e) => setFormData({ ...formData, interviewerEmail: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  placeholder="john@company.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Interviewer Phone
                </label>
                <input
                  type="tel"
                  value={formData.interviewerPhone}
                  onChange={(e) => setFormData({ ...formData, interviewerPhone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  placeholder="+1234567890"
                />
              </div>
            </div>

            {/* Reminders */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Reminders (FREE)
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.emailReminder}
                    onChange={(e) => setFormData({ ...formData, emailReminder: e.target.checked })}
                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Email Reminder</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.pushReminder}
                    onChange={(e) => setFormData({ ...formData, pushReminder: e.target.checked })}
                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Push Notification</span>
                </label>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                You'll receive reminders 24 hours, 1 hour, and 15 minutes before the interview
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-lg hover:from-primary-700 hover:to-secondary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Scheduling...' : 'Schedule Interview'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ScheduleInterviewModal;

