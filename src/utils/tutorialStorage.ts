export interface TutorialProgressState {
  completedModuleIds: string[];
  lastFullTourStep: number;
  fullTourCompleted: boolean;
  updatedAt: number;
}

const STORAGE_KEY = 'studysprint_tutorial_progress_v1';

const DEFAULT_PROGRESS: TutorialProgressState = {
  completedModuleIds: [],
  lastFullTourStep: 0,
  fullTourCompleted: false,
  updatedAt: 0,
};

export function loadTutorialProgress(): TutorialProgressState {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<TutorialProgressState>;
    return {
      completedModuleIds: Array.isArray(parsed.completedModuleIds)
        ? parsed.completedModuleIds.filter((id): id is string => typeof id === 'string')
        : [],
      lastFullTourStep:
        typeof parsed.lastFullTourStep === 'number' && parsed.lastFullTourStep >= 0
          ? parsed.lastFullTourStep
          : 0,
      fullTourCompleted: Boolean(parsed.fullTourCompleted),
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveTutorialProgress(state: TutorialProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function markModuleCompleted(
  prev: TutorialProgressState,
  moduleId: string
): TutorialProgressState {
  const exists = prev.completedModuleIds.includes(moduleId);
  const completedModuleIds = exists
    ? prev.completedModuleIds
    : [...prev.completedModuleIds, moduleId];
  return {
    ...prev,
    completedModuleIds,
    updatedAt: Date.now(),
  };
}

export function updateFullTourStep(
  prev: TutorialProgressState,
  stepIndex: number
): TutorialProgressState {
  return {
    ...prev,
    lastFullTourStep: Math.max(0, stepIndex),
    updatedAt: Date.now(),
  };
}

export function completeFullTour(
  prev: TutorialProgressState,
  allModuleIds: string[]
): TutorialProgressState {
  const merged = Array.from(new Set([...prev.completedModuleIds, ...allModuleIds]));
  return {
    ...prev,
    completedModuleIds: merged,
    lastFullTourStep: 0,
    fullTourCompleted: true,
    updatedAt: Date.now(),
  };
}

export function resetTutorialProgress(): TutorialProgressState {
  const fresh: TutorialProgressState = {
    completedModuleIds: [],
    lastFullTourStep: 0,
    fullTourCompleted: false,
    updatedAt: Date.now(),
  };
  saveTutorialProgress(fresh);
  return fresh;
}

export function computeTutorialCompletionPct(
  completedIds: string[],
  totalModules: number
): number {
  if (totalModules <= 0) return 0;
  const uniqueCount = new Set(completedIds).size;
  return Math.min(100, Math.round((uniqueCount / totalModules) * 100));
}
