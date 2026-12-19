import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookCheck,
  CalendarClock,
  CheckCircle2,
  Circle,
  Lightbulb,
  PlayCircle,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SAMPLE_GAMIFICATION_DATA } from '../data/sampleGamificationData';
import {
  DailyEducationalUpdates,
  SscStudentProgress,
  SscSubject,
  VideoTutorial,
} from '../types/ssc';
import { daysUntilExam } from '../utils/sscProgressStorage';
import { daysAgoDateString } from '../utils/studyLogic';
import { EASE_PREMIUM } from './MotionPrimitives';

interface SscDailyOverviewProps {
  subjects: SscSubject[];
  tutorials: VideoTutorial[];
  dailyUpdates: DailyEducationalUpdates;
  progress: SscStudentProgress;
  demoDataEnabled?: boolean;
  onToggleGoal: (goalId: string) => void;
  onAddGoal: (title: string) => void;
  onDeleteGoal: (goalId: string) => void;
  onAddExam: (exam: { title: string; subjectName: string; date: string }) => void;
  onDeleteExam: (examId: string) => void;
  onNavigateTab: (tab: 'subjects' | 'papers' | 'tutorials' | 'test' | 'updates') => void;
  onOpenTutorial: (tutorialId: string) => void;
}

export function SscDailyOverview({
  subjects,
  tutorials,
  dailyUpdates,
  progress,
  demoDataEnabled = true,
  onToggleGoal,
  onAddGoal,
  onDeleteGoal,
  onAddExam,
  onDeleteExam,
  onNavigateTab,
  onOpenTutorial,
}: SscDailyOverviewProps) {
  const [newGoalText, setNewGoalText] = useState('');
  const [showAddExam, setShowAddExam] = useState(false);
  const [examTitle, setExamTitle] = useState('');
  const [examSubject, setExamSubject] = useState('Mathematics Part 1');
  const [examDate, setExamDate] = useState('');

  const realTotalChapters = subjects.reduce((sum, s) => sum + s.chapters.length, 0);
  const realCompletedChapters = progress.completedChapterIds.filter((id) =>
    subjects.some((s) => s.chapters.some((c) => c.id === id))
  ).length;
  const sampleStats = SAMPLE_GAMIFICATION_DATA.activityStats;
  const totalChapters = demoDataEnabled ? sampleStats.totalChapters : realTotalChapters;
  const completedChapters = demoDataEnabled ? sampleStats.completedChapters : realCompletedChapters;
  const pendingChapters = Math.max(0, totalChapters - completedChapters);
  const chapterPct = demoDataEnabled
    ? sampleStats.learningProgressPct
    : totalChapters > 0
      ? Math.round((completedChapters / totalChapters) * 100)
      : 0;

  const recentTutorials = progress.recentVideoIds
    .map((id) => tutorials.find((t) => t.id === id))
    .filter((t): t is VideoTutorial => Boolean(t))
    .slice(0, 3);

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGoalText.trim();
    if (!trimmed) return;
    onAddGoal(trimmed);
    setNewGoalText('');
  };

  const handleExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim() || !examDate) return;
    onAddExam({
      title: examTitle.trim(),
      subjectName: examSubject.trim() || 'SSC Board Prep',
      date: examDate,
    });
    setExamTitle('');
    setExamDate('');
    setShowAddExam(false);
  };

  const completedGoalsCount = progress.dailyGoals.filter((g) => g.done).length;

  return (
    <section
      aria-label="Daily SSC study plan and chapter progress"
      data-tour="ssc-daily-overview"
      className="space-y-4"
    >
      {/* Daily Motivational Study Tip + Chapter Summary Strip */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.22, ease: EASE_PREMIUM }}
          className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-5 lg:col-span-7"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] dark:text-sky-300">
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Daily Study Tip · {dailyUpdates.studyTip.title}</span>
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Maharashtra SSC Class 10
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {dailyUpdates.studyTip.detail}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigateTab('subjects')}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold text-white electric-cta"
            >
              <span>Explore 9 SSC Subjects</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('test')}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200/90 bg-white/80 px-3.5 text-xs font-semibold text-slate-700 backdrop-blur-sm transition-colors hover:border-sky-400 hover:bg-sky-50 dark:border-sky-400/20 dark:bg-[#050B1F]/80 dark:text-slate-200 dark:hover:border-sky-400/50 dark:hover:bg-[#0E1B3F]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
              <span>Take Practice Test</span>
            </button>
          </div>
        </motion.div>

        {/* SSC Syllabus Completion Overview */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.22, ease: EASE_PREMIUM }}
          className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-5 lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  SSC Syllabus Progress
                </h3>
                {demoDataEnabled && (
                  <span className="rounded-md border border-amber-300 bg-amber-100/90 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wide text-amber-900 uppercase dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-200">
                    SAMPLE DATA
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Across all {subjects.length} Class 10 subjects
              </p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
              <BookCheck className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 tabular-nums">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-[#172544] dark:bg-[#050A17]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Completed</div>
              <div className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {completedChapters}
              </div>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-[#172544] dark:bg-[#050A17]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Pending</div>
              <div className="font-mono text-lg font-bold text-amber-600 dark:text-amber-400">
                {pendingChapters}
              </div>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-[#172544] dark:bg-[#050A17]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Coverage</div>
              <div className="font-mono text-lg font-bold text-[#1E3A8A] dark:text-sky-300">
                {chapterPct}%
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Today's Study Plan Goals + Upcoming Exams + Recently Viewed Tutorials */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Today's Study Goals */}
        <div className="glass-surface space-y-3 rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Today’s Study Plan
                </h3>
                {demoDataEnabled && (
                  <span className="rounded-md border border-amber-300 bg-amber-100/90 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wide text-amber-900 uppercase dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-200">
                    SAMPLE DATA
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {completedGoalsCount + (demoDataEnabled ? SAMPLE_GAMIFICATION_DATA.dailyGoals.filter((g) => g.done).length : 0)} of{' '}
                {progress.dailyGoals.length + (demoDataEnabled ? SAMPLE_GAMIFICATION_DATA.dailyGoals.length : 0)} daily goals completed
              </p>
            </div>
          </div>

          <form onSubmit={handleGoalSubmit} className="flex gap-2">
            <input
              type="text"
              value={newGoalText}
              onChange={(e) => setNewGoalText(e.target.value)}
              placeholder="Add today's target (e.g. Solve Practice Set 2.2)..."
              maxLength={100}
              aria-label="Add daily study goal"
              className="h-9 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white focus:outline-none dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
            <button
              type="submit"
              aria-label="Add goal"
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl bg-[#1E3A8A] px-3 text-xs font-semibold text-white hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>

          <ul className="space-y-1.5">
            {demoDataEnabled &&
              SAMPLE_GAMIFICATION_DATA.dailyGoals.map((goal) => (
                <li
                  key={goal.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/65 px-3 py-2 text-xs dark:border-amber-500/25 dark:bg-amber-950/20"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2 text-left">
                    {goal.done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    )}
                    <span
                      className={`truncate ${
                        goal.done
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'font-medium text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {goal.title}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[9px] font-bold text-amber-800 uppercase dark:text-amber-300">
                    SAMPLE
                  </span>
                </li>
              ))}
            {progress.dailyGoals.length === 0 && !demoDataEnabled ? (
              <li className="rounded-xl border border-dashed border-slate-200 py-4 text-center text-xs text-slate-400 dark:border-[#172544]">
                No daily goals yet. Add your first goal above.
              </li>
            ) : (
              progress.dailyGoals.map((goal) => (
                <li
                  key={goal.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs dark:border-[#172544] dark:bg-[#050A17]"
                >
                  <button
                    type="button"
                    onClick={() => onToggleGoal(goal.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                  >
                    {goal.done ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-emerald-500"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="h-4 w-4 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`truncate ${
                        goal.done
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'font-medium text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {goal.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGoal(goal.id)}
                    aria-label="Remove goal"
                    className="cursor-pointer p-1 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* Upcoming Examinations */}
        <div className="glass-surface space-y-3 rounded-2xl p-5 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Upcoming Exams
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAddExam((s) => !s)}
              className="cursor-pointer text-xs font-semibold text-[#0284C7] hover:underline dark:text-sky-300"
            >
              {showAddExam ? 'Close' : '+ Add exam'}
            </button>
          </div>

          {showAddExam && (
            <form onSubmit={handleExamSubmit} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-[#172544] dark:bg-[#050A17]">
              <input
                type="text"
                placeholder="Exam title (e.g. SSC Prelim)"
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                required
                className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Subject"
                  value={examSubject}
                  onChange={(e) => setExamSubject(e.target.value)}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
                />
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  required
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2 font-mono text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="h-8 w-full cursor-pointer rounded-lg bg-[#6D28D9] text-xs font-semibold text-white hover:bg-[#5B21B6]"
              >
                Save Exam Date
              </button>
            </form>
          )}

          <ul className="space-y-2">
            {demoDataEnabled &&
              SAMPLE_GAMIFICATION_DATA.upcomingExams.map((exam) => {
                const examDateStr = daysAgoDateString(-exam.daysOffset);
                return (
                  <li
                    key={exam.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/65 px-3 py-2.5 dark:border-amber-500/25 dark:bg-amber-950/20"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {exam.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {exam.subjectName} · <span className="font-mono">{examDateStr}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="rounded-md border border-amber-300 bg-amber-100/90 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900 uppercase dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-200">
                        SAMPLE
                      </span>
                      <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-bold text-[#1E3A8A] tabular-nums dark:bg-sky-500/15 dark:text-sky-300">
                        {exam.daysOffset}d
                      </span>
                    </div>
                  </li>
                );
              })}
            {progress.upcomingExams.length === 0 && !demoDataEnabled ? (
              <li className="rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs text-slate-400 dark:border-[#172544]">
                No upcoming exam dates saved.
              </li>
            ) : (
              progress.upcomingExams.map((exam) => {
                const daysLeft = daysUntilExam(exam.date);
                return (
                  <li
                    key={exam.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 dark:border-[#172544] dark:bg-[#050A17]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {exam.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {exam.subjectName} · <span className="font-mono">{exam.date}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-bold text-[#1E3A8A] tabular-nums dark:bg-sky-500/15 dark:text-sky-300">
                        {daysLeft > 0 ? `${daysLeft}d` : daysLeft === 0 ? 'Today' : 'Past'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteExam(exam.id)}
                        aria-label="Delete exam"
                        className="cursor-pointer p-1 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </div>

        {/* Recently Viewed Tutorials */}
        <div className="glass-surface space-y-3 rounded-2xl p-5 lg:col-span-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Recent Tutorials
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('tutorials')}
              className="cursor-pointer text-xs font-semibold text-[#0284C7] hover:underline dark:text-sky-300"
            >
              View all
            </button>
          </div>

          {recentTutorials.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 px-3 py-5 text-center dark:border-[#172544]">
              <PlayCircle className="h-6 w-6 text-slate-400" aria-hidden="true" />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tutorials.length > 0
                  ? 'Watch a chapter video lesson to resume quickly here.'
                  : 'Add verified YouTube SSC lessons from the Admin Dashboard.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('tutorials')}
                className="cursor-pointer text-xs font-semibold text-[#6D28D9] hover:underline dark:text-violet-300"
              >
                Open Tutorials
              </button>
            </div>
          ) : (
            <ul className="space-y-2">
              {recentTutorials.map((vid) => (
                <li key={vid.id}>
                  <button
                    type="button"
                    onClick={() => onOpenTutorial(vid.id)}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-left transition-colors hover:border-sky-300 hover:bg-sky-50/60 dark:border-[#172544] dark:bg-[#050A17] dark:hover:border-sky-500/40"
                  >
                    <PlayCircle className="h-4 w-4 shrink-0 text-[#0284C7] dark:text-sky-300" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {vid.title}
                      </div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {vid.chapterTitle} · {vid.duration}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
