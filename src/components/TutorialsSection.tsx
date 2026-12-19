import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Heart,
  Play,
  PlayCircle,
  Plus,
  Search,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import {
  PlatformContent,
  SscSubject,
  SscSubjectId,
  VideoTutorial,
} from '../types/ssc';
import { buildYouTubeEmbedUrl, buildYouTubeThumbnailUrl } from '../utils/youtube';
import { DemoStatsRibbon } from './DemoStatsRibbon';
import { EASE_PREMIUM } from './MotionPrimitives';
import { MiniTutorialButton } from './MiniTutorialButton';

interface TutorialsSectionProps {
  subjects: SscSubject[];
  tutorials: VideoTutorial[];
  completedVideoIds: string[];
  recentVideoIds: string[];
  favoriteVideoIds: string[];
  activeTutorialId: string | null;
  demoDataEnabled?: boolean;
  onWatchTutorial: (tutorialId: string) => void;
  onToggleComplete: (tutorialId: string) => void;
  onToggleFavorite: (tutorialId: string) => void;
  onContentUpdated: (next: PlatformContent) => void;
  onStartMiniTour: () => void;
}

export function TutorialsSection({
  subjects,
  tutorials,
  completedVideoIds,
  recentVideoIds,
  favoriteVideoIds,
  activeTutorialId,
  demoDataEnabled = true,
  onWatchTutorial,
  onToggleComplete,
  onToggleFavorite,
  onContentUpdated,
  onStartMiniTour,
}: TutorialsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [chapterFilter, setChapterFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'all' | 'favorites' | 'completed'>('all');

  const [showAddForm, setShowAddForm] = useState(false);
  const [vidTitle, setVidTitle] = useState('');
  const [vidSubject, setVidSubject] = useState<SscSubjectId>('maths-1');
  const [vidChapter, setVidChapter] = useState('');
  const [vidUrl, setVidUrl] = useState('');
  const [vidDuration, setVidDuration] = useState('20:00');
  const [vidDesc, setVidDesc] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const completedSet = useMemo(() => new Set(completedVideoIds), [completedVideoIds]);
  const favoriteSet = useMemo(() => new Set(favoriteVideoIds), [favoriteVideoIds]);

  const subjectMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of subjects) map.set(s.id, s.shortName);
    return map;
  }, [subjects]);

  const chaptersForFilter = useMemo(() => {
    const list = tutorials
      .filter((t) => subjectFilter === 'all' || t.subjectId === subjectFilter)
      .map((t) => t.chapterTitle);
    return Array.from(new Set(list));
  }, [tutorials, subjectFilter]);

  const filteredTutorials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tutorials.filter((t) => {
      if (subjectFilter !== 'all' && t.subjectId !== subjectFilter) return false;
      if (chapterFilter !== 'all' && t.chapterTitle !== chapterFilter) return false;
      if (viewMode === 'favorites' && !favoriteSet.has(t.id)) return false;
      if (viewMode === 'completed' && !completedSet.has(t.id)) return false;
      if (q && !`${t.title} ${t.chapterTitle} ${t.description}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [tutorials, subjectFilter, chapterFilter, viewMode, searchQuery, favoriteSet, completedSet]);

  const activeTutorial = useMemo(() => {
    if (activeTutorialId) {
      const found = tutorials.find((t) => t.id === activeTutorialId);
      if (found) return found;
    }
    return filteredTutorials[0] || tutorials[0] || null;
  }, [tutorials, activeTutorialId, filteredTutorials]);

  const recentlyWatched = useMemo(
    () =>
      recentVideoIds
        .map((id) => tutorials.find((t) => t.id === id))
        .filter((t): t is VideoTutorial => Boolean(t))
        .slice(0, 4),
    [recentVideoIds, tutorials]
  );

  const activeEmbedUrl = activeTutorial
    ? buildYouTubeEmbedUrl(activeTutorial.youtubeId)
    : null;

  const refreshContent = async () => {
    const res = await fetch('/api/content');
    if (res.ok) {
      const next = (await res.json()) as PlatformContent;
      onContentUpdated(next);
    }
  };

  const handleLoadSamples = async () => {
    setActionBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/tutorials/load-samples', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-Requested-With': 'StudySprint' },
      });
      const data = (await res.json()) as { addedCount?: number; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not load sample tutorials.');
      }
      await refreshContent();
      setStatusMsg({
        type: 'ok',
        text:
          data.addedCount && data.addedCount > 0
            ? `Added ${data.addedCount} Maharashtra SSC sample video tutorials!`
            : 'Sample SSC tutorials are already loaded.',
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to add sample tutorials.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleAddTutorial = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/tutorials', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'StudySprint',
        },
        body: JSON.stringify({
          title: vidTitle,
          subjectId: vidSubject,
          chapterTitle: vidChapter,
          youtubeUrl: vidUrl,
          duration: vidDuration,
          description: vidDesc,
        }),
      });
      const data = (await res.json()) as VideoTutorial & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to add tutorial.');
      }
      await refreshContent();
      onWatchTutorial(data.id);
      setVidTitle('');
      setVidChapter('');
      setVidUrl('');
      setVidDesc('');
      setShowAddForm(false);
      setStatusMsg({ type: 'ok', text: 'YouTube video tutorial added!' });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to add tutorial.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <section aria-label="SSC Video Tutorials" className="space-y-6">
      {demoDataEnabled && (
        <DemoStatsRibbon pageLabel="Video Tutorials — Unified Sample Progress" />
      )}
      {/* Header & Search Controls */}
      <div
        data-tour="video-tutorials-header"
        className="glass-surface space-y-4 rounded-3xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-[#6D28D9] dark:text-sky-300">
              Subject & Chapter Video Lessons
            </span>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Video Tutorials
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-300/80">
              Watch verified YouTube lessons embedded inside StudySprint, track completed lessons, and save favourites.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <MiniTutorialButton onClick={onStartMiniTour} />
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => void handleLoadSamples()}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-purple-200 bg-purple-50/70 px-3 text-xs font-semibold text-[#6D28D9] hover:bg-purple-100/80 disabled:opacity-50 dark:border-sky-400/25 dark:bg-[#0B1637]/80 dark:text-sky-200 dark:hover:border-sky-400/55"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Sample Tutorials</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold text-white electric-cta"
            >
              {showAddForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              <span>{showAddForm ? 'Close Form' : 'Add Tutorial'}</span>
            </button>
          </div>
        </div>

        {/* Inline Add Tutorial Form */}
        {showAddForm && (
          <form
            onSubmit={(e) => void handleAddTutorial(e)}
            className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-[#1E325C] dark:bg-[#050A17]"
          >
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Add a YouTube Video Lesson
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                placeholder="Video title"
                value={vidTitle}
                onChange={(e) => setVidTitle(e.target.value)}
                required
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
              />
              <select
                value={vidSubject}
                onChange={(e) => setVidSubject(e.target.value as SscSubjectId)}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Chapter title"
                value={vidChapter}
                onChange={(e) => setVidChapter(e.target.value)}
                required
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
              />
              <input
                type="text"
                placeholder="Duration (e.g. 24:10)"
                value={vidDuration}
                onChange={(e) => setVidDuration(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
              />
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="url"
                placeholder="YouTube URL (https://www.youtube.com/watch?v=...)"
                value={vidUrl}
                onChange={(e) => setVidUrl(e.target.value)}
                required
                className="sm:col-span-2 h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
              />
              <button
                type="submit"
                disabled={actionBusy}
                className="h-9 cursor-pointer rounded-xl bg-[#1E3A8A] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-50"
              >
                {actionBusy ? 'Saving…' : 'Save Tutorial'}
              </button>
            </div>
            <input
              type="text"
              placeholder="Short description (optional)"
              value={vidDesc}
              onChange={(e) => setVidDesc(e.target.value)}
              className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-white"
            />
          </form>
        )}

        {statusMsg && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
              statusMsg.type === 'ok'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/35 dark:bg-emerald-950/35 dark:text-emerald-200'
                : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/35 dark:bg-rose-950/35 dark:text-rose-200'
            }`}
          >
            {statusMsg.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-[#1E325C] dark:bg-[#050A17]">
            {(['all', 'favorites', 'completed'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === mode
                    ? 'bg-[#1E3A8A] text-white dark:bg-blue-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {mode === 'all'
                  ? `All (${tutorials.length})`
                  : mode === 'favorites'
                    ? `Favourites (${favoriteVideoIds.length})`
                    : `Completed (${completedVideoIds.length})`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tutorials..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 focus:border-[#0284C7] focus:outline-none dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value);
              setChapterFilter('all');
            }}
            aria-label="Filter tutorials by subject"
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
          >
            <option value="all">All 9 Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value)}
            aria-label="Filter tutorials by chapter"
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white"
          >
            <option value="all">All Chapters</option>
            {chaptersForFilter.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty State with 1-click Sample Tutorials loader + Add Tutorial */}
      <div data-tour="video-tutorials-body" className="space-y-6">
      {tutorials.length === 0 ? (
        <div className="glass-surface flex flex-col items-center gap-4 rounded-3xl px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-[#1E3A8A] dark:bg-sky-500/15 dark:text-sky-300">
            <Video className="h-7 w-7" aria-hidden="true" />
          </span>
          <div className="max-w-md space-y-1.5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Start Your SSC Video Library
            </h3>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-300/80">
              Load our verified Maharashtra Class 10 SSC sample lectures in one click, or paste your own YouTube lesson URL.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => void handleLoadSamples()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-white electric-cta disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{actionBusy ? 'Loading…' : 'Add Sample Tutorials'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-sky-400/20 dark:bg-[#050B1F]/80 dark:text-slate-200"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Custom YouTube URL</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Continue Watching Strip */}
          {recentlyWatched.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Continue Watching
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {recentlyWatched.map((vid) => (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => onWatchTutorial(vid.id)}
                    className="glass-card flex cursor-pointer items-center gap-3 rounded-2xl p-3 text-left"
                  >
                    <PlayCircle className="h-5 w-5 shrink-0 text-[#0284C7] dark:text-sky-300" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {vid.title}
                      </div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {subjectMap.get(vid.subjectId)} · {vid.duration}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Video Player */}
          {activeTutorial && activeEmbedUrl && (
            <div className="glass-surface overflow-hidden rounded-3xl">
              <div className="aspect-video w-full bg-slate-950">
                <iframe
                  src={activeEmbedUrl}
                  title={activeTutorial.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
              <div className="flex flex-wrap items-start justify-between gap-4 p-5">
                <div className="max-w-2xl space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#6D28D9] dark:text-violet-300">
                    <span>{subjectMap.get(activeTutorial.subjectId)}</span>
                    <span>·</span>
                    <span>{activeTutorial.chapterTitle}</span>
                    <span>·</span>
                    <span className="font-mono">{activeTutorial.duration}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {activeTutorial.title}
                  </h3>
                  {activeTutorial.description && (
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeTutorial.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(activeTutorial.id)}
                    className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      completedSet.has(activeTutorial.id)
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {completedSet.has(activeTutorial.id) ? 'Completed' : 'Mark Completed'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(activeTutorial.id)}
                    className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      favoriteSet.has(activeTutorial.id)
                        ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200'
                    }`}
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        favoriteSet.has(activeTutorial.id) ? 'fill-current' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span>{favoriteSet.has(activeTutorial.id) ? 'Saved' : 'Favourite'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tutorial Cards Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTutorials.map((vid) => {
              const thumb = buildYouTubeThumbnailUrl(vid.youtubeId);
              const isPlaying = activeTutorial?.id === vid.id;
              return (
                <motion.div
                  key={vid.id}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: EASE_PREMIUM }}
                  className={`glass-card flex flex-col justify-between overflow-hidden rounded-2xl ${
                    isPlaying
                      ? 'border-sky-400/75 ring-1 ring-sky-400/35'
                      : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onWatchTutorial(vid.id)}
                    className="group relative aspect-video w-full cursor-pointer overflow-hidden bg-slate-900 text-left"
                  >
                    {thumb && (
                      <img
                        src={thumb}
                        alt={`${vid.title} — Maharashtra SSC Class 10 video tutorial`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35 transition-colors group-hover:bg-slate-950/20">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#1E3A8A] shadow-md">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </div>
                    <span className="absolute bottom-2 right-2 rounded-md bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                      {vid.duration}
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div>
                      <div className="text-[11px] font-semibold text-[#6D28D9] dark:text-violet-300">
                        {subjectMap.get(vid.subjectId)} · {vid.chapterTitle}
                      </div>
                      <h4 className="mt-1 line-clamp-2 text-sm font-bold text-slate-900 dark:text-white">
                        {vid.title}
                      </h4>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-[#172544]">
                      <button
                        type="button"
                        onClick={() => onToggleComplete(vid.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 text-xs font-semibold ${
                          completedSet.has(vid.id)
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{completedSet.has(vid.id) ? 'Completed' : 'Complete'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavorite(vid.id)}
                        aria-label="Toggle favourite tutorial"
                        className={`cursor-pointer p-1 ${
                          favoriteSet.has(vid.id)
                            ? 'text-rose-500'
                            : 'text-slate-400 hover:text-rose-500'
                        }`}
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            favoriteSet.has(vid.id) ? 'fill-current' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </>
      )}
      </div>
    </section>
  );
}
