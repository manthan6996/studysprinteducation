import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookPlus,
  CalendarCheck,
  CheckCircle2,
  Edit3,
  FileUp,
  HelpCircle,
  Megaphone,
  Newspaper,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { DEFAULT_ACHIEVEMENT_DEFINITIONS } from '../data/sscChallengeData';
import {
  AchievementDefinition,
  DailyChallengeActivityItem,
  DifficultyLevel,
  PlatformContent,
  QuestionBankItem,
  QuestionCategoryTag,
  QuestionKind,
  SscSubjectId,
} from '../types/ssc';

interface AdminDashboardSectionProps {
  content: PlatformContent;
  onContentUpdated: (next: PlatformContent) => void;
}

type AdminTab = 'papers' | 'tutorials' | 'chapters' | 'questions' | 'challenges' | 'updates';

const CATEGORY_TAGS: QuestionCategoryTag[] = [
  'Important',
  'Application',
  'Conceptual',
  'Exam-Style',
];

function todayDateKeyClient(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function AdminDashboardSection({
  content,
  onContentUpdated,
}: AdminDashboardSectionProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('papers');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Sample Paper Form State
  const [paperTitle, setPaperTitle] = useState('');
  const [paperSubject, setPaperSubject] = useState<SscSubjectId>('maths-1');
  const [paperDifficulty, setPaperDifficulty] = useState<DifficultyLevel>('Medium');
  const [paperDuration, setPaperDuration] = useState('30');
  const [paperMarks, setPaperMarks] = useState('20');
  const [paperYear, setPaperYear] = useState('SSC Practice Set');
  const [paperDesc, setPaperDesc] = useState('');
  const [paperPdfUrl, setPaperPdfUrl] = useState('');
  const [uploadingPdf, setUploadingPdf] = useState(false);

  // Tutorial Form State
  const [vidTitle, setVidTitle] = useState('');
  const [vidSubject, setVidSubject] = useState<SscSubjectId>('science-1');
  const [vidChapter, setVidChapter] = useState('');
  const [vidUrl, setVidUrl] = useState('');
  const [vidDuration, setVidDuration] = useState('15:00');
  const [vidDesc, setVidDesc] = useState('');
  const [loadingSamples, setLoadingSamples] = useState(false);

  // Chapter Form State
  const [chapSubject, setChapSubject] = useState<SscSubjectId>('english');
  const [chapTitle, setChapTitle] = useState('');
  const [chapTitleMr, setChapTitleMr] = useState('');
  const [chapDifficulty, setChapDifficulty] = useState<DifficultyLevel>('Medium');
  const [chapSummary, setChapSummary] = useState('');

  // Question Form State (supports both Add and Edit)
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [qSubject, setQSubject] = useState<SscSubjectId>('science-1');
  const [qChapter, setQChapter] = useState('');
  const [qKind, setQKind] = useState<QuestionKind>('mcq');
  const [qDifficulty, setQDifficulty] = useState<DifficultyLevel>('Medium');
  const [qCategoryTag, setQCategoryTag] = useState<QuestionCategoryTag>('Important');
  const [qQualityReviewed, setQQualityReviewed] = useState<boolean>(true);
  const [qMarks, setQMarks] = useState('1');
  const [qText, setQText] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrectIdx, setQCorrectIdx] = useState('0');
  const [qSolution, setQSolution] = useState('');
  const [qBankFilter, setQBankFilter] = useState('');
  const [bulkJsonInput, setBulkJsonInput] = useState('');

  // Challenges & Achievements Manager State
  const [schedDateKey, setSchedDateKey] = useState(todayDateKeyClient);
  const [schedTitle, setSchedTitle] = useState('SSC Special Scheduled Daily Quiz');
  const [schedSelectedIds, setSchedSelectedIds] = useState<string[]>([]);

  const [mysDateKey, setMysDateKey] = useState(todayDateKeyClient);
  const [mysSubject, setMysSubject] = useState<SscSubjectId>('science-1');
  const [mysQuestion, setMysQuestion] = useState('');
  const [mysOpts, setMysOpts] = useState<[string, string, string, string]>(['', '', '', '']);
  const [mysCorrect, setMysCorrect] = useState(0);
  const [mysExplanation, setMysExplanation] = useState('');

  const [dcDateKey, setDcDateKey] = useState(todayDateKeyClient);
  const [dcActivities, setDcActivities] = useState<DailyChallengeActivityItem[]>([
    {
      id: 'dc-1',
      type: 'maths',
      subjectLabel: 'Mathematics',
      title: 'Quick Algebra Check',
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
    },
    {
      id: 'dc-2',
      type: 'science',
      subjectLabel: 'Science & Tech',
      title: 'Science Concept',
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
    },
    {
      id: 'dc-3',
      type: 'language',
      subjectLabel: 'Language',
      title: 'Grammar Focus',
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
    },
    {
      id: 'dc-4',
      type: 'gk',
      subjectLabel: 'History & Geography',
      title: 'Board GK',
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
    },
    {
      id: 'dc-5',
      type: 'reasoning',
      subjectLabel: 'Logical Reasoning',
      title: 'Brain Reasoning',
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
    },
  ]);

  const [achievementsDraft, setAchievementsDraft] = useState<AchievementDefinition[]>(
    () => content.achievementDefinitions || DEFAULT_ACHIEVEMENT_DEFINITIONS
  );

  // Daily Updates & Announcement Form State
  const [wordText, setWordText] = useState(content.dailyUpdates.wordOfTheDay.word);
  const [wordMeaning, setWordMeaning] = useState(content.dailyUpdates.wordOfTheDay.meaning);
  const [wordMarathi, setWordMarathi] = useState(content.dailyUpdates.wordOfTheDay.marathiMeaning);
  const [factTitle, setFactTitle] = useState(content.dailyUpdates.scienceFact.title);
  const [factDetail, setFactDetail] = useState(content.dailyUpdates.scienceFact.detail);
  const [tipTitle, setTipTitle] = useState(content.dailyUpdates.studyTip.title);
  const [tipDetail, setTipDetail] = useState(content.dailyUpdates.studyTip.detail);

  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annTag, setAnnTag] = useState<'Exam Alert' | 'Study Resource' | 'Platform Update'>(
    'Exam Alert'
  );
  const [annUrl, setAnnUrl] = useState('');

  useEffect(() => {
    if (content.achievementDefinitions && content.achievementDefinitions.length > 0) {
      setAchievementsDraft(content.achievementDefinitions);
    }
  }, [content.achievementDefinitions]);

  const refreshContent = async () => {
    const res = await fetch('/api/content');
    if (res.ok) {
      const updated = (await res.json()) as PlatformContent;
      onContentUpdated(updated);
    }
  };

  const apiRequest = async (url: string, options: RequestInit = {}) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'StudySprint',
        ...(options.headers || {}),
      },
    });
    const raw = await res.text();
    let data: Record<string, unknown> = {};
    try {
      data = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    } catch {
      throw new Error('Unexpected response from server.');
    }
    if (!res.ok) {
      throw new Error(typeof data.error === 'string' ? data.error : 'Request failed.');
    }
    return data;
  };

  const handlePdfUpload = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setFeedback({ type: 'err', text: 'PDF file must be 10 MB or smaller.' });
      return;
    }
    setUploadingPdf(true);
    setFeedback(null);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read PDF file.'));
        reader.readAsDataURL(file);
      });
      const data = (await apiRequest('/api/admin/upload-pdf', {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, base64Data }),
      })) as { url: string; filename: string };
      setPaperPdfUrl(data.url);
      setFeedback({ type: 'ok', text: `Uploaded PDF safely: ${data.filename}` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'PDF upload failed.',
      });
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleLoadSampleTutorials = async () => {
    setLoadingSamples(true);
    setFeedback(null);
    try {
      const res = (await apiRequest('/api/admin/tutorials/load-samples', {
        method: 'POST',
      })) as { addedCount?: number };
      await refreshContent();
      setFeedback({
        type: 'ok',
        text:
          res.addedCount && res.addedCount > 0
            ? `Added ${res.addedCount} verified Maharashtra SSC sample video tutorials!`
            : 'All sample SSC video tutorials are already loaded.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to load sample tutorials.',
      });
    } finally {
      setLoadingSamples(false);
    }
  };

  const startEditingQuestion = (q: QuestionBankItem) => {
    setEditingQuestionId(q.id);
    setQSubject(q.subjectId);
    setQChapter(q.chapterTitle);
    setQKind(q.kind);
    setQDifficulty(q.difficulty);
    setQCategoryTag(q.categoryTag || 'Important');
    setQQualityReviewed(Boolean(q.qualityReviewed));
    setQMarks(String(q.marks));
    setQText(q.question);
    setQOptA(q.options?.[0] || '');
    setQOptB(q.options?.[1] || '');
    setQOptC(q.options?.[2] || '');
    setQOptD(q.options?.[3] || '');
    setQCorrectIdx(String(q.correctOptionIndex ?? 0));
    setQSolution(q.solution);
    setFeedback(null);
  };

  const cancelEditingQuestion = () => {
    setEditingQuestionId(null);
    setQText('');
    setQOptA('');
    setQOptB('');
    setQOptC('');
    setQOptD('');
    setQSolution('');
  };

  const filteredBankQuestions = useMemo(() => {
    const query = qBankFilter.trim().toLowerCase();
    return content.questions.filter(
      (q) =>
        !query ||
        `${q.question} ${q.subjectId} ${q.chapterTitle} ${q.categoryTag || ''}`
          .toLowerCase()
          .includes(query)
    );
  }, [content.questions, qBankFilter]);

  const mcqBank = useMemo(
    () => content.questions.filter((q) => q.kind === 'mcq'),
    [content.questions]
  );

  const totalChapters = content.subjects.reduce((s, subj) => s + subj.chapters.length, 0);

  return (
    <section aria-label="Content Management Dashboard" className="space-y-6">
      {/* Admin Header & Live Site Stats */}
      <div className="glass-surface rounded-3xl p-5 space-y-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-sky-500/15 dark:text-sky-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Content Manager
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-300/80">
                Manage SSC questions, quality tags, daily quizzes, badges, PDFs & video lessons.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loadingSamples}
              onClick={() => void handleLoadSampleTutorials()}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold text-white electric-cta disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{loadingSamples ? 'Loading…' : 'Add Sample Tutorials'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 tabular-nums">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#172544] dark:bg-[#050A17]">
            <div className="text-[11px] text-slate-500">Subjects</div>
            <div className="font-mono text-xl font-bold text-slate-900 dark:text-white">
              {content.subjects.length}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#172544] dark:bg-[#050A17]">
            <div className="text-[11px] text-slate-500">Chapters</div>
            <div className="font-mono text-xl font-bold text-[#1E3A8A] dark:text-sky-300">
              {totalChapters}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#172544] dark:bg-[#050A17]">
            <div className="text-[11px] text-slate-500">Sample Papers</div>
            <div className="font-mono text-xl font-bold text-[#6D28D9] dark:text-violet-300">
              {content.samplePapers.length}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#172544] dark:bg-[#050A17]">
            <div className="text-[11px] text-slate-500">Question Bank</div>
            <div className="font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {content.questions.length}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#172544] dark:bg-[#050A17]">
            <div className="text-[11px] text-slate-500">Tutorials</div>
            <div className="font-mono text-xl font-bold text-[#0284C7] dark:text-sky-300">
              {content.tutorials.length}
            </div>
          </div>
        </div>

        {/* Management Tabs */}
        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-4 dark:border-[#172544]">
          {(
            [
              { id: 'papers', label: 'Sample Papers & PDFs', icon: FileUp },
              { id: 'tutorials', label: 'Video Tutorials', icon: Video },
              { id: 'chapters', label: 'Chapters', icon: BookPlus },
              { id: 'questions', label: 'Question Bank & Bulk', icon: HelpCircle },
              { id: 'challenges', label: 'Quizzes & Badges', icon: CalendarCheck },
              { id: 'updates', label: 'Daily Updates & Alerts', icon: Megaphone },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id);
                  setFeedback(null);
                }}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#1E3A8A] text-white dark:bg-blue-600'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {feedback && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/35 dark:bg-emerald-950/35 dark:text-emerald-200'
                : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/35 dark:bg-rose-950/35 dark:text-rose-200'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      {/* Tab 1: Sample Papers & PDF Upload */}
      {activeTab === 'papers' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setFeedback(null);
              try {
                await apiRequest('/api/admin/sample-papers', {
                  method: 'POST',
                  body: JSON.stringify({
                    title: paperTitle,
                    subjectId: paperSubject,
                    difficulty: paperDifficulty,
                    durationMinutes: Number(paperDuration),
                    totalMarks: Number(paperMarks),
                    yearLabel: paperYear,
                    description: paperDesc,
                    pdfUrl: paperPdfUrl || undefined,
                  }),
                });
                await refreshContent();
                setPaperTitle('');
                setPaperDesc('');
                setPaperPdfUrl('');
                setFeedback({ type: 'ok', text: 'Sample paper published successfully.' });
              } catch (err) {
                setFeedback({
                  type: 'err',
                  text: err instanceof Error ? err.message : 'Failed to save sample paper.',
                });
              }
            }}
            className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 lg:col-span-6 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Add Sample Paper / Upload PDF Material
            </h3>
            <input
              type="text"
              placeholder="Paper title (e.g. Science Part 1 Prelim Paper 2026)"
              value={paperTitle}
              onChange={(e) => setPaperTitle(e.target.value)}
              required
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={paperSubject}
                onChange={(e) => setPaperSubject(e.target.value as SscSubjectId)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              >
                {content.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select
                value={paperDifficulty}
                onChange={(e) => setPaperDifficulty(e.target.value as DifficultyLevel)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="number"
                min="5"
                max="180"
                placeholder="Minutes"
                value={paperDuration}
                onChange={(e) => setPaperDuration(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
              <input
                type="number"
                min="5"
                max="100"
                placeholder="Max marks"
                value={paperMarks}
                onChange={(e) => setPaperMarks(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
              <input
                type="text"
                placeholder="Label / Year"
                value={paperYear}
                onChange={(e) => setPaperYear(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Paper description & covered chapters…"
              value={paperDesc}
              onChange={(e) => setPaperDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3 space-y-2 dark:border-[#1E325C] dark:bg-[#050A17]">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Optional PDF Upload (max 10 MB, saved safely on server):
              </label>
              <input
                type="file"
                accept="application/pdf,.pdf"
                disabled={uploadingPdf}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handlePdfUpload(file);
                }}
                className="block w-full text-xs text-slate-600 dark:text-slate-300"
              />
              {paperPdfUrl && (
                <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                  Attached: {paperPdfUrl}
                </div>
              )}
            </div>
            <button
              type="submit"
              className="h-10 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#6D28D9] text-xs font-semibold text-white"
            >
              Publish Sample Paper
            </button>
          </form>

          <div className="space-y-2.5 rounded-3xl border border-slate-200 bg-white p-5 lg:col-span-6 dark:border-[#1B2B4B] dark:bg-[#0A1328]">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Published Sample Papers ({content.samplePapers.length})
            </h3>
            <ul className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {content.samplePapers.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 dark:border-[#172544] dark:bg-[#050A17]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {p.title}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {p.subjectId} · {p.difficulty} · {p.totalMarks}M
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/sample-papers/${p.id}`, {
                        method: 'DELETE',
                      });
                      await refreshContent();
                    }}
                    aria-label="Delete sample paper"
                    className="cursor-pointer p-1.5 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Tab 2: Video Tutorials */}
      {activeTab === 'tutorials' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setFeedback(null);
              try {
                await apiRequest('/api/admin/tutorials', {
                  method: 'POST',
                  body: JSON.stringify({
                    title: vidTitle,
                    subjectId: vidSubject,
                    chapterTitle: vidChapter,
                    youtubeUrl: vidUrl,
                    duration: vidDuration,
                    description: vidDesc,
                  }),
                });
                await refreshContent();
                setVidTitle('');
                setVidUrl('');
                setVidDesc('');
                setFeedback({ type: 'ok', text: 'YouTube tutorial added and verified.' });
              } catch (err) {
                setFeedback({
                  type: 'err',
                  text: err instanceof Error ? err.message : 'Failed to add tutorial.',
                });
              }
            }}
            className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 lg:col-span-6 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Add YouTube Tutorial
              </h3>
              <button
                type="button"
                disabled={loadingSamples}
                onClick={() => void handleLoadSampleTutorials()}
                className="cursor-pointer text-xs font-semibold text-[#6D28D9] hover:underline dark:text-violet-300"
              >
                + Load Sample Tutorials
              </button>
            </div>
            <input
              type="text"
              placeholder="Video lesson title"
              value={vidTitle}
              onChange={(e) => setVidTitle(e.target.value)}
              required
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={vidSubject}
                onChange={(e) => setVidSubject(e.target.value as SscSubjectId)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              >
                {content.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Chapter name"
                value={vidChapter}
                onChange={(e) => setVidChapter(e.target.value)}
                required
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={vidUrl}
                onChange={(e) => setVidUrl(e.target.value)}
                required
                className="col-span-2 h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
              <input
                type="text"
                placeholder="Duration (e.g. 18:40)"
                value={vidDuration}
                onChange={(e) => setVidDuration(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Short lesson description…"
              value={vidDesc}
              onChange={(e) => setVidDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
            <button
              type="submit"
              className="h-10 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#6D28D9] text-xs font-semibold text-white"
            >
              Save Video Tutorial
            </button>
          </form>

          <div className="space-y-2.5 rounded-3xl border border-slate-200 bg-white p-5 lg:col-span-6 dark:border-[#1B2B4B] dark:bg-[#0A1328]">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Published Tutorials ({content.tutorials.length})
            </h3>
            {content.tutorials.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                No tutorials yet. Click "+ Load Sample Tutorials" or paste a YouTube link on the left.
              </p>
            ) : (
              <ul className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {content.tutorials.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 dark:border-[#172544] dark:bg-[#050A17]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {t.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {t.subjectId} · {t.chapterTitle} · {t.duration}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/api/admin/tutorials/${t.id}`, {
                          method: 'DELETE',
                        });
                        await refreshContent();
                      }}
                      className="cursor-pointer p-1.5 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Chapters */}
      {activeTab === 'chapters' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setFeedback(null);
            try {
              await apiRequest('/api/admin/chapters', {
                method: 'POST',
                body: JSON.stringify({
                  subjectId: chapSubject,
                  title: chapTitle,
                  titleMr: chapTitleMr || chapTitle,
                  difficulty: chapDifficulty,
                  summary: chapSummary,
                  summaryMr: chapSummary,
                }),
              });
              await refreshContent();
              setChapTitle('');
              setChapTitleMr('');
              setChapSummary('');
              setFeedback({ type: 'ok', text: 'Chapter added to SSC subject.' });
            } catch (err) {
              setFeedback({
                type: 'err',
                text: err instanceof Error ? err.message : 'Failed to add chapter.',
              });
            }
          }}
          className="max-w-2xl space-y-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Add Chapter to SSC Subject
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            <select
              value={chapSubject}
              onChange={(e) => setChapSubject(e.target.value as SscSubjectId)}
              className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            >
              {content.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={chapDifficulty}
              onChange={(e) => setChapDifficulty(e.target.value as DifficultyLevel)}
              className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="Chapter title (English)"
            value={chapTitle}
            onChange={(e) => setChapTitle(e.target.value)}
            required
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
          />
          <input
            type="text"
            placeholder="Chapter title (Marathi, optional)"
            value={chapTitleMr}
            onChange={(e) => setChapTitleMr(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
          />
          <textarea
            rows={3}
            placeholder="Chapter summary & key notes…"
            value={chapSummary}
            onChange={(e) => setChapSummary(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
          />
          <button
            type="submit"
            className="h-10 cursor-pointer rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#6D28D9] px-5 text-xs font-semibold text-white"
          >
            Add Chapter
          </button>
        </form>
      )}

      {/* Tab 4: Quiz & Questions (Add, Edit, Tags, Quality Review, Bulk JSON Upload) */}
      {activeTab === 'questions' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setFeedback(null);
                const payload = {
                  subjectId: qSubject,
                  chapterTitle: qChapter || 'General',
                  kind: qKind,
                  difficulty: qDifficulty,
                  categoryTag: qCategoryTag,
                  qualityReviewed: qQualityReviewed,
                  marks: Number(qMarks),
                  question: qText,
                  options: qKind === 'mcq' ? [qOptA, qOptB, qOptC, qOptD] : undefined,
                  correctOptionIndex: qKind === 'mcq' ? Number(qCorrectIdx) : undefined,
                  solution: qSolution,
                };
                try {
                  if (editingQuestionId) {
                    await apiRequest(`/api/admin/questions/${editingQuestionId}`, {
                      method: 'PUT',
                      body: JSON.stringify(payload),
                    });
                    setFeedback({ type: 'ok', text: 'Question updated in Question Bank.' });
                  } else {
                    await apiRequest('/api/admin/questions', {
                      method: 'POST',
                      body: JSON.stringify(payload),
                    });
                    setFeedback({
                      type: 'ok',
                      text: 'Question added to Question Bank & Practice Tests.',
                    });
                  }
                  await refreshContent();
                  cancelEditingQuestion();
                } catch (err) {
                  setFeedback({
                    type: 'err',
                    text: err instanceof Error ? err.message : 'Failed to save question.',
                  });
                }
              }}
              className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 lg:col-span-6 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingQuestionId ? 'Edit Question' : 'Add Practice Question / MCQ'}
                </h3>
                {editingQuestionId && (
                  <button
                    type="button"
                    onClick={cancelEditingQuestion}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-300"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Cancel Edit</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={qSubject}
                  onChange={(e) => setQSubject(e.target.value as SscSubjectId)}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                >
                  {content.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Chapter title"
                  value={qChapter}
                  onChange={(e) => setQChapter(e.target.value)}
                  required
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                />
              </div>

              <div className="grid grid-cols-4 gap-2">
                <select
                  value={qKind}
                  onChange={(e) => setQKind(e.target.value as QuestionKind)}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                >
                  <option value="mcq">MCQ</option>
                  <option value="short">Short Answer</option>
                  <option value="long">Long Answer</option>
                </select>
                <select
                  value={qDifficulty}
                  onChange={(e) => setQDifficulty(e.target.value as DifficultyLevel)}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
                <select
                  value={qCategoryTag}
                  onChange={(e) => setQCategoryTag(e.target.value as QuestionCategoryTag)}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                >
                  {CATEGORY_TAGS.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={qMarks}
                  onChange={(e) => setQMarks(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={qQualityReviewed}
                  onChange={(e) => setQQualityReviewed(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                <span>Mark question as Quality Reviewed (Board Syllabus Verified)</span>
              </label>

              <textarea
                rows={2}
                placeholder="Enter question…"
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
              {qKind === 'mcq' && (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Option A"
                      value={qOptA}
                      onChange={(e) => setQOptA(e.target.value)}
                      required
                      className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Option B"
                      value={qOptB}
                      onChange={(e) => setQOptB(e.target.value)}
                      required
                      className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Option C"
                      value={qOptC}
                      onChange={(e) => setQOptC(e.target.value)}
                      required
                      className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Option D"
                      value={qOptD}
                      onChange={(e) => setQOptD(e.target.value)}
                      required
                      className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                    />
                  </div>
                  <select
                    value={qCorrectIdx}
                    onChange={(e) => setQCorrectIdx(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                  >
                    <option value="0">Correct Option: A</option>
                    <option value="1">Correct Option: B</option>
                    <option value="2">Correct Option: C</option>
                    <option value="3">Correct Option: D</option>
                  </select>
                </div>
              )}
              <textarea
                rows={2}
                placeholder="Step-by-step solution / explanation…"
                value={qSolution}
                onChange={(e) => setQSolution(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
              <button
                type="submit"
                className="h-10 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#6D28D9] text-xs font-semibold text-white"
              >
                {editingQuestionId ? 'Save Changes' : 'Add Question'}
              </button>
            </form>

            <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 lg:col-span-6 dark:border-[#1B2B4B] dark:bg-[#0A1328]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Question Bank ({filteredBankQuestions.length})
                </h3>
                <input
                  type="text"
                  placeholder="Filter bank..."
                  value={qBankFilter}
                  onChange={(e) => setQBankFilter(e.target.value)}
                  className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                />
              </div>

              <ul className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
                {filteredBankQuestions.slice(0, 60).map((q) => (
                  <li
                    key={q.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 dark:border-[#172544] dark:bg-[#050A17]"
                  >
                    <div className="min-w-0">
                      <div className="line-clamp-1 text-xs font-bold text-slate-900 dark:text-white">
                        {q.question}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {q.subjectId} · {q.kind.toUpperCase()} · {q.difficulty}
                        {q.categoryTag ? ` · ${q.categoryTag}` : ''}
                        {q.qualityReviewed ? ' · Reviewed' : ' · Draft'}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/admin/questions/${q.id}/review`, {
                            method: 'PATCH',
                            body: JSON.stringify({ qualityReviewed: !q.qualityReviewed }),
                          });
                          await refreshContent();
                        }}
                        title="Toggle Quality Reviewed"
                        className={`cursor-pointer p-1 ${
                          q.qualityReviewed ? 'text-emerald-500' : 'text-slate-400 hover:text-emerald-500'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditingQuestion(q)}
                        aria-label="Edit question"
                        className="cursor-pointer p-1 text-slate-400 hover:text-sky-500"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/admin/questions/${q.id}`, {
                            method: 'DELETE',
                          });
                          await refreshContent();
                        }}
                        aria-label="Delete question"
                        className="cursor-pointer p-1 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bulk JSON Question Upload */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setFeedback(null);
              try {
                const parsed = JSON.parse(bulkJsonInput);
                const payload = Array.isArray(parsed) ? { questions: parsed } : parsed;
                const res = (await apiRequest('/api/admin/questions/bulk', {
                  method: 'POST',
                  body: JSON.stringify(payload),
                })) as { addedCount?: number };
                await refreshContent();
                setBulkJsonInput('');
                setFeedback({
                  type: 'ok',
                  text: `Bulk uploaded ${res.addedCount || 0} questions successfully.`,
                });
              } catch (err) {
                setFeedback({
                  type: 'err',
                  text:
                    err instanceof Error
                      ? err.message
                      : 'Invalid JSON array. Check question object formatting.',
                });
              }
            }}
            className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <Upload className="h-4 w-4 text-[#0284C7]" />
                  <span>Bulk JSON Question Upload</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Paste a JSON array of questions (1–100 objects with subjectId, chapterTitle, kind, difficulty, marks, question, options, correctOptionIndex, solution, categoryTag).
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setBulkJsonInput(
                    JSON.stringify(
                      [
                        {
                          subjectId: 'maths-1',
                          chapterTitle: 'Arithmetic Progression',
                          kind: 'mcq',
                          difficulty: 'Easy',
                          marks: 1,
                          categoryTag: 'Exam-Style',
                          qualityReviewed: true,
                          question: 'Find the common difference d for the A.P. 4, 9, 14, 19, ...',
                          options: ['4', '5', '6', '9'],
                          correctOptionIndex: 1,
                          solution: 'd = t2 - t1 = 9 - 4 = 5.',
                        },
                      ],
                      null,
                      2
                    )
                  )
                }
                className="cursor-pointer text-xs font-semibold text-[#0284C7] hover:underline dark:text-sky-300"
              >
                Insert Sample JSON Template
              </button>
            </div>
            <textarea
              rows={5}
              value={bulkJsonInput}
              onChange={(e) => setBulkJsonInput(e.target.value)}
              placeholder='[{"subjectId": "maths-1", "chapterTitle": "...", "kind": "mcq", ...}]'
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
            <button
              type="submit"
              className="h-10 cursor-pointer rounded-xl bg-[#1E3A8A] px-5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Upload Questions JSON
            </button>
          </form>
        </div>
      )}

      {/* Tab 5: Schedule Daily Quiz, Daily Challenge, Mystery Question & Badges */}
      {activeTab === 'challenges' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Schedule Daily Quiz */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setFeedback(null);
                try {
                  await apiRequest('/api/admin/daily-quiz', {
                    method: 'PUT',
                    body: JSON.stringify({
                      dateKey: schedDateKey,
                      title: schedTitle,
                      questionIds: schedSelectedIds,
                    }),
                  });
                  await refreshContent();
                  setFeedback({
                    type: 'ok',
                    text: `Scheduled Daily Quiz for ${schedDateKey} (${schedSelectedIds.length} MCQs).`,
                  });
                } catch (err) {
                  setFeedback({
                    type: 'err',
                    text: err instanceof Error ? err.message : 'Failed to schedule daily quiz.',
                  });
                }
              }}
              className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
            >
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <CalendarCheck className="h-4 w-4 text-[#0284C7]" />
                <span>Schedule Daily Quiz (1–10 MCQs)</span>
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  value={schedDateKey}
                  onChange={(e) => setSchedDateKey(e.target.value)}
                  required
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Quiz title"
                  value={schedTitle}
                  onChange={(e) => setSchedTitle(e.target.value)}
                  required
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                />
              </div>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Select up to 10 MCQs ({schedSelectedIds.length}/10 selected):
              </div>
              <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-[#172544]">
                {mcqBank.map((q) => {
                  const checked = schedSelectedIds.includes(q.id);
                  return (
                    <label
                      key={q.id}
                      className="flex cursor-pointer items-start gap-2 rounded-lg p-1.5 text-xs hover:bg-slate-50 dark:hover:bg-[#050A17]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setSchedSelectedIds((prev) =>
                            checked
                              ? prev.filter((id) => id !== q.id)
                              : prev.length < 10
                                ? [...prev, q.id]
                                : prev
                          );
                        }}
                        className="mt-0.5 h-4 w-4 shrink-0"
                      />
                      <span className="line-clamp-1 text-slate-800 dark:text-slate-200">
                        <strong className="font-mono text-[10px] text-[#6D28D9]">
                          [{q.subjectId}]
                        </strong>{' '}
                        {q.question}
                      </span>
                    </label>
                  );
                })}
              </div>
              <button
                type="submit"
                className="h-10 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#6D28D9] text-xs font-semibold text-white"
              >
                Save Scheduled Daily Quiz
              </button>
            </form>

            {/* Set Daily Mystery Question */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setFeedback(null);
                try {
                  await apiRequest('/api/admin/mystery-question', {
                    method: 'PUT',
                    body: JSON.stringify({
                      dateKey: mysDateKey,
                      subjectId: mysSubject,
                      question: mysQuestion,
                      options: mysOpts,
                      correctIndex: mysCorrect,
                      explanation: mysExplanation,
                    }),
                  });
                  await refreshContent();
                  setFeedback({
                    type: 'ok',
                    text: `Daily Mystery Question saved for ${mysDateKey}.`,
                  });
                } catch (err) {
                  setFeedback({
                    type: 'err',
                    text: err instanceof Error ? err.message : 'Failed to save mystery question.',
                  });
                }
              }}
              className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
            >
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <HelpCircle className="h-4 w-4 text-[#6D28D9]" />
                <span>Manage Daily Mystery Question</span>
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  value={mysDateKey}
                  onChange={(e) => setMysDateKey(e.target.value)}
                  required
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                />
                <select
                  value={mysSubject}
                  onChange={(e) => setMysSubject(e.target.value as SscSubjectId)}
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                >
                  {content.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                placeholder="Mystery surprise question…"
                value={mysQuestion}
                onChange={(e) => setMysQuestion(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                {mysOpts.map((val, idx) => (
                  <input
                    key={idx}
                    type="text"
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    value={val}
                    onChange={(e) => {
                      const next: [string, string, string, string] = [...mysOpts] as [
                        string,
                        string,
                        string,
                        string,
                      ];
                      next[idx] = e.target.value;
                      setMysOpts(next);
                    }}
                    required
                    className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                  />
                ))}
              </div>
              <select
                value={mysCorrect}
                onChange={(e) => setMysCorrect(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              >
                <option value={0}>Correct Option: A</option>
                <option value={1}>Correct Option: B</option>
                <option value={2}>Correct Option: C</option>
                <option value={3}>Correct Option: D</option>
              </select>
              <textarea
                rows={2}
                placeholder="Explanation…"
                value={mysExplanation}
                onChange={(e) => setMysExplanation(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
              <button
                type="submit"
                className="h-10 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#6D28D9] text-xs font-semibold text-white"
              >
                Publish Mystery Question
              </button>
            </form>
          </div>

          {/* Daily Challenge 5-Activity Set Manager */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setFeedback(null);
              try {
                await apiRequest('/api/admin/daily-challenge', {
                  method: 'PUT',
                  body: JSON.stringify({
                    dateKey: dcDateKey,
                    activities: dcActivities,
                  }),
                });
                await refreshContent();
                setFeedback({
                  type: 'ok',
                  text: `5 Daily Challenge activities published for ${dcDateKey}.`,
                });
              } catch (err) {
                setFeedback({
                  type: 'err',
                  text: err instanceof Error ? err.message : 'Failed to save Daily Challenge.',
                });
              }
            }}
            className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Sparkles className="h-4 w-4 text-emerald-500" />
                <span>Manage 5-Activity Daily Learning Challenge</span>
              </h3>
              <input
                type="date"
                value={dcDateKey}
                onChange={(e) => setDcDateKey(e.target.value)}
                required
                className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {dcActivities.map((act, idx) => (
                <div
                  key={act.id}
                  className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-[#172544] dark:bg-[#050A17]"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#6D28D9] dark:text-sky-300">
                    <span>
                      Activity #{idx + 1} · {act.type.toUpperCase()}
                    </span>
                    <input
                      type="text"
                      value={act.title}
                      onChange={(e) => {
                        const copy = [...dcActivities];
                        copy[idx] = { ...copy[idx], title: e.target.value };
                        setDcActivities(copy);
                      }}
                      required
                      className="h-7 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Question prompt…"
                    value={act.question}
                    onChange={(e) => {
                      const copy = [...dcActivities];
                      copy[idx] = { ...copy[idx], question: e.target.value };
                      setDcActivities(copy);
                    }}
                    required
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    {act.options.map((opt, optIdx) => (
                      <input
                        key={optIdx}
                        type="text"
                        placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                        value={opt}
                        onChange={(e) => {
                          const copy = [...dcActivities];
                          const nextOpts: [string, string, string, string] = [
                            ...copy[idx].options,
                          ] as [string, string, string, string];
                          nextOpts[optIdx] = e.target.value;
                          copy[idx] = { ...copy[idx], options: nextOpts };
                          setDcActivities(copy);
                        }}
                        required
                        className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={act.correctIndex}
                      onChange={(e) => {
                        const copy = [...dcActivities];
                        copy[idx] = { ...copy[idx], correctIndex: Number(e.target.value) };
                        setDcActivities(copy);
                      }}
                      className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
                    >
                      <option value={0}>Ans: A</option>
                      <option value={1}>Ans: B</option>
                      <option value={2}>Ans: C</option>
                      <option value={3}>Ans: D</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Short explanation…"
                      value={act.explanation}
                      onChange={(e) => {
                        const copy = [...dcActivities];
                        copy[idx] = { ...copy[idx], explanation: e.target.value };
                        setDcActivities(copy);
                      }}
                      required
                      className="col-span-2 h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
            <button
              type="submit"
              className="h-10 cursor-pointer rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#6D28D9] px-5 text-xs font-semibold text-white"
            >
              Save All 5 Daily Challenge Activities
            </button>
          </form>

          {/* Manage Achievements & Badges */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setFeedback(null);
              try {
                await apiRequest('/api/admin/achievements', {
                  method: 'PUT',
                  body: JSON.stringify({ achievementDefinitions: achievementsDraft }),
                });
                await refreshContent();
                setFeedback({ type: 'ok', text: 'Achievement badge rules saved.' });
              } catch (err) {
                setFeedback({
                  type: 'err',
                  text: err instanceof Error ? err.message : 'Failed to update achievements.',
                });
              }
            }}
            className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Award className="h-4 w-4 text-amber-500" />
              <span>Manage Achievements & Badges (9 Badges)</span>
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {achievementsDraft.map((def, idx) => (
                <div
                  key={def.id}
                  className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-[#172544] dark:bg-[#050A17]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#6D28D9] dark:text-sky-300">
                      {def.id}
                    </span>
                    <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold">
                      <input
                        type="checkbox"
                        checked={def.enabled}
                        onChange={(e) => {
                          const copy = [...achievementsDraft];
                          copy[idx] = { ...copy[idx], enabled: e.target.checked };
                          setAchievementsDraft(copy);
                        }}
                      />
                      <span>Enabled</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    value={def.title}
                    onChange={(e) => {
                      const copy = [...achievementsDraft];
                      copy[idx] = { ...copy[idx], title: e.target.value };
                      setAchievementsDraft(copy);
                    }}
                    className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
                  />
                  <input
                    type="text"
                    value={def.description}
                    onChange={(e) => {
                      const copy = [...achievementsDraft];
                      copy[idx] = { ...copy[idx], description: e.target.value };
                      setAchievementsDraft(copy);
                    }}
                    className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-slate-200"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500">Target:</span>
                    <input
                      type="number"
                      min={1}
                      max={5000}
                      value={def.targetValue}
                      onChange={(e) => {
                        const copy = [...achievementsDraft];
                        copy[idx] = { ...copy[idx], targetValue: Number(e.target.value) || 1 };
                        setAchievementsDraft(copy);
                      }}
                      className="h-8 w-20 rounded-lg border border-slate-200 bg-white px-2 font-mono text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
            <button
              type="submit"
              className="h-10 cursor-pointer rounded-xl bg-[#1E3A8A] px-5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Save Badge Configuration
            </button>
          </form>
        </div>
      )}

      {/* Tab 6: Daily Updates & Announcements */}
      {activeTab === 'updates' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setFeedback(null);
              try {
                await apiRequest('/api/admin/daily-updates', {
                  method: 'PUT',
                  body: JSON.stringify({
                    wordOfTheDay: {
                      ...content.dailyUpdates.wordOfTheDay,
                      word: wordText,
                      meaning: wordMeaning,
                      marathiMeaning: wordMarathi,
                    },
                    scienceFact: {
                      ...content.dailyUpdates.scienceFact,
                      title: factTitle,
                      detail: factDetail,
                    },
                    studyTip: {
                      title: tipTitle,
                      detail: tipDetail,
                    },
                  }),
                });
                await refreshContent();
                setFeedback({ type: 'ok', text: 'Daily educational updates saved.' });
              } catch (err) {
                setFeedback({
                  type: 'err',
                  text: err instanceof Error ? err.message : 'Failed to update daily feed.',
                });
              }
            }}
            className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1B2B4B] dark:bg-[#0A1328]"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Newspaper className="h-4 w-4 text-[#0284C7]" />
              <span>Edit Daily Educational Content</span>
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Word of the Day"
                value={wordText}
                onChange={(e) => setWordText(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
              <input
                type="text"
                placeholder="Marathi meaning"
                value={wordMarathi}
                onChange={(e) => setWordMarathi(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
            </div>
            <input
              type="text"
              placeholder="Word meaning"
              value={wordMeaning}
              onChange={(e) => setWordMeaning(e.target.value)}
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
            <input
              type="text"
              placeholder="Science fact title"
              value={factTitle}
              onChange={(e) => setFactTitle(e.target.value)}
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
            <textarea
              rows={2}
              placeholder="Science fact detail"
              value={factDetail}
              onChange={(e) => setFactDetail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
            <input
              type="text"
              placeholder="Study tip title"
              value={tipTitle}
              onChange={(e) => setTipTitle(e.target.value)}
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
            <textarea
              rows={2}
              placeholder="Study tip detail"
              value={tipDetail}
              onChange={(e) => setTipDetail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
            <button
              type="submit"
              className="h-10 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#6D28D9] text-xs font-semibold text-white"
            >
              Update Daily Feed
            </button>
          </form>

          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1B2B4B] dark:bg-[#0A1328]">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setFeedback(null);
                try {
                  await apiRequest('/api/admin/announcements', {
                    method: 'POST',
                    body: JSON.stringify({
                      title: annTitle,
                      body: annBody,
                      tag: annTag,
                      linkUrl: annUrl || undefined,
                      linkLabel: annUrl ? 'Open Link' : undefined,
                    }),
                  });
                  await refreshContent();
                  setAnnTitle('');
                  setAnnBody('');
                  setAnnUrl('');
                  setFeedback({ type: 'ok', text: 'Announcement published.' });
                } catch (err) {
                  setFeedback({
                    type: 'err',
                    text: err instanceof Error ? err.message : 'Failed to publish announcement.',
                  });
                }
              }}
              className="space-y-2.5"
            >
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Manage Announcements
              </h3>
              <input
                type="text"
                placeholder="Announcement headline"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                required
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
              <textarea
                rows={2}
                placeholder="Announcement details"
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={annTag}
                  onChange={(e) =>
                    setAnnTag(
                      e.target.value as 'Exam Alert' | 'Study Resource' | 'Platform Update'
                    )
                  }
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                >
                  <option value="Exam Alert">Exam Alert</option>
                  <option value="Study Resource">Study Resource</option>
                  <option value="Platform Update">Platform Update</option>
                </select>
                <input
                  type="url"
                  placeholder="Optional reference URL"
                  value={annUrl}
                  onChange={(e) => setAnnUrl(e.target.value)}
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="h-9 w-full cursor-pointer rounded-xl bg-[#1E3A8A] text-xs font-semibold text-white"
              >
                Publish Announcement
              </button>
            </form>

            <ul className="space-y-2 border-t border-slate-100 pt-3 dark:border-[#172544]">
              {content.announcements.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 dark:border-[#172544] dark:bg-[#050A17]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {a.title}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {a.tag} · {a.date}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/announcements/${a.id}`, {
                        method: 'DELETE',
                      });
                      await refreshContent();
                    }}
                    className="cursor-pointer p-1 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
