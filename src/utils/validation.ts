// Comprehensive validation utilities and schemas

import { z } from 'zod';

// Common validation patterns
export const validationPatterns = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\+?[\d\s\-\(\)]{10,}$/,
  url: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
  linkedin: /^https?:\/\/(www\.)?linkedin\.com\/in\/[a-zA-Z0-9\-]+\/?$/,
  github: /^https?:\/\/(www\.)?github\.com\/[a-zA-Z0-9\-]+\/?$/,
  strongPassword: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  zipCode: /^\d{5}(-\d{4})?$/,
  phoneNumber: /^(\+1\s?)?(\([0-9]{3}\)|[0-9]{3})[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}$/
};

// Custom validation functions
export const validators = {
  email: (value: string): boolean => validationPatterns.email.test(value),
  
  phone: (value: string): boolean => validationPatterns.phone.test(value),
  
  url: (value: string): boolean => validationPatterns.url.test(value),
  
  strongPassword: (value: string): boolean => validationPatterns.strongPassword.test(value),
  
  passwordStrength: (password: string): PasswordStrength => {
    let score = 0;
    const feedback: string[] = [];
    
    if (password.length >= 8) score += 1;
    else feedback.push('At least 8 characters');
    
    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('At least one lowercase letter');
    
    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('At least one uppercase letter');
    
    if (/\d/.test(password)) score += 1;
    else feedback.push('At least one number');
    
    if (/[@$!%*?&]/.test(password)) score += 1;
    else feedback.push('At least one special character');
    
    const strength = score <= 2 ? 'weak' : score <= 3 ? 'medium' : score <= 4 ? 'strong' : 'very-strong';
    
    return { score, strength, feedback };
  },
  
  fileSize: (file: File, maxSizeMB: number): boolean => {
    return file.size <= maxSizeMB * 1024 * 1024;
  },
  
  fileType: (file: File, allowedTypes: string[]): boolean => {
    return allowedTypes.includes(file.type);
  },
  
  dateRange: (startDate: string, endDate: string): boolean => {
    return new Date(startDate) <= new Date(endDate);
  },
  
  salaryRange: (min: number, max: number): boolean => {
    return min > 0 && max > min && max <= 1000000;
  }
};

// Zod schemas for form validation
export const schemas = {
  // Authentication schemas
  login: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required')
  }),

  register: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters')
      .regex(validationPatterns.strongPassword, 'Password must contain uppercase, lowercase, number, and special character'),
    confirmPassword: z.string()
  }).refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"]
  }),

  // Profile schemas
  personalInfo: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().regex(validationPatterns.phone, 'Invalid phone number').optional(),
    location: z.string().min(2, 'Location is required'),
    website: z.string().url('Invalid URL').optional().or(z.literal('')),
    linkedin: z.string().regex(validationPatterns.linkedin, 'Invalid LinkedIn URL').optional().or(z.literal('')),
    github: z.string().regex(validationPatterns.github, 'Invalid GitHub URL').optional().or(z.literal(''))
  }),

  // Resume schemas
  workExperience: z.object({
    title: z.string().min(2, 'Job title is required'),
    company: z.string().min(2, 'Company name is required'),
    location: z.string().min(2, 'Location is required'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().optional(),
    current: z.boolean().default(false),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    achievements: z.array(z.string()).optional()
  }).refine(data => {
    if (!data.current && !data.endDate) {
      return false;
    }
    if (data.endDate && data.startDate) {
      return validators.dateRange(data.startDate, data.endDate);
    }
    return true;
  }, {
    message: "End date must be after start date",
    path: ["endDate"]
  }),

  education: z.object({
    degree: z.string().min(2, 'Degree is required'),
    school: z.string().min(2, 'School name is required'),
    location: z.string().min(2, 'Location is required'),
    graduationDate: z.string().min(1, 'Graduation date is required'),
    gpa: z.string().optional(),
    honors: z.string().optional()
  }),

  project: z.object({
    name: z.string().min(2, 'Project name is required'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    technologies: z.array(z.string()).min(1, 'At least one technology is required'),
    url: z.string().url('Invalid URL').optional().or(z.literal('')),
    githubUrl: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
    startDate: z.string().optional(),
    endDate: z.string().optional()
  }),

  // Job application schemas
  jobApplication: z.object({
    jobTitle: z.string().min(2, 'Job title is required'),
    company: z.string().min(2, 'Company name is required'),
    location: z.string().min(2, 'Location is required'),
    applicationDate: z.string().min(1, 'Application date is required'),
    status: z.enum(['applied', 'screening', 'interview', 'offer', 'rejected']),
    notes: z.string().optional(),
    salaryExpectation: z.number().min(0).optional(),
    jobUrl: z.string().url('Invalid job URL').optional().or(z.literal(''))
  }),

  // Contact form schema
  contact: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    subject: z.string().min(5, 'Subject must be at least 5 characters'),
    message: z.string().min(10, 'Message must be at least 10 characters')
  }),

  // Settings schemas
  preferences: z.object({
    theme: z.enum(['light', 'dark']),
    notifications: z.object({
      email: z.boolean(),
      push: z.boolean(),
      sms: z.boolean()
    }),
    privacy: z.object({
      profileVisible: z.boolean(),
      portfolioPublic: z.boolean(),
      showSalaryData: z.boolean()
    })
  }),

  // File upload schema
  fileUpload: z.object({
    file: z.instanceof(File)
      .refine(file => file.size <= 10 * 1024 * 1024, 'File size must be less than 10MB')
      .refine(file => ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type), 
        'Only PDF and Word documents are allowed')
  })
};

// Form validation hook
export const useFormValidation = <T extends Record<string, any>>(
  schema: z.ZodSchema<T>,
  initialValues: T
) => {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isValid, setIsValid] = useState(false);

  const validateField = useCallback((name: keyof T, value: any) => {
    try {
      const fieldSchema = schema.shape[name as string];
      if (fieldSchema) {
        fieldSchema.parse(value);
        setErrors(prev => ({ ...prev, [name]: undefined }));
        return true;
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        setErrors(prev => ({ ...prev, [name]: error.errors[0]?.message }));
        return false;
      }
    }
    return false;
  }, [schema]);

  const validateAll = useCallback(() => {
    try {
      schema.parse(values);
      setErrors({});
      setIsValid(true);
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Partial<Record<keyof T, string>> = {};
        error.errors.forEach(err => {
          if (err.path.length > 0) {
            newErrors[err.path[0] as keyof T] = err.message;
          }
        });
        setErrors(newErrors);
        setIsValid(false);
        return false;
      }
    }
    return false;
  }, [schema, values]);

  const setValue = useCallback((name: keyof T, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      validateField(name, value);
    }
  }, [touched, validateField]);

  const setTouched = useCallback((name: keyof T) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, values[name]);
  }, [values, validateField]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsValid(false);
  }, [initialValues]);

  useEffect(() => {
    validateAll();
  }, [values, validateAll]);

  return {
    values,
    errors,
    touched,
    isValid,
    setValue,
    setTouched,
    validateAll,
    reset
  };
};

// Error handling utilities
export const errorHandlers = {
  // API error handler
  handleApiError: (error: any): string => {
    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const message = error.response.data?.message || error.response.data?.error;
      
      switch (status) {
        case 400:
          return message || 'Invalid request. Please check your input.';
        case 401:
          return 'Authentication required. Please log in.';
        case 403:
          return 'Access denied. You don\'t have permission for this action.';
        case 404:
          return 'Resource not found.';
        case 409:
          return message || 'Conflict. This resource already exists.';
        case 422:
          return message || 'Validation failed. Please check your input.';
        case 429:
          return 'Too many requests. Please try again later.';
        case 500:
          return 'Server error. Please try again later.';
        default:
          return message || `Request failed with status ${status}`;
      }
    } else if (error.request) {
      // Network error
      return 'Network error. Please check your connection.';
    } else {
      // Other error
      return error.message || 'An unexpected error occurred.';
    }
  },

  // Form error handler
  handleFormError: (error: any, fieldName?: string): string => {
    if (error instanceof z.ZodError) {
      const fieldError = fieldName 
        ? error.errors.find(e => e.path.includes(fieldName))
        : error.errors[0];
      return fieldError?.message || 'Validation failed';
    }
    return error.message || 'Form submission failed';
  },

  // File upload error handler
  handleFileError: (error: any): string => {
    if (error.code === 'file-too-large') {
      return 'File is too large. Maximum size is 10MB.';
    }
    if (error.code === 'file-invalid-type') {
      return 'Invalid file type. Only PDF and Word documents are allowed.';
    }
    if (error.code === 'too-many-files') {
      return 'Too many files. Please select only one file.';
    }
    return error.message || 'File upload failed';
  }
};

// Validation message helpers
export const validationMessages = {
  required: (field: string) => `${field} is required`,
  minLength: (field: string, min: number) => `${field} must be at least ${min} characters`,
  maxLength: (field: string, max: number) => `${field} must be no more than ${max} characters`,
  email: 'Please enter a valid email address',
  phone: 'Please enter a valid phone number',
  url: 'Please enter a valid URL',
  password: 'Password must contain uppercase, lowercase, number, and special character',
  passwordMatch: 'Passwords do not match',
  dateRange: 'End date must be after start date',
  fileSize: (maxMB: number) => `File size must be less than ${maxMB}MB`,
  fileType: (types: string[]) => `Only ${types.join(', ')} files are allowed`
};

// Type definitions
export interface PasswordStrength {
  score: number;
  strength: 'weak' | 'medium' | 'strong' | 'very-strong';
  feedback: string[];
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface FormField {
  name: string;
  value: any;
  error?: string;
  touched: boolean;
}

export default {
  validationPatterns,
  validators,
  schemas,
  useFormValidation,
  errorHandlers,
  validationMessages
};
