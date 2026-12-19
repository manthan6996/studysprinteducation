import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Play,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { OFFICIAL_BOARD_PORTALS } from '../data/sscSeedData';
import {
  DifficultyLevel,
  PlatformContent,
  QuestionBankItem,
  QuestionCategoryTag,
  QuestionKind,
  SamplePaper,
  SscSubject,
  SscSubjectId,
} from '../types/ssc';
import { DemoStatsRibbon } from './DemoStatsRibbon';
import { EASE_PREMIUM } from './MotionPrimitives';
import { MiniTutorialButton } from './MiniTutorialButton';

interface SamplePapersSectionProps {
  subjects: SscSubject[];
  samplePapers: SamplePaper[];
  questions: QuestionBankItem[];
  initialSubjectFilter?: string;
  demoDataEnabled?: boolean;
  onStartMockTest: (subjectId: string, questionIds?: string[], title?: string, durationMin?: number) => void;
  onAskTutor: (subjectName: string, topic: string) => void;
  onContentUpdated: (next: PlatformContent) => void;
  onStartMiniTour: () => void;
}

export function SamplePapersSection({
  subjects,
  samplePapers,
  questions,
  initialSubjectFilter = 'all',
  demoDataEnabled = true,
  onStartMockTest,
  onAskTutor,
  onContentUpdated,
  onStartMiniTour,
}: SamplePapersSectionProps) {
  const [subjectFilter, setSubjectFilter] = useState<string>(initialSubjectFilter);
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DifficultyLevel>('All');
  const [kindFilter, setKindFilter] = useState<'All' | QuestionKind>('All');
  const [categoryTagFilter, setCategoryTagFilter] = useState<'All' | QuestionCategoryTag>('All');
  const [chapterFilter, setChapterFilter] = useState<string>('all');

  useEffect(() => {
    setSubjectFilter(initialSubjectFilter);
    setChapterFilter('all');
  }, [initialSubjectFilter]);
  const [searchQuery, setSearchQuery] = useState('');
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [expandedPaperKey, setExpandedPaperKey] = useState<string | null>(null);

  const [showAddPaper, setShowAddPaper] = useState(false);
  const [newPaperTitle, setNewPaperTitle] = useState('');
  const [newPaperSubject, setNewPaperSubject] = useState<SscSubjectId>('maths-1');
  const [newPaperDifficulty, setNewPaperDifficulty] = useState<DifficultyLevel>('Medium');
  const [newPaperDuration, setNewPaperDuration] = useState('30');
  const [newPaperMarks, setNewPaperMarks] = useState('20');
  const [newPaperDesc, setNewPaperDesc] = useState('');
  const [paperBusy, setPaperBusy] = useState(false);
  const [paperFeedback, setPaperFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const handleCreateSamplePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaperBusy(true);
    setPaperFeedback(null);
    try {
      const res = await fetch('/api/admin/sample-papers', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'StudySprint',
        },
        body: JSON.stringify({
          title: newPaperTitle,
          subjectId: newPaperSubject,
          difficulty: newPaperDifficulty,
          durationMinutes: Number(newPaperDuration) || 30,
          totalMarks: Number(newPaperMarks) || 20,
          yearLabel: 'SSC Sample Paper',
          description: newPaperDesc,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not save sample paper.');
      }
      const refresh = await fetch('/api/content');
      if (refresh.ok) {
        onContentUpdated((await refresh.json()) as PlatformContent);
      }
      setNewPaperTitle('');
      setNewPaperDesc('');
      setShowAddPaper(false);
      setPaperFeedback({ type: 'ok', text: 'New sample paper added!' });
    } catch (err) {
      setPaperFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to add sample paper.',
      });
    } finally {
      setPaperBusy(false);
    }
  };

  const subjectNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of subjects) map.set(s.id, s.name);
    return map;
  }, [subjects]);

  const availableChapters = useMemo(() => {
    if (subjectFilter === 'all') return [];
    const found = subjects.find((s) => s.id === subjectFilter);
    return found ? found.chapters : [];
  }, [subjects, subjectFilter]);

  const filteredPapers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return samplePapers.filter((p) => {
      if (subjectFilter !== 'all' && p.subjectId !== subjectFilter) return false;
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (q && !`${p.title} ${p.description} ${p.yearLabel}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [samplePapers, subjectFilter, difficultyFilter, searchQuery]);

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return questions.filter((item) => {
      if (subjectFilter !== 'all' && item.subjectId !== subjectFilter) return false;
      if (difficultyFilter !== 'All' && item.difficulty !== difficultyFilter) return false;
      if (kindFilter !== 'All' && item.kind !== kindFilter) return false;
      if (categoryTagFilter !== 'All' && item.categoryTag !== categoryTagFilter) return false;
      if (chapterFilter !== 'all' && item.chapterId !== chapterFilter) return false;
      if (
        q &&
        !`${item.question} ${item.chapterTitle} ${item.solution}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [questions, subjectFilter, difficultyFilter, kindFilter, categoryTagFilter, chapterFilter, searchQuery]);

  const toggleSolution = (id: string) => {
    setRevealedSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDownloadPaper = (paper: SamplePaper) => {
    if (paper.pdfUrl) {
      const a = document.createElement('a');
      a.href = paper.pdfUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.click();
      return;
    }
    const paperQuestions =
      paper.questionIds.length > 0
        ? questions.filter((q) => paper.questionIds.includes(q.id))
        : questions.filter((q) => q.subjectId === paper.subjectId);
    const subjName = subjectNameMap.get(paper.subjectId) || 'Maharashtra SSC Class 10';
    void import('../utils/pdfExport').then(({ downloadSamplePaperPdf }) =>
      downloadSamplePaperPdf(paper, subjName, paperQuestions)
    );
  };

  return (
    <section aria-label="Sample Papers and Question Bank" className="space-y-6">
      {demoDataEnabled && (
        <DemoStatsRibbon pageLabel="Sample Papers — Unified Sample Progress" />
      )}
      {/* Header & Filters */}
      <div className="glass-surface space-y-4 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-[#6D28D9] dark:text-sky-300">
              Maharashtra SSC Class 10 · Practice & Evaluation
            </span>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Sample Papers & Question Bank
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-300/80">
              Download PDF papers with complete answer keys, launch timed online mock exams, or drill chapter-wise MCQs, short & long answers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <MiniTutorialButton onClick={onStartMiniTour} />
            <button
              type="button"
              onClick={() => setShowAddPaper((v) => !v)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold text-white electric-cta"
            >
              {showAddPaper ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              <span>{showAddPaper ? 'Close Form' : 'Add Sample Paper'}</span>
            </button>
          </div>
        </div>

        {paperFeedback && (
          <div
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
              paperFeedback.type === 'ok'
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/35 dark:text-emerald-300'
                : 'border border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-950/35 dark:text-red-300'
            }`}
          >
            {paperFeedback.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{paperFeedback.text}</span>
          </div>
        )}

        {showAddPaper && (
          <form
            onSubmit={(e) => void handleCreateSamplePaper(e)}
            className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-[#1E325C] dark:bg-[#050A17]"
          >
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Add a New Sample Paper
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              <input
                type="text"
                placeholder="Paper title (e.g. Algebra Practice Set)"
                value={newPaperTitle}
                onChange={(e) => setNewPaperTitle(e.target.value)}
                required
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 lg:col-span-2 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
              />
              <select
                value={newPaperSubject}
                onChange={(e) => setNewPaperSubject(e.target.value as SscSubjectId)}
                aria-label="Sample paper subject"
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select
                value={newPaperDifficulty}
                onChange={(e) => setNewPaperDifficulty(e.target.value as DifficultyLevel)}
                aria-label="Sample paper difficulty"
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={5}
                  placeholder="Mins"
                  aria-label="Duration in minutes"
                  value={newPaperDuration}
                  onChange={(e) => setNewPaperDuration(e.target.value)}
                  required
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
                />
                <input
                  type="number"
                  min={5}
                  placeholder="Marks"
                  aria-label="Total marks"
                  value={newPaperMarks}
                  onChange={(e) => setNewPaperMarks(e.target.value)}
                  required
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
                />
              </div>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                placeholder="Short description or chapters covered"
                value={newPaperDesc}
                onChange={(e) => setNewPaperDesc(e.target.value)}
                required
                className="h-9 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
              />
              <button
                type="submit"
                disabled={paperBusy}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-xl bg-[#0F172A] px-4 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                {paperBusy ? 'Saving...' : 'Save Sample Paper'}
              </button>
            </div>
          </form>
        )}

        <div
          data-tour="sample-papers-filters"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sample papers, chapters, or questions..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 focus:border-[#0284C7] focus:outline-none dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value);
              setChapterFilter('all');
            }}
            aria-label="Filter by SSC subject"
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
          >
            <option value="all">All 9 SSC Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value)}
            disabled={availableChapters.length === 0}
            aria-label="Filter by chapter"
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 disabled:opacity-50 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
          >
            <option value="all">
              {availableChapters.length === 0 ? 'Select subject for chapters' : 'All Chapters'}
            </option>
            {availableChapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as 'All' | DifficultyLevel)}
            aria-label="Filter by difficulty"
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Sample Papers Grid */}
      <div data-tour="sample-papers-grid" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Subject Sample Papers ({filteredPapers.length})
          </h3>
        </div>

        {filteredPapers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-10 text-center text-sm text-slate-500 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-slate-400">
            No sample papers match your current filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredPapers.map((paper) => {
              const paperQuestions =
                paper.questionIds.length > 0
                  ? questions.filter((q) => paper.questionIds.includes(q.id))
                  : questions.filter((q) => q.subjectId === paper.subjectId);
              const mcqQuestions = paperQuestions.filter((q) => q.kind === 'mcq');
              const isKeyOpen = expandedPaperKey === paper.id;

              return (
                <motion.div
                  key={paper.id}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: EASE_PREMIUM }}
                  className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-5"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                      <span className="text-[#0284C7] dark:text-sky-300">
                        {subjectNameMap.get(paper.subjectId) || paper.subjectId} · {paper.yearLabel}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {paper.difficulty}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      {paper.title}
                    </h4>

                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {paper.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {paper.durationMinutes} min
                      </span>
                      <span>·</span>
                      <span>Max {paper.totalMarks} Marks</span>
                      <span>·</span>
                      <span>{paperQuestions.length} Questions</span>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-slate-100 pt-3 dark:border-[#172544]">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadPaper(paper)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#1E3A8A] transition-colors hover:border-sky-300 hover:bg-sky-50 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-sky-300"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{paper.pdfUrl ? 'Open Uploaded PDF' : 'Download PDF'}</span>
                      </button>

                      {mcqQuestions.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            onStartMockTest(
                              paper.subjectId,
                              mcqQuestions.map((q) => q.id),
                              paper.title,
                              paper.durationMinutes
                            )
                          }
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1E3A8A] via-[#5B21B6] to-[#0284C7] px-3.5 text-xs font-semibold text-white shadow-xs"
                        >
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Start Mock Exam</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPaperKey(isKeyOpen ? null : paper.id)
                        }
                        className="ml-auto inline-flex h-9 cursor-pointer items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#6D28D9] dark:text-slate-300 dark:hover:text-violet-300"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Answer Key</span>
                        {isKeyOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    {isKeyOpen && (
                      <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs dark:border-[#172544] dark:bg-[#050A17]">
                        {paperQuestions.length === 0 ? (
                          <p className="text-slate-500">
                            External/uploaded PDF paper — refer to the attached PDF document.
                          </p>
                        ) : (
                          paperQuestions.map((q, idx) => (
                            <div key={q.id} className="border-b border-slate-200/70 pb-2 last:border-none last:pb-0 dark:border-[#172544]">
                              <div className="font-semibold text-slate-900 dark:text-white">
                                Q{idx + 1}.{' '}
                                {q.kind === 'mcq' && q.options && typeof q.correctOptionIndex === 'number'
                                  ? `Option (${String.fromCharCode(65 + q.correctOptionIndex)}) — ${q.options[q.correctOptionIndex]}`
                                  : 'Descriptive Solution'}
                              </div>
                              <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                                {q.solution}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Question Bank Explorer (MCQs, Short Answers, Long Answers) */}
      <div className="glass-surface space-y-4 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Chapter-wise Question Bank ({filteredQuestions.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Practise important MCQs, 2-mark short answers, and 3–4 mark board proofs & numericals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryTagFilter}
              onChange={(e) =>
                setCategoryTagFilter(e.target.value as 'All' | QuestionCategoryTag)
              }
              aria-label="Filter by question category tag"
              className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200"
            >
              <option value="All">All Tags</option>
              <option value="Important">Important</option>
              <option value="Application">Application</option>
              <option value="Conceptual">Conceptual</option>
              <option value="Exam-Style">Exam-Style</option>
            </select>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-[#1E325C] dark:bg-[#050A17]">
              {(['All', 'mcq', 'short', 'long'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setKindFilter(kind)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    kindFilter === kind
                      ? 'bg-[#1E3A8A] text-white dark:bg-blue-600'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  {kind === 'All'
                    ? 'All'
                    : kind === 'mcq'
                      ? 'MCQs'
                      : kind === 'short'
                        ? 'Short'
                        : 'Long'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {filteredQuestions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500 dark:border-[#172544]">
              No questions match your current filters.
            </div>
          ) : (
            filteredQuestions.map((q, idx) => {
              const isShown = Boolean(revealedSolutions[q.id]);
              const subjName = subjectNameMap.get(q.subjectId) || q.subjectId;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2.5 dark:border-[#172544] dark:bg-[#050A17]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                    <span className="text-[#6D28D9] dark:text-violet-300">
                      {subjName} · {q.chapterTitle}
                      {q.categoryTag ? ` · ${q.categoryTag}` : ''}
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {q.kind.toUpperCase()} · {q.marks}M · {q.difficulty}
                      {q.qualityReviewed ? ' · Reviewed' : ''}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {idx + 1}. {q.question}
                  </p>

                  {q.kind === 'mcq' && q.options && (
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => (
                        <div
                          key={optIdx}
                          className={`rounded-xl border px-3 py-2 text-xs ${
                            isShown && q.correctOptionIndex === optIdx
                              ? 'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900 dark:border-emerald-500/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                              : 'border-slate-200 bg-white text-slate-700 dark:border-[#172544] dark:bg-[#0A1328] dark:text-slate-300'
                          }`}
                        >
                          <span className="mr-1.5 font-mono font-bold">
                            ({String.fromCharCode(65 + optIdx)})
                          </span>
                          {opt}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => toggleSolution(q.id)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#1E3A8A] hover:border-sky-300 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-sky-300"
                    >
                      {isShown ? 'Hide Solution' : 'Show Answer Key & Solution'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onAskTutor(subjName, q.question)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-purple-200 bg-purple-50/70 px-3 text-xs font-semibold text-[#6D28D9] hover:bg-purple-100/70 dark:border-violet-500/30 dark:bg-violet-950/30 dark:text-violet-300"
                    >
                      <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Explain via AI Tutor</span>
                    </button>
                  </div>

                  {isShown && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs leading-relaxed text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-100">
                      <span className="font-bold">Solution: </span>
                      {q.solution}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Official Previous Year Board Papers & Question Bank Guidance */}
      <div
        data-tour="previous-year-papers"
        className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Official Previous-Year Board Papers & SCERT Prashnapedhi
            </h4>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Access verified Maharashtra State Board official archives directly without unverified copies:
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {OFFICIAL_BOARD_PORTALS.map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:border-sky-300 hover:bg-sky-50 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-sky-300"
              >
                <span>{portal.badge}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
