import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Play,
  PlayCircle,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  AppTabId,
  COMING_SOON_FEATURES,
  getFullWebsiteTourSteps,
  getTutorialLibraryModules,
  MiniTourId,
  TutorialLibraryModule,
} from '../data/tutorialData';
import {
  computeTutorialCompletionPct,
  TutorialProgressState,
} from '../utils/tutorialStorage';
import { DemoStatsRibbon } from './DemoStatsRibbon';
import { AnimatedProgressBar, EASE_PREMIUM } from './MotionPrimitives';

interface HelpTutorialsSectionProps {
  progress: TutorialProgressState;
  demoDataEnabled?: boolean;
  onStartFullTour: (startIndex?: number) => void;
  onStartMiniTour: (tourId: MiniTourId) => void;
  onNavigateTab: (tab: AppTabId) => void;
  onResetProgress: () => void;
}

function getThemeIcon(theme: TutorialLibraryModule['animationTheme']) {
  switch (theme) {
    case 'dashboard':
      return LayoutDashboard;
    case 'subjects':
      return GraduationCap;
    case 'papers':
      return FileText;
    case 'videos':
      return PlayCircle;
    case 'ai':
      return Bot;
    case 'exam':
      return ClipboardCheck;
    case 'progress':
      return TrendingUp;
  }
}

/** Subtle animated preview bar representing step flow for each guide */
function AnimatedGuidePreview({
  theme,
}: {
  theme: TutorialLibraryModule['animationTheme'];
}) {
  const Icon = getThemeIcon(theme);
  return (
    <div className="relative flex h-24 items-center justify-between overflow-hidden rounded-2xl border border-slate-200/75 bg-gradient-to-br from-slate-50 via-sky-50/70 to-indigo-50/80 px-4 dark:border-sky-400/15 dark:from-[#060C20] dark:via-[#0B1638] dark:to-[#17123B]">
      <div className="flex items-center gap-3">
        <motion.span
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E3A8A] via-[#6D28D9] to-[#0EA5E9] text-white shadow-md shadow-sky-500/25"
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </motion.span>
        <div className="space-y-1.5">
          <div className="h-2 w-24 rounded-full bg-slate-300/80 dark:bg-sky-400/30" />
          <motion.div
            animate={{ width: ['45%', '85%', '45%'] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="h-1.5 rounded-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#38BDF8]"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#0284C7] dark:text-sky-300">
        <span>Interactive</span>
        <ArrowRight className="h-3 w-3" aria-hidden="true" />
      </div>
    </div>
  );
}

export function HelpTutorialsSection({
  progress,
  demoDataEnabled = true,
  onStartFullTour,
  onStartMiniTour,
  onNavigateTab,
  onResetProgress,
}: HelpTutorialsSectionProps) {
  const modules = getTutorialLibraryModules(demoDataEnabled);
  const tourSteps = getFullWebsiteTourSteps(demoDataEnabled);
  const totalModules = modules.length;
  const completedSet = new Set(progress.completedModuleIds);
  const completedCount = modules.filter((m) =>
    completedSet.has(m.id)
  ).length;
  const completionPct = computeTutorialCompletionPct(
    progress.completedModuleIds.filter((id) =>
      modules.some((m) => m.id === id)
    ),
    totalModules
  );

  const hasPausedFullTour =
    !progress.fullTourCompleted &&
    progress.lastFullTourStep > 0 &&
    progress.lastFullTourStep < tourSteps.length;

  return (
    <section aria-label="Help and Interactive Website Tutorials" className="space-y-6">
      {demoDataEnabled && (
        <DemoStatsRibbon pageLabel="Help & Tutorials — Unified Sample Progress" />
      )}
      {/* Hero & Completion Progress Header */}
      <div className="glass-surface rounded-3xl p-5 space-y-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#6D28D9] dark:text-sky-300">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>Help & Tutorials Library</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              How to Use StudySprint
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300/90">
              Follow interactive spotlight tours across every page. Learn how to browse the 9 SSC subjects, download notes & sample papers, watch lessons, solve online mock exams, and ask the SSC AI Tutor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasPausedFullTour && (
              <button
                type="button"
                onClick={() => onStartFullTour(progress.lastFullTourStep)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-white electric-cta"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>
                  Continue Tutorial (Step {progress.lastFullTourStep + 1}/
                  {tourSteps.length})
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onStartFullTour(0)}
              className={`inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-semibold ${
                hasPausedFullTour
                  ? 'border border-slate-200 bg-white/85 text-slate-800 hover:border-sky-400 dark:border-sky-400/25 dark:bg-[#0B1432]/85 dark:text-slate-100'
                  : 'text-white electric-cta'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {progress.fullTourCompleted
                  ? 'Take a Tour Again'
                  : 'Take a Tour (How to Use This Website)'}
              </span>
            </button>

            {(completedCount > 0 || progress.lastFullTourStep > 0) && (
              <button
                type="button"
                onClick={onResetProgress}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 hover:border-rose-300 hover:text-rose-600 dark:border-sky-400/20 dark:bg-[#050B1F]/80 dark:text-slate-300 dark:hover:border-rose-400/40 dark:hover:text-rose-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Progress</span>
              </button>
            )}
          </div>
        </div>

        {/* Tutorial Completion Bar */}
        <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-sky-400/15 dark:bg-[#050B1F]/75">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold tabular-nums">
            <span className="text-slate-700 dark:text-slate-200">
              Tutorial Completion ({completedCount} of {totalModules} guides finished)
            </span>
            <span className="font-mono text-sm font-bold text-[#1E3A8A] dark:text-sky-300">
              {completionPct}%
            </span>
          </div>
          <AnimatedProgressBar
            percentage={completionPct}
            completed={completionPct === 100}
            ariaLabel="Tutorial library completion percentage"
          />
        </div>
      </div>

      {/* Interactive Tutorial Library Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((mod) => {
          const isDone = completedSet.has(mod.id);
          return (
            <motion.div
              key={mod.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2, ease: EASE_PREMIUM }}
              className={`glass-card flex flex-col justify-between gap-4 rounded-2xl p-5 ${
                isDone ? 'border-emerald-400/40 dark:border-emerald-400/35' : ''
              }`}
            >
              <div className="space-y-3">
                <AnimatedGuidePreview theme={mod.animationTheme} />

                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                  <span className="text-[#0284C7] dark:text-sky-300">
                    {mod.durationLabel}
                  </span>
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Completed</span>
                    </span>
                  ) : (
                    <span className="text-slate-400">Interactive Guide</span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {mod.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300/85">
                    {mod.subtitle}
                  </p>
                </div>

                <ul className="space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {mod.stepsSummary.map((line, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-sky-400/15">
                <button
                  type="button"
                  onClick={() => {
                    if (mod.tourType === 'full') {
                      onStartFullTour(0);
                    } else if (mod.miniTourId) {
                      onStartMiniTour(mod.miniTourId);
                    }
                  }}
                  className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold text-white electric-cta"
                >
                  {isDone ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Replay Tutorial</span>
                    </>
                  ) : (
                    <>
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Start Walkthrough</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateTab(mod.targetTab)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border border-slate-200 bg-white/80 px-3 text-xs font-semibold text-slate-700 hover:border-sky-400 dark:border-sky-400/20 dark:bg-[#050B1F]/80 dark:text-slate-200"
                >
                  <span>Open</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Honest Transparency Section: Planned / Coming Soon Features */}
      <div className="glass-surface rounded-3xl p-5 space-y-4 sm:p-6">
        <div className="flex items-start gap-2.5">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Upcoming AI Suite (Coming Soon)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-300/80">
              Dedicated standalone AI tools scheduled in upcoming upgrades are marked honestly below along with what works right now.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {COMING_SOON_FEATURES.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4 space-y-1.5 dark:border-sky-400/15 dark:bg-[#050B1F]/75"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h4>
                <span className="font-mono text-[11px] font-bold text-amber-600 dark:text-amber-400">
                  {item.status}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300/85">
                {item.description}
              </p>
              <p className="flex items-start gap-1.5 pt-1 text-[11px] font-medium text-[#0284C7] dark:text-sky-300">
                <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.currentAlternative}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
