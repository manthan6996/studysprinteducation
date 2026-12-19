import type {
  AchievementId,
  BadgeUnlockRecord,
  BrainChallengeAttempt,
  DailyChallengeProgressRecord,
  DailyQuizAttempt,
  MysteryAttemptRecord,
  SpeedTestAttempt,
  SscStudentProgress,
  StudentDailyGoal,
  SubjectPerformanceStat,
  UpcomingExamItem,
  XpTransaction,
} from '../types/ssc.ts';
import type { ConfidenceLevel, StudySession } from '../types/study.ts';

export const CURRENT_PROGRESS_SCHEMA_VERSION = 3;

const LEGACY_DEMO_GOAL_IDS = new Set(['dg-1', 'dg-2']);
const LEGACY_DEMO_EXAM_IDS = new Set(['ex-1', 'ex-2']);
const LEGACY_SEED_CHAPTER_IDS = new Set([
  'eng-1',
  'm1-1',
  's1-1',
  'm2-1',
  's2-1',
  'mar-1',
  'hin-1',
  'his-1',
  'geo-1',
]);

const VALID_ACHIEVEMENT_IDS = new Set<AchievementId>([
  'first-step',
  'first-chapter',
  'quick-learner',
  'maths-master',
  'science-explorer',
  'perfect-champion',
  'consistent-learner',
  'quiz-champion',
  'knowledge-master',
  'daily-hero',
  'chapter-scholar',
  'streak-7',
  'streak-15',
  'streak-30',
  'streak-50',
  'streak-100',
  'syllabus-legend',
]);

export function createEmptyStudentProgress(): SscStudentProgress {
  return {
    completedChapterIds: [],
    completedVideoIds: [],
    recentVideoIds: [],
    favoriteVideoIds: [],
    videoLastPosition: {},
    dailyGoals: [],
    upcomingExams: [],
    testAttempts: [],
    dailyQuizAnswers: {},
    totalXp: 0,
    xpTransactions: [],
    xpRewardedQuestionIds: [],
    dailyQuizHistory: [],
    dailyChallengeProgress: {},
    mysteryAttempts: {},
    brainChallengeHistory: [],
    brainRewardedIds: [],
    speedTestHistory: [],
    speedTestBestScore: 0,
    activeDates: [],
    unlockedBadges: [],
    rewardedAchievementIds: [],
    subjectPerformance: {},
    chapterPerformance: {},
    leaderboardAnonymous: false,
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
  };
}

function isValidConfidence(val: unknown): val is ConfidenceLevel {
  return val === 1 || val === 2 || val === 3 || val === 4 || val === 5;
}

export function sanitizeSessionsList(raw: unknown): {
  sessions: StudySession[];
  changed: boolean;
} {
  if (!Array.isArray(raw)) {
    return { sessions: [], changed: raw !== undefined && raw !== null };
  }

  let changed = false;
  const cleaned: StudySession[] = [];

  for (const item of raw) {
    if (
      !item ||
      typeof item !== 'object' ||
      typeof (item as StudySession).id !== 'string' ||
      typeof (item as StudySession).date !== 'string' ||
      typeof (item as StudySession).subject !== 'string' ||
      typeof (item as StudySession).minutes !== 'number' ||
      !Number.isFinite((item as StudySession).minutes) ||
      (item as StudySession).minutes <= 0 ||
      !isValidConfidence((item as StudySession).confidence)
    ) {
      changed = true;
      continue;
    }

    const session = item as StudySession;
    // Strip legacy seeded demo sessions (`sample-1` .. `sample-4`)
    if (session.id.startsWith('sample-')) {
      changed = true;
      continue;
    }

    cleaned.push({
      id: session.id,
      date: session.date,
      subject: session.subject,
      minutes: session.minutes,
      confidence: session.confidence,
      createdAt:
        typeof session.createdAt === 'number' && Number.isFinite(session.createdAt)
          ? session.createdAt
          : Date.now(),
    });
  }

  return { sessions: cleaned, changed };
}

function sanitizePerformanceMap(raw: unknown): Record<string, SubjectPerformanceStat> {
  const out: Record<string, SubjectPerformanceStat> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [key, val] of Object.entries(raw)) {
    if (
      val &&
      typeof val === 'object' &&
      typeof (val as SubjectPerformanceStat).answered === 'number' &&
      typeof (val as SubjectPerformanceStat).correct === 'number'
    ) {
      const answered = Math.max(0, Math.floor((val as SubjectPerformanceStat).answered));
      const correct = Math.max(0, Math.min(answered, Math.floor((val as SubjectPerformanceStat).correct)));
      out[key] = { answered, correct };
    }
  }
  return out;
}

export function sanitizeStudentProgressRecord(
  raw: unknown,
  genuineSessionsCount: number
): {
  progress: SscStudentProgress;
  changed: boolean;
} {
  if (!raw || typeof raw !== 'object') {
    return {
      progress: createEmptyStudentProgress(),
      changed: raw !== undefined && raw !== null,
    };
  }

  const parsed = raw as Partial<SscStudentProgress>;
  let changed = parsed.schemaVersion !== CURRENT_PROGRESS_SCHEMA_VERSION;

  const rawCompletedChapters = Array.isArray(parsed.completedChapterIds)
    ? parsed.completedChapterIds.filter((id): id is string => typeof id === 'string')
    : [];
  const completedVideoIds = Array.isArray(parsed.completedVideoIds)
    ? parsed.completedVideoIds.filter((id): id is string => typeof id === 'string')
    : [];
  const rawRecentVideoIds = Array.isArray(parsed.recentVideoIds)
    ? parsed.recentVideoIds.filter((id): id is string => typeof id === 'string')
    : [];
  const favoriteVideoIds = Array.isArray(parsed.favoriteVideoIds)
    ? parsed.favoriteVideoIds.filter((id): id is string => typeof id === 'string')
    : [];

  const videoLastPosition: Record<string, number> = {};
  if (parsed.videoLastPosition && typeof parsed.videoLastPosition === 'object') {
    for (const [key, val] of Object.entries(parsed.videoLastPosition)) {
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        videoLastPosition[key] = val;
      }
    }
  }

  const rawGoals = Array.isArray(parsed.dailyGoals) ? parsed.dailyGoals : [];
  const dailyGoals: StudentDailyGoal[] = [];
  for (const g of rawGoals) {
    if (
      !g ||
      typeof g !== 'object' ||
      typeof g.id !== 'string' ||
      typeof g.title !== 'string'
    ) {
      changed = true;
      continue;
    }
    if (LEGACY_DEMO_GOAL_IDS.has(g.id)) {
      changed = true;
      continue;
    }
    dailyGoals.push({
      id: g.id,
      title: g.title,
      subjectId: g.subjectId,
      done: Boolean(g.done),
    });
  }

  const rawExams = Array.isArray(parsed.upcomingExams) ? parsed.upcomingExams : [];
  const upcomingExams: UpcomingExamItem[] = [];
  for (const ex of rawExams) {
    if (
      !ex ||
      typeof ex !== 'object' ||
      typeof ex.id !== 'string' ||
      typeof ex.title !== 'string' ||
      typeof ex.date !== 'string'
    ) {
      changed = true;
      continue;
    }
    if (LEGACY_DEMO_EXAM_IDS.has(ex.id)) {
      changed = true;
      continue;
    }
    upcomingExams.push({
      id: ex.id,
      title: ex.title,
      subjectName: typeof ex.subjectName === 'string' ? ex.subjectName : 'SSC Board Prep',
      date: ex.date,
    });
  }

  const testAttempts = Array.isArray(parsed.testAttempts)
    ? parsed.testAttempts.filter(
        (a) =>
          Boolean(a) &&
          typeof a === 'object' &&
          typeof a.id === 'string' &&
          typeof a.title === 'string' &&
          typeof a.score === 'number' &&
          typeof a.total === 'number'
      )
    : [];

  const dailyQuizAnswers: Record<string, number> = {};
  if (parsed.dailyQuizAnswers && typeof parsed.dailyQuizAnswers === 'object') {
    for (const [k, v] of Object.entries(parsed.dailyQuizAnswers)) {
      if (typeof v === 'number' && Number.isInteger(v) && v >= 0) {
        dailyQuizAnswers[k] = v;
      }
    }
  }

  const totalXp =
    typeof parsed.totalXp === 'number' && Number.isFinite(parsed.totalXp) && parsed.totalXp >= 0
      ? Math.floor(parsed.totalXp)
      : 0;

  const xpTransactions: XpTransaction[] = Array.isArray(parsed.xpTransactions)
    ? parsed.xpTransactions
        .filter(
          (tx): tx is XpTransaction =>
            Boolean(tx) &&
            typeof tx === 'object' &&
            typeof tx.id === 'string' &&
            typeof tx.amount === 'number' &&
            Number.isFinite(tx.amount) &&
            tx.amount > 0 &&
            typeof tx.timestamp === 'number'
        )
        .slice(0, 120)
    : [];

  const xpRewardedQuestionIds = Array.isArray(parsed.xpRewardedQuestionIds)
    ? Array.from(new Set(parsed.xpRewardedQuestionIds.filter((id): id is string => typeof id === 'string')))
    : [];

  const dailyQuizHistory: DailyQuizAttempt[] = Array.isArray(parsed.dailyQuizHistory)
    ? parsed.dailyQuizHistory
        .filter(
          (a): a is DailyQuizAttempt =>
            Boolean(a) &&
            typeof a === 'object' &&
            typeof a.id === 'string' &&
            typeof a.dateKey === 'string' &&
            typeof a.score === 'number' &&
            typeof a.total === 'number'
        )
        .slice(0, 60)
    : [];

  const dailyChallengeProgress: Record<string, DailyChallengeProgressRecord> = {};
  if (parsed.dailyChallengeProgress && typeof parsed.dailyChallengeProgress === 'object') {
    for (const [dateKey, rec] of Object.entries(parsed.dailyChallengeProgress)) {
      if (rec && typeof rec === 'object' && Array.isArray(rec.completedIndices)) {
        dailyChallengeProgress[dateKey] = {
          dateKey,
          completedIndices: rec.completedIndices.filter((i): i is number => typeof i === 'number'),
          selectedAnswers:
            rec.selectedAnswers && typeof rec.selectedAnswers === 'object' ? rec.selectedAnswers : {},
          correctIndices: Array.isArray(rec.correctIndices)
            ? rec.correctIndices.filter((i): i is number => typeof i === 'number')
            : [],
          completedAll: Boolean(rec.completedAll),
          rewardClaimed: Boolean(rec.rewardClaimed),
          completedAt: typeof rec.completedAt === 'number' ? rec.completedAt : undefined,
        };
      }
    }
  }

  const mysteryAttempts: Record<string, MysteryAttemptRecord> = {};
  if (parsed.mysteryAttempts && typeof parsed.mysteryAttempts === 'object') {
    for (const [dateKey, rec] of Object.entries(parsed.mysteryAttempts)) {
      if (
        rec &&
        typeof rec === 'object' &&
        typeof rec.questionId === 'string' &&
        typeof rec.selectedIndex === 'number'
      ) {
        mysteryAttempts[dateKey] = {
          dateKey,
          questionId: rec.questionId,
          selectedIndex: rec.selectedIndex,
          correct: Boolean(rec.correct),
          xpEarned: typeof rec.xpEarned === 'number' ? rec.xpEarned : 0,
          completedAt: typeof rec.completedAt === 'number' ? rec.completedAt : Date.now(),
        };
      }
    }
  }

  const brainChallengeHistory: BrainChallengeAttempt[] = Array.isArray(parsed.brainChallengeHistory)
    ? parsed.brainChallengeHistory
        .filter(
          (b): b is BrainChallengeAttempt =>
            Boolean(b) &&
            typeof b === 'object' &&
            typeof b.id === 'string' &&
            typeof b.questionId === 'string'
        )
        .slice(0, 80)
    : [];

  const brainRewardedIds = Array.isArray(parsed.brainRewardedIds)
    ? Array.from(new Set(parsed.brainRewardedIds.filter((id): id is string => typeof id === 'string')))
    : [];

  const speedTestHistory: SpeedTestAttempt[] = Array.isArray(parsed.speedTestHistory)
    ? parsed.speedTestHistory
        .filter(
          (s): s is SpeedTestAttempt =>
            Boolean(s) &&
            typeof s === 'object' &&
            typeof s.id === 'string' &&
            typeof s.score === 'number'
        )
        .slice(0, 50)
    : [];

  const speedTestBestScore =
    typeof parsed.speedTestBestScore === 'number' &&
    Number.isFinite(parsed.speedTestBestScore) &&
    parsed.speedTestBestScore >= 0
      ? Math.floor(parsed.speedTestBestScore)
      : 0;

  const activeDates = Array.isArray(parsed.activeDates)
    ? Array.from(
        new Set(
          parsed.activeDates.filter(
            (d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
          )
        )
      ).sort()
    : [];

  const unlockedBadges: BadgeUnlockRecord[] = Array.isArray(parsed.unlockedBadges)
    ? parsed.unlockedBadges.filter(
        (b): b is BadgeUnlockRecord =>
          Boolean(b) &&
          typeof b === 'object' &&
          VALID_ACHIEVEMENT_IDS.has(b.id) &&
          typeof b.unlockedAt === 'number'
      )
    : [];

  const rewardedAchievementIds: AchievementId[] = Array.isArray(parsed.rewardedAchievementIds)
    ? Array.from(
        new Set(
          parsed.rewardedAchievementIds.filter(
            (id): id is AchievementId => typeof id === 'string' && VALID_ACHIEVEMENT_IDS.has(id as AchievementId)
          )
        )
      )
    : [];

  const subjectPerformance = sanitizePerformanceMap(parsed.subjectPerformance);
  const chapterPerformance = sanitizePerformanceMap(parsed.chapterPerformance);
  const leaderboardAnonymous = Boolean(parsed.leaderboardAnonymous);

  let completedChapterIds = Array.from(new Set(rawCompletedChapters));
  let recentVideoIds = Array.from(new Set(rawRecentVideoIds));

  // If upgrading from legacy pre-v2 data that has zero genuine learning/exam activity,
  // scrub any pre-seeded demo chapters/sample video entries so demo-only accounts start at 0.
  if (typeof parsed.schemaVersion !== 'number' || parsed.schemaVersion < 2) {
    const hasCustomCompletedChapter = completedChapterIds.some(
      (id) => !LEGACY_SEED_CHAPTER_IDS.has(id)
    );
    const hasGenuineActivity =
      genuineSessionsCount > 0 ||
      testAttempts.length > 0 ||
      Object.keys(dailyQuizAnswers).length > 0 ||
      completedVideoIds.length > 0 ||
      favoriteVideoIds.length > 0 ||
      dailyGoals.length > 0 ||
      upcomingExams.length > 0 ||
      hasCustomCompletedChapter ||
      totalXp > 0 ||
      dailyQuizHistory.length > 0;

    if (!hasGenuineActivity) {
      if (completedChapterIds.length > 0) {
        completedChapterIds = [];
        changed = true;
      }
      if (recentVideoIds.some((id) => id.startsWith('sample-'))) {
        recentVideoIds = recentVideoIds.filter((id) => !id.startsWith('sample-'));
        changed = true;
      }
    }
  }

  return {
    progress: {
      completedChapterIds,
      completedVideoIds,
      recentVideoIds,
      favoriteVideoIds,
      videoLastPosition,
      dailyGoals,
      upcomingExams,
      testAttempts,
      dailyQuizAnswers,
      totalXp,
      xpTransactions,
      xpRewardedQuestionIds,
      dailyQuizHistory,
      dailyChallengeProgress,
      mysteryAttempts,
      brainChallengeHistory,
      brainRewardedIds,
      speedTestHistory,
      speedTestBestScore,
      activeDates,
      unlockedBadges,
      rewardedAchievementIds,
      subjectPerformance,
      chapterPerformance,
      leaderboardAnonymous,
      schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    },
    changed,
  };
}
