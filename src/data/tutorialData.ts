export type AppTabId =
  | 'dashboard'
  | 'subjects'
  | 'papers'
  | 'tutorials'
  | 'test'
  | 'challenges'
  | 'achievements'
  | 'analytics'
  | 'updates'
  | 'help'
  | 'sample-details'
  | 'admin';

export type MiniTourId = 'subjects' | 'papers' | 'tutorials' | 'test' | 'progress' | 'tutor';

export interface TourStepConfig {
  id: string;
  tab: AppTabId;
  selector: string;
  title: string;
  description: string;
  instruction?: string;
  moduleId?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  prepareAction?: 'open-tutor' | 'close-tutor';
}

export interface TutorialLibraryModule {
  id: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  tourType: 'full' | 'mini';
  miniTourId?: MiniTourId;
  targetTab: AppTabId;
  animationTheme: 'dashboard' | 'subjects' | 'papers' | 'videos' | 'ai' | 'exam' | 'progress';
  stepsSummary: string[];
}

export const FULL_WEBSITE_TOUR_STEPS: TourStepConfig[] = [
  {
    id: 'step-hero',
    tab: 'dashboard',
    selector: '[data-tour="hero-overview"]',
    title: 'Welcome to StudySprint SSC',
    description:
      'Your complete Maharashtra Class 10 study planner. Track study hours, quizzes, scores, XP, and board readiness from one dashboard.',
    side: 'bottom',
  },
  {
    id: 'step-dashboard',
    tab: 'dashboard',
    selector: '[data-tour="study-dashboard"]',
    title: 'Filled SAMPLE DATA & Separate Live Progress',
    description:
      'Explore all 12 filled SAMPLE DATA cards right at the top. Your personal browser activity stays separate and starts cleanly at zero.',
    side: 'top',
  },
  {
    id: 'step-subjects',
    tab: 'subjects',
    selector: 'main',
    title: 'All 9 SSC Subjects',
    description:
      'Browse English, Marathi, Hindi, Algebra, Geometry, Science 1 & 2, History & Political Science, and Geography with chapter completion checkboxes.',
    side: 'bottom',
  },
  {
    id: 'step-papers',
    tab: 'papers',
    selector: 'main',
    title: 'Sample Papers & Question Bank',
    description:
      'Filter board-style sample papers by subject, review solutions, or launch a timed mock exam directly from any paper.',
    side: 'bottom',
  },
  {
    id: 'step-test',
    tab: 'test',
    selector: 'main',
    title: 'Timed Practice Tests',
    description:
      'Solve MCQs under real exam timers. Completing tests automatically updates your live score, XP, level, and achievements.',
    side: 'bottom',
  },
  {
    id: 'step-challenges',
    tab: 'challenges',
    selector: 'main',
    title: 'Daily Quiz & Challenges Arena',
    description:
      'Attempt daily quizzes, brain challenges, maths speed sprints, and open Quiz Battles with zero login required.',
    side: 'bottom',
  },
  {
    id: 'step-theme',
    tab: 'dashboard',
    selector: '[data-tour="theme-settings"]',
    title: 'Theme & Navigation Controls',
    description:
      'No login or password is required. Switch Dark/Light themes or open Help & Tutorials anytime.',
    side: 'bottom',
    align: 'end',
  },
];

export const MINI_TOURS: Record<MiniTourId, { moduleId: string; steps: TourStepConfig[] }> = {
  subjects: {
    moduleId: 'mod-subjects',
    steps: [
      {
        id: 'mini-subj-1',
        tab: 'subjects',
        selector: 'main',
        title: 'Explore Chapters',
        description: 'Select any SSC subject and check off chapters as you finish them to boost Learning Progress and XP.',
        instruction: 'Tip: Toggle checkboxes next to completed chapters to update your live progress.',
        moduleId: 'mod-subjects',
        side: 'bottom',
      },
    ],
  },
  papers: {
    moduleId: 'mod-papers',
    steps: [
      {
        id: 'mini-paper-1',
        tab: 'papers',
        selector: 'main',
        title: 'Practice Sample Papers',
        description: 'Filter by subject, inspect solutions, or start a timed mock exam.',
        instruction: 'Tip: Open any paper card to review questions and answers.',
        moduleId: 'mod-papers',
        side: 'bottom',
      },
    ],
  },
  tutorials: {
    moduleId: 'mod-videos',
    steps: [
      {
        id: 'mini-tut-1',
        tab: 'tutorials',
        selector: 'main',
        title: 'Video Revision Library',
        description: 'Watch curated chapter revisions, mark videos complete, and save favorites.',
        moduleId: 'mod-videos',
        side: 'bottom',
      },
    ],
  },
  test: {
    moduleId: 'mod-test',
    steps: [
      {
        id: 'mini-test-1',
        tab: 'test',
        selector: 'main',
        title: 'Timed Exam Mode',
        description: 'Attempt chapter or mixed tests. Your live score and XP save locally right after submission.',
        moduleId: 'mod-test',
        side: 'bottom',
      },
    ],
  },
  progress: {
    moduleId: 'mod-progress',
    steps: [
      {
        id: 'mini-prog-1',
        tab: 'dashboard',
        selector: '[data-tour="study-dashboard"]',
        title: 'Track Genuine Activity',
        description: 'Log study sessions to update your real browser-saved totals separately from SAMPLE DATA.',
        moduleId: 'mod-progress',
        side: 'top',
      },
    ],
  },
  tutor: {
    moduleId: 'mod-full',
    steps: [
      {
        id: 'mini-tutor-1',
        tab: 'dashboard',
        selector: 'main',
        title: 'SSC AI Tutor — Weekly Progress Guide',
        description: 'Tap any predefined question inside SSC AI Tutor for instant answers based on your weekly study progress in English, Marathi, or Hindi.',
        moduleId: 'mod-full',
        side: 'bottom',
        prepareAction: 'open-tutor',
      },
    ],
  },
};

export const TUTORIAL_LIBRARY_MODULES: TutorialLibraryModule[] = [
  {
    id: 'mod-full',
    title: 'Complete Website Walkthrough',
    subtitle: 'Step-by-step guided tour across dashboard, subjects, tests, and challenges.',
    durationLabel: '2 min tour',
    tourType: 'full',
    targetTab: 'dashboard',
    animationTheme: 'dashboard',
    stepsSummary: [
      'Explore all 12 filled SAMPLE DATA cards',
      'Toggle Dark/Light theme with zero login required',
      'Navigate all 9 SSC subjects quickly',
    ],
  },
  {
    id: 'mod-subjects',
    title: 'Using SSC Subjects & Chapters',
    subtitle: 'Track syllabus progress across English, Marathi, Hindi, Maths, Science & Social Studies.',
    durationLabel: '1 min guide',
    tourType: 'mini',
    miniTourId: 'subjects',
    targetTab: 'subjects',
    animationTheme: 'subjects',
    stepsSummary: ['Switch between English and Marathi notes', 'Mark completed chapters to earn XP'],
  },
  {
    id: 'mod-papers',
    title: 'Sample Papers & Question Bank',
    subtitle: 'Find board-pattern papers and jump straight into timed mock exams.',
    durationLabel: '1 min guide',
    tourType: 'mini',
    miniTourId: 'papers',
    targetTab: 'papers',
    animationTheme: 'papers',
    stepsSummary: ['Filter papers by subject', 'Launch timed mock exams in one click'],
  },
  {
    id: 'mod-videos',
    title: 'Video Tutorials Library',
    subtitle: 'Bookmark and track chapter revision videos.',
    durationLabel: '1 min guide',
    tourType: 'mini',
    miniTourId: 'tutorials',
    targetTab: 'tutorials',
    animationTheme: 'videos',
    stepsSummary: ['Mark videos watched', 'Favorite important one-shot revisions'],
  },
  {
    id: 'mod-test',
    title: 'Timed Practice Tests',
    subtitle: 'Simulate exam pressure and auto-update score statistics.',
    durationLabel: '1 min guide',
    tourType: 'mini',
    miniTourId: 'test',
    targetTab: 'test',
    animationTheme: 'exam',
    stepsSummary: ['Attempt chapter tests', 'Review detailed explanations after submitting'],
  },
  {
    id: 'mod-progress',
    title: 'Progress & Smart Alerts',
    subtitle: 'Log real sessions to track hours, minutes, and weakest subjects.',
    durationLabel: '1 min guide',
    tourType: 'mini',
    miniTourId: 'progress',
    targetTab: 'dashboard',
    animationTheme: 'progress',
    stepsSummary: ['Log study sessions with confidence ratings', 'Monitor weekly goals and streak badges'],
  },
];

export const COMING_SOON_FEATURES = [
  {
    id: 'cs-voice',
    title: 'Voice-Guided Oral Exam Prep',
    status: 'Planned',
    description: 'Practice Marathi, Hindi, and English viva questions with audio feedback.',
    currentAlternative: 'Available now: Use the floating SSC AI Tutor for written oral-exam prompts.',
  },
  {
    id: 'cs-ocr',
    title: 'Handwritten Answer Sheet Grading',
    status: 'Planned',
    description: 'Upload photos of solved Geometry proofs for step-wise mark suggestions.',
    currentAlternative: 'Available now: Attempt timed MCQs and review detailed step-by-step solutions.',
  },
];

export function getFullWebsiteTourSteps(demoDataEnabled: boolean): TourStepConfig[] {
  if (demoDataEnabled) return FULL_WEBSITE_TOUR_STEPS;
  return FULL_WEBSITE_TOUR_STEPS.map((step) =>
    step.id === 'step-dashboard'
      ? {
          ...step,
          title: 'Your Live Student Dashboard',
          description:
            'Track your genuine browser-saved study time, quizzes, exams, scores, XP, level, and completed chapters starting cleanly from zero.',
        }
      : step
  );
}

export function getMiniTours(
  demoDataEnabled: boolean
): Record<MiniTourId, { moduleId: string; steps: TourStepConfig[] }> {
  if (demoDataEnabled) return MINI_TOURS;
  return {
    ...MINI_TOURS,
    progress: {
      ...MINI_TOURS.progress,
      steps: MINI_TOURS.progress.steps.map((step) =>
        step.id === 'mini-prog-1'
          ? {
              ...step,
              description:
                'Log study sessions and complete quizzes or tests to update your genuine browser-saved totals.',
            }
          : step
      ),
    },
  };
}

export function getTutorialLibraryModules(demoDataEnabled: boolean): TutorialLibraryModule[] {
  if (demoDataEnabled) return TUTORIAL_LIBRARY_MODULES;
  return TUTORIAL_LIBRARY_MODULES.map((mod) =>
    mod.id === 'mod-full'
      ? {
          ...mod,
          stepsSummary: [
            'Track your genuine study hours, quizzes, and XP',
            'Toggle Dark/Light theme with zero login required',
            'Navigate all 9 SSC subjects quickly',
          ],
        }
      : mod
  );
}

