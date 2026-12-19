import {
  Award,
  BookOpen,
  Brain,
  Calculator,
  Crown,
  Flame,
  FlaskConical,
  Lock,
  Medal,
  Sparkles,
  Sun,
  Trophy,
  Zap,
} from 'lucide-react';
import type { AchievementId, AchievementRarity } from '../types/ssc';
import { getRarityTheme } from '../utils/celebrationEngine';

interface RarityEmblem3DProps {
  achievementId?: AchievementId | string;
  rarity: AchievementRarity;
  locked?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animateIdle?: boolean;
  useTrophy?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<RarityEmblem3DProps['size']>, { outer: string; icon: string; ring: string }> = {
  sm: { outer: 'h-12 w-12', icon: 'h-5 w-5', ring: 'p-[2.5px]' },
  md: { outer: 'h-16 w-16', icon: 'h-7 w-7', ring: 'p-[3px]' },
  lg: { outer: 'h-24 w-24', icon: 'h-11 w-11', ring: 'p-[4px]' },
  xl: { outer: 'h-32 w-32 sm:h-36 sm:w-36', icon: 'h-16 w-16 sm:h-[72px] sm:w-[72px]', ring: 'p-[5px]' },
};

function renderAchievementGlyph(id: string | undefined, className: string, useTrophy?: boolean) {
  if (useTrophy) return <Trophy className={className} strokeWidth={1.9} aria-hidden="true" />;
  switch (id) {
    case 'first-step':
      return <Zap className={className} strokeWidth={2} aria-hidden="true" />;
    case 'first-chapter':
    case 'chapter-scholar':
      return <BookOpen className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'syllabus-legend':
      return <Crown className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'quick-learner':
      return <Brain className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'maths-master':
      return <Calculator className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'science-explorer':
      return <FlaskConical className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'perfect-champion':
      return <Trophy className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'daily-hero':
      return <Sun className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'quiz-champion':
      return <Award className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'knowledge-master':
      return <Medal className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'consistent-learner':
    case 'streak-7':
    case 'streak-15':
    case 'streak-30':
    case 'streak-50':
    case 'streak-100':
      return <Flame className={className} strokeWidth={1.9} aria-hidden="true" />;
    default:
      return <Sparkles className={className} strokeWidth={1.9} aria-hidden="true" />;
  }
}

export function RarityEmblem3D({
  achievementId,
  rarity,
  locked = false,
  size = 'md',
  animateIdle = false,
  useTrophy = false,
}: RarityEmblem3DProps) {
  const theme = getRarityTheme(rarity);
  const sz = SIZE_CLASSES[size];

  if (locked) {
    return (
      <div
        className={`relative flex shrink-0 items-center justify-center rounded-full border border-slate-300/70 bg-gradient-to-br from-slate-200 to-slate-300/80 shadow-inner dark:border-slate-700 dark:from-slate-800 dark:to-slate-900 ${sz.outer}`}
        aria-hidden="true"
      >
        <div className="flex h-[82%] w-[82%] items-center justify-center rounded-full border border-slate-300/60 bg-slate-100/90 text-slate-400 dark:border-slate-700/80 dark:bg-slate-950/75 dark:text-slate-500">
          <Lock className={size === 'sm' ? 'h-4 w-4' : 'h-6 w-6'} />
        </div>
      </div>
    );
  }

  const isMythic = rarity === 'MYTHIC';
  const isLegendary = rarity === 'LEGENDARY';
  const isEpic = rarity === 'EPIC';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center ${sz.outer} ${
        animateIdle ? 'animate-celeb-3d-idle' : ''
      }`}
      style={{
        filter: `drop-shadow(0 8px 20px ${theme.glowRgba})`,
      }}
      aria-hidden="true"
    >
      {/* Outer rarity glow aura */}
      {(isLegendary || isMythic || isEpic || size === 'xl' || size === 'lg') && (
        <div
          className={`pointer-events-none absolute -inset-2 rounded-full blur-xl opacity-55 ${
            isMythic ? 'animate-celeb-rainbow' : ''
          }`}
          style={{
            background: isMythic
              ? 'conic-gradient(from 0deg, #f472b6, #fbbf24, #34d399, #38bdf8, #a78bfa, #f472b6)'
              : theme.glowRgba,
          }}
        />
      )}

      {/* Metallic beveled outer bezel */}
      <div
        className={`relative h-full w-full rounded-full bg-gradient-to-br ${theme.frameGradient} ${sz.ring} ${
          isMythic ? 'animate-celeb-rainbow' : ''
        } shadow-lg`}
        style={{
          boxShadow: `inset 0 2px 4px rgba(255,255,255,0.65), inset 0 -3px 6px rgba(0,0,0,0.45)`,
        }}
      >
        {/* Inner deep metallic plate */}
        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#090F22]"
          style={{
            boxShadow: `inset 0 0 18px ${theme.glowRgba}`,
          }}
        >
          {/* Specular top-left dome light reflection */}
          <div
            className="pointer-events-none absolute -top-1/4 -left-1/4 h-[85%] w-[85%] rounded-full opacity-45"
            style={{
              background:
                'radial-gradient(circle at 35% 35%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.08) 55%, transparent 72%)',
            }}
          />

          {/* Subtle metallic crest disk */}
          <div
            className={`relative z-10 flex h-[82%] w-[82%] items-center justify-center rounded-full bg-gradient-to-br ${theme.medalGradient} shadow-inner ${
              isMythic ? 'animate-celeb-rainbow' : ''
            }`}
            style={{
              boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.7), 0 4px 10px rgba(0,0,0,0.5)',
            }}
          >
            <div className="flex h-[84%] w-[84%] items-center justify-center rounded-full bg-slate-950/78 backdrop-blur-[2px]">
              <span
                className="flex items-center justify-center"
                style={{
                  color: theme.accentHex,
                  filter: `drop-shadow(0 0 8px ${theme.glowRgba})`,
                }}
              >
                {renderAchievementGlyph(achievementId, sz.icon, useTrophy)}
              </span>
            </div>
          </div>

          {/* Subtle engraved rim notch dots for large badges */}
          {(size === 'lg' || size === 'xl') && (
            <div className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-white/30" />
          )}
        </div>
      </div>
    </div>
  );
}
