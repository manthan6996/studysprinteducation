export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';
export type StudyMedium = 'english' | 'marathi';
export type QuestionKind = 'mcq' | 'short' | 'long';

export type SscSubjectId =
  | 'english'
  | 'marathi'
  | 'hindi'
  | 'maths-1'
  | 'maths-2'
  | 'science-1'
  | 'science-2'
  | 'history-polsci'
  | 'geography';

export interface ChapterQA {
  question: string;
  answer: string;
  marks?: number;
}

export interface SscChapter {
  id: string;
  subjectId: SscSubjectId;
  number: number;
  title: string;
  titleMr: string;
  difficulty: DifficultyLevel;
  unit?: string;
  summary: string;
  summaryMr: string;
  keyPoints: string[];
  keyPointsMr: string[];
  textbookQA: ChapterQA[];
  importantQuestions: string[];
}

export interface SscSubject {
  id: SscSubjectId;
  name: string;
  nameMr: string;
  shortName: string;
  mediumNote: string;
  boardCode: string;
  totalMarks: number;
  writtenMarks: number;
  internalMarks: number;
  accentColor: string;
  description: string;
  chapters: SscChapter[];
}

export type QuestionCategoryTag = 'Important' | 'Application' | 'Conceptual' | 'Exam-Style';

export interface QuestionBankItem {
  id: string;
  subjectId: SscSubjectId;
  chapterId?: string;
  chapterTitle: string;
  difficulty: DifficultyLevel;
  kind: QuestionKind;
  marks: number;
  categoryTag?: QuestionCategoryTag;
  qualityReviewed?: boolean;
  question: string;
  options?: string[]; // 4 options when kind === 'mcq'
  correctOptionIndex?: number; // 0..3 when kind === 'mcq'
  solution: string;
}

export interface SamplePaper {
  id: string;
  title: string;
  subjectId: SscSubjectId;
  chapterId?: string;
  difficulty: DifficultyLevel;
  durationMinutes: number;
  totalMarks: number;
  yearLabel: string;
  description: string;
  pdfUrl?: string; // Optional server-uploaded PDF URL (/api/uploads/...)
  questionIds: string[];
  createdAt: number;
}

export interface VideoTutorial {
  id: string;
  subjectId: SscSubjectId;
  chapterId?: string;
  chapterTitle: string;
  title: string;
  youtubeUrl: string;
  youtubeId: string;
  duration: string;
  description: string;
  createdAt: number;
}

export interface DailyQuizItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  subjectLabel: string;
}

export type BrainChallengeCategory =
  | 'Mathematical Reasoning'
  | 'Logical Reasoning'
  | 'Science Puzzles'
  | 'English Vocabulary'
  | 'General Knowledge'
  | 'Memory Challenges'
  | 'Pattern Recognition'
  | 'Critical Thinking';

export interface BrainChallengeItem {
  id: string;
  category: BrainChallengeCategory;
  difficulty: DifficultyLevel;
  title: string;
  instructions: string;
  prompt: string;
  memorySequence?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export type DailyChallengeActivityType =
  | 'maths'
  | 'science'
  | 'language'
  | 'gk'
  | 'reasoning';

export interface DailyChallengeActivityItem {
  id: string;
  type: DailyChallengeActivityType;
  subjectLabel: string;
  title: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ScheduledDailyQuiz {
  dateKey: string;
  title: string;
  questionIds: string[];
}

export interface MysteryQuestionConfig {
  id: string;
  dateKey: string;
  subjectId: SscSubjectId;
  subjectLabel: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export type AchievementRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC';

export type AchievementId =
  | 'first-step'
  | 'first-chapter'
  | 'quick-learner'
  | 'maths-master'
  | 'science-explorer'
  | 'perfect-champion'
  | 'consistent-learner'
  | 'quiz-champion'
  | 'knowledge-master'
  | 'daily-hero'
  | 'chapter-scholar'
  | 'streak-7'
  | 'streak-15'
  | 'streak-30'
  | 'streak-50'
  | 'streak-100'
  | 'syllabus-legend';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  conditionLabel: string;
  targetValue: number;
  enabled: boolean;
  rarity?: AchievementRarity;
  xpReward?: number;
  category?: 'Getting Started' | 'Quizzes' | 'Mastery' | 'Streaks' | 'Daily Goals';
}

export interface DailyEducationalUpdates {
  dateLabel: string;
  wordOfTheDay: {
    word: string;
    partOfSpeech: string;
    pronunciation: string;
    meaning: string;
    marathiMeaning: string;
    example: string;
  };
  scienceFact: {
    title: string;
    detail: string;
    sscLink: string;
  };
  generalKnowledge: {
    title: string;
    detail: string;
  };
  studyTip: {
    title: string;
    detail: string;
  };
  currentAffairs: {
    id: string;
    title: string;
    summary: string;
    category: string;
    date: string;
  }[];
  dailyQuiz: DailyQuizItem[];
}

export interface PlatformAnnouncement {
  id: string;
  title: string;
  body: string;
  tag: 'Exam Alert' | 'Study Resource' | 'Platform Update';
  date: string;
  linkUrl?: string;
  linkLabel?: string;
}

export interface PlatformContent {
  subjects: SscSubject[];
  questions: QuestionBankItem[];
  samplePapers: SamplePaper[];
  tutorials: VideoTutorial[];
  dailyUpdates: DailyEducationalUpdates;
  announcements: PlatformAnnouncement[];
  scheduledDailyQuizzes?: ScheduledDailyQuiz[];
  dailyChallenges?: Record<string, DailyChallengeActivityItem[]>;
  mysteryQuestions?: MysteryQuestionConfig[];
  achievementDefinitions?: AchievementDefinition[];
  contentVersion?: number;
  updatedAt: number;
}

export interface StudentDailyGoal {
  id: string;
  title: string;
  subjectId?: SscSubjectId;
  done: boolean;
}

export interface UpcomingExamItem {
  id: string;
  title: string;
  subjectName: string;
  date: string; // YYYY-MM-DD
}

export interface XpTransaction {
  id: string;
  source:
    | 'mcq'
    | 'perfect-quiz'
    | 'daily-challenge'
    | 'chapter-test'
    | 'brain-challenge'
    | 'mystery-question'
    | 'speed-test'
    | 'achievement';
  label: string;
  amount: number;
  timestamp: number;
  dateKey: string;
}

export interface DailyQuizAttempt {
  id: string;
  dateKey: string;
  score: number;
  total: number;
  accuracyPct: number;
  timeSpentSeconds: number;
  xpEarned: number;
  rewardClaimed: boolean;
  answers: Record<string, number>;
  questionIds: string[];
  completedAt: number;
}

export interface DailyChallengeProgressRecord {
  dateKey: string;
  completedIndices: number[];
  selectedAnswers: Record<string, number>;
  correctIndices: number[];
  completedAll: boolean;
  rewardClaimed: boolean;
  completedAt?: number;
}

export interface MysteryAttemptRecord {
  dateKey: string;
  questionId: string;
  selectedIndex: number;
  correct: boolean;
  xpEarned: number;
  completedAt: number;
}

export interface BrainChallengeAttempt {
  id: string;
  questionId: string;
  category: BrainChallengeCategory;
  difficulty: DifficultyLevel;
  selectedIndex: number;
  correct: boolean;
  xpEarned: number;
  completedAt: number;
}

export interface SpeedTestAttempt {
  id: string;
  difficulty: DifficultyLevel;
  correctCount: number;
  incorrectCount: number;
  score: number;
  accuracyPct: number;
  timeTakenSeconds: number;
  xpEarned: number;
  completedAt: number;
}

export interface BadgeUnlockRecord {
  id: AchievementId;
  unlockedAt: number;
}

export interface SubjectPerformanceStat {
  answered: number;
  correct: number;
}

export interface SscStudentProgress {
  completedChapterIds: string[];
  completedVideoIds: string[];
  recentVideoIds: string[];
  favoriteVideoIds: string[];
  videoLastPosition: Record<string, number>; // timestamp watched
  dailyGoals: StudentDailyGoal[];
  upcomingExams: UpcomingExamItem[];
  testAttempts: {
    id: string;
    title: string;
    subjectId: string;
    score: number;
    total: number;
    percentage: number;
    completedAt: number;
  }[];
  dailyQuizAnswers?: Record<string, number>;
  // Gamification & Learning Analytics (Server-validated, Zero-start)
  totalXp?: number;
  xpTransactions?: XpTransaction[];
  xpRewardedQuestionIds?: string[];
  dailyQuizHistory?: DailyQuizAttempt[];
  dailyChallengeProgress?: Record<string, DailyChallengeProgressRecord>;
  mysteryAttempts?: Record<string, MysteryAttemptRecord>;
  brainChallengeHistory?: BrainChallengeAttempt[];
  brainRewardedIds?: string[];
  speedTestHistory?: SpeedTestAttempt[];
  speedTestBestScore?: number;
  activeDates?: string[];
  unlockedBadges?: BadgeUnlockRecord[];
  rewardedAchievementIds?: AchievementId[];
  subjectPerformance?: Record<string, SubjectPerformanceStat>;
  chapterPerformance?: Record<string, SubjectPerformanceStat>;
  leaderboardAnonymous?: boolean;
  schemaVersion?: number;
}

export interface StudentProfileSummary {
  id: string;
  name: string;
  email: string;
  createdAt: number;
}

export interface StudentLevelInfo {
  level: number;
  name: string;
  currentXp: number;
  minXpForLevel: number;
  nextLevelXp: number | null;
  progressPct: number;
}

export interface StudentStatsSummary {
  studyHours: number;
  totalStudyMinutes?: number;
  totalScore: number;
  totalPossibleScore?: number;
  completedChapters: number;
  totalChapters?: number;
  learningProgressPct: number;
  quizzesCompleted: number;
  examsAttempted: number;
  averageMarksPct: number;
  achievements: number;
  totalAchievementsAvailable?: number;
  totalXp: number;
  xpToday: number;
  level: StudentLevelInfo;
  streakDays: number;
  totalQuestionsAnswered: number;
  totalCorrectAnswers: number;
  totalIncorrectAnswers: number;
  accuracyPct: number;
  bestQuizScorePct: number;
}

export interface QuizBattleParticipant {
  studentId: string;
  displayName: string;
  joinedAt: number;
  submittedAt?: number;
  answers?: Record<string, number>;
  score?: number;
  total?: number;
  accuracyPct?: number;
  timeTakenSeconds?: number;
}

export interface QuizBattleRoom {
  code: string;
  subjectId: string;
  difficulty: DifficultyLevel;
  durationSeconds: number;
  questionIds: string[];
  createdAt: number;
  createdBy: string;
  status: 'waiting' | 'active' | 'completed';
  participants: QuizBattleParticipant[];
  winnerStudentId?: string;
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  isCurrentUser: boolean;
  totalXp: number;
  level: number;
  levelName: string;
  quizzesCompleted: number;
  accuracyPct: number;
  challengesCompleted: number;
  periodXp: number;
  rankDelta: number;
}
export interface OfficialBoardPortal {
  name: string;
  badge: string;
  url: string;
  description: string;
}
