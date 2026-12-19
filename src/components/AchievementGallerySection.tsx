import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Flame,
  Lock,
  Play,
  Search,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ACHIEVEMENT_RARITIES } from '../data/sscChallengeData';
import type {
  AchievementDefinition,
  AchievementRarity,
  BadgeUnlockRecord,
  SscStudentProgress,
  StudentStatsSummary,
} from '../types/ssc';
import {
  computeAchievementProgressMap,
  getRarityTheme,
  mergeAchievementDefinitions,
  STREAK_MILESTONE_META,
  STREAK_MILESTONES,
} from '../utils/celebrationEngine';
import { AnimatedCounter, AnimatedProgressBar, EASE_PREMIUM } from './MotionPrimitives';
import { RarityEmblem3D } from './RarityEmblem3D';

interface AchievementGallerySectionProps {
  achievementDefinitions?: AchievementDefinition[];
  sscProgress: SscStudentProgress;
  studentStats: StudentStatsSummary;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onReplayAchievement: (badge: BadgeUnlockRecord, def: AchievementDefinition) => void;
  onNavigateChallenges: () => void;
  onNavigateSubjects: () => void;
}

type RarityFilter = 'ALL' | AchievementRarity;
type StatusFilter = 'ALL' | 'UNLOCKED' | 'LOCKED';

function formatUnlockDate(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Unlocked';
  }
}

export function AchievementGallerySection({
  achievementDefinitions,
  sscProgress,
  studentStats,
  soundEnabled,
  onToggleSound,
  onReplayAchievement,
  onNavigateChallenges,
  onNavigateSubjects,
}: AchievementGallerySectionProps) {
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const allDefs = useMemo(
    () => mergeAchievementDefinitions(achievementDefinitions).filter((d) => d.enabled),
    [achievementDefinitions]
  );

  const unlockedMap = useMemo(() => {
    const map = new Map<string, BadgeUnlockRecord>();
    for (const b of sscProgress.unlockedBadges || []) {
      map.set(b.id, b);
    }
    return map;
  }, [sscProgress.unlockedBadges]);

  const progressMap = useMemo(
    () => computeAchievementProgressMap(sscProgress, allDefs, studentStats.streakDays),
    [sscProgress, allDefs, studentStats.streakDays]
  );

  const totalUnlocked = useMemo(
    () => allDefs.filter((d) => unlockedMap.has(d.id)).length,
    [allDefs, unlockedMap]
  );

  const completionPct =
    allDefs.length > 0 ? Math.round((totalUnlocked / allDefs.length) * 100) : 0;

  const achievementXpEarned = useMemo(
    () =>
      allDefs.reduce(
        (sum, d) => sum + (unlockedMap.has(d.id) ? d.xpReward || 0 : 0),
        0
      ),
    [allDefs, unlockedMap]
  );

  const totalPossibleXp = useMemo(
    () => allDefs.reduce((sum, d) => sum + (d.xpReward || 0), 0),
    [allDefs]
  );

  const rarityCounts = useMemo(() => {
    const counts: Record<AchievementRarity, { unlocked: number; total: number }> = {
      COMMON: { unlocked: 0, total: 0 },
      RARE: { unlocked: 0, total: 0 },
      EPIC: { unlocked: 0, total: 0 },
      LEGENDARY: { unlocked: 0, total: 0 },
      MYTHIC: { unlocked: 0, total: 0 },
    };
    for (const d of allDefs) {
      const r: AchievementRarity = d.rarity || 'COMMON';
      counts[r].total += 1;
      if (unlockedMap.has(d.id)) counts[r].unlocked += 1;
    }
    return counts;
  }, [allDefs, unlockedMap]);

  const filteredDefs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDefs
      .filter((d) => {
        const isUnlocked = unlockedMap.has(d.id);
        const r: AchievementRarity = d.rarity || 'COMMON';
        if (rarityFilter !== 'ALL' && r !== rarityFilter) return false;
        if (statusFilter === 'UNLOCKED' && !isUnlocked) return false;
        if (statusFilter === 'LOCKED' && isUnlocked) return false;
        if (
          q &&
          !d.title.toLowerCase().includes(q) &&
          !d.description.toLowerCase().includes(q) &&
          !d.conditionLabel.toLowerCase().includes(q) &&
          !(d.category || '').toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aUnlocked = unlockedMap.has(a.id) ? 1 : 0;
        const bUnlocked = unlockedMap.has(b.id) ? 1 : 0;
        if (aUnlocked !== bUnlocked) return bUnlocked - aUnlocked;
        return getRarityTheme(b.rarity).tierRank - getRarityTheme(a.rarity).tierRank;
      });
  }, [allDefs, unlockedMap, rarityFilter, statusFilter, searchQuery]);

  const nextStreakMilestone = useMemo(
    () => STREAK_MILESTONES.find((m) => m > studentStats.streakDays) ?? null,
    [studentStats.streakDays]
  );

  return (
    <section
      aria-label="Achievement Gallery"
      className="space-y-6"
    >
      {/* Hero Summary Header */}
      <div className="glass-surface relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-12 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl dark:bg-amber-400/18"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-8 h-64 w-64 rounded-full bg-purple-400/15 blur-3xl dark:bg-violet-500/18"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Trophy Collection</span>
              </span>
              <span aria-hidden="true" className="hidden text-slate-400 sm:inline">·</span>
              <span className="text-slate-600 dark:text-slate-300">
                5 Rarity Tiers · Real Browser-Saved Progress
              </span>
            </div>

            <h1
              className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Achievement Gallery
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Every trophy is earned exclusively through real quizzes, chapters, daily goals, and study streaks. Each achievement grants its XP reward strictly once.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onNavigateChallenges}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-white electric-cta"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Earn Achievements</span>
              </button>
              <button
                type="button"
                onClick={onNavigateSubjects}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300/90 bg-white/85 px-4 text-xs font-semibold text-slate-800 hover:border-sky-400 dark:border-sky-400/25 dark:bg-[#070E26]/80 dark:text-slate-100"
              >
                <span>Complete SSC Chapters</span>
              </button>
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Mute celebration sound effects' : 'Enable celebration sound effects'}
                className={`inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-4 text-xs font-semibold transition-colors ${
                  soundEnabled
                    ? 'border-amber-300/90 bg-amber-50/90 text-amber-800 dark:border-amber-400/40 dark:bg-amber-500/15 dark:text-amber-300'
                    : 'border-slate-300/90 bg-white/80 text-slate-600 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-400'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{soundEnabled ? 'Sound Effects: On' : 'Sound Effects: Off'}</span>
              </button>
            </div>
          </div>

          {/* Right Summary Metrics */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[360px] tabular-nums">
            <div className="glass-card rounded-2xl p-3.5">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Unlocked</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                <AnimatedCounter value={totalUnlocked} />
                <span className="text-sm font-medium text-slate-400"> / {allDefs.length}</span>
              </div>
              <div className="mt-0.5 whitespace-nowrap text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <span className="sm:hidden">{completionPct}% done</span>
                <span className="hidden sm:inline">{completionPct}% complete</span>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-3.5">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Trophy XP</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-amber-600 dark:text-amber-300">
                <AnimatedCounter value={achievementXpEarned} />
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                of {totalPossibleXp.toLocaleString('en-IN')} XP
              </div>
            </div>

            <div className="glass-card rounded-2xl p-3.5">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Streak</div>
              <div className="mt-1 flex items-center gap-1 font-mono text-2xl font-extrabold text-orange-600 dark:text-orange-300">
                <Flame className="h-5 w-5 text-orange-500" aria-hidden="true" />
                <AnimatedCounter value={studentStats.streakDays} />
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {nextStreakMilestone ? `Next: ${nextStreakMilestone}d` : 'Max reached'}
              </div>
            </div>
          </div>
        </div>

        {/* Rarity Breakdown Strip */}
        <div className="relative z-10 mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {ACHIEVEMENT_RARITIES.map((rarity, idx) => {
            const rt = getRarityTheme(rarity);
            const c = rarityCounts[rarity];
            const pct = c.total > 0 ? Math.round((c.unlocked / c.total) * 100) : 0;
            return (
              <button
                key={rarity}
                type="button"
                onClick={() => setRarityFilter((prev) => (prev === rarity ? 'ALL' : rarity))}
                className={`cursor-pointer rounded-2xl border p-3 text-left transition-all tabular-nums ${
                  idx === ACHIEVEMENT_RARITIES.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  rarityFilter === rarity
                    ? `${rt.borderClass} bg-white/95 shadow-md ring-1 ring-current/25 dark:bg-[#0D1631]`
                    : 'border-slate-200/80 bg-white/65 hover:border-slate-300 dark:border-slate-800 dark:bg-[#081026]/70 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-bold ${rt.badgeTextClass}`}>{rt.label}</span>
                  <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {c.unlocked}/{c.total}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/85 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${rt.barGradientClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Streak Milestones Roadmap */}
      <div className="glass-surface rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Flame className="h-5 w-5 text-orange-500" aria-hidden="true" />
              <span>Streak Milestone Ladder</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Each flame milestone triggers its own progressively grander celebration once reached.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 tabular-nums dark:text-slate-300">
            Current active run: {studentStats.streakDays} {studentStats.streakDays === 1 ? 'day' : 'days'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {STREAK_MILESTONES.map((days) => {
            const meta = STREAK_MILESTONE_META[days];
            const rt = getRarityTheme(meta.rarity);
            const reached = studentStats.streakDays >= days;
            return (
              <div
                key={days}
                className={`relative overflow-hidden rounded-2xl border p-3.5 text-center transition-all tabular-nums ${
                  reached
                    ? `${rt.borderClass} bg-gradient-to-b ${rt.surfaceTintClass} shadow-md`
                    : 'border-slate-200/80 bg-slate-50/70 opacity-75 dark:border-slate-800 dark:bg-[#070E22]/60'
                }`}
              >
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/90 shadow-inner">
                  <Flame
                    className="h-5 w-5"
                    style={{
                      color: reached ? meta.flameColors[1] : '#64748B',
                      filter: reached ? `drop-shadow(0 0 8px ${meta.flameColors[1]})` : 'none',
                    }}
                    aria-hidden="true"
                  />
                </div>
                <div className="font-mono text-base font-extrabold text-slate-900 dark:text-white">
                  {days} Days
                </div>
                <div className="mt-0.5 truncate text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {meta.title}
                </div>
                <div className={`mt-1 text-[11px] font-medium ${reached ? rt.badgeTextClass : 'text-slate-400'}`}>
                  {reached ? 'Achieved' : `${rt.label}`}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {/* Status segmented control */}
          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/85 p-1 dark:border-slate-800 dark:bg-[#081128]/85">
            {([
              { id: 'ALL', label: `All (${allDefs.length})` },
              { id: 'UNLOCKED', label: `Unlocked (${totalUnlocked})` },
              { id: 'LOCKED', label: `Locked (${allDefs.length - totalUnlocked})` },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === tab.id
                    ? 'bg-[#1E3A8A] text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {rarityFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => setRarityFilter('ALL')}
              className="cursor-pointer whitespace-nowrap rounded-lg border border-slate-300/80 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Clear {getRarityTheme(rarityFilter).label}
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search achievements..."
            aria-label="Search achievements"
            className="h-10 w-full rounded-xl border border-slate-200/90 bg-white/90 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-400 focus:outline-none dark:border-slate-700 dark:bg-[#081128] dark:text-white"
          />
        </div>
      </div>

      {/* Achievement Cards Grid */}
      {filteredDefs.length === 0 ? (
        <div className="glass-surface rounded-3xl px-6 py-12 text-center">
          <Trophy className="mx-auto mb-2.5 h-8 w-8 text-slate-400" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No matching achievements
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search query or switching rarity and status filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDefs.map((def, idx) => {
            const rarity: AchievementRarity = def.rarity || 'COMMON';
            const rt = getRarityTheme(rarity);
            const unlockRecord = unlockedMap.get(def.id);
            const isUnlocked = Boolean(unlockRecord);
            const prog = progressMap[def.id] || {
              current: 0,
              target: def.targetValue,
              pct: 0,
              label: def.conditionLabel,
            };

            return (
              <motion.article
                key={def.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.28), ease: EASE_PREMIUM }}
                className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border p-5 transition-all duration-300 ${
                  isUnlocked
                    ? `${rt.borderClass} bg-gradient-to-br ${rt.surfaceTintClass} shadow-md hover:-translate-y-1 hover:shadow-xl`
                    : 'border-slate-200/80 bg-white/65 opacity-90 hover:opacity-100 dark:border-slate-800/90 dark:bg-[#070E21]/75'
                }`}
              >
                {/* Top specular glow line for unlocked cards */}
                {isUnlocked && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${rt.frameGradient} ${
                      rarity === 'MYTHIC' ? 'animate-celeb-rainbow' : ''
                    }`}
                  />
                )}

                <div>
                  <div className="flex items-start gap-4">
                    <RarityEmblem3D
                      achievementId={def.id}
                      rarity={rarity}
                      locked={!isUnlocked}
                      size="md"
                    />

                    <div className="min-w-0 flex-1 space-y-1">
                      {/* Clean unboxed typographic metadata (no pill sandwich) */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        <span className={isUnlocked ? rt.badgeTextClass : 'text-slate-500 dark:text-slate-400'}>
                          {rt.label}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {def.category || 'Milestone'}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="font-mono text-amber-600 tabular-nums dark:text-amber-300">
                          +{def.xpReward || 0} XP
                        </span>
                      </div>

                      <h3 className={`text-base font-extrabold leading-snug ${
                        isUnlocked
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}>
                        {def.title}
                      </h3>

                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {def.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer: Unlocked Date & Replay OR Locked Progress Bar */}
                <div className="mt-5 border-t border-slate-200/70 pt-3.5 dark:border-slate-800/80">
                  {isUnlocked && unlockRecord ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Unlocked {formatUnlockDate(unlockRecord.unlockedAt)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onReplayAchievement(unlockRecord, def)}
                        className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300/80 bg-white/80 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:border-sky-400 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-sky-400/60"
                      >
                        <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>Replay</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1.5 tabular-nums">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          <span>{prog.label}</span>
                        </span>
                        <span className="font-mono text-slate-600 dark:text-slate-300">
                          {prog.pct}%
                        </span>
                      </div>
                      <AnimatedProgressBar
                        percentage={prog.pct}
                        fillClassName={`bg-gradient-to-r ${rt.barGradientClass}`}
                        trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800"
                        ariaLabel={`${def.title} progress ${prog.pct}%`}
                      />
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </section>
  );
}
