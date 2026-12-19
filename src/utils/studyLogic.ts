import {
  ConfidenceLevel,
  DashboardMetrics,
  SmartAlert,
  StudyFormErrors,
  StudyFormValues,
  StudySession,
  SubjectChartItem,
  WeakestSubjectInfo,
} from '../types/study';

export const PRESET_SUBJECTS: string[] = [
  'Maths – Algebra',
  'Maths – Geometry',
  'Science 1',
  'Science 2',
  'Science',
  'English',
  'Marathi',
  'Hindi',
  'History & Pol. Sci.',
  'Geography',
];

export const CONFIDENCE_LABELS: Record<ConfidenceLevel, string> = {
  1: 'Needs work',
  2: 'Shaky',
  3: 'Okay',
  4: 'Good',
  5: 'Confident',
};

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function toLocalIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDate(dateStr: string): Date | null {
  const match = DATE_PATTERN.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const parsed = new Date(year, month - 1, day);
  parsed.setHours(0, 0, 0, 0);

  // Reject impossible calendar dates like 2026-02-30 or 2026-04-31
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function getTodayDateString(): string {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return toLocalIso(now);
}

export function daysAgoDateString(daysAgo: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return toLocalIso(d);
}

export function isValidCalendarDate(dateStr: string): boolean {
  return parseLocalDate(dateStr) !== null;
}

/** Whole calendar days from `dateStr` until today (0 = today, 3 = 3 days ago, negative = future). */
export function diffDaysFromToday(dateStr: string): number | null {
  const target = parseLocalDate(dateStr);
  if (!target) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const msPerDay = 86_400_000;
  return Math.round((today.getTime() - target.getTime()) / msPerDay);
}

/** "This week" = the last 7 days, including today and the 6 days before it. */
export function isInLast7Days(dateStr: string): boolean {
  const diff = diffDaysFromToday(dateStr);
  return diff !== null && diff >= 0 && diff <= 6;
}

export function formatDisplayDate(dateStr: string): string {
  const target = parseLocalDate(dateStr);
  if (!target) return dateStr;
  const diff = diffDaysFromToday(dateStr);
  const formatted = target.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  if (diff === 0) return `Today · ${formatted}`;
  if (diff === 1) return `Yesterday · ${formatted}`;
  return formatted;
}

export function formatHours(hours: number): string {
  const rounded = Math.round(hours * 100) / 100;
  return Number.isInteger(rounded) ? `${rounded}` : `${rounded.toFixed(1)}`;
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr${h === 1 ? '' : 's'}`;
  return `${h}h ${m}m`;
}

export function formatHoursMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(totalMinutes) ? totalMinutes : 0));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h} ${h === 1 ? 'hour' : 'hours'} ${m} ${m === 1 ? 'minute' : 'minutes'}`;
}

export function validateStudyForm(values: StudyFormValues): StudyFormErrors {
  const errors: StudyFormErrors = {};

  // Date validation
  const dateTrimmed = values.date.trim();
  if (!dateTrimmed) {
    errors.date = 'Please choose a study date.';
  } else if (!isValidCalendarDate(dateTrimmed)) {
    errors.date = 'Please enter a valid calendar date.';
  } else {
    const diff = diffDaysFromToday(dateTrimmed);
    if (diff !== null && diff < 0) {
      errors.date = 'Study date cannot be in the future.';
    }
  }

  // Subject validation
  const subjectTrimmed = values.subject.trim();
  if (!subjectTrimmed) {
    errors.subject = 'Please select or enter a subject.';
  } else if (subjectTrimmed.length > 50) {
    errors.subject = 'Subject name must be 50 characters or fewer.';
  }

  // Minutes validation
  const minutesRaw = values.minutes.trim();
  if (!minutesRaw) {
    errors.minutes = 'Please enter minutes studied.';
  } else {
    const num = Number(minutesRaw);
    if (!Number.isFinite(num) || !Number.isInteger(num)) {
      errors.minutes = 'Minutes must be a whole number.';
    } else if (num <= 0) {
      errors.minutes = 'Minutes must be greater than 0.';
    } else if (num > 1440) {
      errors.minutes = 'Minutes in a single session cannot exceed 1440 (24 hours).';
    }
  }

  // Confidence validation
  if (
    values.confidence === null ||
    !Number.isInteger(values.confidence) ||
    values.confidence < 1 ||
    values.confidence > 5
  ) {
    errors.confidence = 'Please rate your confidence from 1 to 5.';
  }

  return errors;
}

export function sortSessionsNewestFirst(sessions: StudySession[]): StudySession[] {
  return [...sessions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.createdAt - a.createdAt;
  });
}

export function getDashboardMetrics(
  sessions: StudySession[],
  weeklyGoalHours: number
): DashboardMetrics {
  const safeGoal = Number.isFinite(weeklyGoalHours) && weeklyGoalHours > 0 ? weeklyGoalHours : 0;
  const recentSessions = sessions.filter((s) => isInLast7Days(s.date));
  const last7DaysMinutes = recentSessions.reduce((sum, s) => sum + s.minutes, 0);
  const last7DaysHours = last7DaysMinutes / 60;
  const remainingHours = safeGoal > 0 ? Math.max(0, safeGoal - last7DaysHours) : 0;
  const goalProgressPct = safeGoal > 0 ? Math.min(100, (last7DaysHours / safeGoal) * 100) : 0;

  // Study time per subject (last 7 days)
  const subjectMap = new Map<
    string,
    { minutes: number; sessions: number; minConfidence: ConfidenceLevel }
  >();
  for (const s of recentSessions) {
    const key = s.subject.trim();
    const existing = subjectMap.get(key);
    if (!existing) {
      subjectMap.set(key, {
        minutes: s.minutes,
        sessions: 1,
        minConfidence: s.confidence,
      });
    } else {
      existing.minutes += s.minutes;
      existing.sessions += 1;
      if (s.confidence < existing.minConfidence) {
        existing.minConfidence = s.confidence;
      }
    }
  }

  const subjectChartData: SubjectChartItem[] = Array.from(subjectMap.entries())
    .map(([subject, stat]) => ({
      subject,
      minutes: stat.minutes,
      hours: Math.round((stat.minutes / 60) * 100) / 100,
      sessions: stat.sessions,
      minConfidence: stat.minConfidence,
    }))
    .sort((a, b) => b.minutes - a.minutes);

  // Weakest subject based on the LOWEST recorded confidence across saved sessions
  const confBySubject = new Map<
    string,
    { min: ConfidenceLevel; sum: number; count: number; lastDate: string }
  >();
  for (const s of sessions) {
    const key = s.subject.trim();
    const existing = confBySubject.get(key);
    if (!existing) {
      confBySubject.set(key, {
        min: s.confidence,
        sum: s.confidence,
        count: 1,
        lastDate: s.date,
      });
    } else {
      if (s.confidence < existing.min) existing.min = s.confidence;
      existing.sum += s.confidence;
      existing.count += 1;
      if (s.date > existing.lastDate) existing.lastDate = s.date;
    }
  }

  let weakestSubject: WeakestSubjectInfo | null = null;
  for (const [subject, data] of confBySubject.entries()) {
    const avgConfidence = data.sum / data.count;
    if (
      !weakestSubject ||
      data.min < weakestSubject.minConfidence ||
      (data.min === weakestSubject.minConfidence && avgConfidence < weakestSubject.avgConfidence) ||
      (data.min === weakestSubject.minConfidence &&
        avgConfidence === weakestSubject.avgConfidence &&
        data.lastDate < weakestSubject.lastDate)
    ) {
      weakestSubject = {
        subject,
        minConfidence: data.min,
        avgConfidence: Math.round(avgConfidence * 10) / 10,
        lastDate: data.lastDate,
      };
    }
  }

  return {
    last7DaysMinutes,
    last7DaysHours,
    last7DaysSessionCount: recentSessions.length,
    weeklyGoalHours: safeGoal,
    goalProgressPct,
    remainingHours,
    subjectChartData,
    weakestSubject,
  };
}

export function getSmartAlerts(
  sessions: StudySession[],
  weeklyGoalHours: number
): SmartAlert[] {
  const alerts: SmartAlert[] = [];
  const metrics = getDashboardMetrics(sessions, weeklyGoalHours);

  // 1. Inactive subject alert (date-based check across all logged subjects)
  const latestBySubject = new Map<string, string>();
  for (const s of sessions) {
    const key = s.subject.trim();
    const current = latestBySubject.get(key);
    if (!current || s.date > current) {
      latestBySubject.set(key, s.date);
    }
  }

  const inactiveSubjects: { subject: string; daysAgo: number }[] = [];
  for (const [subject, lastDate] of latestBySubject.entries()) {
    const daysAgo = diffDaysFromToday(lastDate);
    if (daysAgo !== null && daysAgo >= 3) {
      inactiveSubjects.push({ subject, daysAgo });
    }
  }
  inactiveSubjects.sort((a, b) => b.daysAgo - a.daysAgo);

  if (inactiveSubjects.length > 0) {
    const top = inactiveSubjects[0];
    alerts.push({
      id: `inactive-${top.subject}`,
      tone: 'warning',
      title: 'Revision reminder',
      message: `You haven't studied ${top.subject} for ${top.daysAgo} days. Time to revise it!`,
    });
  } else if (sessions.length > 0) {
    alerts.push({
      id: 'all-subjects-recent',
      tone: 'info',
      title: 'All subjects active',
      message: 'Great consistency! Every logged subject has been studied in the last 2 days.',
    });
  }

  // 2. Weekly target alert (last 7 days vs weekly goal — only when a goal is set)
  if (metrics.weeklyGoalHours > 0) {
    if (metrics.remainingHours > 0) {
      const formatted = formatHours(metrics.remainingHours);
      const unit = metrics.remainingHours === 1 ? 'hour' : 'hours';
      alerts.push({
        id: 'goal-shortfall',
        tone: metrics.remainingHours >= metrics.weeklyGoalHours * 0.5 ? 'danger' : 'warning',
        title: 'Weekly goal gap',
        message: `You're ${formatted} ${unit} short of this week's target.`,
      });
    } else {
      alerts.push({
        id: 'goal-complete',
        tone: 'success',
        title: 'Weekly goal reached',
        message: `You reached your ${formatHours(metrics.weeklyGoalHours)}-hour target with ${formatHours(metrics.last7DaysHours)} hours logged in the last 7 days!`,
      });
    }
  }

  // 3. Low-confidence alert (if any subject has lowest recorded confidence <= 2)
  if (metrics.weakestSubject && metrics.weakestSubject.minConfidence <= 2) {
    alerts.push({
      id: `low-conf-${metrics.weakestSubject.subject}`,
      tone: 'danger',
      title: 'Weakest subject alert',
      message: `${metrics.weakestSubject.subject} has your lowest recorded confidence (${metrics.weakestSubject.minConfidence}/5). Schedule a focused revision.`,
    });
  }

  return alerts;
}
