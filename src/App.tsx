import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  ExternalLink,
  EyeOff,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Moon,
  Newspaper,
  Play,
  PlayCircle,
  Plus,
  ShieldCheck,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AdminDashboardSection } from './components/AdminDashboardSection';
import { AiTutorWidget, TutorContextPayload } from './components/AiTutorWidget';
import { AnalyticsLeaderboardSection } from './components/AnalyticsLeaderboardSection';
import { ChallengesArenaSection } from './components/ChallengesArenaSection';
import { DailyUpdatesSection } from './components/DailyUpdatesSection';
import { DashboardSection } from './components/DashboardSection';
import { useGuidedTour } from './components/GuidedTourEngine';
import { HelpTutorialsSection } from './components/HelpTutorialsSection';
import { HistorySection } from './components/HistorySection';
import { AchievementGallerySection } from './components/AchievementGallerySection';
import { CelebrationStage } from './components/CelebrationStage';
import {
  AnimatedCounter,
  DUR_PAGE,
  EASE_PREMIUM,
  PAGE_TRANSITION_VARIANTS,
  ScrollReveal,
} from './components/MotionPrimitives';
import {
  ActiveTestLaunchConfig,
  PracticeTestSection,
} from './components/PracticeTestSection';
import { SampleDetailsSection } from './components/SampleDetailsSection';
import { SamplePapersSection } from './components/SamplePapersSection';
import { SscDailyOverview } from './components/SscDailyOverview';
import { StudyForm } from './components/StudyForm';
import { SubjectsSection } from './components/SubjectsSection';
import { TutorialsSection } from './components/TutorialsSection';
import { SAMPLE_GAMIFICATION_DATA } from './data/sampleGamificationData';
import { DEFAULT_ACHIEVEMENT_DEFINITIONS } from './data/sscChallengeData';
import { INITIAL_PLATFORM_CONTENT, OFFICIAL_BOARD_PORTALS } from './data/sscSeedData';
import { AppTabId, FULL_WEBSITE_TOUR_STEPS } from './data/tutorialData';
import {
  AchievementDefinition,
  BadgeUnlockRecord,
  PlatformContent,
  QuestionBankItem,
  SscStudentProgress,
  StudentStatsSummary,
} from './types/ssc';
import { ConfidenceLevel, StudySession } from './types/study';
import {
  CelebrationEvent,
  CelebrationLedger,
  dequeueCelebration,
  enqueueCelebrations,
  hasShownLoginWelcomeThisSession,
  loadCelebrationLedger,
  markLoginWelcomeShownThisSession,
  mergeAchievementDefinitions,
  saveCelebrationLedger,
  STREAK_MILESTONE_META,
  STREAK_MILESTONES,
} from './utils/celebrationEngine';
import {
  applyLocalChapterCompletion,
  applyLocalPracticeTestResult,
  computeLocalStreakDays,
  computeLocalStudentStats,
  getLocalTodayDateKey,
  LOCAL_XP_RULES,
} from './utils/localGamification';
import {
  bindUserGestureUnlock,
  loadSoundEnabled,
  playSoundTogglePing,
  saveSoundEnabled,
} from './utils/soundEngine';
import {
  loadStudentProgress,
  saveStudentProgress,
} from './utils/sscProgressStorage';
import {
  hasSavedWeeklyGoal,
  loadSessions,
  loadTheme,
  loadWeeklyGoal,
  saveSessions,
  saveTheme,
  saveWeeklyGoal,
  ThemeMode,
} from './utils/storage';
import { syncAnonymousLeaderboardScore } from './utils/studentAccountApi';
import { formatHours, getDashboardMetrics, getSmartAlerts } from './utils/studyLogic';
import {
  completeFullTour,
  loadTutorialProgress,
  markModuleCompleted,
  resetTutorialProgress,
  saveTutorialProgress,
  TutorialProgressState,
  updateFullTourStep,
} from './utils/tutorialStorage';

type PageTab = AppTabId;

const NAV_TABS: {
  id: Exclude<PageTab, 'admin' | 'sample-details'>;
  label: string;
  compactLabel?: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'subjects', label: 'SSC Subjects', compactLabel: 'Subjects', icon: GraduationCap },
  { id: 'papers', label: 'Sample Papers', compactLabel: 'Papers', icon: FileText },
  { id: 'tutorials', label: 'Tutorials', icon: PlayCircle },
  { id: 'test', label: 'Practice Test', compactLabel: 'Tests', icon: ClipboardCheck },
  { id: 'challenges', label: 'Challenges Arena', compactLabel: 'Challenges', icon: Swords },
  { id: 'analytics', label: 'Analytics & Ranks', compactLabel: 'Analytics', icon: BarChart3 },
  { id: 'achievements', label: 'Achievements', compactLabel: 'Trophies', icon: Trophy },
  { id: 'updates', label: 'Daily Updates', compactLabel: 'Updates', icon: Newspaper },
  { id: 'help', label: 'Help & Tutorials', compactLabel: 'Help', icon: HelpCircle },
];

const TAB_PAGE_TITLES: Record<PageTab, string> = {
  dashboard: 'StudySprint — Maharashtra SSC Class 10 & Smart Study Planner',
  subjects: 'All 9 SSC Class 10 Subjects & Notes | StudySprint',
  papers: 'SSC Sample Papers & Question Bank | StudySprint',
  tutorials: 'SSC Class 10 Video Tutorials | StudySprint',
  test: 'Timed Online SSC Practice Test | StudySprint',
  challenges: 'Daily Quiz, Brain Challenge, Maths Speed & Quiz Battles | StudySprint',
  analytics: 'XP Levels, Learning Analytics & Leaderboard | StudySprint',
  achievements: 'Achievement Gallery & Trophies | StudySprint',
  updates: 'Daily Educational Updates & Quick Quiz | StudySprint',
  help: 'How to Use StudySprint — Interactive Tours & Help',
  'sample-details': 'Sample Student Details (Sample Benchmark) | StudySprint',
  admin: 'Content Manager (Admin) | StudySprint',
};

function computeTodayEarnedXp(progress: SscStudentProgress, todayKey: string): number {
  return (progress.xpTransactions || []).reduce((sum, tx) => {
    if (tx.amount <= 0) return sum;
    return tx.dateKey === todayKey ? sum + tx.amount : sum;
  }, 0);
}

function buildLedgerKeySet(ledger: CelebrationLedger): Set<string> {
  const keys = new Set<string>();
  for (const id of ledger.celebratedAchievementIds) keys.add(`ach:${id}`);
  for (const days of ledger.celebratedStreakMilestones) keys.add(`streak:${days}`);
  for (const dk of ledger.celebratedDailyGoalDateKeys) keys.add(`daily-goal:${dk}`);
  if (ledger.firstChapterCelebrated) keys.add('first-chapter');
  if (ledger.firstQuizCelebrated) keys.add('first-quiz');
  return keys;
}

export default function App() {
  // Smart Study Planner state (zero-start in browser localStorage)
  const [sessions, setSessions] = useState<StudySession[]>(() => loadSessions());
  const [hasCustomWeeklyGoal, setHasCustomWeeklyGoal] = useState<boolean>(() =>
    hasSavedWeeklyGoal()
  );
  const [weeklyGoalHours, setWeeklyGoalHours] = useState<number>(() => loadWeeklyGoal());
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());

  // Maharashtra SSC Class 10 platform content & browser-local progress
  const [platformContent, setPlatformContent] = useState<PlatformContent>(
    INITIAL_PLATFORM_CONTENT
  );
  const [sscProgress, setSscProgress] = useState<SscStudentProgress>(() =>
    loadStudentProgress()
  );

  // Navigation & cross-section handoffs
  const [activeTab, setActiveTab] = useState<PageTab>('dashboard');
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [papersSubjectFilter, setPapersSubjectFilter] = useState<string>('all');
  const [activeTutorialId, setActiveTutorialId] = useState<string | null>(null);
  const [testLaunchConfig, setTestLaunchConfig] = useState<ActiveTestLaunchConfig | null>(
    null
  );
  const [tutorContext, setTutorContext] = useState<TutorContextPayload | null>(null);
  const [tutorForceOpenNonce, setTutorForceOpenNonce] = useState(0);
  const [tutorForceCloseNonce, setTutorForceCloseNonce] = useState(0);
  const [tutorialProgress, setTutorialProgress] = useState<TutorialProgressState>(() =>
    loadTutorialProgress()
  );

  const [badgeToast, setBadgeToast] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundEnabled());
  const [celebrationQueue, setCelebrationQueue] = useState<CelebrationEvent[]>([]);
  const celebrationLedgerRef = useRef<CelebrationLedger>(loadCelebrationLedger());
  const sscProgressRef = useRef<SscStudentProgress>(sscProgress);
  const loginWelcomeCheckedRef = useRef(false);
  // Always load Demo Data when the user opens or refreshes the website
  const [demoDataEnabled, setDemoDataEnabled] = useState<boolean>(true);

  useEffect(() => {
    sscProgressRef.current = sscProgress;
  }, [sscProgress]);

  useEffect(() => {
    bindUserGestureUnlock();
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveSoundEnabled(next);
      if (next) {
        playSoundTogglePing();
      }
      return next;
    });
  }, []);

  const enqueueEvents = useCallback((incoming: CelebrationEvent[]) => {
    if (incoming.length === 0) return;
    const ledger = celebrationLedgerRef.current;
    const existingKeys = buildLedgerKeySet(ledger);
    let ledgerChanged = false;

    for (const ev of incoming) {
      if (!ev.dedupeKey || existingKeys.has(ev.dedupeKey)) continue;
      if (ev.dedupeKey.startsWith('ach:')) {
        const achId = ev.dedupeKey.slice(4);
        if (!ledger.celebratedAchievementIds.includes(achId)) {
          ledger.celebratedAchievementIds.push(achId);
          ledgerChanged = true;
        }
      } else if (ev.dedupeKey.startsWith('streak:')) {
        const days = Number(ev.dedupeKey.slice(7));
        if (Number.isFinite(days) && !ledger.celebratedStreakMilestones.includes(days)) {
          ledger.celebratedStreakMilestones.push(days);
          ledgerChanged = true;
        }
      } else if (ev.dedupeKey.startsWith('daily-goal:')) {
        const dateKey = ev.dedupeKey.slice(11);
        if (!ledger.celebratedDailyGoalDateKeys.includes(dateKey)) {
          ledger.celebratedDailyGoalDateKeys.push(dateKey);
          ledgerChanged = true;
        }
      } else if (ev.dedupeKey === 'first-chapter' && !ledger.firstChapterCelebrated) {
        ledger.firstChapterCelebrated = true;
        ledgerChanged = true;
      } else if (ev.dedupeKey === 'first-quiz' && !ledger.firstQuizCelebrated) {
        ledger.firstQuizCelebrated = true;
        ledgerChanged = true;
      }
    }

    setCelebrationQueue((prev) => enqueueCelebrations(prev, incoming, existingKeys));
    if (ledgerChanged) {
      saveCelebrationLedger(ledger);
    }
  }, []);

  const handleDismissCelebration = useCallback(() => {
    setCelebrationQueue((prev) => dequeueCelebration(prev).remaining);
  }, []);

  const triggerStreakMilestoneCheck = useCallback(
    (progress: SscStudentProgress) => {
      const streakDays = computeLocalStreakDays(progress.activeDates);
      if (streakDays < STREAK_MILESTONES[0]) return;
      const ledger = celebrationLedgerRef.current;
      const newlyReached = STREAK_MILESTONES.filter(
        (m) => streakDays >= m && !ledger.celebratedStreakMilestones.includes(m)
      );
      if (newlyReached.length === 0) return;
      // Record all reached milestones so earlier tiers never spam retroactively, showcase highest reached
      const highest = newlyReached[newlyReached.length - 1];
      for (const m of newlyReached) {
        if (m !== highest && !ledger.celebratedStreakMilestones.includes(m)) {
          ledger.celebratedStreakMilestones.push(m);
        }
      }
      saveCelebrationLedger(ledger);
      enqueueEvents([
        {
          id: `streak-${highest}-${Date.now()}`,
          dedupeKey: `streak:${highest}`,
          type: 'streak-milestone',
          milestone: STREAK_MILESTONE_META[highest],
          streakDays,
        },
      ]);
    },
    [enqueueEvents]
  );

  const handleReplayAchievement = useCallback(
    (badge: BadgeUnlockRecord, def: AchievementDefinition) => {
      enqueueEvents([
        {
          id: `replay-${badge.id}-${Date.now()}`,
          type: 'achievement',
          badge,
          definition: def,
          xpReward: def.xpReward ?? 0,
          isReplay: true,
        },
      ]);
    },
    [enqueueEvents]
  );

  // Trigger Login / Welcome celebration strictly once per browser login session
  useEffect(() => {
    if (loginWelcomeCheckedRef.current) return;
    loginWelcomeCheckedRef.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      markLoginWelcomeShownThisSession();
      return;
    }
    if (hasShownLoginWelcomeThisSession()) return;
    markLoginWelcomeShownThisSession();

    const initialStats = computeLocalStudentStats(sessions, sscProgress, platformContent);
    const isReturning =
      initialStats.totalXp > 0 ||
      sessions.length > 0 ||
      sscProgress.completedChapterIds.length > 0 ||
      sscProgress.testAttempts.length > 0;

    setCelebrationQueue((prev) =>
      enqueueCelebrations(prev, [
        {
          id: `login-${Date.now()}`,
          type: 'login',
          level: initialStats.level.level,
          levelName: initialStats.level.name,
          totalXp: initialStats.totalXp,
          streakDays: initialStats.streakDays,
          isReturning,
        },
      ])
    );
    // Intentionally run once on mount to gate strictly per session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGamificationUpdated = useCallback(
    (payload: {
      sscProgress?: SscStudentProgress;
      stats?: StudentStatsSummary;
      newlyUnlockedBadges?: BadgeUnlockRecord[];
    }) => {
      const prevProgress = sscProgressRef.current;
      const nextProgress = payload.sscProgress ?? prevProgress;
      if (payload.sscProgress) {
        sscProgressRef.current = payload.sscProgress;
        setSscProgress(payload.sscProgress);
      }

      const eventsToQueue: CelebrationEvent[] = [];

      // Check real Daily Challenge completion transition (incomplete -> completedAll)
      const todayKey = getLocalTodayDateKey();
      const prevDailyDone = Boolean(prevProgress.dailyChallengeProgress?.[todayKey]?.completedAll);
      const nextDailyDone = Boolean(nextProgress.dailyChallengeProgress?.[todayKey]?.completedAll);
      if (!prevDailyDone && nextDailyDone) {
        const challengeXp = Math.max(
          LOCAL_XP_RULES.DAILY_CHALLENGE_COMPLETE,
          computeTodayEarnedXp(nextProgress, todayKey)
        );
        eventsToQueue.push({
          id: `daily-goal-challenge-${todayKey}-${Date.now()}`,
          dedupeKey: `daily-goal:${todayKey}`,
          type: 'daily-goal',
          dateKey: todayKey,
          title: 'Daily Challenge Complete',
          completedCount: 3,
          totalCount: 3,
          xpEarned: challengeXp,
          message:
            'Every daily mission is conquered! Your consistency builds unstoppable board exam confidence.',
        });
      }

      if (payload.newlyUnlockedBadges && payload.newlyUnlockedBadges.length > 0) {
        const defs = mergeAchievementDefinitions(platformContent.achievementDefinitions);
        const titles = payload.newlyUnlockedBadges
          .map((b) => defs.find((d) => d.id === b.id)?.title || b.id)
          .join(', ');
        setBadgeToast(`Achievement Unlocked: ${titles}`);

        payload.newlyUnlockedBadges.forEach((badge, idx) => {
          const def = defs.find((d) => d.id === badge.id);
          if (!def) return;
          eventsToQueue.push({
            id: `ach-${badge.id}-${Date.now()}-${idx}`,
            dedupeKey: `ach:${badge.id}`,
            type: 'achievement',
            badge,
            definition: def,
            xpReward: def.xpReward ?? 0,
          });
        });
      }

      if (eventsToQueue.length > 0) {
        enqueueEvents(eventsToQueue);
      }

      if (payload.sscProgress) {
        triggerStreakMilestoneCheck(payload.sscProgress);
      }
    },
    [platformContent.achievementDefinitions, enqueueEvents, triggerStreakMilestoneCheck]
  );

  useEffect(() => {
    if (!badgeToast) return;
    const t = window.setTimeout(() => setBadgeToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [badgeToast]);

  // Fetch latest curated platform content from Express backend
  useEffect(() => {
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PlatformContent | null) => {
        if (data && Array.isArray(data.subjects)) {
          setPlatformContent(data);
        }
      })
      .catch(() => {
        // Fallback to bundled INITIAL_PLATFORM_CONTENT silently
      });
  }, []);

  // Sync Tailwind v4 dark mode class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist student sessions, weekly goal, and SSC progress locally in browser
  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  // Weekly goal is saved only when explicitly edited by the student (never auto-seeded)

  useEffect(() => {
    saveStudentProgress(sscProgress);
  }, [sscProgress]);

  useEffect(() => {
    saveTutorialProgress(tutorialProgress);
  }, [tutorialProgress]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (activeTab === 'sample-details' && !demoDataEnabled) {
      document.title = 'StudySprint — SSC Study Planner & Analytics';
      return;
    }
    document.title = TAB_PAGE_TITLES[activeTab] || TAB_PAGE_TITLES.dashboard;
  }, [activeTab, demoDataEnabled]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const effectiveWeeklyGoalHours =
    demoDataEnabled || hasCustomWeeklyGoal ? weeklyGoalHours : 0;

  const handleUpdateGoal = useCallback((hours: number) => {
    setWeeklyGoalHours(hours);
    setHasCustomWeeklyGoal(true);
    saveWeeklyGoal(hours);
  }, []);

  const metrics = useMemo(
    () => getDashboardMetrics(sessions, effectiveWeeklyGoalHours),
    [sessions, effectiveWeeklyGoalHours]
  );

  const alerts = useMemo(
    () => getSmartAlerts(sessions, effectiveWeeklyGoalHours),
    [sessions, effectiveWeeklyGoalHours]
  );

  const knownSubjects = useMemo(
    () =>
      Array.from(new Set(sessions.map((s) => s.subject.trim()))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [sessions]
  );

  const navigateTab = useCallback((tab: PageTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenAiTutorFromTour = useCallback(() => {
    setTutorForceOpenNonce((n) => n + 1);
  }, []);

  const handleCloseAiTutorFromTour = useCallback(() => {
    setTutorForceCloseNonce((n) => n + 1);
  }, []);

  const handleTourStepVisited = useCallback(
    (stepIndex: number, isFullTour: boolean) => {
      if (isFullTour) {
        setTutorialProgress((prev) => updateFullTourStep(prev, stepIndex));
      }
    },
    []
  );

  const handleFullTourCompleted = useCallback((allModuleIds: string[]) => {
    setTutorialProgress((prev) => completeFullTour(prev, allModuleIds));
  }, []);

  const handleMiniTourCompleted = useCallback((moduleId: string) => {
    setTutorialProgress((prev) => markModuleCompleted(prev, moduleId));
  }, []);

  const { startFullTour, startMiniTour } = useGuidedTour({
    activeTab,
    demoDataEnabled,
    onNavigateTab: navigateTab,
    onOpenAiTutor: handleOpenAiTutorFromTour,
    onCloseAiTutor: handleCloseAiTutorFromTour,
    onStepVisited: handleTourStepVisited,
    onFullTourCompleted: handleFullTourCompleted,
    onMiniTourCompleted: handleMiniTourCompleted,
  });

  const pausedTourStep =
    !tutorialProgress.fullTourCompleted &&
    tutorialProgress.lastFullTourStep > 0 &&
    tutorialProgress.lastFullTourStep < FULL_WEBSITE_TOUR_STEPS.length
      ? tutorialProgress.lastFullTourStep
      : 0;

  const scrollToLogSession = () => {
    if (activeTab !== 'dashboard') {
      setActiveTab('dashboard');
      window.setTimeout(() => {
        const el = document.getElementById('log-session');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 240);
    } else {
      const el = document.getElementById('log-session');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMobileMenuOpen(false);
  };

  const handleSaveSession = (values: {
    date: string;
    subject: string;
    minutes: number;
    confidence: ConfidenceLevel;
  }) => {
    if (editingSession) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === editingSession.id
            ? {
                ...s,
                date: values.date,
                subject: values.subject,
                minutes: values.minutes,
                confidence: values.confidence,
              }
            : s
        )
      );
      setEditingSession(null);
    } else {
      const next: StudySession = {
        id: `ss-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date: values.date,
        subject: values.subject,
        minutes: values.minutes,
        confidence: values.confidence,
        createdAt: Date.now(),
      };
      setSessions((prev) => [next, ...prev]);
    }
  };

  const handleEditSession = (session: StudySession) => {
    setEditingSession(session);
    scrollToLogSession();
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (editingSession?.id === id) setEditingSession(null);
  };

  // SSC Student Progress Mutations
  const toggleChapterComplete = (chapterId: string) => {
    const prevProgress = sscProgressRef.current;
    const prevCompletedCount = prevProgress.completedChapterIds.length;
    const alreadyDone = prevProgress.completedChapterIds.includes(chapterId);

    const res = applyLocalChapterCompletion(prevProgress, platformContent, chapterId);

    // Separate trigger: First Chapter Completion
    if (!alreadyDone && prevCompletedCount === 0 && res.nextProgress.completedChapterIds.length === 1) {
      let chapterTitle = 'Your First SSC Chapter';
      for (const subj of platformContent.subjects) {
        const found = subj.chapters.find((c) => c.id === chapterId);
        if (found) {
          chapterTitle = found.title;
          break;
        }
      }
      enqueueEvents([
        {
          id: `first-chapter-${Date.now()}`,
          dedupeKey: 'first-chapter',
          type: 'first-chapter',
          chapterTitle,
          xpEarned: LOCAL_XP_RULES.CHAPTER_OR_TEST_COMPLETE,
        },
      ]);
    }

    handleGamificationUpdated({
      sscProgress: res.nextProgress,
      newlyUnlockedBadges: res.newlyUnlockedBadges,
    });
  };

  const handleCompletePracticeTest = useCallback(
    (input: {
      title: string;
      subjectId: string;
      questions: QuestionBankItem[];
      answers: Record<string, number>;
    }) => {
      const prevProgress = sscProgressRef.current;
      const prevQuizTotal =
        prevProgress.testAttempts.length + (prevProgress.dailyQuizHistory?.length || 0);
      const res = applyLocalPracticeTestResult(prevProgress, platformContent, input);

      // Separate trigger: First Quiz / Mock Test Completion
      if (prevQuizTotal === 0) {
        const score = input.questions.reduce(
          (sum, q) =>
            sum +
            (q.correctOptionIndex !== undefined && input.answers[q.id] === q.correctOptionIndex
              ? 1
              : 0),
          0
        );
        enqueueEvents([
          {
            id: `first-quiz-${Date.now()}`,
            dedupeKey: 'first-quiz',
            type: 'first-quiz',
            title: input.title,
            score,
            total: input.questions.length,
            xpEarned: res.xpEarned,
          },
        ]);
      }

      handleGamificationUpdated({
        sscProgress: res.nextProgress,
        newlyUnlockedBadges: res.newlyUnlockedBadges,
      });
      return { xpEarned: res.xpEarned };
    },
    [platformContent, handleGamificationUpdated, enqueueEvents]
  );

  const toggleDailyGoal = (goalId: string) => {
    const prev = sscProgressRef.current;
    const nextGoals = prev.dailyGoals.map((g) =>
      g.id === goalId ? { ...g, done: !g.done } : g
    );
    const prevAllDone = prev.dailyGoals.length >= 1 && prev.dailyGoals.every((g) => g.done);
    const nextAllDone = nextGoals.length >= 1 && nextGoals.every((g) => g.done);
    const nextProgress = { ...prev, dailyGoals: nextGoals };

    sscProgressRef.current = nextProgress;
    setSscProgress(nextProgress);

    // Trigger Daily Goal completion celebration ONLY once per day on incomplete -> completed transition
    if (!prevAllDone && nextAllDone) {
      const todayKey = getLocalTodayDateKey();
      enqueueEvents([
        {
          id: `daily-goal-${todayKey}-${Date.now()}`,
          dedupeKey: `daily-goal:${todayKey}`,
          type: 'daily-goal',
          dateKey: todayKey,
          title: "Today's Study Plan Complete",
          completedCount: nextGoals.length,
          totalCount: nextGoals.length,
          xpEarned: computeTodayEarnedXp(nextProgress, todayKey),
          message:
            'Every single goal on today’s study plan is checked off. Keep this discipline shining all the way to your SSC boards!',
        },
      ]);
    }
  };

  const addDailyGoal = (title: string) => {
    setSscProgress((prev) => ({
      ...prev,
      dailyGoals: [
        { id: `dg-${Date.now()}`, title, done: false },
        ...prev.dailyGoals,
      ],
    }));
  };

  const deleteDailyGoal = (goalId: string) => {
    setSscProgress((prev) => ({
      ...prev,
      dailyGoals: prev.dailyGoals.filter((g) => g.id !== goalId),
    }));
  };

  const addUpcomingExam = (exam: { title: string; subjectName: string; date: string }) => {
    setSscProgress((prev) => ({
      ...prev,
      upcomingExams: [...prev.upcomingExams, { id: `ex-${Date.now()}`, ...exam }].sort(
        (a, b) => (a.date < b.date ? -1 : 1)
      ),
    }));
  };

  const deleteUpcomingExam = (examId: string) => {
    setSscProgress((prev) => ({
      ...prev,
      upcomingExams: prev.upcomingExams.filter((e) => e.id !== examId),
    }));
  };

  const handleWatchTutorial = (tutorialId: string) => {
    setActiveTutorialId(tutorialId);
    setSscProgress((prev) => ({
      ...prev,
      recentVideoIds: [
        tutorialId,
        ...prev.recentVideoIds.filter((id) => id !== tutorialId),
      ].slice(0, 8),
    }));
    navigateTab('tutorials');
  };

  const toggleVideoComplete = (tutorialId: string) => {
    setSscProgress((prev) => {
      const exists = prev.completedVideoIds.includes(tutorialId);
      return {
        ...prev,
        completedVideoIds: exists
          ? prev.completedVideoIds.filter((id) => id !== tutorialId)
          : [...prev.completedVideoIds, tutorialId],
      };
    });
  };

  const toggleVideoFavorite = (tutorialId: string) => {
    setSscProgress((prev) => {
      const exists = prev.favoriteVideoIds.includes(tutorialId);
      return {
        ...prev,
        favoriteVideoIds: exists
          ? prev.favoriteVideoIds.filter((id) => id !== tutorialId)
          : [...prev.favoriteVideoIds, tutorialId],
      };
    });
  };

  const openTutorWithContext = (
    subjectName: string,
    topic: string,
    prefillPrompt?: string
  ) => {
    setTutorContext({
      subject: subjectName,
      chapter: topic,
      prefillPrompt: prefillPrompt || `Explain "${topic}" from ${subjectName} clearly for SSC Class 10.`,
      nonce: Date.now(),
    });
  };

  const resolvedStudentStats: StudentStatsSummary = useMemo(
    () => computeLocalStudentStats(sessions, sscProgress, platformContent),
    [sessions, sscProgress, platformContent]
  );

  const liveStudentStats = useMemo(
    () => ({
      studyTimeHours: resolvedStudentStats.studyHours,
      totalStudyMinutes:
        resolvedStudentStats.totalStudyMinutes ??
        sessions.reduce((sum, s) => sum + s.minutes, 0),
      totalScore: resolvedStudentStats.totalScore,
      totalPossibleScore: resolvedStudentStats.totalPossibleScore ?? 0,
      completedChapters: resolvedStudentStats.completedChapters,
      totalChapters:
        resolvedStudentStats.totalChapters ??
        platformContent.subjects.reduce((sum, subj) => sum + subj.chapters.length, 0),
      learningProgressPct: resolvedStudentStats.learningProgressPct,
      quizzesCompleted: resolvedStudentStats.quizzesCompleted,
      examsAttempted: resolvedStudentStats.examsAttempted,
      averageMarksPct: resolvedStudentStats.averageMarksPct,
      totalQuestionsAnswered: resolvedStudentStats.totalQuestionsAnswered,
      totalCorrectAnswers: resolvedStudentStats.totalCorrectAnswers,
      totalIncorrectAnswers: resolvedStudentStats.totalIncorrectAnswers,
      totalXp: resolvedStudentStats.totalXp,
      levelNumber: resolvedStudentStats.level.level,
      levelName: resolvedStudentStats.level.name,
      levelProgressPct: resolvedStudentStats.level.progressPct,
      achievementsUnlocked: resolvedStudentStats.achievements,
      totalAchievementsAvailable:
        resolvedStudentStats.totalAchievementsAvailable ??
        (platformContent.achievementDefinitions || DEFAULT_ACHIEVEMENT_DEFINITIONS).filter(
          (d) => d.enabled
        ).length,
    }),
    [resolvedStudentStats, sessions, platformContent.subjects, platformContent.achievementDefinitions]
  );

  const sscPct = resolvedStudentStats.learningProgressPct;

  useEffect(() => {
    const hasActivity =
      resolvedStudentStats.totalXp > 0 ||
      resolvedStudentStats.quizzesCompleted > 0 ||
      resolvedStudentStats.examsAttempted > 0;
    if (!hasActivity) return;
    const t = window.setTimeout(() => {
      void syncAnonymousLeaderboardScore(resolvedStudentStats, sscProgress).catch(() => {
        // Ignore transient offline sync issues
      });
    }, 500);
    return () => window.clearTimeout(t);
  }, [resolvedStudentStats, sscProgress]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#F3F6FC] text-slate-900 transition-colors duration-300 dark:bg-[#040816] dark:text-slate-100">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-xl focus:bg-[#1E3A8A] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>

        {/* Futuristic Animated Gradient Canvas (Dark Navy, Purple & Electric Blue) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(56,189,248,0.14),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(124,58,237,0.12),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(14,165,233,0.18),transparent_48%),radial-gradient(ellipse_at_top_right,rgba(109,40,217,0.22),transparent_52%),radial-gradient(ellipse_at_bottom_center,rgba(30,58,138,0.24),transparent_60%)]" />
          <div className="absolute -top-36 -left-24 h-[440px] w-[440px] rounded-full bg-sky-400/18 blur-[110px] animate-aurora-drift dark:bg-sky-500/16" />
          <div className="absolute top-1/4 -right-32 h-[480px] w-[480px] rounded-full bg-violet-400/16 blur-[120px] animate-float-gentle dark:bg-purple-600/18" />
          <div className="absolute -bottom-36 left-1/3 h-[420px] w-[420px] rounded-full bg-blue-400/14 blur-[110px] animate-float-gentle-alt dark:bg-blue-700/18" />
          <div className="absolute inset-0 hero-grid-pattern opacity-45 dark:opacity-55" />
        </div>

        {/* Glassmorphic Top Navigation Bar */}
        <header
          className={`sticky top-0 z-40 transition-all duration-300 ${
            scrolled
              ? 'border-b border-slate-200/80 bg-white/82 shadow-md shadow-slate-900/5 backdrop-blur-2xl dark:border-sky-400/15 dark:bg-[#050B1F]/84 dark:shadow-lg dark:shadow-black/45'
              : 'border-b border-slate-200/55 bg-white/68 backdrop-blur-xl dark:border-sky-400/10 dark:bg-[#050B1F]/68'
          }`}
        >
          <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
            {/* Brand */}
            <button
              type="button"
              onClick={() => navigateTab('dashboard')}
              className="group flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl text-left whitespace-nowrap"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E3A8A] via-[#6D28D9] to-[#0EA5E9] text-white shadow-md shadow-sky-500/25 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6"
                aria-hidden="true"
              >
                <BookOpen className="h-4.5 w-4.5" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                StudySprint
              </span>
            </button>

            {/* Desktop Tab Nav */}
            <nav
              aria-label="Primary navigation"
              className="hidden xl:flex items-center gap-0.5 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 backdrop-blur-md dark:border-sky-400/15 dark:bg-[#0A132F]/75"
            >
              {NAV_TABS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTab(item.id)}
                    className={`relative inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-xl px-2 py-1.5 text-xs font-semibold transition-colors 2xl:gap-1.5 2xl:px-2.5 ${
                      active
                        ? 'text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-sky-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ss-top-nav-pill"
                        transition={{ duration: 0.24, ease: EASE_PREMIUM }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#1E3A8A] via-[#6D28D9] to-[#0EA5E9] shadow-sm shadow-sky-500/30"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {item.compactLabel ? (
                      <>
                        <span className="relative z-10 2xl:hidden">{item.compactLabel}</span>
                        <span className="relative z-10 hidden 2xl:inline">{item.label}</span>
                      </>
                    ) : (
                      <span className="relative z-10">{item.label}</span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div data-tour="theme-settings" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => startFullTour(0)}
                className="hidden md:inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-indigo-200/90 bg-indigo-50/80 px-2.5 text-xs font-semibold text-[#1E3A8A] backdrop-blur-md transition-all hover:border-sky-400 hover:bg-sky-50 2xl:px-3 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-sky-200 dark:hover:border-sky-400/60"
              >
                <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="2xl:hidden">Tour</span>
                <span className="hidden 2xl:inline">How to Use This Website</span>
              </button>

              <button
                type="button"
                onClick={handleToggleSound}
                aria-label={soundEnabled ? 'Mute celebration sound effects' : 'Enable celebration sound effects'}
                title={soundEnabled ? 'Sound Effects: ON' : 'Sound Effects: OFF'}
                className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border backdrop-blur-md transition-colors ${
                  soundEnabled
                    ? 'border-amber-300/80 bg-amber-50/80 text-amber-700 hover:border-amber-400 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:border-amber-300/70'
                    : 'border-slate-200/90 bg-white/80 text-slate-500 hover:border-sky-400 dark:border-sky-400/20 dark:bg-[#0B1432]/80 dark:text-slate-400 dark:hover:border-sky-400/60'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200/90 bg-white/80 text-slate-700 backdrop-blur-md transition-colors hover:border-sky-400 hover:bg-sky-50 dark:border-sky-400/20 dark:bg-[#0B1432]/80 dark:text-slate-200 dark:hover:border-sky-400/60"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-sky-300" />
                ) : (
                  <Moon className="h-4 w-4 text-indigo-700" />
                )}
              </button>

              <button
                type="button"
                onClick={() => navigateTab('admin')}
                className={`hidden sm:inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border px-3 text-xs font-semibold backdrop-blur-md transition-colors ${
                  activeTab === 'admin'
                    ? 'border-[#6D28D9] bg-[#6D28D9] text-white shadow-sm shadow-violet-500/30'
                    : 'border-slate-200/90 bg-white/80 text-slate-700 hover:border-sky-400 hover:text-[#1E3A8A] dark:border-sky-400/20 dark:bg-[#0B1432]/80 dark:text-slate-200 dark:hover:border-sky-400/60 dark:hover:text-sky-200'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Admin</span>
              </button>

              <button
                type="button"
                onClick={scrollToLogSession}
                className="hidden sm:inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3.5 text-xs font-semibold text-white electric-cta"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Log Session</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((o) => !o)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200/90 bg-white/85 text-slate-700 xl:hidden dark:border-sky-400/20 dark:bg-[#0B1432]/85 dark:text-slate-200"
              >
                {mobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Glass Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: EASE_PREMIUM }}
                className="overflow-hidden border-t border-slate-200/80 bg-white/94 backdrop-blur-xl xl:hidden dark:border-sky-400/15 dark:bg-[#060D24]/95"
              >
                <div className="grid grid-cols-2 gap-2 px-4 py-3.5 sm:grid-cols-3">
                  {NAV_TABS.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateTab(item.id)}
                        className={`flex h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-gradient-to-r from-[#1E3A8A] via-[#6D28D9] to-[#0EA5E9] text-white shadow-sm'
                            : 'border border-slate-200/70 bg-slate-50/80 text-slate-700 hover:border-sky-300 dark:border-sky-400/15 dark:bg-[#0B1432]/80 dark:text-slate-200'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      startFullTour(0);
                    }}
                    className="col-span-2 flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 text-xs font-semibold text-[#1E3A8A] sm:col-span-1 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-sky-200"
                  >
                    <GraduationCap className="h-4 w-4 shrink-0" />
                    <span className="truncate">How to Use This Website</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTab('admin')}
                    className={`flex h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-semibold transition-colors ${
                      activeTab === 'admin'
                        ? 'bg-[#6D28D9] text-white'
                        : 'border border-slate-200/70 bg-slate-50/80 text-slate-700 hover:border-sky-300 dark:border-sky-400/15 dark:bg-[#0B1432]/80 dark:text-slate-200'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>Admin</span>
                  </button>
                  <button
                    type="button"
                    onClick={scrollToLogSession}
                    className="flex h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-semibold text-white electric-cta"
                  >
                    <Plus className="h-4 w-4 shrink-0" />
                    <span>Log Session</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Main Workspace */}
        <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="tab-dashboard"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
                className="space-y-8"
              >
                {/* Futuristic Glassmorphism Hero Banner */}
                <section
                  aria-label="StudySprint overview"
                  data-tour="hero-overview"
                  className="glass-surface relative overflow-hidden rounded-3xl p-6 sm:p-9"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/70 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-12 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl animate-float-gentle dark:bg-sky-500/22"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-28 left-12 h-72 w-72 rounded-full bg-purple-400/20 blur-3xl animate-float-gentle-alt dark:bg-violet-600/24"
                  />

                  <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
                    <div className="max-w-2xl space-y-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0284C7] dark:text-sky-300">
                        <Sparkles className="h-3.5 w-3.5 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
                        <span>Maharashtra SSC Class 10</span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="text-slate-600 dark:text-slate-300">AI-Powered EdTech & Study Planner</span>
                      </div>

                      <h1
                        className="text-3xl font-extrabold tracking-tight leading-[1.08] text-slate-900 sm:text-4xl lg:text-[2.85rem] dark:text-white"
                        style={{ textWrap: 'balance' }}
                      >
                        Turn Daily Study Into{' '}
                        <span className="bg-gradient-to-r from-[#1E3A8A] via-[#7C3AED] to-[#0EA5E9] bg-clip-text text-transparent dark:from-sky-300 dark:via-violet-300 dark:to-blue-400">
                          SSC Board Mastery.
                        </span>
                      </h1>

                      <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300/95">
                        Log daily sessions, track your 7-day target, explore all 9 Balbharati Class 10 subjects, solve timed mock exams, and ask the SSC AI Tutor anytime.
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={scrollToLogSession}
                          className="group inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-white electric-cta"
                        >
                          <span>Log Study Session</span>
                          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateTab('subjects')}
                          className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-slate-300/90 bg-white/80 px-5 text-sm font-semibold text-slate-800 backdrop-blur-md transition-all hover:border-sky-400 hover:bg-sky-50/70 btn-premium dark:border-sky-400/25 dark:bg-[#070E26]/75 dark:text-slate-100 dark:hover:border-sky-400/60 dark:hover:bg-[#0D1A3D]"
                        >
                          <span>Browse 9 SSC Subjects</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => startFullTour(0)}
                          className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-indigo-200/90 bg-indigo-50/85 px-4 text-sm font-semibold text-[#1E3A8A] backdrop-blur-md transition-all hover:border-sky-400 hover:bg-sky-50 btn-premium dark:border-violet-400/35 dark:bg-violet-500/18 dark:text-sky-200 dark:hover:border-sky-400/60"
                        >
                          <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>How to Use This Website</span>
                        </button>
                        {pausedTourStep > 0 && (
                          <button
                            type="button"
                            onClick={() => startFullTour(pausedTourStep)}
                            className="inline-flex h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-300/80 bg-sky-50/90 px-4 text-xs font-bold text-[#0369A1] transition-all hover:bg-sky-100 dark:border-sky-400/35 dark:bg-sky-500/15 dark:text-sky-300"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            <span>
                              Continue Tour ({pausedTourStep + 1}/{FULL_WEBSITE_TOUR_STEPS.length})
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Glassmorphic Hero Metrics */}
                    {(() => {
                      const hero7dHours = demoDataEnabled
                        ? Number(SAMPLE_GAMIFICATION_DATA.activityStats.weeklyStudiedHours.toFixed(1))
                        : metrics.last7DaysHours;
                      const heroGoalPct = demoDataEnabled
                        ? Math.min(
                            100,
                            Math.round(
                              (SAMPLE_GAMIFICATION_DATA.activityStats.weeklyStudiedHours /
                                SAMPLE_GAMIFICATION_DATA.activityStats.weeklyGoalHours) *
                                100
                            )
                          )
                        : Math.round(metrics.goalProgressPct);
                      const heroSscPct = demoDataEnabled
                        ? SAMPLE_GAMIFICATION_DATA.activityStats.learningProgressPct
                        : sscPct;

                      return (
                        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:w-auto lg:min-w-[330px]">
                          <div className="glass-card rounded-2xl p-3.5">
                            <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              <span>7d Hours</span>
                              {demoDataEnabled && (
                                <span className="rounded bg-amber-100/90 px-1 py-0.5 font-mono text-[8px] font-bold tracking-wide text-amber-800 uppercase dark:bg-amber-950/60 dark:text-amber-300">
                                  SAMPLE
                                </span>
                              )}
                            </div>
                            <div className="mt-1 font-mono text-xl font-bold text-[#1E3A8A] tabular-nums sm:text-2xl dark:text-sky-300">
                              <AnimatedCounter
                                value={hero7dHours}
                                decimals={Number.isInteger(hero7dHours) ? 0 : 1}
                              />
                              <span className="ml-0.5 text-xs font-medium text-slate-400">h</span>
                            </div>
                          </div>
                          <div className="glass-card rounded-2xl p-3.5">
                            <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              <span>Weekly Goal</span>
                              {demoDataEnabled && (
                                <span className="rounded bg-amber-100/90 px-1 py-0.5 font-mono text-[8px] font-bold tracking-wide text-amber-800 uppercase dark:bg-amber-950/60 dark:text-amber-300">
                                  SAMPLE
                                </span>
                              )}
                            </div>
                            <div className="mt-1 font-mono text-xl font-bold text-[#6D28D9] tabular-nums sm:text-2xl dark:text-violet-300">
                              <AnimatedCounter value={heroGoalPct} />
                              <span className="text-xs font-medium text-slate-400">%</span>
                            </div>
                          </div>
                          <div className="glass-card rounded-2xl p-3.5">
                            <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              <span>SSC Covered</span>
                              {demoDataEnabled && (
                                <span className="rounded bg-amber-100/90 px-1 py-0.5 font-mono text-[8px] font-bold tracking-wide text-amber-800 uppercase dark:bg-amber-950/60 dark:text-amber-300">
                                  SAMPLE
                                </span>
                              )}
                            </div>
                            <div className="mt-1 font-mono text-xl font-bold text-emerald-600 tabular-nums sm:text-2xl dark:text-emerald-400">
                              <AnimatedCounter value={heroSscPct} />
                              <span className="text-xs font-medium text-slate-400">%</span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                  <span className="sr-only">
                    {formatHours(
                      demoDataEnabled
                        ? SAMPLE_GAMIFICATION_DATA.activityStats.weeklyStudiedHours
                        : metrics.last7DaysHours
                    )}{' '}
                    hours studied
                  </span>
                </section>

                {/* Daily SSC Overview (Today's Study Plan, Goals, Upcoming Exams, Recent Tutorials) */}
                <ScrollReveal>
                  <SscDailyOverview
                    subjects={platformContent.subjects}
                    tutorials={platformContent.tutorials}
                    dailyUpdates={platformContent.dailyUpdates}
                    progress={sscProgress}
                    demoDataEnabled={demoDataEnabled}
                    onToggleGoal={toggleDailyGoal}
                    onAddGoal={addDailyGoal}
                    onDeleteGoal={deleteDailyGoal}
                    onAddExam={addUpcomingExam}
                    onDeleteExam={deleteUpcomingExam}
                    onNavigateTab={(tab) => navigateTab(tab)}
                    onOpenTutorial={handleWatchTutorial}
                  />
                </ScrollReveal>

                {/* Smart Study Planner Core Dashboard (F5, F6) */}
                <div id="dashboard" className="scroll-mt-20">
                  <ScrollReveal delay={0.04}>
                    <DashboardSection
                      sessions={sessions}
                      metrics={metrics}
                      alerts={alerts}
                      liveStats={liveStudentStats}
                      serverStats={resolvedStudentStats}
                      theme={theme}
                      demoDataEnabled={demoDataEnabled}
                      onOpenChallenges={() => navigateTab('challenges')}
                      onOpenAnalytics={() => navigateTab('analytics')}
                      onOpenSubjects={() => navigateTab('subjects')}
                      onOpenTests={() => navigateTab('test')}
                      onUpdateGoal={handleUpdateGoal}
                      onStartFullTour={startFullTour}
                      onStartMiniTour={() => startMiniTour('progress')}
                      pausedTourStep={pausedTourStep}
                    />
                  </ScrollReveal>
                </div>

                {/* Add / Edit Study Session Form (F1, F3) */}
                <div className="scroll-mt-20">
                  <ScrollReveal delay={0.05}>
                    <StudyForm
                      editingSession={editingSession}
                      knownSubjects={knownSubjects}
                      onSave={handleSaveSession}
                      onCancelEdit={() => setEditingSession(null)}
                    />
                  </ScrollReveal>
                </div>

                {/* Saved History (F2, F3, F4) */}
                <div id="history" className="scroll-mt-20">
                  <ScrollReveal delay={0.06}>
                    <HistorySection
                      sessions={sessions}
                      editingId={editingSession?.id ?? null}
                      demoDataEnabled={demoDataEnabled}
                      onEdit={handleEditSession}
                      onDelete={handleDeleteSession}
                    />
                  </ScrollReveal>
                </div>
              </motion.div>
            )}

            {activeTab === 'subjects' && (
              <motion.div
                key="tab-subjects"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
              >
                <SubjectsSection
                  subjects={platformContent.subjects}
                  completedChapterIds={sscProgress.completedChapterIds}
                  demoDataEnabled={demoDataEnabled}
                  onToggleChapterComplete={toggleChapterComplete}
                  onAskTutor={(subjName, chapTitle) =>
                    openTutorWithContext(subjName, chapTitle)
                  }
                  onOpenPapersForSubject={(subjId) => {
                    setPapersSubjectFilter(subjId);
                    navigateTab('papers');
                  }}
                  onStartMiniTour={() => startMiniTour('subjects')}
                />
              </motion.div>
            )}

            {activeTab === 'papers' && (
              <motion.div
                key="tab-papers"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
              >
                <SamplePapersSection
                  subjects={platformContent.subjects}
                  samplePapers={platformContent.samplePapers}
                  questions={platformContent.questions}
                  initialSubjectFilter={papersSubjectFilter}
                  demoDataEnabled={demoDataEnabled}
                  onContentUpdated={setPlatformContent}
                  onStartMiniTour={() => startMiniTour('papers')}
                  onStartMockTest={(subjectId, questionIds, title, durationMin) => {
                    setTestLaunchConfig({
                      subjectId,
                      questionIds,
                      title: title || 'SSC Mock Exam',
                      durationMinutes: durationMin || 20,
                      nonce: Date.now(),
                    });
                    navigateTab('test');
                  }}
                  onAskTutor={(subjName, topic) =>
                    openTutorWithContext(subjName, topic, `Solve and explain step-by-step: ${topic}`)
                  }
                />
              </motion.div>
            )}

            {activeTab === 'tutorials' && (
              <motion.div
                key="tab-tutorials"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
              >
                <TutorialsSection
                  subjects={platformContent.subjects}
                  tutorials={platformContent.tutorials}
                  completedVideoIds={sscProgress.completedVideoIds}
                  recentVideoIds={sscProgress.recentVideoIds}
                  favoriteVideoIds={sscProgress.favoriteVideoIds}
                  activeTutorialId={activeTutorialId}
                  demoDataEnabled={demoDataEnabled}
                  onWatchTutorial={handleWatchTutorial}
                  onToggleComplete={toggleVideoComplete}
                  onToggleFavorite={toggleVideoFavorite}
                  onContentUpdated={setPlatformContent}
                  onStartMiniTour={() => startMiniTour('tutorials')}
                />
              </motion.div>
            )}

            {activeTab === 'test' && (
              <motion.div
                key="tab-test"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
              >
                <PracticeTestSection
                  subjects={platformContent.subjects}
                  questions={platformContent.questions}
                  launchConfig={testLaunchConfig}
                  recentAttempts={sscProgress.testAttempts}
                  demoDataEnabled={demoDataEnabled}
                  onStartMiniTour={() => startMiniTour('test')}
                  onCompletePracticeTest={handleCompletePracticeTest}
                  onRecordAttempt={(attempt) => {
                    setSscProgress((prev) => ({
                      ...prev,
                      testAttempts: [
                        {
                          id: `att-${Date.now()}`,
                          completedAt: Date.now(),
                          ...attempt,
                        },
                        ...prev.testAttempts,
                      ].slice(0, 12),
                    }));
                  }}
                />
              </motion.div>
            )}

            {activeTab === 'challenges' && (
              <motion.div
                key="tab-challenges"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
              >
                <ChallengesArenaSection
                  subjects={platformContent.subjects}
                  content={platformContent}
                  sscProgress={sscProgress}
                  demoDataEnabled={demoDataEnabled}
                  onGamificationUpdated={handleGamificationUpdated}
                />
              </motion.div>
            )}

            {activeTab === 'analytics' && (
              <motion.div
                key="tab-analytics"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
              >
                <AnalyticsLeaderboardSection
                  subjects={platformContent.subjects}
                  content={platformContent}
                  studentStats={resolvedStudentStats}
                  sscProgress={sscProgress}
                  theme={theme}
                  demoDataEnabled={demoDataEnabled}
                  onGamificationUpdated={handleGamificationUpdated}
                  onNavigateChallenges={() => navigateTab('challenges')}
                />
              </motion.div>
            )}

            {activeTab === 'achievements' && (
              <motion.div
                key="tab-achievements"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
              >
                <AchievementGallerySection
                  achievementDefinitions={platformContent.achievementDefinitions}
                  sscProgress={sscProgress}
                  studentStats={resolvedStudentStats}
                  soundEnabled={soundEnabled}
                  onToggleSound={handleToggleSound}
                  onReplayAchievement={handleReplayAchievement}
                  onNavigateChallenges={() => navigateTab('challenges')}
                  onNavigateSubjects={() => navigateTab('subjects')}
                />
              </motion.div>
            )}

            {activeTab === 'updates' && (
              <motion.div
                key="tab-updates"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
              >
                <DailyUpdatesSection
                  dailyUpdates={platformContent.dailyUpdates}
                  announcements={platformContent.announcements}
                  savedQuizAnswers={sscProgress.dailyQuizAnswers || {}}
                  demoDataEnabled={demoDataEnabled}
                  onSelectQuizAnswer={(quizId, optionIndex) => {
                    setSscProgress((prev) => ({
                      ...prev,
                      dailyQuizAnswers: {
                        ...(prev.dailyQuizAnswers || {}),
                        [quizId]: optionIndex,
                      },
                    }));
                  }}
                  onResetQuizAnswers={() => {
                    setSscProgress((prev) => ({
                      ...prev,
                      dailyQuizAnswers: {},
                    }));
                  }}
                />
              </motion.div>
            )}

            {activeTab === 'help' && (
              <motion.div
                key="tab-help"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
              >
                <HelpTutorialsSection
                  progress={tutorialProgress}
                  demoDataEnabled={demoDataEnabled}
                  onStartFullTour={startFullTour}
                  onStartMiniTour={startMiniTour}
                  onNavigateTab={navigateTab}
                  onResetProgress={() => setTutorialProgress(resetTutorialProgress())}
                />
              </motion.div>
            )}

            {activeTab === 'sample-details' && (
              <motion.div
                key="tab-sample-details"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {demoDataEnabled ? (
                    <motion.div
                      key="sample-details-visible"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: EASE_PREMIUM }}
                    >
                      <SampleDetailsSection
                        theme={theme}
                        onBackToDashboard={() => navigateTab('dashboard')}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="sample-details-hidden"
                      data-testid="demo-data-off-notice"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: EASE_PREMIUM }}
                      className="glass-surface flex flex-col items-center justify-center gap-2 rounded-3xl px-6 py-12 text-center"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-indigo-200/80 bg-indigo-50 text-[#1E3A8A] dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-300">
                        <EyeOff className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                        Demo Data Removed
                      </h2>
                      <p className="max-w-md text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                        All sample statistics, charts, subject progress, and quiz results have been cleared from view — your genuine student activity is untouched. Click <span className="font-semibold text-[#1E3A8A] dark:text-sky-300">Restore Demo Data</span> beside SSC AI Tutor or refresh the page to load demo data again.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {activeTab === 'admin' && (
              <motion.div
                key="tab-admin"
                variants={PAGE_TRANSITION_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: DUR_PAGE, ease: EASE_PREMIUM }}
              >
                <AdminDashboardSection
                  content={platformContent}
                  onContentUpdated={setPlatformContent}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Global Consistent Platform Footer */}
        <footer
          role="contentinfo"
          className="mt-auto border-t border-slate-200/75 bg-white/70 backdrop-blur-xl dark:border-sky-400/15 dark:bg-[#050B1F]/80"
        >
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
              <div className="space-y-3 md:col-span-5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E3A8A] via-[#6D28D9] to-[#0EA5E9] text-white shadow-md shadow-sky-500/20"
                    aria-hidden="true"
                  >
                    <BookOpen className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <div className="font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                      StudySprint
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-sky-300/80">
                      Maharashtra State Board Class 10 (SSC)
                    </div>
                  </div>
                </div>
                <p className="max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300/85">
                  An open-access study planner and Class 10 SSC revision platform with Balbharati subjects in English and Marathi, sample papers, video lessons, timed mock exams, and the SSC AI Tutor.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => startFullTour(0)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white electric-cta"
                  >
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Take a Tour</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTab('help')}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/80 px-3 text-xs font-semibold text-slate-700 hover:border-sky-400 dark:border-sky-400/20 dark:bg-[#0B1432]/80 dark:text-slate-200"
                  >
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>How to Use This Website</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 md:col-span-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Study Workspace
                </h3>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                  {NAV_TABS.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => navigateTab(item.id)}
                        className="cursor-pointer font-medium text-slate-600 transition-colors hover:text-[#1E3A8A] dark:text-slate-300 dark:hover:text-sky-300"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateTab('admin')}
                      className="cursor-pointer font-medium text-slate-600 transition-colors hover:text-[#1E3A8A] dark:text-slate-300 dark:hover:text-sky-300"
                    >
                      Admin Manager
                    </button>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5 md:col-span-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Official Maharashtra Board Links
                </h3>
                <ul className="space-y-1.5 text-xs">
                  {OFFICIAL_BOARD_PORTALS.map((portal) => (
                    <li key={portal.url}>
                      <a
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-[#0284C7] dark:text-slate-300 dark:hover:text-sky-300"
                      >
                        <span>{portal.name}</span>
                        <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-200/70 pt-5 text-[11px] text-slate-500 sm:flex-row sm:items-center dark:border-sky-400/10 dark:text-slate-400">
              <span>
                StudySprint · Built for Maharashtra SSC Class 10 Students · Zero login required.
              </span>
              <span>
                Study sessions, quiz scores & tour progress save locally in your browser.
              </span>
            </div>
          </div>
        </footer>

        {/* Newly Unlocked Badge Toast */}
        <AnimatePresence>
          {badgeToast && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed bottom-5 left-5 z-50 flex items-center gap-2.5 rounded-2xl border border-emerald-400/60 bg-slate-950/95 px-4 py-3 text-xs font-bold text-white shadow-xl backdrop-blur-md"
            >
              <Award className="h-4 w-4 text-emerald-400" />
              <span>{badgeToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Full-Screen Cinematic Celebration Queue Orchestrator */}
        <CelebrationStage
          activeEvent={celebrationQueue[0] ?? null}
          queueRemainingCount={Math.max(0, celebrationQueue.length - 1)}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onDismiss={handleDismissCelebration}
        />

        {/* Floating AI Study Assistant & Remove/Restore Demo Data Button accessible from every page */}
        <AiTutorWidget
          externalContext={tutorContext}
          forceOpenNonce={tutorForceOpenNonce}
          forceCloseNonce={tutorForceCloseNonce}
          onStartMiniTour={() => startMiniTour('tutor')}
          demoDataEnabled={demoDataEnabled}
          onToggleDemoData={() => setDemoDataEnabled((prev) => !prev)}
          sessions={sessions}
          metrics={metrics}
          alerts={alerts}
          studentStats={resolvedStudentStats}
        />
      </div>
    </MotionConfig>
  );
}
