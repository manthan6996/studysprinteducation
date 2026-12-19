import { ReactNode, useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'framer-motion';

export const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;
export const DUR_BTN = 0.18;
export const DUR_CARD = 0.24;
export const DUR_PAGE = 0.34;
export const DUR_REVEAL = 0.46;

export const PAGE_TRANSITION_VARIANTS = {
  initial: { opacity: 0, y: 12, scale: 0.992 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -8, scale: 0.995 },
};

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Triggers a smooth fade + slide-up once when the section enters the viewport
 * using the native IntersectionObserver API.
 */
export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  yOffset = 18,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: yOffset }}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset }}
      transition={{ duration: DUR_REVEAL, delay, ease: EASE_PREMIUM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  duration?: number;
  className?: string;
}

/** Smoothly interpolates numeric statistics when mounted or updated. */
export function AnimatedCounter({
  value,
  decimals = 0,
  duration = 0.55,
  className = '',
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true });
  const prevRef = useRef<number>(0);

  useEffect(() => {
    const node = ref.current;
    if (!node || !inView) return;
    const controls = animate(prevRef.current, value, {
      duration,
      ease: EASE_PREMIUM,
      onUpdate(latest) {
        const rounded =
          decimals > 0
            ? Number(latest.toFixed(decimals)).toString()
            : Math.round(latest).toString();
        node.textContent = rounded;
      },
    });
    prevRef.current = value;
    return () => controls.stop();
  }, [value, decimals, duration, inView]);

  const initialText =
    decimals > 0 ? Number(value.toFixed(decimals)).toString() : String(Math.round(value));

  return (
    <span ref={ref} className={className}>
      {initialText}
    </span>
  );
}

interface AnimatedProgressBarProps {
  percentage: number;
  completed?: boolean;
  ariaLabel?: string;
  trackClassName?: string;
  fillClassName?: string;
}

export function AnimatedProgressBar({
  percentage,
  completed = false,
  ariaLabel = 'Progress',
  trackClassName = 'h-3 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#040919]/90 border border-slate-200/90 dark:border-sky-400/15',
  fillClassName,
}: AnimatedProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percentage));

  return (
    <div
      className={trackClassName}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
    >
      <motion.div
        className={`relative h-full overflow-hidden rounded-full progress-sheen ${
          fillClassName
            ? fillClassName
            : completed
              ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-400'
              : 'bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#38BDF8]'
        }`}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.56, ease: EASE_PREMIUM }}
      />
    </div>
  );
}

/** Floating educational background elements for hero / headers */
export function FloatingEduElements() {
  const symbols = ['π', 'E=mc²', 'H₂O', '∫', '10th SSC', '99%', '⭐', '⚛️'];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-30 dark:opacity-20">
      {symbols.map((sym, i) => {
        const top = 10 + (i * 12) % 75;
        const left = 5 + (i * 13) % 88;
        const duration = 6 + (i % 4) * 2;
        return (
          <motion.div
            key={i}
            initial={{ y: 0, x: 0, opacity: 0.4 }}
            animate={{ y: [-15, 15, -15], x: [-10, 10, -10], rotate: [-5, 5, -5] }}
            transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute font-mono text-xs font-bold text-sky-600 dark:text-sky-400 select-none"
            style={{ top: `${top}%`, left: `${left}%` }}
          >
            {sym}
          </motion.div>
        );
      })}
    </div>
  );
}

/** Minimal StudySprint branded loading spinner */
export function StudySprintLoader() {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        className="h-12 w-12 rounded-full border-4 border-blue-600/20 border-t-blue-600 dark:border-sky-400/20 dark:border-t-sky-400 shadow-lg"
      />
      <span className="mt-3 text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
        Loading StudySprint...
      </span>
    </div>
  );
}
