import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  Calculator,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Crown,
  Eye,
  EyeOff,
  Flame,
  FlaskConical,
  History,
  Info,
  ListChecks,
  Lock,
  Medal,
  PieChart as PieChartIcon,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  SAMPLE_GAMIFICATION_DATA,
  buildSampleChapterMastery,
  type MasteryStatus,
  type SampleAchievementItem,
} from '../data/sampleGamificationData';
import {
  DEFAULT_ACHIEVEMENT_DEFINITIONS,
  LEVEL_TIERS,
} from '../data/sscChallengeData';
import type {
  AchievementDefinition,
  BadgeUnlockRecord,
  PlatformContent,
  SscStudentProgress,
  SscSubject,
  StudentStatsSummary,
} from '../types/ssc';
import {
  getBrowserLeaderboardAlias,
  setBrowserLeaderboardAlias,
} from '../utils/localGamification';
import { ThemeMode } from '../utils/storage';
import {
  fetchLeaderboard,
  type LeaderboardPayload,
  syncAnonymousLeaderboardScore,
} from '../utils/studentAccountApi';
import {
  AnalyticsConstellationBackdrop,
  AnimatedRankPodium,
  HoloMetricCard,
  XpOrbitalGauge,
} from './AnalyticsMotionStage';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  EASE_PREMIUM,
  ScrollReveal,
} from './MotionPrimitives';

interface AnalyticsLeaderboardSectionProps {
  subjects: SscSubject[];
  content: PlatformContent;
  studentStats: StudentStatsSummary;
  sscProgress: SscStudentProgress;
  theme: ThemeMode;
  demoDataEnabled?: boolean;
  onGamificationUpdated: (payload: {
    sscProgress?: SscStudentProgress;
    stats?: StudentStatsSummary;
    newlyUnlockedBadges?: BadgeUnlockRecord[];
  }) => void;
  onNavigateChallenges: () => void;
}

const MASTERY_STATUS_OPTIONS: ('All' | MasteryStatus)[] = [
  'All',
  'Mastered',
  'Almost Mastered',
  'Improving',
  'Learning',
  'Not Started',
];

function masteryBadgeClass(status: MasteryStatus): string {
  switch (status) {
    case 'Mastered':
      return 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/40';
    case 'Almost Mastered':
      return 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-500/40';
    case 'Improving':
      return 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-500/40';
    case 'Learning':
      return 'bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-500/40';
    case 'Not Started':
      return 'bg-slate-200/80 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600';
  }
}

function masteryBarClass(status: MasteryStatus): string {
  switch (status) {
    case 'Mastered':
      return 'bg-gradient-to-r from-emerald-500 to-teal-400';
    case 'Almost Mastered':
      return 'bg-gradient-to-r from-blue-600 to-sky-400';
    case 'Improving':
      return 'bg-gradient-to-r from-amber-500 to-orange-400';
    case 'Learning':
      return 'bg-gradient-to-r from-violet-600 to-purple-400';
    case 'Not Started':
      return 'bg-slate-400';
  }
}

function renderSampleAchievementIcon(icon: SampleAchievementItem['icon']) {
  const cls = 'h-4.5 w-4.5';
  switch (icon) {
    case 'sparkles':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'calculator':
      return <Calculator className={cls} aria-hidden="true" />;
    case 'flask':
      return <FlaskConical className={cls} aria-hidden="true" />;
    case 'target':
      return <Target className={cls} aria-hidden="true" />;
    case 'zap':
      return <Zap className={cls} aria-hidden="true" />;
    case 'brain':
      return <Brain className={cls} aria-hidden="true" />;
    case 'trophy':
      return <Trophy className={cls} aria-hidden="true" />;
    case 'flame':
      return <Flame className={cls} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={cls} aria-hidden="true" />;
    case 'sun':
      return <Sun className={cls} aria-hidden="true" />;
    case 'award':
      return <Award className={cls} aria-hidden="true" />;
    case 'crown':
      return <Crown className={cls} aria-hidden="true" />;
  }
}

function SampleTag() {
  return (
    <span className="rounded-md border border-amber-300 bg-amber-100/90 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-amber-900 uppercase dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-200">
      SAMPLE DATA
    </span>
  );
}

export function AnalyticsLeaderboardSection({
  subjects,
  content,
  studentStats,
  sscProgress,
  theme,
  demoDataEnabled = true,
  onGamificationUpdated,
  onNavigateChallenges,
}: AnalyticsLeaderboardSectionProps) {
  const isDark = theme === 'dark';

  const [sampleBoardPeriod, setSampleBoardPeriod] = useState<'weekly' | 'monthly' | 'overall'>('weekly');
  const [chapterSubjectFilter, setChapterSubjectFilter] = useState<string>('all');
  const [chapterStatusFilter, setChapterStatusFilter] = useState<'All' | MasteryStatus>('All');
  const [chapterSearch, setChapterSearch] = useState('');

  // Live browser leaderboard state (kept strictly separate from SAMPLE DATA)
  const [aliasInput, setAliasInput] = useState<string>(() => getBrowserLeaderboardAlias());
  const [aliasSavedNotice, setAliasSavedNotice] = useState(false);
  const [livePeriod, setLivePeriod] = useState<'weekly' | 'monthly' | 'overall'>('weekly');
  const [liveSortBy, setLiveSortBy] = useState<'xp' | 'quiz' | 'challenge'>('xp');
  const [leaderboard, setLeaderboard] = useState<LeaderboardPayload | null>(null);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [privacyBusy, setPrivacyBusy] = useState(false);
  const [boardError, setBoardError] = useState('');

  const loadLeaderboard = useCallback(async () => {
    setLoadingBoard(true);
    setBoardError('');
    try {
      const data = await fetchLeaderboard(livePeriod, liveSortBy);
      setLeaderboard(data);
    } catch (err) {
      setBoardError(err instanceof Error ? err.message : 'Unable to load leaderboard.');
    } finally {
      setLoadingBoard(false);
    }
  }, [livePeriod, liveSortBy]);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  const handleToggleAnonymous = async () => {
    setPrivacyBusy(true);
    try {
      const nextProgress: SscStudentProgress = {
        ...sscProgress,
        leaderboardAnonymous: !Boolean(sscProgress.leaderboardAnonymous),
      };
      onGamificationUpdated({ sscProgress: nextProgress });
      await syncAnonymousLeaderboardScore(studentStats, nextProgress);
      await loadLeaderboard();
    } catch {
      // Ignore transient network errors
    } finally {
      setPrivacyBusy(false);
    }
  };

  const handleSaveAlias = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedAlias = setBrowserLeaderboardAlias(aliasInput);
    setAliasInput(updatedAlias);
    setAliasSavedNotice(true);
    window.setTimeout(() => setAliasSavedNotice(false), 2000);
    try {
      await syncAnonymousLeaderboardScore(studentStats, sscProgress);
      await loadLeaderboard();
    } catch {
      // Ignore transient network errors
    }
  };

  const sample = SAMPLE_GAMIFICATION_DATA;
  const sampleLevel = sample.level;
  const sampleStats = sample.activityStats;

  const sampleBreakdownData = useMemo(
    () =>
      sample.xpBreakdown.map((item) => ({
        ...item,
        sharePct:
          sample.xpBreakdownTotal > 0
            ? Number(((item.xp / sample.xpBreakdownTotal) * 100).toFixed(1))
            : 0,
      })),
    [sample.xpBreakdown, sample.xpBreakdownTotal]
  );

  // Build all 60 chapter mastery rows using the REAL Maharashtra SSC syllabus chapters
  const allSampleChapters = useMemo(
    () => buildSampleChapterMastery(subjects),
    [subjects]
  );

  const chapterStatusSummary = useMemo(() => {
    const counts: Record<MasteryStatus, number> = {
      Mastered: 0,
      'Almost Mastered': 0,
      Improving: 0,
      Learning: 0,
      'Not Started': 0,
    };
    for (const c of allSampleChapters) {
      counts[c.masteryStatus] += 1;
    }
    return counts;
  }, [allSampleChapters]);

  const filteredChapters = useMemo(() => {
    const q = chapterSearch.trim().toLowerCase();
    return allSampleChapters.filter((ch) => {
      if (chapterSubjectFilter !== 'all' && ch.subjectId !== chapterSubjectFilter) return false;
      if (chapterStatusFilter !== 'All' && ch.masteryStatus !== chapterStatusFilter) return false;
      if (
        q &&
        !ch.chapterName.toLowerCase().includes(q) &&
        !ch.subjectName.toLowerCase().includes(q) &&
        !ch.shortSubject.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allSampleChapters, chapterSubjectFilter, chapterStatusFilter, chapterSearch]);

  const chapterCompletionChartData = useMemo(
    () =>
      sample.subjectAccuracy.map((s) => ({
        name: s.shortName,
        completed: s.completedChapters,
        remaining: Math.max(0, s.totalChapters - s.completedChapters),
        total: s.totalChapters,
      })),
    [sample.subjectAccuracy]
  );

  // Live real browser stats (kept strictly separate & zero-start)
  const achievementDefs: AchievementDefinition[] = useMemo(
    () =>
      content.achievementDefinitions && content.achievementDefinitions.length > 0
        ? content.achievementDefinitions
        : DEFAULT_ACHIEVEMENT_DEFINITIONS,
    [content.achievementDefinitions]
  );

  const unlockedMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of sscProgress.unlockedBadges || []) {
      map.set(b.id, b.unlockedAt);
    }
    return map;
  }, [sscProgress.unlockedBadges]);

  const liveLevel = studentStats.level;
  const liveXpRemaining =
    liveLevel.nextLevelXp !== null ? Math.max(0, liveLevel.nextLevelXp - liveLevel.currentXp) : 0;

  const tooltipStyle = {
    backgroundColor: isDark ? '#060D1E' : '#FFFFFF',
    border: `1px solid ${isDark ? '#1E325C' : '#CBD5E1'}`,
    borderRadius: '12px',
    color: isDark ? '#F8FAFC' : '#0F172A',
    fontSize: '12px',
  };

  const activeSampleLeaderboard = sample.leaderboards[sampleBoardPeriod];

  return (
    <section
      aria-label="Gamification, XP Levels, Achievements, Analytics & Leaderboard"
      className="space-y-6"
    >
      {demoDataEnabled && (
        <>
      {/* Clear Data Separation Notice */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300/80 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 dark:border-amber-500/35 dark:bg-amber-950/30 dark:text-amber-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
        <div>
          <span className="font-bold">SAMPLE DATA Preview (Complete Demonstration) · Real Activity Kept Separate: </span>
          All filled charts, 9 subjects, 60 chapters, 9 unlocked core badges, 12 achievements, quiz/exam histories, and anonymous leaderboard entries immediately below are clearly marked <span className="font-bold">SAMPLE DATA</span>. Your actual browser-saved progress stays cleanly separate in the bottom section, starts at 0, and updates automatically when you complete quizzes, MCQs, practice tests, and challenges.
        </div>
      </div>

      {/* ================================================================= */}
      {/* PART 1: COMPLETE FILLED SAMPLE DATA DASHBOARD                      */}
      {/* ================================================================= */}
      <div className="space-y-6" data-testid="sample-gamification-dashboard">
        {/* 1. Level 6 Expert Banner + 4K Orbital XP Gauge + All 6 Levels */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_PREMIUM }}
          className="glass-surface relative overflow-hidden rounded-3xl border border-violet-300/60 bg-gradient-to-br from-white via-indigo-50/40 to-sky-50/50 p-5 sm:p-6 dark:border-sky-400/35 dark:from-[#081229] dark:via-[#0D1333] dark:to-[#071832]"
        >
          <AnalyticsConstellationBackdrop isDark={isDark} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/80 to-transparent"
          />

          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-[#6D28D9] dark:text-sky-300">
                  <Crown className="animate-crown-levitate h-4 w-4 text-amber-500" aria-hidden="true" />
                  <span>SSC Gamification · XP Points, Live Activity &amp; Progress</span>
                </span>
                <SampleTag />
              </div>

              <div className="flex flex-wrap items-baseline gap-3">
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  Level {sampleLevel.currentLevel} —{' '}
                  <span className="bg-gradient-to-r from-[#1E3A8A] via-[#6D28D9] to-[#0EA5E9] bg-clip-text text-transparent dark:from-amber-300 dark:via-violet-300 dark:to-sky-300">
                    {sampleLevel.currentLevelName}
                  </span>
                </h2>
                <span className="rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-[#1E3A8A] tabular-nums dark:border-sky-500/40 dark:bg-sky-950/60 dark:text-sky-200">
                  <AnimatedCounter value={sampleLevel.totalXp} /> XP earned
                </span>
                <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 tabular-nums dark:border-emerald-500/35 dark:bg-emerald-950/45 dark:text-emerald-300">
                  +{sampleLevel.xpToday} XP Today
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                <span>
                  Starting XP:{' '}
                  <strong className="font-mono text-slate-900 dark:text-white">
                    {sampleLevel.startingXp.toLocaleString('en-IN')} XP
                  </strong>
                </span>
                <span>
                  Next Level:{' '}
                  <strong className="text-emerald-700 dark:text-emerald-300">
                    {sampleLevel.nextLevelLabel}
                  </strong>
                </span>
                <span>
                  Total Study Time:{' '}
                  <strong className="font-mono text-slate-900 dark:text-white">
                    {sampleStats.totalStudyTimeLabel}
                  </strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <XpOrbitalGauge
                totalXp={sampleLevel.totalXp}
                level={sampleLevel.currentLevel}
                levelName={sampleLevel.currentLevelName}
                progressPct={sampleLevel.tierProgressPct}
                subtitle="SAMPLE XP"
                accent="sample"
              />
              <div className="flex flex-col items-start gap-2.5 sm:items-end">
                <div className="holo-sheen rounded-2xl border border-violet-200/80 bg-white/85 px-4 py-2.5 text-left tabular-nums sm:text-right dark:border-violet-400/30 dark:bg-[#050A17]/85">
                  <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    Total XP · SAMPLE DATA
                  </div>
                  <div className="font-mono text-xl font-extrabold text-[#6D28D9] dark:text-sky-300">
                    {sampleLevel.totalXp.toLocaleString('en-IN')} XP
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onNavigateChallenges}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white electric-cta"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Earn Real XP in Arena</span>
                </button>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
              <span className="font-semibold">
                Tier Progress ({sampleLevel.tierProgressPct}%) — {sampleLevel.nextLevelLabel}
              </span>
              <span className="font-bold text-[#1E3A8A] dark:text-sky-300">
                {sampleLevel.displayXpEarned} · Starting {sampleLevel.startingXp.toLocaleString('en-IN')} XP
              </span>
            </div>
            <AnimatedProgressBar
              percentage={sampleLevel.tierProgressPct}
              completed
              fillClassName="bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F59E0B]"
              trackClassName="h-3.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-[#040919]/90 border border-slate-300/70 dark:border-sky-400/20"
              ariaLabel="Sample tier progress 100%"
            />
          </div>

          <div className="relative z-10 mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {sample.levelProgression.map((tier, idx) => {
              const isCurrent = tier.status === 'Current Level';
              const isCompleted = tier.status === 'Completed';
              return (
                <motion.div
                  key={tier.level}
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.36, delay: 0.05 + idx * 0.04, ease: EASE_PREMIUM }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  className={`holo-sheen rounded-2xl border p-3 text-center ${
                    isCurrent
                      ? 'holo-sheen-active border-[#6D28D9] bg-gradient-to-b from-violet-100/90 via-indigo-50/90 to-sky-100/70 shadow-md shadow-violet-500/15 ring-1 ring-[#6D28D9]/40 dark:border-amber-400/70 dark:from-violet-950/80 dark:via-[#121B42] dark:to-sky-950/60 dark:ring-amber-400/35'
                      : 'border-emerald-300/80 bg-emerald-50/75 dark:border-emerald-500/35 dark:bg-emerald-950/25'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    {isCurrent ? (
                      <Crown className="animate-crown-levitate h-3 w-3 text-amber-500" aria-hidden="true" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : null}
                    <span>Level {tier.level}</span>
                  </div>
                  <div className={`mt-1 text-sm font-extrabold ${isCurrent ? 'text-[#4C1D95] dark:text-amber-200' : 'text-slate-900 dark:text-white'}`}>
                    {tier.name}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] font-semibold text-[#0284C7] tabular-nums dark:text-sky-300">
                    {tier.minXp.toLocaleString('en-IN')} XP
                  </div>
                  <div
                    className={`mt-2 inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      isCurrent
                        ? 'bg-[#6D28D9] text-white dark:bg-amber-400 dark:text-slate-950'
                        : 'bg-emerald-600/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                    }`}
                  >
                    {tier.status}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* 2. Filled Live Activity & Progress Statistic Cards (12 Cards + Insights) */}
        <ScrollReveal className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <BarChart3 className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>Live Activity &amp; Progress Statistics</span>
              <SampleTag />
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Verified math: {sampleStats.correct} ÷ {sampleStats.answered} = {sampleStats.accuracyPct.toFixed(2)}%
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 tabular-nums">
            <HoloMetricCard className="glass-card rounded-2xl p-4" spotlightColor="rgba(37, 99, 235, 0.16)">
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Answered</span>
                  <ListChecks className="h-4 w-4 text-blue-600 dark:text-sky-300" aria-hidden="true" />
                </div>
                <div className="font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                  <AnimatedCounter value={sampleStats.answered} />
                </div>
                <AnimatedProgressBar percentage={100} fillClassName="bg-gradient-to-r from-blue-600 to-sky-400" trackClassName="h-1.5 rounded-full bg-slate-200/80 dark:bg-[#040919]" />
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card rounded-2xl p-4" spotlightColor="rgba(16, 185, 129, 0.16)">
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Correct</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                </div>
                <div className="font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  <AnimatedCounter value={sampleStats.correct} />
                </div>
                <AnimatedProgressBar percentage={sampleStats.accuracyPct} fillClassName="bg-gradient-to-r from-emerald-500 to-teal-400" trackClassName="h-1.5 rounded-full bg-slate-200/80 dark:bg-[#040919]" />
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card rounded-2xl p-4" spotlightColor="rgba(244, 63, 94, 0.16)">
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Incorrect</span>
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                </div>
                <div className="font-mono text-2xl font-extrabold text-rose-600 dark:text-rose-400">
                  <AnimatedCounter value={sampleStats.incorrect} />
                </div>
                <AnimatedProgressBar percentage={(sampleStats.incorrect / sampleStats.answered) * 100} fillClassName="bg-gradient-to-r from-rose-500 to-orange-400" trackClassName="h-1.5 rounded-full bg-slate-200/80 dark:bg-[#040919]" />
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card rounded-2xl p-4" spotlightColor="rgba(14, 165, 233, 0.18)">
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Accuracy</span>
                  <Target className="h-4 w-4 text-[#0284C7] dark:text-sky-300" aria-hidden="true" />
                </div>
                <div className="font-mono text-2xl font-extrabold text-[#0284C7] dark:text-sky-300">
                  <AnimatedCounter value={sampleStats.accuracyPct} decimals={2} />%
                </div>
                <AnimatedProgressBar percentage={sampleStats.accuracyPct} fillClassName="bg-gradient-to-r from-[#0EA5E9] to-[#6366F1]" trackClassName="h-1.5 rounded-full bg-slate-200/80 dark:bg-[#040919]" />
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card rounded-2xl p-4" spotlightColor="rgba(109, 40, 217, 0.18)">
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Quizzes Done</span>
                  <ClipboardCheck className="h-4 w-4 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
                </div>
                <div className="font-mono text-2xl font-extrabold text-[#6D28D9] dark:text-violet-300">
                  <AnimatedCounter value={sampleStats.quizzesCompleted} />
                </div>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {sampleStats.totalQuizzesAttempted} attempted · {sampleStats.totalExamsAttempted} exams
                </div>
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card rounded-2xl p-4" spotlightColor="rgba(245, 158, 11, 0.18)">
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Best Score</span>
                  <Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />
                </div>
                <div className="font-mono text-2xl font-extrabold text-amber-600 dark:text-amber-300">
                  <AnimatedCounter value={sampleStats.bestScorePct} />%
                </div>
                <AnimatedProgressBar percentage={100} fillClassName="bg-gradient-to-r from-amber-400 to-orange-500" trackClassName="h-1.5 rounded-full bg-slate-200/80 dark:bg-[#040919]" />
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card rounded-2xl p-4" spotlightColor="rgba(249, 115, 22, 0.18)">
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Streak</span>
                  <Flame className="h-4 w-4 text-orange-500" aria-hidden="true" />
                </div>
                <div className="font-mono text-2xl font-extrabold text-orange-600 dark:text-orange-300">
                  <AnimatedCounter value={sampleStats.streakDays} /> days
                </div>
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Active study run</div>
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card col-span-2 rounded-2xl p-4 sm:col-span-2 lg:col-span-2" spotlightColor="rgba(14, 165, 233, 0.18)">
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Total Study Time · SAMPLE</span>
                  <Clock className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
                </div>
                <div className="font-mono text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                  {sampleStats.totalStudyTimeLabel}
                </div>
                <AnimatedProgressBar percentage={86} fillClassName="bg-gradient-to-r from-sky-500 to-blue-600" trackClassName="h-1.5 rounded-full bg-slate-200/80 dark:bg-[#040919]" />
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card rounded-2xl p-4" spotlightColor="rgba(20, 184, 166, 0.18)">
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Chapters</span>
                  <BookOpen className="h-4 w-4 text-teal-600 dark:text-teal-300" aria-hidden="true" />
                </div>
                <div className="font-mono text-2xl font-extrabold text-teal-600 dark:text-teal-300">
                  {sampleStats.completedChapters} / {sampleStats.totalChapters}
                </div>
                <AnimatedProgressBar percentage={sampleStats.learningProgressPct} fillClassName="bg-gradient-to-r from-teal-500 to-emerald-400" trackClassName="h-1.5 rounded-full bg-slate-200/80 dark:bg-[#040919]" />
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card rounded-2xl p-4" spotlightColor="rgba(6, 182, 212, 0.18)">
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Learning Progress</span>
                  <TrendingUp className="h-4 w-4 text-cyan-600 dark:text-cyan-300" aria-hidden="true" />
                </div>
                <div className="font-mono text-2xl font-extrabold text-cyan-600 dark:text-cyan-300">
                  <AnimatedCounter value={sampleStats.learningProgressPct} />%
                </div>
                <AnimatedProgressBar percentage={sampleStats.learningProgressPct} fillClassName="bg-gradient-to-r from-cyan-500 to-blue-500" trackClassName="h-1.5 rounded-full bg-slate-200/80 dark:bg-[#040919]" />
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card rounded-2xl p-4" spotlightColor="rgba(217, 70, 239, 0.18)">
              <div className="flex h-full flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Achievements</span>
                  <Award className="h-4 w-4 text-fuchsia-600 dark:text-fuchsia-300" aria-hidden="true" />
                </div>
                <div className="font-mono text-2xl font-extrabold text-fuchsia-600 dark:text-fuchsia-300">
                  {sampleStats.achievementsUnlocked} / {sampleStats.achievementsUnlocked}
                </div>
                <div className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">9/9 core badges unlocked</div>
              </div>
            </HoloMetricCard>
          </div>

          {/* Strongest Subject, Subject Needing Practice & Overall Progress Insights */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <HoloMetricCard className="glass-card rounded-2xl border border-emerald-300/70 bg-emerald-50/55 p-4 dark:border-emerald-500/35 dark:bg-emerald-950/25" spotlightColor="rgba(16, 185, 129, 0.16)">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
                    Strongest Subject · SAMPLE
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {sample.insights.strongestSubject.subject}
                  </div>
                  <div className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                    {sample.insights.strongestSubject.correct}/{sample.insights.strongestSubject.attempted} correct · {sample.insights.strongestSubject.xpEarned} XP
                  </div>
                </div>
                <span className="font-mono text-2xl font-extrabold text-emerald-600 tabular-nums dark:text-emerald-300">
                  <AnimatedCounter value={sample.insights.strongestSubject.accuracyPct} decimals={2} />%
                </span>
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card rounded-2xl border border-amber-300/70 bg-amber-50/60 p-4 dark:border-amber-500/35 dark:bg-amber-950/25" spotlightColor="rgba(245, 158, 11, 0.16)">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1 text-[11px] font-bold tracking-wide text-amber-800 uppercase dark:text-amber-300">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Needs More Practice · SAMPLE</span>
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {sample.insights.needsPracticeSubject.subject}
                  </div>
                  <div className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                    {sample.insights.needsPracticeSubject.correct}/{sample.insights.needsPracticeSubject.attempted} correct · {sample.insights.needsPracticeSubject.incorrect} to review
                  </div>
                </div>
                <span className="font-mono text-2xl font-extrabold text-amber-700 tabular-nums dark:text-amber-300">
                  <AnimatedCounter value={sample.insights.needsPracticeSubject.accuracyPct} />%
                </span>
              </div>
            </HoloMetricCard>

            <HoloMetricCard className="glass-card rounded-2xl border border-sky-300/70 bg-sky-50/60 p-4 dark:border-sky-500/35 dark:bg-sky-950/25" spotlightColor="rgba(14, 165, 233, 0.16)">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold tracking-wide text-sky-800 uppercase dark:text-sky-300">
                    Overall Learning Progress · SAMPLE
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {sampleStats.completedChapters} of {sampleStats.totalChapters} Chapters
                  </div>
                  <div className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                    {sampleStats.totalChapters - sampleStats.completedChapters} remaining across 9 SSC subjects
                  </div>
                </div>
                <span className="font-mono text-2xl font-extrabold text-[#0284C7] tabular-nums dark:text-sky-300">
                  <AnimatedCounter value={sampleStats.learningProgressPct} />%
                </span>
              </div>
            </HoloMetricCard>
          </div>
        </ScrollReveal>

        {/* 3. Subject-wise Accuracy Chart + Full 9-Subject Table + Subject Comparison */}
        <ScrollReveal className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="glass-surface holo-sheen rounded-3xl p-5 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                  <BarChart3 className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                  <span>Subject-wise Accuracy (%)</span>
                  <SampleTag />
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  All 9 Maharashtra SSC Class 10 subjects · 950 attempted, 785 correct, 165 incorrect (82.63%)
                </p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sample.subjectAccuracy} margin={{ top: 10, right: 8, left: -14, bottom: 8 }}>
                  <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="shortName"
                    tick={{ fill: isDark ? '#CBD5E1' : '#334155', fontSize: 11, fontWeight: 600 }}
                    axisLine={{ stroke: isDark ? '#1E325C' : '#CBD5E1' }}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis domain={[0, 100]} tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: unknown, _name, item) => {
                      const row = item?.payload as { correct?: number; attempted?: number; xpEarned?: number };
                      return [
                        `${Number(value)}% (${row?.correct}/${row?.attempted} · ${row?.xpEarned} XP)`,
                        'Accuracy',
                      ];
                    }}
                  />
                  <Bar dataKey="accuracyPct" radius={[8, 8, 0, 0]} maxBarSize={42} isAnimationActive animationDuration={950} animationEasing="ease-out">
                    {sample.subjectAccuracy.map((entry) => (
                      <Cell key={entry.subjectId} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-surface holo-sheen rounded-3xl p-5 lg:col-span-5">
            <div className="mb-4">
              <h3 className="flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <Target className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                <span>Subject Comparison (Correct vs Incorrect)</span>
                <SampleTag />
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Attempted question split across all 9 SSC subjects
              </p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sample.subjectAccuracy} margin={{ top: 10, right: 8, left: -18, bottom: 8 }}>
                  <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="shortName"
                    tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                    tickFormatter={(v: string) => (v.length > 7 ? v.slice(0, 6) : v)}
                  />
                  <YAxis tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="correct" name="Correct" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} isAnimationActive animationDuration={900} />
                  <Bar dataKey="incorrect" name="Incorrect" stackId="a" fill="#F43F5E" radius={[6, 6, 0, 0]} isAnimationActive animationDuration={1050} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </ScrollReveal>

        {/* Full 9-Subject Accuracy & Progress Table */}
        <ScrollReveal className="glass-surface rounded-3xl p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <BookOpen className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
              <span>Subject-wise Performance Breakdown</span>
              <SampleTag />
            </h3>
            <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
              Total: 950 Attempted · 785 Correct · 165 Incorrect · 3,250 XP
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 dark:border-[#172544] dark:text-slate-400">
                  <th className="py-2 pr-3">Subject</th>
                  <th className="py-2 pr-3 text-right">Attempted</th>
                  <th className="py-2 pr-3 text-right">Correct</th>
                  <th className="py-2 pr-3 text-right">Incorrect</th>
                  <th className="py-2 pr-3 text-right">Accuracy</th>
                  <th className="py-2 pr-3 text-right">XP Earned</th>
                  <th className="py-2 pr-3 text-right">Chapters</th>
                  <th className="w-40 py-2">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#172544]">
                {sample.subjectAccuracy.map((s) => (
                  <tr key={s.subjectId} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-[#0A1328]/60">
                    <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-white">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.color }} aria-hidden="true" />
                        <span>{s.subject}</span>
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono">{s.attempted}</td>
                    <td className="py-2.5 pr-3 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400">{s.correct}</td>
                    <td className="py-2.5 pr-3 text-right font-mono text-rose-600 dark:text-rose-400">{s.incorrect}</td>
                    <td className="py-2.5 pr-3 text-right font-mono font-bold text-[#0284C7] dark:text-sky-300">{s.accuracyPct}%</td>
                    <td className="py-2.5 pr-3 text-right font-mono font-semibold text-[#6D28D9] dark:text-violet-300">{s.xpEarned} XP</td>
                    <td className="py-2.5 pr-3 text-right font-mono">{s.completedChapters}/{s.totalChapters}</td>
                    <td className="py-2.5">
                      <AnimatedProgressBar
                        percentage={s.accuracyPct}
                        trackClassName="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#040919]"
                        ariaLabel={`${s.subject} accuracy progress`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollReveal>

        {/* 4. Seven-Day XP Activity (Total 3,250 XP) + XP Earning Breakdown */}
        <ScrollReveal className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="glass-surface holo-sheen space-y-4 rounded-3xl p-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                  <TrendingUp className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
                  <span>Seven-Day XP Activity</span>
                  <SampleTag />
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Saturday to Friday total: <strong className="font-mono text-slate-900 dark:text-white">3,250 XP</strong>
                </p>
              </div>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sample.weeklyXpActivity} margin={{ top: 10, right: 8, left: -12, bottom: 4 }}>
                  <defs>
                    <linearGradient id="weeklyXpBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#2563EB" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="shortDay" tick={{ fill: isDark ? '#CBD5E1' : '#334155', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: unknown, _name, item) => {
                      const row = item?.payload as { day?: string; questionsAnswered?: number; quizzesCompleted?: number; studyLabel?: string };
                      return [
                        `${Number(value)} XP · ${row?.questionsAnswered} Qs · ${row?.quizzesCompleted} quizzes · ${row?.studyLabel}`,
                        row?.day || 'Day',
                      ];
                    }}
                  />
                  <Bar dataKey="xp" fill="url(#weeklyXpBarGrad)" radius={[8, 8, 0, 0]} maxBarSize={42} isAnimationActive animationDuration={950} animationEasing="ease-out" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {sample.weeklyXpActivity.map((d, i) => (
                <motion.div
                  key={d.day}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.04, ease: EASE_PREMIUM }}
                  whileHover={{ y: -2, scale: 1.03 }}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/75 p-2 text-center tabular-nums dark:border-[#172544] dark:bg-[#050A17]"
                >
                  <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">{d.shortDay}</div>
                  <div className="font-mono text-xs font-extrabold text-[#0284C7] dark:text-sky-300">{d.xp} XP</div>
                  <div className="text-[9px] text-slate-500 dark:text-slate-400">{d.questionsAnswered} Q · {d.quizzesCompleted} Qz</div>
                  <div className="font-mono text-[9px] text-slate-600 dark:text-slate-300">{d.studyLabel}</div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="glass-surface holo-sheen flex flex-col justify-between gap-4 rounded-3xl p-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                  <PieChartIcon className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
                  <span>XP Earning Breakdown</span>
                  <SampleTag />
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  All 6 XP sources summing strictly to <strong className="font-mono text-slate-900 dark:text-white">3,250 XP</strong>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
              <div className="relative h-52 w-full sm:col-span-5">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sampleBreakdownData}
                      dataKey="xp"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={2}
                      strokeWidth={0}
                      isAnimationActive
                      animationDuration={1000}
                      animationEasing="ease-out"
                    >
                      {sampleBreakdownData.map((entry) => (
                        <Cell key={entry.id} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value: unknown, name) => [`${Number(value).toLocaleString('en-IN')} XP`, String(name)]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-lg font-extrabold text-slate-900 tabular-nums dark:text-white">
                    <AnimatedCounter value={3250} />
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase dark:text-slate-400">Total XP</span>
                </div>
              </div>

              <ul className="space-y-2.5 sm:col-span-7">
                {sampleBreakdownData.map((item, idx) => (
                  <li key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                      <span className="flex min-w-0 items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: item.color }} aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className="shrink-0 font-mono font-bold text-slate-900 dark:text-white">
                        {item.xp} XP <span className="text-[10px] text-slate-500 dark:text-slate-400">({item.sharePct}%)</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#040919]">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${Math.min(100, item.sharePct * 2.8)}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.75, delay: idx * 0.06, ease: EASE_PREMIUM }}
                        className="progress-sheen relative h-full rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </ScrollReveal>

        {/* 5. Additional Analytics Charts (Monthly XP, Monthly Progress, Study Time, Chapter Completion) */}
        <ScrollReveal className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="glass-surface holo-sheen rounded-3xl p-5">
            <h3 className="mb-1 flex flex-wrap items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <Calendar className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
              <span>Monthly XP Growth</span>
              <SampleTag />
            </h3>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">Cumulative XP progression from Sep (540) to Dec (3,250 XP)</p>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sample.monthlyAnalytics} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sampleXpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.42} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: isDark ? '#CBD5E1' : '#334155', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${Number(v).toLocaleString('en-IN')} XP`, 'Cumulative XP']} />
                  <Area type="monotone" dataKey="cumulativeXp" stroke="#7C3AED" strokeWidth={2.5} fill="url(#sampleXpGrad)" isAnimationActive animationDuration={1000} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-surface holo-sheen rounded-3xl p-5">
            <h3 className="mb-1 flex flex-wrap items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <TrendingUp className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              <span>Monthly Learning Progress</span>
              <SampleTag />
            </h3>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">Syllabus completion reaching 42 / 60 chapters (70%)</p>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sample.monthlyAnalytics} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: isDark ? '#CBD5E1' : '#334155', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown, _n, item) => [`${Number(v)}% (${item?.payload?.completedChapters}/60 chapters)`, 'Progress']} />
                  <Line type="monotone" dataKey="progressPct" stroke="#10B981" strokeWidth={2.75} dot={{ r: 4.5, fill: '#10B981', strokeWidth: 2, stroke: isDark ? '#081229' : '#FFFFFF' }} activeDot={{ r: 6.5 }} isAnimationActive animationDuration={1000} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-surface holo-sheen rounded-3xl p-5">
            <h3 className="mb-1 flex flex-wrap items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <Clock className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>Monthly Study Time Chart</span>
              <SampleTag />
            </h3>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">Total: 128.75 hours (128 hours 45 minutes)</p>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sample.monthlyAnalytics} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                  <defs>
                    <linearGradient id="monthlyStudyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#1D4ED8" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: isDark ? '#CBD5E1' : '#334155', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${Number(v)} hours`, 'Study Time']} />
                  <Bar dataKey="studyHours" fill="url(#monthlyStudyGrad)" radius={[8, 8, 0, 0]} maxBarSize={48} isAnimationActive animationDuration={950} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-surface holo-sheen rounded-3xl p-5">
            <h3 className="mb-1 flex flex-wrap items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <BookOpen className="h-4 w-4 text-teal-500" aria-hidden="true" />
              <span>Chapter Completion by Subject</span>
              <SampleTag />
            </h3>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">42 completed chapters + 18 remaining = 60 SSC chapters</p>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chapterCompletionChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 10 }} axisLine={false} tickLine={false} interval={0} tickFormatter={(v: string) => (v.length > 7 ? v.slice(0, 6) : v)} />
                  <YAxis tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="completed" name="Completed" stackId="c" fill="#14B8A6" isAnimationActive animationDuration={900} />
                  <Bar dataKey="remaining" name="Remaining" stackId="c" fill={isDark ? '#1E325C' : '#CBD5E1'} radius={[6, 6, 0, 0]} isAnimationActive animationDuration={1020} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </ScrollReveal>

        {/* 6. Quiz Performance Chart + 10 Records & Exam Performance Chart + 5 Records */}
        <ScrollReveal className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="glass-surface holo-sheen space-y-4 rounded-3xl p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <ClipboardCheck className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
                <span>Quiz Performance &amp; History (10 Records)</span>
                <SampleTag />
              </h3>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sample.recentQuizzes} margin={{ top: 6, right: 6, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="quizScoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#A78BFA" />
                      <stop offset="100%" stopColor="#6D28D9" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: isDark ? '#CBD5E1' : '#334155', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown, _n, item) => [`${Number(v)}% (${item?.payload?.correct}/${item?.payload?.attempted})`, item?.payload?.title || 'Quiz']} />
                  <Bar dataKey="scorePct" fill="url(#quizScoreGrad)" radius={[6, 6, 0, 0]} maxBarSize={32} isAnimationActive animationDuration={950} animationEasing="ease-out" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="max-h-72 overflow-auto">
              <table className="w-full min-w-[560px] text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500 dark:border-[#172544] dark:text-slate-400">
                    <th className="py-2 pr-2">Quiz</th>
                    <th className="py-2 pr-2">Subject</th>
                    <th className="py-2 pr-2">Date</th>
                    <th className="py-2 pr-2 text-right">Result</th>
                    <th className="py-2 pr-2 text-right">Score</th>
                    <th className="py-2 text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#172544]">
                  {sample.recentQuizzes.map((q) => (
                    <tr key={q.id} className="transition-colors hover:bg-slate-50/75 dark:hover:bg-[#0B1530]/60">
                      <td className="py-2 pr-2 font-semibold text-slate-900 dark:text-white">{q.title}</td>
                      <td className="py-2 pr-2 text-slate-600 dark:text-slate-300">{q.subjectName}</td>
                      <td className="py-2 pr-2 font-mono text-[11px] text-slate-500">{q.dateLabel}</td>
                      <td className="py-2 pr-2 text-right font-mono">{q.correct}/{q.attempted}</td>
                      <td className="py-2 pr-2 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">{q.scorePct}%</td>
                      <td className="py-2 text-right font-mono font-bold text-[#6D28D9] dark:text-sky-300">+{q.xpEarned}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-surface holo-sheen space-y-4 rounded-3xl p-5 lg:col-span-5">
            <h3 className="flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <Award className="h-4 w-4 text-amber-500" aria-hidden="true" />
              <span>Exam Performance &amp; History (5 Records)</span>
              <SampleTag />
            </h3>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sample.recentExams} margin={{ top: 6, right: 6, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="examScoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FBBF24" />
                      <stop offset="100%" stopColor="#D97706" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: isDark ? '#CBD5E1' : '#334155', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown, _n, item) => [`${Number(v)}% (${item?.payload?.marksObtained}/${item?.payload?.totalMarks})`, item?.payload?.title || 'Exam']} />
                  <Bar dataKey="percentage" fill="url(#examScoreGrad)" radius={[6, 6, 0, 0]} maxBarSize={38} isAnimationActive animationDuration={950} animationEasing="ease-out" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <ul className="space-y-2">
              {sample.recentExams.map((ex) => (
                <li key={ex.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/75 px-3 py-2 text-xs transition-colors hover:border-amber-300/70 dark:border-[#172544] dark:bg-[#050A17] dark:hover:border-amber-400/35">
                  <div className="min-w-0">
                    <div className="truncate font-bold text-slate-900 dark:text-white">{ex.title}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {ex.subjectName} · {ex.dateLabel} · {ex.durationLabel}
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <div className="font-bold text-amber-600 dark:text-amber-300">
                      {ex.marksObtained}/{ex.totalMarks} ({ex.percentage}%)
                    </div>
                    <div className="text-[10px] font-bold text-[#6D28D9] dark:text-sky-300">+{ex.xpEarned} XP</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>

        {/* 7. Chapter-wise Mastery — ALL 60 Real Maharashtra SSC Chapters */}
        <div className="glass-surface space-y-4 rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="flex flex-wrap items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                <BookOpen className="h-5 w-5 text-[#0284C7]" aria-hidden="true" />
                <span>Chapter-wise Mastery (All 60 SSC Chapters)</span>
                <SampleTag />
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real Maharashtra State Board Class 10 syllabus · 42 / 60 chapters completed · Totals: 950 attempted, 785 correct, 165 incorrect, 3,250 XP
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
              {(Object.entries(chapterStatusSummary) as [MasteryStatus, number][]).map(([status, count]) => (
                <span key={status} className={`rounded-md border px-2 py-0.5 tabular-nums ${masteryBadgeClass(status)}`}>
                  {status}: {count}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                value={chapterSearch}
                onChange={(e) => setChapterSearch(e.target.value)}
                placeholder="Search any of the 60 SSC chapters..."
                aria-label="Search SSC chapters"
                className="h-9 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
            </div>

            <select
              value={chapterSubjectFilter}
              onChange={(e) => setChapterSubjectFilter(e.target.value)}
              aria-label="Filter chapters by subject"
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            >
              <option value="all">All 9 Subjects (60)</option>
              {subjects.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {subj.name} ({subj.chapters.length})
                </option>
              ))}
            </select>

            <select
              value={chapterStatusFilter}
              onChange={(e) => setChapterStatusFilter(e.target.value as 'All' | MasteryStatus)}
              aria-label="Filter chapters by mastery status"
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            >
              {MASTERY_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Mastery Statuses' : st}
                </option>
              ))}
            </select>
          </div>

          <div className="max-h-[420px] overflow-auto rounded-2xl border border-slate-200/80 dark:border-[#172544]">
            <table className="w-full min-w-[820px] text-left text-xs tabular-nums">
              <thead className="sticky top-0 z-10 bg-slate-100/95 text-[10px] uppercase tracking-wider text-slate-600 backdrop-blur dark:bg-[#060F24]/95 dark:text-slate-300">
                <tr>
                  <th className="py-2.5 pl-3 pr-2">#</th>
                  <th className="py-2.5 pr-3">Chapter Name</th>
                  <th className="py-2.5 pr-3">Subject</th>
                  <th className="py-2.5 pr-2 text-right">Attempted</th>
                  <th className="py-2.5 pr-2 text-right">Correct</th>
                  <th className="py-2.5 pr-2 text-right">Incorrect</th>
                  <th className="py-2.5 pr-2 text-right">Accuracy</th>
                  <th className="py-2.5 pr-2 text-right">XP</th>
                  <th className="w-36 py-2.5 pr-3">Mastery</th>
                  <th className="py-2.5 pr-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white/70 dark:divide-[#172544] dark:bg-[#050A17]/60">
                {filteredChapters.map((ch, idx) => (
                  <tr key={ch.chapterId} className="hover:bg-slate-50/90 dark:hover:bg-[#0A1328]/70">
                    <td className="py-2 pl-3 pr-2 font-mono text-[11px] text-slate-500">{idx + 1}</td>
                    <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white">{ch.chapterName}</td>
                    <td className="py-2 pr-3 text-slate-600 dark:text-slate-300">{ch.shortSubject}</td>
                    <td className="py-2 pr-2 text-right font-mono">{ch.attempted}</td>
                    <td className="py-2 pr-2 text-right font-mono text-emerald-600 dark:text-emerald-400">{ch.correct}</td>
                    <td className="py-2 pr-2 text-right font-mono text-rose-600 dark:text-rose-400">{ch.incorrect}</td>
                    <td className="py-2 pr-2 text-right font-mono font-bold text-[#0284C7] dark:text-sky-300">{ch.accuracyPct}%</td>
                    <td className="py-2 pr-2 text-right font-mono font-semibold text-[#6D28D9] dark:text-violet-300">{ch.xpEarned}</td>
                    <td className="py-2 pr-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0E1830]">
                          <div className={`h-full rounded-full ${masteryBarClass(ch.masteryStatus)}`} style={{ width: `${ch.masteryPct}%` }} />
                        </div>
                        <span className="w-8 text-right font-mono text-[11px] font-bold">{ch.masteryPct}%</span>
                      </div>
                    </td>
                    <td className="py-2 pr-3">
                      <span className={`inline-block whitespace-nowrap rounded-md border px-2 py-0.5 text-[10px] font-bold ${masteryBadgeClass(ch.masteryStatus)}`}>
                        {ch.masteryStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Showing {filteredChapters.length} of {allSampleChapters.length} chapters · Mastery scale: 0% Not Started, 1–39% Learning, 40–69% Improving, 70–89% Almost Mastered, 90–100% Mastered.
          </div>
        </div>

        {/* 8. Badge Progress (All 9 Core Badges — Unlocked in SAMPLE DATA) */}
        <ScrollReveal className="glass-surface space-y-4 rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex flex-wrap items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                <Medal className="h-5 w-5 text-emerald-500" aria-hidden="true" />
                <span>Badge Progress (All 9 Badges Unlocked)</span>
                <SampleTag />
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Complete demonstration badge statuses matching 950 questions, 80% Maths accuracy, 12-day streak, and 42 quizzes.
              </p>
            </div>
            <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-emerald-700 tabular-nums dark:border-emerald-500/35 dark:bg-emerald-950/45 dark:text-emerald-300">
              9 / 9 Unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sample.badgeProgress.map((b, idx) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.34, delay: Math.min(idx * 0.04, 0.32), ease: EASE_PREMIUM }}
                whileHover={{ y: -3, scale: 1.01 }}
                className="holo-sheen flex flex-col justify-between gap-3 rounded-2xl border border-emerald-300/80 bg-gradient-to-br from-emerald-50/75 via-white to-sky-50/60 p-4 dark:border-emerald-500/35 dark:from-emerald-950/30 dark:via-[#081228] dark:to-sky-950/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {b.number}. {b.title}
                      </h4>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {b.description}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm">
                    <Medal className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="space-y-1.5 border-t border-slate-200/70 pt-2.5 dark:border-[#172544]">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-emerald-700 dark:text-emerald-300">{b.progressLabel}</span>
                    <span className="font-mono text-slate-600 dark:text-slate-300">{b.unlockedDateLabel}</span>
                  </div>
                  <AnimatedProgressBar
                    percentage={b.pct}
                    completed
                    trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
                    ariaLabel={`${b.title} unlocked`}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </ScrollReveal>

        {/* 9. 12 Sample Unlocked Achievements Showcase */}
        <ScrollReveal className="glass-surface space-y-4 rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex flex-wrap items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
                <span>Achievements Unlocked &amp; Recent Milestones</span>
                <SampleTag />
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All 12 SSC achievements unlocked for Level 6 — Expert.
              </p>
            </div>
            <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-emerald-700 tabular-nums dark:border-emerald-500/35 dark:bg-emerald-950/45 dark:text-emerald-300">
              12 / 12 Unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sample.achievements.map((ach, idx) => (
              <motion.div
                key={ach.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.32, delay: Math.min(idx * 0.03, 0.32), ease: EASE_PREMIUM }}
                whileHover={{ y: -3, scale: 1.015 }}
                className="holo-sheen flex flex-col justify-between gap-3 rounded-2xl border border-emerald-300/70 bg-gradient-to-br from-emerald-50/60 via-white to-sky-50/55 p-3.5 dark:border-emerald-500/35 dark:from-emerald-950/25 dark:via-[#081228] dark:to-sky-950/25"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1 text-[10px] font-bold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>#{ach.number} · {ach.category}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">{ach.title}</h4>
                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">{ach.description}</p>
                  </div>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm ${ach.accentClass}`}>
                    {renderSampleAchievementIcon(ach.icon)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200/70 pt-2 text-[10px] font-semibold dark:border-[#172544]">
                  <span className="text-slate-500 dark:text-slate-400">Unlocked {ach.unlockedLabel}</span>
                  <span className="font-mono text-[#6D28D9] dark:text-sky-300">+{ach.xpBonus} XP</span>
                </div>
              </motion.div>
            ))}
          </div>
        </ScrollReveal>

        {/* 10. Student Leaderboard — Fictional Anonymous SAMPLE DATA with 4K Animated Champion Podium */}
        <ScrollReveal className="glass-surface relative overflow-hidden space-y-5 rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex flex-wrap items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                <Trophy className="animate-crown-levitate h-5 w-5 text-amber-500" aria-hidden="true" />
                <span>SSC Student Leaderboard (Anonymous Aliases)</span>
                <SampleTag />
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fictional demonstration rankings using anonymous aliases only — no real names, photos, or personal info.
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-[#1E325C] dark:bg-[#050A17]">
              {(['weekly', 'monthly', 'overall'] as const).map((p) => {
                const active = sampleBoardPeriod === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSampleBoardPeriod(p)}
                    className={`relative cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                      active ? 'text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="sample-board-period-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#6D28D9] shadow-sm shadow-violet-500/30"
                      />
                    )}
                    <span className="relative z-10">{p}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatedRankPodium
            periodKey={`sample-${sampleBoardPeriod}`}
            entries={activeSampleLeaderboard.slice(0, 3).map((entry) => ({
              rank: entry.rank,
              alias: entry.alias,
              level: entry.level,
              levelName: entry.levelName,
              xp: entry.xp,
              quizzesCompleted: entry.quizzesCompleted,
              accuracyPct: entry.accuracyPct,
              rankDelta: entry.rankDelta,
              isHighlighted: entry.alias === 'SSC Scholar #84A1',
              highlightTag: 'SAMPLE PROFILE',
            }))}
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 dark:border-[#172544] dark:text-slate-400">
                  <th className="py-2 pr-3">Rank</th>
                  <th className="py-2 pr-3">Anonymous Alias</th>
                  <th className="py-2 pr-3">Level</th>
                  <th className="py-2 pr-3 text-right">Quizzes</th>
                  <th className="py-2 pr-3 text-right">Accuracy</th>
                  <th className="py-2 text-right">XP ({sampleBoardPeriod})</th>
                </tr>
              </thead>
              <AnimatePresence mode="wait">
                <motion.tbody
                  key={`sample-rows-${sampleBoardPeriod}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="divide-y divide-slate-100 dark:divide-[#172544]"
                >
                  {activeSampleLeaderboard.map((entry, idx) => {
                    const topXp = activeSampleLeaderboard[0]?.xp || 1;
                    const xpShare = Math.round((entry.xp / topXp) * 100);
                    return (
                      <motion.tr
                        key={`${sampleBoardPeriod}-${entry.alias}`}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.04, ease: EASE_PREMIUM }}
                        className={`transition-colors hover:bg-slate-50/85 dark:hover:bg-[#0D1A3B]/65 ${
                          entry.alias === 'SSC Scholar #84A1'
                            ? 'bg-sky-50/75 font-semibold dark:bg-sky-950/35'
                            : ''
                        }`}
                      >
                        <td className="py-2.5 pr-3 font-mono font-bold text-slate-900 dark:text-white">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className={`inline-flex h-6 w-6 items-center justify-center rounded-lg text-[11px] font-extrabold ${
                                entry.rank === 1
                                  ? 'bg-amber-400/90 text-slate-950 shadow-sm'
                                  : entry.rank === 2
                                    ? 'bg-sky-200/90 text-slate-900 dark:bg-sky-400/30 dark:text-sky-100'
                                    : entry.rank === 3
                                      ? 'bg-orange-200/90 text-orange-950 dark:bg-orange-500/30 dark:text-orange-200'
                                      : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              #{entry.rank}
                            </span>
                            {entry.rankDelta > 0 && (
                              <span className="text-[10px] text-emerald-600 dark:text-emerald-400">▲{entry.rankDelta}</span>
                            )}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-slate-900 dark:text-white">
                          <span>{entry.alias}</span>
                          {entry.alias === 'SSC Scholar #84A1' && (
                            <span className="ml-1.5 rounded bg-amber-200/80 px-1.5 py-0.5 text-[9px] font-bold text-amber-950 dark:bg-amber-500/30 dark:text-amber-200">
                              SAMPLE PROFILE
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">
                          Level {entry.level} · {entry.levelName}
                        </td>
                        <td className="py-2.5 pr-3 text-right font-mono">{entry.quizzesCompleted}</td>
                        <td className="py-2.5 pr-3 text-right font-mono text-emerald-600 dark:text-emerald-400">
                          {entry.accuracyPct}%
                        </td>
                        <td className="py-2.5 text-right font-mono font-bold text-[#6D28D9] dark:text-sky-300">
                          <div className="inline-flex flex-col items-end gap-1">
                            <span>{entry.xp.toLocaleString('en-IN')} XP</span>
                            <span className="h-1 w-20 overflow-hidden rounded-full bg-slate-200/75 dark:bg-[#0B1530]">
                              <motion.span
                                initial={{ width: 0 }}
                                animate={{ width: `${xpShare}%` }}
                                transition={{ duration: 0.6, delay: 0.1 + idx * 0.04, ease: EASE_PREMIUM }}
                                className="block h-full rounded-full bg-gradient-to-r from-[#6D28D9] to-[#0EA5E9]"
                              />
                            </span>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </motion.tbody>
              </AnimatePresence>
            </table>
          </div>
        </ScrollReveal>
      </div>
        </>
      )}

      {/* ================================================================= */}
      {/* PART 2: REAL BROWSER-SAVED STUDENT ACTIVITY (SEPARATE, ZERO-START) */}
      {/* ================================================================= */}
      <ScrollReveal className={`space-y-5 ${demoDataEnabled ? 'border-t-2 border-dashed border-slate-300/80 pt-6 dark:border-[#1E325C]' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Zap className="h-5 w-5 text-[#0284C7]" aria-hidden="true" />
              <span>
                {demoDataEnabled
                  ? 'Your Real Browser Activity (Separate from SAMPLE DATA)'
                  : 'Your Real Student Activity & Progress'}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              New students start cleanly at zero. Completing real quizzes, MCQs, practice tests, and challenges automatically updates these browser-saved counters.
            </p>
          </div>
          <span className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-1 font-mono text-xs font-bold text-[#1E3A8A] tabular-nums dark:border-sky-500/35 dark:bg-sky-950/50 dark:text-sky-300">
            Real Level {liveLevel.level}: {liveLevel.name} · {studentStats.totalXp} XP
          </span>
        </div>

        <div className="glass-surface relative overflow-hidden space-y-4 rounded-3xl p-5">
          <AnalyticsConstellationBackdrop isDark={isDark} />
          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                <span>
                  Your Real Tier Progress ({liveLevel.progressPct}%) · +{studentStats.xpToday} XP Today
                </span>
                <span>
                  {liveLevel.nextLevelXp !== null
                    ? `${liveXpRemaining} XP to Level ${liveLevel.level + 1} (${LEVEL_TIERS[liveLevel.level]?.name || 'Next Tier'})`
                    : 'Maximum Tier Reached'}
                </span>
              </div>
              <AnimatedProgressBar percentage={liveLevel.progressPct} completed={liveLevel.nextLevelXp === null} ariaLabel="Your real browser XP level progress" />

              <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4 lg:grid-cols-7 tabular-nums">
                <HoloMetricCard className="glass-card rounded-2xl p-3.5" spotlightColor="rgba(56, 189, 248, 0.14)">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Answered</div>
                  <div className="mt-1 font-mono text-xl font-extrabold text-slate-900 dark:text-white"><AnimatedCounter value={studentStats.totalQuestionsAnswered} /></div>
                </HoloMetricCard>
                <HoloMetricCard className="glass-card rounded-2xl p-3.5" spotlightColor="rgba(16, 185, 129, 0.14)">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Correct</div>
                  <div className="mt-1 font-mono text-xl font-extrabold text-emerald-600 dark:text-emerald-400"><AnimatedCounter value={studentStats.totalCorrectAnswers} /></div>
                </HoloMetricCard>
                <HoloMetricCard className="glass-card rounded-2xl p-3.5" spotlightColor="rgba(244, 63, 94, 0.14)">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Incorrect</div>
                  <div className="mt-1 font-mono text-xl font-extrabold text-rose-600 dark:text-rose-400"><AnimatedCounter value={studentStats.totalIncorrectAnswers} /></div>
                </HoloMetricCard>
                <HoloMetricCard className="glass-card rounded-2xl p-3.5" spotlightColor="rgba(14, 165, 233, 0.16)">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Accuracy</div>
                  <div className="mt-1 font-mono text-xl font-extrabold text-[#0284C7] dark:text-sky-300"><AnimatedCounter value={studentStats.accuracyPct} />%</div>
                </HoloMetricCard>
                <HoloMetricCard className="glass-card rounded-2xl p-3.5" spotlightColor="rgba(109, 40, 217, 0.16)">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Quizzes Done</div>
                  <div className="mt-1 font-mono text-xl font-extrabold text-[#6D28D9] dark:text-violet-300"><AnimatedCounter value={studentStats.quizzesCompleted} /></div>
                </HoloMetricCard>
                <HoloMetricCard className="glass-card rounded-2xl p-3.5" spotlightColor="rgba(16, 185, 129, 0.16)">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Live Badges</div>
                  <div className="mt-1 font-mono text-xl font-extrabold text-emerald-600 dark:text-emerald-300">{unlockedMap.size} / {achievementDefs.length}</div>
                </HoloMetricCard>
                <HoloMetricCard className="glass-card col-span-2 rounded-2xl p-3.5 sm:col-span-2 lg:col-span-1" spotlightColor="rgba(245, 158, 11, 0.16)">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    <span>Streak</span>
                  </div>
                  <div className="mt-1 font-mono text-xl font-extrabold text-amber-600 dark:text-amber-300"><AnimatedCounter value={studentStats.streakDays} />d</div>
                </HoloMetricCard>
              </div>
            </div>

            <div className="flex shrink-0 justify-center">
              <XpOrbitalGauge
                totalXp={studentStats.totalXp}
                level={liveLevel.level}
                levelName={liveLevel.name}
                progressPct={liveLevel.progressPct}
                subtitle="REAL XP"
                accent="real"
              />
            </div>
          </div>
        </div>

        {/* Shared Live Anonymous Rankings & Personal XP Log */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="glass-surface space-y-4 rounded-3xl p-5 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                  <Shield className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                  <span>Live Shared Anonymous Rankings</span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {demoDataEnabled
                    ? 'Real browser-submitted scores only (separate from the SAMPLE DATA leaderboard above).'
                    : 'Real browser-submitted scores only.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <form onSubmit={(e) => void handleSaveAlias(e)} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    maxLength={28}
                    value={aliasInput}
                    onChange={(e) => setAliasInput(e.target.value)}
                    aria-label="Anonymous alias for live leaderboard"
                    placeholder="Anonymous alias"
                    className="h-9 w-36 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-800 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                  />
                  <button
                    type="submit"
                    className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#1E3A8A] hover:border-sky-300 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-sky-300"
                  >
                    {aliasSavedNotice ? 'Saved' : 'Set Alias'}
                  </button>
                </form>
                <button
                  type="button"
                  disabled={privacyBusy}
                  onClick={() => void handleToggleAnonymous()}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
                >
                  {sscProgress.leaderboardAnonymous ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{sscProgress.leaderboardAnonymous ? 'Hidden' : 'Visible'}</span>
                </button>
                <button
                  type="button"
                  disabled={loadingBoard}
                  onClick={() => void loadLeaderboard()}
                  aria-label="Refresh live leaderboard"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
                >
                  <RefreshCw className={`h-4 w-4 ${loadingBoard ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-y border-slate-100 py-2.5 dark:border-[#172544]">
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-[#1E325C] dark:bg-[#050A17]">
                {(['weekly', 'monthly', 'overall'] as const).map((p) => {
                  const active = livePeriod === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setLivePeriod(p)}
                      className={`relative cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
                        active ? 'text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="live-board-period-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#1E3A8A] dark:bg-blue-600"
                        />
                      )}
                      <span className="relative z-10">{p}</span>
                    </button>
                  );
                })}
              </div>
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-[#1E325C] dark:bg-[#050A17]">
                {([{ id: 'xp', label: 'By XP' }, { id: 'quiz', label: 'Accuracy' }, { id: 'challenge', label: 'Challenges' }] as const).map((m) => {
                  const active = liveSortBy === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setLiveSortBy(m.id)}
                      className={`relative cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                        active ? 'text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="live-board-sort-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#6D28D9]"
                        />
                      )}
                      <span className="relative z-10">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {boardError ? (
              <p className="py-4 text-center text-xs text-rose-500">{boardError}</p>
            ) : !leaderboard || leaderboard.entries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500 dark:border-[#172544]">
                No live browser entries yet. Complete a quiz or challenge in this browser to appear in the live rankings!
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatedRankPodium
                  periodKey={`live-${livePeriod}-${liveSortBy}`}
                  entries={leaderboard.entries.slice(0, 3).map((entry) => ({
                    rank: entry.rank,
                    alias: entry.displayName,
                    level: entry.level,
                    levelName: entry.levelName,
                    xp: livePeriod === 'overall' ? entry.totalXp : entry.periodXp,
                    quizzesCompleted: entry.quizzesCompleted,
                    accuracyPct: entry.accuracyPct,
                    isHighlighted: entry.isCurrentUser,
                    highlightTag: 'YOU',
                  }))}
                />

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500 dark:border-[#172544]">
                        <th className="py-2 pr-3">Rank</th>
                        <th className="py-2 pr-3">Alias</th>
                        <th className="py-2 pr-3">Level</th>
                        <th className="py-2 pr-3 text-right">Quizzes</th>
                        <th className="py-2 pr-3 text-right">Accuracy</th>
                        <th className="py-2 text-right">XP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#172544]">
                      {leaderboard.entries.map((entry, idx) => (
                        <motion.tr
                          key={`${entry.rank}-${entry.displayName}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.28, delay: idx * 0.04, ease: EASE_PREMIUM }}
                          className={entry.isCurrentUser ? 'bg-sky-50/75 font-semibold dark:bg-sky-950/35' : ''}
                        >
                          <td className="py-2 pr-3 font-mono font-bold">#{entry.rank}</td>
                          <td className="py-2 pr-3">{entry.displayName}</td>
                          <td className="py-2 pr-3 text-slate-500">L{entry.level} · {entry.levelName}</td>
                          <td className="py-2 pr-3 text-right font-mono">{entry.quizzesCompleted}</td>
                          <td className="py-2 pr-3 text-right font-mono text-emerald-600 dark:text-emerald-400">{entry.accuracyPct}%</td>
                          <td className="py-2 text-right font-mono font-bold text-[#6D28D9] dark:text-sky-300">{livePeriod === 'overall' ? entry.totalXp : entry.periodXp} XP</td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="glass-surface space-y-3 rounded-3xl p-5 lg:col-span-4">
            <h4 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <History className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>Your Real XP Log</span>
            </h4>
            {!sscProgress.xpTransactions || sscProgress.xpTransactions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500 dark:border-[#172544]">
                <Lock className="mx-auto mb-1.5 h-4 w-4 text-slate-400" aria-hidden="true" />
                Starts at 0 XP. Complete a real quiz or challenge to log your earned points here.
              </div>
            ) : (
              <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {sscProgress.xpTransactions.slice(0, 20).map((tx, idx) => (
                  <motion.li
                    key={tx.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.25), ease: EASE_PREMIUM }}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs dark:border-[#172544] dark:bg-[#050A17]"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-900 dark:text-white">{tx.label}</div>
                      <div className="font-mono text-[10px] text-slate-500">{tx.dateKey}</div>
                    </div>
                    <span className="shrink-0 font-mono font-bold text-emerald-600 dark:text-emerald-400">+{tx.amount} XP</span>
                  </motion.li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
