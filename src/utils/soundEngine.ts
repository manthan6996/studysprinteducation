import type { AchievementRarity } from '../types/ssc.ts';

const SOUND_PREF_KEY = 'studysprint_sound_enabled_v1';

let sharedAudioCtx: AudioContext | null = null;
let userHasInteracted = false;
let listenersBound = false;

export function bindUserGestureUnlock(): void {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;
  const unlock = () => {
    userHasInteracted = true;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx && !sharedAudioCtx) {
        sharedAudioCtx = new Ctx();
      }
      if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
        void sharedAudioCtx.resume().catch(() => {});
      }
    } catch {
      // Ignore Web Audio restriction errors
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
}

export function loadSoundEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}

function getReadyAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!userHasInteracted) return null; // Never autoplay before user interacts!
  if (!loadSoundEnabled()) return null;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

interface ToneOpts {
  freq: number;
  endFreq?: number;
  start: number;
  duration: number;
  gain?: number;
  type?: OscillatorType;
  attack?: number;
  detune?: number;
}

function scheduleTone(ctx: AudioContext, master: GainNode, opts: ToneOpts): void {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = opts.type ?? 'triangle';
  const t0 = ctx.currentTime + opts.start;
  const attack = Math.min(opts.attack ?? 0.018, opts.duration * 0.45);
  const peak = opts.gain ?? 0.12;

  osc.frequency.setValueAtTime(opts.freq, t0);
  if (opts.endFreq && opts.endFreq > 0) {
    osc.frequency.exponentialRampToValueAtTime(opts.endFreq, t0 + opts.duration);
  }
  if (opts.detune) {
    osc.detune.setValueAtTime(opts.detune, t0);
  }

  env.gain.setValueAtTime(0.0001, t0);
  env.gain.linearRampToValueAtTime(peak, t0 + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.duration);

  osc.connect(env);
  env.connect(master);
  osc.start(t0);
  osc.stop(t0 + opts.duration + 0.04);
}

function createMaster(ctx: AudioContext, volume = 0.35): GainNode {
  const master = ctx.createGain();
  master.gain.setValueAtTime(volume, ctx.currentTime);
  master.connect(ctx.destination);
  return master;
}

/** Soft, warm welcome chord for login session arrival. */
export function playLoginWelcomeSound(): void {
  const ctx = getReadyAudioContext();
  if (!ctx) return;
  try {
    const master = createMaster(ctx, 0.28);
    // Warm Cmaj9 pad swell + delicate upper chime
    scheduleTone(ctx, master, { freq: 261.63, start: 0.0, duration: 1.5, gain: 0.09, type: 'sine', attack: 0.25 });
    scheduleTone(ctx, master, { freq: 329.63, start: 0.08, duration: 1.45, gain: 0.08, type: 'sine', attack: 0.25 });
    scheduleTone(ctx, master, { freq: 392.0, start: 0.16, duration: 1.4, gain: 0.075, type: 'sine', attack: 0.25 });
    scheduleTone(ctx, master, { freq: 493.88, start: 0.24, duration: 1.35, gain: 0.06, type: 'triangle', attack: 0.22 });
    scheduleTone(ctx, master, { freq: 587.33, start: 0.38, duration: 1.15, gain: 0.055, type: 'sine', attack: 0.12 });
    scheduleTone(ctx, master, { freq: 1046.5, start: 0.56, duration: 0.85, gain: 0.045, type: 'sine', attack: 0.04 });
  } catch {
    // Ignore synth errors
  }
}

/** Magical achievement unlock sound scaled distinctly by rarity tier. */
export function playAchievementUnlockSound(rarity: AchievementRarity = 'COMMON'): void {
  const ctx = getReadyAudioContext();
  if (!ctx) return;
  try {
    const master = createMaster(ctx, rarity === 'MYTHIC' || rarity === 'LEGENDARY' ? 0.36 : 0.3);

    if (rarity === 'COMMON') {
      // Crisp silver chime pair
      scheduleTone(ctx, master, { freq: 587.33, start: 0.0, duration: 0.35, gain: 0.11, type: 'triangle' });
      scheduleTone(ctx, master, { freq: 880.0, start: 0.12, duration: 0.55, gain: 0.12, type: 'sine' });
      scheduleTone(ctx, master, { freq: 1174.66, start: 0.22, duration: 0.65, gain: 0.06, type: 'sine' });
      return;
    }

    if (rarity === 'RARE') {
      // Crystalline blue ascending arpeggio
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        scheduleTone(ctx, master, {
          freq: f,
          start: i * 0.095,
          duration: 0.55 + i * 0.1,
          gain: 0.11,
          type: i === 3 ? 'sine' : 'triangle',
        });
      });
      scheduleTone(ctx, master, { freq: 1318.5, start: 0.36, duration: 0.75, gain: 0.05, type: 'sine' });
      return;
    }

    if (rarity === 'EPIC') {
      // Rich purple resonant energy chord + sparkle
      scheduleTone(ctx, master, { freq: 196.0, start: 0.0, duration: 0.9, gain: 0.1, type: 'sine', attack: 0.08 });
      const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
      notes.forEach((f, i) => {
        scheduleTone(ctx, master, {
          freq: f,
          start: 0.04 + i * 0.08,
          duration: 0.7 + i * 0.08,
          gain: 0.1,
          type: i < 2 ? 'sawtooth' : 'triangle',
          detune: i % 2 === 0 ? 3 : -3,
        });
      });
      scheduleTone(ctx, master, { freq: 1567.98, start: 0.48, duration: 0.85, gain: 0.06, type: 'sine' });
      return;
    }

    if (rarity === 'LEGENDARY') {
      // Cinematic golden brassy fanfare + harmonic shimmer
      scheduleTone(ctx, master, { freq: 130.81, start: 0.0, duration: 1.5, gain: 0.12, type: 'sine', attack: 0.08 });
      scheduleTone(ctx, master, { freq: 261.63, start: 0.0, duration: 1.3, gain: 0.09, type: 'triangle', attack: 0.06 });
      const fanfare = [392.0, 523.25, 659.25, 783.99, 1046.5];
      fanfare.forEach((f, i) => {
        scheduleTone(ctx, master, {
          freq: f,
          start: 0.08 + i * 0.105,
          duration: 0.95 + i * 0.1,
          gain: i === 4 ? 0.14 : 0.1,
          type: i < 2 ? 'sawtooth' : 'triangle',
          detune: 4,
        });
        scheduleTone(ctx, master, {
          freq: f * 2,
          start: 0.14 + i * 0.105,
          duration: 0.65,
          gain: 0.04,
          type: 'sine',
        });
      });
      return;
    }

    // MYTHIC — cosmic rainbow cascade + sub boom + ethereal shimmer
    scheduleTone(ctx, master, { freq: 110.0, endFreq: 55.0, start: 0.0, duration: 0.9, gain: 0.14, type: 'sine', attack: 0.02 });
    const cosmic = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99, 987.77, 1318.51, 1567.98];
    cosmic.forEach((f, i) => {
      scheduleTone(ctx, master, {
        freq: f,
        start: 0.06 + i * 0.075,
        duration: 1.15,
        gain: 0.075 + (i > 5 ? 0.02 : 0),
        type: i % 3 === 0 ? 'sine' : 'triangle',
        detune: (i % 2 === 0 ? 1 : -1) * 5,
      });
    });
  } catch {
    // Ignore synth errors
  }
}

/** Uplifting celebration sound for daily goal completion. */
export function playDailyGoalSound(): void {
  const ctx = getReadyAudioContext();
  if (!ctx) return;
  try {
    const master = createMaster(ctx, 0.34);
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      scheduleTone(ctx, master, {
        freq: f,
        start: i * 0.085,
        duration: 0.45 + i * 0.12,
        gain: i === 4 ? 0.13 : 0.1,
        type: 'triangle',
      });
    });
    scheduleTone(ctx, master, { freq: 1046.5, start: 0.52, duration: 0.9, gain: 0.08, type: 'sine' });
    scheduleTone(ctx, master, { freq: 1567.98, start: 0.56, duration: 0.95, gain: 0.055, type: 'sine' });
  } catch {
    // Ignore synth errors
  }
}

/** Rising flame milestone fanfare scaled by streak milestone days. */
export function playStreakMilestoneSound(streakDays: number): void {
  const ctx = getReadyAudioContext();
  if (!ctx) return;
  try {
    const intensity = streakDays >= 50 ? 0.38 : streakDays >= 15 ? 0.34 : 0.3;
    const master = createMaster(ctx, intensity);
    // Rising ember swell
    scheduleTone(ctx, master, {
      freq: 220,
      endFreq: 440,
      start: 0.0,
      duration: 0.38,
      gain: 0.08,
      type: 'sine',
      attack: 0.04,
    });
    const chord =
      streakDays >= 50
        ? [440, 554.37, 659.25, 880, 1108.73, 1318.51]
        : streakDays >= 15
          ? [440, 554.37, 659.25, 880, 1108.73]
          : [440, 554.37, 659.25, 880];
    chord.forEach((f, i) => {
      scheduleTone(ctx, master, {
        freq: f,
        start: 0.22 + i * 0.085,
        duration: 0.78 + i * 0.1,
        gain: 0.095,
        type: i % 2 === 0 ? 'triangle' : 'sine',
      });
    });
  } catch {
    // Ignore synth errors
  }
}

/** Subtle UI confirmation ping when user toggles sound ON. */
export function playSoundTogglePing(): void {
  const ctx = getReadyAudioContext();
  if (!ctx) return;
  try {
    const master = createMaster(ctx, 0.22);
    scheduleTone(ctx, master, { freq: 659.25, start: 0, duration: 0.16, gain: 0.1, type: 'sine' });
    scheduleTone(ctx, master, { freq: 987.77, start: 0.07, duration: 0.25, gain: 0.08, type: 'sine' });
  } catch {
    // Ignore synth errors
  }
}
