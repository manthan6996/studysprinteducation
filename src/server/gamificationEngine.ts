import crypto from 'node:crypto';
import {
  BRAIN_CHALLENGE_BANK,
  DAILY_CHALLENGE_POOL,
  DEFAULT_ACHIEVEMENT_DEFINITIONS,
  MYSTERY_QUESTION_POOL,
  computeLevelInfo,
} from '../data/sscChallengeData.ts';
import type {
  AchievementDefinition,
  AchievementId,
  BadgeUnlockRecord,
  BrainChallengeAttempt,
  BrainChallengeItem,
  DailyChallengeActivityItem,
  DailyChallengeProgressRecord,
  DailyQuizAttempt,
  DifficultyLevel,
  LeaderboardEntry,
  MysteryAttemptRecord,
  MysteryQuestionConfig,
  PlatformContent,
  QuestionBankItem,
  SpeedTestAttempt,
  SscStudentProgress,
  SscSubjectId,
  StudentStatsSummary,
  SubjectPerformanceStat,
  XpTransaction,
} from '../types/ssc.ts';
import type { StudySession } from '../types/study.ts';
import { sanitizeStudentProgressRecord } from '../utils/studentProgressSanitizer.ts';

const ALL_SSC_SUBJECT_IDS: SscSubjectId[] = [
  'english',
  'marathi',
  'hindi',
  'maths-1',
  'maths-2',
  'science-1',
  'science-2',
  'history-polsci',
  'geography',
];

export const XP_RULES = {
  MCQ_CORRECT: 10,
  PERFECT_QUIZ_BONUS: 25,
  DAILY_CHALLENGE_COMPLETE: 30,
  CHAPTER_OR_TEST_COMPLETE: 20,
  BRAIN_CHALLENGE_CORRECT: 10,
  MYSTERY_CORRECT: 10,
  SPEED_TEST_BASE: 5,
  SPEED_TEST_ACCURACY_BONUS: 10,
} as const;

export function getTodayDateKey(): string {
  try {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function dateKeyFromTimestamp(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  } catch {
    return new Date(ts).toISOString().slice(0, 10);
  }
}

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function computeStreakDays(activeDates: string[] | undefined): number {
  if (!activeDates || activeDates.length === 0) return 0;
  const dateSet = new Set(activeDates);
  const today = getTodayDateKey();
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

function recordActiveDate(progress: SscStudentProgress, dateKey: string): void {
  const existing = new Set(progress.activeDates || []);
  existing.add(dateKey);
  progress.activeDates = Array.from(existing).sort();
}

function addPerformanceStat(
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

export function awardXp(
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
    id: `xp-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    source,
    label,
    amount: cleanAmount,
    timestamp: Date.now(),
    dateKey,
  };
  progress.xpTransactions = [tx, ...(progress.xpTransactions || [])].slice(0, 120);
  return cleanAmount;
}

export function getDailyQuizForDate(
  content: PlatformContent,
  dateKey: string = getTodayDateKey()
): {
  dateKey: string;
  title: string;
  questions: QuestionBankItem[];
} {
  const mcqs = content.questions.filter(
    (q) =>
      q.kind === 'mcq' &&
      Array.isArray(q.options) &&
      q.options.length === 4 &&
      typeof q.correctOptionIndex === 'number'
  );
  const byId = new Map(mcqs.map((q) => [q.id, q]));

  const scheduled = content.scheduledDailyQuizzes?.find((s) => s.dateKey === dateKey);
  if (scheduled && scheduled.questionIds.length > 0) {
    const picked = scheduled.questionIds
      .map((id) => byId.get(id))
      .filter((q): q is QuestionBankItem => Boolean(q))
      .slice(0, 10);
    if (picked.length > 0) {
      return {
        dateKey,
        title: scheduled.title || `Scheduled Daily Quiz · ${dateKey}`,
        questions: picked,
      };
    }
  }

  const chosen: QuestionBankItem[] = [];
  const chosenIds = new Set<string>();

  // Cover all 9 SSC subjects deterministically for the dateKey
  ALL_SSC_SUBJECT_IDS.forEach((subjId, idx) => {
    const subjPool = mcqs.filter((q) => q.subjectId === subjId);
    if (subjPool.length > 0) {
      const pickIdx = deterministicHash(`${dateKey}:${subjId}:${idx}`) % subjPool.length;
      const picked = subjPool[pickIdx];
      chosen.push(picked);
      chosenIds.add(picked.id);
    }
  });

  // Add 10th bonus question from remaining MCQs
  const remaining = mcqs.filter((q) => !chosenIds.has(q.id));
  while (chosen.length < 10 && remaining.length > 0) {
    const idx = deterministicHash(`${dateKey}:bonus:${chosen.length}`) % remaining.length;
    const [picked] = remaining.splice(idx, 1);
    if (picked) {
      chosen.push(picked);
      chosenIds.add(picked.id);
    }
  }

  return {
    dateKey,
    title: `Daily 10-Question SSC Quiz · ${dateKey}`,
    questions: chosen,
  };
}

export function getDailyChallengeForDate(
  content: PlatformContent,
  dateKey: string = getTodayDateKey()
): {
  dateKey: string;
  activities: DailyChallengeActivityItem[];
} {
  const custom = content.dailyChallenges?.[dateKey];
  if (Array.isArray(custom) && custom.length === 5) {
    return { dateKey, activities: custom };
  }
  const poolIndex = deterministicHash(`daily-challenge:${dateKey}`) % DAILY_CHALLENGE_POOL.length;
  return {
    dateKey,
    activities: DAILY_CHALLENGE_POOL[poolIndex],
  };
}

export function getMysteryQuestionForDate(
  content: PlatformContent,
  dateKey: string = getTodayDateKey()
): MysteryQuestionConfig {
  const scheduled = content.mysteryQuestions?.find((m) => m.dateKey === dateKey);
  if (scheduled) return scheduled;
  const idx = deterministicHash(`mystery:${dateKey}`) % MYSTERY_QUESTION_POOL.length;
  return {
    ...MYSTERY_QUESTION_POOL[idx],
    dateKey,
  };
}

export function getAchievementDefs(content: PlatformContent): AchievementDefinition[] {
  const custom = content.achievementDefinitions;
  if (!Array.isArray(custom) || custom.length === 0) {
    return DEFAULT_ACHIEVEMENT_DEFINITIONS;
  }
  return custom;
}

export function evaluateAndUnlockBadges(
  progress: SscStudentProgress,
  content: PlatformContent
): BadgeUnlockRecord[] {
  const defs = getAchievementDefs(content);
  const unlockedMap = new Map<AchievementId, BadgeUnlockRecord>();
  for (const b of progress.unlockedBadges || []) {
    unlockedMap.set(b.id, b);
  }

  const dailyQuizzes = progress.dailyQuizHistory || [];
  const testAttempts = progress.testAttempts || [];
  const totalQuizzes = dailyQuizzes.length + testAttempts.length;

  let totalAnswered = 0;
  let totalCorrect = 0;
  const subjPerf = progress.subjectPerformance || {};
  for (const stat of Object.values(subjPerf)) {
    totalAnswered += stat.answered;
    totalCorrect += stat.correct;
  }
  // Fallback in case older accounts had testAttempts without subjectPerformance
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

  const streakDays = computeStreakDays(progress.activeDates);
  const completedDailyChallengesCount = Object.values(
    progress.dailyChallengeProgress || {}
  ).filter((r) => r.completedAll).length;

  const now = Date.now();
  const newlyUnlocked: BadgeUnlockRecord[] = [];

  for (const def of defs) {
    if (!def.enabled || unlockedMap.has(def.id)) continue;
    let earned = false;
    switch (def.id) {
      case 'first-step':
        earned = totalQuizzes >= def.targetValue;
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
        earned = streakDays >= def.targetValue;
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
    }
  }

  progress.unlockedBadges = Array.from(unlockedMap.values());
  return newlyUnlocked;
}

export function computeFullStudentStats(
  account: {
    sessions: StudySession[];
    weeklyGoalHours: number;
    sscProgress: SscStudentProgress;
  },
  content: PlatformContent
): StudentStatsSummary {
  const { progress } = sanitizeStudentProgressRecord(
    account.sscProgress,
    account.sessions.length
  );

  const totalMinutes = account.sessions.reduce((sum, s) => sum + s.minutes, 0);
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
  const todayKey = getTodayDateKey();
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

  const streakDays = computeStreakDays(progress.activeDates);
  const level = computeLevelInfo(totalXp);

  // Sync badges deterministically on read so newly satisfied conditions reflect immediately
  const defs = getAchievementDefs(content);
  const enabledBadgeIds = new Set(defs.filter((d) => d.enabled).map((d) => d.id));
  const achievements = (progress.unlockedBadges || []).filter((b) =>
    enabledBadgeIds.has(b.id)
  ).length;

  return {
    studyHours,
    totalScore,
    completedChapters,
    learningProgressPct,
    quizzesCompleted,
    examsAttempted: progress.testAttempts.length,
    averageMarksPct,
    achievements,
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

export function gradeDailyQuizSubmission(
  progress: SscStudentProgress,
  content: PlatformContent,
  dateKey: string,
  answers: Record<string, number>,
  timeSpentSeconds: number
): {
  attempt: DailyQuizAttempt;
  breakdown: {
    questionId: string;
    selectedIndex: number | null;
    correctIndex: number;
    correct: boolean;
    explanation: string;
  }[];
  alreadyRewardedToday: boolean;
  xpEarned: number;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const dailyQuiz = getDailyQuizForDate(content, dateKey);
  const alreadyRewardedToday = (progress.dailyQuizHistory || []).some(
    (a) => a.dateKey === dateKey && a.rewardClaimed
  );

  const subjPerf = { ...(progress.subjectPerformance || {}) };
  const chapPerf = { ...(progress.chapterPerformance || {}) };
  const rewardedQIds = new Set(progress.xpRewardedQuestionIds || []);

  let score = 0;
  let xpEarned = 0;

  const breakdown = dailyQuiz.questions.map((q) => {
    const selectedRaw = answers[q.id];
    const selectedIndex =
      typeof selectedRaw === 'number' && Number.isInteger(selectedRaw) && selectedRaw >= 0 && selectedRaw <= 3
        ? selectedRaw
        : null;
    const correctIndex = typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : 0;
    const correct = selectedIndex === correctIndex;
    if (correct) score += 1;

    if (!alreadyRewardedToday && selectedIndex !== null) {
      addPerformanceStat(subjPerf, q.subjectId, correct);
      if (q.chapterId) addPerformanceStat(chapPerf, q.chapterId, correct);

      const dqRewardKey = `dq:${dateKey}:${q.id}`;
      if (correct && !rewardedQIds.has(dqRewardKey)) {
        rewardedQIds.add(dqRewardKey);
        xpEarned += XP_RULES.MCQ_CORRECT;
      }
    }

    return {
      questionId: q.id,
      selectedIndex,
      correctIndex,
      correct,
      explanation: q.solution,
    };
  });

  const total = dailyQuiz.questions.length;
  const accuracyPct = total > 0 ? Math.round((score / total) * 100) : 0;

  if (!alreadyRewardedToday) {
    if (xpEarned > 0) {
      awardXp(progress, 'mcq', xpEarned, `Daily Quiz correct answers (${score}/${total})`, dateKey);
    }
    if (total > 0 && score === total) {
      awardXp(
        progress,
        'perfect-quiz',
        XP_RULES.PERFECT_QUIZ_BONUS,
        '100% Perfect Daily Quiz Bonus',
        dateKey
      );
      xpEarned += XP_RULES.PERFECT_QUIZ_BONUS;
    }
  }

  progress.subjectPerformance = subjPerf;
  progress.chapterPerformance = chapPerf;
  progress.xpRewardedQuestionIds = Array.from(rewardedQIds);
  recordActiveDate(progress, dateKey);

  const attempt: DailyQuizAttempt = {
    id: `dq-att-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    dateKey,
    score,
    total,
    accuracyPct,
    timeSpentSeconds: Math.max(1, Math.min(3600, Math.floor(timeSpentSeconds) || 1)),
    xpEarned,
    rewardClaimed: !alreadyRewardedToday,
    answers,
    questionIds: dailyQuiz.questions.map((q) => q.id),
    completedAt: Date.now(),
  };

  progress.dailyQuizHistory = [attempt, ...(progress.dailyQuizHistory || [])].slice(0, 60);
  const newlyUnlockedBadges = evaluateAndUnlockBadges(progress, content);

  return {
    attempt,
    breakdown,
    alreadyRewardedToday,
    xpEarned,
    newlyUnlockedBadges,
  };
}

export function gradeDailyChallengeActivity(
  progress: SscStudentProgress,
  content: PlatformContent,
  dateKey: string,
  activityIndex: number,
  selectedIndex: number
): {
  record: DailyChallengeProgressRecord;
  correct: boolean;
  correctIndex: number;
  explanation: string;
  xpEarned: number;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const { activities } = getDailyChallengeForDate(content, dateKey);
  const activity = activities[activityIndex];
  if (!activity) {
    throw new Error('Invalid daily challenge activity.');
  }

  const allRecords = { ...(progress.dailyChallengeProgress || {}) };
  const prev: DailyChallengeProgressRecord = allRecords[dateKey] || {
    dateKey,
    completedIndices: [],
    selectedAnswers: {},
    correctIndices: [],
    completedAll: false,
    rewardClaimed: false,
  };

  const correct = selectedIndex === activity.correctIndex;
  const alreadyCompletedThisActivity = prev.completedIndices.includes(activityIndex);

  let xpEarned = 0;
  if (!alreadyCompletedThisActivity) {
    const subjPerf = { ...(progress.subjectPerformance || {}) };
    const mappedSubject =
      activity.type === 'maths'
        ? 'maths-1'
        : activity.type === 'science'
          ? 'science-1'
          : activity.type === 'language'
            ? 'english'
            : activity.type === 'gk'
              ? 'history-polsci'
              : 'maths-2';
    addPerformanceStat(subjPerf, mappedSubject, correct);
    progress.subjectPerformance = subjPerf;

    if (correct) {
      xpEarned += awardXp(
        progress,
        'mcq',
        XP_RULES.MCQ_CORRECT,
        `Daily Challenge: ${activity.subjectLabel}`,
        dateKey
      );
    }
  }

  const nextCompleted = Array.from(new Set([...prev.completedIndices, activityIndex])).sort(
    (a, b) => a - b
  );
  const nextCorrect = correct
    ? Array.from(new Set([...prev.correctIndices, activityIndex])).sort((a, b) => a - b)
    : prev.correctIndices;
  const nextCompletedAll = nextCompleted.length >= 5;

  let nextRewardClaimed = prev.rewardClaimed;
  if (nextCompletedAll && !prev.rewardClaimed) {
    xpEarned += awardXp(
      progress,
      'daily-challenge',
      XP_RULES.DAILY_CHALLENGE_COMPLETE,
      `Completed All 5 Daily Challenge Activities (${dateKey})`,
      dateKey
    );
    nextRewardClaimed = true;
  }

  const updatedRecord: DailyChallengeProgressRecord = {
    dateKey,
    completedIndices: nextCompleted,
    selectedAnswers: {
      ...prev.selectedAnswers,
      [String(activityIndex)]: selectedIndex,
    },
    correctIndices: nextCorrect,
    completedAll: nextCompletedAll,
    rewardClaimed: nextRewardClaimed,
    completedAt: nextCompletedAll ? prev.completedAt || Date.now() : undefined,
  };

  allRecords[dateKey] = updatedRecord;
  progress.dailyChallengeProgress = allRecords;
  recordActiveDate(progress, dateKey);

  const newlyUnlockedBadges = evaluateAndUnlockBadges(progress, content);
  return {
    record: updatedRecord,
    correct,
    correctIndex: activity.correctIndex,
    explanation: activity.explanation,
    xpEarned,
    newlyUnlockedBadges,
  };
}

export function gradeMysterySubmission(
  progress: SscStudentProgress,
  content: PlatformContent,
  dateKey: string,
  selectedIndex: number
): {
  attempt: MysteryAttemptRecord;
  correctIndex: number;
  explanation: string;
  alreadyAttemptedToday: boolean;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const mystery = getMysteryQuestionForDate(content, dateKey);
  const existing = progress.mysteryAttempts?.[dateKey];
  if (existing) {
    return {
      attempt: existing,
      correctIndex: mystery.correctIndex,
      explanation: mystery.explanation,
      alreadyAttemptedToday: true,
      newlyUnlockedBadges: [],
    };
  }

  const correct = selectedIndex === mystery.correctIndex;
  const subjPerf = { ...(progress.subjectPerformance || {}) };
  addPerformanceStat(subjPerf, mystery.subjectId, correct);
  progress.subjectPerformance = subjPerf;

  let xpEarned = 0;
  if (correct) {
    xpEarned = awardXp(
      progress,
      'mystery-question',
      XP_RULES.MYSTERY_CORRECT,
      `Solved Daily Mystery Question (${mystery.subjectLabel})`,
      dateKey
    );
  }

  const attempt: MysteryAttemptRecord = {
    dateKey,
    questionId: mystery.id,
    selectedIndex,
    correct,
    xpEarned,
    completedAt: Date.now(),
  };

  progress.mysteryAttempts = {
    ...(progress.mysteryAttempts || {}),
    [dateKey]: attempt,
  };
  recordActiveDate(progress, dateKey);
  const newlyUnlockedBadges = evaluateAndUnlockBadges(progress, content);

  return {
    attempt,
    correctIndex: mystery.correctIndex,
    explanation: mystery.explanation,
    alreadyAttemptedToday: false,
    newlyUnlockedBadges,
  };
}

export function gradeBrainChallengeSubmission(
  progress: SscStudentProgress,
  content: PlatformContent,
  questionId: string,
  selectedIndex: number
): {
  attempt: BrainChallengeAttempt;
  correct: boolean;
  correctIndex: number;
  explanation: string;
  xpEarned: number;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const puzzle: BrainChallengeItem | undefined = BRAIN_CHALLENGE_BANK.find(
    (b) => b.id === questionId
  );
  if (!puzzle) {
    throw new Error('Brain Challenge puzzle not found.');
  }

  const correct = selectedIndex === puzzle.correctIndex;
  const rewardedIds = new Set(progress.brainRewardedIds || []);
  const dateKey = getTodayDateKey();

  const subjPerf = { ...(progress.subjectPerformance || {}) };
  if (puzzle.category === 'Mathematical Reasoning') {
    addPerformanceStat(subjPerf, 'maths-1', correct);
  } else if (puzzle.category === 'Science Puzzles') {
    addPerformanceStat(subjPerf, 'science-1', correct);
  } else if (puzzle.category === 'English Vocabulary') {
    addPerformanceStat(subjPerf, 'english', correct);
  }
  progress.subjectPerformance = subjPerf;

  let xpEarned = 0;
  if (correct && !rewardedIds.has(puzzle.id)) {
    rewardedIds.add(puzzle.id);
    xpEarned = awardXp(
      progress,
      'brain-challenge',
      XP_RULES.BRAIN_CHALLENGE_CORRECT,
      `Brain Challenge: ${puzzle.title}`,
      dateKey
    );
  }

  progress.brainRewardedIds = Array.from(rewardedIds);
  const attempt: BrainChallengeAttempt = {
    id: `bc-att-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    questionId: puzzle.id,
    category: puzzle.category,
    difficulty: puzzle.difficulty,
    selectedIndex,
    correct,
    xpEarned,
    completedAt: Date.now(),
  };

  progress.brainChallengeHistory = [attempt, ...(progress.brainChallengeHistory || [])].slice(
    0,
    80
  );
  recordActiveDate(progress, dateKey);
  const newlyUnlockedBadges = evaluateAndUnlockBadges(progress, content);

  return {
    attempt,
    correct,
    correctIndex: puzzle.correctIndex,
    explanation: puzzle.explanation,
    xpEarned,
    newlyUnlockedBadges,
  };
}

// --- Maths Speed Challenge Generator + HMAC Signed Verification ---

const SPEED_HMAC_SECRET =
  process.env.SPEED_TEST_SECRET || crypto.randomBytes(32).toString('hex');
const usedSpeedChallengeTokens = new Set<string>();

export type SpeedTopic =
  | 'Addition'
  | 'Subtraction'
  | 'Multiplication'
  | 'Division'
  | 'Algebra'
  | 'Geometry'
  | 'Percentage'
  | 'Equation Solving';

export interface GeneratedSpeedQuestionInternal {
  id: string;
  topic: SpeedTopic;
  prompt: string;
  answer: number;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateMathsSpeedChallengeSet(
  difficulty: DifficultyLevel,
  count = 24
): {
  challengeToken: string;
  difficulty: DifficultyLevel;
  durationSeconds: number;
  questions: { id: string; topic: SpeedTopic; prompt: string }[];
} {
  const topics: SpeedTopic[] = [
    'Addition',
    'Subtraction',
    'Multiplication',
    'Division',
    'Algebra',
    'Geometry',
    'Percentage',
    'Equation Solving',
  ];

  const internalQuestions: GeneratedSpeedQuestionInternal[] = [];
  for (let i = 0; i < count; i += 1) {
    const topic = topics[i % topics.length];
    const qId = `spd-${i + 1}`;
    const scale = difficulty === 'Easy' ? 1 : difficulty === 'Medium' ? 2 : 3;

    let prompt = '';
    let answer = 0;

    switch (topic) {
      case 'Addition': {
        const a = randInt(12 * scale, 45 * scale);
        const b = randInt(11 * scale, 39 * scale);
        prompt = `${a} + ${b} = ?`;
        answer = a + b;
        break;
      }
      case 'Subtraction': {
        const b = randInt(8 * scale, 32 * scale);
        const ans = randInt(9 * scale, 40 * scale);
        prompt = `${b + ans} − ${b} = ?`;
        answer = ans;
        break;
      }
      case 'Multiplication': {
        const a = randInt(4 + scale * 2, 9 + scale * 6);
        const b = randInt(3, 6 + scale * 3);
        prompt = `${a} × ${b} = ?`;
        answer = a * b;
        break;
      }
      case 'Division': {
        const b = randInt(2, 6 + scale * 3);
        const ans = randInt(4, 9 + scale * 6);
        prompt = `${b * ans} ÷ ${b} = ?`;
        answer = ans;
        break;
      }
      case 'Algebra': {
        const x = randInt(2, 4 + scale * 3);
        const coeff = randInt(2, 2 + scale * 2);
        const c = randInt(1, 5 * scale);
        prompt = `If x = ${x}, find ${coeff}x + ${c}`;
        answer = coeff * x + c;
        break;
      }
      case 'Geometry': {
        const mode = i % 2;
        if (mode === 0) {
          const side = randInt(4, 6 + scale * 4);
          prompt = `Perimeter of a square with side ${side} cm (in cm):`;
          answer = 4 * side;
        } else {
          const base = randInt(4, 5 + scale * 3) * 2;
          const height = randInt(3, 4 + scale * 3);
          prompt = `Area of a triangle with base ${base} and height ${height}:`;
          answer = (base * height) / 2;
        }
        break;
      }
      case 'Percentage': {
        const pctOptions = difficulty === 'Easy' ? [10, 20, 25, 50] : [10, 15, 20, 25, 30, 50];
        const pct = pctOptions[randInt(0, pctOptions.length - 1)];
        const base = randInt(2, 8 + scale * 4) * 20;
        prompt = `Find ${pct}% of ${base}`;
        answer = (pct * base) / 100;
        break;
      }
      case 'Equation Solving': {
        const x = randInt(2, 6 + scale * 4);
        const a = randInt(2, 3 + scale * 2);
        const b = randInt(1, 9 * scale);
        const rhs = a * x + b;
        prompt = `Solve for x: ${a}x + ${b} = ${rhs}`;
        answer = x;
        break;
      }
    }

    internalQuestions.push({ id: qId, topic, prompt, answer });
  }

  const payload = {
    challengeId: crypto.randomUUID(),
    difficulty,
    issuedAt: Date.now(),
    expiresAt: Date.now() + 10 * 60 * 1000,
    answers: Object.fromEntries(internalQuestions.map((q) => [q.id, q.answer])),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SPEED_HMAC_SECRET)
    .update(encoded)
    .digest('base64url');

  return {
    challengeToken: `${encoded}.${sig}`,
    difficulty,
    durationSeconds: 60,
    questions: internalQuestions.map(({ id, topic, prompt }) => ({ id, topic, prompt })),
  };
}

export function gradeSpeedChallengeSubmission(
  progress: SscStudentProgress,
  content: PlatformContent,
  input: {
    challengeToken: string;
    responses: { questionId: string; userAnswer: number | null }[];
    timeTakenSeconds: number;
  }
): {
  attempt: SpeedTestAttempt;
  personalBestScore: number;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const parts = (input.challengeToken || '').split('.');
  if (parts.length !== 2) {
    throw new Error('Invalid speed challenge session token.');
  }
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SPEED_HMAC_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    throw new Error('Speed challenge verification failed.');
  }

  const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
    challengeId: string;
    difficulty: DifficultyLevel;
    issuedAt: number;
    expiresAt: number;
    answers: Record<string, number>;
  };

  if (Date.now() > decoded.expiresAt) {
    throw new Error('This speed challenge session expired. Start a fresh 60s run.');
  }
  if (usedSpeedChallengeTokens.has(decoded.challengeId)) {
    throw new Error('This speed challenge run was already submitted.');
  }
  usedSpeedChallengeTokens.add(decoded.challengeId);

  let correctCount = 0;
  let incorrectCount = 0;
  const seenQIds = new Set<string>();

  for (const item of input.responses || []) {
    if (!item || typeof item.questionId !== 'string' || seenQIds.has(item.questionId)) continue;
    if (!(item.questionId in decoded.answers)) continue;
    seenQIds.add(item.questionId);
    if (typeof item.userAnswer === 'number' && Number.isFinite(item.userAnswer)) {
      if (Math.abs(item.userAnswer - decoded.answers[item.questionId]) < 1e-6) {
        correctCount += 1;
      } else {
        incorrectCount += 1;
      }
    }
  }

  const attempted = correctCount + incorrectCount;
  const accuracyPct = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;
  const multiplier =
    decoded.difficulty === 'Hard' ? 15 : decoded.difficulty === 'Medium' ? 12 : 10;
  const score = Math.max(0, correctCount * multiplier - incorrectCount * 2);

  const subjPerf = { ...(progress.subjectPerformance || {}) };
  for (let i = 0; i < correctCount; i += 1) addPerformanceStat(subjPerf, 'maths-1', true);
  for (let i = 0; i < incorrectCount; i += 1) addPerformanceStat(subjPerf, 'maths-1', false);
  progress.subjectPerformance = subjPerf;

  const dateKey = getTodayDateKey();
  const rewardedSpeedToday = (progress.xpTransactions || []).filter(
    (t) => t.source === 'speed-test' && t.dateKey === dateKey
  ).length;

  let xpEarned = 0;
  if (correctCount > 0 && rewardedSpeedToday < 3) {
    const earned =
      XP_RULES.SPEED_TEST_BASE +
      (accuracyPct >= 80 && correctCount >= 5 ? XP_RULES.SPEED_TEST_ACCURACY_BONUS : 0);
    xpEarned = awardXp(
      progress,
      'speed-test',
      earned,
      `Maths Speed Test (${decoded.difficulty}: ${correctCount} correct)`,
      dateKey
    );
  }

  const timeTakenSeconds = Math.max(1, Math.min(60, Math.round(input.timeTakenSeconds || 60)));
  const attempt: SpeedTestAttempt = {
    id: `spd-att-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    difficulty: decoded.difficulty,
    correctCount,
    incorrectCount,
    score,
    accuracyPct,
    timeTakenSeconds,
    xpEarned,
    completedAt: Date.now(),
  };

  progress.speedTestHistory = [attempt, ...(progress.speedTestHistory || [])].slice(0, 50);
  progress.speedTestBestScore = Math.max(progress.speedTestBestScore || 0, score);
  recordActiveDate(progress, dateKey);
  const newlyUnlockedBadges = evaluateAndUnlockBadges(progress, content);

  return {
    attempt,
    personalBestScore: progress.speedTestBestScore,
    newlyUnlockedBadges,
  };
}

export function gradePracticeTestSubmission(
  progress: SscStudentProgress,
  content: PlatformContent,
  input: {
    title: string;
    subjectId: string;
    questionIds: string[];
    answers: Record<string, number>;
  }
): {
  attempt: SscStudentProgress['testAttempts'][number];
  xpEarned: number;
  newlyUnlockedBadges: BadgeUnlockRecord[];
} {
  const byId = new Map(content.questions.map((q) => [q.id, q]));
  const selectedQuestions = (input.questionIds || [])
    .map((id) => byId.get(id))
    .filter((q): q is QuestionBankItem => q !== undefined && q.kind === 'mcq');

  if (selectedQuestions.length === 0) {
    throw new Error('No valid MCQ questions found for practice test grading.');
  }

  const dateKey = getTodayDateKey();
  const rewardedQIds = new Set(progress.xpRewardedQuestionIds || []);
  const subjPerf = { ...(progress.subjectPerformance || {}) };
  const chapPerf = { ...(progress.chapterPerformance || {}) };

  let score = 0;
  let mcqXp = 0;

  for (const q of selectedQuestions) {
    const picked = input.answers?.[q.id];
    const isCorrect =
      typeof picked === 'number' && picked === q.correctOptionIndex;
    if (isCorrect) score += 1;

    addPerformanceStat(subjPerf, q.subjectId, isCorrect);
    addPerformanceStat(chapPerf, q.chapterId || q.chapterTitle, isCorrect);

    const key = `mcq:${q.id}`;
    if (isCorrect && !rewardedQIds.has(key)) {
      rewardedQIds.add(key);
      mcqXp += XP_RULES.MCQ_CORRECT;
    }
  }

  const total = selectedQuestions.length;
  const percentage = Math.round((score / total) * 100);
  let xpEarned = 0;

  if (mcqXp > 0) {
    xpEarned += awardXp(
      progress,
      'mcq',
      mcqXp,
      `Practice Test MCQs (${score}/${total})`,
      dateKey
    );
  }

  // +20 XP for completing a practice test (up to 3 test-completion rewards per day to stay balanced)
  const testBonusesToday = (progress.xpTransactions || []).filter(
    (t) => t.source === 'chapter-test' && t.dateKey === dateKey
  ).length;
  if (testBonusesToday < 3) {
    xpEarned += awardXp(
      progress,
      'chapter-test',
      XP_RULES.CHAPTER_OR_TEST_COMPLETE,
      `Completed Practice Test: ${input.title}`,
      dateKey
    );
  }

  if (percentage === 100) {
    const perfectBonusKey = `perfect-test:${dateKey}:${input.subjectId}`;
    if (!rewardedQIds.has(perfectBonusKey)) {
      rewardedQIds.add(perfectBonusKey);
      xpEarned += awardXp(
        progress,
        'perfect-quiz',
        XP_RULES.PERFECT_QUIZ_BONUS,
        `100% Perfect Practice Test Bonus (${input.title})`,
        dateKey
      );
    }
  }

  progress.subjectPerformance = subjPerf;
  progress.chapterPerformance = chapPerf;
  progress.xpRewardedQuestionIds = Array.from(rewardedQIds);
  recordActiveDate(progress, dateKey);

  const attempt = {
    id: `att-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    title: input.title.slice(0, 140),
    subjectId: input.subjectId || 'all',
    score,
    total,
    percentage,
    completedAt: Date.now(),
  };

  progress.testAttempts = [attempt, ...(progress.testAttempts || [])].slice(0, 30);
  const newlyUnlockedBadges = evaluateAndUnlockBadges(progress, content);

  return {
    attempt,
    xpEarned,
    newlyUnlockedBadges,
  };
}

export function awardNewChapterCompletions(
  progress: SscStudentProgress,
  content: PlatformContent,
  nextCompletedChapterIds: string[]
): void {
  const validChapterIds = new Set(
    content.subjects.flatMap((s) => s.chapters.map((c) => c.id))
  );
  const rewardedIds = new Set(progress.xpRewardedQuestionIds || []);
  const dateKey = getTodayDateKey();

  let awarded = 0;
  for (const chId of nextCompletedChapterIds) {
    if (!validChapterIds.has(chId)) continue;
    const rewardKey = `chapter:${chId}`;
    if (!rewardedIds.has(rewardKey)) {
      rewardedIds.add(rewardKey);
      awardXp(
        progress,
        'chapter-test',
        XP_RULES.CHAPTER_OR_TEST_COMPLETE,
        `Completed SSC Chapter`,
        dateKey
      );
      awarded += 1;
    }
  }

  progress.xpRewardedQuestionIds = Array.from(rewardedIds);
  if (awarded > 0) {
    recordActiveDate(progress, dateKey);
  }
  evaluateAndUnlockBadges(progress, content);
}

export function buildLeaderboard(
  accounts: {
    id: string;
    name: string;
    sessions: StudySession[];
    weeklyGoalHours: number;
    sscProgress: SscStudentProgress;
  }[],
  content: PlatformContent,
  viewerId: string | null,
  period: 'weekly' | 'monthly' | 'overall' = 'overall',
  sortBy: 'xp' | 'quiz' | 'challenge' = 'xp'
): LeaderboardEntry[] {
  const todayKey = getTodayDateKey();
  const cutoffDateKey =
    period === 'weekly'
      ? shiftDateKey(todayKey, -6)
      : period === 'monthly'
        ? shiftDateKey(todayKey, -29)
        : '';

  const previousCutoff =
    period === 'weekly' ? shiftDateKey(todayKey, -1) : '';

  const rows = accounts.map((acc) => {
    const stats = computeFullStudentStats(acc, content);
    const prog = acc.sscProgress;
    const periodXp = cutoffDateKey
      ? (prog.xpTransactions || [])
          .filter((tx) => tx.dateKey >= cutoffDateKey)
          .reduce((sum, tx) => sum + tx.amount, 0)
      : stats.totalXp;

    const prevTotalXp =
      previousCutoff
        ? (prog.xpTransactions || [])
            .filter((tx) => tx.dateKey <= previousCutoff)
            .reduce((sum, tx) => sum + tx.amount, 0)
        : stats.totalXp;

    const challengesCompleted =
      Object.values(prog.dailyChallengeProgress || {}).filter((r) => r.completedAll).length +
      (prog.brainChallengeHistory || []).filter((b) => b.correct).length +
      (prog.speedTestHistory || []).length;

    const anonTag = acc.id.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || 'SSC';
    const isAnon = Boolean(prog.leaderboardAnonymous);
    const publicName = isAnon
      ? `SSC Scholar #${anonTag}`
      : formatLeaderboardDisplayName(acc.name);

    return {
      id: acc.id,
      displayName: publicName,
      isCurrentUser: viewerId === acc.id,
      totalXp: stats.totalXp,
      periodXp,
      prevTotalXp,
      level: stats.level.level,
      levelName: stats.level.name,
      quizzesCompleted: stats.quizzesCompleted + stats.examsAttempted,
      accuracyPct: stats.accuracyPct,
      challengesCompleted,
    };
  });

  // Compute previous day overall rank to produce honest rankDelta
  const prevRanked = [...rows].sort((a, b) => b.prevTotalXp - a.prevTotalXp);
  const prevRankMap = new Map(prevRanked.map((r, i) => [r.id, i + 1]));

  const sorted = [...rows].sort((a, b) => {
    if (sortBy === 'quiz') {
      if (b.accuracyPct !== a.accuracyPct) return b.accuracyPct - a.accuracyPct;
      if (b.quizzesCompleted !== a.quizzesCompleted) return b.quizzesCompleted - a.quizzesCompleted;
      return b.totalXp - a.totalXp;
    }
    if (sortBy === 'challenge') {
      if (b.challengesCompleted !== a.challengesCompleted) {
        return b.challengesCompleted - a.challengesCompleted;
      }
      return b.totalXp - a.totalXp;
    }
    if (period !== 'overall') {
      if (b.periodXp !== a.periodXp) return b.periodXp - a.periodXp;
    }
    if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
    return b.accuracyPct - a.accuracyPct;
  });

  return sorted.map((row, idx) => {
    const rank = idx + 1;
    const prevRank = prevRankMap.get(row.id) ?? rank;
    return {
      rank,
      displayName: row.displayName,
      isCurrentUser: row.isCurrentUser,
      totalXp: row.totalXp,
      level: row.level,
      levelName: row.levelName,
      quizzesCompleted: row.quizzesCompleted,
      accuracyPct: row.accuracyPct,
      challengesCompleted: row.challengesCompleted,
      periodXp: row.periodXp,
      rankDelta: row.prevTotalXp === 0 && row.totalXp === 0 ? 0 : prevRank - rank,
    };
  });
}

function formatLeaderboardDisplayName(rawName: string): string {
  const parts = rawName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SSC Student';
  if (parts.length === 1) return parts[0].slice(0, 24);
  const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
  return `${parts[0].slice(0, 18)} ${lastInitial}.`;
}
