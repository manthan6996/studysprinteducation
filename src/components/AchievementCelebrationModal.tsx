import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Award, Sparkles, CheckCircle2, Zap, Star } from 'lucide-react';
import { AchievementDefinition } from '../types/ssc';
import { BadgeUnlockRecord } from '../types/ssc';

interface AchievementCelebrationModalProps {
  unlockedBadges: BadgeUnlockRecord[];
  achievementDefinitions: AchievementDefinition[];
  onClose: () => void;
}

export const AchievementCelebrationModal: React.FC<AchievementCelebrationModalProps> = ({
  unlockedBadges,
  achievementDefinitions,
  onClose,
}) => {
  // Play a delightful synthesized chime using Web Audio API when modal opens
  useEffect(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
        gain.gain.setValueAtTime(0.15, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration);
      };

      // Triumphant arpeggio: C5, E5, G5, C6
      playTone(523.25, 0.0, 0.2);
      playTone(659.25, 0.15, 0.2);
      playTone(783.99, 0.3, 0.25);
      playTone(1046.50, 0.45, 0.6);
    } catch {
      // Audio context might be restricted before user gesture; silently ignore
    }
  }, []);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!unlockedBadges || unlockedBadges.length === 0) return null;

  // Resolve current badge definitions
  const currentDefs = unlockedBadges.map((b) => {
    const def = achievementDefinitions.find((d) => d.id === b.id);
    return {
      id: b.id,
      title: def?.title || b.id,
      description: def?.description || 'Achievement unlocked successfully!',
      conditionLabel: def?.conditionLabel || '',
      unlockedAt: b.unlockedAt || new Date().toLocaleDateString(),
    };
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl"
        />

        {/* Floating Confetti / Particle Sprinkles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[...Array(24)].map((_, i) => {
            const randomX = (i * 37) % window.innerWidth;
            const randomDelay = (i * 0.15) % 1.2;
            const size = 6 + (i % 6);
            const colors = ['bg-amber-400', 'bg-yellow-300', 'bg-sky-400', 'bg-emerald-400', 'bg-pink-400', 'bg-purple-400'];
            const colorClass = colors[i % colors.length];

            return (
              <motion.div
                key={i}
                initial={{ y: window.innerHeight + 50, x: randomX, opacity: 0, scale: 0.5 }}
                animate={{
                  y: [-20, -window.innerHeight * 0.75 - 100],
                  opacity: [0, 1, 1, 0],
                  rotate: [0, 360 * (i % 2 === 0 ? 1 : -1)],
                  scale: [0.5, 1.2, 1, 0.8],
                }}
                transition={{
                  duration: 2.5 + (i % 3),
                  delay: randomDelay,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                className={`absolute rounded-full ${colorClass} shadow-lg`}
                style={{ width: size, height: size }}
              />
            );
          })}
        </div>

        {/* Modal Card */}
        <motion.div
          initial={{ scale: 0.7, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-amber-400/50 bg-slate-900 p-6 text-white shadow-2xl md:p-8 dark:bg-slate-900/95"
        >
          {/* Radial Glow Background */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-64 rounded-full bg-gradient-to-r from-amber-500/30 via-yellow-400/20 to-orange-500/30 blur-3xl pointer-events-none" />

          {/* Header Icon Animation */}
          <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-600 p-1 shadow-xl shadow-amber-500/30">
            <motion.div
              animate={{
                scale: [1, 1.08, 1],
                rotate: [0, 6, -6, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="flex h-full w-full items-center justify-center rounded-[22px] bg-slate-950/80 backdrop-blur-sm"
            >
              <Trophy className="h-12 w-12 text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]" />
            </motion.div>
            
            {/* Orbiting Sparkles */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 pointer-events-none"
            >
              <Sparkles className="absolute -top-2 left-1/2 h-6 w-6 -translate-x-1/2 text-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]" />
              <Star className="absolute -bottom-1 right-2 h-5 w-5 text-amber-300 fill-amber-300" />
            </motion.div>
          </div>

          {/* Title */}
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3.5 py-1 text-xs font-bold tracking-widest text-amber-300 uppercase border border-amber-400/30 mb-3"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Milestone Reached</span>
            </motion.div>

            <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
              Achievement Unlocked!
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              {currentDefs.length === 1
                ? 'You have successfully unlocked a prestigious new badge.'
                : `You have unlocked ${currentDefs.length} new achievements!`}
            </p>
          </div>

          {/* Badge List */}
          <div className="mt-6 max-h-64 space-y-3 overflow-y-auto pr-1">
            {currentDefs.map((badge, idx) => (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + idx * 0.1 }}
                className="flex items-start gap-3.5 rounded-2xl border border-amber-400/30 bg-slate-800/80 p-4 shadow-inner backdrop-blur-md"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-md">
                  <Award className="h-6 w-6 stroke-[2.5]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-amber-200 truncate">{badge.title}</h3>
                    <span className="shrink-0 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                      +XP Bonus
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-300 line-clamp-2">{badge.description}</p>
                  {badge.conditionLabel && (
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] text-sky-300 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />
                      <span>Criterion met: {badge.conditionLabel}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Footer Action */}
          <div className="mt-8">
            <button
              type="button"
              onClick={onClose}
              className="relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 py-3.5 px-6 text-center text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/30 transition-transform active:scale-95 hover:brightness-110 cursor-pointer"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <Sparkles className="h-4 w-4" />
                <span>Awesome! Continue Learning</span>
              </span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
