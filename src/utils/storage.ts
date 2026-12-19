import { StudySession } from '../types/study.ts';
import { sanitizeSessionsList } from './studentProgressSanitizer.ts';

const SESSIONS_KEY = 'studysprint_sessions_v2';
const GOAL_KEY = 'studysprint_weekly_goal_v2';

export const DEFAULT_WEEKLY_GOAL_HOURS = 10;

export function loadSessions(): StudySession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    const { sessions, changed } = sanitizeSessionsList(parsed);
    if (changed) {
      saveSessions(sessions);
    }
    return sessions;
  } catch {
    return [];
  }
}

export function saveSessions(sessions: StudySession[]): void {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota errors
  }
}

export function hasSavedWeeklyGoal(): boolean {
  try {
    return localStorage.getItem(GOAL_KEY) !== null;
  } catch {
    return false;
  }
}

export function loadWeeklyGoal(): number {
  try {
    const raw = localStorage.getItem(GOAL_KEY);
    if (!raw) return DEFAULT_WEEKLY_GOAL_HOURS;
    const val = Number(raw);
    return Number.isFinite(val) && val > 0 ? val : DEFAULT_WEEKLY_GOAL_HOURS;
  } catch {
    return DEFAULT_WEEKLY_GOAL_HOURS;
  }
}

export function saveWeeklyGoal(hours: number): void {
  try {
    localStorage.setItem(GOAL_KEY, String(hours));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSessionsStorage(): void {
  try {
    localStorage.removeItem(SESSIONS_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function clearWeeklyGoalStorage(): void {
  try {
    localStorage.removeItem(GOAL_KEY);
  } catch {
    // Ignore storage access errors
  }
}

const THEME_KEY = 'studysprint_theme_v2';

export type ThemeMode = 'dark' | 'light';

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage quota errors
  }
}

const DEMO_DATA_KEY = 'studysprint_demo_data_enabled_v1';

export function loadDemoDataEnabled(): boolean {
  try {
    const saved = localStorage.getItem(DEMO_DATA_KEY);
    if (saved === null) return true; // ON by default for every first-time visitor
    return saved !== 'false';
  } catch {
    return true;
  }
}

export function saveDemoDataEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(DEMO_DATA_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}
