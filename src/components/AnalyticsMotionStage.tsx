import { ReactNode, useEffect, useId, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { Award, Crown, Medal, TrendingUp } from 'lucide-react';
import { AnimatedCounter, EASE_PREMIUM } from './MotionPrimitives';

/**
 * High-DPI (Retina / 4K) crisp particle constellation canvas for the Analytics & Ranks hero stage.
 * Automatically scales to devicePixelRatio and respects prefers-reduced-motion.
 */
export function AnalyticsConstellationBackdrop({ isDark }: { isDark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);

    interface NodeDot {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      alpha: number;
    }

    const nodes: NodeDot[] = [];
    const NODE_COUNT = 28;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    for (let i = 0; i < NODE_COUNT; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.28,
        r: 1.1 + Math.random() * 1.5,
        alpha: 0.28 + Math.random() * 0.45,
      });
    }

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const draw = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const q = nodes[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 118) {
            const lineAlpha = (1 - dist / 118) * (isDark ? 0.22 : 0.14);
            ctx.strokeStyle = isDark
              ? `rgba(56, 189, 248, ${lineAlpha.toFixed(3)})`
              : `rgba(79, 70, 229, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = isDark
          ? `rgba(167, 139, 250, ${p.alpha.toFixed(3)})`
          : `rgba(14, 165, 233, ${(p.alpha * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [isDark, prefersReduced]);

  if (prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
    />
  );
}

/**
 * 4K Vector SVG Orbital XP Gauge with multi-ring calibration tracks & spring arc sweep.
 */
interface XpOrbitalGaugeProps {
  totalXp: number;
  level: number;
  levelName: string;
  progressPct: number;
  subtitle?: string;
  accent?: 'sample' | 'real';
}

export function XpOrbitalGauge({
  totalXp,
  level,
  levelName,
  progressPct,
  subtitle = 'XP EARNED',
  accent = 'sample',
}: XpOrbitalGaugeProps) {
  const uid = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(100, progressPct));
  const size = 152;
  const center = size / 2;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (clamped / 100) * circumference;

  const isSample = accent === 'sample';

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <div className="relative flex h-[152px] w-[152px] items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`xp-ring-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isSample ? '#0EA5E9' : '#38BDF8'} />
              <stop offset="50%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor={isSample ? '#F59E0B' : '#10B981'} />
            </linearGradient>
            <filter id={`xp-glow-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer rotating orbital tick ring */}
          <g className="animate-orbit-slow">
            <circle
              cx={center}
              cy={center}
              r={70}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="2 7"
              className="text-sky-400/45 dark:text-sky-300/35"
            />
          </g>

          {/* Inner counter-rotating calibration arc */}
          <g className="animate-orbit-reverse">
            <circle
              cx={center}
              cy={center}
              r={43}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="10 14 3 10"
              className="text-violet-400/40 dark:text-violet-300/30"
            />
          </g>

          {/* Base track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="9"
            className="text-slate-200/80 dark:text-[#111D3B]"
          />

          {/* Animated XP Arc */}
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={`url(#xp-ring-${uid})`}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 1.15, ease: EASE_PREMIUM }}
            transform={`rotate(-90 ${center} ${center})`}
            filter={`url(#xp-glow-${uid})`}
          />
        </svg>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-sky-300/80">
            L{level} · {levelName}
          </span>
          <span className="mt-0.5 font-mono text-xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-white">
            <AnimatedCounter value={totalXp} duration={0.85} />
          </span>
          <span className="font-mono text-[9px] font-bold tracking-wider text-[#6D28D9] uppercase dark:text-amber-300">
            {subtitle}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive 3D perspective & specular spotlight card for 4K analytics tiles.
 * Only animates transform and radial spotlight background — zero layout shift.
 */
interface HoloMetricCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
}

export function HoloMetricCard({
  children,
  className = '',
  spotlightColor = 'rgba(56, 189, 248, 0.14)',
}: HoloMetricCardProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24, mass: 0.5 });
  const spotlightBg = useMotionTemplate`radial-gradient(240px circle at ${mouseX}% ${mouseY}%, ${spotlightColor}, transparent 75%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    rawRotateX.set((0.5 - py) * 7.5);
    rawRotateY.set((px - 0.5) * 7.5);
    mouseX.set(px * 100);
    mouseY.set(py * 100);
  };

  const handleLeave = () => {
    setHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={
        prefersReduced
          ? undefined
          : {
              transformPerspective: 900,
              rotateX,
              rotateY,
            }
      }
      whileHover={prefersReduced ? undefined : { y: -3 }}
      transition={{ duration: 0.2, ease: EASE_PREMIUM }}
      className={`holo-sheen relative ${className}`}
    >
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            background: spotlightBg,
            opacity: hovered ? 1 : 0,
            transition: 'opacity 180ms ease-out',
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/**
 * Animated Top-3 Champion Podium for both Sample Leaderboard and Live Browser Rankings.
 */
export interface PodiumRankEntry {
  rank: number;
  alias: string;
  level: number;
  levelName: string;
  xp: number;
  quizzesCompleted: number;
  accuracyPct: number;
  rankDelta?: number;
  isHighlighted?: boolean;
  highlightTag?: string;
}

interface AnimatedRankPodiumProps {
  entries: PodiumRankEntry[];
  periodKey: string;
}

export function AnimatedRankPodium({ entries, periodKey }: AnimatedRankPodiumProps) {
  const top3 = entries.slice(0, 3);
  if (top3.length === 0) return null;

  // Arrange visual podium order: #2 (left), #1 (center), #3 (right) when 3 exist
  const ordered =
    top3.length >= 3
      ? [top3[1], top3[0], top3[2]]
      : top3.length === 2
        ? [top3[1], top3[0]]
        : [top3[0]];

  const getRankStyle = (rank: number) => {
    if (rank === 1) {
      return {
        heightClass: 'min-h-[168px] sm:min-h-[188px]',
        orderClass: 'order-1 sm:order-2',
        ringClass:
          'border-amber-300/90 bg-gradient-to-b from-amber-50/95 via-white to-amber-50/70 shadow-xl shadow-amber-500/15 dark:border-amber-400/60 dark:from-amber-950/55 dark:via-[#0B1535] dark:to-[#070E24] dark:shadow-amber-500/15',
        pedestalBar: 'from-amber-400 via-yellow-300 to-orange-400',
        badgeBg: 'bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-amber-500/40',
        rankLabel: '1st Place',
        xpColor: 'text-amber-600 dark:text-amber-300',
        Icon: Crown,
      };
    }
    if (rank === 2) {
      return {
        heightClass: 'min-h-[146px] sm:min-h-[160px]',
        orderClass: 'order-2 sm:order-1',
        ringClass:
          'border-sky-300/85 bg-gradient-to-b from-sky-50/90 via-white to-slate-50/80 shadow-lg shadow-sky-500/10 dark:border-sky-400/45 dark:from-sky-950/45 dark:via-[#0A132F] dark:to-[#060D21]',
        pedestalBar: 'from-sky-400 via-cyan-300 to-indigo-400',
        badgeBg: 'bg-gradient-to-br from-slate-200 to-sky-400 text-slate-950 shadow-sky-500/30',
        rankLabel: '2nd Place',
        xpColor: 'text-[#0284C7] dark:text-sky-300',
        Icon: Medal,
      };
    }
    return {
      heightClass: 'min-h-[136px] sm:min-h-[148px]',
      orderClass: 'order-3',
      ringClass:
        'border-violet-300/80 bg-gradient-to-b from-violet-50/85 via-white to-indigo-50/60 shadow-lg shadow-violet-500/10 dark:border-violet-400/40 dark:from-violet-950/45 dark:via-[#0A132F] dark:to-[#060D21]',
      pedestalBar: 'from-violet-500 via-purple-400 to-fuchsia-400',
      badgeBg: 'bg-gradient-to-br from-amber-600 to-orange-700 text-white shadow-orange-600/30',
      rankLabel: '3rd Place',
      xpColor: 'text-[#6D28D9] dark:text-violet-300',
      Icon: Award,
    };
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`podium-${periodKey}`}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.34, ease: EASE_PREMIUM }}
        className="grid grid-cols-1 items-end gap-3 pt-2 sm:grid-cols-3"
      >
        {ordered.map((entry, i) => {
          const style = getRankStyle(entry.rank);
          const Icon = style.Icon;
          const isFirst = entry.rank === 1;

          return (
            <motion.div
              key={`${periodKey}-rank-${entry.rank}-${entry.alias}`}
              initial={{ opacity: 0, y: 26, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.48,
                delay: isFirst ? 0.05 : 0.12 + i * 0.06,
                ease: EASE_PREMIUM,
              }}
              whileHover={{ y: -4, scale: 1.015 }}
              className={`holo-sheen relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 ${style.heightClass} ${style.orderClass} ${style.ringClass}`}
            >
              {/* Top specular gradient bar */}
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.65, delay: 0.16, ease: EASE_PREMIUM }}
                style={{ transformOrigin: 'left center' }}
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.pedestalBar}`}
              />

              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                    {isFirst && (
                      <span
                        aria-hidden="true"
                        className="animate-orbit-slow absolute inset-[-4px] rounded-full border border-dashed border-amber-400/70"
                      />
                    )}
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-md ${style.badgeBg} ${
                        isFirst ? 'animate-crown-levitate' : ''
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                      <span>#{entry.rank} · {style.rankLabel}</span>
                      {entry.rankDelta && entry.rankDelta > 0 ? (
                        <motion.span
                          initial={{ y: 4, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ duration: 0.35, delay: 0.25 }}
                          className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400"
                        >
                          <TrendingUp className="h-3 w-3" aria-hidden="true" />+{entry.rankDelta}
                        </motion.span>
                      ) : null}
                    </div>
                    <div className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                      {entry.alias}
                    </div>
                  </div>
                </div>

                {entry.isHighlighted && entry.highlightTag && (
                  <span className="shrink-0 rounded-md bg-amber-200/85 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-950 dark:bg-amber-400/25 dark:text-amber-200">
                    {entry.highlightTag}
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-baseline justify-between gap-2 tabular-nums">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    L{entry.level} · {entry.levelName}
                  </span>
                  <span className={`font-mono text-lg font-extrabold ${style.xpColor}`}>
                    <AnimatedCounter value={entry.xp} duration={0.75} /> XP
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 tabular-nums dark:text-slate-400">
                  <span>{entry.quizzesCompleted} quizzes</span>
                  <span>{entry.accuracyPct}% acc</span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#040919]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, entry.accuracyPct)}%` }}
                    transition={{ duration: 0.75, delay: 0.22, ease: EASE_PREMIUM }}
                    className={`progress-sheen relative h-full rounded-full bg-gradient-to-r ${style.pedestalBar}`}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </AnimatePresence>
  );
}
