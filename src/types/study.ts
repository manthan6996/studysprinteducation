export type ConfidenceLevel = 1 | 2 | 3 | 4 | 5;

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD (local date)
  subject: string;
  minutes: number;
  confidence: ConfidenceLevel;
  createdAt: number;
}

export interface StudyFormValues {
  date: string;
  subject: string;
  minutes: string;
  confidence: ConfidenceLevel | null;
}

export interface StudyFormErrors {
  date?: string;
  subject?: string;
  minutes?: string;
  confidence?: string;
}

export interface SubjectChartItem {
  subject: string;
  minutes: number;
  hours: number;
  sessions: number;
  minConfidence: ConfidenceLevel;
}

export interface WeakestSubjectInfo {
  subject: string;
  minConfidence: ConfidenceLevel;
  avgConfidence: number;
  lastDate: string;
}

export type SmartAlertTone = 'warning' | 'danger' | 'success' | 'info';

export interface SmartAlert {
  id: string;
  tone: SmartAlertTone;
  title: string;
  message: string;
}

export interface DashboardMetrics {
  last7DaysMinutes: number;
  last7DaysHours: number;
  last7DaysSessionCount: number;
  weeklyGoalHours: number;
  goalProgressPct: number;
  remainingHours: number;
  subjectChartData: SubjectChartItem[];
  weakestSubject: WeakestSubjectInfo | null;
}
