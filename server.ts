import 'dotenv/config';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import {
  BRAIN_CHALLENGE_BANK,
  DEFAULT_ACHIEVEMENT_DEFINITIONS,
} from './src/data/sscChallengeData.ts';
import { INITIAL_PLATFORM_CONTENT } from './src/data/sscSeedData.ts';
import type {
  AchievementDefinition,
  DailyChallengeActivityItem,
  DailyEducationalUpdates,
  DifficultyLevel,
  MysteryQuestionConfig,
  PlatformAnnouncement,
  PlatformContent,
  QuestionBankItem,
  QuestionCategoryTag,
  SamplePaper,
  SscChapter,
  SscSubject,
  VideoTutorial,
} from './src/types/ssc.ts';
import { extractYouTubeId, sanitizeExternalHttpUrl } from './src/utils/youtube.ts';
import { computeLevelInfo } from './src/data/sscChallengeData.ts';
import {
  generateMathsSpeedChallengeSet,
  getAchievementDefs,
  getDailyChallengeForDate,
  getDailyQuizForDate,
  getMysteryQuestionForDate,
  getTodayDateKey,
  gradeSpeedChallengeSubmission,
} from './src/server/gamificationEngine.ts';
import { createQuizBattleStore } from './src/server/quizBattleStore.ts';

const PORT = Number(process.env.PORT) || 3000;
const REPO_DATA_DIR = path.resolve(process.cwd(), 'data');
const IS_VERCEL = Boolean(process.env.VERCEL);

function resolveWritableDataDir(): string {
  if (IS_VERCEL) {
    return path.resolve(os.tmpdir(), 'studysprint-data');
  }
  try {
    fs.mkdirSync(REPO_DATA_DIR, { recursive: true });
    fs.accessSync(REPO_DATA_DIR, fs.constants.W_OK);
    return REPO_DATA_DIR;
  } catch {
    return path.resolve(os.tmpdir(), 'studysprint-data');
  }
}

const DATA_DIR = resolveWritableDataDir();
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'platform-store.json');
const READONLY_SEED_STORE_PATH = path.resolve(REPO_DATA_DIR, 'platform-store.json');

interface PersistedStore {
  content: PlatformContent;
}

const VERIFIED_SAMPLE_TUTORIALS: Omit<VideoTutorial, 'createdAt'>[] = [
  {
    id: 'sample-vid-maths1-ch1',
    subjectId: 'maths-1',
    chapterId: 'm1-1',
    chapterTitle: '1. Linear Equations in Two Variables',
    title: 'Linear Equations in Two Variables — Practice Set 1.1 (Class 10 Algebra)',
    youtubeUrl: 'https://www.youtube.com/watch?v=cHrQRqN5s9o',
    youtubeId: 'cHrQRqN5s9o',
    duration: '42:15',
    description:
      'Step-by-step Maharashtra SSC Class 10 Algebra walkthrough covering Practice Set 1.1 simultaneous linear equations.',
  },
  {
    id: 'sample-vid-maths2-ch2',
    subjectId: 'maths-2',
    chapterId: 'm2-2',
    chapterTitle: '2. Pythagoras Theorem',
    title: 'Pythagoras Theorem One-Shot Revision (Class 10 Geometry)',
    youtubeUrl: 'https://www.youtube.com/watch?v=ReaXS5I9PB0',
    youtubeId: 'ReaXS5I9PB0',
    duration: '55:00',
    description:
      'Complete Class 10 SSC Geometry revision covering Pythagorean triplets, similarity of right triangles, and board proofs.',
  },
  {
    id: 'sample-vid-sci1-ch1',
    subjectId: 'science-1',
    chapterId: 's1-1',
    chapterTitle: '1. Gravitation',
    title: 'Gravitation One-Shot Class 10 Science Part 1 (Maharashtra Board)',
    youtubeUrl: 'https://www.youtube.com/watch?v=V50bHyqxqPE',
    youtubeId: 'V50bHyqxqPE',
    duration: '48:30',
    description:
      'Kepler’s laws, Newton’s universal law of gravitation, acceleration due to gravity (g), and escape velocity explained clearly.',
  },
];

function ensureStorageDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function cloneInitialContent(): PlatformContent {
  return JSON.parse(JSON.stringify(INITIAL_PLATFORM_CONTENT)) as PlatformContent;
}

function upgradeContentIfNeeded(content: PlatformContent): { content: PlatformContent; changed: boolean } {
  let changed = false;
  const existingQIds = new Set(content.questions.map((q) => q.id));
  const mergedQuestions = [...content.questions];

  for (const seedQ of INITIAL_PLATFORM_CONTENT.questions) {
    if (!existingQIds.has(seedQ.id)) {
      mergedQuestions.push(seedQ);
      existingQIds.add(seedQ.id);
      changed = true;
    }
  }

  if (!Array.isArray(content.achievementDefinitions) || content.achievementDefinitions.length === 0) {
    changed = true;
  }
  if (!Array.isArray(content.scheduledDailyQuizzes)) changed = true;
  if (!content.dailyChallenges || typeof content.dailyChallenges !== 'object') changed = true;
  if (!Array.isArray(content.mysteryQuestions)) changed = true;
  if ((content.contentVersion ?? 0) < 2) changed = true;

  if (!changed) {
    return { content, changed: false };
  }

  return {
    content: {
      ...content,
      questions: mergedQuestions,
      scheduledDailyQuizzes: Array.isArray(content.scheduledDailyQuizzes)
        ? content.scheduledDailyQuizzes
        : [],
      dailyChallenges:
        content.dailyChallenges && typeof content.dailyChallenges === 'object'
          ? content.dailyChallenges
          : {},
      mysteryQuestions: Array.isArray(content.mysteryQuestions) ? content.mysteryQuestions : [],
      achievementDefinitions:
        Array.isArray(content.achievementDefinitions) && content.achievementDefinitions.length > 0
          ? content.achievementDefinitions
          : JSON.parse(JSON.stringify(DEFAULT_ACHIEVEMENT_DEFINITIONS)),
      contentVersion: 2,
    },
    changed: true,
  };
}

function loadStore(): PersistedStore {
  ensureStorageDirs();
  const sourcePath = fs.existsSync(STORE_PATH)
    ? STORE_PATH
    : fs.existsSync(READONLY_SEED_STORE_PATH)
      ? READONLY_SEED_STORE_PATH
      : null;

  if (!sourcePath) {
    const initial: PersistedStore = { content: cloneInitialContent() };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(sourcePath, 'utf8');
    const parsed = JSON.parse(raw) as PersistedStore;
    if (!parsed || !parsed.content || !Array.isArray(parsed.content.subjects)) {
      return { content: cloneInitialContent() };
    }
    const { content, changed } = upgradeContentIfNeeded(parsed.content);
    const nextStore = { content };
    if (changed || sourcePath !== STORE_PATH) {
      saveStore(nextStore);
    }
    return nextStore;
  } catch {
    return { content: cloneInitialContent() };
  }
}

function saveStore(nextStore: PersistedStore): void {
  ensureStorageDirs();
  const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextStore, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

const SERVER_STUDENT_DATA_EPOCH = 'fresh_start_2026_12_18_v1';

function ensureFreshServerStudentDataEpoch(): void {
  try {
    ensureStorageDirs();
    const epochPath = path.resolve(DATA_DIR, '.student-data-epoch');
    const current = fs.existsSync(epochPath) ? fs.readFileSync(epochPath, 'utf8').trim() : '';
    if (current === SERVER_STUDENT_DATA_EPOCH) return;

    const lbPath = path.resolve(DATA_DIR, 'open-leaderboard.json');
    const lbTmp = `${lbPath}.${crypto.randomUUID()}.tmp`;
    fs.writeFileSync(lbTmp, '[]', 'utf8');
    fs.renameSync(lbTmp, lbPath);

    const battlesPath = path.resolve(DATA_DIR, 'quiz-battles.json');
    const battlesTmp = `${battlesPath}.${crypto.randomUUID()}.tmp`;
    fs.writeFileSync(battlesTmp, JSON.stringify({ rooms: [] }, null, 2), 'utf8');
    fs.renameSync(battlesTmp, battlesPath);

    fs.writeFileSync(epochPath, SERVER_STUDENT_DATA_EPOCH, 'utf8');
  } catch {
    // Non-fatal: continue booting with existing educational content
  }
}

const store: PersistedStore = loadStore();
ensureFreshServerStudentDataEpoch();
const battleStore = createQuizBattleStore(DATA_DIR);

interface OpenLeaderboardEntry {
  playerId: string;
  displayName: string;
  anonymous: boolean;
  totalXp: number;
  quizzesCompleted: number;
  accuracyPct: number;
  challengesCompleted: number;
  xpTransactions: { amount: number; dateKey: string }[];
  updatedAt: number;
}

const OPEN_LEADERBOARD_PATH = path.resolve(DATA_DIR, 'open-leaderboard.json');

function loadOpenLeaderboard(): OpenLeaderboardEntry[] {
  try {
    if (!fs.existsSync(OPEN_LEADERBOARD_PATH)) return [];
    const raw = fs.readFileSync(OPEN_LEADERBOARD_PATH, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as OpenLeaderboardEntry[]) : [];
  } catch {
    return [];
  }
}

function saveOpenLeaderboard(entries: OpenLeaderboardEntry[]): void {
  ensureStorageDirs();
  const tmpPath = `${OPEN_LEADERBOARD_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(entries.slice(0, 200), null, 2), 'utf8');
  fs.renameSync(tmpPath, OPEN_LEADERBOARD_PATH);
}

function resolveBrowserPlayer(req: Request): { playerId: string; displayName: string } {
  const rawId = req.get('x-player-id') || '';
  const cleanId = /^[a-zA-Z0-9_-]{6,64}$/.test(rawId)
    ? rawId
    : `anon-${crypto.createHash('sha256').update(req.ip || 'local').digest('hex').slice(0, 12)}`;
  const rawAlias = (req.get('x-player-alias') || '').trim().replace(/\s+/g, ' ').slice(0, 28);
  const tag = cleanId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || 'SSC1';
  return {
    playerId: cleanId,
    displayName: rawAlias || `SSC Scholar #${tag}`,
  };
}

function isAllowedMutationOrigin(req: Request): boolean {
  const origin = req.get('origin');
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      const expectedHost = (req.get('x-forwarded-host') || req.get('host') || '')
        .split(',')[0]
        .trim()
        .toLowerCase();
      if (!expectedHost || originHost !== expectedHost) {
        return false;
      }
    } catch {
      return false;
    }
  }
  const hasCustomHeader = req.get('x-requested-with') === 'StudySprint';
  return Boolean(origin || hasCustomHeader);
}

function asNonEmptyString(val: unknown, maxLen = 4000): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > maxLen) return null;
  return trimmed;
}

function sanitizeCategoryTag(val: unknown): QuestionCategoryTag | undefined {
  if (val === 'Important' || val === 'Application' || val === 'Conceptual' || val === 'Exam-Style') {
    return val;
  }
  return undefined;
}

function extractInteractionText(interaction: unknown): string {
  if (!interaction || typeof interaction !== 'object') return '';
  const obj = interaction as {
    output_text?: unknown;
    outputs?: unknown;
  };
  if (typeof obj.output_text === 'string' && obj.output_text.trim()) {
    return obj.output_text.trim();
  }
  if (Array.isArray(obj.outputs)) {
    const parts: string[] = [];
    for (const item of obj.outputs) {
      if (item && typeof item === 'object') {
        const record = item as { text?: unknown; content?: unknown };
        if (typeof record.text === 'string' && record.text.trim()) {
          parts.push(record.text.trim());
        } else if (Array.isArray(record.content)) {
          for (const block of record.content) {
            if (
              block &&
              typeof block === 'object' &&
              typeof (block as { text?: unknown }).text === 'string'
            ) {
              parts.push((block as { text: string }).text.trim());
            }
          }
        }
      }
    }
    return parts.join('\n').trim();
  }
  return '';
}

function requireSameOrigin(req: Request, res: Response, next: NextFunction): void {
  if (!isAllowedMutationOrigin(req) && req.method !== 'GET') {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  next();
}

export async function createApp(): Promise<Express> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '16mb' }));

  // Public content endpoint
  app.get('/api/content', (_req: Request, res: Response) => {
    res.json(store.content);
  });

  // --- Open Daily Quiz, Daily Challenge, Mystery Question, Brain Challenge & Maths Speed Test ---

  app.get('/api/challenges/today', (_req: Request, res: Response) => {
    const dateKey = getTodayDateKey();
    const quiz = getDailyQuizForDate(store.content, dateKey);
    const challenge = getDailyChallengeForDate(store.content, dateKey);
    const mystery = getMysteryQuestionForDate(store.content, dateKey);

    res.json({
      dateKey,
      dailyQuiz: {
        dateKey: quiz.dateKey,
        title: quiz.title,
        questions: quiz.questions.map((q) => ({
          id: q.id,
          subjectId: q.subjectId,
          chapterTitle: q.chapterTitle,
          difficulty: q.difficulty,
          categoryTag: q.categoryTag,
          question: q.question,
          options: q.options || [],
        })),
      },
      dailyChallenge: {
        dateKey: challenge.dateKey,
        activities: challenge.activities.map((a) => ({
          id: a.id,
          type: a.type,
          subjectLabel: a.subjectLabel,
          title: a.title,
          question: a.question,
          options: a.options,
        })),
      },
      mysteryQuestion: {
        id: mystery.id,
        dateKey: mystery.dateKey,
        subjectId: mystery.subjectId,
        subjectLabel: mystery.subjectLabel,
        question: mystery.question,
        options: mystery.options,
      },
      achievementDefinitions: getAchievementDefs(store.content),
    });
  });

  app.post('/api/challenges/daily-quiz/submit', (req: Request, res: Response) => {
    if (!isAllowedMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const dateKey = getTodayDateKey();
    const answers =
      req.body?.answers && typeof req.body.answers === 'object'
        ? (req.body.answers as Record<string, number>)
        : {};
    const timeSpentSeconds = Math.max(1, Math.min(3600, Number(req.body?.timeSpentSeconds) || 1));

    const dailyQuiz = getDailyQuizForDate(store.content, dateKey);
    let score = 0;
    const breakdown = dailyQuiz.questions.map((q) => {
      const sel = typeof answers[q.id] === 'number' ? answers[q.id] : null;
      const correctIdx = typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : 0;
      const correct = sel === correctIdx;
      if (correct) score += 1;
      return {
        questionId: q.id,
        selectedIndex: sel,
        correctIndex: correctIdx,
        correct,
        explanation: q.solution,
      };
    });
    const total = dailyQuiz.questions.length;
    const accuracyPct = total > 0 ? Math.round((score / total) * 100) : 0;

    res.json({
      attempt: {
        id: `dq-${Date.now()}`,
        dateKey,
        score,
        total,
        accuracyPct,
        timeSpentSeconds,
        xpEarned: 0,
        rewardClaimed: true,
        answers,
        questionIds: dailyQuiz.questions.map((q) => q.id),
        completedAt: Date.now(),
      },
      breakdown,
    });
  });

  app.post('/api/challenges/daily-challenge/answer', (req: Request, res: Response) => {
    if (!isAllowedMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const dateKey = getTodayDateKey();
    const activityIndex = Number(req.body?.activityIndex);
    const selectedIndex = Number(req.body?.selectedIndex);

    if (
      !Number.isInteger(activityIndex) ||
      activityIndex < 0 ||
      activityIndex > 4 ||
      !Number.isInteger(selectedIndex) ||
      selectedIndex < 0 ||
      selectedIndex > 3
    ) {
      res.status(400).json({ error: 'Valid activityIndex (0-4) and selectedIndex (0-3) are required.' });
      return;
    }

    const { activities } = getDailyChallengeForDate(store.content, dateKey);
    const act = activities[activityIndex];
    res.json({
      correct: selectedIndex === act.correctIndex,
      correctIndex: act.correctIndex,
      explanation: act.explanation,
    });
  });

  app.post('/api/challenges/mystery/submit', (req: Request, res: Response) => {
    if (!isAllowedMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const dateKey = getTodayDateKey();
    const selectedIndex = Number(req.body?.selectedIndex);
    if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex > 3) {
      res.status(400).json({ error: 'Please select an answer option (0-3).' });
      return;
    }

    const mystery = getMysteryQuestionForDate(store.content, dateKey);
    res.json({
      attempt: {
        dateKey,
        questionId: mystery.id,
        selectedIndex,
        correct: selectedIndex === mystery.correctIndex,
        xpEarned: 0,
        completedAt: Date.now(),
      },
      correctIndex: mystery.correctIndex,
      explanation: mystery.explanation,
    });
  });

  app.get('/api/challenges/brain', (_req: Request, res: Response) => {
    res.json({
      puzzles: BRAIN_CHALLENGE_BANK.map((b) => ({
        id: b.id,
        category: b.category,
        difficulty: b.difficulty,
        title: b.title,
        instructions: b.instructions,
        prompt: b.prompt,
        memorySequence: b.memorySequence,
        options: b.options,
      })),
    });
  });

  app.post('/api/challenges/brain/submit', (req: Request, res: Response) => {
    if (!isAllowedMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const questionId = asNonEmptyString(req.body?.questionId, 80);
    const selectedIndex = Number(req.body?.selectedIndex);
    if (!questionId || !Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex > 3) {
      res.status(400).json({ error: 'Valid questionId and selectedIndex (0-3) are required.' });
      return;
    }

    const puzzle = BRAIN_CHALLENGE_BANK.find((b) => b.id === questionId);
    if (!puzzle) {
      res.status(404).json({ error: 'Brain Challenge puzzle not found.' });
      return;
    }
    res.json({
      correct: selectedIndex === puzzle.correctIndex,
      correctIndex: puzzle.correctIndex,
      explanation: puzzle.explanation,
    });
  });

  app.post('/api/challenges/speed/start', (req: Request, res: Response) => {
    const rawDiff = req.body?.difficulty;
    const difficulty: DifficultyLevel =
      rawDiff === 'Easy' || rawDiff === 'Hard' ? rawDiff : 'Medium';
    const generated = generateMathsSpeedChallengeSet(difficulty, 24);
    res.json(generated);
  });

  app.post('/api/challenges/speed/submit', (req: Request, res: Response) => {
    if (!isAllowedMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const challengeToken = asNonEmptyString(req.body?.challengeToken, 8000);
    const responses = Array.isArray(req.body?.responses) ? req.body.responses : [];
    const timeTakenSeconds = Number(req.body?.timeTakenSeconds) || 60;

    if (!challengeToken) {
      res.status(400).json({ error: 'Missing challengeToken.' });
      return;
    }

    const tempProgress = { speedTestHistory: [], speedTestBestScore: 0 };
    try {
      const result = gradeSpeedChallengeSubmission(tempProgress as never, store.content, {
        challengeToken,
        responses,
        timeTakenSeconds,
      });
      res.json({
        attempt: result.attempt,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Could not verify speed challenge.',
      });
    }
  });

  // --- Open Quiz Battle Endpoints (Browser Player ID, No Login Required) ---

  function formatBattleRoomPayload(room: ReturnType<typeof battleStore.getRoom>, includeSolutions: boolean) {
    if (!room) return null;
    const byId = new Map(store.content.questions.map((q) => [q.id, q]));
    const questions = room.questionIds
      .map((id) => byId.get(id))
      .filter((q): q is QuestionBankItem => Boolean(q))
      .map((q) => ({
        id: q.id,
        subjectId: q.subjectId,
        chapterTitle: q.chapterTitle,
        difficulty: q.difficulty,
        question: q.question,
        options: q.options || [],
        ...(includeSolutions
          ? { correctOptionIndex: q.correctOptionIndex, solution: q.solution }
          : {}),
      }));

    return {
      room: {
        ...room,
        participants: room.participants.map((p) => ({
          studentId: p.studentId,
          displayName: p.displayName,
          joinedAt: p.joinedAt,
          submittedAt: p.submittedAt,
          score: p.score,
          total: p.total,
          accuracyPct: p.accuracyPct,
          timeTakenSeconds: p.timeTakenSeconds,
        })),
      },
      questions,
      ephemeralNotice: IS_VERCEL
        ? 'Note: On ephemeral serverless deployments without a shared external database, live cross-device Quiz Battles require shared cloud persistence; single-server instances share room codes seamlessly.'
        : undefined,
    };
  }

  app.get('/api/battles', (req: Request, res: Response) => {
    const player = resolveBrowserPlayer(req);
    res.json({
      rooms: battleStore.listRoomsForStudent(player.playerId),
    });
  });

  app.post('/api/battles/create', (req: Request, res: Response) => {
    if (!isAllowedMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const player = resolveBrowserPlayer(req);
    const subjectId = asNonEmptyString(req.body?.subjectId, 40) || 'all';
    const rawDiff = req.body?.difficulty;
    const difficulty =
      rawDiff === 'Easy' || rawDiff === 'Medium' || rawDiff === 'Hard' ? rawDiff : 'All';
    const durationSeconds = Number(req.body?.durationSeconds) || 90;

    const result = battleStore.createRoom({
      hostId: player.playerId,
      hostDisplayName: player.displayName,
      subjectId,
      difficulty,
      durationSeconds,
      content: store.content,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json(formatBattleRoomPayload(result.room, false));
  });

  app.post('/api/battles/join', (req: Request, res: Response) => {
    if (!isAllowedMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const player = resolveBrowserPlayer(req);
    const code = asNonEmptyString(req.body?.code, 16);
    if (!code) {
      res.status(400).json({ error: 'Please enter a valid 6-character battle code.' });
      return;
    }
    const result = battleStore.joinRoom({
      code,
      studentId: player.playerId,
      displayName: player.displayName,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    const studentSubmitted = Boolean(
      result.room.participants.find((p) => p.studentId === player.playerId)?.submittedAt
    );
    res.json(formatBattleRoomPayload(result.room, studentSubmitted));
  });

  app.get('/api/battles/:code', (req: Request, res: Response) => {
    const player = resolveBrowserPlayer(req);
    const room = battleStore.getRoom(String(req.params.code || ''));
    if (!room) {
      res.status(404).json({ error: 'Battle room not found.' });
      return;
    }
    const studentSubmitted = Boolean(
      room.participants.find((p) => p.studentId === player.playerId)?.submittedAt
    );
    res.json(formatBattleRoomPayload(room, studentSubmitted || room.status === 'completed'));
  });

  app.post('/api/battles/:code/submit', (req: Request, res: Response) => {
    if (!isAllowedMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const player = resolveBrowserPlayer(req);
    const answers =
      req.body?.answers && typeof req.body.answers === 'object'
        ? (req.body.answers as Record<string, number>)
        : {};
    const timeTakenSeconds = Number(req.body?.timeTakenSeconds) || 90;

    const result = battleStore.submitAnswers({
      code: String(req.params.code || ''),
      studentId: player.playerId,
      answers,
      timeTakenSeconds,
      content: store.content,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(formatBattleRoomPayload(result.room, true));
  });

  // --- Open Anonymous Leaderboard Endpoints ---

  app.post('/api/leaderboard/sync', (req: Request, res: Response) => {
    if (!isAllowedMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const player = resolveBrowserPlayer(req);
    const totalXp = Math.max(0, Math.min(200000, Math.floor(Number(req.body?.totalXp) || 0)));
    const quizzesCompleted = Math.max(0, Math.min(5000, Math.floor(Number(req.body?.quizzesCompleted) || 0)));
    const accuracyPct = Math.max(0, Math.min(100, Math.round(Number(req.body?.accuracyPct) || 0)));
    const challengesCompleted = Math.max(0, Math.min(5000, Math.floor(Number(req.body?.challengesCompleted) || 0)));
    const anonymous = Boolean(req.body?.anonymous);
    const xpTransactions = Array.isArray(req.body?.xpTransactions)
      ? req.body.xpTransactions
          .filter(
            (t: unknown): t is { amount: number; dateKey: string } =>
              Boolean(t) &&
              typeof (t as { amount?: unknown }).amount === 'number' &&
              typeof (t as { dateKey?: unknown }).dateKey === 'string'
          )
          .slice(0, 60)
      : [];

    const board = loadOpenLeaderboard().filter((e) => e.playerId !== player.playerId);
    if (totalXp > 0 || quizzesCompleted > 0 || challengesCompleted > 0) {
      board.unshift({
        playerId: player.playerId,
        displayName: player.displayName,
        anonymous,
        totalXp,
        quizzesCompleted,
        accuracyPct,
        challengesCompleted,
        xpTransactions,
        updatedAt: Date.now(),
      });
    }
    saveOpenLeaderboard(board);
    res.json({ ok: true });
  });

  app.get('/api/leaderboard', (req: Request, res: Response) => {
    const viewer = resolveBrowserPlayer(req);
    const period =
      req.query.period === 'weekly' || req.query.period === 'monthly' ? req.query.period : 'overall';
    const sortBy =
      req.query.sort === 'quiz' || req.query.sort === 'challenge' ? req.query.sort : 'xp';

    const todayKey = getTodayDateKey();
    const dtNow = new Date(`${todayKey}T00:00:00Z`);
    const cutoff =
      period === 'weekly'
        ? new Date(dtNow.getTime() - 6 * 86400000).toISOString().slice(0, 10)
        : period === 'monthly'
          ? new Date(dtNow.getTime() - 29 * 86400000).toISOString().slice(0, 10)
          : '';

    const rawBoard = loadOpenLeaderboard();
    const rows = rawBoard.map((item) => {
      const levelInfo = computeLevelInfo(item.totalXp);
      const tag = item.playerId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || 'SSC1';
      const periodXp = cutoff
        ? (item.xpTransactions || [])
            .filter((t) => t.dateKey >= cutoff)
            .reduce((sum, t) => sum + t.amount, 0)
        : item.totalXp;

      return {
        playerId: item.playerId,
        displayName: item.anonymous ? `SSC Scholar #${tag}` : item.displayName,
        isCurrentUser: item.playerId === viewer.playerId,
        totalXp: item.totalXp,
        level: levelInfo.level,
        levelName: levelInfo.name,
        quizzesCompleted: item.quizzesCompleted,
        accuracyPct: item.accuracyPct,
        challengesCompleted: item.challengesCompleted,
        periodXp,
        rankDelta: 0,
      };
    });

    rows.sort((a, b) => {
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
      if (period !== 'overall' && b.periodXp !== a.periodXp) {
        return b.periodXp - a.periodXp;
      }
      if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
      return b.accuracyPct - a.accuracyPct;
    });

    const entries = rows.slice(0, 50).map((row, idx) => ({
      rank: idx + 1,
      displayName: row.displayName,
      isCurrentUser: row.isCurrentUser,
      totalXp: row.totalXp,
      level: row.level,
      levelName: row.levelName,
      quizzesCompleted: row.quizzesCompleted,
      accuracyPct: row.accuracyPct,
      challengesCompleted: row.challengesCompleted,
      periodXp: row.periodXp,
      rankDelta: 0,
    }));
    const currentUserEntry = entries.find((e) => e.isCurrentUser) || null;

    res.json({
      period,
      sortBy,
      totalStudents: rows.length,
      currentUserRank: currentUserEntry?.rank ?? null,
      entries,
    });
  });

  // Serve validated uploaded PDFs safely
  app.get('/api/uploads/:filename', (req: Request, res: Response) => {
    const rawName = String(req.params.filename || '');
    const safeName = path.basename(rawName);
    if (!/^[a-zA-Z0-9._-]+\.pdf$/i.test(safeName)) {
      res.status(400).json({ error: 'Invalid PDF filename.' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, safeName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'PDF file not found.' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
    res.sendFile(resolved);
  });

  // Gemini AI Tutor endpoint via Interactions API (server-side only)
  app.post('/api/tutor/chat', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in server secrets. Add GEMINI_API_KEY in Settings > Secrets to enable the SSC AI Tutor.',
      });
      return;
    }

    const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const userMessage = asNonEmptyString(req.body?.message, 4000);
    if (!userMessage) {
      res.status(400).json({ error: 'Please enter a study question.' });
      return;
    }

    const language =
      req.body?.language === 'Marathi' || req.body?.language === 'Hindi'
        ? req.body.language
        : 'English';
    const subjectContext = asNonEmptyString(req.body?.subject, 120);
    const chapterContext = asNonEmptyString(req.body?.chapter, 180);

    const historyLines = rawMessages
      .slice(-8)
      .filter(
        (m: unknown): m is { role: string; text: string } =>
          Boolean(m) &&
          typeof (m as { role?: unknown }).role === 'string' &&
          typeof (m as { text?: unknown }).text === 'string'
      )
      .map(
        (m: { role: string; text: string }) =>
          `${m.role === 'assistant' ? 'Tutor' : 'Student'}: ${m.text.slice(0, 1200)}`
      );

    const contextHeader = [
      subjectContext ? `Selected Subject: ${subjectContext}` : null,
      chapterContext ? `Selected Chapter: ${chapterContext}` : null,
      `Preferred Explanation Language: ${language}`,
    ]
      .filter(Boolean)
      .join('\n');

    const promptInput = [
      contextHeader ? `[Study Context]\n${contextHeader}` : null,
      historyLines.length > 0 ? `[Recent Conversation]\n${historyLines.join('\n')}` : null,
      `[Current Student Question]\n${userMessage}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const systemInstruction = `You are "SSC AI Tutor", a helpful, accurate study assistant for Maharashtra State Board Class 10 (SSC) students in StudySprint.
Subjects: English, Marathi (Aksharbharati), Hindi (Lokbharati), Mathematics Part 1 (Algebra), Mathematics Part 2 (Geometry), Science & Technology Part 1, Science & Technology Part 2, History & Political Science, and Geography.

Response rules:
1. Explain concepts clearly step-by-step in ${language} (use Devanagari script for Marathi/Hindi along with key English board terms).
2. Write clean plain text with numbered steps and normal Unicode math symbols (like x², √, °, Δ, ±, π) instead of raw LaTeX dollar-sign markup.
3. Keep answers focused, accurate to Balbharati Class 10 syllabus, and practical for SSC board exams.
4. Never invent fake official MSBSHSE dates, circular numbers, or external URLs.`;

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: promptInput,
        system_instruction: systemInstruction,
        store: false,
      });

      const replyText = extractInteractionText(interaction);
      if (!replyText) {
        res.status(502).json({
          error: 'The AI Tutor returned an empty response. Please try asking again.',
        });
        return;
      }

      res.json({ reply: replyText });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach Gemini AI Tutor right now.';
      res.status(502).json({ error: message });
    }
  });

  // --- Open Content Management Endpoints (No Login Required) ---

  app.post('/api/admin/upload-pdf', requireSameOrigin, (req: Request, res: Response) => {
    const filenameRaw = asNonEmptyString(req.body?.filename, 140) || 'study-material.pdf';
    const base64Raw = typeof req.body?.base64Data === 'string' ? req.body.base64Data : '';
    const cleanedBase64 = base64Raw.replace(/^data:application\/pdf;base64,/, '').trim();
    if (!cleanedBase64) {
      res.status(400).json({ error: 'PDF file data is missing.' });
      return;
    }

    const buffer = Buffer.from(cleanedBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 10 * 1024 * 1024) {
      res.status(400).json({ error: 'PDF size must be between 1 byte and 10 MB.' });
      return;
    }

    if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      res.status(400).json({ error: 'Uploaded file is not a valid PDF document.' });
      return;
    }

    const baseSlug =
      filenameRaw
        .replace(/\.pdf$/i, '')
        .replace(/[^a-zA-Z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || 'ssc-material';
    const safeFilename = `${baseSlug}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.pdf`;
    const targetPath = path.resolve(UPLOADS_DIR, safeFilename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/api/uploads/${safeFilename}`, filename: safeFilename });
  });

  app.post('/api/admin/sample-papers', requireSameOrigin, (req: Request, res: Response) => {
    const title = asNonEmptyString(req.body?.title, 160);
    const subjectId = asNonEmptyString(req.body?.subjectId, 40) as SamplePaper['subjectId'] | null;
    const difficulty =
      req.body?.difficulty === 'Easy' || req.body?.difficulty === 'Hard'
        ? req.body.difficulty
        : 'Medium';
    const durationMinutes = Math.min(180, Math.max(5, Number(req.body?.durationMinutes) || 30));
    const totalMarks = Math.min(100, Math.max(5, Number(req.body?.totalMarks) || 20));
    const yearLabel = asNonEmptyString(req.body?.yearLabel, 60) || 'Practice Paper';
    const description = asNonEmptyString(req.body?.description, 600) || '';
    const pdfUrlRaw = asNonEmptyString(req.body?.pdfUrl, 300);

    if (!title || !subjectId || !store.content.subjects.some((s) => s.id === subjectId)) {
      res.status(400).json({ error: 'Valid title and SSC subject are required.' });
      return;
    }

    let safePdfUrl: string | undefined;
    if (pdfUrlRaw) {
      if (
        pdfUrlRaw.startsWith('/api/uploads/') &&
        /^\/api\/uploads\/[a-zA-Z0-9._-]+\.pdf$/i.test(pdfUrlRaw)
      ) {
        safePdfUrl = pdfUrlRaw;
      } else {
        const sanitized = sanitizeExternalHttpUrl(pdfUrlRaw);
        if (!sanitized) {
          res.status(400).json({
            error: 'PDF URL must be an uploaded PDF path or valid http/https URL.',
          });
          return;
        }
        safePdfUrl = sanitized;
      }
    }

    const subjectQuestionIds = store.content.questions
      .filter((q) => q.subjectId === subjectId)
      .map((q) => q.id);

    const paper: SamplePaper = {
      id: `sp-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      title,
      subjectId,
      difficulty,
      durationMinutes,
      totalMarks,
      yearLabel,
      description,
      pdfUrl: safePdfUrl,
      questionIds: Array.isArray(req.body?.questionIds)
        ? req.body.questionIds.filter((id: unknown): id is string => typeof id === 'string')
        : subjectQuestionIds,
      createdAt: Date.now(),
    };

    store.content.samplePapers.unshift(paper);
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.status(201).json(paper);
  });

  app.delete('/api/admin/sample-papers/:id', requireSameOrigin, (req: Request, res: Response) => {
    const id = req.params.id;
    const before = store.content.samplePapers.length;
    store.content.samplePapers = store.content.samplePapers.filter((p) => p.id !== id);
    if (store.content.samplePapers.length === before) {
      res.status(404).json({ error: 'Sample paper not found.' });
      return;
    }
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/tutorials/load-samples', requireSameOrigin, (_req: Request, res: Response) => {
    const existingIds = new Set(store.content.tutorials.map((t) => t.youtubeId));
    let addedCount = 0;
    for (const sample of VERIFIED_SAMPLE_TUTORIALS) {
      if (!existingIds.has(sample.youtubeId)) {
        store.content.tutorials.push({
          ...sample,
          createdAt: Date.now(),
        });
        addedCount += 1;
      }
    }
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.status(201).json({ addedCount, tutorials: store.content.tutorials });
  });

  app.post('/api/admin/tutorials', requireSameOrigin, (req: Request, res: Response) => {
    const title = asNonEmptyString(req.body?.title, 180);
    const subjectId = asNonEmptyString(req.body?.subjectId, 40) as VideoTutorial['subjectId'] | null;
    const chapterTitle = asNonEmptyString(req.body?.chapterTitle, 160) || 'General Concept';
    const youtubeInput = asNonEmptyString(req.body?.youtubeUrl, 300);
    const duration = asNonEmptyString(req.body?.duration, 30) || '15:00';
    const description = asNonEmptyString(req.body?.description, 600) || '';

    if (!title || !subjectId || !store.content.subjects.some((s) => s.id === subjectId)) {
      res.status(400).json({ error: 'Valid title and subject are required.' });
      return;
    }
    if (!youtubeInput) {
      res.status(400).json({ error: 'A genuine YouTube URL or 11-character video ID is required.' });
      return;
    }
    const youtubeId = extractYouTubeId(youtubeInput);
    if (!youtubeId) {
      res.status(400).json({
        error: 'Invalid YouTube link. Please enter a valid youtube.com or youtu.be URL.',
      });
      return;
    }

    const tutorial: VideoTutorial = {
      id: `vid-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      subjectId,
      chapterId: asNonEmptyString(req.body?.chapterId, 80) || undefined,
      chapterTitle,
      title,
      youtubeUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
      youtubeId,
      duration,
      description,
      createdAt: Date.now(),
    };

    store.content.tutorials.unshift(tutorial);
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.status(201).json(tutorial);
  });

  app.delete('/api/admin/tutorials/:id', requireSameOrigin, (req: Request, res: Response) => {
    const id = req.params.id;
    const before = store.content.tutorials.length;
    store.content.tutorials = store.content.tutorials.filter((t) => t.id !== id);
    if (store.content.tutorials.length === before) {
      res.status(404).json({ error: 'Tutorial not found.' });
      return;
    }
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/chapters', requireSameOrigin, (req: Request, res: Response) => {
    const subjectId = asNonEmptyString(req.body?.subjectId, 40);
    const title = asNonEmptyString(req.body?.title, 180);
    const titleMr = asNonEmptyString(req.body?.titleMr, 180) || title || '';
    const summary = asNonEmptyString(req.body?.summary, 1500);
    const summaryMr = asNonEmptyString(req.body?.summaryMr, 1500) || summary || '';
    const difficulty =
      req.body?.difficulty === 'Easy' || req.body?.difficulty === 'Hard'
        ? req.body.difficulty
        : 'Medium';

    const subject = store.content.subjects.find((s) => s.id === subjectId);
    if (!subject || !title || !summary) {
      res.status(400).json({ error: 'Subject, chapter title, and summary are required.' });
      return;
    }

    const keyPoints = Array.isArray(req.body?.keyPoints)
      ? req.body.keyPoints.filter((k: unknown): k is string => typeof k === 'string' && k.trim().length > 0)
      : [];

    const newChapter: SscChapter = {
      id: `${subject.id}-ch-${Date.now()}`,
      subjectId: subject.id,
      number: subject.chapters.length + 1,
      title,
      titleMr,
      difficulty,
      summary,
      summaryMr,
      keyPoints: keyPoints.length > 0 ? keyPoints : [summary],
      keyPointsMr: keyPoints.length > 0 ? keyPoints : [summaryMr],
      textbookQA: [],
      importantQuestions: [],
    };

    subject.chapters.push(newChapter);
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.status(201).json(newChapter);
  });

  app.post('/api/admin/subjects', requireSameOrigin, (req: Request, res: Response) => {
    const name = asNonEmptyString(req.body?.name, 100);
    const nameMr = asNonEmptyString(req.body?.nameMr, 100) || name || '';
    const shortName = asNonEmptyString(req.body?.shortName, 40) || name || '';
    const description = asNonEmptyString(req.body?.description, 400) || '';
    if (!name) {
      res.status(400).json({ error: 'Subject name is required.' });
      return;
    }
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') as SscSubject['id'];
    if (store.content.subjects.some((s) => s.id === slug)) {
      res.status(409).json({ error: 'A subject with that identifier already exists.' });
      return;
    }

    const newSubj: SscSubject = {
      id: slug,
      name,
      nameMr,
      shortName,
      mediumNote: 'Custom SSC Resource',
      boardCode: 'SSC',
      totalMarks: Number(req.body?.totalMarks) || 100,
      writtenMarks: Number(req.body?.writtenMarks) || 80,
      internalMarks: Number(req.body?.internalMarks) || 20,
      accentColor: '#4F46E5',
      description,
      chapters: [],
    };
    store.content.subjects.push(newSubj);
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.status(201).json(newSubj);
  });

  function validateQuestionPayload(raw: Record<string, unknown>):
    | { ok: true; data: Omit<QuestionBankItem, 'id'> }
    | { ok: false; error: string } {
    const subjectId = asNonEmptyString(raw.subjectId, 40) as QuestionBankItem['subjectId'] | null;
    const chapterId = asNonEmptyString(raw.chapterId, 60) || undefined;
    const chapterTitle = asNonEmptyString(raw.chapterTitle, 140) || 'General';
    const question = asNonEmptyString(raw.question, 800);
    const solution = asNonEmptyString(raw.solution, 1200);
    const kind = raw.kind === 'short' || raw.kind === 'long' ? raw.kind : 'mcq';
    const difficulty =
      raw.difficulty === 'Easy' || raw.difficulty === 'Hard' ? raw.difficulty : 'Medium';
    const marks = Math.min(10, Math.max(1, Number(raw.marks) || 1));
    const categoryTag = sanitizeCategoryTag(raw.categoryTag);
    const qualityReviewed = Boolean(raw.qualityReviewed);

    if (!subjectId || !question || !solution || !store.content.subjects.some((s) => s.id === subjectId)) {
      return { ok: false, error: 'Valid SSC subject, question text, and solution are required.' };
    }

    let options: string[] | undefined;
    let correctOptionIndex: number | undefined;
    if (kind === 'mcq') {
      const rawOpts = Array.isArray(raw.options)
        ? raw.options.map((o: unknown) => (typeof o === 'string' ? o.trim() : ''))
        : [];
      if (rawOpts.length !== 4 || rawOpts.some((o: string) => !o)) {
        return { ok: false, error: 'MCQ questions require 4 non-empty options.' };
      }
      const idx = Number(raw.correctOptionIndex);
      if (!Number.isInteger(idx) || idx < 0 || idx > 3) {
        return { ok: false, error: 'Correct option index must be between 0 and 3.' };
      }
      options = rawOpts;
      correctOptionIndex = idx;
    }

    return {
      ok: true,
      data: {
        subjectId,
        chapterId,
        chapterTitle,
        difficulty,
        kind,
        marks,
        categoryTag,
        qualityReviewed,
        question,
        options,
        correctOptionIndex,
        solution,
      },
    };
  }

  app.post('/api/admin/questions', requireSameOrigin, (req: Request, res: Response) => {
    const validated = validateQuestionPayload(req.body || {});
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const item: QuestionBankItem = {
      id: `q-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      ...validated.data,
    };

    store.content.questions.unshift(item);
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.status(201).json(item);
  });

  app.put('/api/admin/questions/:id', requireSameOrigin, (req: Request, res: Response) => {
    const id = req.params.id;
    const idx = store.content.questions.findIndex((q) => q.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Question not found.' });
      return;
    }
    const validated = validateQuestionPayload(req.body || {});
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const updated: QuestionBankItem = {
      id,
      ...validated.data,
    };
    store.content.questions[idx] = updated;
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.json(updated);
  });

  app.patch('/api/admin/questions/:id/review', requireSameOrigin, (req: Request, res: Response) => {
    const id = req.params.id;
    const idx = store.content.questions.findIndex((q) => q.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Question not found.' });
      return;
    }
    const nextReviewed =
      typeof req.body?.qualityReviewed === 'boolean'
        ? req.body.qualityReviewed
        : !Boolean(store.content.questions[idx].qualityReviewed);
    store.content.questions[idx] = {
      ...store.content.questions[idx],
      qualityReviewed: nextReviewed,
    };
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.json(store.content.questions[idx]);
  });

  app.post('/api/admin/questions/bulk', requireSameOrigin, (req: Request, res: Response) => {
    const rows = Array.isArray(req.body?.questions) ? req.body.questions : null;
    if (!rows || rows.length === 0 || rows.length > 100) {
      res.status(400).json({ error: 'Provide an array of 1 to 100 question objects.' });
      return;
    }
    const added: QuestionBankItem[] = [];
    for (let i = 0; i < rows.length; i += 1) {
      const validated = validateQuestionPayload(rows[i] || {});
      if (!validated.ok) {
        res.status(400).json({ error: `Item #${i + 1}: ${validated.error}` });
        return;
      }
      added.push({
        id: `q-bulk-${Date.now()}-${i}-${crypto.randomBytes(2).toString('hex')}`,
        ...validated.data,
      });
    }
    store.content.questions.unshift(...added);
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.status(201).json({ addedCount: added.length, questions: added });
  });

  app.delete('/api/admin/questions/:id', requireSameOrigin, (req: Request, res: Response) => {
    const id = req.params.id;
    const before = store.content.questions.length;
    store.content.questions = store.content.questions.filter((q) => q.id !== id);
    if (store.content.questions.length === before) {
      res.status(404).json({ error: 'Question not found.' });
      return;
    }
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.json({ ok: true });
  });

  // Schedule Daily Quiz, Manage Daily Challenge, Mystery Question & Achievements
  app.put('/api/admin/daily-quiz', requireSameOrigin, (req: Request, res: Response) => {
    const dateKey = asNonEmptyString(req.body?.dateKey, 20) || getTodayDateKey();
    const title = asNonEmptyString(req.body?.title, 160) || `Scheduled Daily Quiz · ${dateKey}`;
    const rawIds = Array.isArray(req.body?.questionIds) ? req.body.questionIds : [];
    const validMcqIds = new Set(
      store.content.questions.filter((q) => q.kind === 'mcq').map((q) => q.id)
    );
    const questionIds = rawIds.filter(
      (id: unknown): id is string => typeof id === 'string' && validMcqIds.has(id)
    );

    if (questionIds.length === 0 || questionIds.length > 10) {
      res.status(400).json({ error: 'Select between 1 and 10 valid MCQ questions.' });
      return;
    }

    const list = [...(store.content.scheduledDailyQuizzes || [])].filter(
      (s) => s.dateKey !== dateKey
    );
    const entry = { dateKey, title, questionIds };
    list.unshift(entry);
    store.content.scheduledDailyQuizzes = list.slice(0, 30);
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.json(entry);
  });

  app.put('/api/admin/daily-challenge', requireSameOrigin, (req: Request, res: Response) => {
    const dateKey = asNonEmptyString(req.body?.dateKey, 20) || getTodayDateKey();
    const rawActs = Array.isArray(req.body?.activities) ? req.body.activities : null;
    if (!rawActs || rawActs.length !== 5) {
      res.status(400).json({ error: 'Daily Challenge requires exactly 5 activities.' });
      return;
    }

    const cleaned: DailyChallengeActivityItem[] = [];
    const types: DailyChallengeActivityItem['type'][] = [
      'maths',
      'science',
      'language',
      'gk',
      'reasoning',
    ];
    for (let i = 0; i < 5; i += 1) {
      const a = rawActs[i] || {};
      const title = asNonEmptyString(a.title, 120);
      const subjectLabel = asNonEmptyString(a.subjectLabel, 80) || title || types[i];
      const question = asNonEmptyString(a.question, 600);
      const explanation = asNonEmptyString(a.explanation, 800);
      const opts = Array.isArray(a.options)
        ? a.options.map((o: unknown) => (typeof o === 'string' ? o.trim() : ''))
        : [];
      const correctIndex = Number(a.correctIndex);
      if (
        !title ||
        !question ||
        !explanation ||
        opts.length !== 4 ||
        opts.some((o: string) => !o) ||
        !Number.isInteger(correctIndex) ||
        correctIndex < 0 ||
        correctIndex > 3
      ) {
        res.status(400).json({ error: `Activity #${i + 1} has incomplete fields or options.` });
        return;
      }
      cleaned.push({
        id: `dc-${dateKey}-${i + 1}`,
        type: types[i],
        subjectLabel,
        title,
        question,
        options: opts as [string, string, string, string],
        correctIndex,
        explanation,
      });
    }

    store.content.dailyChallenges = {
      ...(store.content.dailyChallenges || {}),
      [dateKey]: cleaned,
    };
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.json({ dateKey, activities: cleaned });
  });

  app.put('/api/admin/mystery-question', requireSameOrigin, (req: Request, res: Response) => {
    const dateKey = asNonEmptyString(req.body?.dateKey, 20) || getTodayDateKey();
    const subjectId = asNonEmptyString(req.body?.subjectId, 40) as MysteryQuestionConfig['subjectId'] | null;
    const question = asNonEmptyString(req.body?.question, 800);
    const explanation = asNonEmptyString(req.body?.explanation, 1000);
    const opts = Array.isArray(req.body?.options)
      ? req.body.options.map((o: unknown) => (typeof o === 'string' ? o.trim() : ''))
      : [];
    const correctIndex = Number(req.body?.correctIndex);

    const subj = store.content.subjects.find((s) => s.id === subjectId);
    if (
      !subj ||
      !question ||
      !explanation ||
      opts.length !== 4 ||
      opts.some((o: string) => !o) ||
      !Number.isInteger(correctIndex) ||
      correctIndex < 0 ||
      correctIndex > 3
    ) {
      res.status(400).json({ error: 'Valid subject, question, 4 options, correct answer, and explanation are required.' });
      return;
    }

    const entry: MysteryQuestionConfig = {
      id: `mys-${dateKey}-${crypto.randomBytes(2).toString('hex')}`,
      dateKey,
      subjectId: subj.id,
      subjectLabel: subj.name,
      question,
      options: opts as [string, string, string, string],
      correctIndex,
      explanation,
    };

    const nextList = (store.content.mysteryQuestions || []).filter((m) => m.dateKey !== dateKey);
    nextList.unshift(entry);
    store.content.mysteryQuestions = nextList.slice(0, 30);
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.json(entry);
  });

  app.put('/api/admin/achievements', requireSameOrigin, (req: Request, res: Response) => {
    const rawDefs = Array.isArray(req.body?.achievementDefinitions)
      ? req.body.achievementDefinitions
      : null;
    if (!rawDefs) {
      res.status(400).json({ error: 'Invalid achievement definitions array.' });
      return;
    }
    const baseById = new Map(DEFAULT_ACHIEVEMENT_DEFINITIONS.map((d) => [d.id, d]));
    const updatedDefs: AchievementDefinition[] = [];
    for (const item of rawDefs) {
      if (!item || typeof item !== 'object') continue;
      const base = baseById.get(item.id);
      if (!base) continue;
      updatedDefs.push({
        id: base.id,
        title: asNonEmptyString(item.title, 80) || base.title,
        description: asNonEmptyString(item.description, 240) || base.description,
        conditionLabel: asNonEmptyString(item.conditionLabel, 120) || base.conditionLabel,
        targetValue: Math.max(1, Math.min(5000, Math.floor(Number(item.targetValue) || base.targetValue))),
        enabled: typeof item.enabled === 'boolean' ? item.enabled : base.enabled,
      });
    }
    if (updatedDefs.length === 0) {
      res.status(400).json({ error: 'No valid achievements found to save.' });
      return;
    }
    store.content.achievementDefinitions = updatedDefs;
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.json({ achievementDefinitions: updatedDefs });
  });

  app.put('/api/admin/daily-updates', requireSameOrigin, (req: Request, res: Response) => {
    const body = req.body as Partial<DailyEducationalUpdates>;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid daily updates payload.' });
      return;
    }
    store.content.dailyUpdates = {
      ...store.content.dailyUpdates,
      ...body,
    };
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.json(store.content.dailyUpdates);
  });

  app.post('/api/admin/announcements', requireSameOrigin, (req: Request, res: Response) => {
    const title = asNonEmptyString(req.body?.title, 180);
    const body = asNonEmptyString(req.body?.body, 800);
    const tag =
      req.body?.tag === 'Study Resource' || req.body?.tag === 'Platform Update'
        ? req.body.tag
        : 'Exam Alert';
    const linkRaw = asNonEmptyString(req.body?.linkUrl, 300);
    const linkUrl = linkRaw ? sanitizeExternalHttpUrl(linkRaw) ?? undefined : undefined;
    const linkLabel = asNonEmptyString(req.body?.linkLabel, 80) || undefined;

    if (!title || !body) {
      res.status(400).json({ error: 'Announcement title and description are required.' });
      return;
    }

    const item: PlatformAnnouncement = {
      id: `ann-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      title,
      body,
      tag,
      date: new Date().toISOString().slice(0, 10),
      linkUrl,
      linkLabel,
    };

    store.content.announcements.unshift(item);
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.status(201).json(item);
  });

  app.delete('/api/admin/announcements/:id', requireSameOrigin, (req: Request, res: Response) => {
    const id = req.params.id;
    const before = store.content.announcements.length;
    store.content.announcements = store.content.announcements.filter((a) => a.id !== id);
    if (store.content.announcements.length === before) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }
    store.content.updatedAt = Date.now();
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/reset-defaults', requireSameOrigin, (_req: Request, res: Response) => {
    store.content = cloneInitialContent();
    saveStore(store);
    res.json(store.content);
  });

  if (process.env.NODE_ENV === 'production' && !IS_VERCEL) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else if (!IS_VERCEL && process.env.NODE_ENV !== 'production') {
    const vite = await import('vite');
    const viteServer = await vite.createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(viteServer.middlewares);
  }

  return app;
}

if (!IS_VERCEL) {
  createApp()
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`StudySprint server listening on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start StudySprint server:', err);
      process.exit(1);
    });
}
