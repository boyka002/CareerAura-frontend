export enum QuestionType {
  TECHNICAL = 'technical',
  BEHAVIORAL = 'behavioral',
  CUSTOM_TOPIC = 'custom_topic',
}

export enum QuestionFormat {
  TEXT = 'text',
  PROGRAMMING = 'programming',
  BOTH = 'both',
}

export enum ExperienceLevel {
  JUNIOR = 'junior',
  MID = 'mid',
  SENIOR = 'senior',
}

export interface QuestionNote {
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BankQuestion {
  id: string;
  question: string;
  answer: string;
  explanation?: string;
  codeSnippet?: string;
  codeLanguage?: string;
  type: QuestionType;
  isLearned: boolean;
  isImportant: boolean;
  note?: QuestionNote;
  tags: string[];
}

export interface UserQuestionBank {
  _id: string;
  userId: string;
  title: string;
  jobRole?: string;
  experienceLevel?: ExperienceLevel;
  questionType: QuestionType;
  customTopic?: string;
  questionFormat?: QuestionFormat;
  questions: BankQuestion[];
  totalQuestions: number;
  learnedCount: number;
  importantCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateQuestionBankDto {
  jobRole?: string;
  experienceLevel?: ExperienceLevel;
  questionType: QuestionType;
  customTopic?: string;
  questionFormat?: QuestionFormat;
  questionCount: number;
}

export interface UpdateQuestionBankDto {
  title?: string;
}

export interface UpdateQuestionDto {
  questionId: string;
  isLearned?: boolean;
  isImportant?: boolean;
  note?: string;
  tags?: string[];
}

export interface AllNotesItem {
  bankId: string;
  bankTitle: string;
  questionId: string;
  question: string;
  note: QuestionNote;
}

