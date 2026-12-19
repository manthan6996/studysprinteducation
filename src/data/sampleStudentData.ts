import type { SscSubjectId } from '../types/ssc';

export interface SampleSubjectPerformance {
  subjectId: SscSubjectId;
  subjectName: string;
  shortName: string;
  marksObtained: number;
  totalMarks: number;
  percentage: number;
  chaptersCompleted: number;
  totalChapters: number;
  quizAttempts: number;
  averageQuizScore: number;
  learningProgressPct: number;
  strongTopics: string[];
  weakTopics: string[];
}

export interface SampleDailyStudyEntry {
  id: string;
  dateLabel: string;
  dayLabel: string;
  hours: number;
  minutes: number;
  subjectsLabel: string;
  focusNote: string;
}

export interface SampleWeeklyActivityPoint {
  day: string;
  hours: number;
  quizzes: number;
  xp: number;
}

export interface SampleMonthlyActivityPoint {
  month: string;
  hours: number;
  progressPct: number;
  quizzesCompleted: number;
  avgScorePct: number;
}

export interface SampleQuizAccuracyPoint {
  label: string;
  accuracyPct: number;
  correct: number;
  incorrect: number;
}

export interface SampleChapterCompletionChartPoint {
  subject: string;
  completed: number;
  remaining: number;
  total: number;
}

export interface SampleChapterCompletionItem {
  id: string;
  completedDate: string;
  subjectName: string;
  chapterTitle: string;
  masteryScorePct: number;
}

export interface SampleQuizQuestionReview {
  number: number;
  question: string;
  options: [string, string, string, string];
  userAnswerIndex: number | null;
  correctAnswerIndex: number;
  explanation: string;
}

export interface SampleDetailedQuizResult {
  id: string;
  title: string;
  subjectId: SscSubjectId;
  subjectName: string;
  chapterName: string;
  dateLabel: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  marksObtained: number;
  totalMarks: number;
  percentage: number;
  timeTakenLabel: string;
  xpEarned: number;
  questions: SampleQuizQuestionReview[];
}

export interface SampleStudentDetailsData {
  isSampleData: true;
  overallPerformance: {
    totalStudyHours: number;
    totalStudyMinutes: number;
    sessionsLogged: number;
    weeklyGoalHours: number;
    weeklyStudiedHours: number;
    totalQuestionsAnswered: number;
    totalScoreMarks: number;
    totalPossibleMarks: number;
    overallPercentage: number;
    completedChapters: number;
    remainingChapters: number;
    totalChapters: number;
    subjectsCovered: number;
    learningProgressPct: number;
    totalQuizzesAttempted: number;
    quizzesCompleted: number;
    examsAttempted: number;
    averageMarksPct: number;
    correctAnswers: number;
    incorrectAnswers: number;
    accuracyPct: number;
    errorRatePct: number;
    bestQuizScore: number;
    totalXpEarned: number;
    xpToday: number;
    currentLevel: number;
    currentLevelName: string;
    totalAchievementsUnlocked: number;
    totalAchievementsAvailable: number;
  };
  subjectPerformance: SampleSubjectPerformance[];
  studyActivity: {
    dailyStudyTime: SampleDailyStudyEntry[];
    weeklyStudyActivity: SampleWeeklyActivityPoint[];
    monthlyStudyActivity: SampleMonthlyActivityPoint[];
    quizAccuracyTrend: SampleQuizAccuracyPoint[];
    chapterCompletionBySubject: SampleChapterCompletionChartPoint[];
    quizBreakdown: {
      completedQuizzes: number;
      totalQuestions: number;
      correctAnswers: number;
      incorrectAnswers: number;
      unansweredQuestions: number;
      accuracyPct: number;
    };
    chapterCompletionHistory: SampleChapterCompletionItem[];
  };
  detailedQuizResults: SampleDetailedQuizResult[];
}

export const SAMPLE_STUDENT_DETAILS: SampleStudentDetailsData = {
  isSampleData: true,
  overallPerformance: {
    totalStudyHours: 128,
    totalStudyMinutes: 45,
    sessionsLogged: 45,
    weeklyGoalHours: 10,
    weeklyStudiedHours: 23.83,
    totalQuestionsAnswered: 950,
    totalScoreMarks: 1245,
    totalPossibleMarks: 1500,
    overallPercentage: 83,
    completedChapters: 42,
    remainingChapters: 18,
    totalChapters: 60,
    subjectsCovered: 9,
    learningProgressPct: 70,
    totalQuizzesAttempted: 45,
    quizzesCompleted: 42,
    examsAttempted: 15,
    averageMarksPct: 84,
    correctAnswers: 785,
    incorrectAnswers: 165,
    accuracyPct: 82.63,
    errorRatePct: 17.37,
    bestQuizScore: 100,
    totalXpEarned: 3250,
    xpToday: 180,
    currentLevel: 6,
    currentLevelName: 'Expert',
    totalAchievementsUnlocked: 9,
    totalAchievementsAvailable: 9,
  },
  subjectPerformance: [
    {
      subjectId: 'english',
      subjectName: 'English',
      shortName: 'English',
      marksObtained: 82,
      totalMarks: 100,
      percentage: 82,
      chaptersCompleted: 5,
      totalChapters: 7,
      quizAttempts: 5,
      averageQuizScore: 82,
      learningProgressPct: 71,
      strongTopics: ['Unseen Passage Comprehension', 'Formal Letter Writing', 'Poetic Devices'],
      weakTopics: ['Synthesis of Sentences', 'Speech Drafting'],
    },
    {
      subjectId: 'marathi',
      subjectName: 'Marathi',
      shortName: 'Marathi',
      marksObtained: 88,
      totalMarks: 100,
      percentage: 88,
      chaptersCompleted: 5,
      totalChapters: 6,
      quizAttempts: 5,
      averageQuizScore: 88,
      learningProgressPct: 83,
      strongTopics: ['Stulvachan Extracts', 'Samas & Prayog', 'Vakyarupantar'],
      weakTopics: ['Vruttas & Alankar', 'Nibandh Lekhan'],
    },
    {
      subjectId: 'hindi',
      subjectName: 'Hindi',
      shortName: 'Hindi',
      marksObtained: 78,
      totalMarks: 100,
      percentage: 78,
      chaptersCompleted: 4,
      totalChapters: 7,
      quizAttempts: 4,
      averageQuizScore: 78,
      learningProgressPct: 57,
      strongTopics: ['Gadya Aakalan', 'Muhavare & Vakya Shuddhi', 'Padyansh Bhavarth'],
      weakTopics: ['Sandhi Viched Rules', 'Vigyapan Lekhan'],
    },
    {
      subjectId: 'maths-1',
      subjectName: 'Algebra',
      shortName: 'Algebra',
      marksObtained: 80,
      totalMarks: 100,
      percentage: 80,
      chaptersCompleted: 5,
      totalChapters: 7,
      quizAttempts: 5,
      averageQuizScore: 80,
      learningProgressPct: 71,
      strongTopics: ['Linear Equations (Cramer’s Rule)', 'Quadratic Equations', 'Arithmetic Progression'],
      weakTopics: ['GST & Shares Word Problems'],
    },
    {
      subjectId: 'maths-2',
      subjectName: 'Geometry',
      shortName: 'Geometry',
      marksObtained: 80,
      totalMarks: 100,
      percentage: 80,
      chaptersCompleted: 4,
      totalChapters: 7,
      quizAttempts: 4,
      averageQuizScore: 80,
      learningProgressPct: 57,
      strongTopics: ['Pythagoras Theorem', 'Similarity of Triangles', 'Cyclic Quadrilateral'],
      weakTopics: ['Tangent-Secant Construction Steps'],
    },
    {
      subjectId: 'science-1',
      subjectName: 'Science Part 1',
      shortName: 'Science 1',
      marksObtained: 86,
      totalMarks: 100,
      percentage: 86,
      chaptersCompleted: 6,
      totalChapters: 7,
      quizAttempts: 5,
      averageQuizScore: 86,
      learningProgressPct: 86,
      strongTopics: ['Gravitation Numericals', 'Refraction of Light & Lenses', 'Periodic Classification'],
      weakTopics: ['Carbon Compounds IUPAC Nomenclature'],
    },
    {
      subjectId: 'science-2',
      subjectName: 'Science Part 2',
      shortName: 'Science 2',
      marksObtained: 84,
      totalMarks: 100,
      percentage: 84,
      chaptersCompleted: 5,
      totalChapters: 7,
      quizAttempts: 5,
      averageQuizScore: 84,
      learningProgressPct: 71,
      strongTopics: ['Heredity and Evolution', 'Life Processes (Mitosis/Meiosis)', 'Disaster Management'],
      weakTopics: ['Animal Classification Phyla Traits'],
    },
    {
      subjectId: 'history-polsci',
      subjectName: 'History & Political Science',
      shortName: 'History',
      marksObtained: 85,
      totalMarks: 100,
      percentage: 85,
      chaptersCompleted: 4,
      totalChapters: 6,
      quizAttempts: 4,
      averageQuizScore: 85,
      learningProgressPct: 67,
      strongTopics: ['Historiography Traditions', 'Applied History', 'Electoral Process'],
      weakTopics: ['Mass Media Chronology Dates'],
    },
    {
      subjectId: 'geography',
      subjectName: 'Geography',
      shortName: 'Geography',
      marksObtained: 80,
      totalMarks: 100,
      percentage: 80,
      chaptersCompleted: 4,
      totalChapters: 6,
      quizAttempts: 5,
      averageQuizScore: 80,
      learningProgressPct: 67,
      strongTopics: ['India & Brazil Physiography', 'Climate Comparison Graphs', 'Field Visit Precautions'],
      weakTopics: ['Brazil Population Density Map Plotting'],
    },
  ],
  studyActivity: {
    dailyStudyTime: [
      { id: 'day-7', dateLabel: '18 Dec', dayLabel: 'Fri', hours: 4.25, minutes: 255, subjectsLabel: 'Algebra · Science Part 1', focusNote: 'Quadratic Equations revision & Gravitation mock quiz' },
      { id: 'day-6', dateLabel: '17 Dec', dayLabel: 'Thu', hours: 3.4, minutes: 205, subjectsLabel: 'Geometry · Geography', focusNote: 'Circle theorem proofs and India-Brazil drainage maps' },
      { id: 'day-5', dateLabel: '16 Dec', dayLabel: 'Wed', hours: 3.75, minutes: 225, subjectsLabel: 'English · Marathi', focusNote: 'Poetry appreciation and Marathi Samas drills' },
      { id: 'day-4', dateLabel: '15 Dec', dayLabel: 'Tue', hours: 2.9, minutes: 175, subjectsLabel: 'Science Part 2 · History', focusNote: 'Cell division diagrams & Electoral Process notes' },
      { id: 'day-3', dateLabel: '14 Dec', dayLabel: 'Mon', hours: 3.5, minutes: 210, subjectsLabel: 'Algebra · Hindi', focusNote: 'Arithmetic Progression word problems & Gadya Aakalan' },
      { id: 'day-2', dateLabel: '13 Dec', dayLabel: 'Sun', hours: 2.75, minutes: 165, subjectsLabel: 'Science Part 1 · Geometry', focusNote: 'Lens ray diagrams and Similarity theorems' },
      { id: 'day-1', dateLabel: '12 Dec', dayLabel: 'Sat', hours: 3.25, minutes: 195, subjectsLabel: 'Geography · English', focusNote: 'Climate graphs & formal letter writing format' },
    ],
    weeklyStudyActivity: [
      { day: 'Sat', hours: 3.25, quizzes: 5, xp: 420 },
      { day: 'Sun', hours: 2.75, quizzes: 4, xp: 350 },
      { day: 'Mon', hours: 3.5, quizzes: 6, xp: 480 },
      { day: 'Tue', hours: 2.9, quizzes: 5, xp: 390 },
      { day: 'Wed', hours: 3.75, quizzes: 7, xp: 520 },
      { day: 'Thu', hours: 3.4, quizzes: 6, xp: 460 },
      { day: 'Fri', hours: 4.25, quizzes: 9, xp: 630 },
    ],
    monthlyStudyActivity: [
      { month: 'Sep', hours: 22.5, progressPct: 18, quizzesCompleted: 8, avgScorePct: 79 },
      { month: 'Oct', hours: 29.0, progressPct: 37, quizzesCompleted: 10, avgScorePct: 82 },
      { month: 'Nov', hours: 36.25, progressPct: 55, quizzesCompleted: 11, avgScorePct: 85 },
      { month: 'Dec', hours: 41.0, progressPct: 70, quizzesCompleted: 13, avgScorePct: 88 },
    ],
    quizAccuracyTrend: [
      { label: 'Hindi', accuracyPct: 78, correct: 78, incorrect: 22 },
      { label: 'Algebra', accuracyPct: 80, correct: 88, incorrect: 22 },
      { label: 'Geometry', accuracyPct: 80, correct: 80, incorrect: 20 },
      { label: 'Geography', accuracyPct: 80, correct: 96, incorrect: 24 },
      { label: 'English', accuracyPct: 82, correct: 82, incorrect: 18 },
      { label: 'Science 2', accuracyPct: 84, correct: 84, incorrect: 16 },
      { label: 'History', accuracyPct: 85.45, correct: 94, incorrect: 16 },
      { label: 'Science 1', accuracyPct: 86.36, correct: 95, incorrect: 15 },
      { label: 'Marathi', accuracyPct: 88, correct: 88, incorrect: 12 },
    ],
    chapterCompletionBySubject: [
      { subject: 'English', completed: 5, remaining: 2, total: 7 },
      { subject: 'Marathi', completed: 5, remaining: 1, total: 6 },
      { subject: 'Hindi', completed: 4, remaining: 3, total: 7 },
      { subject: 'Algebra', completed: 5, remaining: 2, total: 7 },
      { subject: 'Geometry', completed: 4, remaining: 3, total: 7 },
      { subject: 'Science 1', completed: 6, remaining: 1, total: 7 },
      { subject: 'Science 2', completed: 5, remaining: 2, total: 7 },
      { subject: 'History', completed: 4, remaining: 2, total: 6 },
      { subject: 'Geography', completed: 4, remaining: 2, total: 6 },
    ],
    quizBreakdown: {
      completedQuizzes: 42,
      totalQuestions: 950,
      correctAnswers: 785,
      incorrectAnswers: 165,
      unansweredQuestions: 0,
      accuracyPct: 82.63,
    },
    chapterCompletionHistory: [
      { id: 'ch-hist-1', completedDate: '18 Dec 2026', subjectName: 'Algebra', chapterTitle: 'Ch. 3 — Arithmetic Progression', masteryScorePct: 92 },
      { id: 'ch-hist-2', completedDate: '17 Dec 2026', subjectName: 'Science Part 1', chapterTitle: 'Ch. 7 — Lenses & Optical Instruments', masteryScorePct: 90 },
      { id: 'ch-hist-3', completedDate: '15 Dec 2026', subjectName: 'Geography', chapterTitle: 'Ch. 3 — Physiography and Drainage', masteryScorePct: 86 },
      { id: 'ch-hist-4', completedDate: '13 Dec 2026', subjectName: 'Marathi', chapterTitle: 'उपास (पु. ल. देशपांडे)', masteryScorePct: 91 },
      { id: 'ch-hist-5', completedDate: '11 Dec 2026', subjectName: 'History & Political Science', chapterTitle: 'Pol. Sci. Ch. 2 — The Electoral Process', masteryScorePct: 85 },
      { id: 'ch-hist-6', completedDate: '09 Dec 2026', subjectName: 'Science Part 2', chapterTitle: 'Ch. 2 — Life Processes in Living Organisms Part 1', masteryScorePct: 84 },
      { id: 'ch-hist-7', completedDate: '07 Dec 2026', subjectName: 'English', chapterTitle: 'Unit 2.3 — Connecting the Dots', masteryScorePct: 82 },
      { id: 'ch-hist-8', completedDate: '05 Dec 2026', subjectName: 'Geometry', chapterTitle: 'Ch. 3 — Circle', masteryScorePct: 80 },
    ],
  },
  detailedQuizResults: [
    {
      id: 'sample-quiz-1',
      title: 'Gravitation & Lenses Rapid Quiz',
      subjectId: 'science-1',
      subjectName: 'Science Part 1',
      chapterName: 'Ch. 1 Gravitation & Ch. 7 Lenses',
      dateLabel: '18 Dec 2026',
      totalQuestions: 20,
      correctAnswers: 19,
      incorrectAnswers: 1,
      unansweredQuestions: 0,
      marksObtained: 38,
      totalMarks: 40,
      percentage: 95,
      timeTakenLabel: '12m 15s',
      xpEarned: 190,
      questions: [
        { number: 1, question: 'What is the SI unit of G?', options: ['N·m²/kg²', 'N·kg²/m²', 'm/s²', 'kg·m/s'], userAnswerIndex: 0, correctAnswerIndex: 0, explanation: 'G = Fd² / (m₁m₂), giving N·m²/kg².' },
      ],
    },
    {
      id: 'sample-quiz-2',
      title: 'Quadratic Equations Mastery Drill',
      subjectId: 'maths-1',
      subjectName: 'Algebra',
      chapterName: 'Ch. 2 Quadratic Equations',
      dateLabel: '17 Dec 2026',
      totalQuestions: 20,
      correctAnswers: 17,
      incorrectAnswers: 3,
      unansweredQuestions: 0,
      marksObtained: 34,
      totalMarks: 40,
      percentage: 85,
      timeTakenLabel: '13m 40s',
      xpEarned: 170,
      questions: [
        { number: 1, question: 'Find the discriminant Δ of x² + 6x + 9 = 0.', options: ['0', '36', '72', '-36'], userAnswerIndex: 0, correctAnswerIndex: 0, explanation: 'Δ = b² − 4ac = 36 − 36 = 0.' },
      ],
    },
    {
      id: 'sample-quiz-3',
      title: 'Marathi Samas & Prayog Check',
      subjectId: 'marathi',
      subjectName: 'Marathi',
      chapterName: 'व्याकरण: समास व प्रयोग',
      dateLabel: '16 Dec 2026',
      totalQuestions: 15,
      correctAnswers: 15,
      incorrectAnswers: 0,
      unansweredQuestions: 0,
      marksObtained: 30,
      totalMarks: 30,
      percentage: 100,
      timeTakenLabel: '09m 20s',
      xpEarned: 175,
      questions: [
        { number: 1, question: '‘आई-वडील’ या शब्दाचा समास ओळखा.', options: ['तत्पुरुष', 'द्वंद्व', 'अव्ययीभाव', 'बहुव्रीही'], userAnswerIndex: 1, correctAnswerIndex: 1, explanation: '‘आई आणि वडील’ असा विग्रह होत असल्याने हा द्वंद्व समास आहे.' },
      ],
    },
    {
      id: 'sample-quiz-4',
      title: 'India & Brazil Drainage Quiz',
      subjectId: 'geography',
      subjectName: 'Geography',
      chapterName: 'Ch. 3 Physiography and Drainage',
      dateLabel: '15 Dec 2026',
      totalQuestions: 20,
      correctAnswers: 16,
      incorrectAnswers: 4,
      unansweredQuestions: 0,
      marksObtained: 32,
      totalMarks: 40,
      percentage: 80,
      timeTakenLabel: '11m 50s',
      xpEarned: 160,
      questions: [
        { number: 1, question: 'Which winds bring maximum rain to the Konkan coast?', options: ['North-East', 'South-West Monsoon', 'Westerlies', 'Polar'], userAnswerIndex: 1, correctAnswerIndex: 1, explanation: 'South-West Monsoon winds hit the Sahyadri mountains causing heavy rain.' },
      ],
    },
    {
      id: 'sample-quiz-5',
      title: 'Historiography & Electoral Process',
      subjectId: 'history-polsci',
      subjectName: 'History & Political Science',
      chapterName: 'History Ch. 1 & Pol. Sci. Ch. 2',
      dateLabel: '14 Dec 2026',
      totalQuestions: 20,
      correctAnswers: 18,
      incorrectAnswers: 2,
      unansweredQuestions: 0,
      marksObtained: 36,
      totalMarks: 40,
      percentage: 90,
      timeTakenLabel: '12m 05s',
      xpEarned: 180,
      questions: [
        { number: 1, question: 'Who is the founder of modern historiography?', options: ['Herodotus', 'Descartes', 'Voltaire', 'Hegel'], userAnswerIndex: 2, correctAnswerIndex: 2, explanation: 'Voltaire highlighted society, economy, and culture alongside dates.' },
      ],
    },
    {
      id: 'sample-quiz-6',
      title: 'Heredity & Cell Division MCQs',
      subjectId: 'science-2',
      subjectName: 'Science Part 2',
      chapterName: 'Ch. 1 Heredity & Ch. 2 Life Processes',
      dateLabel: '13 Dec 2026',
      totalQuestions: 15,
      correctAnswers: 13,
      incorrectAnswers: 2,
      unansweredQuestions: 0,
      marksObtained: 26,
      totalMarks: 30,
      percentage: 87,
      timeTakenLabel: '10m 15s',
      xpEarned: 130,
      questions: [
        { number: 1, question: 'ATP molecules produced per glucose in aerobic respiration:', options: ['2 ATP', '18 ATP', '38 ATP', '4 ATP'], userAnswerIndex: 2, correctAnswerIndex: 2, explanation: 'Glycolysis, Krebs cycle, and ETC yield 38 ATP.' },
      ],
    },
    {
      id: 'sample-quiz-7',
      title: 'Circle & Cyclic Quadrilateral Quiz',
      subjectId: 'maths-2',
      subjectName: 'Geometry',
      chapterName: 'Ch. 3 Circle',
      dateLabel: '12 Dec 2026',
      totalQuestions: 20,
      correctAnswers: 16,
      incorrectAnswers: 4,
      unansweredQuestions: 0,
      marksObtained: 32,
      totalMarks: 40,
      percentage: 80,
      timeTakenLabel: '14m 10s',
      xpEarned: 160,
      questions: [
        { number: 1, question: 'If ΔABC ~ ΔPQR and AB : PQ = 3 : 5, area ratio is:', options: ['3 : 5', '9 : 25', '6 : 10', '27 : 125'], userAnswerIndex: 1, correctAnswerIndex: 1, explanation: 'Area ratio equals square of side ratio: 9 : 25.' },
      ],
    },
    {
      id: 'sample-quiz-8',
      title: 'Figures of Speech & Grammar',
      subjectId: 'english',
      subjectName: 'English',
      chapterName: 'Unit 2 Grammar & Poetic Devices',
      dateLabel: '11 Dec 2026',
      totalQuestions: 15,
      correctAnswers: 13,
      incorrectAnswers: 2,
      unansweredQuestions: 0,
      marksObtained: 26,
      totalMarks: 30,
      percentage: 87,
      timeTakenLabel: '09m 55s',
      xpEarned: 130,
      questions: [
        { number: 1, question: 'Figure of speech in "The waves danced happily."', options: ['Simile', 'Personification', 'Alliteration', 'Oxymoron'], userAnswerIndex: 1, correctAnswerIndex: 1, explanation: 'Inanimate waves are given human action: Personification.' },
      ],
    },
    {
      id: 'sample-quiz-9',
      title: 'Hindi Muhavare & Gadya Aakalan',
      subjectId: 'hindi',
      subjectName: 'Hindi',
      chapterName: 'गद्य आकलन व मुहावरे',
      dateLabel: '10 Dec 2026',
      totalQuestions: 15,
      correctAnswers: 12,
      incorrectAnswers: 3,
      unansweredQuestions: 0,
      marksObtained: 24,
      totalMarks: 30,
      percentage: 80,
      timeTakenLabel: '10m 25s',
      xpEarned: 120,
      questions: [
        { number: 1, question: '‘नौ दो ग्यारह होना’ मुहावरे का अर्थ है:', options: ['गिनती करना', 'भाग जाना', 'एकत्र होना', 'हार मानना'], userAnswerIndex: 1, correctAnswerIndex: 1, explanation: 'अर्थ है तेजी से भाग जाना।' },
      ],
    },
    {
      id: 'sample-quiz-10',
      title: 'Mixed SSC 9-Subject Daily Quiz',
      subjectId: 'maths-1',
      subjectName: 'Algebra',
      chapterName: 'Mixed Board Revision',
      dateLabel: '09 Dec 2026',
      totalQuestions: 10,
      correctAnswers: 9,
      incorrectAnswers: 1,
      unansweredQuestions: 0,
      marksObtained: 18,
      totalMarks: 20,
      percentage: 90,
      timeTakenLabel: '06m 40s',
      xpEarned: 110,
      questions: [
        { number: 1, question: 'For 3x + 2y = 11 and 2x + 3y = 4, find x + y.', options: ['5', '3', '7', '15'], userAnswerIndex: 1, correctAnswerIndex: 1, explanation: 'Adding yields 5x + 5y = 15, so x + y = 3.' },
      ],
    },
  ],
};
