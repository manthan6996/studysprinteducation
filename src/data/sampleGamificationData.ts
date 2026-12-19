import { LEVEL_TIERS } from './sscChallengeData';
import type { AchievementId, SscSubject, SscSubjectId } from '../types/ssc';

export interface SampleXpBreakdownItem {
  id: string;
  label: string;
  shortLabel: string;
  xp: number;
  color: string;
  description: string;
}

export interface SampleAchievementItem {
  id: string;
  number: number;
  title: string;
  description: string;
  category: string;
  icon:
    | 'sparkles'
    | 'calculator'
    | 'flask'
    | 'target'
    | 'zap'
    | 'brain'
    | 'trophy'
    | 'flame'
    | 'book'
    | 'sun'
    | 'award'
    | 'crown';
  accentClass: string;
  xpBonus: number;
  unlockedLabel: string;
}

export interface SampleLevelTierStatus {
  level: number;
  name: string;
  minXp: number;
  status: 'Completed' | 'Current Level' | 'Locked';
}

export interface SampleSubjectAccuracyRow {
  subjectId: SscSubjectId;
  subject: string;
  shortName: string;
  attempted: number;
  correct: number;
  incorrect: number;
  accuracyPct: number;
  xpEarned: number;
  completedChapters: number;
  totalChapters: number;
  progressPct: number;
  color: string;
}

export interface SampleWeeklyXpRow {
  day: string;
  shortDay: string;
  xp: number;
  questionsAnswered: number;
  quizzesCompleted: number;
  studyMinutes: number;
  studyLabel: string;
}

export type MasteryStatus =
  | 'Not Started'
  | 'Learning'
  | 'Improving'
  | 'Almost Mastered'
  | 'Mastered';

export interface SampleChapterMasteryRow {
  chapterId: string;
  chapterName: string;
  subjectId: SscSubjectId;
  subjectName: string;
  shortSubject: string;
  attempted: number;
  correct: number;
  incorrect: number;
  accuracyPct: number;
  xpEarned: number;
  masteryPct: number;
  masteryStatus: MasteryStatus;
  completed: boolean;
}

export interface SampleBadgeProgressRow {
  id: AchievementId;
  number: number;
  title: string;
  description: string;
  progressLabel: string;
  current: number;
  target: number;
  pct: number;
  unlocked: true;
  unlockedDateLabel: string;
}

export interface SampleLeaderboardRow {
  rank: number;
  alias: string;
  level: number;
  levelName: string;
  xp: number;
  quizzesCompleted: number;
  accuracyPct: number;
  rankDelta: number;
}

export interface SampleMonthlyRow {
  month: string;
  xpEarned: number;
  cumulativeXp: number;
  progressPct: number;
  completedChapters: number;
  studyHours: number;
}

export interface SampleQuizHistoryRow {
  id: string;
  label: string;
  title: string;
  subjectName: string;
  dateLabel: string;
  attempted: number;
  correct: number;
  incorrect: number;
  scorePct: number;
  xpEarned: number;
}

export interface SampleExamHistoryRow {
  id: string;
  label: string;
  title: string;
  subjectName: string;
  dateLabel: string;
  marksObtained: number;
  totalMarks: number;
  percentage: number;
  durationLabel: string;
  xpEarned: number;
}

export function getMasteryStatus(masteryPct: number): MasteryStatus {
  if (masteryPct <= 0) return 'Not Started';
  if (masteryPct < 40) return 'Learning';
  if (masteryPct < 70) return 'Improving';
  if (masteryPct < 90) return 'Almost Mastered';
  return 'Mastered';
}

export function formatMinutesAsHoursMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  return `${hrs} ${hrs === 1 ? 'hour' : 'hours'} ${mins} ${mins === 1 ? 'minute' : 'minutes'}`;
}

const RAW_SUBJECT_STATS: {
  subjectId: SscSubjectId;
  subject: string;
  shortName: string;
  attempted: number;
  correct: number;
  xpEarned: number;
  completedChapters: number;
  totalChapters: number;
  color: string;
}[] = [
  { subjectId: 'english', subject: 'English', shortName: 'English', attempted: 100, correct: 82, xpEarned: 340, completedChapters: 5, totalChapters: 7, color: '#2563EB' },
  { subjectId: 'marathi', subject: 'Marathi', shortName: 'Marathi', attempted: 100, correct: 88, xpEarned: 360, completedChapters: 5, totalChapters: 6, color: '#7C3AED' },
  { subjectId: 'hindi', subject: 'Hindi', shortName: 'Hindi', attempted: 100, correct: 78, xpEarned: 320, completedChapters: 4, totalChapters: 7, color: '#EC4899' },
  { subjectId: 'maths-1', subject: 'Algebra', shortName: 'Algebra', attempted: 110, correct: 88, xpEarned: 370, completedChapters: 5, totalChapters: 7, color: '#0EA5E9' },
  { subjectId: 'maths-2', subject: 'Geometry', shortName: 'Geometry', attempted: 100, correct: 80, xpEarned: 330, completedChapters: 4, totalChapters: 7, color: '#6366F1' },
  { subjectId: 'science-1', subject: 'Science Part 1', shortName: 'Science 1', attempted: 110, correct: 95, xpEarned: 410, completedChapters: 6, totalChapters: 7, color: '#10B981' },
  { subjectId: 'science-2', subject: 'Science Part 2', shortName: 'Science 2', attempted: 100, correct: 84, xpEarned: 350, completedChapters: 5, totalChapters: 7, color: '#06B6D4' },
  { subjectId: 'history-polsci', subject: 'History & Political Science', shortName: 'History', attempted: 110, correct: 94, xpEarned: 380, completedChapters: 4, totalChapters: 6, color: '#F59E0B' },
  { subjectId: 'geography', subject: 'Geography', shortName: 'Geography', attempted: 120, correct: 96, xpEarned: 390, completedChapters: 4, totalChapters: 6, color: '#8B5CF6' },
];

const SAMPLE_SUBJECT_ROWS: SampleSubjectAccuracyRow[] = RAW_SUBJECT_STATS.map((row) => {
  const incorrect = row.attempted - row.correct;
  const accuracyPct = Number(((row.correct / row.attempted) * 100).toFixed(2));
  const progressPct = Math.round((row.completedChapters / row.totalChapters) * 100);
  return { ...row, incorrect, accuracyPct, progressPct };
});

const SAMPLE_ANSWERED = SAMPLE_SUBJECT_ROWS.reduce((sum, s) => sum + s.attempted, 0); // 950
const SAMPLE_CORRECT = SAMPLE_SUBJECT_ROWS.reduce((sum, s) => sum + s.correct, 0); // 785
const SAMPLE_INCORRECT = SAMPLE_ANSWERED - SAMPLE_CORRECT; // 165
const SAMPLE_ACCURACY_PCT = Number(((SAMPLE_CORRECT / SAMPLE_ANSWERED) * 100).toFixed(2)); // 82.63
const SAMPLE_ERROR_RATE_PCT = Number(((SAMPLE_INCORRECT / SAMPLE_ANSWERED) * 100).toFixed(2)); // 17.37
const SAMPLE_COMPLETED_CHAPTERS = SAMPLE_SUBJECT_ROWS.reduce((sum, s) => sum + s.completedChapters, 0); // 42
const SAMPLE_TOTAL_CHAPTERS = SAMPLE_SUBJECT_ROWS.reduce((sum, s) => sum + s.totalChapters, 0); // 60
const SAMPLE_LEARNING_PROGRESS_PCT = Math.round((SAMPLE_COMPLETED_CHAPTERS / SAMPLE_TOTAL_CHAPTERS) * 100); // 70

const SAMPLE_STRONGEST_SUBJECT = [...SAMPLE_SUBJECT_ROWS].sort((a, b) => b.accuracyPct - a.accuracyPct)[0];
const SAMPLE_NEEDS_PRACTICE_SUBJECT = [...SAMPLE_SUBJECT_ROWS].sort((a, b) => a.accuracyPct - b.accuracyPct)[0];

const SAMPLE_XP_BREAKDOWN: SampleXpBreakdownItem[] = [
  { id: 'daily-challenges', label: 'Daily Challenges', shortLabel: 'Daily', xp: 650, color: '#0EA5E9', description: 'Daily 5-activity revision sets across SSC subjects' },
  { id: 'quiz-challenges', label: 'Quiz Challenges', shortLabel: 'Quizzes', xp: 850, color: '#7C3AED', description: 'High-accuracy daily quizzes and mixed-subject rounds' },
  { id: 'maths-challenges', label: 'Maths Challenges', shortLabel: 'Maths', xp: 550, color: '#2563EB', description: 'Algebra & Geometry speed drills and reasoning puzzles' },
  { id: 'science-challenges', label: 'Science Challenges', shortLabel: 'Science', xp: 500, color: '#10B981', description: 'Physics, Chemistry & Biology concept and puzzle sprints' },
  { id: 'exam-practice', label: 'Exam Practice', shortLabel: 'Exams', xp: 400, color: '#F59E0B', description: 'Timed board-pattern mock tests and paper evaluations' },
  { id: 'chapter-completion', label: 'Chapter Completion', shortLabel: 'Chapters', xp: 300, color: '#EC4899', description: 'Milestones earned for finishing 42 syllabus chapters' },
];

const SAMPLE_TOTAL_XP = SAMPLE_XP_BREAKDOWN.reduce((sum, item) => sum + item.xp, 0); // 3,250 XP
const SAMPLE_CURRENT_TIER = [...LEVEL_TIERS].reverse().find((tier) => SAMPLE_TOTAL_XP >= tier.minXp) || LEVEL_TIERS[0];
const SAMPLE_NEXT_TIER = LEVEL_TIERS.find((tier) => tier.level === SAMPLE_CURRENT_TIER.level + 1) || null;
const SAMPLE_TIER_PROGRESS_PCT = SAMPLE_NEXT_TIER
  ? Math.round(((SAMPLE_TOTAL_XP - SAMPLE_CURRENT_TIER.minXp) / (SAMPLE_NEXT_TIER.minXp - SAMPLE_CURRENT_TIER.minXp)) * 100)
  : 100;

const SAMPLE_LEVEL_PROGRESSION: SampleLevelTierStatus[] = LEVEL_TIERS.map((tier) => ({
  level: tier.level,
  name: tier.name,
  minXp: tier.minXp,
  status: tier.level < SAMPLE_CURRENT_TIER.level ? 'Completed' : tier.level === SAMPLE_CURRENT_TIER.level ? 'Current Level' : 'Locked',
}));

const SAMPLE_WEEKLY_XP: SampleWeeklyXpRow[] = [
  { day: 'Saturday', shortDay: 'Sat', xp: 420, questionsAnswered: 125, quizzesCompleted: 5, studyMinutes: 195, studyLabel: '3h 15m' },
  { day: 'Sunday', shortDay: 'Sun', xp: 350, questionsAnswered: 105, quizzesCompleted: 4, studyMinutes: 165, studyLabel: '2h 45m' },
  { day: 'Monday', shortDay: 'Mon', xp: 480, questionsAnswered: 140, quizzesCompleted: 6, studyMinutes: 210, studyLabel: '3h 30m' },
  { day: 'Tuesday', shortDay: 'Tue', xp: 390, questionsAnswered: 115, quizzesCompleted: 5, studyMinutes: 175, studyLabel: '2h 55m' },
  { day: 'Wednesday', shortDay: 'Wed', xp: 520, questionsAnswered: 150, quizzesCompleted: 7, studyMinutes: 225, studyLabel: '3h 45m' },
  { day: 'Thursday', shortDay: 'Thu', xp: 460, questionsAnswered: 135, quizzesCompleted: 6, studyMinutes: 205, studyLabel: '3h 25m' },
  { day: 'Friday', shortDay: 'Fri', xp: 630, questionsAnswered: 180, quizzesCompleted: 9, studyMinutes: 255, studyLabel: '4h 15m' },
];

const SAMPLE_TOTAL_STUDY_MINUTES = 128 * 60 + 45; // 7,725 minutes
const SAMPLE_MONTHLY_ANALYTICS: SampleMonthlyRow[] = [
  { month: 'Sep', xpEarned: 540, cumulativeXp: 540, progressPct: 18, completedChapters: 11, studyHours: 22.5 },
  { month: 'Oct', xpEarned: 720, cumulativeXp: 1260, progressPct: 37, completedChapters: 22, studyHours: 29.0 },
  { month: 'Nov', xpEarned: 890, cumulativeXp: 2150, progressPct: 55, completedChapters: 33, studyHours: 36.25 },
  { month: 'Dec', xpEarned: 1100, cumulativeXp: 3250, progressPct: 70, completedChapters: 42, studyHours: 41.0 },
];

const SAMPLE_BADGE_PROGRESS: SampleBadgeProgressRow[] = [
  { id: 'first-step', number: 1, title: 'First Step', description: 'Complete your very first SSC daily quiz or practice test.', progressLabel: 'Unlocked', current: 1, target: 1, pct: 100, unlocked: true, unlockedDateLabel: '18 Sep 2026' },
  { id: 'quick-learner', number: 2, title: 'Quick Learner', description: 'Answer 20 SSC questions across quizzes and tests.', progressLabel: '20/20 questions', current: 20, target: 20, pct: 100, unlocked: true, unlockedDateLabel: '26 Sep 2026' },
  { id: 'maths-master', number: 3, title: 'Maths Master', description: 'Score 80%+ accuracy across Algebra & Geometry questions.', progressLabel: '80% Maths accuracy', current: 80, target: 80, pct: 100, unlocked: true, unlockedDateLabel: '12 Oct 2026' },
  { id: 'science-explorer', number: 4, title: 'Science Explorer', description: 'Answer 10 Science questions or puzzles correctly.', progressLabel: '10/10 correct', current: 10, target: 10, pct: 100, unlocked: true, unlockedDateLabel: '24 Oct 2026' },
  { id: 'perfect-champion', number: 5, title: 'Perfect Score', description: 'Score 100% on any daily quiz or timed practice test.', progressLabel: 'Unlocked', current: 1, target: 1, pct: 100, unlocked: true, unlockedDateLabel: '09 Nov 2026' },
  { id: 'consistent-learner', number: 6, title: 'Consistent Learner', description: 'Maintain a 3-day active study streak.', progressLabel: '3/3 days', current: 3, target: 3, pct: 100, unlocked: true, unlockedDateLabel: '19 Nov 2026' },
  { id: 'quiz-champion', number: 7, title: 'Quiz Champion', description: 'Complete 5 quizzes or practice exams.', progressLabel: '5/5 quizzes', current: 5, target: 5, pct: 100, unlocked: true, unlockedDateLabel: '02 Dec 2026' },
  { id: 'knowledge-master', number: 8, title: 'Knowledge Master', description: 'Accumulate 50 correct answers across subjects.', progressLabel: '50/50 correct', current: 50, target: 50, pct: 100, unlocked: true, unlockedDateLabel: '10 Dec 2026' },
  { id: 'daily-hero', number: 9, title: 'Daily Hero', description: 'Finish all activities in a Daily Challenge.', progressLabel: 'Unlocked', current: 1, target: 1, pct: 100, unlocked: true, unlockedDateLabel: '16 Dec 2026' },
];

const SAMPLE_ACHIEVEMENTS: SampleAchievementItem[] = [
  { id: 'ach-first-quiz', number: 1, title: 'First Quiz', description: 'Completed the very first SSC daily quiz.', category: 'Starter', icon: 'sparkles', accentClass: 'bg-sky-500 text-white', xpBonus: 50, unlockedLabel: '18 Sep' },
  { id: 'ach-maths-master', number: 2, title: 'Maths Master', description: 'Maintained 80% accuracy across Algebra and Geometry (168/210).', category: 'Mathematics', icon: 'calculator', accentClass: 'bg-blue-600 text-white', xpBonus: 150, unlockedLabel: '12 Oct' },
  { id: 'ach-science-explorer', number: 3, title: 'Science Explorer', description: 'Mastered key concepts in Science Part 1 & Part 2.', category: 'Science', icon: 'flask', accentClass: 'bg-emerald-500 text-white', xpBonus: 150, unlockedLabel: '24 Oct' },
  { id: 'ach-perfect-score', number: 4, title: 'Perfect Score', description: 'Achieved 100% accuracy in a full timed quiz.', category: 'Excellence', icon: 'target', accentClass: 'bg-violet-600 text-white', xpBonus: 200, unlockedLabel: '09 Nov' },
  { id: 'ach-quick-learner', number: 5, title: 'Quick Learner', description: 'Answered 950 SSC questions accurately under time pressure.', category: 'Velocity', icon: 'zap', accentClass: 'bg-amber-500 text-white', xpBonus: 120, unlockedLabel: '26 Sep' },
  { id: 'ach-knowledge-master', number: 6, title: 'Knowledge Master', description: 'Reached 785 verified correct answers across all 9 subjects.', category: 'Mastery', icon: 'brain', accentClass: 'bg-indigo-600 text-white', xpBonus: 250, unlockedLabel: '10 Dec' },
  { id: 'ach-quiz-champion', number: 7, title: 'Quiz Champion', description: 'Completed 42 daily and chapter quizzes consistently.', category: 'Quizzes', icon: 'trophy', accentClass: 'bg-yellow-500 text-slate-950', xpBonus: 200, unlockedLabel: '02 Dec' },
  { id: 'ach-seven-day-streak', number: 8, title: 'Seven-Day Streak', description: 'Exceeded 7 straight active days (current 12-day streak).', category: 'Consistency', icon: 'flame', accentClass: 'bg-orange-500 text-white', xpBonus: 150, unlockedLabel: '13 Dec' },
  { id: 'ach-chapter-champion', number: 9, title: 'Chapter Champion', description: 'Finished 42 out of 60 Maharashtra SSC chapters.', category: 'Syllabus', icon: 'book', accentClass: 'bg-teal-500 text-white', xpBonus: 180, unlockedLabel: '14 Dec' },
  { id: 'ach-daily-hero', number: 10, title: 'Daily Hero', description: 'Finished all 5 activities across multiple daily challenges.', category: 'Challenges', icon: 'sun', accentClass: 'bg-cyan-500 text-white', xpBonus: 160, unlockedLabel: '16 Dec' },
  { id: 'ach-exam-expert', number: 11, title: 'Exam Expert', description: 'Attempted 15 board-pattern timed practice exams.', category: 'Exams', icon: 'award', accentClass: 'bg-fuchsia-600 text-white', xpBonus: 220, unlockedLabel: '17 Dec' },
  { id: 'ach-learning-legend', number: 12, title: 'Learning Legend', description: 'Reached Level 6 — Expert with 3,250 XP earned.', category: 'Prestige', icon: 'crown', accentClass: 'bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white', xpBonus: 300, unlockedLabel: '18 Dec' },
];

const SAMPLE_LEADERBOARDS: Record<'weekly' | 'monthly' | 'overall', SampleLeaderboardRow[]> = {
  weekly: [
    { rank: 1, alias: 'SSC Scholar #84A1', level: 6, levelName: 'Expert', xp: 3250, quizzesCompleted: 42, accuracyPct: 82.63, rankDelta: 1 },
    { rank: 2, alias: 'BoardAce #39C2', level: 6, levelName: 'Expert', xp: 2980, quizzesCompleted: 38, accuracyPct: 84.1, rankDelta: 0 },
    { rank: 3, alias: 'OpticsPilot #72K9', level: 6, levelName: 'Expert', xp: 2740, quizzesCompleted: 35, accuracyPct: 81.5, rankDelta: 2 },
    { rank: 4, alias: 'GeoMapper #15M4', level: 6, levelName: 'Expert', xp: 2390, quizzesCompleted: 31, accuracyPct: 79.8, rankDelta: 0 },
    { rank: 5, alias: 'AlgebraZen #63P8', level: 6, levelName: 'Expert', xp: 2040, quizzesCompleted: 27, accuracyPct: 83.2, rankDelta: 1 },
    { rank: 6, alias: 'MarathiStar #91T6', level: 5, levelName: 'Achiever', xp: 1520, quizzesCompleted: 22, accuracyPct: 86.0, rankDelta: 0 },
    { rank: 7, alias: 'HistoryBuff #48D3', level: 5, levelName: 'Achiever', xp: 1290, quizzesCompleted: 18, accuracyPct: 78.4, rankDelta: 1 },
  ],
  monthly: [
    { rank: 1, alias: 'SSC Scholar #84A1', level: 6, levelName: 'Expert', xp: 3250, quizzesCompleted: 42, accuracyPct: 82.63, rankDelta: 2 },
    { rank: 2, alias: 'BoardAce #39C2', level: 6, levelName: 'Expert', xp: 3110, quizzesCompleted: 40, accuracyPct: 84.1, rankDelta: 0 },
    { rank: 3, alias: 'OpticsPilot #72K9', level: 6, levelName: 'Expert', xp: 2890, quizzesCompleted: 37, accuracyPct: 81.5, rankDelta: 1 },
    { rank: 4, alias: 'AlgebraZen #63P8', level: 6, levelName: 'Expert', xp: 2640, quizzesCompleted: 33, accuracyPct: 83.2, rankDelta: 0 },
    { rank: 5, alias: 'GeoMapper #15M4', level: 6, levelName: 'Expert', xp: 2480, quizzesCompleted: 32, accuracyPct: 79.8, rankDelta: 2 },
    { rank: 6, alias: 'SciSprint #27R5', level: 6, levelName: 'Expert', xp: 1960, quizzesCompleted: 26, accuracyPct: 80.7, rankDelta: 0 },
    { rank: 7, alias: 'MarathiStar #91T6', level: 5, levelName: 'Achiever', xp: 1520, quizzesCompleted: 22, accuracyPct: 86.0, rankDelta: 1 },
  ],
  overall: [
    { rank: 1, alias: 'BoardAce #39C2', level: 6, levelName: 'Expert', xp: 3540, quizzesCompleted: 46, accuracyPct: 84.1, rankDelta: 0 },
    { rank: 2, alias: 'SSC Scholar #84A1', level: 6, levelName: 'Expert', xp: 3250, quizzesCompleted: 42, accuracyPct: 82.63, rankDelta: 1 },
    { rank: 3, alias: 'OpticsPilot #72K9', level: 6, levelName: 'Expert', xp: 3020, quizzesCompleted: 39, accuracyPct: 81.5, rankDelta: 0 },
    { rank: 4, alias: 'AlgebraZen #63P8', level: 6, levelName: 'Expert', xp: 2790, quizzesCompleted: 35, accuracyPct: 83.2, rankDelta: 1 },
    { rank: 5, alias: 'GeoMapper #15M4', level: 6, levelName: 'Expert', xp: 2560, quizzesCompleted: 34, accuracyPct: 79.8, rankDelta: 0 },
    { rank: 6, alias: 'SciSprint #27R5', level: 6, levelName: 'Expert', xp: 2140, quizzesCompleted: 29, accuracyPct: 80.7, rankDelta: 1 },
    { rank: 7, alias: 'MarathiStar #91T6', level: 5, levelName: 'Achiever', xp: 1580, quizzesCompleted: 23, accuracyPct: 86.0, rankDelta: 0 },
  ],
};

const SAMPLE_RECENT_QUIZZES: SampleQuizHistoryRow[] = [
  { id: 'sq-1', label: 'Q1', title: 'Gravitation & Lenses Rapid Quiz', subjectName: 'Science Part 1', dateLabel: '18 Dec 2026', attempted: 20, correct: 19, incorrect: 1, scorePct: 95, xpEarned: 190 },
  { id: 'sq-2', label: 'Q2', title: 'Quadratic Equations Mastery Drill', subjectName: 'Algebra', dateLabel: '17 Dec 2026', attempted: 20, correct: 17, incorrect: 3, scorePct: 85, xpEarned: 170 },
  { id: 'sq-3', label: 'Q3', title: 'Marathi Samas & Prayog Check', subjectName: 'Marathi', dateLabel: '16 Dec 2026', attempted: 15, correct: 15, incorrect: 0, scorePct: 100, xpEarned: 175 },
  { id: 'sq-4', label: 'Q4', title: 'India & Brazil Drainage Quiz', subjectName: 'Geography', dateLabel: '15 Dec 2026', attempted: 20, correct: 16, incorrect: 4, scorePct: 80, xpEarned: 160 },
  { id: 'sq-5', label: 'Q5', title: 'Historiography & Electoral Process', subjectName: 'History & Political Science', dateLabel: '14 Dec 2026', attempted: 20, correct: 18, incorrect: 2, scorePct: 90, xpEarned: 180 },
  { id: 'sq-6', label: 'Q6', title: 'Heredity & Cell Division MCQs', subjectName: 'Science Part 2', dateLabel: '13 Dec 2026', attempted: 15, correct: 13, incorrect: 2, scorePct: 86.67, xpEarned: 130 },
  { id: 'sq-7', label: 'Q7', title: 'Circle & Cyclic Quadrilateral Quiz', subjectName: 'Geometry', dateLabel: '12 Dec 2026', attempted: 20, correct: 16, incorrect: 4, scorePct: 80, xpEarned: 160 },
  { id: 'sq-8', label: 'Q8', title: 'Figures of Speech & Grammar', subjectName: 'English', dateLabel: '11 Dec 2026', attempted: 15, correct: 13, incorrect: 2, scorePct: 86.67, xpEarned: 130 },
  { id: 'sq-9', label: 'Q9', title: 'Hindi Muhavare & Gadya Aakalan', subjectName: 'Hindi', dateLabel: '10 Dec 2026', attempted: 15, correct: 12, incorrect: 3, scorePct: 80, xpEarned: 120 },
  { id: 'sq-10', label: 'Q10', title: 'Mixed SSC 9-Subject Daily Quiz', subjectName: 'All Subjects', dateLabel: '09 Dec 2026', attempted: 10, correct: 9, incorrect: 1, scorePct: 90, xpEarned: 110 },
];

const SAMPLE_RECENT_EXAMS: SampleExamHistoryRow[] = [
  { id: 'se-1', label: 'Exam 1', title: 'Science Part 1 Prelim Mock Test', subjectName: 'Science Part 1', dateLabel: '17 Dec 2026', marksObtained: 36, totalMarks: 40, percentage: 90, durationLabel: '1h 45m', xpEarned: 110 },
  { id: 'se-2', label: 'Exam 2', title: 'Algebra Board Pattern Paper I', subjectName: 'Algebra', dateLabel: '14 Dec 2026', marksObtained: 34, totalMarks: 40, percentage: 85, durationLabel: '1h 50m', xpEarned: 95 },
  { id: 'se-3', label: 'Exam 3', title: 'Geography Map & Theory Exam', subjectName: 'Geography', dateLabel: '11 Dec 2026', marksObtained: 35, totalMarks: 40, percentage: 87.5, durationLabel: '1h 40m', xpEarned: 90 },
  { id: 'se-4', label: 'Exam 4', title: 'English Language Unit Test', subjectName: 'English', dateLabel: '07 Dec 2026', marksObtained: 66, totalMarks: 80, percentage: 82.5, durationLabel: '2h 30m', xpEarned: 60 },
  { id: 'se-5', label: 'Exam 5', title: 'Geometry Theorems Full Mock', subjectName: 'Geometry', dateLabel: '03 Dec 2026', marksObtained: 32, totalMarks: 40, percentage: 80, durationLabel: '1h 55m', xpEarned: 45 },
];

export function buildSampleChapterMastery(subjects: SscSubject[]): SampleChapterMasteryRow[] {
  const subjectStatsById = new Map(SAMPLE_SUBJECT_ROWS.map((s) => [s.subjectId, s]));
  const allRows: SampleChapterMasteryRow[] = [];

  for (const subj of subjects) {
    const stat = subjectStatsById.get(subj.id);
    if (!stat || subj.chapters.length === 0) continue;

    const totalCh = subj.chapters.length;
    const completedCount = Math.min(totalCh, stat.completedChapters);
    const remainingCount = totalCh - completedCount;

    const weights: number[] = subj.chapters.map((_, idx) => {
      if (idx < completedCount) return 1.0 + (idx % 3) * 0.1;
      const remIdx = idx - completedCount;
      if (
        remIdx === remainingCount - 1 &&
        (subj.id === 'hindi' || subj.id === 'maths-2' || subj.id === 'english')
      ) {
        return 0;
      }
      return remIdx === 0 ? 0.6 : 0.35;
    });

    const weightSum = weights.reduce((s, w) => s + w, 0) || 1;
    let remAttempted = stat.attempted;
    let remCorrect = stat.correct;
    let remXp = stat.xpEarned;
    const activeIndices = weights.map((w, idx) => (w > 0 ? idx : -1)).filter((idx) => idx >= 0);
    const lastActiveIdx = activeIndices[activeIndices.length - 1];

    const chapterEntries: {
      chapterId: string;
      chapterName: string;
      attempted: number;
      correct: number;
      xpEarned: number;
      completed: boolean;
      w: number;
      idx: number;
    }[] = [];

    subj.chapters.forEach((chapter, idx) => {
      const w = weights[idx];
      let attempted = 0;
      let correct = 0;
      let xpEarned = 0;

      if (w > 0) {
        if (idx === lastActiveIdx) {
          attempted = remAttempted;
          correct = Math.max(0, Math.min(attempted, remCorrect));
          xpEarned = remXp;
        } else {
          attempted = Math.max(4, Math.round((stat.attempted * w) / weightSum));
          attempted = Math.min(attempted, remAttempted - (activeIndices.length - activeIndices.indexOf(idx) - 1) * 2);
          const rawCorrect = Math.round((stat.correct * attempted) / stat.attempted);
          correct = Math.max(0, Math.min(attempted, Math.min(remCorrect, rawCorrect)));
          xpEarned = Math.max(10, Math.round((stat.xpEarned * w) / weightSum));
          xpEarned = Math.min(xpEarned, remXp);
        }
      }

      remAttempted -= attempted;
      remCorrect -= correct;
      remXp -= xpEarned;

      chapterEntries.push({
        chapterId: chapter.id,
        chapterName: chapter.title,
        attempted,
        correct,
        xpEarned,
        completed: idx < completedCount,
        w,
        idx,
      });
    });

    let correctDelta = stat.correct - chapterEntries.reduce((s, e) => s + e.correct, 0);
    let safety = 0;
    while (correctDelta !== 0 && safety < 500) {
      safety += 1;
      for (const entry of chapterEntries) {
        if (entry.w <= 0 || correctDelta === 0) continue;
        if (correctDelta > 0 && entry.correct < entry.attempted) {
          entry.correct += 1;
          correctDelta -= 1;
        } else if (correctDelta < 0 && entry.correct > 0) {
          entry.correct -= 1;
          correctDelta += 1;
        }
      }
    }

    for (const entry of chapterEntries) {
      const incorrect = Math.max(0, entry.attempted - entry.correct);
      const accuracyPct = entry.attempted > 0 ? Number(((entry.correct / entry.attempted) * 100).toFixed(2)) : 0;
      let masteryPct = 0;
      if (entry.w === 0) {
        masteryPct = 0;
      } else if (entry.completed) {
        masteryPct = Math.max(74, Math.min(98, Math.round(accuracyPct + (entry.idx % 2 === 0 ? 8 : 0))));
      } else {
        const remIdx = entry.idx - completedCount;
        masteryPct =
          remIdx === 0
            ? Math.min(66, Math.max(44, Math.round(accuracyPct * 0.72)))
            : Math.min(36, Math.max(18, Math.round(accuracyPct * 0.42)));
      }

      allRows.push({
        chapterId: entry.chapterId,
        chapterName: entry.chapterName,
        subjectId: subj.id,
        subjectName: stat.subject,
        shortSubject: stat.shortName,
        attempted: entry.attempted,
        correct: entry.correct,
        incorrect,
        accuracyPct,
        xpEarned: entry.xpEarned,
        masteryPct,
        masteryStatus: getMasteryStatus(masteryPct),
        completed: entry.completed,
      });
    }
  }

  return allRows;
}

export const SAMPLE_GAMIFICATION_DATA = {
  isSampleData: true as const,
  level: {
    currentLevel: SAMPLE_CURRENT_TIER.level,
    currentLevelName: SAMPLE_CURRENT_TIER.name,
    totalXp: SAMPLE_TOTAL_XP,
    xpToday: 180,
    startingXp: SAMPLE_CURRENT_TIER.minXp,
    nextLevelLabel: SAMPLE_NEXT_TIER ? `Level ${SAMPLE_NEXT_TIER.level} — ${SAMPLE_NEXT_TIER.name}` : 'Maximum Level Reached',
    tierProgressPct: SAMPLE_TIER_PROGRESS_PCT,
    displayXpEarned: `${SAMPLE_TOTAL_XP.toLocaleString('en-IN')} XP earned`,
  },
  levelProgression: SAMPLE_LEVEL_PROGRESSION,
  activityStats: {
    answered: SAMPLE_ANSWERED, // 950
    correct: SAMPLE_CORRECT, // 785
    incorrect: SAMPLE_INCORRECT, // 165
    accuracyPct: SAMPLE_ACCURACY_PCT, // 82.63
    errorRatePct: SAMPLE_ERROR_RATE_PCT, // 17.37
    totalQuizzesAttempted: 45,
    quizzesCompleted: 42,
    totalExamsAttempted: 15,
    totalScoreMarks: 1245,
    totalPossibleMarks: 1500,
    overallScorePct: 83, // 1245 / 1500 = 83% exact
    averageScorePct: 84,
    sessionsLogged: 45,
    weeklyGoalHours: 10,
    weeklyStudiedHours: 23.83, // Sat-Fri sum = 1,430 min = 23h 50m (238% of 10h goal!)
    bestScorePct: 100,
    streakDays: 12,
    totalStudyMinutes: SAMPLE_TOTAL_STUDY_MINUTES, // 128 hours 45 minutes
    totalStudyTimeLabel: formatMinutesAsHoursMinutes(SAMPLE_TOTAL_STUDY_MINUTES),
    achievementsUnlocked: 9,
    totalAchievements: 9,
    allShowcaseAchievementsCount: SAMPLE_ACHIEVEMENTS.length, // 12
    completedChapters: SAMPLE_COMPLETED_CHAPTERS, // 42
    remainingChapters: SAMPLE_TOTAL_CHAPTERS - SAMPLE_COMPLETED_CHAPTERS, // 18
    totalChapters: SAMPLE_TOTAL_CHAPTERS, // 60
    subjectsCovered: SAMPLE_SUBJECT_ROWS.length, // 9
    learningProgressPct: SAMPLE_LEARNING_PROGRESS_PCT, // 70
  },
  insights: {
    strongestSubject: SAMPLE_STRONGEST_SUBJECT,
    needsPracticeSubject: SAMPLE_NEEDS_PRACTICE_SUBJECT,
  },
  subjectAccuracy: SAMPLE_SUBJECT_ROWS,
  weeklyXpActivity: SAMPLE_WEEKLY_XP,
  monthlyAnalytics: SAMPLE_MONTHLY_ANALYTICS,
  xpBreakdown: SAMPLE_XP_BREAKDOWN,
  xpBreakdownTotal: SAMPLE_TOTAL_XP,
  badgeProgress: SAMPLE_BADGE_PROGRESS,
  achievements: SAMPLE_ACHIEVEMENTS,
  leaderboards: SAMPLE_LEADERBOARDS,
  recentQuizzes: SAMPLE_RECENT_QUIZZES,
  recentExams: SAMPLE_RECENT_EXAMS,
  dailyGoals: [
    { id: 'sample-dg-1', title: 'Solve Algebra Quadratic Equations Practice Set 2.2', done: true },
    { id: 'sample-dg-2', title: 'Revise Science Part 1 Gravitation & Lens Formulas', done: true },
    { id: 'sample-dg-3', title: 'Complete 1 Marathi Samas & Grammar Timed Quiz', done: false },
  ],
  upcomingExams: [
    { id: 'sample-ex-1', title: 'SSC Algebra Prelim Paper I', subjectName: 'Mathematics Part 1', daysOffset: 6 },
    { id: 'sample-ex-2', title: 'SSC Science Part 1 Unit Test', subjectName: 'Science & Tech 1', daysOffset: 12 },
  ],
};

const SAMPLE_SESSION_SUBJECTS = [
  { subject: 'Geography', confidence: 4 as const },
  { subject: 'Science 1', confidence: 5 as const },
  { subject: 'Maths – Algebra', confidence: 4 as const },
  { subject: 'Science 2', confidence: 4 as const },
  { subject: 'English', confidence: 4 as const },
  { subject: 'Maths – Geometry', confidence: 4 as const },
  { subject: 'Maths – Algebra', confidence: 5 as const },
];

export function buildSampleStudySessions(daysAgoFn: (days: number) => string) {
  return SAMPLE_WEEKLY_XP.map((row, idx) => {
    const daysAgo = SAMPLE_WEEKLY_XP.length - 1 - idx; // 6 .. 0
    const meta = SAMPLE_SESSION_SUBJECTS[idx % SAMPLE_SESSION_SUBJECTS.length];
    return {
      id: `sample-session-${idx + 1}`,
      date: daysAgoFn(daysAgo),
      subject: meta.subject,
      minutes: row.studyMinutes,
      confidence: meta.confidence,
      createdAt: 1765000000000 + idx * 1000,
    };
  });
}

