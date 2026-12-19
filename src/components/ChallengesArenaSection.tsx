import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Brain,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  EyeOff,
  HelpCircle,
  History,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Swords,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import { BRAIN_CHALLENGE_CATEGORIES } from '../data/sscChallengeData';
import type {
  BadgeUnlockRecord,
  BrainChallengeCategory,
  DailyQuizAttempt,
  DifficultyLevel,
  PlatformContent,
  QuizBattleRoom,
  SpeedTestAttempt,
  SscStudentProgress,
  SscSubject,
  StudentStatsSummary,
} from '../types/ssc';
import {
  applyLocalBrainChallengeResult,
  applyLocalDailyChallengeAnswer,
  applyLocalDailyQuizResult,
  applyLocalMysteryResult,
  applyLocalSpeedTestResult,
  getBrowserLeaderboardAlias,
  getOrCreateBrowserPlayerId,
  setBrowserLeaderboardAlias,
} from '../utils/localGamification';
import {
  type BattleRoomPayload,
  type BrainPuzzlePublic,
  createBattleRoom,
  fetchBattleRoom,
  fetchBrainChallenges,
  fetchMyBattles,
  fetchTodayChallenges,
  joinBattleRoom,
  startMathsSpeedChallenge,
  submitBattleRoomAnswers,
  submitBrainChallenge,
  submitDailyChallengeActivity,
  submitDailyQuiz,
  submitMathsSpeedChallenge,
  submitMysteryQuestion,
  type SpeedChallengeStartPayload,
  type TodayChallengesPayload,
} from '../utils/studentAccountApi';

import { DemoStatsRibbon } from './DemoStatsRibbon';

type ChallengeSubTab =
  | 'daily-quiz'
  | 'daily-challenge'
  | 'mystery'
  | 'brain'
  | 'speed'
  | 'battle';

interface ChallengesArenaSectionProps {
  subjects: SscSubject[];
  content: PlatformContent;
  sscProgress: SscStudentProgress;
  demoDataEnabled?: boolean;
  onGamificationUpdated: (payload: {
    sscProgress?: SscStudentProgress;
    stats?: StudentStatsSummary;
    newlyUnlockedBadges?: BadgeUnlockRecord[];
  }) => void;
}

const SUB_TABS: { id: ChallengeSubTab; label: string; icon: typeof Zap }[] = [
  { id: 'daily-quiz', label: 'Daily Quiz (10 Qs)', icon: CalendarCheck },
  { id: 'daily-challenge', label: 'Daily Challenge (5)', icon: Sparkles },
  { id: 'mystery', label: 'Mystery Question', icon: HelpCircle },
  { id: 'brain', label: 'Brain Challenge', icon: Brain },
  { id: 'speed', label: 'Maths Speed Test', icon: Zap },
  { id: 'battle', label: 'Quiz Battle', icon: Swords },
];

export function ChallengesArenaSection({
  subjects,
  content,
  sscProgress,
  demoDataEnabled = true,
  onGamificationUpdated,
}: ChallengesArenaSectionProps) {
  const browserPlayerId = useMemo(() => getOrCreateBrowserPlayerId(), []);
  const [battleAlias, setBattleAlias] = useState(() => getBrowserLeaderboardAlias());
  const [aliasNotice, setAliasNotice] = useState(false);
  const [subTab, setSubTab] = useState<ChallengeSubTab>('daily-quiz');
  const [todayData, setTodayData] = useState<TodayChallengesPayload | null>(null);
  const [loadingToday, setLoadingToday] = useState(true);
  const [loadError, setLoadError] = useState('');

  // --- Daily Quiz State ---
  const [dqTimerSec, setDqTimerSec] = useState<15 | 30>(30);
  const [dqPhase, setDqPhase] = useState<'ready' | 'running' | 'result'>('ready');
  const [dqIdx, setDqIdx] = useState(0);
  const [dqAnswers, setDqAnswers] = useState<Record<string, number>>({});
  const [dqSecondsLeft, setDqSecondsLeft] = useState<number>(30);
  const [dqStartedAt, setDqStartedAt] = useState<number>(0);
  const [dqResult, setDqResult] = useState<{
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
  } | null>(null);
  const [dqSubmitting, setDqSubmitting] = useState(false);

  // --- Daily Challenge State ---
  const [dcBusyIdx, setDcBusyIdx] = useState<number | null>(null);
  const [dcLocalFeedback, setDcLocalFeedback] = useState<
    Record<number, { selectedIndex: number; correct: boolean; correctIndex: number; explanation: string }>
  >({});

  // --- Mystery Question State ---
  const [mysBusy, setMysBusy] = useState(false);
  const [mysFeedback, setMysFeedback] = useState<{
    selectedIndex: number;
    correct: boolean;
    correctIndex: number;
    explanation: string;
  } | null>(null);

  // --- Brain Challenge State ---
  const [brainPuzzles, setBrainPuzzles] = useState<BrainPuzzlePublic[]>([]);
  const [brainCat, setBrainCat] = useState<BrainChallengeCategory>('Mathematical Reasoning');
  const [brainDiff, setBrainDiff] = useState<'All' | DifficultyLevel>('All');
  const [brainAnswers, setBrainAnswers] = useState<
    Record<
      string,
      {
        selectedIndex: number;
        correct: boolean;
        correctIndex: number;
        explanation: string;
        xpEarned: number;
      }
    >
  >({});
  const [brainHiddenSeq, setBrainHiddenSeq] = useState<Record<string, boolean>>({});
  const [brainSubmittingId, setBrainSubmittingId] = useState<string | null>(null);

  // --- Maths Speed Test State ---
  const [speedDiff, setSpeedDiff] = useState<DifficultyLevel>('Medium');
  const [speedPhase, setSpeedPhase] = useState<'ready' | 'running' | 'result'>('ready');
  const [speedSession, setSpeedSession] = useState<SpeedChallengeStartPayload | null>(null);
  const [speedQIdx, setSpeedQIdx] = useState(0);
  const [speedInput, setSpeedInput] = useState('');
  const [speedTimeLeft, setSpeedTimeLeft] = useState(60);
  const [speedResponses, setSpeedResponses] = useState<{ questionId: string; userAnswer: number | null }[]>([]);
  const [speedResult, setSpeedResult] = useState<{
    attempt: SpeedTestAttempt;
    personalBestScore: number;
  } | null>(null);
  const [speedBusy, setSpeedBusy] = useState(false);
  const speedInputRef = useRef<HTMLInputElement>(null);

  // --- Quiz Battle State ---
  const [battleSubject, setBattleSubject] = useState('all');
  const [battleDifficulty, setBattleDifficulty] = useState<'All' | DifficultyLevel>('Medium');
  const [battleDuration, setBattleDuration] = useState(90);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [activeBattle, setActiveBattle] = useState<BattleRoomPayload | null>(null);
  const [battleAnswers, setBattleAnswers] = useState<Record<string, number>>({});
  const [battleQIdx, setBattleQIdx] = useState(0);
  const [battleStartedAt, setBattleStartedAt] = useState<number>(0);
  const [battleTimeLeft, setBattleTimeLeft] = useState<number>(90);
  const [battleHistory, setBattleHistory] = useState<QuizBattleRoom[]>([]);
  const [battleBusy, setBattleBusy] = useState(false);
  const [battleError, setBattleError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const subjectMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of subjects) map.set(s.id, s.shortName);
    return map;
  }, [subjects]);

  const loadChallenges = useCallback(async () => {
    setLoadingToday(true);
    setLoadError('');
    try {
      const [todayRes, brainRes] = await Promise.all([
        fetchTodayChallenges(),
        fetchBrainChallenges(),
      ]);
      setTodayData(todayRes);
      setBrainPuzzles(brainRes.puzzles);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load challenges.');
    } finally {
      setLoadingToday(false);
    }
  }, []);

  useEffect(() => {
    void loadChallenges();
  }, [loadChallenges]);

  const refreshBattles = useCallback(async () => {
    try {
      const data = await fetchMyBattles();
      setBattleHistory(data.rooms);
    } catch {
      // Ignore silent list errors
    }
  }, []);

  useEffect(() => {
    if (subTab === 'battle') {
      void refreshBattles();
    }
  }, [subTab, refreshBattles]);

  // Daily Quiz finish handler
  const handleFinishDailyQuiz = useCallback(
    async (answersToGrade: Record<string, number>) => {
      if (dqSubmitting || !todayData) return;
      setDqSubmitting(true);
      const elapsed = Math.max(1, Math.round((Date.now() - dqStartedAt) / 1000));
      try {
        const res = await submitDailyQuiz({
          answers: answersToGrade,
          timeSpentSeconds: elapsed,
        });
        const localRes = applyLocalDailyQuizResult(sscProgress, content, {
          dateKey: todayData.dateKey,
          questions: todayData.dailyQuiz.questions,
          breakdown: res.breakdown,
          answers: answersToGrade,
          timeSpentSeconds: elapsed,
        });
        setDqResult({
          attempt: localRes.attempt,
          breakdown: res.breakdown,
          alreadyRewardedToday: localRes.alreadyRewardedToday,
          xpEarned: localRes.xpEarned,
        });
        setDqPhase('result');
        onGamificationUpdated({
          sscProgress: localRes.nextProgress,
          newlyUnlockedBadges: localRes.newlyUnlockedBadges,
        });
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : 'Failed to grade Daily Quiz.');
      } finally {
        setDqSubmitting(false);
      }
    },
    [dqSubmitting, todayData, dqStartedAt, sscProgress, content, onGamificationUpdated]
  );

  // Per-question countdown timer in Daily Quiz
  const dqAnswersRef = useRef(dqAnswers);
  dqAnswersRef.current = dqAnswers;

  useEffect(() => {
    if (dqPhase !== 'running' || !todayData) return;
    const totalQs = todayData.dailyQuiz.questions.length;
    const id = window.setInterval(() => {
      setDqSecondsLeft((prev) => {
        if (prev <= 1) {
          if (dqIdx < totalQs - 1) {
            setDqIdx((idx) => idx + 1);
            return dqTimerSec;
          }
          window.clearInterval(id);
          void handleFinishDailyQuiz(dqAnswersRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [dqPhase, dqIdx, dqTimerSec, todayData, handleFinishDailyQuiz]);

  const startDailyQuiz = () => {
    setDqAnswers({});
    setDqIdx(0);
    setDqSecondsLeft(dqTimerSec);
    setDqStartedAt(Date.now());
    setDqResult(null);
    setDqPhase('running');
  };

  // Maths Speed Test timer & submit
  const speedResponsesRef = useRef(speedResponses);
  speedResponsesRef.current = speedResponses;
  const speedSessionRef = useRef(speedSession);
  speedSessionRef.current = speedSession;

  const finishSpeedRun = useCallback(
    async (responsesList: { questionId: string; userAnswer: number | null }[], secLeft: number) => {
      const sess = speedSessionRef.current;
      if (!sess || speedBusy) return;
      setSpeedBusy(true);
      try {
        const timeTaken = Math.max(1, sess.durationSeconds - secLeft);
        const res = await submitMathsSpeedChallenge({
          challengeToken: sess.challengeToken,
          responses: responsesList,
          timeTakenSeconds: timeTaken,
        });
        const localRes = applyLocalSpeedTestResult(sscProgress, content, res.attempt);
        setSpeedResult({
          attempt: localRes.attempt,
          personalBestScore: localRes.personalBestScore,
        });
        setSpeedPhase('result');
        onGamificationUpdated({
          sscProgress: localRes.nextProgress,
          newlyUnlockedBadges: localRes.newlyUnlockedBadges,
        });
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : 'Speed test submission failed.');
        setSpeedPhase('ready');
      } finally {
        setSpeedBusy(false);
      }
    },
    [speedBusy, sscProgress, content, onGamificationUpdated]
  );

  useEffect(() => {
    if (speedPhase !== 'running') return;
    const id = window.setInterval(() => {
      setSpeedTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          void finishSpeedRun(speedResponsesRef.current, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [speedPhase, finishSpeedRun]);

  const handleStartSpeedTest = async () => {
    setSpeedBusy(true);
    setLoadError('');
    try {
      const started = await startMathsSpeedChallenge(speedDiff);
      setSpeedSession(started);
      setSpeedQIdx(0);
      setSpeedInput('');
      setSpeedResponses([]);
      setSpeedResult(null);
      setSpeedTimeLeft(started.durationSeconds);
      setSpeedPhase('running');
      window.setTimeout(() => speedInputRef.current?.focus(), 60);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not start Speed Test.');
    } finally {
      setSpeedBusy(false);
    }
  };

  const handleSubmitSpeedAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!speedSession || speedPhase !== 'running') return;
    const activeQ = speedSession.questions[speedQIdx];
    if (!activeQ) return;
    const parsed = speedInput.trim() === '' ? null : Number(speedInput.trim());
    const nextList = [
      ...speedResponses,
      {
        questionId: activeQ.id,
        userAnswer: parsed !== null && Number.isFinite(parsed) ? parsed : null,
      },
    ];
    setSpeedResponses(nextList);
    setSpeedInput('');
    if (speedQIdx + 1 >= speedSession.questions.length) {
      void finishSpeedRun(nextList, speedTimeLeft);
    } else {
      setSpeedQIdx((i) => i + 1);
      speedInputRef.current?.focus();
    }
  };

  // Battle countdown timer
  const battleAnswersRef = useRef(battleAnswers);
  battleAnswersRef.current = battleAnswers;
  const activeBattleRef = useRef(activeBattle);
  activeBattleRef.current = activeBattle;

  const submitBattleNow = useCallback(async () => {
    const b = activeBattleRef.current;
    if (!b || battleBusy) return;
    setBattleBusy(true);
    setBattleError('');
    try {
      const elapsed = Math.max(1, Math.round((Date.now() - battleStartedAt) / 1000));
      const updated = await submitBattleRoomAnswers(b.room.code, battleAnswersRef.current, elapsed);
      setActiveBattle(updated);
      void refreshBattles();
    } catch (err) {
      setBattleError(err instanceof Error ? err.message : 'Could not submit battle answers.');
    } finally {
      setBattleBusy(false);
    }
  }, [battleBusy, battleStartedAt, refreshBattles]);

  const myParticipant = useMemo(() => {
    if (!activeBattle) return null;
    return activeBattle.room.participants.find((p) => p.studentId === browserPlayerId) || null;
  }, [activeBattle, browserPlayerId]);

  useEffect(() => {
    if (!activeBattle || !myParticipant || myParticipant.submittedAt) return;
    const id = window.setInterval(() => {
      setBattleTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          void submitBattleNow();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeBattle, myParticipant, submitBattleNow]);

  const filteredBrainPuzzles = useMemo(
    () =>
      brainPuzzles.filter(
        (b) => b.category === brainCat && (brainDiff === 'All' || b.difficulty === brainDiff)
      ),
    [brainPuzzles, brainCat, brainDiff]
  );

  const dateKey = todayData?.dateKey || '';
  const alreadyClaimedToday = useMemo(
    () =>
      Boolean(
        dateKey &&
          (sscProgress.dailyQuizHistory || []).some(
            (a) => a.dateKey === dateKey && a.rewardClaimed
          )
      ),
    [sscProgress.dailyQuizHistory, dateKey]
  );
  const solvedBrainSet = useMemo(
    () => new Set(sscProgress.brainRewardedIds || []),
    [sscProgress.brainRewardedIds]
  );
  const serverDailyChallengeRecord = dateKey
    ? sscProgress.dailyChallengeProgress?.[dateKey]
    : undefined;
  const serverMysteryAttempt = dateKey ? sscProgress.mysteryAttempts?.[dateKey] : undefined;

  return (
    <section aria-label="Interactive SSC Challenges & Brain Games" className="space-y-6">
      {demoDataEnabled && (
        <DemoStatsRibbon pageLabel="Challenges Arena — Unified Sample Progress" />
      )}
      {/* Header + Sub-tabs */}
      <div className="glass-surface space-y-4 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-[#6D28D9] dark:text-sky-300">
              Interactive SSC Learning Arena · Browser-Saved XP & Achievements
            </span>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Daily Quizzes, Brain Challenges & Quiz Battles
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-300/80">
              Practise daily 10-question tests across all 9 SSC subjects, crack 8 reasoning categories, beat the 60s Maths clock, or challenge a classmate live — zero login required.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-4 dark:border-[#172544]">
          {SUB_TABS.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#1E3A8A] via-[#6D28D9] to-[#0EA5E9] text-white shadow-sm'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {loadError && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800 dark:border-rose-500/35 dark:bg-rose-950/35 dark:text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{loadError}</span>
          </div>
        )}
      </div>

      {loadingToday && !todayData ? (
        <div className="glass-surface rounded-3xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Loading today’s SSC quizzes and challenges…
        </div>
      ) : null}

      {/* 1. DAILY QUIZ SYSTEM */}
      {subTab === 'daily-quiz' && todayData && (
        <div className="space-y-5">
          {dqPhase === 'ready' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="glass-surface space-y-4 rounded-3xl p-6 lg:col-span-7">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0284C7] dark:text-sky-300">
                    {todayData.dailyQuiz.title}
                  </span>
                  {alreadyClaimedToday && (
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      Today’s XP Reward Claimed
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  10-Question Multi-Subject Daily Quiz
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Covers all 9 Maharashtra SSC Class 10 subjects. Earn +10 XP per correct answer and +25 XP bonus for a 100% score on your first daily attempt. Retakes remain open for extra practice without duplicate XP.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Per-Question Timer:
                  </span>
                  {([15, 30] as const).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDqTimerSec(sec)}
                      className={`h-9 cursor-pointer rounded-xl border px-3.5 font-mono text-xs font-bold ${
                        dqTimerSec === sec
                          ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-300'
                      }`}
                    >
                      {sec}s / Question
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={startDailyQuiz}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white electric-cta"
                >
                  <Play className="h-4 w-4" />
                  <span>
                    {alreadyClaimedToday
                      ? 'Retake Daily Quiz (Practice)'
                      : 'Start Today’s Daily Quiz'}
                  </span>
                </button>
              </div>

              <div className="glass-surface space-y-3 rounded-3xl p-6 lg:col-span-5">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <History className="h-4 w-4 text-[#6D28D9] dark:text-violet-300" />
                  <span>Daily Quiz History ({(sscProgress.dailyQuizHistory || []).length})</span>
                </div>
                {(sscProgress.dailyQuizHistory || []).length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                    No daily quiz attempts yet. Complete today’s 10 questions to build your history!
                  </p>
                ) : (
                  <ul className="max-h-60 space-y-2 overflow-y-auto pr-1">
                    {(sscProgress.dailyQuizHistory || []).slice(0, 10).map((att) => (
                      <li
                        key={att.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs dark:border-[#172544] dark:bg-[#050A17]"
                      >
                        <div>
                          <div className="font-mono font-bold text-slate-900 dark:text-white">
                            {att.dateKey} · {att.score}/{att.total}
                          </div>
                          <div className="text-[11px] text-slate-500 tabular-nums">
                            {att.timeSpentSeconds}s · {att.xpEarned > 0 ? `+${att.xpEarned} XP` : 'Practice Retake'}
                          </div>
                        </div>
                        <span className="rounded-lg bg-sky-50 px-2 py-1 font-mono text-xs font-bold text-[#1E3A8A] tabular-nums dark:bg-sky-500/15 dark:text-sky-300">
                          {att.accuracyPct}%
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {dqPhase === 'running' && todayData.dailyQuiz.questions[dqIdx] && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="glass-surface space-y-5 rounded-3xl p-6 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#172544]">
                  <div>
                    <div className="text-xs font-semibold text-[#6D28D9] dark:text-violet-300">
                      {subjectMap.get(todayData.dailyQuiz.questions[dqIdx].subjectId) ||
                        todayData.dailyQuiz.questions[dqIdx].subjectId}{' '}
                      · {todayData.dailyQuiz.questions[dqIdx].chapterTitle}
                    </div>
                    <div className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      Question {dqIdx + 1} of {todayData.dailyQuiz.questions.length} ·{' '}
                      {todayData.dailyQuiz.questions[dqIdx].difficulty}
                    </div>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${
                      dqSecondsLeft <= 5
                        ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-300'
                        : 'border-sky-200 bg-sky-50 text-[#1E3A8A] dark:border-sky-500/35 dark:bg-sky-950/40 dark:text-sky-300'
                    }`}
                  >
                    <Clock className="h-4 w-4" />
                    <span>{dqSecondsLeft}s</span>
                  </div>
                </div>

                <h3 className="text-base font-bold leading-snug text-slate-900 sm:text-lg dark:text-white">
                  {dqIdx + 1}. {todayData.dailyQuiz.questions[dqIdx].question}
                </h3>

                <div className="space-y-2.5">
                  {todayData.dailyQuiz.questions[dqIdx].options.map((opt, optIdx) => {
                    const qId = todayData.dailyQuiz.questions[dqIdx].id;
                    const chosen = dqAnswers[qId] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setDqAnswers((prev) => ({
                            ...prev,
                            [qId]: optIdx,
                          }))
                        }
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left text-sm transition-all ${
                          chosen
                            ? 'border-[#1E3A8A] bg-sky-50/85 font-semibold text-[#1E3A8A] dark:border-sky-400 dark:bg-sky-950/40 dark:text-sky-200'
                            : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-sky-300 dark:border-[#172544] dark:bg-[#050A17] dark:text-slate-200'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                            chosen
                              ? 'bg-[#1E3A8A] text-white dark:bg-sky-400 dark:text-slate-950'
                              : 'bg-white text-slate-600 dark:bg-[#0A1328] dark:text-slate-300'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-[#172544]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={dqIdx === 0}
                      onClick={() => {
                        setDqIdx((i) => Math.max(0, i - 1));
                        setDqSecondsLeft(dqTimerSec);
                      }}
                      className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      disabled={dqIdx === todayData.dailyQuiz.questions.length - 1}
                      onClick={() => {
                        setDqIdx((i) =>
                          Math.min(todayData.dailyQuiz.questions.length - 1, i + 1)
                        );
                        setDqSecondsLeft(dqTimerSec);
                      }}
                      className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={dqSubmitting}
                    onClick={() => void handleFinishDailyQuiz(dqAnswers)}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 text-xs font-semibold text-white shadow-sm disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {dqSubmitting
                        ? 'Grading…'
                        : `Submit Quiz (${Object.keys(dqAnswers).length}/${todayData.dailyQuiz.questions.length})`}
                    </span>
                  </button>
                </div>
              </div>

              <div className="glass-surface space-y-4 rounded-3xl p-5 lg:col-span-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Question Navigation Panel
                </h4>
                <div className="grid grid-cols-5 gap-2">
                  {todayData.dailyQuiz.questions.map((q, idx) => {
                    const active = idx === dqIdx;
                    const answered = dqAnswers[q.id] !== undefined;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setDqIdx(idx);
                          setDqSecondsLeft(dqTimerSec);
                        }}
                        className={`h-10 cursor-pointer rounded-xl border font-mono text-xs font-bold ${
                          active
                            ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                            : answered
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#172544] dark:bg-[#050A17] dark:text-slate-300'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {dqPhase === 'result' && dqResult && (
            <div className="space-y-5">
              <div className="glass-surface space-y-4 rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-[#1E3A8A] dark:bg-sky-500/15 dark:text-sky-300">
                      <Trophy className="h-6 w-6" />
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-[#6D28D9] dark:text-violet-300">
                        Daily Quiz Analysis · {dqResult.attempt.dateKey}
                      </div>
                      <h3 className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                        Score: {dqResult.attempt.score}/{dqResult.attempt.total} (
                        {dqResult.attempt.accuracyPct}%)
                      </h3>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={startDailyQuiz}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#6D28D9] px-4 text-xs font-semibold text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Retake Quiz</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDqPhase('ready')}
                      className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
                    >
                      Back to Overview
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 tabular-nums">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-500/30 dark:bg-emerald-950/30">
                    <div className="text-xs text-emerald-700 dark:text-emerald-300">Correct</div>
                    <div className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                      {dqResult.attempt.score}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-500/30 dark:bg-rose-950/30">
                    <div className="text-xs text-rose-700 dark:text-rose-300">Incorrect</div>
                    <div className="font-mono text-2xl font-bold text-rose-700 dark:text-rose-300">
                      {dqResult.attempt.total - dqResult.attempt.score}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3 dark:border-sky-500/30 dark:bg-sky-950/30">
                    <div className="text-xs text-[#0284C7] dark:text-sky-300">Accuracy</div>
                    <div className="font-mono text-2xl font-bold text-[#1E3A8A] dark:text-sky-300">
                      {dqResult.attempt.accuracyPct}%
                    </div>
                  </div>
                  <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-3 dark:border-violet-500/30 dark:bg-violet-950/30">
                    <div className="text-xs text-[#6D28D9] dark:text-violet-300">XP Earned</div>
                    <div className="font-mono text-2xl font-bold text-[#6D28D9] dark:text-violet-300">
                      +{dqResult.xpEarned}
                    </div>
                  </div>
                </div>

                {dqResult.alreadyRewardedToday && (
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                    Retake mode: Today’s Daily Quiz XP reward was already credited on your first submission.
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Answer Review & Explanations
                </h4>
                {todayData.dailyQuiz.questions.map((q, idx) => {
                  const row = dqResult.breakdown.find((b) => b.questionId === q.id);
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {idx + 1}. {q.question}
                        </p>
                        {row?.correct ? (
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-600">
                            <CheckCircle2 className="h-4 w-4" /> Correct
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-600">
                            <XCircle className="h-4 w-4" /> Incorrect
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        <div>
                          Your answer:{' '}
                          {row && row.selectedIndex !== null
                            ? `(${String.fromCharCode(65 + row.selectedIndex)}) ${q.options[row.selectedIndex]}`
                            : 'Not answered'}
                        </div>
                        <div className="text-emerald-700 dark:text-emerald-300">
                          Correct answer:{' '}
                          {row
                            ? `(${String.fromCharCode(65 + row.correctIndex)}) ${q.options[row.correctIndex]}`
                            : ''}
                        </div>
                      </div>
                      <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700 dark:bg-[#050A17] dark:text-slate-300">
                        <span className="font-bold">Explanation: </span>
                        {row?.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. DAILY LEARNING CHALLENGE (5 Activities) */}
      {subTab === 'daily-challenge' && todayData && (
        <div className="space-y-4">
          {(() => {
            const totalActs = todayData.dailyChallenge.activities.length;
            const completedIndices = new Set(
              serverDailyChallengeRecord?.completedIndices ||
                Object.keys(dcLocalFeedback).map(Number)
            );
            const completedCount = completedIndices.size;
            const pct = totalActs > 0 ? Math.round((completedCount / totalActs) * 100) : 0;

            return (
              <>
                <div className="glass-surface space-y-3 rounded-3xl p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        Today’s 5-Activity Daily Learning Challenge
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Complete Maths, Science, Language, General Knowledge, and Logical Reasoning to unlock today’s Daily Hero progress and +30 XP completion reward.
                      </p>
                    </div>
                    <div className="font-mono text-sm font-bold text-[#6D28D9] tabular-nums dark:text-sky-300">
                      {completedCount} / {totalActs} Completed ({pct}%)
                    </div>
                  </div>

                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#050A17]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#1E3A8A] via-[#6D28D9] to-[#0EA5E9] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {serverDailyChallengeRecord?.completedAll && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-bold text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-950/35 dark:text-emerald-200">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        Daily Challenge Completed! +30 XP Completion Bonus Awarded ({dateKey}).
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {todayData.dailyChallenge.activities.map((act, idx) => {
                    const savedSel =
                      serverDailyChallengeRecord?.selectedAnswers[String(idx)] ??
                      dcLocalFeedback[idx]?.selectedIndex;
                    const isDone = completedIndices.has(idx);
                    const correctIdx = dcLocalFeedback[idx]?.correctIndex;
                    const expl = dcLocalFeedback[idx]?.explanation;
                    const wasCorrect =
                      serverDailyChallengeRecord?.correctIndices?.includes(idx) ??
                      dcLocalFeedback[idx]?.correct;

                    return (
                      <div
                        key={act.id}
                        className="glass-card space-y-3 rounded-2xl p-5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-bold">
                          <span className="text-[#0284C7] dark:text-sky-300">
                            {act.title} · {act.subjectLabel}
                          </span>
                          {isDone && (
                            <span
                              className={`inline-flex items-center gap-1 ${
                                wasCorrect
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Done
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {act.question}
                        </p>
                        <div className="space-y-1.5">
                          {act.options.map((opt, optIdx) => {
                            const pickedThis = savedSel === optIdx;
                            const isCorrectOpt = isDone && correctIdx === optIdx;
                            let cls =
                              'border-slate-200 bg-white text-slate-700 hover:border-sky-300 dark:border-[#172544] dark:bg-[#0A1328] dark:text-slate-200';
                            if (isDone) {
                              if (isCorrectOpt || (pickedThis && wasCorrect)) {
                                cls =
                                  'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-200';
                              } else if (pickedThis) {
                                cls =
                                  'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500/50 dark:bg-rose-950/40 dark:text-rose-200';
                              }
                            }
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={isDone || dcBusyIdx === idx}
                                onClick={async () => {
                                  setDcBusyIdx(idx);
                                  try {
                                    const res = await submitDailyChallengeActivity({
                                      activityIndex: idx,
                                      selectedIndex: optIdx,
                                    });
                                    setDcLocalFeedback((prev) => ({
                                      ...prev,
                                      [idx]: {
                                        selectedIndex: optIdx,
                                        correct: res.correct,
                                        correctIndex: res.correctIndex,
                                        explanation: res.explanation,
                                      },
                                    }));
                                    const localRes = applyLocalDailyChallengeAnswer(sscProgress, content, {
                                      dateKey: todayData.dateKey,
                                      activityIndex: idx,
                                      activityType: act.type,
                                      subjectLabel: act.subjectLabel,
                                      selectedIndex: optIdx,
                                      correct: res.correct,
                                    });
                                    onGamificationUpdated({
                                      sscProgress: localRes.nextProgress,
                                      newlyUnlockedBadges: localRes.newlyUnlockedBadges,
                                    });
                                  } finally {
                                    setDcBusyIdx(null);
                                  }
                                }}
                                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors disabled:cursor-default ${cls}`}
                              >
                                <span>
                                  <span className="mr-1.5 font-mono font-bold">
                                    ({String.fromCharCode(65 + optIdx)})
                                  </span>
                                  {opt}
                                </span>
                                {isDone && (isCorrectOpt || (pickedThis && wasCorrect)) && (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {isDone && expl && (
                          <p className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-[#050A17] dark:text-slate-300">
                            <span className="font-bold">Explanation: </span>
                            {expl}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* 3. MYSTERY QUESTION */}
      {subTab === 'mystery' && todayData && (
        <div className="glass-surface mx-auto max-w-2xl space-y-4 rounded-3xl p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#6D28D9] dark:text-violet-300">
              Daily Surprise Question · {todayData.mysteryQuestion.subjectLabel}
            </span>
            <span className="font-mono text-xs text-slate-400">
              {todayData.mysteryQuestion.dateKey}
            </span>
          </div>

          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {todayData.mysteryQuestion.question}
          </h3>

          {(() => {
            const answered = Boolean(serverMysteryAttempt || mysFeedback);
            const selectedIdx =
              serverMysteryAttempt?.selectedIndex ?? mysFeedback?.selectedIndex;
            const correctIdx = mysFeedback?.correctIndex;
            const explanation = mysFeedback?.explanation;
            const wasCorrect =
              serverMysteryAttempt?.correct ?? mysFeedback?.correct;

            return (
              <>
                <div className="space-y-2">
                  {todayData.mysteryQuestion.options.map((opt, idx) => {
                    const isPicked = selectedIdx === idx;
                    const isRight = answered && (correctIdx === idx || (isPicked && Boolean(wasCorrect)));
                    let cls =
                      'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-sky-300 dark:border-[#172544] dark:bg-[#050A17] dark:text-slate-200';
                    if (answered) {
                      if (isRight) {
                        cls =
                          'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-200';
                      } else if (isPicked) {
                        cls =
                          'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500/50 dark:bg-rose-950/40 dark:text-rose-200';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={answered || mysBusy}
                        onClick={async () => {
                          setMysBusy(true);
                          try {
                            const res = await submitMysteryQuestion(idx);
                            setMysFeedback({
                              selectedIndex: idx,
                              correct: res.attempt.correct,
                              correctIndex: res.correctIndex,
                              explanation: res.explanation,
                            });
                            const localRes = applyLocalMysteryResult(sscProgress, content, {
                              dateKey: todayData.dateKey,
                              questionId: todayData.mysteryQuestion.id,
                              subjectId: todayData.mysteryQuestion.subjectId,
                              subjectLabel: todayData.mysteryQuestion.subjectLabel,
                              selectedIndex: idx,
                              correct: res.attempt.correct,
                            });
                            onGamificationUpdated({
                              sscProgress: localRes.nextProgress,
                              newlyUnlockedBadges: localRes.newlyUnlockedBadges,
                            });
                          } finally {
                            setMysBusy(false);
                          }
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default ${cls}`}
                      >
                        <span>
                          <span className="mr-2 font-mono font-bold">
                            ({String.fromCharCode(65 + idx)})
                          </span>
                          {opt}
                        </span>
                        {answered && isRight && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                        {answered && isPicked && !isRight && <XCircle className="h-4 w-4 text-rose-600" />}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs dark:border-emerald-500/30 dark:bg-emerald-950/30">
                    <div className="font-bold text-emerald-800 dark:text-emerald-200">
                      {serverMysteryAttempt
                        ? serverMysteryAttempt.correct
                          ? `Solved! Earned +${serverMysteryAttempt.xpEarned} XP today.`
                          : 'Participated today! Come back tomorrow for a new Mystery Question.'
                        : mysFeedback?.correct
                          ? 'Solved! Earned +10 XP today.'
                          : 'Nice try! Come back tomorrow for a new Mystery Question.'}
                    </div>
                    {explanation && (
                      <p className="text-slate-700 dark:text-slate-200">
                        <span className="font-bold">Explanation: </span>
                        {explanation}
                      </p>
                    )}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* 4. BRAIN CHALLENGE (8 Categories) */}
      {subTab === 'brain' && (
        <div className="space-y-4">
          <div className="glass-surface space-y-3 rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Brain Challenge Categories (8 Modes)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Earn +10 XP the first time you solve each puzzle correctly.
                </p>
              </div>
              <select
                value={brainDiff}
                onChange={(e) => setBrainDiff(e.target.value as 'All' | DifficultyLevel)}
                aria-label="Filter Brain Challenge difficulty"
                className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {BRAIN_CHALLENGE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setBrainCat(cat)}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    brainCat === cat
                      ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white dark:bg-sky-600'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {filteredBrainPuzzles.map((puzzle) => {
              const fb = brainAnswers[puzzle.id];
              const isHiddenMemory = Boolean(brainHiddenSeq[puzzle.id]);
              const isSolvedPreviously = solvedBrainSet.has(puzzle.id);
              return (
                <div
                  key={puzzle.id}
                  className="glass-card flex flex-col justify-between gap-3 rounded-2xl p-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-[#0284C7] dark:text-sky-300">{puzzle.difficulty}</span>
                      {isSolvedPreviously && (
                        <span className="text-emerald-600 dark:text-emerald-400">Solved (+10 XP claimed)</span>
                      )}
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {puzzle.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {puzzle.instructions}
                    </p>

                    {puzzle.memorySequence && (
                      <div className="space-y-2 rounded-xl border border-violet-200 bg-violet-50/70 p-3 dark:border-violet-500/35 dark:bg-violet-950/30">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#6D28D9] dark:text-violet-300">
                          <span>Memory Sequence</span>
                          <button
                            type="button"
                            onClick={() =>
                              setBrainHiddenSeq((prev) => ({
                                ...prev,
                                [puzzle.id]: !prev[puzzle.id],
                              }))
                            }
                            className="inline-flex cursor-pointer items-center gap-1 underline"
                          >
                            {isHiddenMemory ? (
                              <>
                                <Eye className="h-3 w-3" /> Show
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3" /> Hide & Answer
                              </>
                            )}
                          </button>
                        </div>
                        {!isHiddenMemory ? (
                          <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                            {puzzle.memorySequence}
                          </div>
                        ) : (
                          <div className="text-xs italic text-slate-500 dark:text-slate-400">
                            Hidden — answer from memory below!
                          </div>
                        )}
                      </div>
                    )}

                    <p className="text-xs font-semibold leading-relaxed text-slate-800 dark:text-slate-100">
                      {puzzle.prompt}
                    </p>

                    <div className="space-y-1.5">
                      {puzzle.options.map((opt, optIdx) => {
                        const isPicked = fb?.selectedIndex === optIdx;
                        const isRight = Boolean(fb && fb.correctIndex === optIdx);
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={Boolean(fb) || brainSubmittingId === puzzle.id}
                            onClick={async () => {
                              setBrainSubmittingId(puzzle.id);
                              try {
                                const res = await submitBrainChallenge({
                                  questionId: puzzle.id,
                                  selectedIndex: optIdx,
                                });
                                const localRes = applyLocalBrainChallengeResult(sscProgress, content, {
                                  questionId: puzzle.id,
                                  category: puzzle.category,
                                  difficulty: puzzle.difficulty,
                                  title: puzzle.title,
                                  selectedIndex: optIdx,
                                  correct: res.correct,
                                });
                                setBrainAnswers((prev) => ({
                                  ...prev,
                                  [puzzle.id]: {
                                    selectedIndex: optIdx,
                                    correct: res.correct,
                                    correctIndex: res.correctIndex,
                                    explanation: res.explanation,
                                    xpEarned: localRes.xpEarned,
                                  },
                                }));
                                onGamificationUpdated({
                                  sscProgress: localRes.nextProgress,
                                  newlyUnlockedBadges: localRes.newlyUnlockedBadges,
                                });
                              } finally {
                                setBrainSubmittingId(null);
                              }
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors disabled:cursor-default ${
                              fb
                                ? isRight
                                  ? 'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-200'
                                  : isPicked
                                    ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500/50 dark:bg-rose-950/40 dark:text-rose-200'
                                    : 'border-slate-200 bg-white text-slate-600 dark:border-[#172544] dark:bg-[#0A1328] dark:text-slate-400'
                                : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300 dark:border-[#172544] dark:bg-[#0A1328] dark:text-slate-200'
                            }`}
                          >
                            <span>
                              <span className="mr-1.5 font-mono font-bold">
                                ({String.fromCharCode(65 + optIdx)})
                              </span>
                              {opt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {fb && (
                    <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700 dark:bg-[#050A17] dark:text-slate-300">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {fb.correct
                          ? fb.xpEarned > 0
                            ? `Correct! +${fb.xpEarned} XP awarded.`
                            : 'Correct!'
                          : 'Incorrect'}
                      </div>
                      <p className="mt-1">{fb.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. MATHS SPEED CHALLENGE (60 Seconds) */}
      {subTab === 'speed' && (
        <div className="glass-surface mx-auto max-w-3xl space-y-5 rounded-3xl p-6">
          {speedPhase === 'ready' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#0284C7] dark:text-sky-300">
                    60-Second Timed Sprint · 8 SSC Maths Topics
                  </span>
                  <h3 className="mt-0.5 text-xl font-extrabold text-slate-900 dark:text-white">
                    Maths Speed Challenge
                  </h3>
                </div>
                <div className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 font-mono text-xs font-bold text-[#1E3A8A] tabular-nums dark:border-sky-500/35 dark:bg-sky-950/40 dark:text-sky-300">
                  Personal Best: {sscProgress.speedTestBestScore || 0} pts
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Solve rapid-fire problems across Addition, Subtraction, Multiplication, Division, Algebra, Geometry, Percentage, and Equation Solving in 60 seconds. Server-verified scoring!
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {(['Easy', 'Medium', 'Hard'] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setSpeedDiff(diff)}
                    className={`h-9 cursor-pointer rounded-xl border px-4 text-xs font-bold ${
                      speedDiff === diff
                        ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-300'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={speedBusy}
                onClick={() => void handleStartSpeedTest()}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white electric-cta disabled:opacity-50"
              >
                <Zap className="h-4 w-4" />
                <span>{speedBusy ? 'Generating Problems…' : 'Start 60-Second Speed Test'}</span>
              </button>
            </>
          )}

          {speedPhase === 'running' && speedSession && speedSession.questions[speedQIdx] && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-[#172544]">
                <div>
                  <span className="text-xs font-bold text-[#6D28D9] dark:text-violet-300">
                    {speedSession.questions[speedQIdx].topic} · {speedSession.difficulty}
                  </span>
                  <div className="font-mono text-xs text-slate-500 tabular-nums">
                    Problem {speedQIdx + 1} of {speedSession.questions.length} · Answered{' '}
                    {speedResponses.length}
                  </div>
                </div>
                <div
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-mono text-base font-extrabold tabular-nums ${
                    speedTimeLeft <= 10
                      ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-300'
                      : 'border-sky-200 bg-sky-50 text-[#1E3A8A] dark:border-sky-500/35 dark:bg-sky-950/40 dark:text-sky-300'
                  }`}
                >
                  <Clock className="h-4 w-4" />
                  <span>{speedTimeLeft}s</span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center dark:border-[#172544] dark:bg-[#050A17]">
                <div className="font-mono text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                  {speedSession.questions[speedQIdx].prompt}
                </div>
              </div>

              <form onSubmit={handleSubmitSpeedAnswer} className="flex flex-col gap-3 sm:flex-row">
                <input
                  ref={speedInputRef}
                  type="number"
                  step="any"
                  placeholder="Type numeric answer and press Enter…"
                  value={speedInput}
                  onChange={(e) => setSpeedInput(e.target.value)}
                  className="h-12 flex-1 rounded-xl border border-slate-300 bg-white px-4 font-mono text-lg font-bold text-slate-900 focus:border-[#0284C7] focus:outline-none dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                />
                <button
                  type="submit"
                  className="h-12 cursor-pointer rounded-xl px-6 text-sm font-bold text-white electric-cta"
                >
                  Submit Answer →
                </button>
                <button
                  type="button"
                  onClick={() => void finishSpeedRun(speedResponses, speedTimeLeft)}
                  className="h-12 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-300"
                >
                  Finish Early
                </button>
              </form>
            </div>
          )}

          {speedPhase === 'result' && speedResult && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#6D28D9] dark:text-violet-300">
                    Maths Speed Result · {speedResult.attempt.difficulty}
                  </span>
                  <h3 className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                    Score: {speedResult.attempt.score} pts · Accuracy {speedResult.attempt.accuracyPct}%
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSpeedPhase('ready')}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#6D28D9] px-4 text-xs font-semibold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Play Again</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 tabular-nums">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-500/30 dark:bg-emerald-950/30">
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-300">Correct</div>
                  <div className="font-mono text-xl font-bold text-emerald-700 dark:text-emerald-300">
                    {speedResult.attempt.correctCount}
                  </div>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-500/30 dark:bg-rose-950/30">
                  <div className="text-[11px] text-rose-700 dark:text-rose-300">Incorrect</div>
                  <div className="font-mono text-xl font-bold text-rose-700 dark:text-rose-300">
                    {speedResult.attempt.incorrectCount}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-[#172544] dark:bg-[#050A17]">
                  <div className="text-[11px] text-slate-500">Time Taken</div>
                  <div className="font-mono text-xl font-bold text-slate-900 dark:text-white">
                    {speedResult.attempt.timeTakenSeconds}s
                  </div>
                </div>
                <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3 dark:border-sky-500/30 dark:bg-sky-950/30">
                  <div className="text-[11px] text-[#0284C7] dark:text-sky-300">Personal Best</div>
                  <div className="font-mono text-xl font-bold text-[#1E3A8A] dark:text-sky-300">
                    {speedResult.personalBestScore}
                  </div>
                </div>
                <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-3 dark:border-violet-500/30 dark:bg-violet-950/30">
                  <div className="text-[11px] text-[#6D28D9] dark:text-violet-300">XP Earned</div>
                  <div className="font-mono text-xl font-bold text-[#6D28D9] dark:text-violet-300">
                    +{speedResult.attempt.xpEarned}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. QUIZ BATTLE (Multiplayer Match with Room Code — Open Access) */}
      {subTab === 'battle' && (
        <div className="space-y-5">
          {!activeBattle ? (
            <div className="space-y-4">
              <div className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-slate-900 dark:text-white">Open Quiz Battles: </span>
                  Create or join a live SSC battle code directly without signing in.
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const saved = setBrowserLeaderboardAlias(battleAlias);
                    setBattleAlias(saved);
                    setAliasNotice(true);
                    window.setTimeout(() => setAliasNotice(false), 1800);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    maxLength={28}
                    value={battleAlias}
                    onChange={(e) => setBattleAlias(e.target.value)}
                    aria-label="Your Quiz Battle nickname"
                    placeholder="Player nickname"
                    className="h-9 w-40 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                  />
                  <button
                    type="submit"
                    className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#1E3A8A] hover:border-sky-300 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-sky-300"
                  >
                    {aliasNotice ? 'Saved' : 'Set Nickname'}
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="glass-surface space-y-4 rounded-3xl p-5 lg:col-span-6">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Create New Quiz Battle
                  </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <select
                    value={battleSubject}
                    onChange={(e) => setBattleSubject(e.target.value)}
                    aria-label="Battle subject"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                  >
                    <option value="all">All 9 Subjects</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.shortName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={battleDifficulty}
                    onChange={(e) =>
                      setBattleDifficulty(e.target.value as 'All' | DifficultyLevel)
                    }
                    aria-label="Battle difficulty"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                  >
                    <option value="All">All Difficulties</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                  <select
                    value={battleDuration}
                    onChange={(e) => setBattleDuration(Number(e.target.value))}
                    aria-label="Battle time limit"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                  >
                    <option value={60}>60 Seconds</option>
                    <option value={90}>90 Seconds</option>
                    <option value={120}>120 Seconds</option>
                  </select>
                </div>
                <button
                  type="button"
                  disabled={battleBusy}
                  onClick={async () => {
                    setBattleBusy(true);
                    setBattleError('');
                    try {
                      const payload = await createBattleRoom({
                        subjectId: battleSubject,
                        difficulty: battleDifficulty,
                        durationSeconds: battleDuration,
                      });
                      setActiveBattle(payload);
                      setBattleAnswers({});
                      setBattleQIdx(0);
                      setBattleStartedAt(Date.now());
                      setBattleTimeLeft(payload.room.durationSeconds);
                    } catch (err) {
                      setBattleError(
                        err instanceof Error ? err.message : 'Unable to create Quiz Battle.'
                      );
                    } finally {
                      setBattleBusy(false);
                    }
                  }}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-bold text-white electric-cta"
                >
                  <Swords className="h-4 w-4" />
                  <span>Create Challenge & Get Code</span>
                </button>
              </div>

              <div className="glass-surface space-y-4 rounded-3xl p-5 lg:col-span-6">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Join Friend’s Quiz Battle
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter 6-char room code (e.g. SSC49A)"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-sm font-bold uppercase text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                  />
                  <button
                    type="button"
                    disabled={battleBusy || !joinCodeInput.trim()}
                    onClick={async () => {
                      setBattleBusy(true);
                      setBattleError('');
                      try {
                        const payload = await joinBattleRoom(joinCodeInput.trim());
                        setActiveBattle(payload);
                        setBattleAnswers({});
                        setBattleQIdx(0);
                        setBattleStartedAt(Date.now());
                        setBattleTimeLeft(payload.room.durationSeconds);
                      } catch (err) {
                        setBattleError(
                          err instanceof Error ? err.message : 'Unable to join room.'
                        );
                      } finally {
                        setBattleBusy(false);
                      }
                    }}
                    className="h-10 cursor-pointer rounded-xl bg-[#1E3A8A] px-4 text-xs font-bold text-white hover:bg-[#1E40AF] disabled:opacity-50 dark:bg-sky-600"
                  >
                    Join Battle
                  </button>
                </div>

                {battleError && (
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {battleError}
                  </p>
                )}

                {battleHistory.length > 0 && (
                  <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-[#172544]">
                    <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      Your Battle Match History ({battleHistory.length})
                    </div>
                    <ul className="max-h-40 space-y-1.5 overflow-y-auto">
                      {battleHistory.map((rm) => (
                        <li
                          key={rm.code}
                          className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs dark:border-[#172544] dark:bg-[#050A17]"
                        >
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {rm.code} · {rm.status.toUpperCase()}
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              const payload = await fetchBattleRoom(rm.code);
                              setActiveBattle(payload);
                              setBattleAnswers({});
                              setBattleQIdx(0);
                              setBattleStartedAt(Date.now());
                              setBattleTimeLeft(payload.room.durationSeconds);
                            }}
                            className="cursor-pointer font-semibold text-[#0284C7] hover:underline dark:text-sky-300"
                          >
                            Open Room
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
            </div>
          ) : (
            <div className="glass-surface space-y-5 rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#172544]">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-xl border border-sky-300 bg-sky-50 px-3 py-1.5 font-mono text-sm font-extrabold text-[#1E3A8A] dark:border-sky-500/40 dark:bg-sky-950/40 dark:text-sky-300">
                    Code: {activeBattle.room.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(activeBattle.room.code);
                      setCopiedCode(true);
                      window.setTimeout(() => setCopiedCode(false), 1800);
                    }}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const updated = await fetchBattleRoom(activeBattle.room.code);
                      setActiveBattle(updated);
                    }}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Refresh Match</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveBattle(null);
                    void refreshBattles();
                  }}
                  className="cursor-pointer text-xs font-semibold text-slate-500 hover:underline"
                >
                  ← Back to Battle Lobby
                </button>
              </div>

              {activeBattle.ephemeralNotice && (
                <p className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
                  {activeBattle.ephemeralNotice}
                </p>
              )}

              {/* Question Play vs Submitted Result */}
              {!myParticipant?.submittedAt && activeBattle.questions[battleQIdx] ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#6D28D9] dark:text-violet-300">
                      Question {battleQIdx + 1} of {activeBattle.questions.length}
                    </span>
                    <span className="font-mono text-sm text-[#1E3A8A] tabular-nums dark:text-sky-300">
                      {battleTimeLeft}s left
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    {activeBattle.questions[battleQIdx].question}
                  </h4>

                  <div className="space-y-2">
                    {activeBattle.questions[battleQIdx].options.map((opt, idx) => {
                      const qId = activeBattle.questions[battleQIdx].id;
                      const chosen = battleAnswers[qId] === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setBattleAnswers((prev) => ({ ...prev, [qId]: idx }))
                          }
                          className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left text-sm ${
                            chosen
                              ? 'border-[#1E3A8A] bg-sky-50 font-semibold text-[#1E3A8A] dark:border-sky-400 dark:bg-sky-950/40 dark:text-sky-200'
                              : 'border-slate-200 bg-slate-50/70 text-slate-800 dark:border-[#172544] dark:bg-[#050A17] dark:text-slate-200'
                          }`}
                        >
                          <span className="font-mono font-bold">
                            ({String.fromCharCode(65 + idx)})
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={battleQIdx === 0}
                        onClick={() => setBattleQIdx((i) => Math.max(0, i - 1))}
                        className="h-9 cursor-pointer rounded-xl border border-slate-200 px-3 text-xs font-semibold disabled:opacity-40 dark:border-[#1E325C]"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={battleQIdx === activeBattle.questions.length - 1}
                        onClick={() =>
                          setBattleQIdx((i) =>
                            Math.min(activeBattle.questions.length - 1, i + 1)
                          )
                        }
                        className="h-9 cursor-pointer rounded-xl border border-slate-200 px-3 text-xs font-semibold disabled:opacity-40 dark:border-[#1E325C]"
                      >
                        Next
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={battleBusy}
                      onClick={() => void submitBattleNow()}
                      className="h-10 cursor-pointer rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 text-xs font-bold text-white"
                    >
                      Submit Battle Answers
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeBattle.room.status === 'completed' ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4 text-center dark:border-emerald-500/35 dark:bg-emerald-950/35">
                      <Trophy className="mx-auto h-7 w-7 text-amber-500" />
                      <h4 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                        {activeBattle.room.winnerStudentId === 'draw'
                          ? 'Battle Tied — Exact Draw!'
                          : activeBattle.room.winnerStudentId === browserPlayerId
                            ? 'Victory! You Won the Quiz Battle!'
                            : `${
                                activeBattle.room.participants.find(
                                  (p) => p.studentId === activeBattle.room.winnerStudentId
                                )?.displayName || 'Opponent'
                              } Won This Battle!`}
                      </h4>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-sky-200 bg-sky-50/75 p-4 text-center text-xs font-semibold text-[#1E3A8A] dark:border-sky-500/30 dark:bg-sky-950/30 dark:text-sky-200">
                      Your answers are submitted! Share code{' '}
                      <span className="font-mono font-bold">{activeBattle.room.code}</span> with an opponent and click Refresh Match once they finish.
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeBattle.room.participants.map((p) => (
                      <div
                        key={p.studentId}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-[#172544] dark:bg-[#050A17]"
                      >
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {p.displayName}{' '}
                          {p.studentId === browserPlayerId ? '(You)' : ''}
                        </div>
                        {p.submittedAt ? (
                          <div className="mt-1 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                            Score: {p.score}/{p.total} ({p.accuracyPct}%) · {p.timeTakenSeconds}s
                          </div>
                        ) : (
                          <div className="mt-1 text-xs text-amber-600 dark:text-amber-300">
                            Currently solving…
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
