import { SscStudentProgress, StudentDailyGoal, UpcomingExamItem } from '../types/ssc.ts';
import {
  createEmptyStudentProgress,
  sanitizeStudentProgressRecord,
} from './studentProgressSanitizer.ts';
import { daysAgoDateString } from './studyLogic.ts';
import { loadSessions } from './storage.ts';

const SSC_PROGRESS_KEY = 'studysprint_ssc_progress_v1';

export function createInitialStudentProgress(): SscStudentProgress {
  return createEmptyStudentProgress();
}

export function loadStudentProgress(genuineSessionsCount?: number): SscStudentProgress {
  try {
    const raw = localStorage.getItem(SSC_PROGRESS_KEY);
    if (!raw) {
      return createInitialStudentProgress();
    }
    const parsed = JSON.parse(raw);
    const sessionCount =
      typeof genuineSessionsCount === 'number'
        ? genuineSessionsCount
        : loadSessions().length;
    const { progress, changed } = sanitizeStudentProgressRecord(parsed, sessionCount);
    if (changed) {
      saveStudentProgress(progress);
    }
    return progress;
  } catch {
    return createInitialStudentProgress();
  }
}

export function saveStudentProgress(progress: SscStudentProgress): void {
  try {
    localStorage.setItem(SSC_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStudentProgressStorage(): void {
  try {
    localStorage.removeItem(SSC_PROGRESS_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function daysUntilExam(examDate: string): number {
  const [y, m, d] = examDate.split('-').map(Number);
  if (!y || !m || !d) return 0;
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);
  const todayStr = daysAgoDateString(0);
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const today = new Date(ty, tm - 1, td);
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export type { StudentDailyGoal, UpcomingExamItem };
