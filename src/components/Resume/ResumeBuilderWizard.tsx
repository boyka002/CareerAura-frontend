import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CheckIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Squares2X2Icon
} from '@heroicons/react/24/outline';
import { ResumeTemplates, resumeTemplates, ResumeTemplate } from './ResumeTemplates';
import { ResumePreview } from './ResumePreview';
import { ResumeData } from './ResumeBuilder';

type TemplateHighlight = {
  title: string;
  description: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

const templateHighlights: TemplateHighlight[] = [
  {
    title: 'ATS ready layouts',
    description:
      'Clean sections, accessible fonts, and bullet spacing that parsing bots can read effortlessly.',
    Icon: ShieldCheckIcon
  },
  {
    title: 'Match the company vibe',
    description: 'Filter between modern, classic, or minimal templates to align with tech firms or traditional employers.',
    Icon: Squares2X2Icon
  },
  {
    title: 'Switch without losing work',
    description: 'Try different templates at any point in the builder - the content you entered always stays intact.',
    Icon: SparklesIcon
  }
];

const templateCategoryDescriptions: Record<ResumeTemplate['category'], string> = {
  modern: 'Great for product, design, and fast-paced tech teams.',
  classic: 'Trusted format for consulting, finance, and leadership roles.',
  minimal: 'Versatile layout that keeps the focus on your achievements.'
};

// Reuse the same schema from ResumeBuilder
const resumeSchema = z.object({
  personalInfo: z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100, 'Full name is too long'),
    email: z.string().email('Invalid email address').min(1, 'Email is required'),
    phone: z.string()
      .min(10, 'Phone number must be at least 10 digits')
      .max(15, 'Phone number is too long')
      .regex(/^[+]?[0-9\s()-]+$/, 'Invalid phone number format'),
    location: z.string().min(2, 'Location must be at least 2 characters').max(100, 'Location is too long'),
    website: z.string().url('Invalid website URL').optional().or(z.literal('')),
    linkedin: z.string().optional(),
    summary: z.string().max(1000, 'Summary is too long (max 1000 characters)').optional()
  }),
  experience: z.array(z.object({
    company: z.string().min(2, 'Company name must be at least 2 characters').max(100, 'Company name is too long'),
    position: z.string().min(2, 'Position must be at least 2 characters').max(100, 'Position is too long'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().optional(),
    current: z.boolean().default(false),
    description: z.string().min(10, 'Description must be at least 10 characters').max(2000, 'Description is too long'),
    achievements: z.array(z.string()).default([])
  })).optional().default([]),
  education: z.array(z.object({
    institution: z.string().min(2, 'Institution name must be at least 2 characters').max(150, 'Institution name is too long'),
    degree: z.string().min(2, 'Degree must be at least 2 characters').max(100, 'Degree is too long'),
    field: z.string().min(2, 'Field of study must be at least 2 characters').max(100, 'Field is too long'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().optional(),
    gpa: z.string().max(20, 'GPA/Score is too long').optional(),
    honors: z.string().max(200, 'Honors is too long').optional()
  })),
  skills: z.array(z.object({
    category: z.string().min(2, 'Category must be at least 2 characters').max(50, 'Category is too long'),
    items: z.array(z.string()).min(1, 'At least one skill is required')
  })),
  projects: z.array(z.object({
    name: z.string().min(2, 'Project name must be at least 2 characters').max(100, 'Project name is too long'),
    description: z.string().min(10, 'Description must be at least 10 characters').max(1000, 'Description is too long'),
    technologies: z.array(z.string()),
    link: z.string().url('Invalid project URL').optional().or(z.literal(''))
  })).optional(),
  certifications: z.array(z.object({
    name: z.string().min(2, 'Certification name must be at least 2 characters').max(150, 'Certification name is too long'),
    issuer: z.string().min(2, 'Issuer must be at least 2 characters').max(100, 'Issuer is too long'),
    date: z.string().min(1, 'Date is required'),
    link: z.string().url('Invalid certification URL').optional().or(z.literal(''))
  })).optional()
});

type WizardStep = 'template' | 'profile' | 'experience' | 'education' | 'additional' | 'done';

interface ResumeBuilderWizardProps {
  initialData?: Partial<ResumeData>;
  onComplete: (data: ResumeData, templateId: string) => void;
  onCompleteWithAI?: (data: ResumeData, templateId: string) => void;
  onBack?: () => void;
  aiResumeStats?: { used: number; limit: number; remaining: number };
}

export const ResumeBuilderWizard: React.FC<ResumeBuilderWizardProps> = ({
  initialData,
  onComplete,
  onCompleteWithAI,
  onBack,
  aiResumeStats
}) => {
  const [currentStep, setCurrentStep] = useState<WizardStep>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('modern-professional');
  const [resumeName, setResumeName] = useState('Resume');
  const selectedTemplateDetails =
    resumeTemplates.find((template) => template.id === selectedTemplate) ?? resumeTemplates[0];

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
    trigger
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
      education: [{
        institution: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        gpa: '',
        honors: ''
      }],
      skills: [{
        category: 'Technical Skills',
        items: []
      }],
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

  const steps: { id: WizardStep; label: string; number: number }[] = [
    { id: 'template', label: 'Template', number: 0 },
    { id: 'profile', label: 'Profile', number: 1 },
    { id: 'experience', label: 'Experience', number: 2 },
    { id: 'education', label: 'Education', number: 3 },
    { id: 'additional', label: 'Additional', number: 4 },
    { id: 'done', label: 'Done', number: 5 }
  ];

  const currentStepIndex = steps.findIndex(s => s.id === currentStep);

  const handleNext = async () => {
    let isValid = true;

    // Validate current step before proceeding
    if (currentStep === 'profile') {
      isValid = await trigger('personalInfo');
    } else if (currentStep === 'experience') {
      isValid = await trigger('experience');
    } else if (currentStep === 'education') {
      isValid = await trigger('education');
    }

    if (!isValid) return;

    const nextStepIndex = currentStepIndex + 1;
    if (nextStepIndex < steps.length) {
      const nextStep = steps[nextStepIndex];
      if (nextStep) {
        setCurrentStep(nextStep.id);
      }
    }
  };

  const handlePrevious = () => {
    const prevStepIndex = currentStepIndex - 1;
    if (prevStepIndex >= 0) {
      const prevStep = steps[prevStepIndex];
      if (prevStep) {
        setCurrentStep(prevStep.id);
      }
    } else if (onBack) {
      onBack();
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
  };

  const handleTemplateConfirm = () => {
    setCurrentStep('profile');
  };

  const onSubmit = (data: ResumeData) => {
    onComplete(data, selectedTemplate);
  };

  const renderStepIndicator = () => (
    <div className="mb-6 sm:mb-8 overflow-x-auto pb-2">
      <div className="flex items-center justify-start sm:justify-center space-x-1 sm:space-x-2 min-w-max px-4 sm:px-0">
        {steps.map((step, index) => {
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;

          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold transition-all ${
                    isCompleted
                      ? 'bg-green-500 text-white'
                      : isCurrent
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {isCompleted ? <CheckIcon className="w-4 h-4 sm:w-5 sm:h-5" /> : step.number + 1}
                </div>
                <span className={`text-[10px] sm:text-xs mt-1 whitespace-nowrap ${isCurrent ? 'text-primary-600 font-semibold' : 'text-gray-500'}`}>
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`w-6 sm:w-12 h-0.5 mb-6 ${isCompleted ? 'bg-green-500' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );

  const renderTemplateStep = () => {
    const categoryName = selectedTemplateDetails
      ? selectedTemplateDetails.category.charAt(0).toUpperCase() + selectedTemplateDetails.category.slice(1)
      : 'Template';
    const categoryDescription = selectedTemplateDetails
      ? templateCategoryDescriptions[selectedTemplateDetails.category]
      : 'Pick any template to see more details here.';

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-0 space-y-6">
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-400">
              Step 1 - Pick a starting layout
            </p>
            <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
              Choose a template that feels like you
            </h2>
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
              Every template is optimized for Applicant Tracking Systems (ATS) and keeps your content readable on any
              screen. Switch between options as often as you like - your data stays put.
            </p>

            <div className="mt-6 space-y-5">
              {templateHighlights.map(({ title, description, Icon }) => (
                <div key={title} className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">{title}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="space-y-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-primary-600 dark:text-primary-400">Currently selected</p>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    {selectedTemplateDetails?.name || 'Select a template'}
                  </h3>
                </div>
                <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                  {categoryName}
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                {selectedTemplateDetails?.description || 'Explore the options below to view their summaries and features.'}
              </p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{categoryDescription}</p>

              {selectedTemplateDetails && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {selectedTemplateDetails.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-2 rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
                      <CheckIcon className="mt-0.5 h-4 w-4 text-primary-600 dark:text-primary-400" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                Tip: You can switch templates later without losing any information you have already entered.
              </div>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900 sm:p-6">
              <ResumeTemplates
                selectedTemplate={selectedTemplate}
                onTemplateSelect={handleTemplateSelect}
                resumeData={watchedData}
              />
            </section>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-gray-400 hover:text-gray-900 dark:border-gray-700 dark:text-gray-200 dark:hover:border-gray-500 sm:w-auto"
            >
              Back to start
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={handleTemplateConfirm}
            className="w-full rounded-md bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700 sm:w-auto"
          >
            Use this template
          </button>
        </div>
      </div>
    );
  };

  const renderProfileStep = () => (
    <div className="space-y-4 sm:space-y-6 px-4 sm:px-0">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Tell us about yourself</h2>
        <p className="text-sm sm:text-base text-gray-600">Let hiring managers know who you are</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
          <input
            {...register('personalInfo.fullName')}
            className="w-full px-3 py-2 text-sm sm:text-base border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            placeholder="Rahul Sharma"
          />
          {errors.personalInfo?.fullName && (
            <p className="text-red-500 text-sm mt-1">{errors.personalInfo.fullName.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input
              {...register('personalInfo.email')}
              type="email"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              placeholder="rahul.sharma@gmail.com"
            />
            {errors.personalInfo?.email && (
              <p className="text-red-500 text-sm mt-1">{errors.personalInfo.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
            <input
              {...register('personalInfo.phone')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              placeholder="+91 98765 43210"
            />
            {errors.personalInfo?.phone && (
              <p className="text-red-500 text-sm mt-1">{errors.personalInfo.phone.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
          <input
            {...register('personalInfo.location')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            placeholder="Mumbai, Maharashtra"
          />
          {errors.personalInfo?.location && (
            <p className="text-red-500 text-sm mt-1">{errors.personalInfo.location.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn</label>
            <input
              {...register('personalInfo.linkedin')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              placeholder="linkedin.com/in/rahulsharma"
            />
            {errors.personalInfo?.linkedin && (
              <p className="text-red-500 text-sm mt-1">{errors.personalInfo.linkedin.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Website / Portfolio</label>
            <input
              {...register('personalInfo.website')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              placeholder="https://rahulsharma.dev"
            />
            {errors.personalInfo?.website && (
              <p className="text-red-500 text-sm mt-1">{errors.personalInfo.website.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Professional Summary</label>
          <textarea
            {...register('personalInfo.summary')}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            placeholder="Brief summary of your professional background and key achievements..."
          />
          {errors.personalInfo?.summary && (
            <p className="text-red-500 text-sm mt-1">{errors.personalInfo.summary.message}</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderExperienceStep = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Tell us where you worked</h2>
        <p className="text-gray-600">Let hiring managers know where you worked and what you accomplished</p>
        <p className="text-sm text-primary-600 mt-1">💡 Fresher or student? You can skip this section and click "Next" to continue.</p>
      </div>

      {experienceFields.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <div className="mx-auto h-12 w-12 text-gray-400 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-gray-900">No work experience yet?</h3>
          <p className="mt-1 text-sm text-gray-500 mb-4">That's perfectly fine! Many students and freshers start here.</p>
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
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
          >
            Add Work Experience
          </button>
          <p className="mt-3 text-xs text-gray-500">Or click "Next" below to skip this section</p>
        </div>
      )}

      {experienceFields.map((field, index) => (
        <div key={field.id} className="border border-gray-200 rounded-lg p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Experience {index + 1}</h3>
            <button
              type="button"
              onClick={() => removeExperience(index)}
              className="text-red-600 hover:text-red-700 text-sm"
            >
              Remove
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company *</label>
              <input
                {...register(`experience.${index}.company`)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                placeholder="Tata Consultancy Services"
              />
              {errors.experience?.[index]?.company && (
                <p className="text-red-500 text-sm mt-1">{errors.experience[index]?.company?.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Position *</label>
              <input
                {...register(`experience.${index}.position`)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                placeholder="Software Engineer"
              />
              {errors.experience?.[index]?.position && (
                <p className="text-red-500 text-sm mt-1">{errors.experience[index]?.position?.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
              <input
                {...register(`experience.${index}.startDate`)}
                type="month"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              />
              {errors.experience?.[index]?.startDate && (
                <p className="text-red-500 text-sm mt-1">{errors.experience[index]?.startDate?.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                {...register(`experience.${index}.endDate`)}
                type="month"
                disabled={watch(`experience.${index}.current`)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100"
              />
              {errors.experience?.[index]?.endDate && (
                <p className="text-red-500 text-sm mt-1">{errors.experience[index]?.endDate?.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="flex items-center space-x-2">
              <input
                {...register(`experience.${index}.current`)}
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700">I currently work here</span>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              {...register(`experience.${index}.description`)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              placeholder="Developed and maintained web applications using React and Node.js. Collaborated with cross-functional teams to deliver high-quality software solutions..."
            />
            {errors.experience?.[index]?.description && (
              <p className="text-red-500 text-sm mt-1">{errors.experience[index]?.description?.message}</p>
            )}
          </div>
        </div>
      ))}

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
        className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-primary-600 hover:border-primary-600 hover:bg-primary-50"
      >
        + Add Work Experience
      </button>
    </div>
  );

  const renderEducationStep = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Tell us about your education</h2>
        <p className="text-gray-600">Include every school, even if you are a current student or did not graduate</p>
      </div>

      {educationFields.map((field, index) => (
        <div key={field.id} className="border border-gray-200 rounded-lg p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Education {index + 1}</h3>
            {educationFields.length > 1 && (
              <button
                type="button"
                onClick={() => removeEducation(index)}
                className="text-red-600 hover:text-red-700 text-sm"
              >
                Remove
              </button>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Institution *</label>
            <input
              {...register(`education.${index}.institution`)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              placeholder="Indian Institute of Technology, Delhi"
            />
            {errors.education?.[index]?.institution && (
              <p className="text-red-500 text-sm mt-1">{errors.education[index]?.institution?.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Degree Type *</label>
              <input
                {...register(`education.${index}.degree`)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                placeholder="B.Tech, M.Tech, BCA, MCA, etc."
              />
              {errors.education?.[index]?.degree && (
                <p className="text-red-500 text-sm mt-1">{errors.education[index]?.degree?.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Area of Study *</label>
              <input
                {...register(`education.${index}.field`)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                placeholder="Computer Science & Engineering"
              />
              {errors.education?.[index]?.field && (
                <p className="text-red-500 text-sm mt-1">{errors.education[index]?.field?.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
              <input
                {...register(`education.${index}.startDate`)}
                type="month"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              />
              {errors.education?.[index]?.startDate && (
                <p className="text-red-500 text-sm mt-1">{errors.education[index]?.startDate?.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date (or Expected)</label>
              <input
                {...register(`education.${index}.endDate`)}
                type="month"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              />
              {errors.education?.[index]?.endDate && (
                <p className="text-red-500 text-sm mt-1">{errors.education[index]?.endDate?.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CGPA / Percentage</label>
              <input
                {...register(`education.${index}.gpa`)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                placeholder="8.5 CGPA or 85%"
              />
              {errors.education?.[index]?.gpa && (
                <p className="text-red-500 text-sm mt-1">{errors.education[index]?.gpa?.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Honors / Achievements</label>
              <input
                {...register(`education.${index}.honors`)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                placeholder="First Class with Distinction, Gold Medalist"
              />
              {errors.education?.[index]?.honors && (
                <p className="text-red-500 text-sm mt-1">{errors.education[index]?.honors?.message}</p>
              )}
            </div>
          </div>
        </div>
      ))}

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
        className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-primary-600 hover:border-primary-600 hover:bg-primary-50"
      >
        + Add Education
      </button>
    </div>
  );

  const renderAdditionalStep = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Tell us anything else you want to add</h2>
        <p className="text-gray-600">This information is optional, but it can help personalize your resume</p>
      </div>

      {/* Core Skills */}
      <div className="border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-4">Core Skills</h3>
        <p className="text-sm text-gray-600 mb-4">Core professional skills</p>
        {skillFields.map((field, index) => (
          <div key={field.id} className="space-y-3 mb-4">
            <div className="flex justify-between items-center">
              <input
                {...register(`skills.${index}.category`)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                placeholder="Technical Skills, Soft Skills, Languages"
              />
              {skillFields.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSkill(index)}
                  className="ml-2 text-red-600 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              )}
            </div>
            {errors.skills?.[index]?.category && (
              <p className="text-red-500 text-sm mt-1">{errors.skills[index]?.category?.message}</p>
            )}
            <input
              {...register(`skills.${index}.items.0`)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              placeholder="Java, Python, React, Node.js, MongoDB, AWS"
            />
            {errors.skills?.[index]?.items && (
              <p className="text-red-500 text-sm mt-1">{errors.skills[index]?.items?.message}</p>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => appendSkill({ category: '', items: [] })}
          className="text-primary-600 hover:text-primary-700 text-sm"
        >
          + Add Skill Category
        </button>
      </div>

      {/* Certifications */}
      <div className="border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-4">Certifications</h3>
        <p className="text-sm text-gray-600 mb-4">Certifications earned</p>
        {certificationFields.length === 0 ? (
          <button
            type="button"
            onClick={() => appendCertification({ name: '', issuer: '', date: '', url: '' })}
            className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-primary-600 hover:border-primary-600 hover:bg-primary-50"
          >
            + Add Certification
          </button>
        ) : (
          <>
            {certificationFields.map((field, index) => (
              <div key={field.id} className="space-y-3 mb-4 pb-4 border-b border-gray-200 last:border-0">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Certification {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeCertification(index)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>
                <input
                  {...register(`certifications.${index}.name`)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  placeholder="AWS Certified Solutions Architect"
                />
                {errors.certifications?.[index]?.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.certifications[index]?.name?.message}</p>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input
                      {...register(`certifications.${index}.issuer`)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Amazon Web Services"
                    />
                    {errors.certifications?.[index]?.issuer && (
                      <p className="text-red-500 text-sm mt-1">{errors.certifications[index]?.issuer?.message}</p>
                    )}
                  </div>
                  <div>
                    <input
                      {...register(`certifications.${index}.date`)}
                      type="month"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                    />
                    {errors.certifications?.[index]?.date && (
                      <p className="text-red-500 text-sm mt-1">{errors.certifications[index]?.date?.message}</p>
                    )}
                  </div>
                </div>
                <input
                  {...register(`certifications.${index}.link`)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  placeholder="https://www.credly.com/badges/..."
                />
                {errors.certifications?.[index]?.link && (
                  <p className="text-red-500 text-sm mt-1">{errors.certifications[index]?.link?.message}</p>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => appendCertification({ name: '', issuer: '', date: '', url: '' })}
              className="text-primary-600 hover:text-primary-700 text-sm"
            >
              + Add Another Certification
            </button>
          </>
        )}
      </div>

      {/* Projects */}
      <div className="border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-4">Projects</h3>
        <p className="text-sm text-gray-600 mb-4">Notable projects you've worked on</p>
        {projectFields.length === 0 ? (
          <button
            type="button"
            onClick={() => appendProject({ name: '', description: '', technologies: [], url: '' })}
            className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-primary-600 hover:border-primary-600 hover:bg-primary-50"
          >
            + Add Project
          </button>
        ) : (
          <>
            {projectFields.map((field, index) => (
              <div key={field.id} className="space-y-3 mb-4 pb-4 border-b border-gray-200 last:border-0">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Project {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeProject(index)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>
                <input
                  {...register(`projects.${index}.name`)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  placeholder="E-Commerce Website"
                />
                {errors.projects?.[index]?.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.projects[index]?.name?.message}</p>
                )}
                <textarea
                  {...register(`projects.${index}.description`)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Developed a full-stack e-commerce platform with payment gateway integration and real-time inventory management"
                />
                {errors.projects?.[index]?.description && (
                  <p className="text-red-500 text-sm mt-1">{errors.projects[index]?.description?.message}</p>
                )}
                <input
                  {...register(`projects.${index}.link`)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  placeholder="https://github.com/username/project"
                />
                {errors.projects?.[index]?.link && (
                  <p className="text-red-500 text-sm mt-1">{errors.projects[index]?.link?.message}</p>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => appendProject({ name: '', description: '', technologies: [], url: '' })}
              className="text-primary-600 hover:text-primary-700 text-sm"
            >
              + Add Another Project
            </button>
          </>
        )}
      </div>
    </div>
  );

  const renderDoneStep = () => (
    <div className="space-y-6 text-center py-8">
      <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
        <CheckIcon className="w-12 h-12 text-green-600" />
      </div>

      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          You've finished creating your resume 🎉
        </h2>
        <p className="text-gray-600">
          Use this resume as the base to optimize for future job applications
        </p>
      </div>

      <div className="max-w-md mx-auto">
        <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
          Give your resume a name
        </label>
        <div className="flex items-center space-x-2">
          <span className="text-2xl">⭐</span>
          <input
            value={resumeName}
            onChange={(e) => setResumeName(e.target.value)}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 text-lg"
            placeholder="My Resume"
          />
        </div>
      </div>

      {/* AI Resume Stats */}
      {aiResumeStats && (
        <div className="max-w-md mx-auto mb-4">
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">✨</span>
                <div>
                  <p className="text-sm font-semibold text-purple-900">AI Resume Enhancement</p>
                  <p className="text-xs text-purple-700">
                    {aiResumeStats.remaining} of {aiResumeStats.limit} remaining
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-purple-600">
                  {aiResumeStats.remaining}/{aiResumeStats.limit}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-4">
        <button
          type="button"
          onClick={handlePrevious}
          className="w-full sm:w-auto px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
        >
          Back
        </button>

        <button
          type="button"
          onClick={handleSubmit(onSubmit)}
          className="w-full sm:w-auto px-8 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 flex items-center justify-center space-x-2"
        >
          <span>Download Resume</span>
          <ArrowRightIcon className="w-5 h-5" />
        </button>

        {onCompleteWithAI && aiResumeStats && aiResumeStats.remaining > 0 && (
          <button
            type="button"
            onClick={handleSubmit((data) => onCompleteWithAI(data, selectedTemplate))}
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-md hover:from-purple-700 hover:to-pink-700 flex items-center justify-center space-x-2 shadow-lg"
          >
            <span className="text-lg">✨</span>
            <span>Generate with AI & Download</span>
          </button>
        )}

        {onCompleteWithAI && aiResumeStats && aiResumeStats.remaining === 0 && (
          <div className="w-full sm:w-auto">
            <button
              type="button"
              disabled
              className="w-full px-8 py-3 bg-gray-300 text-gray-500 rounded-md cursor-not-allowed flex items-center justify-center space-x-2"
            >
              <span>✨</span>
              <span>AI Limit Reached</span>
            </button>
            <p className="text-xs text-center text-gray-600 mt-2">
              <a href="/billing" className="text-primary-600 hover:underline font-semibold">
                Upgrade your plan
              </a> to unlock more AI resumes
            </p>
          </div>
        )}
      </div>

      <div className="pt-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommended Jobs</h3>
        <p className="text-sm text-gray-600">Based on your resume, here are some jobs you might be interested in...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      {currentStep !== 'template' && renderStepIndicator()}

      {currentStep === 'template' && renderTemplateStep()}
      {currentStep !== 'template' && currentStep !== 'done' && (
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
            {/* Form Section */}
            <div className="bg-white rounded-lg shadow p-4 sm:p-6">
              {currentStep === 'profile' && renderProfileStep()}
              {currentStep === 'experience' && renderExperienceStep()}
              {currentStep === 'education' && renderEducationStep()}
              {currentStep === 'additional' && renderAdditionalStep()}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="flex items-center space-x-1 sm:space-x-2 px-3 sm:px-6 py-2 text-sm sm:text-base text-gray-700 hover:text-gray-900"
                >
                  <ArrowLeftIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="flex items-center space-x-1 sm:space-x-2 px-3 sm:px-6 py-2 text-sm sm:text-base bg-primary-600 text-white rounded-md hover:bg-primary-700"
                >
                  <span>Continue</span>
                  <ArrowRightIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>

            {/* Preview Section - Hidden on mobile, visible on large screens */}
            <div className="hidden lg:block bg-white rounded-lg shadow p-6 sticky top-4 h-fit">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Preview</h3>
                <span className="text-sm text-green-600 flex items-center">
                  <CheckIcon className="w-4 h-4 mr-1" />
                  Saved
                </span>
              </div>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <ResumePreview
                  resumeData={watchedData as ResumeData}
                  templateId={selectedTemplate}
                  scale={0.5}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Done Step - Full Width */}
      {currentStep === 'done' && (
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow p-4 sm:p-8">
            {renderDoneStep()}
          </div>
        </div>
      )}
    </div>
  );
};
