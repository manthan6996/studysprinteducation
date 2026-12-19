export const STUDENT_DATA_RESET_EPOCH = 'fresh_start_2026_12_18_v1';
export const STUDENT_DATA_EPOCH_KEY = 'studysprint_student_data_epoch_v1';

// App-level UI settings preserved across the student-activity clear
const PRESERVED_SETTING_KEYS = new Set<string>([
  'studysprint_theme_v2',
  'studysprint_demo_data_enabled_v1',
  STUDENT_DATA_EPOCH_KEY,
]);

// Known student activity, history, progress, XP, streak, leaderboard, and tutor-session keys
export const STUDENT_ACTIVITY_STORAGE_KEYS: readonly string[] = [
  'studysprint_sessions_v2',
  'studysprint_sessions_v1',
  'studysprint_weekly_goal_v2',
  'studysprint_weekly_goal_v1',
  'studysprint_ssc_progress_v1',
  'studysprint_browser_player_id_v1',
  'studysprint_browser_player_alias_v1',
  'studysprint_tutorial_progress_v1',
  'studysprint_ai_tutor_history_v1',
  'studysprint_ai_tutor_lang_v1',
  'studysprint_student_stats_v1',
  'studysprint_leaderboard_v1',
];

function collectStudentPrefixedKeys(storage: Storage): string[] {
  const keysToDelete: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (!key) continue;
    if (key.toLowerCase().startsWith('studysprint_') && !PRESERVED_SETTING_KEYS.has(key)) {
      keysToDelete.push(key);
    }
  }
  return keysToDelete;
}

/**
 * One-time versioned purge of all previously saved student activity and old user records
 * from browser storage, while preserving application settings (theme, DEMO DATA toggle),
 * educational content, and SAMPLE DATA modules.
 *
 * Runs once per browser for the current reset epoch so refreshing after the clear keeps
 * the dashboard fresh — and genuine new activity logged afterwards persists normally.
 */
export function ensureFreshStudentDataEpoch(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }

    const ls = window.localStorage;
    if (ls.getItem(STUDENT_DATA_EPOCH_KEY) === STUDENT_DATA_RESET_EPOCH) {
      return false;
    }

    for (const key of STUDENT_ACTIVITY_STORAGE_KEYS) {
      ls.removeItem(key);
    }
    for (const key of collectStudentPrefixedKeys(ls)) {
      ls.removeItem(key);
    }

    if (window.sessionStorage) {
      const ss = window.sessionStorage;
      for (const key of STUDENT_ACTIVITY_STORAGE_KEYS) {
        ss.removeItem(key);
      }
      for (const key of collectStudentPrefixedKeys(ss)) {
        ss.removeItem(key);
      }
    }

    ls.setItem(STUDENT_DATA_EPOCH_KEY, STUDENT_DATA_RESET_EPOCH);
    return true;
  } catch {
    return false;
  }
}
