import {
  computeLevelInfo,
  DEFAULT_ACHIEVEMENT_DEFINITIONS,
} from '../data/sscChallengeData';
import type {
  AchievementDefinition,
  AchievementId,
  BadgeUnlockRecord,
  BrainChallengeAttempt,
  BrainChallengeCategory,
  DailyChallengeActivityType,
  DailyChallengeProgressRecord,
  DailyQuizAttempt,
  DifficultyLevel,
  MysteryAttemptRecord,
  PlatformContent,
  QuestionBankItem,
  SpeedTestAttempt,
  SscStudentProgress,
  SscSubjectId,
  StudentStatsSummary,
  SubjectPerformanceStat,
  XpTransaction,
} from '../types/ssc';
import type { StudySession } from '../types/study';
import { mergeAchievementDefinitions } from './celebrationEngine';
import { sanitizeStudentProgressRecord } from './studentProgressSanitizer';

export const LOCAL_XP_RULES = {
  MCQ_CORRECT: 10,
  PERFECT_QUIZ_BONUS: 25,
  DAILY_CHALLENGE_COMPLETE: 30,
  CHAPTER_OR_TEST_COMPLETE: 20,
  BRAIN_CHALLENGE_CORRECT: 10,
  MYSTERY_CORRECT: 10,
  SPEED_TEST_BASE: 5,
  SPEED_TEST_ACCURACY_BONUS: 10,
} as const;

const PLAYER_ID_KEY = 'studysprint_browser_player_id_v1';
const PLAYER_ALIAS_KEY = 'studysprint_browser_player_alias_v1';

export function getOrCreateBrowserPlayerId(): string {
  try {
    const existing = window.localStorage.getItem(PLAYER_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof window.crypto?.randomUUID === 'function'
        ? `player-${window.crypto.randomUUID().slice(0, 12)}`
        : `player-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(PLAYER_ID_KEY, generated);
    return generated;
  } catch {
    return `player-${Date.now().toString(36)}`;
  }
}

export function getBrowserLeaderboardAlias(): string {
  const playerId = getOrCreateBrowserPlayerId();
  const suffix = playerId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || 'SSC1';
  try {
    const raw = window.localStorage.getItem(PLAYER_ALIAS_KEY);
    if (raw && raw.trim()) {
      return raw.trim().slice(0, 28);
    }
  } catch {
    // Ignore storage access errors
  }
  return `SSC Scholar #${suffix}`;
}

export function setBrowserLeaderboardAlias(alias: string): string {
  const cleaned = alias.trim().replace(/\s+/g, ' ').slice(0, 28);
  const fallback = getBrowserLeaderboardAlias();
  const next = cleaned || fallback;
  try {
    window.localStorage.setItem(PLAYER_ALIAS_KEY, next);
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function hasBrowserPlayerId(): boolean {
  try {
    return Boolean(window.localStorage.getItem(PLAYER_ID_KEY));
  } catch {
    return false;
  }
}

export function clearBrowserLeaderboardIdentity(): void {
  try {
    window.localStorage.removeItem(PLAYER_ID_KEY);
    window.localStorage.removeItem(PLAYER_ALIAS_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function getLocalTodayDateKey(): string {
  try {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function computeLocalStreakDays(activeDates: string[] | undefined): number {
  if (!activeDates || activeDates.length === 0) return 0;
  const dateSet = new Set(activeDates);
  const today = getLocalTodayDateKey();
  const yesterday = shiftDateKey(today, -1);

  let cursor = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : '';
  if (!cursor) return 0;

  let streak = 0;
  while (dateSet.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

function cloneProgress(progress: SscStudentProgress): SscStudentProgress {
  return {
    ...progress,
    completedChapterIds: [...(progress.completedChapterIds || [])],
    completedVideoIds: [...(progress.completedVideoIds || [])],
    recentVideoIds: [...(progress.recentVideoIds || [])],
    favoriteVideoIds: [...(progress.favoriteVideoIds || [])],
    videoLastPosition: { ...(progress.videoLastPosition || {}) },
    dailyGoals: [...(progress.dailyGoals || [])],
    upcomingExams: [...(progress.upcomingExams || [])],
    testAttempts: [...(progress.testAttempts || [])],
    dailyQuizAnswers: { ...(progress.dailyQuizAnswers || {}) },
    xpTransactions: [...(progress.xpTransactions || [])],
    xpRewardedQuestionIds: [...(progress.xpRewardedQuestionIds || [])],
    dailyQuizHistory: [...(progress.dailyQuizHistory || [])],
    dailyChallengeProgress: { ...(progress.dailyChallengeProgress || {}) },
    mysteryAttempts: { ...(progress.mysteryAttempts || {}) },
    brainChallengeHistory: [...(progress.brainChallengeHistory || [])],
    brainRewardedIds: [...(progress.brainRewardedIds || [])],
    speedTestHistory: [...(progress.speedTestHistory || [])],
    activeDates: [...(progress.activeDates || [])],
    unlockedBadges: [...(progress.unlockedBadges || [])],
    rewardedAchievementIds: [...(progress.rewardedAchievementIds || [])],
    subjectPerformance: { ...(progress.subjectPerformance || {}) },
    chapterPerformance: { ...(progress.chapterPerformance || {}) },
  };
}

function addPerfStat(
  map: Record<string, SubjectPerformanceStat>,
  key: string,
  correct: boolean
): void {
  if (!key) return;
  const prev = map[key] || { answered: 0, correct: 0 };
  map[key] = {
    answered: prev.answered + 1,
    correct: prev.correct + (correct ? 1 : 0),
  };
}

function recordLocalActiveDate(progress: SscStudentProgress, dateKey: string): void {
  const existing = new Set(progress.activeDates || []);
  existing.add(dateKey);
  progress.activeDates = Array.from(existing).sort();
}

function appendXp(
  progress: SscStudentProgress,
  source: XpTransaction['source'],
  amount: number,
  label: string,
  dateKey: string
): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const cleanAmount = Math.floor(amount);
  progress.totalXp = (progress.totalXp || 0) + cleanAmount;
  const tx: XpTransaction = {
    id: `xp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    source,
    label,
    amount: cleanAmount,
    timestamp: Date.now(),
    dateKey,
  };
  progress.xpTransactions = [tx, ...(progress.xpTransactions || [])].slice(0, 120);
  return cleanAmount;
}

export function evaluateLocalBadges(
  progress: SscStudentProgress,
  content: PlatformContent
): BadgeUnlockRecord[] {
  const defs: AchievementDefinition[] = mergeAchievementDefinitions(
    content.achievementDefinitions && content.achievementDefinitions.length > 0
      ? content.achievementDefinitions
      : DEFAULT_ACHIEVEMENT_DEFINITIONS
  );

  const unlockedMap = new Map<AchievementId, BadgeUnlockRecord>();
  for (const b of progress.unlockedBadges || []) {
    unlockedMap.set(b.id, b);
  }
  const rewardedSet = new Set<AchievementId>(progress.rewardedAchievementIds || []);

  const dailyQuizzes = progress.dailyQuizHistory || [];
  const testAttempts = progress.testAttempts || [];
  const totalQuizzes = dailyQuizzes.length + testAttempts.length;
  const completedChapters = (progress.completedChapterIds || []).length;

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

  const hasPerfectQuiz =
    dailyQuizzes.some((q) => q.total > 0 && q.accuracyPct === 100) ||
    testAttempts.some((t) => t.total > 0 && t.percentage === 100);

  const streakDays = computeLocalStreakDays(progress.activeDates);
  const completedDailyChallengesCount = Object.values(
    progress.dailyChallengeProgress || {}
  ).filter((r) => r.completedAll).length;

  const now = Date.now();
  const dateKey = getLocalTodayDateKey();
  const newlyUnlocked: BadgeUnlockRecord[] = [];

  for (const def of defs) {
    if (!def.enabled || unlockedMap.has(def.id)) continue;
    let earned = false;
    switch (def.id) {
      case 'first-step':
        earned = totalQuizzes >= def.targetValue;
        break;
      case 'first-chapter':
        earned = completedChapters >= def.targetValue;
        break;
      case 'quick-learner':
        earned = totalAnswered >= def.targetValue;
        break;
      case 'maths-master':
        earned = mathsAns >= 5 && mathsAccuracy >= def.targetValue;
        break;
      case 'science-explorer':
        earned = sciCorrectTotal >= def.targetValue;
        break;
      case 'perfect-champion':
        earned = hasPerfectQuiz;
        break;
      case 'consistent-learner':
      case 'streak-7':
      case 'streak-15':
      case 'streak-30':
      case 'streak-50':
      case 'streak-100':
        earned = streakDays >= def.targetValue;
        break;
      case 'chapter-scholar':
      case 'syllabus-legend':
        earned = completedChapters >= def.targetValue;
        break;
      case 'quiz-champion':
        earned = totalQuizzes >= def.targetValue;
        break;
      case 'knowledge-master':
        earned = totalCorrect >= def.targetValue;
        break;
      case 'daily-hero':
        earned = completedDailyChallengesCount >= def.targetValue;
        break;
    }
    if (earned) {
      const record: BadgeUnlockRecord = { id: def.id, unlockedAt: now };
      unlockedMap.set(def.id, record);
      newlyUnlocked.push(record);
      // Grant achievement XP strictly ONCE per achievement
      const rewardXp = typeof def.xpReward === 'number' ? def.xpReward : 0;
      if (rewardXp > 0 && !rewardedSet.has(def.id)) {
        rewardedSet.add(def.id);
        appendXp(
          progress,
          'achievement',
          rewardXp,
          `Achievement Unlocked: ${def.title} (${def.rarity || 'COMMON'})`,
          dateKey
        );
      }
    }
  }

  progress.unlockedBadges = Array.from(unlockedMap.values());
  progress.rewardedAchievementIds = Array.from(rewardedSet);
  return newlyUnlocked;
}

export function computeLocalStudentStats(
  sessions: StudySession[],
  rawProgress: SscStudentProgress,
  content: PlatformContent
): StudentStatsSummary {
  const { progress } = sanitizeStudentProgressRecord(rawProgress, sessions.length);

  const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const studyHours = Math.round((totalMinutes / 60) * 100) / 100;

  const totalChapters = content.subjects.reduce((sum, subj) => sum + subj.chapters.length, 0);
  const completedChapters = progress.completedChapterIds.filter((id) =>
    content.subjects.some((s) => s.chapters.some((c) => c.id === id))
  ).length;
  const learningProgressPct =
    totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

  const examScoreSum = progress.testAttempts.reduce((sum, a) => sum + a.score, 0);
  const examTotalSum = progress.testAttempts.reduce((sum, a) => sum + a.total, 0);

  const dailyQuizzes = progress.dailyQuizHistory || [];
  const dailyQuizScoreSum = dailyQuizzes.reduce((sum, d) => sum + d.score, 0);
  const dailyQuizTotalSum = dailyQuizzes.reduce((sum, d) => sum + d.total, 0);

  const legacyQuizAnswers = progress.dailyQuizAnswers || {};
  const legacyQuizAnsweredCount = Object.keys(legacyQuizAnswers).length;
  const legacyQuizScoreSum = content.dailyUpdates.dailyQuiz.reduce(
    (sum, q) => sum + (legacyQuizAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const quizzesCompleted = dailyQuizzes.length + legacyQuizAnsweredCount;
  const totalScore = examScoreSum + dailyQuizScoreSum + legacyQuizScoreSum;
  const totalPossible = examTotalSum + dailyQuizTotalSum + legacyQuizAnsweredCount;
  const averageMarksPct =
    totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;

  const totalXp = progress.totalXp || 0;
  const todayKey = getLocalTodayDateKey();
  const xpToday = (progress.xpTransactions || [])
    .filter((tx) => tx.dateKey === todayKey)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const perfEntries = Object.values(progress.subjectPerformance || {});
  const perfAnswered = perfEntries.reduce((sum, s) => sum + s.answered, 0);
  const perfCorrect = perfEntries.reduce((sum, s) => sum + s.correct, 0);

  const totalQuestionsAnswered = Math.max(perfAnswered, totalPossible);
  const totalCorrectAnswers = Math.max(perfCorrect, totalScore);
  const totalIncorrectAnswers = Math.max(0, totalQuestionsAnswered - totalCorrectAnswers);
  const accuracyPct =
    totalQuestionsAnswered > 0
      ? Math.round((totalCorrectAnswers / totalQuestionsAnswered) * 100)
      : 0;

  const bestQuizScorePct = Math.max(
    0,
    ...dailyQuizzes.map((q) => q.accuracyPct),
    ...progress.testAttempts.map((t) => t.percentage)
  );

  const streakDays = computeLocalStreakDays(progress.activeDates);
  const level = computeLevelInfo(totalXp);

  const defs = mergeAchievementDefinitions(
    content.achievementDefinitions && content.achievementDefinitions.length > 0
      ? content.achievementDefinitions
      : DEFAULT_ACHIEVEMENT_DEFINITIONS
  );
  const enabledBadgeIds = new Set(defs.filter((d) => d.enabled).map((d) => d.id));
  const achievements = (progress.unlockedBadges || []).filter((b) =>
    enabledBadgeIds.has(b.id)
  ).length;

  return {
    studyHours,
    totalStudyMinutes: Math.max(0, Math.round(totalMinutes)),
    totalScore,
    totalPossibleScore: totalPossible,
    completedChapters,
    totalChapters,
    learningProgressPct,
    quizzesCompleted,
    examsAttempted: progress.testAttempts.length,
    averageMarksPct,
    achievements,
    totalAchievementsAvailable: enabledBadgeIds.size,
    totalXp,
    xpToday,
    level,
    streakDays,
    totalQuestionsAnswered,
    totalCorrectAnswers,
    totalIncorrectAnswers,
    accuracyPct,
    bestQuizScorePct,
  };
}

export function applyLocalDailyQuizResult(
  prevProgress: SscStudentProgress,
  content: PlatformContent,
  payload: {
    dateKey: string;
    questions: { id: string; subjectId: SscSubjectId; chapterTitle: string }[];
    breakdown: {
      questionId: string;
      selectedIndex: number | null;
      correctIndex: number;
      correct: boolean;
      explanation: string;
    }[];
    answers: Record<string, number>;
    timeSpentSeconds: number;
  }
): {
  nextProgress: SscStudentProgress;
  attempt: DailyQuizAttempt;
  alreadyRewardedToday: boolean;
  xpEarned: number;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const progress = cloneProgress(prevProgress);
  const dateKey = payload.dateKey || getLocalTodayDateKey();
  const alreadyRewardedToday = (progress.dailyQuizHistory || []).some(
    (a) => a.dateKey === dateKey && a.rewardClaimed
  );

  const subjPerf = { ...(progress.subjectPerformance || {}) };
  const chapPerf = { ...(progress.chapterPerformance || {}) };
  const rewardedQIds = new Set(progress.xpRewardedQuestionIds || []);

  let score = 0;
  let xpEarned = 0;

  const qById = new Map(payload.questions.map((q) => [q.id, q]));
  for (const row of payload.breakdown) {
    if (row.correct) score += 1;
    const qMeta = qById.get(row.questionId);
    if (!alreadyRewardedToday && row.selectedIndex !== null && qMeta) {
      addPerfStat(subjPerf, qMeta.subjectId, row.correct);
      if (qMeta.chapterTitle) addPerfStat(chapPerf, qMeta.chapterTitle, row.correct);
      const rewardKey = `dq:${dateKey}:${row.questionId}`;
      if (row.correct && !rewardedQIds.has(rewardKey)) {
        rewardedQIds.add(rewardKey);
        xpEarned += LOCAL_XP_RULES.MCQ_CORRECT;
      }
    }
  }

  const total = payload.breakdown.length;
  const accuracyPct = total > 0 ? Math.round((score / total) * 100) : 0;

  if (!alreadyRewardedToday) {
    if (xpEarned > 0) {
      appendXp(progress, 'mcq', xpEarned, `Daily Quiz correct answers (${score}/${total})`, dateKey);
    }
    if (total > 0 && score === total) {
      appendXp(
        progress,
        'perfect-quiz',
        LOCAL_XP_RULES.PERFECT_QUIZ_BONUS,
        '100% Perfect Daily Quiz Bonus',
        dateKey
      );
      xpEarned += LOCAL_XP_RULES.PERFECT_QUIZ_BONUS;
    }
  }

  progress.subjectPerformance = subjPerf;
  progress.chapterPerformance = chapPerf;
  progress.xpRewardedQuestionIds = Array.from(rewardedQIds);
  recordLocalActiveDate(progress, dateKey);

  const attempt: DailyQuizAttempt = {
    id: `dq-att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dateKey,
    score,
    total,
    accuracyPct,
    timeSpentSeconds: Math.max(1, Math.min(3600, Math.floor(payload.timeSpentSeconds) || 1)),
    xpEarned,
    rewardClaimed: !alreadyRewardedToday,
    answers: payload.answers,
    questionIds: payload.questions.map((q) => q.id),
    completedAt: Date.now(),
  };

  progress.dailyQuizHistory = [attempt, ...(progress.dailyQuizHistory || [])].slice(0, 60);
  const newlyUnlockedBadges = evaluateLocalBadges(progress, content);

  return {
    nextProgress: progress,
    attempt,
    alreadyRewardedToday,
    xpEarned,
    newlyUnlockedBadges,
  };
}

export function applyLocalDailyChallengeAnswer(
  prevProgress: SscStudentProgress,
  content: PlatformContent,
  input: {
    dateKey: string;
    activityIndex: number;
    activityType: DailyChallengeActivityType;
    subjectLabel: string;
    selectedIndex: number;
    correct: boolean;
  }
): {
  nextProgress: SscStudentProgress;
  record: DailyChallengeProgressRecord;
  xpEarned: number;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const progress = cloneProgress(prevProgress);
  const dateKey = input.dateKey || getLocalTodayDateKey();
  const allRecords = { ...(progress.dailyChallengeProgress || {}) };
  const prev: DailyChallengeProgressRecord = allRecords[dateKey] || {
    dateKey,
    completedIndices: [],
    selectedAnswers: {},
    correctIndices: [],
    completedAll: false,
    rewardClaimed: false,
  };

  const alreadyCompleted = prev.completedIndices.includes(input.activityIndex);
  let xpEarned = 0;

  if (!alreadyCompleted) {
    const subjPerf = { ...(progress.subjectPerformance || {}) };
    const mappedSubject =
      input.activityType === 'maths'
        ? 'maths-1'
        : input.activityType === 'science'
          ? 'science-1'
          : input.activityType === 'language'
            ? 'english'
            : input.activityType === 'gk'
              ? 'history-polsci'
              : 'maths-2';
    addPerfStat(subjPerf, mappedSubject, input.correct);
    progress.subjectPerformance = subjPerf;

    if (input.correct) {
      xpEarned += appendXp(
        progress,
        'mcq',
        LOCAL_XP_RULES.MCQ_CORRECT,
        `Daily Challenge: ${input.subjectLabel}`,
        dateKey
      );
    }
  }

  const nextCompleted = Array.from(
    new Set([...prev.completedIndices, input.activityIndex])
  ).sort((a, b) => a - b);
  const nextCorrect = input.correct
    ? Array.from(new Set([...prev.correctIndices, input.activityIndex])).sort((a, b) => a - b)
    : prev.correctIndices;
  const nextCompletedAll = nextCompleted.length >= 5;

  let nextRewardClaimed = prev.rewardClaimed;
  if (nextCompletedAll && !prev.rewardClaimed) {
    xpEarned += appendXp(
      progress,
      'daily-challenge',
      LOCAL_XP_RULES.DAILY_CHALLENGE_COMPLETE,
      `Completed All 5 Daily Challenge Activities (${dateKey})`,
      dateKey
    );
    nextRewardClaimed = true;
  }

  const record: DailyChallengeProgressRecord = {
    dateKey,
    completedIndices: nextCompleted,
    selectedAnswers: {
      ...prev.selectedAnswers,
      [String(input.activityIndex)]: input.selectedIndex,
    },
    correctIndices: nextCorrect,
    completedAll: nextCompletedAll,
    rewardClaimed: nextRewardClaimed,
    completedAt: nextCompletedAll ? prev.completedAt || Date.now() : undefined,
  };

  allRecords[dateKey] = record;
  progress.dailyChallengeProgress = allRecords;
  recordLocalActiveDate(progress, dateKey);
  const newlyUnlockedBadges = evaluateLocalBadges(progress, content);

  return {
    nextProgress: progress,
    record,
    xpEarned,
    newlyUnlockedBadges,
  };
}

export function applyLocalMysteryResult(
  prevProgress: SscStudentProgress,
  content: PlatformContent,
  input: {
    dateKey: string;
    questionId: string;
    subjectId: SscSubjectId;
    subjectLabel: string;
    selectedIndex: number;
    correct: boolean;
  }
): {
  nextProgress: SscStudentProgress;
  attempt: MysteryAttemptRecord;
  alreadyAttemptedToday: boolean;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const progress = cloneProgress(prevProgress);
  const dateKey = input.dateKey || getLocalTodayDateKey();
  const existing = progress.mysteryAttempts?.[dateKey];
  if (existing) {
    return {
      nextProgress: progress,
      attempt: existing,
      alreadyAttemptedToday: true,
      newlyUnlockedBadges: [],
    };
  }

  const subjPerf = { ...(progress.subjectPerformance || {}) };
  addPerfStat(subjPerf, input.subjectId, input.correct);
  progress.subjectPerformance = subjPerf;

  let xpEarned = 0;
  if (input.correct) {
    xpEarned = appendXp(
      progress,
      'mystery-question',
      LOCAL_XP_RULES.MYSTERY_CORRECT,
      `Solved Daily Mystery Question (${input.subjectLabel})`,
      dateKey
    );
  }

  const attempt: MysteryAttemptRecord = {
    dateKey,
    questionId: input.questionId,
    selectedIndex: input.selectedIndex,
    correct: input.correct,
    xpEarned,
    completedAt: Date.now(),
  };

  progress.mysteryAttempts = {
    ...(progress.mysteryAttempts || {}),
    [dateKey]: attempt,
  };
  recordLocalActiveDate(progress, dateKey);
  const newlyUnlockedBadges = evaluateLocalBadges(progress, content);

  return {
    nextProgress: progress,
    attempt,
    alreadyAttemptedToday: false,
    newlyUnlockedBadges,
  };
}

export function applyLocalBrainChallengeResult(
  prevProgress: SscStudentProgress,
  content: PlatformContent,
  input: {
    questionId: string;
    category: BrainChallengeCategory;
    difficulty: DifficultyLevel;
    title: string;
    selectedIndex: number;
    correct: boolean;
  }
): {
  nextProgress: SscStudentProgress;
  attempt: BrainChallengeAttempt;
  xpEarned: number;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const progress = cloneProgress(prevProgress);
  const rewardedIds = new Set(progress.brainRewardedIds || []);
  const dateKey = getLocalTodayDateKey();

  const subjPerf = { ...(progress.subjectPerformance || {}) };
  if (input.category === 'Mathematical Reasoning') {
    addPerfStat(subjPerf, 'maths-1', input.correct);
  } else if (input.category === 'Science Puzzles') {
    addPerfStat(subjPerf, 'science-1', input.correct);
  } else if (input.category === 'English Vocabulary') {
    addPerfStat(subjPerf, 'english', input.correct);
  }
  progress.subjectPerformance = subjPerf;

  let xpEarned = 0;
  if (input.correct && !rewardedIds.has(input.questionId)) {
    rewardedIds.add(input.questionId);
    xpEarned = appendXp(
      progress,
      'brain-challenge',
      LOCAL_XP_RULES.BRAIN_CHALLENGE_CORRECT,
      `Brain Challenge: ${input.title}`,
      dateKey
    );
  }

  progress.brainRewardedIds = Array.from(rewardedIds);
  const attempt: BrainChallengeAttempt = {
    id: `bc-att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    questionId: input.questionId,
    category: input.category,
    difficulty: input.difficulty,
    selectedIndex: input.selectedIndex,
    correct: input.correct,
    xpEarned,
    completedAt: Date.now(),
  };

  progress.brainChallengeHistory = [attempt, ...(progress.brainChallengeHistory || [])].slice(
    0,
    80
  );
  recordLocalActiveDate(progress, dateKey);
  const newlyUnlockedBadges = evaluateLocalBadges(progress, content);

  return {
    nextProgress: progress,
    attempt,
    xpEarned,
    newlyUnlockedBadges,
  };
}

export function applyLocalSpeedTestResult(
  prevProgress: SscStudentProgress,
  content: PlatformContent,
  rawAttempt: SpeedTestAttempt
): {
  nextProgress: SscStudentProgress;
  attempt: SpeedTestAttempt;
  personalBestScore: number;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const progress = cloneProgress(prevProgress);
  const subjPerf = { ...(progress.subjectPerformance || {}) };
  for (let i = 0; i < rawAttempt.correctCount; i += 1) addPerfStat(subjPerf, 'maths-1', true);
  for (let i = 0; i < rawAttempt.incorrectCount; i += 1) addPerfStat(subjPerf, 'maths-1', false);
  progress.subjectPerformance = subjPerf;

  const dateKey = getLocalTodayDateKey();
  const rewardedSpeedToday = (progress.xpTransactions || []).filter(
    (t) => t.source === 'speed-test' && t.dateKey === dateKey
  ).length;

  let xpEarned = 0;
  if (rawAttempt.correctCount > 0 && rewardedSpeedToday < 3) {
    const earned =
      LOCAL_XP_RULES.SPEED_TEST_BASE +
      (rawAttempt.accuracyPct >= 80 && rawAttempt.correctCount >= 5
        ? LOCAL_XP_RULES.SPEED_TEST_ACCURACY_BONUS
        : 0);
    xpEarned = appendXp(
      progress,
      'speed-test',
      earned,
      `Maths Speed Test (${rawAttempt.difficulty}: ${rawAttempt.correctCount} correct)`,
      dateKey
    );
  }

  const attempt: SpeedTestAttempt = {
    ...rawAttempt,
    xpEarned,
  };

  progress.speedTestHistory = [attempt, ...(progress.speedTestHistory || [])].slice(0, 50);
  progress.speedTestBestScore = Math.max(progress.speedTestBestScore || 0, attempt.score);
  recordLocalActiveDate(progress, dateKey);
  const newlyUnlockedBadges = evaluateLocalBadges(progress, content);

  return {
    nextProgress: progress,
    attempt,
    personalBestScore: progress.speedTestBestScore,
    newlyUnlockedBadges,
  };
}

export function applyLocalPracticeTestResult(
  prevProgress: SscStudentProgress,
  content: PlatformContent,
  input: {
    title: string;
    subjectId: string;
    questions: QuestionBankItem[];
    answers: Record<string, number>;
  }
): {
  nextProgress: SscStudentProgress;
  attempt: SscStudentProgress['testAttempts'][number];
  xpEarned: number;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const progress = cloneProgress(prevProgress);
  const dateKey = getLocalTodayDateKey();
  const rewardedQIds = new Set(progress.xpRewardedQuestionIds || []);
  const subjPerf = { ...(progress.subjectPerformance || {}) };
  const chapPerf = { ...(progress.chapterPerformance || {}) };

  let score = 0;
  let mcqXp = 0;

  for (const q of input.questions) {
    const picked = input.answers[q.id];
    const isCorrect = typeof picked === 'number' && picked === q.correctOptionIndex;
    if (isCorrect) score += 1;

    addPerfStat(subjPerf, q.subjectId, isCorrect);
    addPerfStat(chapPerf, q.chapterId || q.chapterTitle, isCorrect);

    const key = `mcq:${q.id}`;
    if (isCorrect && !rewardedQIds.has(key)) {
      rewardedQIds.add(key);
      mcqXp += LOCAL_XP_RULES.MCQ_CORRECT;
    }
  }

  const total = input.questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  let xpEarned = 0;

  if (mcqXp > 0) {
    xpEarned += appendXp(
      progress,
      'mcq',
      mcqXp,
      `Practice Test MCQs (${score}/${total})`,
      dateKey
    );
  }

  const testBonusesToday = (progress.xpTransactions || []).filter(
    (t) => t.source === 'chapter-test' && t.dateKey === dateKey
  ).length;
  if (testBonusesToday < 3) {
    xpEarned += appendXp(
      progress,
      'chapter-test',
      LOCAL_XP_RULES.CHAPTER_OR_TEST_COMPLETE,
      `Completed Practice Test: ${input.title}`,
      dateKey
    );
  }

  if (percentage === 100) {
    const perfectBonusKey = `perfect-test:${dateKey}:${input.subjectId}`;
    if (!rewardedQIds.has(perfectBonusKey)) {
      rewardedQIds.add(perfectBonusKey);
      xpEarned += appendXp(
        progress,
        'perfect-quiz',
        LOCAL_XP_RULES.PERFECT_QUIZ_BONUS,
        `100% Perfect Practice Test Bonus (${input.title})`,
        dateKey
      );
    }
  }

  progress.subjectPerformance = subjPerf;
  progress.chapterPerformance = chapPerf;
  progress.xpRewardedQuestionIds = Array.from(rewardedQIds);
  recordLocalActiveDate(progress, dateKey);

  const attempt = {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: input.title.slice(0, 140),
    subjectId: input.subjectId || 'all',
    score,
    total,
    percentage,
    completedAt: Date.now(),
  };

  progress.testAttempts = [attempt, ...(progress.testAttempts || [])].slice(0, 30);
  const newlyUnlockedBadges = evaluateLocalBadges(progress, content);

  return {
    nextProgress: progress,
    attempt,
    xpEarned,
    newlyUnlockedBadges,
  };
}

export function applyLocalChapterCompletion(
  prevProgress: SscStudentProgress,
  content: PlatformContent,
  chapterId: string
): {
  nextProgress: SscStudentProgress;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const progress = cloneProgress(prevProgress);
  const exists = progress.completedChapterIds.includes(chapterId);
  if (exists) {
    progress.completedChapterIds = progress.completedChapterIds.filter((id) => id !== chapterId);
    return { nextProgress: progress, newlyUnlockedBadges: [] };
  }

  progress.completedChapterIds = [...progress.completedChapterIds, chapterId];
  const rewardedIds = new Set(progress.xpRewardedQuestionIds || []);
  const rewardKey = `chapter:${chapterId}`;
  const dateKey = getLocalTodayDateKey();
  if (!rewardedIds.has(rewardKey)) {
    rewardedIds.add(rewardKey);
    appendXp(
      progress,
      'chapter-test',
      LOCAL_XP_RULES.CHAPTER_OR_TEST_COMPLETE,
      'Completed SSC Chapter',
      dateKey
    );
  }
  progress.xpRewardedQuestionIds = Array.from(rewardedIds);
  recordLocalActiveDate(progress, dateKey);
  const newlyUnlockedBadges = evaluateLocalBadges(progress, content);

  return { nextProgress: progress, newlyUnlockedBadges };
}
