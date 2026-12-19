import {
  Award,
  BookCheck,
  ClipboardCheck,
  Clock,
  Flame,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { SAMPLE_GAMIFICATION_DATA } from '../data/sampleGamificationData';

interface DemoStatsRibbonProps {
  pageLabel?: string;
}

/**
 * Consistent site-wide SAMPLE DATA summary banner rendered across all pages
 * whenever Demo Data is active, ensuring identical demo numbers everywhere.
 */
export function DemoStatsRibbon({ pageLabel }: DemoStatsRibbonProps) {
  const s = SAMPLE_GAMIFICATION_DATA.activityStats;
  const lvl = SAMPLE_GAMIFICATION_DATA.level;

  return (
    <div
      data-testid="sitewide-demo-stats-ribbon"
      className="glass-surface rounded-2xl border border-amber-300/70 bg-gradient-to-r from-amber-50/85 via-sky-50/65 to-indigo-50/75 px-4 py-3 dark:border-amber-400/30 dark:from-[#0C1530]/90 dark:via-[#0B183A]/85 dark:to-[#131438]/90"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-amber-300 bg-amber-100/90 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-amber-900 uppercase dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-200">
            SAMPLE DATA
          </span>
          {pageLabel && (
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {pageLabel}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-semibold tabular-nums">
          <span className="inline-flex items-center gap-1 rounded-lg border border-violet-200/90 bg-white/80 px-2 py-1 text-[#6D28D9] dark:border-violet-400/30 dark:bg-[#071026] dark:text-violet-300">
            <Zap className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>
              Level {lvl.currentLevel} — {lvl.currentLevelName} · {lvl.totalXp.toLocaleString('en-IN')} XP
            </span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-sky-200/90 bg-white/80 px-2 py-1 text-[#1E3A8A] dark:border-sky-400/30 dark:bg-[#071026] dark:text-sky-300">
            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{s.totalStudyTimeLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-indigo-200/90 bg-white/80 px-2 py-1 text-indigo-800 dark:border-indigo-400/30 dark:bg-[#071026] dark:text-indigo-200">
            <Target className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{s.quizzesCompleted} Quizzes</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-purple-200/90 bg-white/80 px-2 py-1 text-purple-800 dark:border-purple-400/30 dark:bg-[#071026] dark:text-purple-200">
            <ClipboardCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>
              {s.totalExamsAttempted} Exams · {s.overallScorePct}% ({s.totalScoreMarks.toLocaleString('en-IN')}/{s.totalPossibleMarks.toLocaleString('en-IN')})
            </span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200/90 bg-white/80 px-2 py-1 text-emerald-700 dark:border-emerald-400/30 dark:bg-[#071026] dark:text-emerald-300">
            <TrendingUp className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{s.accuracyPct}% Accuracy ({s.correct}/{s.answered})</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200/90 bg-white/80 px-2 py-1 text-emerald-800 dark:border-emerald-400/30 dark:bg-[#071026] dark:text-emerald-300">
            <BookCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{s.completedChapters}/{s.totalChapters} Chapters ({s.learningProgressPct}%)</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200/90 bg-white/80 px-2 py-1 text-amber-700 dark:border-amber-400/30 dark:bg-[#071026] dark:text-amber-300">
            <Flame className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{s.streakDays}d Streak</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200/90 bg-white/80 px-2 py-1 text-amber-700 dark:border-amber-400/30 dark:bg-[#071026] dark:text-amber-300">
            <Award className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{s.achievementsUnlocked}/{s.totalAchievements} Badges</span>
          </span>
        </div>
      </div>
    </div>
  );
}
