import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { SAMPLE_GAMIFICATION_DATA } from '../data/sampleGamificationData';
import {
  DifficultyLevel,
  QuestionBankItem,
  SscSubject,
} from '../types/ssc';
import { DemoStatsRibbon } from './DemoStatsRibbon';
import { MiniTutorialButton } from './MiniTutorialButton';

export interface ActiveTestLaunchConfig {
  subjectId: string;
  questionIds?: string[];
  title: string;
  durationMinutes: number;
  nonce: number;
}

interface PracticeTestSectionProps {
  subjects: SscSubject[];
  questions: QuestionBankItem[];
  launchConfig: ActiveTestLaunchConfig | null;
  demoDataEnabled?: boolean;
  recentAttempts: {
    id: string;
    title: string;
    subjectId: string;
    score: number;
    total: number;
    percentage: number;
    completedAt: number;
  }[];
  onRecordAttempt: (attempt: {
    title: string;
    subjectId: string;
    score: number;
    total: number;
    percentage: number;
  }) => void;
  onCompletePracticeTest?: (input: {
    title: string;
    subjectId: string;
    questions: QuestionBankItem[];
    answers: Record<string, number>;
  }) => { xpEarned: number };
  onStartMiniTour: () => void;
}

export function PracticeTestSection({
  subjects,
  questions,
  launchConfig,
  demoDataEnabled = true,
  recentAttempts,
  onRecordAttempt,
  onCompletePracticeTest,
  onStartMiniTour,
}: PracticeTestSectionProps) {
  const mcqPool = useMemo(
    () => questions.filter((q) => q.kind === 'mcq' && q.options && q.options.length === 4),
    [questions]
  );

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | DifficultyLevel>('All');
  const [durationMinutes, setDurationMinutes] = useState<number>(15);

  const [phase, setPhase] = useState<'setup' | 'running' | 'result'>('setup');
  const [examTitle, setExamTitle] = useState('SSC Practice Mock Test');
  const [examSubjectId, setExamSubjectId] = useState('all');
  const [examQuestions, setExamQuestions] = useState<QuestionBankItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);

  // Launch directly when initiated from Sample Papers
  useEffect(() => {
    if (!launchConfig) return;
    const picked =
      launchConfig.questionIds && launchConfig.questionIds.length > 0
        ? mcqPool.filter((q) => launchConfig.questionIds?.includes(q.id))
        : mcqPool.filter(
            (q) => launchConfig.subjectId === 'all' || q.subjectId === launchConfig.subjectId
          );

    if (picked.length === 0) return;
    setExamTitle(launchConfig.title);
    setExamSubjectId(launchConfig.subjectId);
    setExamQuestions(picked);
    setAnswers({});
    setCurrentIndex(0);
    setSecondsLeft(Math.max(60, launchConfig.durationMinutes * 60));
    setPhase('running');
  }, [launchConfig, mcqPool]);

  const [lastXpAwarded, setLastXpAwarded] = useState<number>(0);

  const finishExam = (
    qs: QuestionBankItem[],
    ansMap: Record<string, number>,
    title: string,
    subj: string
  ) => {
    const score = qs.reduce(
      (sum, q) => sum + (ansMap[q.id] === q.correctOptionIndex ? 1 : 0),
      0
    );
    const total = qs.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    setPhase('result');

    if (onCompletePracticeTest) {
      const result = onCompletePracticeTest({
        title,
        subjectId: subj,
        questions: qs,
        answers: ansMap,
      });
      setLastXpAwarded(result.xpEarned);
    } else {
      setLastXpAwarded(0);
      onRecordAttempt({
        title,
        subjectId: subj,
        score,
        total,
        percentage,
      });
    }
  };

  const answersRef = useRef<Record<string, number>>(answers);
  answersRef.current = answers;

  const examQuestionsRef = useRef<QuestionBankItem[]>(examQuestions);
  examQuestionsRef.current = examQuestions;

  const examMetaRef = useRef({ title: examTitle, subjectId: examSubjectId });
  examMetaRef.current = { title: examTitle, subjectId: examSubjectId };

  // Countdown timer while exam is active
  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          finishExam(
            examQuestionsRef.current,
            answersRef.current,
            examMetaRef.current.title,
            examMetaRef.current.subjectId
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const setupFilteredQuestions = useMemo(
    () =>
      mcqPool.filter((q) => {
        if (selectedSubjectId !== 'all' && q.subjectId !== selectedSubjectId) return false;
        if (selectedDifficulty !== 'All' && q.difficulty !== selectedDifficulty) return false;
        return true;
      }),
    [mcqPool, selectedSubjectId, selectedDifficulty]
  );

  const startCustomExam = () => {
    if (setupFilteredQuestions.length === 0) return;
    const subjLabel =
      selectedSubjectId === 'all'
        ? 'All SSC Subjects'
        : subjects.find((s) => s.id === selectedSubjectId)?.shortName || selectedSubjectId;
    setExamTitle(`${subjLabel} Online Practice Test`);
    setExamSubjectId(selectedSubjectId);
    setExamQuestions(setupFilteredQuestions);
    setAnswers({});
    setCurrentIndex(0);
    setSecondsLeft(Math.max(60, durationMinutes * 60));
    setPhase('running');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (phase === 'setup') {
    return (
      <section aria-label="Online Practice Test Setup" className="space-y-6">
        {demoDataEnabled && (
          <DemoStatsRibbon pageLabel="Practice Test — Unified Sample Benchmark" />
        )}
        <div
          data-tour="practice-test-setup"
          className="glass-surface rounded-3xl p-5 space-y-5 sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#6D28D9] dark:text-sky-300">
                Timed Examination Engine · Instant Result & Solutions
              </span>
              <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Online Practice Test
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Select a Maharashtra SSC subject and difficulty level to begin a timed MCQ mock exam with question navigator and automatic evaluation.
              </p>
            </div>

            <MiniTutorialButton onClick={onStartMiniTour} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Subject
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              >
                <option value="all">All 9 Subjects Mixed ({mcqPool.length} MCQs)</option>
                {subjects.map((s) => {
                  const count = mcqPool.filter((q) => q.subjectId === s.id).length;
                  return (
                    <option key={s.id} value={s.id}>
                      {s.name} ({count} MCQs)
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Difficulty Level
              </label>
              <select
                value={selectedDifficulty}
                onChange={(e) =>
                  setSelectedDifficulty(e.target.value as 'All' | DifficultyLevel)
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Exam Timer
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              >
                <option value={5}>5 Minutes (Sprint)</option>
                <option value={15}>15 Minutes (Standard)</option>
                <option value={30}>30 Minutes (Full Drill)</option>
              </select>
            </div>
          </div>

          <div
            data-tour="practice-test-start"
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-[#172544] dark:bg-[#050A17]"
          >
            <div className="text-xs text-slate-600 tabular-nums dark:text-slate-300">
              <span className="font-bold text-slate-900 dark:text-white">
                {setupFilteredQuestions.length}
              </span>{' '}
              MCQ questions ready · {durationMinutes} minutes · Automatic marks & solutions on submit.
            </div>

            <button
              type="button"
              disabled={setupFilteredQuestions.length === 0}
              onClick={startCustomExam}
              className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-white electric-cta disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Start Practice Test</span>
            </button>
          </div>
        </div>

        {/* Recent Practice Test Attempts */}
        {(demoDataEnabled || recentAttempts.length > 0) && (
          <div className="glass-surface rounded-3xl p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Recent Test Results
              </h3>
              {demoDataEnabled && (
                <span className="rounded-md border border-amber-300 bg-amber-100/90 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-amber-900 uppercase dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-200">
                  SAMPLE DATA · {SAMPLE_GAMIFICATION_DATA.activityStats.totalExamsAttempted} Exams
                </span>
              )}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {demoDataEnabled &&
                SAMPLE_GAMIFICATION_DATA.recentExams.map((ex) => (
                  <div
                    key={ex.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/65 p-3 dark:border-amber-500/25 dark:bg-amber-950/20"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {ex.title}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {ex.marksObtained}/{ex.totalMarks} marks · {ex.dateLabel}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-xl bg-amber-100 px-2.5 py-1 font-mono text-xs font-bold text-amber-900 tabular-nums dark:bg-amber-500/15 dark:text-amber-300">
                      {ex.percentage}%
                    </span>
                  </div>
                ))}
              {recentAttempts.slice(0, 6).map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#172544] dark:bg-[#050A17]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {att.title}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {att.score}/{att.total} correct
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-[#1E3A8A] tabular-nums dark:bg-sky-500/15 dark:text-sky-300">
                    {att.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  if (phase === 'running') {
    const activeQ = examQuestions[currentIndex];
    const answeredCount = Object.keys(answers).length;

    return (
      <section aria-label="Active Practice Test" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Main Question Area */}
        <div className="glass-surface space-y-5 rounded-3xl p-5 sm:p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#172544]">
            <div>
              <div className="text-xs font-semibold text-[#6D28D9] dark:text-violet-300">
                {examTitle}
              </div>
              <div className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                Question {currentIndex + 1} of {examQuestions.length} · {activeQ.chapterTitle}
              </div>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${
                secondsLeft < 60
                  ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-300'
                  : 'border-sky-200 bg-sky-50 text-[#1E3A8A] dark:border-sky-500/35 dark:bg-sky-950/40 dark:text-sky-300'
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-bold leading-snug text-slate-900 sm:text-lg dark:text-white">
              {currentIndex + 1}. {activeQ.question}
            </h3>

            <div className="space-y-2.5">
              {activeQ.options?.map((opt, idx) => {
                const chosen = answers[activeQ.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [activeQ.id]: idx }))
                    }
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left text-sm transition-all ${
                      chosen
                        ? 'border-[#1E3A8A] bg-sky-50/80 font-semibold text-[#1E3A8A] shadow-xs dark:border-sky-400 dark:bg-sky-950/40 dark:text-sky-200'
                        : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-sky-300 dark:border-[#172544] dark:bg-[#050A17] dark:text-slate-200'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        chosen
                          ? 'bg-[#1E3A8A] text-white dark:bg-sky-400 dark:text-slate-950'
                          : 'bg-white text-slate-600 dark:bg-[#0A1328] dark:text-slate-300'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-[#172544]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                disabled={currentIndex === examQuestions.length - 1}
                onClick={() =>
                  setCurrentIndex((i) => Math.min(examQuestions.length - 1, i + 1))
                }
                className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                finishExam(examQuestions, answers, examTitle, examSubjectId)
              }
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 text-xs font-semibold text-white shadow-sm hover:from-emerald-500 hover:to-teal-500"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Submit Exam ({answeredCount}/{examQuestions.length})</span>
            </button>
          </div>
        </div>

        {/* Question Navigator Panel */}
        <div className="glass-surface space-y-4 rounded-3xl p-5 lg:col-span-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Question Navigator
            </h4>
            <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Answered: {answeredCount} · Remaining: {examQuestions.length - answeredCount}
            </p>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {examQuestions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = answers[q.id] !== undefined;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Question ${idx + 1} (${isAnswered ? 'answered' : 'unanswered'})`}
                  className={`h-10 cursor-pointer rounded-xl border font-mono text-xs font-bold transition-all ${
                    isCurrent
                      ? 'border-[#6D28D9] bg-[#6D28D9] text-white shadow-sm'
                      : isAnswered
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#172544] dark:bg-[#050A17] dark:text-slate-300'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-[#172544] dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-[#6D28D9]" /> Current Question
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded border border-emerald-400 bg-emerald-100 dark:bg-emerald-900" />{' '}
              Answered
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded border border-slate-300 bg-slate-100 dark:bg-[#050A17]" />{' '}
              Not Answered
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Result Phase
  const correctCount = examQuestions.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctOptionIndex ? 1 : 0),
    0
  );
  const wrongCount = examQuestions.reduce(
    (sum, q) =>
      sum +
      (answers[q.id] !== undefined && answers[q.id] !== q.correctOptionIndex ? 1 : 0),
    0
  );
  const skippedCount = examQuestions.length - correctCount - wrongCount;
  const pct =
    examQuestions.length > 0
      ? Math.round((correctCount / examQuestions.length) * 100)
      : 0;

  return (
    <section aria-label="Practice Test Results" className="space-y-6">
      <div className="glass-surface rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-[#1E3A8A] dark:bg-sky-500/15 dark:text-sky-300">
              <Award className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <div className="text-xs font-semibold text-[#6D28D9] dark:text-violet-300">
                Test Completed · {examTitle}
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                Score: {correctCount} / {examQuestions.length} ({pct}%)
              </h2>
              {lastXpAwarded > 0 && (
                <div className="mt-0.5 font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  +{lastXpAwarded} XP Awarded!
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setCurrentIndex(0);
                setSecondsLeft(Math.max(60, durationMinutes * 60));
                setPhase('running');
              }}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1E3A8A] via-[#5B21B6] to-[#0284C7] px-4 text-xs font-semibold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retake Exam</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
            >
              New Test Setup
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 tabular-nums">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-500/30 dark:bg-emerald-950/30">
            <div className="text-xs text-emerald-700 dark:text-emerald-300">Correct</div>
            <div className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-300">
              {correctCount}
            </div>
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 dark:border-rose-500/30 dark:bg-rose-950/30">
            <div className="text-xs text-rose-700 dark:text-rose-300">Incorrect</div>
            <div className="font-mono text-2xl font-bold text-rose-700 dark:text-rose-300">
              {wrongCount}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-[#172544] dark:bg-[#050A17]">
            <div className="text-xs text-slate-500 dark:text-slate-400">Skipped</div>
            <div className="font-mono text-2xl font-bold text-slate-700 dark:text-slate-200">
              {skippedCount}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Solutions Breakdown */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Detailed Answer Review & Solutions
        </h3>
        {examQuestions.map((q, idx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctOptionIndex;
          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {idx + 1}. {q.question}
                </p>
                {isCorrect ? (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Correct
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    <XCircle className="h-4 w-4" />{' '}
                    {picked === undefined ? 'Skipped' : 'Incorrect'}
                  </span>
                )}
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-300">
                <div>
                  <span className="font-semibold">Your answer: </span>
                  {picked !== undefined && q.options
                    ? `(${String.fromCharCode(65 + picked)}) ${q.options[picked]}`
                    : 'Not answered'}
                </div>
                <div className="text-emerald-700 dark:text-emerald-300">
                  <span className="font-semibold">Correct answer: </span>
                  {q.options && typeof q.correctOptionIndex === 'number'
                    ? `(${String.fromCharCode(65 + q.correctOptionIndex)}) ${
                        q.options[q.correctOptionIndex]
                      }`
                    : ''}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700 dark:bg-[#050A17] dark:text-slate-300">
                <span className="font-bold">Solution: </span>
                {q.solution}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
