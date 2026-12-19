import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Atom,
  Bell,
  BookA,
  CheckCircle2,
  ExternalLink,
  Globe,
  HelpCircle,
  Lightbulb,
  Newspaper,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { DailyEducationalUpdates, PlatformAnnouncement } from '../types/ssc';
import { DemoStatsRibbon } from './DemoStatsRibbon';
import { EASE_PREMIUM } from './MotionPrimitives';

interface DailyUpdatesSectionProps {
  dailyUpdates: DailyEducationalUpdates;
  announcements: PlatformAnnouncement[];
  savedQuizAnswers?: Record<string, number>;
  demoDataEnabled?: boolean;
  onSelectQuizAnswer?: (quizId: string, optionIndex: number) => void;
  onResetQuizAnswers?: () => void;
}

export function DailyUpdatesSection({
  dailyUpdates,
  announcements,
  savedQuizAnswers,
  demoDataEnabled = true,
  onSelectQuizAnswer,
  onResetQuizAnswers,
}: DailyUpdatesSectionProps) {
  const [localAnswers, setLocalAnswers] = useState<Record<string, number>>({});
  const selectedAnswers = savedQuizAnswers ?? localAnswers;

  const quizScore = dailyUpdates.dailyQuiz.reduce(
    (sum, item) => sum + (selectedAnswers[item.id] === item.correctIndex ? 1 : 0),
    0
  );
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <section aria-label="Daily Educational Updates" className="space-y-6">
      {demoDataEnabled && (
        <DemoStatsRibbon pageLabel="Daily Updates — Unified Sample Progress" />
      )}
      {/* Header */}
      <div
        data-tour="daily-updates-header"
        className="glass-surface rounded-3xl p-5 sm:p-6"
      >
        <span className="text-xs font-semibold text-[#6D28D9] dark:text-sky-300">
          {dailyUpdates.dateLabel} · Daily Knowledge Feed
        </span>
        <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          Daily Educational Updates
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-300/80">
          Daily SSC quick quiz, English & Marathi vocabulary, Science facts, General Knowledge, study tips, and verified board updates.
        </p>
      </div>

      {/* Word of the Day + Science Fact + GK + Study Tip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card rounded-2xl p-5 space-y-2.5"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#1E3A8A] dark:text-sky-300">
            <BookA className="h-4 w-4" aria-hidden="true" />
            <span>Word of the Day</span>
          </div>
          <div className="flex flex-wrap items-baseline gap-2">
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {dailyUpdates.wordOfTheDay.word}
            </h3>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              ({dailyUpdates.wordOfTheDay.partOfSpeech}) ·{' '}
              <span className="font-mono">{dailyUpdates.wordOfTheDay.pronunciation}</span>
            </span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-200">
            {dailyUpdates.wordOfTheDay.meaning}
          </p>
          <p className="text-xs font-medium text-[#6D28D9] dark:text-violet-300">
            मराठी अर्थ: {dailyUpdates.wordOfTheDay.marathiMeaning}
          </p>
          <p className="rounded-xl bg-slate-50 p-2.5 text-xs italic text-slate-600 dark:bg-[#050A17] dark:text-slate-300">
            “{dailyUpdates.wordOfTheDay.example}”
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card rounded-2xl p-5 space-y-2.5"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <Atom className="h-4 w-4" aria-hidden="true" />
            <span>Science Fact</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {dailyUpdates.scienceFact.title}
          </h3>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {dailyUpdates.scienceFact.detail}
          </p>
          <div className="rounded-xl bg-emerald-50/70 px-3 py-2 text-xs font-medium text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
            Syllabus Connection: {dailyUpdates.scienceFact.sscLink}
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card rounded-2xl p-5 space-y-2"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#0284C7] dark:text-sky-300">
            <Globe className="h-4 w-4" aria-hidden="true" />
            <span>General Knowledge</span>
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {dailyUpdates.generalKnowledge.title}
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {dailyUpdates.generalKnowledge.detail}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
          className="glass-card rounded-2xl p-5 space-y-2"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#6D28D9] dark:text-violet-300">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            <span>Smart Study Tip</span>
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {dailyUpdates.studyTip.title}
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {dailyUpdates.studyTip.detail}
          </p>
        </motion.div>
      </div>

      {/* Interactive Daily Quiz */}
      <div className="glass-surface space-y-4 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Today’s Quick SSC Quiz
              </h3>
              <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                Score: {quizScore}/{dailyUpdates.dailyQuiz.length} · Answered {answeredCount} of{' '}
                {dailyUpdates.dailyQuiz.length}
              </p>
            </div>
          </div>

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => {
                if (onResetQuizAnswers) {
                  onResetQuizAnswers();
                } else {
                  setLocalAnswers({});
                }
              }}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Quiz</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {dailyUpdates.dailyQuiz.map((item, idx) => {
            const picked = selectedAnswers[item.id];
            const answered = picked !== undefined;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-[#172544] dark:bg-[#050A17]"
              >
                <div className="space-y-2.5">
                  <span className="text-[11px] font-semibold text-[#0284C7] dark:text-sky-300">
                    Q{idx + 1} · {item.subjectLabel}
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.question}
                  </p>
                  <div className="space-y-1.5">
                    {item.options.map((opt, optIdx) => {
                      const isThisPicked = picked === optIdx;
                      const isCorrect = item.correctIndex === optIdx;

                      let btnStyle =
                        'border-slate-200 bg-white text-slate-700 hover:border-sky-300 dark:border-[#172544] dark:bg-[#0A1328] dark:text-slate-200';
                      if (answered) {
                        if (isCorrect) {
                          btnStyle =
                            'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-200';
                        } else if (isThisPicked) {
                          btnStyle =
                            'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500/50 dark:bg-rose-950/40 dark:text-rose-200';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={answered}
                          onClick={() => {
                            if (onSelectQuizAnswer) {
                              onSelectQuizAnswer(item.id, optIdx);
                            } else {
                              setLocalAnswers((prev) => ({
                                ...prev,
                                [item.id]: optIdx,
                              }));
                            }
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors disabled:cursor-default ${btnStyle}`}
                        >
                          <span>
                            <span className="mr-1.5 font-mono font-bold">
                              ({String.fromCharCode(65 + optIdx)})
                            </span>
                            {opt}
                          </span>
                          {answered && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          )}
                          {answered && isThisPicked && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {answered && (
                  <p className="rounded-xl bg-white p-2.5 text-xs text-slate-600 dark:bg-[#0A1328] dark:text-slate-300">
                    <span className="font-bold">Explanation: </span>
                    {item.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Announcements & Current Affairs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="glass-surface space-y-3 rounded-3xl p-5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#6D28D9] dark:text-violet-300" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Exam Alerts & Board Announcements
            </h3>
          </div>
          <div className="space-y-2.5">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 space-y-1.5 dark:border-[#172544] dark:bg-[#050A17]"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[#0284C7] dark:text-sky-300">{ann.tag}</span>
                  <span className="font-mono text-slate-400">{ann.date}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {ann.title}
                </h4>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {ann.body}
                </p>
                {ann.linkUrl && (
                  <a
                    href={ann.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#1E3A8A] hover:underline dark:text-sky-300"
                  >
                    <span>{ann.linkLabel || 'Open Official Resource'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="glass-surface space-y-3 rounded-3xl p-5">
          <div className="flex items-center gap-2">
            <Newspaper className="h-4 w-4 text-[#0284C7] dark:text-sky-300" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Educational Updates & Current Affairs
            </h3>
          </div>
          <div className="space-y-2.5">
            {dailyUpdates.currentAffairs.map((ca) => (
              <div
                key={ca.id}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 space-y-1 dark:border-[#172544] dark:bg-[#050A17]"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[#6D28D9] dark:text-violet-300">{ca.category}</span>
                  <span className="font-mono text-slate-400">{ca.date}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {ca.title}
                </h4>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {ca.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
