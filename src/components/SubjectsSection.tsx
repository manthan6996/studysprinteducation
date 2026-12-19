import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Bot,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  Languages,
  Search,
  Sparkles,
} from 'lucide-react';
import { SAMPLE_GAMIFICATION_DATA } from '../data/sampleGamificationData';
import { OFFICIAL_BOARD_PORTALS } from '../data/sscSeedData';
import { DifficultyLevel, SscChapter, SscSubject, StudyMedium } from '../types/ssc';
import { DemoStatsRibbon } from './DemoStatsRibbon';
import { AnimatedProgressBar, EASE_PREMIUM } from './MotionPrimitives';
import { MiniTutorialButton } from './MiniTutorialButton';

interface SubjectsSectionProps {
  subjects: SscSubject[];
  completedChapterIds: string[];
  demoDataEnabled?: boolean;
  onToggleChapterComplete: (chapterId: string) => void;
  onAskTutor: (subjectName: string, chapterTitle: string) => void;
  onOpenPapersForSubject: (subjectId: string) => void;
  onStartMiniTour: () => void;
}

export function SubjectsSection({
  subjects,
  completedChapterIds,
  demoDataEnabled = true,
  onToggleChapterComplete,
  onAskTutor,
  onOpenPapersForSubject,
  onStartMiniTour,
}: SubjectsSectionProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || 'english');
  const [medium, setMedium] = useState<StudyMedium>('english');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DifficultyLevel>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId) || subjects[0],
    [subjects, selectedSubjectId]
  );

  const filteredChapters = useMemo(() => {
    if (!selectedSubject) return [];
    const q = searchQuery.trim().toLowerCase();
    return selectedSubject.chapters.filter((ch) => {
      if (difficultyFilter !== 'All' && ch.difficulty !== difficultyFilter) return false;
      if (q) {
        const hay = `${ch.title} ${ch.titleMr} ${ch.summary} ${ch.summaryMr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedSubject, difficultyFilter, searchQuery]);

  const activeChapter: SscChapter | null = useMemo(() => {
    if (!selectedSubject) return null;
    if (activeChapterId) {
      const found = selectedSubject.chapters.find((c) => c.id === activeChapterId);
      if (found) return found;
    }
    return filteredChapters[0] || selectedSubject.chapters[0] || null;
  }, [selectedSubject, activeChapterId, filteredChapters]);

  const completedSet = useMemo(() => new Set(completedChapterIds), [completedChapterIds]);

  const sampleSubjectById = useMemo(
    () => new Map(SAMPLE_GAMIFICATION_DATA.subjectAccuracy.map((s) => [s.subjectId, s])),
    []
  );

  return (
    <section aria-label="Maharashtra SSC Class 10 Subjects" className="space-y-6">
      {demoDataEnabled && (
        <DemoStatsRibbon pageLabel="All 9 SSC Subjects — Unified Sample Progress" />
      )}
      {/* Header & Medium Toggle */}
      <div className="glass-surface flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div>
          <span className="text-xs font-semibold text-[#6D28D9] dark:text-sky-300">
            Balbharati Official Syllabus · Class 10 SSC
          </span>
          <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            All 9 Maharashtra SSC Subjects
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-300/80">
            Chapter-wise notes, English & Marathi explanations, textbook Q&A, board questions, and PDF downloads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <MiniTutorialButton onClick={onStartMiniTour} />
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-300">
            <Languages className="h-3.5 w-3.5 text-[#0284C7] dark:text-sky-400" aria-hidden="true" />
            <span>Medium</span>
          </span>
          <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-100/75 p-1 backdrop-blur-md dark:border-sky-400/20 dark:bg-[#050B1F]/80">
            <button
              type="button"
              onClick={() => setMedium('english')}
              className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                medium === 'english'
                  ? 'bg-gradient-to-r from-[#1E3A8A] to-[#0284C7] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setMedium('marathi')}
              className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                medium === 'marathi'
                  ? 'bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              मराठी (Marathi)
            </button>
          </div>
        </div>
      </div>

      {/* 9 Futuristic Premium Subject Cards Grid */}
      <div
        data-tour="ssc-subjects-grid"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {subjects.map((subject) => {
          const sampleSubj = sampleSubjectById.get(subject.id);
          const total = subject.chapters.length;
          const realDone = subject.chapters.filter((c) => completedSet.has(c.id)).length;
          const done =
            demoDataEnabled && sampleSubj
              ? Math.min(total, sampleSubj.completedChapters)
              : realDone;
          const pct =
            demoDataEnabled && sampleSubj
              ? sampleSubj.progressPct
              : total > 0
                ? Math.round((done / total) * 100)
                : 0;
          const isSelected = selectedSubject?.id === subject.id;

          return (
            <motion.button
              key={subject.id}
              type="button"
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.2, ease: EASE_PREMIUM }}
              onClick={() => {
                setSelectedSubjectId(subject.id);
                setActiveChapterId(subject.chapters[0]?.id ?? null);
              }}
              className={`group relative flex cursor-pointer flex-col justify-between gap-3.5 overflow-hidden rounded-2xl p-5 text-left transition-all ${
                isSelected
                  ? 'glass-surface border-sky-400/70 ring-1 ring-sky-400/35 shadow-[0_14px_36px_-14px_rgba(14,165,233,0.42)] dark:border-sky-400/75 dark:ring-sky-400/30'
                  : 'glass-card'
              }`}
            >
              {/* Subtle top luminous subject bar & corner aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-28 w-28 rounded-full opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-45"
                style={{ backgroundColor: subject.accentColor }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background: `linear-gradient(90deg, ${subject.accentColor}, rgba(56,189,248,0.85), transparent)`,
                }}
              />

              <div className="relative z-10 space-y-1.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-semibold text-slate-500 tabular-nums dark:text-sky-300/80">
                  <span>Code {subject.boardCode}</span>
                  <span aria-hidden="true" className="text-slate-400">·</span>
                  <span>
                    {subject.writtenMarks}+{subject.internalMarks} Marks
                  </span>
                  <span className="ml-auto text-[11px] font-semibold text-slate-400 dark:text-slate-400">
                    {total} units
                  </span>
                </div>
                <h3 className="font-display text-base font-bold tracking-tight text-slate-900 transition-colors group-hover:text-[#1E3A8A] dark:text-white dark:group-hover:text-sky-200">
                  {medium === 'marathi' ? subject.nameMr : subject.name}
                </h3>
                <p className="line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-300/85">
                  {subject.description}
                </p>
              </div>

              <div className="relative z-10 space-y-2 pt-1">
                <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums">
                  <span className="text-slate-500 dark:text-slate-400">
                    {done}/{total} chapters completed
                    {demoDataEnabled && sampleSubj ? ` · ${sampleSubj.accuracyPct}% Acc` : ''}
                  </span>
                  <span className="font-mono text-[#1E3A8A] dark:text-sky-300">{pct}%</span>
                </div>
                <AnimatedProgressBar
                  percentage={pct}
                  completed={pct === 100}
                  trackClassName="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/75 dark:bg-[#040919]"
                  ariaLabel={`${subject.name} completion`}
                />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Subject Chapter Workspace */}
      {selectedSubject && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Chapter Sidebar List */}
          <div
            data-tour="ssc-chapters-list"
            className="glass-surface space-y-3 rounded-3xl p-4 lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {medium === 'marathi' ? selectedSubject.nameMr : selectedSubject.name} Chapters
              </h3>
              <button
                type="button"
                onClick={() => onOpenPapersForSubject(selectedSubject.id)}
                className="cursor-pointer text-xs font-semibold text-[#0284C7] hover:underline dark:text-sky-300"
              >
                Sample Papers →
              </button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter chapters..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 focus:border-[#0284C7] focus:outline-none dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                />
              </div>
              <select
                value={difficultyFilter}
                onChange={(e) =>
                  setDifficultyFilter(e.target.value as 'All' | DifficultyLevel)
                }
                aria-label="Filter chapters by difficulty"
                className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              >
                <option value="All">All Levels</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <ul className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {filteredChapters.length === 0 ? (
                <li className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400 dark:border-[#172544]">
                  No chapters match your filter.
                </li>
              ) : (
                filteredChapters.map((ch) => {
                  const isDone = completedSet.has(ch.id);
                  const isActive = activeChapter?.id === ch.id;
                  return (
                    <li
                      key={ch.id}
                      className={`flex items-start justify-between gap-2 rounded-2xl border p-3 transition-colors ${
                        isActive
                          ? 'border-[#0284C7] bg-sky-50/70 dark:border-sky-400/70 dark:bg-sky-950/35'
                          : 'border-slate-100 bg-slate-50/70 hover:border-slate-300 dark:border-[#172544] dark:bg-[#050A17] dark:hover:border-[#243B6B]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveChapterId(ch.id)}
                        className="min-w-0 flex-1 cursor-pointer text-left"
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {medium === 'marathi' ? ch.titleMr : ch.title}
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>{ch.difficulty}</span>
                          <span>·</span>
                          <span>{ch.textbookQA.length} Q&A</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleChapterComplete(ch.id)}
                        aria-label={isDone ? 'Mark chapter incomplete' : 'Mark chapter complete'}
                        className="mt-0.5 shrink-0 cursor-pointer p-1"
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                        ) : (
                          <Circle className="h-4.5 w-4.5 text-slate-400 hover:text-emerald-500" />
                        )}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>

          {/* Chapter Detail Study Reader */}
          <div
            data-tour="ssc-study-materials"
            className="glass-surface rounded-3xl p-5 sm:p-6 lg:col-span-7"
          >
            <AnimatePresence mode="wait">
              {activeChapter ? (
                <motion.div
                  key={`${activeChapter.id}-${medium}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_PREMIUM }}
                  className="space-y-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#172544]">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#6D28D9] dark:text-violet-300">
                        <span>{selectedSubject.shortName}</span>
                        <span>·</span>
                        <span>Difficulty: {activeChapter.difficulty}</span>
                        <span>·</span>
                        <span>
                          {completedSet.has(activeChapter.id) ? 'Completed' : 'In Progress'}
                        </span>
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
                        {medium === 'marathi' ? activeChapter.titleMr : activeChapter.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleChapterComplete(activeChapter.id)}
                        className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                          completedSet.has(activeChapter.id)
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {completedSet.has(activeChapter.id) ? 'Completed' : 'Mark Complete'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          void import('../utils/pdfExport').then(
                            ({ downloadChapterNotesPdf }) =>
                              downloadChapterNotesPdf(selectedSubject, activeChapter, medium)
                          );
                        }}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#1E3A8A] hover:border-sky-300 hover:bg-sky-50 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-sky-300"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Notes PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onAskTutor(selectedSubject.name, activeChapter.title)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold text-white electric-cta"
                      >
                        <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ask AI Tutor</span>
                      </button>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="space-y-1.5">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{medium === 'marathi' ? 'प्रकरण सारांश' : 'Simple Explanation'}</span>
                    </h4>
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {medium === 'marathi' ? activeChapter.summaryMr : activeChapter.summary}
                    </p>
                  </div>

                  {/* Key Points & Formulas */}
                  <div className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-[#172544] dark:bg-[#050A17]">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#1E3A8A] dark:text-sky-300">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {medium === 'marathi' ? 'महत्त्वाचे मुद्दे व सूत्रे' : 'Key Notes & Formulas'}
                      </span>
                    </h4>
                    <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {(medium === 'marathi'
                        ? activeChapter.keyPointsMr
                        : activeChapter.keyPoints
                      ).map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6D28D9] dark:bg-sky-400" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Textbook Q&A */}
                  {activeChapter.textbookQA.length > 0 && (
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Textbook Question & Answers
                      </h4>
                      <div className="space-y-2.5">
                        {activeChapter.textbookQA.map((qa, idx) => (
                          <div
                            key={idx}
                            className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-[#172544] dark:bg-[#070F24]"
                          >
                            <div className="text-xs font-bold text-slate-900 dark:text-white">
                              Q{idx + 1}. {qa.question}
                              {qa.marks && (
                                <span className="ml-2 font-mono text-[11px] font-medium text-[#6D28D9] dark:text-violet-300">
                                  ({qa.marks}M)
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {qa.answer}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Important Board Questions */}
                  {activeChapter.importantQuestions.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Important Board Questions
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {activeChapter.importantQuestions.map((iq, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 rounded-xl border border-amber-200/60 bg-amber-50/50 px-3 py-2 dark:border-amber-500/25 dark:bg-amber-950/20"
                          >
                            <ArrowLeft className="mt-0.5 h-3.5 w-3.5 shrink-0 rotate-180 text-amber-600 dark:text-amber-400" />
                            <span>{iq}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="py-16 text-center text-sm text-slate-400">
                  Select a chapter on the left to view notes and Q&A.
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Verified Official Maharashtra Board Resource Links */}
      <div className="glass-surface rounded-3xl p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Official Balbharati & MSBSHSE Study Portals
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {OFFICIAL_BOARD_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all hover:border-sky-300 hover:bg-sky-50/50 dark:border-[#172544] dark:bg-[#050A17] dark:hover:border-sky-500/45"
            >
              <div>
                <span className="text-[11px] font-semibold text-[#0284C7] dark:text-sky-300">
                  {portal.badge}
                </span>
                <div className="mt-0.5 flex items-center justify-between gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <span>{portal.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-sky-500" />
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {portal.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
