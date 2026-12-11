export type DepartmentId =
  | "common"
  | "korean"
  | "english"
  | "history"
  | "philosophy"
  | "chinese"
  | "french"
  | "german"
  | "linguistics";

export type GeminiKeyStatus = "none" | "configured" | "verified";

export interface DepartmentGuide {
  id: DepartmentId;
  shortName: string;
  name: string;
  singleMajorCredits: string;
  doubleMajorCredits: string;
  minorCredits: string;
  coreCourses: string;
  graduationRequirement: string;
  sampleQuestion: string;
}

export interface AcademicDoc {
  id: string;
  departmentId: DepartmentId;
  departmentName: string;
  category: string;
  title: string;
  sourceLabel: string;
  effectiveTerm: string;
  content: string;
  keywords: string[];
}

export interface RetrievedSource {
  id: string;
  title: string;
  departmentName: string;
  category: string;
  sourceLabel: string;
  excerpt: string;
  isCustom?: boolean;
}

export interface CustomSchoolDoc {
  id: string;
  title: string;
  content: string;
  addedAt: string;
}

export interface AcademicKeyPoint {
  label: string;
  value: string;
}

export interface AcademicAnswerData {
  category: string;
  department: string;
  headline: string;
  summary: string;
  keyPoints: AcademicKeyPoint[];
  cautions: string[];
  followUpQuestions: string[];
  sources: RetrievedSource[];
}

export interface QACardEntry {
  id: string;
  question: string;
  department: string;
  createdAt: string;
  answer: AcademicAnswerData;
}

export interface AcademicCalendarItem {
  period: string;
  category: string;
  title: string;
  note: string;
}
