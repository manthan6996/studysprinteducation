import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookCheck,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AchievementRarity } from '../types/ssc';
import {
  type CelebrationEvent,
  getRarityTheme,
  getRecommendedParticleCount,
} from '../utils/celebrationEngine';
import {
  playAchievementUnlockSound,
  playDailyGoalSound,
  playLoginWelcomeSound,
  playStreakMilestoneSound,
} from '../utils/soundEngine';
import { AnimatedCounter, EASE_PREMIUM } from './MotionPrimitives';
import { RarityEmblem3D } from './RarityEmblem3D';

interface CelebrationStageProps {
  activeEvent: CelebrationEvent | null;
  queueRemainingCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onDismiss: () => void;
}

interface ParticleSpec {
  id: number;
  angleDeg: number;
  distance: number;
  size: number;
  color: string;
  delay: number;
  duration: number;
  xPct: number;
  driftPx: number;
  rotDeg: number;
  isSquare: boolean;
}

function buildParticles(count: number, colors: string[], seedOffset = 1): ParticleSpec[] {
  const out: ParticleSpec[] = [];
  for (let i = 0; i < count; i += 1) {
    const s = (i + 1) * 9301 + seedOffset * 49297;
    const pseudo = (s % 233280) / 233280;
    const pseudo2 = ((s * 7 + 13) % 233280) / 233280;
    out.push({
      id: i,
      angleDeg: (i / Math.max(1, count)) * 360 + pseudo * 18,
      distance: 110 + pseudo2 * 185,
      size: 5 + (i % 5) * 1.8,
      color: colors[i % colors.length],
      delay: (i % 8) * 0.08,
      duration: 1.4 + pseudo * 1.6,
      xPct: (pseudo * 96 + 2) % 98,
      driftPx: (pseudo2 - 0.5) * 130,
      rotDeg: (i % 2 === 0 ? 1 : -1) * (240 + Math.round(pseudo * 420)),
      isSquare: i % 3 !== 0,
    });
  }
  return out;
}

function FlameBeaconSVG({
  colors,
  intensity,
}: {
  colors: [string, string, string];
  intensity: number;
}) {
  const scale = 0.92 + intensity * 0.055;
  return (
    <div
      className="relative flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44"
      style={{ transform: `scale(${scale})` }}
      aria-hidden="true"
    >
      {/* Glow halo */}
      <div
        className="absolute inset-2 rounded-full blur-3xl opacity-75"
        style={{ background: `radial-gradient(circle, ${colors[1]}, ${colors[2]} 65%, transparent)` }}
      />
      {/* Outer flame layer */}
      <svg
        viewBox="0 0 120 140"
        className="animate-celeb-flame-slow relative z-10 h-full w-full drop-shadow-[0_0_24px_rgba(251,146,60,0.65)]"
      >
        <defs>
          <linearGradient id="flameOuterGrad" x1="0.5" y1="1" x2="0.5" y2="0">
            <stop offset="0%" stopColor={colors[2]} />
            <stop offset="55%" stopColor={colors[1]} />
            <stop offset="100%" stopColor={colors[0]} />
          </linearGradient>
          <linearGradient id="flameInnerGrad" x1="0.5" y1="1" x2="0.5" y2="0">
            <stop offset="0%" stopColor={colors[1]} />
            <stop offset="70%" stopColor={colors[0]} />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>
        <path
          d="M60 6 C54 28, 86 44, 88 76 C90 106, 76 128, 60 132 C44 128, 30 106, 32 76 C34 52, 48 38, 46 22 C40 34, 24 52, 24 80 C24 114, 42 136, 60 136 C78 136, 98 114, 98 78 C98 44, 70 28, 60 6 Z"
          fill="url(#flameOuterGrad)"
          opacity="0.92"
        />
        <path
          className="animate-celeb-flame"
          d="M60 28 C58 46, 78 58, 78 82 C78 106, 69 122, 60 124 C51 122, 42 106, 42 82 C42 64, 52 50, 60 28 Z"
          fill="url(#flameInnerGrad)"
        />
      </svg>
    </div>
  );
}

export const CelebrationStage: React.FC<CelebrationStageProps> = ({
  activeEvent,
  queueRemainingCount,
  soundEnabled,
  onToggleSound,
  onDismiss,
}) => {
  const [phase, setPhase] = useState<number>(0);

  // Orchestrate multi-step cinematic reveal timeline for achievement unlocks
  useEffect(() => {
    if (!activeEvent) {
      setPhase(0);
      return;
    }

    setPhase(1);
    const timers: number[] = [];

    if (activeEvent.type === 'achievement') {
      // 1. Darken + rays -> 2. Ring frame -> 3. 3D medal + burst -> 4. Heading + name + XP
      timers.push(window.setTimeout(() => setPhase(2), 180));
      timers.push(window.setTimeout(() => setPhase(3), 420));
      timers.push(window.setTimeout(() => setPhase(4), 860));
    } else {
      timers.push(window.setTimeout(() => setPhase(2), 150));
      timers.push(window.setTimeout(() => setPhase(3), 380));
      timers.push(window.setTimeout(() => setPhase(4), 680));
    }

    // Play appropriate synthesized sound (engine enforces user-gesture + Sound ON/OFF safely)
    if (soundEnabled) {
      if (activeEvent.type === 'login') {
        playLoginWelcomeSound();
      } else if (activeEvent.type === 'achievement') {
        playAchievementUnlockSound(activeEvent.definition.rarity || 'COMMON');
      } else if (activeEvent.type === 'daily-goal') {
        playDailyGoalSound();
      } else if (activeEvent.type === 'streak-milestone') {
        playStreakMilestoneSound(activeEvent.streakDays);
      } else if (activeEvent.type === 'first-chapter') {
        playAchievementUnlockSound('COMMON');
      } else if (activeEvent.type === 'first-quiz') {
        playAchievementUnlockSound('RARE');
      }
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [activeEvent, soundEnabled]);

  // Escape key dismissal
  useEffect(() => {
    if (!activeEvent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEvent, onDismiss]);

  const particles = useMemo(() => {
    if (!activeEvent) return [];
    let base = 20;
    let colors = ['#FEF08A', '#FBBF24', '#F59E0B', '#FFFFFF'];
    if (activeEvent.type === 'achievement') {
      const rt = getRarityTheme(activeEvent.definition.rarity);
      base = rt.particleCount;
      colors = rt.particleColors;
    } else if (activeEvent.type === 'daily-goal') {
      base = 34;
      colors = ['#FEF08A', '#FBBF24', '#F59E0B', '#34D399', '#38BDF8', '#FFFFFF'];
    } else if (activeEvent.type === 'streak-milestone') {
      base = 16 + activeEvent.milestone.intensity * 5;
      colors = [...activeEvent.milestone.flameColors, '#FFFFFF', '#FDE047'];
    } else if (activeEvent.type === 'login') {
      base = 20;
      colors = ['#FEF9C3', '#FDE047', '#FBBF24', '#7DD3FC'];
    }
    const capped = getRecommendedParticleCount(base);
    return buildParticles(capped, colors, activeEvent.id.length);
  }, [activeEvent]);

  const dialogLabel = useMemo(() => {
    if (!activeEvent) return '';
    switch (activeEvent.type) {
      case 'login':
        return 'Welcome to StudySprint';
      case 'achievement':
        return `Achievement Unlocked: ${activeEvent.definition.title}`;
      case 'daily-goal':
        return 'Daily Goal Completed';
      case 'streak-milestone':
        return `${activeEvent.streakDays}-Day Streak Milestone`;
      case 'first-chapter':
        return 'First Chapter Completed';
      case 'first-quiz':
        return 'First Quiz Completed';
    }
  }, [activeEvent]);

  return (
    <AnimatePresence>
      {activeEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dialogLabel}
          data-testid={`celebration-overlay-${activeEvent.type}`}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden p-4"
        >
          {/* Step 1: Cinematic darkened backdrop */}
          <motion.div
            key={`backdrop-${activeEvent.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={onDismiss}
            className="absolute inset-0 bg-[#020612]/90 backdrop-blur-xl"
          />

          {/* Top-right Sound & Queue controls */}
          <div className="fixed top-4 right-4 z-[120] flex items-center gap-2">
            {queueRemainingCount > 0 && (
              <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 font-mono text-xs font-semibold text-white/90 backdrop-blur-md tabular-nums">
                +{queueRemainingCount} more
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSound();
              }}
              aria-label={soundEnabled ? 'Mute celebration sound effects' : 'Enable celebration sound effects'}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-amber-300" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-300" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDismiss();
              }}
              aria-label="Close celebration"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* ========================================================== */}
          {/* 1. LOGIN / WELCOME CELEBRATION                             */}
          {/* ========================================================== */}
          {activeEvent.type === 'login' && (
            <>
              {/* Subtle golden drifting embers */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {particles.map((p) => (
                  <span
                    key={p.id}
                    className="animate-celeb-ember absolute bottom-0 rounded-full"
                    style={
                      {
                        left: `${p.xPct}%`,
                        width: p.size * 0.85,
                        height: p.size * 0.85,
                        backgroundColor: p.color,
                        boxShadow: `0 0 10px ${p.color}`,
                        '--celeb-dur': `${3.8 + p.duration}s`,
                        '--celeb-delay': `${p.delay * 2}s`,
                        '--celeb-drift': `${p.driftPx * 0.5}px`,
                      } as React.CSSProperties
                    }
                  />
                ))}
                <div className="absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/14 blur-[120px]" />
              </div>

              <motion.div
                key={`login-card-${activeEvent.id}`}
                initial={{ opacity: 0, scale: 0.9, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -16 }}
                transition={{ duration: 0.65, ease: EASE_PREMIUM }}
                className="relative z-10 flex w-full max-w-lg flex-col items-center rounded-3xl border border-amber-300/30 bg-gradient-to-b from-[#0E1733]/92 via-[#091026]/95 to-[#060B1A]/98 p-8 text-center text-white shadow-[0_32px_90px_-16px_rgba(251,191,36,0.3)] sm:p-10"
              >
                {/* StudySprint Brand Mark with golden halo */}
                <div className="relative mb-6 flex h-24 w-24 items-center justify-center">
                  <div className="animate-celeb-pulse-ring absolute inset-0 rounded-full border border-amber-300/45" aria-hidden="true" />
                  <div className="absolute inset-0 rounded-full bg-amber-400/20 blur-xl" aria-hidden="true" />
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#1E3A8A] via-[#6D28D9] to-[#0EA5E9] shadow-[0_0_32px_rgba(251,191,36,0.45)] ring-2 ring-amber-300/60">
                    <BookOpen className="h-10 w-10 text-amber-200 drop-shadow-[0_0_10px_rgba(253,224,71,0.75)]" aria-hidden="true" />
                  </div>
                </div>

                <div className="mb-2 text-xs font-semibold tracking-[0.22em] text-amber-300 uppercase">
                  StudySprint · SSC Class 10
                </div>

                <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl" style={{ textWrap: 'balance' }}>
                  {activeEvent.isReturning ? 'Welcome Back, Scholar' : 'Welcome to StudySprint'}
                </h2>

                <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
                  Your Maharashtra SSC study sanctuary is ready. Every focused minute builds unstoppable board mastery.
                </p>

                {/* Live Student Level, XP & Streak readout */}
                <div className="mt-6 grid w-full grid-cols-3 gap-2.5 rounded-2xl border border-amber-300/20 bg-white/[0.04] p-3.5 tabular-nums">
                  <div>
                    <div className="text-[11px] text-slate-400">Level</div>
                    <div className="mt-0.5 font-mono text-lg font-bold text-amber-300">
                      Lv. {activeEvent.level}
                    </div>
                    <div className="truncate text-[11px] text-slate-300">{activeEvent.levelName}</div>
                  </div>
                  <div className="border-x border-white/10">
                    <div className="text-[11px] text-slate-400">Total XP</div>
                    <div className="mt-0.5 font-mono text-lg font-bold text-sky-300">
                      <AnimatedCounter value={activeEvent.totalXp} />
                    </div>
                    <div className="text-[11px] text-slate-300">Earned</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Streak</div>
                    <div className="mt-0.5 font-mono text-lg font-bold text-orange-300">
                      {activeEvent.streakDays}d
                    </div>
                    <div className="text-[11px] text-slate-300">Active</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onDismiss}
                  className="mt-7 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 px-6 text-sm font-extrabold text-slate-950 shadow-[0_14px_34px_-10px_rgba(251,191,36,0.6)] transition-transform hover:brightness-105 active:scale-[0.98]"
                >
                  <span>Enter StudySprint</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            </>
          )}

          {/* ========================================================== */}
          {/* 2. ACHIEVEMENT UNLOCK (11-STEP CINEMATIC SEQUENCE)         */}
          {/* ========================================================== */}
          {activeEvent.type === 'achievement' && (() => {
            const rarity: AchievementRarity = activeEvent.definition.rarity || 'COMMON';
            const rt = getRarityTheme(rarity);
            const isMythic = rarity === 'MYTHIC';
            const isHighTier = rarity === 'EPIC' || rarity === 'LEGENDARY' || isMythic;

            return (
              <>
                {/* Step 2: Cinematic volumetric rays */}
                <div
                  className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden"
                  aria-hidden="true"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: phase >= 1 ? (isHighTier ? 0.95 : 0.7) : 0, scale: 1 }}
                    transition={{ duration: 0.85, ease: EASE_PREMIUM }}
                    className="celeb-volumetric-rays animate-celeb-rays h-[145vmax] w-[145vmax] shrink-0"
                    style={{ '--celeb-ray-color': rt.rayColor } as React.CSSProperties}
                  />
                  {/* Radial core aura */}
                  <div
                    className="absolute h-[480px] w-[480px] rounded-full blur-[110px]"
                    style={{
                      background: isMythic
                        ? 'conic-gradient(from 0deg, rgba(244,114,182,0.35), rgba(251,191,36,0.35), rgba(52,211,153,0.3), rgba(56,189,248,0.35), rgba(167,139,250,0.35))'
                        : rt.glowRgba,
                      opacity: isHighTier ? 0.45 : 0.28,
                    }}
                  />
                </div>

                <motion.div
                  key={`ach-card-${activeEvent.id}`}
                  initial={{ opacity: 0, scale: 0.88, y: 24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: -12 }}
                  transition={{ duration: 0.5, ease: EASE_PREMIUM }}
                  className="relative z-10 flex w-full max-w-md flex-col items-center rounded-3xl border bg-gradient-to-b from-[#0D152E]/94 via-[#070C1E]/96 to-[#040712]/98 p-7 text-center text-white shadow-2xl sm:p-9"
                  style={{
                    borderColor: rt.accentHex + '77',
                    boxShadow: `0 28px 90px -18px ${rt.glowRgba}, inset 0 1px 0 rgba(255,255,255,0.14)`,
                  }}
                >
                  {/* Step 3 & 4: Circular rotating achievement frame + 3D medal centerpiece */}
                  <div className="relative mb-6 flex h-44 w-44 items-center justify-center">
                    {/* Pulse burst shockwave */}
                    {phase >= 3 && (
                      <div
                        className="animate-celeb-pulse-ring pointer-events-none absolute inset-4 rounded-full border-2"
                        style={{ borderColor: rt.accentHex }}
                        aria-hidden="true"
                      />
                    )}

                    {/* Rotating outer rune bezel */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.45 }}
                      animate={{
                        opacity: phase >= 2 ? 1 : 0,
                        scale: phase >= 2 ? 1 : 0.45,
                      }}
                      transition={{ duration: 0.55, ease: EASE_PREMIUM }}
                      className="animate-orbit-slow pointer-events-none absolute inset-0 rounded-full border-2 border-dashed"
                      style={{
                        borderColor: rt.accentHex + '88',
                        boxShadow: `0 0 32px ${rt.glowRgba}`,
                      }}
                      aria-hidden="true"
                    />

                    {/* Reverse counter-rotating inner arc */}
                    <div
                      className="animate-orbit-reverse pointer-events-none absolute inset-3 rounded-full border"
                      style={{ borderColor: rt.secondaryHex + '66' }}
                      aria-hidden="true"
                    />

                    {/* Step 6: Radial particle burst */}
                    {phase >= 3 && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
                        {particles.map((p) => {
                          const rad = (p.angleDeg * Math.PI) / 180;
                          const tx = Math.cos(rad) * p.distance;
                          const ty = Math.sin(rad) * p.distance;
                          return (
                            <motion.span
                              key={p.id}
                              initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                              animate={{ x: tx, y: ty, scale: [0, 1.35, 0.4], opacity: [1, 1, 0] }}
                              transition={{
                                duration: 0.95 + p.delay,
                                delay: p.delay * 0.45,
                                ease: 'easeOut',
                              }}
                              className="absolute rounded-full"
                              style={{
                                width: p.size,
                                height: p.size,
                                backgroundColor: p.color,
                                boxShadow: `0 0 8px ${p.color}`,
                              }}
                            />
                          );
                        })}
                      </div>
                    )}

                    {/* Step 4 & 5: 3D Metallic Medal entering with cinematic perspective spin */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.35 }}
                      animate={{
                        opacity: phase >= 3 ? 1 : 0,
                        scale: phase >= 3 ? 1 : 0.35,
                      }}
                      transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                      className={phase >= 3 ? 'animate-celeb-3d-enter' : ''}
                    >
                      <RarityEmblem3D
                        achievementId={activeEvent.definition.id}
                        rarity={rarity}
                        size="xl"
                        animateIdle={phase >= 4}
                      />
                    </motion.div>
                  </div>

                  {/* Step 7: ACHIEVEMENT UNLOCKED + Rarity Label */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: phase >= 3 ? 1 : 0, y: phase >= 3 ? 0 : 12 }}
                    transition={{ duration: 0.4, ease: EASE_PREMIUM }}
                    className="space-y-1.5"
                  >
                    <div
                      className="text-[11px] font-bold tracking-[0.26em] uppercase"
                      style={{ color: rt.accentHex }}
                    >
                      {rt.label} · Achievement Unlocked
                    </div>

                    {/* Step 8: Reveal Achievement Name */}
                    <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                      {activeEvent.definition.title}
                    </h2>
                  </motion.div>

                  {/* Step 9: Description */}
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: phase >= 4 ? 1 : 0, y: phase >= 4 ? 0 : 10 }}
                    transition={{ duration: 0.42, ease: EASE_PREMIUM }}
                    className="mt-2.5 max-w-sm text-sm leading-relaxed text-slate-300"
                  >
                    {activeEvent.definition.description}
                  </motion.p>

                  {/* Step 10: Animated XP Reward Counter */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: phase >= 4 ? 1 : 0, scale: phase >= 4 ? 1 : 0.85 }}
                    transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                    className="mt-5 flex items-center gap-3 rounded-2xl border px-5 py-3 tabular-nums"
                    style={{
                      borderColor: rt.accentHex + '55',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                    }}
                  >
                    <Sparkles className="h-5 w-5 shrink-0" style={{ color: rt.accentHex }} aria-hidden="true" />
                    <div className="text-left">
                      <div className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        {activeEvent.isReplay ? 'Showcase Replay (No Extra XP)' : 'XP Reward Granted'}
                      </div>
                      <div
                        className="font-mono text-2xl font-extrabold leading-tight"
                        style={{ color: rt.accentHex }}
                      >
                        {activeEvent.isReplay ? (
                          <span>+{activeEvent.xpReward} XP</span>
                        ) : (
                          <>
                            +<AnimatedCounter value={activeEvent.xpReward} /> XP
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>

                  {/* Step 11: Action button */}
                  <button
                    type="button"
                    onClick={onDismiss}
                    className={`mt-7 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r px-6 text-sm font-extrabold text-slate-950 shadow-lg transition-transform hover:brightness-110 active:scale-[0.98] ${rt.frameGradient} ${isMythic ? 'animate-celeb-rainbow' : ''}`}
                  >
                    <span>
                      {queueRemainingCount > 0 ? 'Next Achievement' : 'Continue Learning'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </motion.div>
              </>
            );
          })()}

          {/* ========================================================== */}
          {/* 3. DAILY GOAL COMPLETION CELEBRATION                       */}
          {/* ========================================================== */}
          {activeEvent.type === 'daily-goal' && (
            <>
              {/* Golden confetti shower */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {particles.map((p) => (
                  <span
                    key={p.id}
                    className={`animate-celeb-confetti absolute top-0 ${p.isSquare ? 'rounded-[2px]' : 'rounded-full'}`}
                    style={
                      {
                        left: `${p.xPct}%`,
                        width: p.isSquare ? p.size * 1.1 : p.size,
                        height: p.isSquare ? p.size * 0.65 : p.size,
                        backgroundColor: p.color,
                        '--celeb-dur': `${3.2 + p.duration}s`,
                        '--celeb-delay': `${p.delay}s`,
                        '--celeb-drift': `${p.driftPx}px`,
                        '--celeb-rot': `${p.rotDeg}deg`,
                      } as React.CSSProperties
                    }
                  />
                ))}
                <div className="absolute top-1/2 left-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/20 blur-[120px]" />
              </div>

              <motion.div
                key={`dg-card-${activeEvent.id}`}
                initial={{ opacity: 0, scale: 0.85, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.52, ease: EASE_PREMIUM }}
                className="relative z-10 flex w-full max-w-md flex-col items-center rounded-3xl border border-amber-400/50 bg-gradient-to-b from-[#17122B]/95 via-[#0B1024]/96 to-[#050814]/98 p-8 text-center text-white shadow-[0_32px_90px_-14px_rgba(251,191,36,0.42)] sm:p-9"
              >
                {/* Animated SVG Progress Circle -> 100% + Large Trophy */}
                <div className="relative mb-6 flex h-44 w-44 items-center justify-center">
                  <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="8"
                    />
                    <motion.circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="url(#dailyGoalGold)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={326.73}
                      initial={{ strokeDashoffset: 326.73 }}
                      animate={{ strokeDashoffset: 0 }}
                      transition={{ duration: 1.15, ease: EASE_PREMIUM }}
                    />
                    <defs>
                      <linearGradient id="dailyGoalGold" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FDE047" />
                        <stop offset="50%" stopColor="#F59E0B" />
                        <stop offset="100%" stopColor="#34D399" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Trophy className="h-14 w-14 text-amber-300 drop-shadow-[0_0_18px_rgba(251,191,36,0.85)]" aria-hidden="true" />
                    <span className="mt-1 font-mono text-lg font-extrabold text-emerald-300 tabular-nums">
                      <AnimatedCounter value={100} />%
                    </span>
                  </div>
                </div>

                <div className="text-[11px] font-bold tracking-[0.24em] text-amber-300 uppercase">
                  {activeEvent.completedCount} / {activeEvent.totalCount} Targets Done
                </div>
                <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  Daily Goal Completed!
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
                  {activeEvent.message}
                </p>

                {activeEvent.xpEarned > 0 && (
                  <div className="mt-5 inline-flex items-center gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-400/12 px-5 py-2.5 font-mono text-lg font-extrabold text-amber-300 tabular-nums">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                    <span>+<AnimatedCounter value={activeEvent.xpEarned} /> XP Earned</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={onDismiss}
                  className="mt-7 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 px-6 text-sm font-extrabold text-slate-950 shadow-lg transition-transform hover:brightness-105 active:scale-[0.98]"
                >
                  <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>Awesome! Keep Going</span>
                </button>
              </motion.div>
            </>
          )}

          {/* ========================================================== */}
          {/* 4. STREAK MILESTONE CELEBRATION                            */}
          {/* ========================================================== */}
          {activeEvent.type === 'streak-milestone' && (() => {
            const m = activeEvent.milestone;
            const rt = getRarityTheme(m.rarity);
            return (
              <>
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                  {particles.map((p) => (
                    <span
                      key={p.id}
                      className="animate-celeb-ember absolute bottom-0 rounded-full"
                      style={
                        {
                          left: `${p.xPct}%`,
                          width: p.size,
                          height: p.size,
                          backgroundColor: p.color,
                          boxShadow: `0 0 12px ${p.color}`,
                          '--celeb-dur': `${2.8 + p.duration}s`,
                          '--celeb-delay': `${p.delay}s`,
                          '--celeb-drift': `${p.driftPx * 0.65}px`,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                  <div
                    className="absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[125px] opacity-40"
                    style={{ background: m.flameColors[1] }}
                  />
                </div>

                <motion.div
                  key={`streak-card-${activeEvent.id}`}
                  initial={{ opacity: 0, scale: 0.86, y: 26 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.52, ease: EASE_PREMIUM }}
                  className="relative z-10 flex w-full max-w-md flex-col items-center rounded-3xl border bg-gradient-to-b from-[#1D120D]/95 via-[#0E0D1B]/96 to-[#060711]/98 p-8 text-center text-white shadow-2xl sm:p-9"
                  style={{
                    borderColor: m.flameColors[1] + '80',
                    boxShadow: `0 30px 95px -16px ${rt.glowRgba}`,
                  }}
                >
                  <div className="relative mb-3 flex items-center justify-center">
                    <FlameBeaconSVG colors={m.flameColors} intensity={m.intensity} />
                    <div className="absolute bottom-3 rounded-full border border-white/25 bg-slate-950/85 px-4 py-1 font-mono text-2xl font-extrabold text-amber-200 shadow-lg backdrop-blur-md tabular-nums">
                      {activeEvent.streakDays} DAYS
                    </div>
                  </div>

                  <div className="text-[11px] font-bold tracking-[0.25em] uppercase" style={{ color: m.flameColors[0] }}>
                    {rt.label} Streak Milestone · {m.subtitle}
                  </div>
                  <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    {m.title}!
                  </h2>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
                    {m.message}
                  </p>

                  <button
                    type="button"
                    onClick={onDismiss}
                    className={`mt-7 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r px-6 text-sm font-extrabold text-slate-950 shadow-lg transition-transform hover:brightness-105 active:scale-[0.98] ${rt.frameGradient}`}
                  >
                    <Flame className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>Keep the Flame Alive</span>
                  </button>
                </motion.div>
              </>
            );
          })()}

          {/* ========================================================== */}
          {/* 5. FIRST CHAPTER & FIRST QUIZ CELEBRATIONS                 */}
          {/* ========================================================== */}
          {(activeEvent.type === 'first-chapter' || activeEvent.type === 'first-quiz') && (
            <motion.div
              key={`first-card-${activeEvent.id}`}
              initial={{ opacity: 0, scale: 0.88, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.45, ease: EASE_PREMIUM }}
              className="relative z-10 flex w-full max-w-md flex-col items-center rounded-3xl border border-sky-400/45 bg-gradient-to-b from-[#0C1C3D]/95 via-[#081228]/97 to-[#050A18]/98 p-8 text-center text-white shadow-[0_28px_85px_-16px_rgba(56,189,248,0.45)]"
            >
              <div className="relative mb-5 flex h-24 w-24 items-center justify-center">
                <div className="animate-celeb-pulse-ring absolute inset-0 rounded-full border border-sky-300/45" aria-hidden="true" />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 shadow-lg shadow-sky-500/40">
                  {activeEvent.type === 'first-chapter' ? (
                    <BookCheck className="h-10 w-10 text-white" aria-hidden="true" />
                  ) : (
                    <ClipboardCheck className="h-10 w-10 text-white" aria-hidden="true" />
                  )}
                </div>
              </div>

              <div className="text-[11px] font-bold tracking-[0.24em] text-sky-300 uppercase">
                First Milestone Completed
              </div>
              <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white">
                {activeEvent.type === 'first-chapter'
                  ? 'First Chapter Mastered!'
                  : 'First Quiz Completed!'}
              </h2>
              <p className="mt-2 max-w-sm text-sm text-slate-300">
                {activeEvent.type === 'first-chapter'
                  ? `You finished "${activeEvent.chapterTitle}". That first step builds lasting exam confidence.`
                  : `You scored ${activeEvent.score} / ${activeEvent.total} on "${activeEvent.title}". Great start to your SSC prep!`}
              </p>

              {activeEvent.xpEarned > 0 && (
                <div className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-sky-400/35 bg-sky-400/12 px-5 py-2.5 font-mono text-lg font-extrabold text-sky-300 tabular-nums">
                  <Award className="h-5 w-5" aria-hidden="true" />
                  <span>+<AnimatedCounter value={activeEvent.xpEarned} /> XP Earned</span>
                </div>
              )}

              <button
                type="button"
                onClick={onDismiss}
                className="mt-7 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 px-6 text-sm font-extrabold text-white shadow-lg transition-transform hover:brightness-110 active:scale-[0.98]"
              >
                <span>
                  {queueRemainingCount > 0 ? 'Continue Celebrations' : 'Back to Studying'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </div>
      )}
    </AnimatePresence>
  );
};
