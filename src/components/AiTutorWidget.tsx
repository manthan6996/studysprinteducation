import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  Check,
  Clock,
  Copy,
  Flame,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { SAMPLE_GAMIFICATION_DATA, buildSampleStudySessions } from '../data/sampleGamificationData';
import type { StudentStatsSummary } from '../types/ssc';
import type { DashboardMetrics, SmartAlert, StudySession } from '../types/study';
import { daysAgoDateString, formatHours, getDashboardMetrics, getSmartAlerts } from '../utils/studyLogic';
import {
  buildWeeklyProgressAnswer,
  TUTOR_PRESET_QUESTIONS,
  type TutorLanguage,
  type TutorQuestionId,
} from '../utils/tutorProgressAnswers';
import { EASE_PREMIUM } from './MotionPrimitives';

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface TutorContextPayload {
  subject?: string;
  chapter?: string;
  prefillPrompt?: string;
  nonce: number;
}

interface AiTutorWidgetProps {
  externalContext: TutorContextPayload | null;
  forceOpenNonce?: number;
  forceCloseNonce?: number;
  onStartMiniTour?: () => void;
  demoDataEnabled: boolean;
  onToggleDemoData: () => void;
  sessions: StudySession[];
  metrics: DashboardMetrics;
  alerts: SmartAlert[];
  studentStats: StudentStatsSummary;
}

const TUTOR_LANG_KEY = 'studysprint_ai_tutor_lang_v1';

function loadTutorLanguage(): TutorLanguage {
  try {
    const val = localStorage.getItem(TUTOR_LANG_KEY);
    if (val === 'Marathi' || val === 'Hindi' || val === 'English') return val;
  } catch {
    // ignore
  }
  return 'English';
}

export function AiTutorWidget({
  externalContext,
  forceOpenNonce = 0,
  forceCloseNonce = 0,
  onStartMiniTour,
  demoDataEnabled,
  onToggleDemoData,
  sessions,
  metrics,
  alerts,
  studentStats,
}: AiTutorWidgetProps) {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<TutorLanguage>(() => loadTutorLanguage());
  const [subject, setSubject] = useState<string>('');
  const [chapter, setChapter] = useState<string>('');
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(TUTOR_LANG_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.driver-popover')) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!externalContext) return;
    setOpen(true);
    if (externalContext.subject) setSubject(externalContext.subject);
    if (externalContext.chapter) setChapter(externalContext.chapter);
  }, [externalContext]);

  useEffect(() => {
    if (forceOpenNonce > 0) setOpen(true);
  }, [forceOpenNonce]);

  useEffect(() => {
    if (forceCloseNonce > 0) setOpen(false);
  }, [forceCloseNonce]);

  useEffect(() => {
    if (open && messages.length > 0) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const effectiveSnapshot = useMemo(() => {
    if (!demoDataEnabled) {
      return {
        sessions,
        metrics,
        alerts,
        stats: studentStats,
      };
    }
    const sampleSessions = buildSampleStudySessions(daysAgoDateString);
    const sampleMetrics = getDashboardMetrics(
      sampleSessions,
      SAMPLE_GAMIFICATION_DATA.activityStats.weeklyGoalHours
    );
    const sampleAlerts = getSmartAlerts(
      sampleSessions,
      SAMPLE_GAMIFICATION_DATA.activityStats.weeklyGoalHours
    );
    const s = SAMPLE_GAMIFICATION_DATA.activityStats;
    const lvl = SAMPLE_GAMIFICATION_DATA.level;
    const demoStats: StudentStatsSummary = {
      studyHours: Number((s.totalStudyMinutes / 60).toFixed(2)),
      totalStudyMinutes: s.totalStudyMinutes,
      totalScore: s.totalScoreMarks,
      totalPossibleScore: s.totalPossibleMarks,
      completedChapters: s.completedChapters,
      totalChapters: s.totalChapters,
      learningProgressPct: s.learningProgressPct,
      quizzesCompleted: s.quizzesCompleted,
      examsAttempted: s.totalExamsAttempted,
      averageMarksPct: s.averageScorePct,
      achievements: s.achievementsUnlocked,
      totalAchievementsAvailable: s.totalAchievements,
      totalXp: lvl.totalXp,
      xpToday: lvl.xpToday,
      level: {
        level: lvl.currentLevel,
        name: lvl.currentLevelName,
        currentXp: lvl.totalXp,
        minXpForLevel: lvl.startingXp,
        nextLevelXp: null,
        progressPct: lvl.tierProgressPct,
      },
      streakDays: s.streakDays,
      totalQuestionsAnswered: s.answered,
      totalCorrectAnswers: s.correct,
      totalIncorrectAnswers: s.incorrect,
      accuracyPct: s.accuracyPct,
      bestQuizScorePct: s.bestScorePct,
    };
    return {
      sessions: sampleSessions,
      metrics: sampleMetrics,
      alerts: sampleAlerts,
      stats: demoStats,
    };
  }, [demoDataEnabled, sessions, metrics, alerts, studentStats]);

  const handleAskPreset = (questionId: TutorQuestionId) => {
    const preset = TUTOR_PRESET_QUESTIONS.find((q) => q.id === questionId);
    if (!preset) return;

    const now = Date.now();
    const userMsg: TutorMessage = {
      id: `u-${now}`,
      role: 'user',
      text: preset.labels[language],
      timestamp: now,
    };
    const answerText = buildWeeklyProgressAnswer(
      questionId,
      {
        sessions: effectiveSnapshot.sessions,
        metrics: effectiveSnapshot.metrics,
        alerts: effectiveSnapshot.alerts,
        stats: effectiveSnapshot.stats,
        subjectContext: subject || undefined,
        chapterContext: chapter || undefined,
      },
      language
    );
    const assistantMsg: TutorMessage = {
      id: `a-${now + 1}`,
      role: 'assistant',
      text: answerText,
      timestamp: now + 1,
    };

    setMessages((prev) => [...prev.slice(-18), userMsg, assistantMsg]);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const goalDisplay =
    effectiveSnapshot.metrics.weeklyGoalHours > 0
      ? `${Math.round(effectiveSnapshot.metrics.goalProgressPct)}%`
      : '—';

  return (
    <>
      {/* Floating Action Row: SSC AI Tutor + Remove/Restore Demo Data Button (Bottom-Right across every page) */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-nowrap items-center gap-2 sm:bottom-6 sm:right-6 sm:gap-2.5">
        <AnimatePresence>
          {!open && (
            <motion.div
              key="ai-tutor-action-row"
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={{ duration: 0.22, ease: EASE_PREMIUM }}
              className="flex flex-nowrap items-center gap-2 sm:gap-2.5"
            >
              <button
                type="button"
                data-tour="ai-tutor-fab"
                onClick={() => setOpen(true)}
                aria-label="Open SSC AI Tutor"
                className="group inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-xs font-bold text-white shadow-xl shadow-sky-950/35 electric-cta sm:h-13 sm:gap-2.5 sm:px-4.5 sm:text-sm"
              >
                <Bot className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
                <span>SSC AI Tutor</span>
              </button>

              <button
                type="button"
                onClick={onToggleDemoData}
                aria-pressed={!demoDataEnabled}
                aria-label={
                  demoDataEnabled
                    ? 'Remove Demo Data from all pages'
                    : 'Restore Demo Data across all pages'
                }
                data-testid="toggle-demo-data-button"
                className={`glass-surface btn-premium inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold shadow-xl sm:h-13 sm:gap-2.5 sm:px-4.5 sm:text-sm ${
                  demoDataEnabled
                    ? 'border-sky-400/70 text-[#1E3A8A] shadow-sky-900/20 hover:border-sky-400 hover:bg-sky-50/90 dark:border-sky-400/55 dark:text-sky-200 dark:shadow-sky-950/50 dark:hover:border-sky-300/80 dark:hover:bg-[#0E1E44]'
                    : 'border-slate-300/90 text-slate-600 shadow-slate-900/15 hover:border-sky-400/60 hover:text-[#1E3A8A] dark:border-slate-600/60 dark:text-slate-300 dark:shadow-slate-950/50 dark:hover:border-sky-400/50 dark:hover:text-sky-200'
                }`}
              >
                {demoDataEnabled ? (
                  <Trash2
                    className="h-4 w-4 shrink-0 text-[#0284C7] sm:h-5 sm:w-5 dark:text-sky-300"
                    aria-hidden="true"
                  />
                ) : (
                  <RotateCcw
                    className="h-4 w-4 shrink-0 text-slate-400 sm:h-5 sm:w-5 dark:text-slate-400"
                    aria-hidden="true"
                  />
                )}
                <span>{demoDataEnabled ? 'Remove Demo Data' : 'Restore Demo Data'}</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Predefined Weekly Progress Study AI Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            data-tour="ai-tutor-dialog"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.24, ease: EASE_PREMIUM }}
            role="dialog"
            aria-label="SSC AI Tutor Weekly Progress Guide"
            className="glass-surface fixed bottom-3 right-3 left-3 z-50 flex max-h-[84vh] flex-col overflow-hidden rounded-3xl shadow-2xl sm:left-auto sm:bottom-5 sm:right-5 sm:w-[430px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#1E3A8A] via-[#5B21B6] to-[#0284C7] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                  <Bot className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold leading-tight">SSC AI Tutor</h3>
                  <p className="text-[11px] text-sky-100">
                    Weekly Progress Guide · English · मराठी · हिंदी
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {onStartMiniTour && (
                  <button
                    type="button"
                    onClick={onStartMiniTour}
                    title="How does SSC AI Tutor work?"
                    aria-label="How does SSC AI Tutor work?"
                    className="cursor-pointer rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>
                )}
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    title="Clear answers"
                    aria-label="Clear answers"
                    className="cursor-pointer rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close SSC AI Tutor"
                  className="cursor-pointer rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Language + Active Context Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-3.5 py-2 dark:border-[#172544] dark:bg-[#050A17]">
              <div className="flex items-center gap-1">
                {(['English', 'Marathi', 'Hindi'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      language === lang
                        ? 'bg-[#1E3A8A] text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-[#132242]'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>

              {subject && (
                <button
                  type="button"
                  onClick={() => {
                    setSubject('');
                    setChapter('');
                  }}
                  title="Clear chapter focus"
                  className="inline-flex max-w-[170px] cursor-pointer items-center gap-1 truncate rounded-lg border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-semibold text-[#6D28D9] dark:border-violet-500/35 dark:bg-violet-950/40 dark:text-violet-300"
                >
                  <span className="truncate">{subject}</span>
                  <X className="h-3 w-3 shrink-0" />
                </button>
              )}
            </div>

            {/* Live Weekly Progress Mini Snapshot (Genuine Student Data) */}
            <div className="grid grid-cols-3 gap-2 border-b border-slate-100 bg-white/80 px-3.5 py-2.5 dark:border-[#172544] dark:bg-[#071026]/80">
              <div className="rounded-xl border border-slate-200/75 bg-slate-50/90 px-2.5 py-1.5 dark:border-[#1B2D55] dark:bg-[#050A17]">
                <div className="flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  <Clock className="h-3 w-3 text-[#0284C7]" aria-hidden="true" />
                  <span>7d Study</span>
                </div>
                <div className="font-mono text-xs font-extrabold text-[#1E3A8A] tabular-nums dark:text-sky-300">
                  {formatHours(effectiveSnapshot.metrics.last7DaysHours)}h
                </div>
              </div>
              <div className="rounded-xl border border-slate-200/75 bg-slate-50/90 px-2.5 py-1.5 dark:border-[#1B2D55] dark:bg-[#050A17]">
                <div className="flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  <Target className="h-3 w-3 text-[#6D28D9]" aria-hidden="true" />
                  <span>Goal</span>
                </div>
                <div className="font-mono text-xs font-extrabold text-[#6D28D9] tabular-nums dark:text-violet-300">
                  {goalDisplay}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200/75 bg-slate-50/90 px-2.5 py-1.5 dark:border-[#1B2D55] dark:bg-[#050A17]">
                <div className="flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  <Flame className="h-3 w-3 text-amber-500" aria-hidden="true" />
                  <span>Streak</span>
                </div>
                <div className="font-mono text-xs font-extrabold text-amber-600 tabular-nums dark:text-amber-300">
                  {effectiveSnapshot.stats.streakDays}d
                </div>
              </div>
            </div>

            {/* Answers Thread */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4 min-h-[180px]">
              {messages.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-[#172544] dark:bg-[#050A17] dark:text-slate-300">
                  <span className="inline-flex items-center gap-1 font-bold text-[#1E3A8A] dark:text-sky-300">
                    <Sparkles className="h-3.5 w-3.5" /> Tap any question below
                  </span>
                  <p className="mt-1">
                    Get instant answers calculated directly from your real weekly study sessions, weekly goal, weakest subject, quiz accuracy, XP, streak, and chapters completed.
                  </p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-r from-[#1E3A8A] to-[#4F46E5] text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-800 dark:border-[#172544] dark:bg-[#050A17] dark:text-slate-100'
                      }`}
                    >
                      {msg.text}
                    </div>
                    {msg.role === 'assistant' && (
                      <button
                        type="button"
                        onClick={() => void handleCopy(msg.id, msg.text)}
                        className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[10px] font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy answer</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                ))
              )}
              <div ref={listEndRef} />
            </div>

            {/* Predefined Weekly Progress Question Buttons (No custom chat input) */}
            <div className="border-t border-slate-100 bg-white p-3 dark:border-[#172544] dark:bg-[#0A1328]">
              <div className="mb-2 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {language === 'Marathi'
                  ? 'तुमच्या साप्ताहिक प्रगतीबद्दल प्रश्न निवडा'
                  : language === 'Hindi'
                    ? 'अपनी साप्ताहिक प्रगति के बारे में प्रश्न चुनें'
                    : 'Choose a weekly progress question'}
              </div>
              <div className="grid max-h-[190px] grid-cols-1 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-2">
                {TUTOR_PRESET_QUESTIONS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    data-testid={`tutor-preset-${q.id}`}
                    onClick={() => handleAskPreset(q.id)}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50/90 px-2.5 py-2 text-left text-[11px] font-semibold leading-snug text-slate-700 transition-colors hover:border-sky-400 hover:bg-sky-50/80 hover:text-[#1E3A8A] dark:border-[#1B2D55] dark:bg-[#050A17] dark:text-slate-200 dark:hover:border-sky-400/60 dark:hover:bg-[#0E1E44] dark:hover:text-sky-200"
                  >
                    {q.labels[language]}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
