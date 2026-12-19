import { DEFAULT_ACHIEVEMENT_DEFINITIONS } from '../data/sscChallengeData.ts';
import type {
  AchievementDefinition,
  AchievementId,
  AchievementRarity,
  BadgeUnlockRecord,
  SscStudentProgress,
} from '../types/ssc.ts';

export const STREAK_MILESTONES = [3, 7, 15, 30, 50, 100] as const;
export type StreakMilestoneDays = (typeof STREAK_MILESTONES)[number];

export interface RarityVisualTheme {
  rarity: AchievementRarity;
  label: string;
  tierRank: number;
  particleCount: number;
  animationIntensity: 'subtle' | 'moderate' | 'high' | 'cinematic' | 'cosmic';
  accentHex: string;
  secondaryHex: string;
  glowRgba: string;
  frameGradient: string;
  medalGradient: string;
  badgeTextClass: string;
  borderClass: string;
  surfaceTintClass: string;
  pillTextClass: string;
  barGradientClass: string;
  particleColors: string[];
  rayColor: string;
}

export const RARITY_THEMES: Record<AchievementRarity, RarityVisualTheme> = {
  COMMON: {
    rarity: 'COMMON',
    label: 'Common',
    tierRank: 1,
    particleCount: 16,
    animationIntensity: 'subtle',
    accentHex: '#CBD5E1',
    secondaryHex: '#94A3B8',
    glowRgba: 'rgba(203, 213, 225, 0.45)',
    frameGradient: 'from-slate-200 via-slate-400 to-slate-200',
    medalGradient: 'from-slate-100 via-slate-300 to-slate-500',
    badgeTextClass: 'text-slate-700 dark:text-slate-200',
    borderClass: 'border-slate-300/80 dark:border-slate-500/45',
    surfaceTintClass: 'from-slate-50 via-white to-slate-100/80 dark:from-slate-900/90 dark:via-slate-800/75 dark:to-slate-900/90',
    pillTextClass: 'text-slate-600 dark:text-slate-300',
    barGradientClass: 'from-slate-400 to-slate-300',
    particleColors: ['#F8FAFC', '#CBD5E1', '#94A3B8', '#E2E8F0'],
    rayColor: 'rgba(203, 213, 225, 0.22)',
  },
  RARE: {
    rarity: 'RARE',
    label: 'Rare',
    tierRank: 2,
    particleCount: 22,
    animationIntensity: 'moderate',
    accentHex: '#38BDF8',
    secondaryHex: '#2563EB',
    glowRgba: 'rgba(56, 189, 248, 0.55)',
    frameGradient: 'from-sky-300 via-blue-500 to-cyan-300',
    medalGradient: 'from-cyan-200 via-sky-400 to-blue-700',
    badgeTextClass: 'text-sky-700 dark:text-sky-300',
    borderClass: 'border-sky-300/80 dark:border-sky-400/50',
    surfaceTintClass: 'from-sky-50/90 via-white to-blue-50/80 dark:from-sky-950/55 dark:via-[#08152E] dark:to-blue-950/50',
    pillTextClass: 'text-sky-700 dark:text-sky-300',
    barGradientClass: 'from-sky-500 to-blue-600',
    particleColors: ['#E0F2FE', '#38BDF8', '#0EA5E9', '#60A5FA', '#22D3EE'],
    rayColor: 'rgba(56, 189, 248, 0.30)',
  },
  EPIC: {
    rarity: 'EPIC',
    label: 'Epic',
    tierRank: 3,
    particleCount: 28,
    animationIntensity: 'high',
    accentHex: '#A855F7',
    secondaryHex: '#6D28D9',
    glowRgba: 'rgba(168, 85, 247, 0.62)',
    frameGradient: 'from-fuchsia-300 via-purple-500 to-indigo-400',
    medalGradient: 'from-fuchsia-200 via-purple-500 to-indigo-800',
    badgeTextClass: 'text-purple-700 dark:text-purple-300',
    borderClass: 'border-purple-300/85 dark:border-purple-400/55',
    surfaceTintClass: 'from-purple-50/90 via-white to-fuchsia-50/75 dark:from-purple-950/60 dark:via-[#120D2D] dark:to-indigo-950/55',
    pillTextClass: 'text-purple-700 dark:text-purple-300',
    barGradientClass: 'from-fuchsia-500 via-purple-600 to-indigo-500',
    particleColors: ['#F5D0FE', '#C084FC', '#A855F7', '#818CF8', '#E879F9'],
    rayColor: 'rgba(168, 85, 247, 0.34)',
  },
  LEGENDARY: {
    rarity: 'LEGENDARY',
    label: 'Legendary',
    tierRank: 4,
    particleCount: 34,
    animationIntensity: 'cinematic',
    accentHex: '#FBBF24',
    secondaryHex: '#D97706',
    glowRgba: 'rgba(251, 191, 36, 0.72)',
    frameGradient: 'from-yellow-200 via-amber-400 to-orange-500',
    medalGradient: 'from-yellow-100 via-amber-400 to-orange-600',
    badgeTextClass: 'text-amber-700 dark:text-amber-300',
    borderClass: 'border-amber-400/85 dark:border-amber-400/65',
    surfaceTintClass: 'from-amber-50/95 via-yellow-50/60 to-orange-50/80 dark:from-amber-950/60 dark:via-[#1A1205] dark:to-orange-950/50',
    pillTextClass: 'text-amber-700 dark:text-amber-300',
    barGradientClass: 'from-yellow-400 via-amber-500 to-orange-500',
    particleColors: ['#FEF9C3', '#FDE047', '#FBBF24', '#F59E0B', '#FB923C', '#FFFFFF'],
    rayColor: 'rgba(251, 191, 36, 0.38)',
  },
  MYTHIC: {
    rarity: 'MYTHIC',
    label: 'Mythic',
    tierRank: 5,
    particleCount: 40,
    animationIntensity: 'cosmic',
    accentHex: '#F472B6',
    secondaryHex: '#38BDF8',
    glowRgba: 'rgba(244, 114, 182, 0.75)',
    frameGradient: 'from-rose-400 via-amber-300 via-emerald-300 via-sky-400 to-violet-500',
    medalGradient: 'from-rose-300 via-amber-200 via-cyan-300 to-violet-600',
    badgeTextClass: 'text-rose-600 dark:text-fuchsia-300',
    borderClass: 'border-fuchsia-400/90 dark:border-fuchsia-400/75',
    surfaceTintClass: 'from-rose-50/90 via-indigo-50/75 to-cyan-50/80 dark:from-[#1E0B2E] dark:via-[#0B1230] dark:to-[#071F2E]',
    pillTextClass: 'text-fuchsia-700 dark:text-fuchsia-300',
    barGradientClass: 'from-rose-500 via-amber-400 via-emerald-400 to-sky-500',
    particleColors: ['#F472B6', '#FDE047', '#34D399', '#38BDF8', '#A78BFA', '#FFFFFF', '#FB7185'],
    rayColor: 'rgba(167, 139, 250, 0.36)',
  },
};

export interface StreakMilestoneMeta {
  days: StreakMilestoneDays;
  title: string;
  subtitle: string;
  message: string;
  intensity: 1 | 2 | 3 | 4 | 5 | 6;
  rarity: AchievementRarity;
  flameColors: [string, string, string];
}

export const STREAK_MILESTONE_META: Record<StreakMilestoneDays, StreakMilestoneMeta> = {
  3: {
    days: 3,
    title: 'Spark Ignited',
    subtitle: '3-Day Study Streak',
    message: 'Three consecutive days of dedication! Your study momentum has officially caught fire.',
    intensity: 1,
    rarity: 'COMMON',
    flameColors: ['#FDE68A', '#F59E0B', '#EA580C'],
  },
  7: {
    days: 7,
    title: 'Weekly Flame',
    subtitle: '7-Day Study Streak',
    message: 'One full week unbroken! Habits forged this steadily lead straight to SSC board mastery.',
    intensity: 2,
    rarity: 'RARE',
    flameColors: ['#FEF08A', '#FB923C', '#38BDF8'],
  },
  15: {
    days: 15,
    title: 'Fortnight Ember',
    subtitle: '15-Day Study Streak',
    message: 'Half a month of relentless consistency! Your discipline puts you ahead of the curve.',
    intensity: 3,
    rarity: 'EPIC',
    flameColors: ['#FDE047', '#F97316', '#A855F7'],
  },
  30: {
    days: 30,
    title: 'Monthly Inferno',
    subtitle: '30-Day Study Streak',
    message: 'Thirty days straight! You have turned daily revision into an unstoppable superpower.',
    intensity: 4,
    rarity: 'EPIC',
    flameColors: ['#FEF9C3', '#F59E0B', '#C026D3'],
  },
  50: {
    days: 50,
    title: 'Golden Blaze',
    subtitle: '50-Day Study Streak',
    message: 'Fifty days of brilliance! A truly legendary run of focus, grit, and board readiness.',
    intensity: 5,
    rarity: 'LEGENDARY',
    flameColors: ['#FFFFFF', '#FDE047', '#EA580C'],
  },
  100: {
    days: 100,
    title: 'Eternal Phoenix',
    subtitle: '100-Day Study Streak',
    message: 'One hundred days unbroken! Mythic dedication achieved — you are a true StudySprint legend.',
    intensity: 6,
    rarity: 'MYTHIC',
    flameColors: ['#FFFFFF', '#F472B6', '#38BDF8'],
  },
};

export function getRarityTheme(rarity?: AchievementRarity): RarityVisualTheme {
  return RARITY_THEMES[rarity || 'COMMON'];
}

export function getStreakMilestoneForDays(streakDays: number): StreakMilestoneMeta | null {
  if (!Number.isFinite(streakDays) || streakDays < 3) return null;
  let highest: StreakMilestoneDays | null = null;
  for (const m of STREAK_MILESTONES) {
    if (streakDays >= m) highest = m;
  }
  return highest ? STREAK_MILESTONE_META[highest] : null;
}

export function getExactStreakMilestone(streakDays: number): StreakMilestoneMeta | null {
  if ((STREAK_MILESTONES as readonly number[]).includes(streakDays)) {
    return STREAK_MILESTONE_META[streakDays as StreakMilestoneDays];
  }
  return null;
}

/** Merge backend definitions with upgraded default rarity/XP metadata so no achievement is ever lost or stripped. */
export function mergeAchievementDefinitions(
  serverDefs?: AchievementDefinition[]
): AchievementDefinition[] {
  const defaultById = new Map<AchievementId, AchievementDefinition>(
    DEFAULT_ACHIEVEMENT_DEFINITIONS.map((d) => [d.id, d])
  );
  const merged = new Map<AchievementId, AchievementDefinition>();

  for (const def of DEFAULT_ACHIEVEMENT_DEFINITIONS) {
    merged.set(def.id, { ...def });
  }

  if (Array.isArray(serverDefs)) {
    for (const s of serverDefs) {
      if (!s || !s.id) continue;
      const base = defaultById.get(s.id);
      if (base) {
        merged.set(s.id, {
          ...base,
          ...s,
          rarity: s.rarity || base.rarity,
          xpReward: typeof s.xpReward === 'number' && s.xpReward >= 0 ? s.xpReward : base.xpReward,
          category: s.category || base.category,
        });
      }
    }
  }

  return Array.from(merged.values());
}

export interface AchievementProgressDetail {
  current: number;
  target: number;
  pct: number;
  label: string;
}

export function computeAchievementProgressMap(
  progress: SscStudentProgress,
  defs: AchievementDefinition[],
  streakDays: number
): Record<string, AchievementProgressDetail> {
  const dailyQuizzes = progress.dailyQuizHistory || [];
  const testAttempts = progress.testAttempts || [];
  const totalQuizzes = dailyQuizzes.length + testAttempts.length;
  const completedChapters = progress.completedChapterIds.length;

  let totalAnswered = 0;
  let totalCorrect = 0;
  const subjPerf = progress.subjectPerformance || {};
  for (const stat of Object.values(subjPerf)) {
    totalAnswered += stat.answered;
    totalCorrect += stat.correct;
  }
  if (totalAnswered === 0 && testAttempts.length > 0) {
    for (const att of testAttempts) {
      totalAnswered += att.total;
      totalCorrect += att.score;
    }
  }

  const mathsAns = (subjPerf['maths-1']?.answered || 0) + (subjPerf['maths-2']?.answered || 0);
  const mathsCorr = (subjPerf['maths-1']?.correct || 0) + (subjPerf['maths-2']?.correct || 0);
  const mathsAccuracy = mathsAns > 0 ? Math.round((mathsCorr / mathsAns) * 100) : 0;

  const sciBrainCorrect = (progress.brainChallengeHistory || []).filter(
    (b) => b.category === 'Science Puzzles' && b.correct
  ).length;
  const sciCorrectTotal =
    (subjPerf['science-1']?.correct || 0) +
    (subjPerf['science-2']?.correct || 0) +
    sciBrainCorrect;

  const bestScore = Math.max(
    0,
    ...dailyQuizzes.map((q) => q.accuracyPct),
    ...testAttempts.map((t) => t.percentage)
  );

  const completedDailyChallengesCount = Object.values(
    progress.dailyChallengeProgress || {}
  ).filter((r) => r.completedAll).length;

  const map: Record<string, AchievementProgressDetail> = {};

  for (const def of defs) {
    const target = Math.max(1, def.targetValue);
    let current = 0;
    let label = '';

    switch (def.id) {
      case 'first-step':
        current = Math.min(totalQuizzes, target);
        label = `${current} / ${target} quiz`;
        break;
      case 'first-chapter':
        current = Math.min(completedChapters, target);
        label = `${current} / ${target} chapter`;
        break;
      case 'quick-learner':
        current = Math.min(totalAnswered, target);
        label = `${current} / ${target} questions`;
        break;
      case 'daily-hero':
        current = Math.min(completedDailyChallengesCount, target);
        label = `${current} / ${target} challenge`;
        break;
      case 'consistent-learner':
      case 'streak-7':
      case 'streak-15':
      case 'streak-30':
      case 'streak-50':
      case 'streak-100':
        current = Math.min(streakDays, target);
        label = `${current} / ${target} days`;
        break;
      case 'science-explorer':
        current = Math.min(sciCorrectTotal, target);
        label = `${current} / ${target} Science correct`;
        break;
      case 'chapter-scholar':
      case 'syllabus-legend':
        current = Math.min(completedChapters, target);
        label = `${current} / ${target} chapters`;
        break;
      case 'maths-master':
        current = mathsAns >= 5 ? Math.min(mathsAccuracy, target) : 0;
        label =
          mathsAns < 5
            ? `${mathsAns} / 5 Maths Qs answered (${mathsAccuracy}%)`
            : `${mathsAccuracy}% / ${target}% accuracy`;
        break;
      case 'quiz-champion':
        current = Math.min(totalQuizzes, target);
        label = `${current} / ${target} quizzes`;
        break;
      case 'perfect-champion':
        current = Math.min(bestScore, target);
        label = bestScore >= 100 ? '100% achieved' : `Best: ${bestScore}% / 100%`;
        break;
      case 'knowledge-master':
        current = Math.min(totalCorrect, target);
        label = `${current} / ${target} correct`;
        break;
    }

    const pct = Math.max(0, Math.min(100, Math.round((current / target) * 100)));
    map[def.id] = { current, target, pct, label };
  }

  return map;
}

// ============================================================
// Reusable Celebration Event Types & FIFO Queue System
// ============================================================

export type CelebrationEvent =
  | {
      id: string;
      dedupeKey?: string;
      type: 'login';
      level: number;
      levelName: string;
      totalXp: number;
      streakDays: number;
      isReturning: boolean;
    }
  | {
      id: string;
      dedupeKey?: string;
      type: 'achievement';
      badge: BadgeUnlockRecord;
      definition: AchievementDefinition;
      xpReward: number;
      isReplay?: boolean;
    }
  | {
      id: string;
      dedupeKey?: string;
      type: 'daily-goal';
      dateKey: string;
      title: string;
      completedCount: number;
      totalCount: number;
      xpEarned: number;
      message: string;
    }
  | {
      id: string;
      dedupeKey?: string;
      type: 'streak-milestone';
      milestone: StreakMilestoneMeta;
      streakDays: number;
    }
  | {
      id: string;
      dedupeKey?: string;
      type: 'first-chapter';
      chapterTitle: string;
      xpEarned: number;
    }
  | {
      id: string;
      dedupeKey?: string;
      type: 'first-quiz';
      title: string;
      score: number;
      total: number;
      xpEarned: number;
    };

export interface CelebrationLedger {
  celebratedAchievementIds: string[];
  celebratedStreakMilestones: number[];
  celebratedDailyGoalDateKeys: string[];
  firstChapterCelebrated: boolean;
  firstQuizCelebrated: boolean;
}

export const CELEBRATION_LEDGER_KEY = 'studysprint_celebration_ledger_v1';
export const LOGIN_SESSION_KEY = 'studysprint_login_welcome_shown_v1';

export function createEmptyCelebrationLedger(): CelebrationLedger {
  return {
    celebratedAchievementIds: [],
    celebratedStreakMilestones: [],
    celebratedDailyGoalDateKeys: [],
    firstChapterCelebrated: false,
    firstQuizCelebrated: false,
  };
}

export function loadCelebrationLedger(): CelebrationLedger {
  try {
    const raw = window.localStorage.getItem(CELEBRATION_LEDGER_KEY);
    if (!raw) return createEmptyCelebrationLedger();
    const parsed = JSON.parse(raw) as Partial<CelebrationLedger>;
    return {
      celebratedAchievementIds: Array.isArray(parsed.celebratedAchievementIds)
        ? parsed.celebratedAchievementIds.filter((x): x is string => typeof x === 'string')
        : [],
      celebratedStreakMilestones: Array.isArray(parsed.celebratedStreakMilestones)
        ? parsed.celebratedStreakMilestones.filter((x): x is number => typeof x === 'number')
        : [],
      celebratedDailyGoalDateKeys: Array.isArray(parsed.celebratedDailyGoalDateKeys)
        ? parsed.celebratedDailyGoalDateKeys.filter((x): x is string => typeof x === 'string')
        : [],
      firstChapterCelebrated: Boolean(parsed.firstChapterCelebrated),
      firstQuizCelebrated: Boolean(parsed.firstQuizCelebrated),
    };
  } catch {
    return createEmptyCelebrationLedger();
  }
}

export function saveCelebrationLedger(ledger: CelebrationLedger): void {
  try {
    window.localStorage.setItem(CELEBRATION_LEDGER_KEY, JSON.stringify(ledger));
  } catch {
    // Ignore storage quota errors
  }
}

export function hasShownLoginWelcomeThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(LOGIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markLoginWelcomeShownThisSession(): void {
  try {
    window.sessionStorage.setItem(LOGIN_SESSION_KEY, 'true');
  } catch {
    // Ignore sessionStorage restriction errors
  }
}

/** Pure FIFO queue enqueue with deduplication against active queue and already-celebrated ledger keys. */
export function enqueueCelebrations(
  currentQueue: CelebrationEvent[],
  incoming: CelebrationEvent[],
  existingKeys?: Set<string>
): CelebrationEvent[] {
  const seenKeys = new Set<string>(existingKeys);
  for (const item of currentQueue) {
    if (item.dedupeKey) seenKeys.add(item.dedupeKey);
  }
  const next = [...currentQueue];
  for (const ev of incoming) {
    if (ev.dedupeKey && seenKeys.has(ev.dedupeKey)) {
      continue;
    }
    if (ev.dedupeKey) {
      seenKeys.add(ev.dedupeKey);
    }
    next.push(ev);
  }
  return next;
}

/** Pure FIFO dequeue: returns active head and remaining tail. */
export function dequeueCelebration(queue: CelebrationEvent[]): {
  active: CelebrationEvent | null;
  remaining: CelebrationEvent[];
} {
  if (queue.length === 0) return { active: null, remaining: [] };
  return { active: queue[0], remaining: queue.slice(1) };
}

/** Scale particle counts cleanly for low-end devices & reduced motion. */
export function getRecommendedParticleCount(baseCount: number): number {
  if (typeof window === 'undefined') return baseCount;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return 0;
  }
  const cores = navigator.hardwareConcurrency || 4;
  if (cores <= 2) return Math.max(8, Math.round(baseCount * 0.45));
  if (cores <= 4) return Math.max(12, Math.round(baseCount * 0.7));
  return baseCount;
}
