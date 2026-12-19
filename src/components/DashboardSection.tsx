import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BookCheck,
  Calculator,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Crown,
  Flame,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Info,
  Layers,
  Pencil,
  Play,
  Sparkles,
  Sun,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SAMPLE_GAMIFICATION_DATA } from '../data/sampleGamificationData';
import { DashboardMetrics, SmartAlert, StudySession } from '../types/study';
import type { StudentStatsSummary } from '../types/ssc';
import { ThemeMode } from '../utils/storage';
import {
  CONFIDENCE_LABELS,
  formatDuration,
  formatHours,
  formatHoursMinutes,
} from '../utils/studyLogic';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  EASE_PREMIUM,
} from './MotionPrimitives';
import { MiniTutorialButton } from './MiniTutorialButton';
import { SampleDashboardShowcase } from './SampleDashboardShowcase';

export interface LiveStudentStats {
  studyTimeHours: number;
  totalStudyMinutes: number;
  totalScore: number;
  totalPossibleScore: number;
  completedChapters: number;
  totalChapters: number;
  learningProgressPct: number;
  quizzesCompleted: number;
  examsAttempted: number;
  averageMarksPct: number;
  totalQuestionsAnswered: number;
  totalCorrectAnswers: number;
  totalIncorrectAnswers: number;
  totalXp: number;
  levelNumber: number;
  levelName: string;
  levelProgressPct: number;
  achievementsUnlocked: number;
  totalAchievementsAvailable: number;
}

interface DashboardSectionProps {
  sessions: StudySession[];
  metrics: DashboardMetrics;
  alerts: SmartAlert[];
  liveStats: LiveStudentStats;
  serverStats?: StudentStatsSummary;
  theme: ThemeMode;
  demoDataEnabled?: boolean;
  onOpenChallenges?: () => void;
  onOpenAnalytics?: () => void;
  onOpenSubjects?: () => void;
  onOpenTests?: () => void;
  onUpdateGoal: (newGoalHours: number) => void;
  onStartFullTour: (startIndex?: number) => void;
  onStartMiniTour: () => void;
  pausedTourStep?: number;
}

const BAR_COLORS = [
  '#2563EB',
  '#7C3AED',
  '#0EA5E9',
  '#4F46E5',
  '#0284C7',
  '#8B5CF6',
];

function SampleBadgeLabel() {
  return (
    <span className="rounded-md border border-amber-300 bg-amber-100/90 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wide text-amber-900 uppercase dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-200">
      SAMPLE DATA
    </span>
  );
}

function CircularPercentageRing({
  percentage,
  size = 56,
  strokeWidth = 5.5,
  label,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label: string;
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-[#162444]"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#scoreRingGrad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.75, ease: EASE_PREMIUM }}
        />
        <defs>
          <linearGradient id="scoreRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute font-mono text-xs font-extrabold text-[#1E3A8A] tabular-nums dark:text-sky-200">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

const SAMPLE_DASHBOARD_BADGE_ICONS = [
  Sparkles,
  Zap,
  Calculator,
  FlaskConical,
  Target,
  Flame,
  Trophy,
  Award,
  Sun,
];

export function DashboardSection({
  sessions,
  metrics,
  alerts,
  liveStats,
  serverStats,
  theme,
  demoDataEnabled = true,
  onOpenChallenges,
  onOpenAnalytics,
  onOpenSubjects,
  onOpenTests,
  onUpdateGoal,
  onStartFullTour,
  onStartMiniTour,
  pausedTourStep = 0,
}: DashboardSectionProps) {
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(metrics.weeklyGoalHours));
  const [goalError, setGoalError] = useState('');

  const isDark = theme === 'dark';
  const sample = SAMPLE_GAMIFICATION_DATA;
  const sStats = sample.activityStats;
  const sLevel = sample.level;

  const openGoalEdit = () => {
    setGoalInput(metrics.weeklyGoalHours > 0 ? String(metrics.weeklyGoalHours) : '10');
    setGoalError('');
    setEditingGoal(true);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(goalInput.trim());
    if (!goalInput.trim() || !Number.isFinite(num) || num <= 0) {
      setGoalError('Enter a positive number of hours.');
      return;
    }
    if (num > 168) {
      setGoalError('Weekly goal cannot exceed 168 hours.');
      return;
    }
    const rounded = Math.round(num * 10) / 10;
    onUpdateGoal(rounded);
    setEditingGoal(false);
    setGoalError('');
  };

  // Real achievement badges derived strictly from actual student learning activity
  const realBadges = useMemo(() => {
    const distinctSubjects = new Set(sessions.map((s) => s.subject.trim())).size;
    const hasHighConf = sessions.some((s) => s.confidence === 5);
    const goalMet = metrics.weeklyGoalHours > 0 && metrics.remainingHours <= 0 && metrics.last7DaysMinutes > 0;
    return [
      { id: 'first-session', label: 'First Session', unlocked: sessions.length >= 1, icon: Sparkles },
      { id: 'first-chapter', label: 'First Chapter', unlocked: liveStats.completedChapters >= 1, icon: CheckCircle2 },
      { id: 'first-exam', label: 'First Mock Exam', unlocked: liveStats.examsAttempted >= 1, icon: Target },
      { id: 'multi-subject', label: '3+ Subjects', unlocked: distinctSubjects >= 3, icon: Layers },
      { id: 'goal-met', label: 'Weekly Goal', unlocked: goalMet, icon: Award },
      { id: 'mastery', label: '5/5 Confidence', unlocked: hasHighConf, icon: Flame },
    ];
  }, [
    sessions,
    metrics.weeklyGoalHours,
    metrics.remainingHours,
    metrics.last7DaysMinutes,
    liveStats.completedChapters,
    liveStats.examsAttempted,
  ]);

  const unlockedRealAchievementsCount = useMemo(() => {
    const localCount = realBadges.filter((b) => b.unlocked).length;
    if (serverStats) return Math.max(serverStats.achievements, localCount);
    return Math.max(liveStats.achievementsUnlocked, localCount);
  }, [realBadges, serverStats, liveStats.achievementsUnlocked]);

  const maxSubjectMinutes = useMemo(
    () =>
      metrics.subjectChartData.reduce((max, item) => Math.max(max, item.minutes), 0) || 1,
    [metrics.subjectChartData]
  );

  const weeklyGoalSamplePct = Math.round((sStats.weeklyStudiedHours / sStats.weeklyGoalHours) * 100);

  return (
    <section
      aria-label="Study dashboard"
      data-tour="study-dashboard"
      className="space-y-6"
    >
      {/* Student Dashboard Header & Quick Tutorial Controls */}
      <div className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 sm:px-5">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-white">
              Student Study Dashboard
            </h2>
            {demoDataEnabled && <SampleBadgeLabel />}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {demoDataEnabled ? (
              <>
                All 12 statistic cards below display filled <span className="font-semibold">SAMPLE DATA</span>. Your real browser-saved activity stays strictly separate further down and starts at 0.
              </>
            ) : (
              <>
                Showing your genuine browser-saved student progress only.
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pausedTourStep > 0 && (
            <button
              type="button"
              onClick={() => onStartFullTour(pausedTourStep)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold text-white electric-cta"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>Continue Tour</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onStartFullTour(0)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-indigo-200/90 bg-indigo-50/75 px-3.5 text-xs font-semibold text-[#1E3A8A] transition-all hover:border-sky-400 hover:bg-sky-50 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-sky-200 dark:hover:border-sky-400/60"
          >
            <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>How to Use This Website</span>
          </button>
          <MiniTutorialButton onClick={onStartMiniTour} />
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {demoDataEnabled ? (
          <motion.div
            key="dashboard-demo-data-on"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_PREMIUM }}
            className="space-y-6"
          >
            {/* 12 FILLED SAMPLE DATA STATISTIC CARDS (Immediately Visible Above the Fold) */}
            <div
              aria-label="Sample Data Student Statistics (12 Cards)"
              data-testid="filled-sample-dashboard-cards"
              className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
        {/* 1. Total Study Time */}
        <motion.button
          type="button"
          onClick={() => {
            const el = document.getElementById('sample-dashboard-section');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Total Study Time
                </span>
                <SampleBadgeLabel />
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100/80 text-[#0284C7] dark:bg-sky-500/15 dark:text-sky-300">
                <Clock className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-mono text-lg font-extrabold leading-tight text-[#1E3A8A] tabular-nums sm:text-xl dark:text-sky-300">
              {sStats.totalStudyTimeLabel}
            </div>
            <div className="text-[11px] font-medium text-slate-500 tabular-nums dark:text-slate-400">
              {sStats.sessionsLogged} sessions logged · Weekly Goal: {sStats.weeklyGoalHours} hrs
            </div>
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={100}
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-[#1E3A8A] via-[#0EA5E9] to-[#38BDF8]"
              ariaLabel="Sample study time weekly goal progress"
            />
            <div className="font-mono text-[10px] font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
              Weekly Progress: 100%+ ({weeklyGoalSamplePct}% of {sStats.weeklyGoalHours}h goal)
            </div>
          </div>
        </motion.button>

        {/* 2. Total Quizzes Completed */}
        <motion.button
          type="button"
          onClick={onOpenChallenges}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Total Quizzes Completed
                </span>
                <SampleBadgeLabel />
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100/80 text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300">
                <Target className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
              <AnimatedCounter value={sStats.quizzesCompleted} />
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Daily &amp; Quick Quizzes finished: {sStats.quizzesCompleted}
            </div>
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={Math.round((sStats.quizzesCompleted / 50) * 100)}
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-[#4F46E5] to-[#7C3AED]"
              ariaLabel="Sample quizzes completed milestone progress"
            />
            <div className="font-mono text-[10px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
              Milestone: {sStats.quizzesCompleted}/50 ({Math.round((sStats.quizzesCompleted / 50) * 100)}%)
            </div>
          </div>
        </motion.button>

        {/* 3. Total Exams Attempted */}
        <motion.button
          type="button"
          onClick={onOpenTests}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Total Exams Attempted
                </span>
                <SampleBadgeLabel />
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-100/80 text-[#6D28D9] dark:bg-violet-500/15 dark:text-violet-300">
                <ClipboardCheck className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
              <AnimatedCounter value={sStats.totalExamsAttempted} />
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Timed Practice Exams taken: {sStats.totalExamsAttempted}
            </div>
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={Math.round((sStats.totalExamsAttempted / 20) * 100)}
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-[#6D28D9] to-[#0EA5E9]"
              ariaLabel="Sample exams attempted milestone progress"
            />
            <div className="font-mono text-[10px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
              Milestone: {sStats.totalExamsAttempted}/20 ({Math.round((sStats.totalExamsAttempted / 20) * 100)}%)
            </div>
          </div>
        </motion.button>

        {/* 4. Total Score (with Circular Percentage Indicator) */}
        <motion.button
          type="button"
          onClick={onOpenAnalytics}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Total Score
              </span>
              <SampleBadgeLabel />
              <div className="font-mono text-xl font-extrabold text-[#6D28D9] tabular-nums dark:text-violet-300">
                {sStats.totalScoreMarks.toLocaleString('en-IN')}
                <span className="ml-1 text-xs font-semibold text-slate-400">
                  / {sStats.totalPossibleMarks.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Overall Marks: {sStats.overallScorePct}%
              </div>
            </div>
            <CircularPercentageRing
              percentage={sStats.overallScorePct}
              size={64}
              strokeWidth={6}
              label={`Sample total score ${sStats.overallScorePct}%`}
            />
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={sStats.overallScorePct}
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-[#6D28D9] via-[#4F46E5] to-[#0EA5E9]"
              ariaLabel="Sample total score percentage"
            />
            <div className="font-mono text-[10px] font-semibold text-[#1E3A8A] tabular-nums dark:text-sky-300">
              Scored: {sStats.overallScorePct}%
            </div>
          </div>
        </motion.button>

        {/* 5. Total Achievements */}
        <motion.button
          type="button"
          onClick={onOpenAnalytics}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Total Achievements
                </span>
                <SampleBadgeLabel />
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100/80 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                <Award className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-mono text-2xl font-extrabold text-amber-600 tabular-nums dark:text-amber-400">
              {sStats.achievementsUnlocked}/{sStats.totalAchievements}
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Unlocked Badges: 9 · Milestones: 9
            </div>
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={100}
              completed
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-amber-500 to-emerald-500"
              ariaLabel="Sample achievements unlocked progress"
            />
            <div className="font-mono text-[10px] font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
              Unlocked Progress: 100%
            </div>
          </div>
        </motion.button>

        {/* 6. Total Questions Answered */}
        <motion.button
          type="button"
          onClick={onOpenChallenges}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Total Questions Answered
                </span>
                <SampleBadgeLabel />
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100/80 text-[#2563EB] dark:bg-blue-500/15 dark:text-sky-300">
                <HelpCircle className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
              <AnimatedCounter value={sStats.answered} />
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Question activity across all 9 SSC subjects
            </div>
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={100}
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]"
              ariaLabel="Sample questions answered milestone"
            />
            <div className="font-mono text-[10px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
              Milestone: 50/50 (100%)
            </div>
          </div>
        </motion.button>

        {/* 7. Correct Answers (Green Progress Indicator) */}
        <motion.button
          type="button"
          onClick={onOpenAnalytics}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Correct Answers
                </span>
                <SampleBadgeLabel />
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100/80 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-mono text-2xl font-extrabold text-emerald-600 tabular-nums dark:text-emerald-400">
              <AnimatedCounter value={sStats.correct} />
            </div>
            <div className="text-[11px] font-medium text-slate-500 tabular-nums dark:text-slate-400">
              Answer Accuracy: {sStats.accuracyPct.toFixed(2)}%
            </div>
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={sStats.accuracyPct}
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-emerald-500 to-teal-400"
              ariaLabel="Sample correct answers green accuracy progress"
            />
            <div className="font-mono text-[10px] font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
              {sStats.correct} / {sStats.answered} ({sStats.accuracyPct.toFixed(2)}% accurate)
            </div>
          </div>
        </motion.button>

        {/* 8. Incorrect Answers (Revision Progress Indicator) */}
        <motion.button
          type="button"
          onClick={onOpenAnalytics}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Incorrect Answers
                </span>
                <SampleBadgeLabel />
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100/80 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                <XCircle className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-mono text-2xl font-extrabold text-rose-600 tabular-nums dark:text-rose-400">
              <AnimatedCounter value={sStats.incorrect} />
            </div>
            <div className="text-[11px] font-medium text-slate-500 tabular-nums dark:text-slate-400">
              Questions to Revise: {sStats.incorrect}
            </div>
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={sStats.errorRatePct}
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-rose-500 to-amber-500"
              ariaLabel="Sample incorrect answers revision rate"
            />
            <div className="font-mono text-[10px] font-semibold text-rose-600 tabular-nums dark:text-rose-300">
              Error Rate: {sStats.errorRatePct.toFixed(2)}%
            </div>
          </div>
        </motion.button>

        {/* 9. Average Score */}
        <motion.button
          type="button"
          onClick={onOpenAnalytics}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Average Score
                </span>
                <SampleBadgeLabel />
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100/80 text-[#0284C7] dark:bg-sky-500/15 dark:text-sky-300">
                <TrendingUp className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-mono text-2xl font-extrabold text-[#0284C7] tabular-nums dark:text-sky-300">
              <AnimatedCounter value={sStats.averageScorePct} />%
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Across quizzes &amp; mock exams
            </div>
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={sStats.averageScorePct}
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-[#0284C7] via-[#4F46E5] to-[#7C3AED]"
              ariaLabel="Sample average score progress"
            />
            <div className="font-mono text-[10px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
              {sStats.averageScorePct}% combined average
            </div>
          </div>
        </motion.button>

        {/* 10. Learning Progress */}
        <motion.button
          type="button"
          onClick={onOpenSubjects}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Learning Progress
                </span>
                <SampleBadgeLabel />
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100/80 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <Layers className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-mono text-2xl font-extrabold text-emerald-600 tabular-nums dark:text-emerald-400">
              <AnimatedCounter value={sStats.learningProgressPct} />%
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Overall SSC syllabus coverage ({sStats.completedChapters}/{sStats.totalChapters} chapters)
            </div>
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={sStats.learningProgressPct}
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-emerald-500 via-[#0EA5E9] to-[#6D28D9]"
              ariaLabel="Sample learning progress syllabus coverage"
            />
            <div className="font-mono text-[10px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
              {sStats.learningProgressPct}% complete
            </div>
          </div>
        </motion.button>

        {/* 11. Total XP & Current Level */}
        <motion.button
          type="button"
          onClick={onOpenAnalytics}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Total XP &amp; Current Level
                </span>
                <SampleBadgeLabel />
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100/80 text-[#6D28D9] dark:bg-violet-500/15 dark:text-violet-300">
                <Zap className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-mono text-2xl font-extrabold text-[#6D28D9] tabular-nums dark:text-violet-300">
              {sLevel.totalXp.toLocaleString('en-IN')}{' '}
              <span className="text-sm font-semibold text-slate-400">XP</span>
            </div>
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Level {sLevel.currentLevel} — {sLevel.currentLevelName} · +{sLevel.xpToday} XP Today
            </div>
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={100}
              completed
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-[#6D28D9] via-[#7C3AED] to-[#F59E0B]"
              ariaLabel="Sample XP Expert tier progress"
            />
            <div className="font-mono text-[10px] font-semibold text-amber-600 tabular-nums dark:text-amber-300">
              100% · Maximum Level Reached
            </div>
          </div>
        </motion.button>

        {/* 12. Completed Chapters */}
        <motion.button
          type="button"
          onClick={onOpenSubjects}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left"
        >
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Completed Chapters
                </span>
                <SampleBadgeLabel />
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100/80 text-[#1E3A8A] dark:bg-indigo-500/15 dark:text-sky-300">
                <BookCheck className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>
            <div className="font-mono text-2xl font-extrabold text-[#1E3A8A] tabular-nums dark:text-sky-300">
              {sStats.completedChapters}/{sStats.totalChapters}
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Remaining: {sStats.remainingChapters} · Subjects Covered: {sStats.subjectsCovered}
            </div>
          </div>
          <div className="space-y-1.5">
            <AnimatedProgressBar
              percentage={sStats.learningProgressPct}
              trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]"
              fillClassName="bg-gradient-to-r from-[#1E3A8A] via-[#6D28D9] to-[#0EA5E9]"
              ariaLabel="Sample chapters completed progress"
            />
            <div className="font-mono text-[10px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
              Chapter Completion: {sStats.learningProgressPct}%
            </div>
          </div>
        </motion.button>
      </div>

      {/* Six-Level XP Progression System + 9 Unlocked Achievement Badges Strip */}
      <div className="glass-surface space-y-4 rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Crown className="h-4.5 w-4.5 text-amber-500" aria-hidden="true" />
            <h3 className="text-sm font-extrabold text-slate-900 sm:text-base dark:text-white">
              Level Progression — Level {sLevel.currentLevel}: {sLevel.currentLevelName} ({sLevel.totalXp.toLocaleString('en-IN')} XP)
            </h3>
            <SampleBadgeLabel />
          </div>
          <span className="font-mono text-xs font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
            +{sLevel.xpToday} XP Today · 100%
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {sample.levelProgression.map((tier) => {
            const isCurrent = tier.status === 'Current Level';
            return (
              <div
                key={tier.level}
                className={`rounded-2xl border p-2.5 text-center transition-all ${
                  isCurrent
                    ? 'border-[#6D28D9] bg-gradient-to-b from-violet-100/90 via-indigo-50/90 to-sky-100/70 shadow-sm ring-1 ring-[#6D28D9]/35 dark:border-amber-400/70 dark:from-violet-950/80 dark:via-[#121B42] dark:to-sky-950/60 dark:ring-amber-400/35'
                    : 'border-emerald-300/80 bg-emerald-50/70 dark:border-emerald-500/35 dark:bg-emerald-950/25'
                }`}
              >
                <div className="flex items-center justify-center gap-1 font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  {isCurrent ? (
                    <Crown className="h-3 w-3 text-amber-500" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  )}
                  <span>Level {tier.level}</span>
                </div>
                <div className={`text-xs font-extrabold ${isCurrent ? 'text-[#4C1D95] dark:text-amber-200' : 'text-slate-900 dark:text-white'}`}>
                  {tier.name}
                </div>
                <div className="font-mono text-[10px] font-semibold text-[#0284C7] dark:text-sky-300">
                  {tier.minXp.toLocaleString('en-IN')} XP
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-slate-200/75 pt-3.5 dark:border-[#172544]">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              All 9 Achievement Badges Unlocked (9/9 · 100%) · SAMPLE DATA
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-9">
            {sample.badgeProgress.map((b, idx) => {
              const Icon = SAMPLE_DASHBOARD_BADGE_ICONS[idx % SAMPLE_DASHBOARD_BADGE_ICONS.length];
              return (
                <div
                  key={b.id}
                  className="flex flex-col items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-2 text-center dark:border-emerald-500/35 dark:bg-emerald-950/30"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-white">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-[10px] font-bold leading-tight text-slate-900 dark:text-white">
                    {b.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Complete Sample Data Showcase Charts, 9 Subjects, Exams & 10 Quiz Records */}
      <SampleDashboardShowcase theme={theme} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard-demo-data-off"
            data-testid="real-zero-dashboard-cards"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_PREMIUM }}
            className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {/* 1. Total Study Time (Real) */}
            <div className="glass-card flex flex-col justify-between gap-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Total Study Time</span>
                <Clock className="h-4 w-4 text-[#0284C7] dark:text-sky-300" aria-hidden="true" />
              </div>
              <div className="font-mono text-lg font-extrabold text-[#1E3A8A] tabular-nums dark:text-sky-300">
                {Math.floor(liveStats.totalStudyMinutes / 60)} hours {liveStats.totalStudyMinutes % 60} minutes
              </div>
              <div className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'} logged
                {metrics.weeklyGoalHours > 0 ? ` · Goal: ${metrics.weeklyGoalHours}h` : ''}
              </div>
            </div>

            {/* 2. Total Quizzes Completed (Real) */}
            <div className="glass-card flex flex-col justify-between gap-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Total Quizzes Completed</span>
                <Target className="h-4 w-4 text-[#4F46E5] dark:text-indigo-300" aria-hidden="true" />
              </div>
              <div className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                {liveStats.quizzesCompleted}
              </div>
              <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">Daily &amp; Quick Quizzes</div>
            </div>

            {/* 3. Total Exams Attempted (Real) */}
            <div className="glass-card flex flex-col justify-between gap-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Total Exams Attempted</span>
                <ClipboardCheck className="h-4 w-4 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
              </div>
              <div className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                {liveStats.examsAttempted}
              </div>
              <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">Timed Practice Exams</div>
            </div>

            {/* 4. Total Score (Real) */}
            <div className="glass-card flex items-center justify-between gap-3 rounded-2xl p-4">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Total Score</span>
                <div className="font-mono text-xl font-extrabold text-[#6D28D9] tabular-nums dark:text-violet-300">
                  {liveStats.totalScore}
                  <span className="ml-1 text-xs font-semibold text-slate-400">/ {liveStats.totalPossibleScore}</span>
                </div>
              </div>
              <CircularPercentageRing
                percentage={liveStats.totalPossibleScore > 0 ? Math.round((liveStats.totalScore / liveStats.totalPossibleScore) * 100) : 0}
                size={56}
                strokeWidth={5.5}
                label="Actual total score percentage"
              />
            </div>

            {/* 5. Total Achievements (Real) */}
            <div className="glass-card flex flex-col justify-between gap-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Total Achievements</span>
                <Award className="h-4 w-4 text-amber-600 dark:text-amber-300" aria-hidden="true" />
              </div>
              <div className="font-mono text-2xl font-extrabold text-amber-600 tabular-nums dark:text-amber-400">
                {unlockedRealAchievementsCount}/{liveStats.totalAchievementsAvailable}
              </div>
              <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">Badges unlocked</div>
            </div>

            {/* 6. Total Questions Answered (Real) */}
            <div className="glass-card flex flex-col justify-between gap-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Total Questions Answered</span>
                <HelpCircle className="h-4 w-4 text-[#2563EB] dark:text-sky-300" aria-hidden="true" />
              </div>
              <div className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                {liveStats.totalQuestionsAnswered}
              </div>
              <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">Across all 9 SSC subjects</div>
            </div>

            {/* 7. Correct Answers (Real) */}
            <div className="glass-card flex flex-col justify-between gap-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Correct Answers</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              </div>
              <div className="font-mono text-2xl font-extrabold text-emerald-600 tabular-nums dark:text-emerald-400">
                {liveStats.totalCorrectAnswers}
              </div>
              <div className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                Accuracy: {serverStats ? serverStats.accuracyPct : 0}%
              </div>
            </div>

            {/* 8. Incorrect Answers (Real) */}
            <div className="glass-card flex flex-col justify-between gap-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Incorrect Answers</span>
                <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              </div>
              <div className="font-mono text-2xl font-extrabold text-rose-600 tabular-nums dark:text-rose-400">
                {liveStats.totalIncorrectAnswers}
              </div>
              <div className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                Error Rate: {liveStats.totalQuestionsAnswered > 0 ? Math.round((liveStats.totalIncorrectAnswers / liveStats.totalQuestionsAnswered) * 10000) / 100 : 0}%
              </div>
            </div>

            {/* 9. Average Score (Real) */}
            <div className="glass-card flex flex-col justify-between gap-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Average Score</span>
                <TrendingUp className="h-4 w-4 text-[#0284C7] dark:text-sky-300" aria-hidden="true" />
              </div>
              <div className="font-mono text-2xl font-extrabold text-[#0284C7] tabular-nums dark:text-sky-300">
                {liveStats.averageMarksPct}%
              </div>
              <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">Quizzes &amp; mock exams</div>
            </div>

            {/* 10. Learning Progress (Real) */}
            <div className="glass-card flex flex-col justify-between gap-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Learning Progress</span>
                <Layers className="h-4 w-4 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
              </div>
              <div className="font-mono text-2xl font-extrabold text-emerald-600 tabular-nums dark:text-emerald-400">
                {liveStats.learningProgressPct}%
              </div>
              <AnimatedProgressBar percentage={liveStats.learningProgressPct} trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#0A1328]" />
            </div>

            {/* 11. Total XP & Level (Real) */}
            <div className="glass-card flex flex-col justify-between gap-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Total XP &amp; Current Level</span>
                <Zap className="h-4 w-4 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
              </div>
              <div className="font-mono text-2xl font-extrabold text-[#6D28D9] tabular-nums dark:text-violet-300">
                {liveStats.totalXp} <span className="text-xs font-semibold text-slate-400">XP</span>
              </div>
              <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                Level {liveStats.levelNumber} — {liveStats.levelName}
              </div>
            </div>

            {/* 12. Completed Chapters (Real) */}
            <div className="glass-card flex flex-col justify-between gap-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Completed Chapters</span>
                <BookCheck className="h-4 w-4 text-[#1E3A8A] dark:text-sky-300" aria-hidden="true" />
              </div>
              <div className="font-mono text-2xl font-extrabold text-[#1E3A8A] tabular-nums dark:text-sky-300">
                {liveStats.completedChapters}/{liveStats.totalChapters}
              </div>
              <div className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                Remaining: {Math.max(0, liveStats.totalChapters - liveStats.completedChapters)}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================= */}
      {/* SEPARATE SECTION: YOUR REAL BROWSER ACTIVITY (STARTS AT ZERO)     */}
      {/* ================================================================= */}
      <div className={`space-y-4 ${demoDataEnabled ? 'border-t-2 border-dashed border-slate-300/80 pt-6 dark:border-[#1E325C]' : 'pt-1'}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
              <Zap className="h-4.5 w-4.5 text-[#0284C7]" aria-hidden="true" />
              <span>
                {demoDataEnabled
                  ? 'Your Real Student Activity (Separate · Starts at Zero)'
                  : 'Your Real Student Activity'}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {demoDataEnabled
                ? 'Never mixed with SAMPLE DATA. Saves automatically in this browser with no login required.'
                : 'Saves automatically in this browser with no login required.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
            <span className="rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-1 font-bold text-[#1E3A8A] dark:border-sky-500/35 dark:bg-sky-950/45 dark:text-sky-300">
              {formatHoursMinutes(liveStats.totalStudyMinutes)}
            </span>
            <span className="rounded-xl border border-violet-200 bg-violet-50 px-2.5 py-1 font-bold text-[#6D28D9] dark:border-violet-500/35 dark:bg-violet-950/45 dark:text-violet-300">
              {liveStats.totalXp} XP · Level {liveStats.levelNumber} — {liveStats.levelName}
            </span>
            <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-950/45 dark:text-emerald-300">
              {liveStats.completedChapters}/{liveStats.totalChapters} Chapters ({liveStats.learningProgressPct}%)
            </span>
          </div>
        </div>

        {/* Real Zero-Start Progress Breakdown Pills */}
        <div
          data-testid="real-student-stats-summary"
          className="flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums"
        >
          <span className="rounded-lg border border-slate-200 bg-white/70 px-2.5 py-1 font-semibold text-slate-700 dark:border-[#1E325C] dark:bg-[#060D1E] dark:text-slate-300">
            Answered: {liveStats.totalQuestionsAnswered} ({liveStats.totalCorrectAnswers} Correct · {liveStats.totalIncorrectAnswers} Incorrect)
          </span>
          <span className="rounded-lg border border-slate-200 bg-white/70 px-2.5 py-1 font-semibold text-slate-700 dark:border-[#1E325C] dark:bg-[#060D1E] dark:text-slate-300">
            Accuracy: {serverStats ? serverStats.accuracyPct : 0}%
          </span>
          <span className="rounded-lg border border-slate-200 bg-white/70 px-2.5 py-1 font-semibold text-slate-700 dark:border-[#1E325C] dark:bg-[#060D1E] dark:text-slate-300">
            Quizzes: {liveStats.quizzesCompleted} · Exams: {liveStats.examsAttempted}
          </span>
          <span className="rounded-lg border border-slate-200 bg-white/70 px-2.5 py-1 font-semibold text-slate-700 dark:border-[#1E325C] dark:bg-[#060D1E] dark:text-slate-300">
            Streak: {serverStats ? serverStats.streakDays : 0} days
          </span>
        </div>

        {/* Smart Alerts (F6) */}
        <div className="space-y-2.5" aria-live="polite">
          <AnimatePresence mode="popLayout">
            {alerts.map((alert) => {
              const style =
                alert.tone === 'danger'
                  ? 'border-rose-300/80 bg-rose-50 text-rose-950 dark:border-rose-500/35 dark:bg-rose-950/35 dark:text-rose-100'
                  : alert.tone === 'warning'
                    ? 'border-amber-300/80 bg-amber-50 text-amber-950 dark:border-amber-500/35 dark:bg-amber-950/30 dark:text-amber-100'
                    : alert.tone === 'success'
                      ? 'border-emerald-300/80 bg-emerald-50 text-emerald-950 dark:border-emerald-500/35 dark:bg-emerald-950/30 dark:text-emerald-100'
                      : 'border-sky-300/80 bg-sky-50 text-sky-950 dark:border-sky-500/35 dark:bg-sky-950/35 dark:text-sky-100';
              const Icon = alert.tone === 'success' ? CheckCircle2 : alert.tone === 'info' ? Info : AlertTriangle;
              return (
                <motion.div
                  key={alert.id}
                  layout
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_PREMIUM }}
                  className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-xs ${style}`}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold">{alert.title}: </span>
                    <span className="opacity-95">{alert.message}</span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Real Weekly Goal / Last 7 Days / Weakest Subject */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Your Last 7 Days</span>
              <Clock className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
            </div>
            <div className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
              <AnimatedCounter value={metrics.last7DaysHours} decimals={Number.isInteger(metrics.last7DaysHours) ? 0 : 1} />{' '}
              <span className="text-base font-medium text-slate-400">hrs</span>
            </div>
            <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {formatDuration(metrics.last7DaysMinutes)} across {metrics.last7DaysSessionCount}{' '}
              {metrics.last7DaysSessionCount === 1 ? 'session' : 'sessions'}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Your Weekly Goal</span>
              <Target className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
            </div>
            {!editingGoal ? (
              <div className="mt-2 flex items-baseline justify-between gap-2">
                {metrics.weeklyGoalHours > 0 ? (
                  <div className="font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
                    <AnimatedCounter value={metrics.weeklyGoalHours} decimals={Number.isInteger(metrics.weeklyGoalHours) ? 0 : 1} />{' '}
                    <span className="text-base font-medium text-slate-400">hrs</span>
                  </div>
                ) : (
                  <div className="text-2xl font-bold text-slate-400">Not set</div>
                )}
                <button
                  type="button"
                  onClick={openGoalEdit}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#1E3A8A] dark:border-[#1E325C] dark:bg-[#0E1A33] dark:text-sky-300"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>{metrics.weeklyGoalHours > 0 ? 'Edit' : 'Set goal'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveGoal} className="mt-2 flex items-center gap-2" noValidate>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="168"
                  value={goalInput}
                  onChange={(e) => {
                    setGoalInput(e.target.value);
                    setGoalError('');
                  }}
                  aria-label="Weekly goal hours"
                  className="h-9 w-24 rounded-lg border border-slate-300 bg-slate-50 px-2.5 font-mono text-sm dark:border-[#243B6B] dark:bg-[#050A17] dark:text-white"
                />
                <button type="submit" aria-label="Save weekly goal" className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[#1E3A8A] text-white">
                  <Check className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setEditingGoal(false)} aria-label="Cancel goal edit" className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 dark:border-[#1E325C]">
                  <X className="h-4 w-4" />
                </button>
              </form>
            )}
            {goalError && <p className="mt-1 text-xs text-rose-600">{goalError}</p>}
          </div>

          <div className="glass-card rounded-2xl p-5 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Your Weakest Subject</span>
              <TrendingDown className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            </div>
            {metrics.weakestSubject ? (
              <>
                <div className="mt-2 truncate text-2xl font-bold text-slate-900 dark:text-white">
                  {metrics.weakestSubject.subject}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Lowest confidence: {metrics.weakestSubject.minConfidence}/5 ({CONFIDENCE_LABELS[metrics.weakestSubject.minConfidence]})
                </p>
              </>
            ) : (
              <>
                <div className="mt-2 text-2xl font-bold text-slate-400">—</div>
                <p className="mt-1 text-xs text-slate-500">Log a real session below to detect weakest subject.</p>
              </>
            )}
          </div>
        </div>

        {/* Real Badges Strip + Live Chart */}
        <div className="glass-surface flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Your Live Achievements ({unlockedRealAchievementsCount}):
            </span>
            {realBadges.map((badge) => {
              const Icon = badge.icon;
              return (
                <span
                  key={badge.id}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                    badge.unlocked
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-950/35 dark:text-emerald-300'
                      : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-[#1B2B4B] dark:bg-[#060D1E] dark:text-slate-500'
                  }`}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  <span>{badge.label}</span>
                </span>
              );
            })}
          </div>
          {onOpenAnalytics && (
            <button
              type="button"
              onClick={onOpenAnalytics}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#1E3A8A] dark:border-[#1E325C] dark:bg-[#050A17] dark:text-sky-300"
            >
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open XP &amp; Analytics</span>
            </button>
          )}
        </div>

        {metrics.subjectChartData.length > 0 && (
          <div className="glass-surface grid grid-cols-1 gap-4 rounded-2xl p-5 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-5">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Your Live Goal Progress</h4>
              <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                {Math.round(metrics.goalProgressPct)}%
              </div>
              <AnimatedProgressBar percentage={metrics.goalProgressPct} completed={metrics.goalProgressPct >= 100} />
              <div className="space-y-1.5 pt-2">
                {metrics.subjectChartData.slice(0, 4).map((item) => (
                  <div key={item.subject} className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{item.subject}</span>
                    <span className="font-mono text-slate-500">{formatDuration(item.minutes)} · {Math.round((item.minutes / maxSubjectMinutes) * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="h-52 w-full lg:col-span-7">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.subjectChartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke={isDark ? '#172544' : '#E2E8F0'} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="subject" tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: isDark ? '#94A3B8' : '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value: unknown) => [`${Number(value)} min (${formatHours(Number(value) / 60)} hrs)`, 'Studied']} />
                  <Bar dataKey="minutes" radius={[8, 8, 0, 0]} maxBarSize={48}>
                    {metrics.subjectChartData.map((entry, idx) => (
                      <Cell key={entry.subject} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
