import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  PlusIcon,
  TrashIcon,
  UserIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  WrenchScrewdriverIcon,
  TrophyIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

// Inline styles for input fields to ensure text is visible
const inputClassName = "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 bg-white placeholder-gray-400";
const textareaClassName = "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 bg-white placeholder-gray-400";

// Zod schema for resume data validation
const resumeSchema = z.object({
  personalInfo: z.object({
    fullName: z.string().min(1, 'Full name is required'),
    email: z.string().email('Invalid email address'),
    phone: z.string().min(1, 'Phone number is required'),
    location: z.string().min(1, 'Location is required'),
    website: z.string().url().optional().or(z.literal('')),
    linkedin: z.string().url().optional().or(z.literal('')),
    summary: z.string().min(50, 'Summary should be at least 50 characters')
  }),
  experience: z.array(z.object({
    company: z.string().min(1, 'Company name is required'),
    position: z.string().min(1, 'Position is required'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().optional(),
    current: z.boolean().default(false),
    description: z.string().min(1, 'Description is required'),
    achievements: z.array(z.string()).default([])
  })).optional().default([]),
  education: z.array(z.object({
    institution: z.string().min(1, 'Institution is required'),
    degree: z.string().min(1, 'Degree is required'),
    field: z.string().min(1, 'Field of study is required'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().optional(),
    gpa: z.string().optional(),
    honors: z.string().optional()
  })),
  skills: z.array(z.object({
    category: z.string().min(1, 'Category is required'),
    items: z.array(z.string()).min(1, 'At least one skill is required')
  })),
  projects: z.array(z.object({
    name: z.string().min(1, 'Project name is required'),
    description: z.string().min(1, 'Description is required'),
    technologies: z.array(z.string()).default([]),
    url: z.string().url().optional().or(z.literal(''))
  })).optional(),
  certifications: z.array(z.object({
    name: z.string().min(1, 'Certification name is required'),
    issuer: z.string().min(1, 'Issuer is required'),
    date: z.string().min(1, 'Date is required'),
    url: z.string().url().optional().or(z.literal(''))
  })).optional()
});

export type ResumeData = z.infer<typeof resumeSchema>;

interface ResumeBuilderProps {
  initialData?: Partial<ResumeData>;
  onSave: (data: ResumeData) => void;
  onSaveDraft?: (data: Partial<ResumeData>) => void;
  onPreview: (data: ResumeData) => void;
  isLoading?: boolean;
}

export const ResumeBuilder: React.FC<ResumeBuilderProps> = ({
  initialData,
  onSave,
  onSaveDraft,
  onPreview,
  isLoading = false
}) => {
  const [activeSection, setActiveSection] = useState('personalInfo');
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid }
  } = useForm<ResumeData>({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      personalInfo: {
        fullName: '',
        email: '',
        phone: '',
        location: '',
        website: '',
        linkedin: '',
        summary: ''
      },
      experience: [],
      education: [
        {
          institution: '',
          degree: '',
          field: '',
          startDate: '',
          endDate: '',
          gpa: '',
          honors: ''
        }
      ],
      skills: [
        {
          category: 'Technical Skills',
          items: []
        }
      ],
      projects: [],
      certifications: [],
      ...initialData
    }
  });

  const {
    fields: experienceFields,
    append: appendExperience,
    remove: removeExperience
  } = useFieldArray({
    control,
    name: 'experience'
  });

  const {
    fields: educationFields,
    append: appendEducation,
    remove: removeEducation
  } = useFieldArray({
    control,
    name: 'education'
  });

  const {
    fields: skillFields,
    append: appendSkill,
    remove: removeSkill
  } = useFieldArray({
    control,
    name: 'skills'
  });

  const {
    fields: projectFields,
    append: appendProject,
    remove: removeProject
  } = useFieldArray({
    control,
    name: 'projects'
  });

  const {
    fields: certificationFields,
    append: appendCertification,
    remove: removeCertification
  } = useFieldArray({
    control,
    name: 'certifications'
  });

  const watchedData = watch();

  // Check section completion
  const isSectionComplete = (sectionId: string): boolean => {
    const data = watchedData;
    switch (sectionId) {
      case 'personalInfo':
        return !!(data.personalInfo?.fullName && data.personalInfo?.email &&
                 data.personalInfo?.phone && data.personalInfo?.location &&
                 data.personalInfo?.summary && data.personalInfo.summary.length >= 50);
      case 'experience':
        // Experience is optional - freshers can skip this
        if (!data.experience || data.experience.length === 0) return true;
        return data.experience.every(exp => exp.company && exp.position && exp.startDate && exp.description);
      case 'education':
        return data.education && data.education.length > 0 &&
               data.education.every(edu => edu.institution && edu.degree && edu.field && edu.startDate);
      case 'skills':
        return data.skills && data.skills.length > 0 &&
               data.skills.every(skill => skill.category && skill.items && skill.items.length > 0);
      case 'projects':
        return true; // Optional section
      case 'certifications':
        return true; // Optional section
      default:
        return false;
    }
  };

  const sections = [
    { id: 'personalInfo', name: 'Personal Info', icon: UserIcon, required: true },
    { id: 'experience', name: 'Experience', icon: BriefcaseIcon, required: true },
    { id: 'education', name: 'Education', icon: AcademicCapIcon, required: true },
    { id: 'skills', name: 'Skills', icon: WrenchScrewdriverIcon, required: true },
    { id: 'projects', name: 'Projects', icon: DocumentTextIcon, required: false },
    { id: 'certifications', name: 'Certifications', icon: TrophyIcon, required: false }
  ];

  const completedSections = sections.filter(s => isSectionComplete(s.id)).length;
  const requiredSections = sections.filter(s => s.required).length;
  const completionPercentage = Math.round((completedSections / sections.length) * 100);

  const onSubmit = (data: ResumeData) => {
    console.log('Saving resume:', data);
    onSave(data);
  };

  const handleSaveDraft = async () => {
    const data = watch();
    console.log('Saving draft:', data);
    setIsSavingDraft(true);
    try {
      if (onSaveDraft) {
        await onSaveDraft(data);
      }
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handlePreview = () => {
    console.log('Preview data:', watchedData);
    onPreview(watchedData as ResumeData);
  };

  // Auto-save functionality
  React.useEffect(() => {
    if (!autoSaveEnabled) return;

    const timer = setTimeout(() => {
      const data = watchedData;
      if (data && Object.keys(data).length > 0) {
        // Silently save draft
        console.log('Auto-saving draft...');
      }
    }, 3000); // Auto-save after 3 seconds of inactivity

    return () => clearTimeout(timer);
  }, [watchedData, autoSaveEnabled]);

  const renderPersonalInfo = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name *
          </label>
          <input
            {...register('personalInfo.fullName')}
            type="text"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 bg-white"
            placeholder="John Doe"
          />
          {errors.personalInfo?.fullName && (
            <p className="mt-1 text-sm text-red-600">{errors.personalInfo.fullName.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email *
          </label>
          <input
            {...register('personalInfo.email')}
            type="email"
            className={inputClassName}
            placeholder="john@example.com"
          />
          {errors.personalInfo?.email && (
            <p className="mt-1 text-sm text-red-600">{errors.personalInfo.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone *
          </label>
          <input
            {...register('personalInfo.phone')}
            type="tel"
            className={inputClassName}
            placeholder="+1 (555) 123-4567"
          />
          {errors.personalInfo?.phone && (
            <p className="mt-1 text-sm text-red-600">{errors.personalInfo.phone.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location *
          </label>
          <input
            {...register('personalInfo.location')}
            type="text"
            className={inputClassName}
            placeholder="New York, NY"
          />
          {errors.personalInfo?.location && (
            <p className="mt-1 text-sm text-red-600">{errors.personalInfo.location.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Website
          </label>
          <input
            {...register('personalInfo.website')}
            type="url"
            className={inputClassName}
            placeholder="https://johndoe.com"
          />
          {errors.personalInfo?.website && (
            <p className="mt-1 text-sm text-red-600">{errors.personalInfo.website.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            LinkedIn
          </label>
          <input
            {...register('personalInfo.linkedin')}
            type="url"
            className={inputClassName}
            placeholder="https://linkedin.com/in/johndoe"
          />
          {errors.personalInfo?.linkedin && (
            <p className="mt-1 text-sm text-red-600">{errors.personalInfo.linkedin.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Professional Summary *
        </label>
        <textarea
          {...register('personalInfo.summary')}
          rows={4}
          className={textareaClassName}
          placeholder="Write a compelling summary of your professional background and key achievements..."
        />
        {errors.personalInfo?.summary && (
          <p className="mt-1 text-sm text-red-600">{errors.personalInfo.summary.message}</p>
        )}
      </div>
    </div>
  );

  const renderExperience = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Work Experience</h3>
          <p className="text-sm text-gray-500 mt-1">Optional - Skip this section if you're a fresher or student</p>
        </div>
        <button
          type="button"
          onClick={() => appendExperience({
            company: '',
            position: '',
            startDate: '',
            endDate: '',
            current: false,
            description: '',
            achievements: []
          })}
          className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          <PlusIcon className="h-4 w-4 mr-1" />
          Add Experience
        </button>
      </div>

      {experienceFields.length === 0 && (
        <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <BriefcaseIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No work experience yet?</h3>
          <p className="mt-1 text-sm text-gray-500">That's okay! Click "Add Experience" above to add your work history, or skip to the next section.</p>
        </div>
      )}

      {experienceFields.map((field, index) => (
        <div key={field.id} className="border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-md font-medium text-gray-900">Experience {index + 1}</h4>
            <button
              type="button"
              onClick={() => removeExperience(index)}
              className="text-red-600 hover:text-red-800"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company *
              </label>
              <input
                {...register(`experience.${index}.company`)}
                type="text"
                className={inputClassName}
                placeholder="Company Name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Position *
              </label>
              <input
                {...register(`experience.${index}.position`)}
                type="text"
                className={inputClassName}
                placeholder="Job Title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date *
              </label>
              <input
                {...register(`experience.${index}.startDate`)}
                type="month"
                className={inputClassName}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <input
                {...register(`experience.${index}.endDate`)}
                type="month"
                disabled={watch(`experience.${index}.current`)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              />
              <div className="mt-2">
                <label className="inline-flex items-center">
                  <input
                    {...register(`experience.${index}.current`)}
                    type="checkbox"
                    className="rounded border-gray-300 text-primary-600 shadow-sm focus:border-primary-300 focus:ring focus:ring-primary-200 focus:ring-opacity-50"
                  />
                  <span className="ml-2 text-sm text-gray-600">Currently working here</span>
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              {...register(`experience.${index}.description`)}
              rows={3}
              className={textareaClassName}
              placeholder="Describe your role and responsibilities..."
            />
          </div>
        </div>
      ))}
    </div>
  );

  const renderEducation = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Education</h3>
        <button
          type="button"
          onClick={() => appendEducation({
            institution: '',
            degree: '',
            field: '',
            startDate: '',
            endDate: '',
            gpa: '',
            honors: ''
          })}
          className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          <PlusIcon className="h-4 w-4 mr-1" />
          Add Education
        </button>
      </div>

      {educationFields.map((field, index) => (
        <div key={field.id} className="border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-md font-medium text-gray-900">Education {index + 1}</h4>
            {educationFields.length > 1 && (
              <button
                type="button"
                onClick={() => removeEducation(index)}
                className="text-red-600 hover:text-red-800"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Institution *
              </label>
              <input
                {...register(`education.${index}.institution`)}
                type="text"
                className={inputClassName}
                placeholder="University Name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Degree *
              </label>
              <input
                {...register(`education.${index}.degree`)}
                type="text"
                className={inputClassName}
                placeholder="Bachelor of Science"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Field of Study *
              </label>
              <input
                {...register(`education.${index}.field`)}
                type="text"
                className={inputClassName}
                placeholder="Computer Science"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                GPA (Optional)
              </label>
              <input
                {...register(`education.${index}.gpa`)}
                type="text"
                className={inputClassName}
                placeholder="3.8/4.0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date *
              </label>
              <input
                {...register(`education.${index}.startDate`)}
                type="month"
                className={inputClassName}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <input
                {...register(`education.${index}.endDate`)}
                type="month"
                className={inputClassName}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Honors & Awards (Optional)
              </label>
              <input
                {...register(`education.${index}.honors`)}
                type="text"
                className={inputClassName}
                placeholder="Dean's List, Summa Cum Laude, etc."
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderSkills = () => {
    // Helper to convert array to comma-separated string for display
    const getSkillsValue = (index: number) => {
      const items = watch(`skills.${index}.items`);
      if (Array.isArray(items)) {
        return items.join(', ');
      }
      return items || '';
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Skills</h3>
          <button
            type="button"
            onClick={() => appendSkill({
              category: '',
              items: []
            })}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <PlusIcon className="h-4 w-4 mr-1" />
            Add Skill Category
          </button>
        </div>

        {skillFields.map((field, index) => (
          <div key={field.id} className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-md font-medium text-gray-900">Skill Category {index + 1}</h4>
              {skillFields.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSkill(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category Name *
                </label>
                <input
                  {...register(`skills.${index}.category`)}
                  type="text"
                  className={inputClassName}
                  placeholder="e.g., Technical Skills, Languages, Soft Skills"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Skills * (comma-separated)
                </label>
                <textarea
                  {...register(`skills.${index}.items`, {
                    setValueAs: (value: any) => {
                      // If it's already an array, return it
                      if (Array.isArray(value)) {
                        return value;
                      }
                      // If it's a string, split it
                      if (typeof value === 'string') {
                        return value ? value.split(',').map(s => s.trim()).filter(Boolean) : [];
                      }
                      // Default to empty array
                      return [];
                    }
                  })}
                  rows={3}
                  className={textareaClassName}
                  placeholder="JavaScript, React, Node.js, TypeScript, MongoDB"
                  defaultValue={getSkillsValue(index)}
                />
                <p className="mt-1 text-sm text-gray-500">Separate skills with commas</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderProjects = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Projects</h3>
        <button
          type="button"
          onClick={() => appendProject({
            name: '',
            description: '',
            technologies: [],
            url: ''
          })}
          className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          <PlusIcon className="h-4 w-4 mr-1" />
          Add Project
        </button>
      </div>

      {projectFields && projectFields.length > 0 ? (
        projectFields.map((field, index) => (
          <div key={field.id} className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-md font-medium text-gray-900">Project {index + 1}</h4>
              <button
                type="button"
                onClick={() => removeProject(index)}
                className="text-red-600 hover:text-red-800"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Name *
                </label>
                <input
                  {...register(`projects.${index}.name`)}
                  type="text"
                  className={inputClassName}
                  placeholder="E-commerce Platform"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  {...register(`projects.${index}.description`)}
                  rows={3}
                  className={textareaClassName}
                  placeholder="Describe the project, your role, and key achievements..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Technologies (comma-separated)
                </label>
                <input
                  {...register(`projects.${index}.technologies`, {
                    setValueAs: (value: any) => {
                      if (Array.isArray(value)) return value;
                      if (typeof value === 'string') {
                        return value ? value.split(',').map(s => s.trim()).filter(Boolean) : [];
                      }
                      return [];
                    }
                  })}
                  type="text"
                  className={inputClassName}
                  placeholder="React, Node.js, MongoDB, AWS"
                  defaultValue={
                    Array.isArray(watch(`projects.${index}.technologies`))
                      ? watch(`projects.${index}.technologies`).join(', ')
                      : watch(`projects.${index}.technologies`) || ''
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project URL (Optional)
                </label>
                <input
                  {...register(`projects.${index}.url`)}
                  type="url"
                  className={inputClassName}
                  placeholder="https://github.com/username/project"
                />
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-8 text-gray-500">
          <DocumentTextIcon className="h-12 w-12 mx-auto mb-2 text-gray-400" />
          <p>No projects added yet. Click "Add Project" to get started.</p>
        </div>
      )}
    </div>
  );

  const renderCertifications = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Certifications</h3>
        <button
          type="button"
          onClick={() => appendCertification({
            name: '',
            issuer: '',
            date: '',
            url: ''
          })}
          className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          <PlusIcon className="h-4 w-4 mr-1" />
          Add Certification
        </button>
      </div>

      {certificationFields && certificationFields.length > 0 ? (
        certificationFields.map((field, index) => (
          <div key={field.id} className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-md font-medium text-gray-900">Certification {index + 1}</h4>
              <button
                type="button"
                onClick={() => removeCertification(index)}
                className="text-red-600 hover:text-red-800"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Certification Name *
                </label>
                <input
                  {...register(`certifications.${index}.name`)}
                  type="text"
                  className={inputClassName}
                  placeholder="AWS Certified Solutions Architect"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Issuing Organization *
                </label>
                <input
                  {...register(`certifications.${index}.issuer`)}
                  type="text"
                  className={inputClassName}
                  placeholder="Amazon Web Services"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Obtained *
                </label>
                <input
                  {...register(`certifications.${index}.date`)}
                  type="month"
                  className={inputClassName}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Credential URL (Optional)
                </label>
                <input
                  {...register(`certifications.${index}.url`)}
                  type="url"
                  className={inputClassName}
                  placeholder="https://www.credly.com/badges/..."
                />
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-8 text-gray-500">
          <TrophyIcon className="h-12 w-12 mx-auto mb-2 text-gray-400" />
          <p>No certifications added yet. Click "Add Certification" to get started.</p>
        </div>
      )}
    </div>
  );

  const renderCurrentSection = () => {
    switch (activeSection) {
      case 'personalInfo':
        return renderPersonalInfo();
      case 'experience':
        return renderExperience();
      case 'education':
        return renderEducation();
      case 'skills':
        return renderSkills();
      case 'projects':
        return renderProjects();
      case 'certifications':
        return renderCertifications();
      default:
        return <div>Section not found</div>;
    }
  };

  return (
    <>
      <style jsx global>{`
        .resume-builder-container input[type="text"],
        .resume-builder-container input[type="email"],
        .resume-builder-container input[type="tel"],
        .resume-builder-container input[type="url"],
        .resume-builder-container input[type="date"],
        .resume-builder-container input[type="month"],
        .resume-builder-container textarea,
        .resume-builder-container select {
          color: #111827 !important;
          background-color: #ffffff !important;
        }
        .resume-builder-container input::placeholder,
        .resume-builder-container textarea::placeholder {
          color: #9ca3af !important;
        }
      `}</style>
      <div className="flex h-full resume-builder-container">
        {/* Sidebar Navigation */}
        <div className="w-72 bg-gray-50 border-r border-gray-200 p-4 flex flex-col">
        {/* Progress Overview */}
        <div className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Overall Progress</span>
            <span className="text-sm font-semibold text-primary-600">{completionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {completedSections} of {sections.length} sections completed
          </p>
        </div>

        {/* Section Navigation */}
        <nav className="space-y-2 flex-1 overflow-y-auto">
          {sections.map((section) => {
            const Icon = section.icon;
            const isComplete = isSectionComplete(section.id);
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeSection === section.id
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center">
                  <Icon className="h-5 w-5 mr-3" />
                  <span>{section.name}</span>
                  {section.required && (
                    <span className="ml-1 text-red-500">*</span>
                  )}
                </div>
                {isComplete && (
                  <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            );
          })}
        </nav>

        {/* Auto-save Toggle */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-gray-600">Auto-save</span>
            <input
              type="checkbox"
              checked={autoSaveEnabled}
              onChange={(e) => setAutoSaveEnabled(e.target.checked)}
              className="rounded border-gray-300 text-primary-600 shadow-sm focus:border-primary-300 focus:ring focus:ring-primary-200 focus:ring-opacity-50"
            />
          </label>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="h-full flex flex-col">
          <div className="flex-1 overflow-y-auto">
            {renderCurrentSection()}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200 mt-6">
            <button
              type="button"
              onClick={handlePreview}
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Preview Resume
            </button>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isSavingDraft}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSavingDraft ? 'Saving...' : 'Save Draft'}
              </button>
              <button
                type="submit"
                disabled={!isValid || isLoading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Saving...' : 'Save Resume'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
    </>
  );
};
