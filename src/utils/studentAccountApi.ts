import type {
  AchievementDefinition,
  BrainChallengeCategory,
  DailyChallengeActivityItem,
  DailyQuizAttempt,
  DifficultyLevel,
  LeaderboardEntry,
  MysteryAttemptRecord,
  QuizBattleRoom,
  SpeedTestAttempt,
  SscStudentProgress,
  SscSubjectId,
  StudentStatsSummary,
} from '../types/ssc';
import {
  getBrowserLeaderboardAlias,
  getOrCreateBrowserPlayerId,
} from './localGamification';

export interface TodayChallengesPayload {
  dateKey: string;
  dailyQuiz: {
    dateKey: string;
    title: string;
    questions: {
      id: string;
      subjectId: SscSubjectId;
      chapterTitle: string;
      difficulty: DifficultyLevel;
      categoryTag?: string;
      question: string;
      options: string[];
    }[];
  };
  dailyChallenge: {
    dateKey: string;
    activities: Omit<DailyChallengeActivityItem, 'correctIndex' | 'explanation'>[];
  };
  mysteryQuestion: {
    id: string;
    dateKey: string;
    subjectId: SscSubjectId;
    subjectLabel: string;
    question: string;
    options: [string, string, string, string];
  };
  achievementDefinitions: AchievementDefinition[];
}

export interface BrainPuzzlePublic {
  id: string;
  category: BrainChallengeCategory;
  difficulty: DifficultyLevel;
  title: string;
  instructions: string;
  prompt: string;
  memorySequence?: string;
  options: [string, string, string, string];
}

export interface SpeedChallengeStartPayload {
  challengeToken: string;
  difficulty: DifficultyLevel;
  durationSeconds: number;
  questions: {
    id: string;
    topic: string;
    prompt: string;
  }[];
}

export interface BattleQuestionPublic {
  id: string;
  subjectId: SscSubjectId;
  chapterTitle: string;
  difficulty: DifficultyLevel;
  question: string;
  options: string[];
  correctOptionIndex?: number;
  solution?: string;
}

export interface BattleRoomPayload {
  room: QuizBattleRoom;
  questions: BattleQuestionPublic[];
  ephemeralNotice?: string;
}

export interface LeaderboardPayload {
  period: 'weekly' | 'monthly' | 'overall';
  sortBy: 'xp' | 'quiz' | 'challenge';
  totalStudents: number;
  currentUserRank: number | null;
  entries: LeaderboardEntry[];
}

function getBaseHeaders(includeJson = true): Record<string, string> {
  const playerId = getOrCreateBrowserPlayerId();
  const playerAlias = getBrowserLeaderboardAlias();
  return {
    ...(includeJson ? { 'Content-Type': 'application/json' } : {}),
    'X-Requested-With': 'StudySprint',
    'X-Player-Id': playerId,
    'X-Player-Alias': playerAlias,
  };
}

async function parseApiResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Request failed. Please try again.');
  }
  return data;
}

export async function fetchTodayChallenges(): Promise<TodayChallengesPayload> {
  const res = await fetch('/api/challenges/today', {
    method: 'GET',
    headers: getBaseHeaders(false),
  });
  return parseApiResponse<TodayChallengesPayload>(res);
}

export async function submitDailyQuiz(input: {
  answers: Record<string, number>;
  timeSpentSeconds: number;
}): Promise<{
  attempt: DailyQuizAttempt;
  breakdown: {
    questionId: string;
    selectedIndex: number | null;
    correctIndex: number;
    correct: boolean;
    explanation: string;
  }[];
}> {
  const res = await fetch('/api/challenges/daily-quiz/submit', {
    method: 'POST',
    headers: getBaseHeaders(true),
    body: JSON.stringify(input),
  });
  return parseApiResponse(res);
}

export async function submitDailyChallengeActivity(input: {
  activityIndex: number;
  selectedIndex: number;
}): Promise<{
  correct: boolean;
  correctIndex: number;
  explanation: string;
}> {
  const res = await fetch('/api/challenges/daily-challenge/answer', {
    method: 'POST',
    headers: getBaseHeaders(true),
    body: JSON.stringify(input),
  });
  return parseApiResponse(res);
}

export async function submitMysteryQuestion(selectedIndex: number): Promise<{
  attempt: MysteryAttemptRecord;
  correctIndex: number;
  explanation: string;
}> {
  const res = await fetch('/api/challenges/mystery/submit', {
    method: 'POST',
    headers: getBaseHeaders(true),
    body: JSON.stringify({ selectedIndex }),
  });
  return parseApiResponse(res);
}

export async function fetchBrainChallenges(): Promise<{ puzzles: BrainPuzzlePublic[] }> {
  const res = await fetch('/api/challenges/brain', {
    method: 'GET',
    headers: getBaseHeaders(false),
  });
  return parseApiResponse(res);
}

export async function submitBrainChallenge(input: {
  questionId: string;
  selectedIndex: number;
}): Promise<{
  correct: boolean;
  correctIndex: number;
  explanation: string;
}> {
  const res = await fetch('/api/challenges/brain/submit', {
    method: 'POST',
    headers: getBaseHeaders(true),
    body: JSON.stringify(input),
  });
  return parseApiResponse(res);
}

export async function startMathsSpeedChallenge(
  difficulty: DifficultyLevel
): Promise<SpeedChallengeStartPayload> {
  const res = await fetch('/api/challenges/speed/start', {
    method: 'POST',
    headers: getBaseHeaders(true),
    body: JSON.stringify({ difficulty }),
  });
  return parseApiResponse<SpeedChallengeStartPayload>(res);
}

export async function submitMathsSpeedChallenge(input: {
  challengeToken: string;
  responses: { questionId: string; userAnswer: number | null }[];
  timeTakenSeconds: number;
}): Promise<{
  attempt: SpeedTestAttempt;
}> {
  const res = await fetch('/api/challenges/speed/submit', {
    method: 'POST',
    headers: getBaseHeaders(true),
    body: JSON.stringify(input),
  });
  return parseApiResponse(res);
}

export async function fetchMyBattles(): Promise<{
  rooms: QuizBattleRoom[];
}> {
  const res = await fetch('/api/battles', {
    method: 'GET',
    headers: getBaseHeaders(false),
  });
  return parseApiResponse(res);
}

export async function createBattleRoom(input: {
  subjectId: string;
  difficulty: DifficultyLevel | 'All';
  durationSeconds: number;
}): Promise<BattleRoomPayload> {
  const res = await fetch('/api/battles/create', {
    method: 'POST',
    headers: getBaseHeaders(true),
    body: JSON.stringify(input),
  });
  return parseApiResponse<BattleRoomPayload>(res);
}

export async function joinBattleRoom(code: string): Promise<BattleRoomPayload> {
  const res = await fetch('/api/battles/join', {
    method: 'POST',
    headers: getBaseHeaders(true),
    body: JSON.stringify({ code }),
  });
  return parseApiResponse<BattleRoomPayload>(res);
}

export async function fetchBattleRoom(code: string): Promise<BattleRoomPayload> {
  const res = await fetch(`/api/battles/${encodeURIComponent(code)}`, {
    method: 'GET',
    headers: getBaseHeaders(false),
  });
  return parseApiResponse<BattleRoomPayload>(res);
}

export async function submitBattleRoomAnswers(
  code: string,
  answers: Record<string, number>,
  timeTakenSeconds: number
): Promise<BattleRoomPayload> {
  const res = await fetch(`/api/battles/${encodeURIComponent(code)}/submit`, {
    method: 'POST',
    headers: getBaseHeaders(true),
    body: JSON.stringify({ answers, timeTakenSeconds }),
  });
  return parseApiResponse<BattleRoomPayload>(res);
}

export async function syncAnonymousLeaderboardScore(
  stats: StudentStatsSummary,
  sscProgress: SscStudentProgress
): Promise<void> {
  const res = await fetch('/api/leaderboard/sync', {
    method: 'POST',
    headers: getBaseHeaders(true),
    body: JSON.stringify({
      anonymous: Boolean(sscProgress.leaderboardAnonymous),
      totalXp: stats.totalXp,
      quizzesCompleted: stats.quizzesCompleted + stats.examsAttempted,
      accuracyPct: stats.accuracyPct,
      challengesCompleted:
        Object.values(sscProgress.dailyChallengeProgress || {}).filter((r) => r.completedAll)
          .length +
        (sscProgress.brainChallengeHistory || []).filter((b) => b.correct).length +
        (sscProgress.speedTestHistory || []).length,
      xpTransactions: (sscProgress.xpTransactions || []).slice(0, 60),
    }),
  });
  if (!res.ok) {
    throw new Error('Could not sync leaderboard score.');
  }
}

export async function fetchLeaderboard(
  period: 'weekly' | 'monthly' | 'overall',
  sortBy: 'xp' | 'quiz' | 'challenge'
): Promise<LeaderboardPayload> {
  const res = await fetch(
    `/api/leaderboard?period=${encodeURIComponent(period)}&sort=${encodeURIComponent(sortBy)}`,
    {
      method: 'GET',
      headers: getBaseHeaders(false),
    }
  );
  return parseApiResponse<LeaderboardPayload>(res);
}
