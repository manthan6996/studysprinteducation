import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpenCheck,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { buildSampleStudySessions } from '../data/sampleGamificationData';
import { StudySession } from '../types/study';
import {
  CONFIDENCE_LABELS,
  daysAgoDateString,
  formatDisplayDate,
  formatDuration,
  isInLast7Days,
  sortSessionsNewestFirst,
} from '../utils/studyLogic';
import { EASE_PREMIUM } from './MotionPrimitives';

interface HistorySectionProps {
  sessions: StudySession[];
  editingId: string | null;
  demoDataEnabled?: boolean;
  onEdit: (session: StudySession) => void;
  onDelete: (id: string) => void;
}

function confidenceBadgeClass(level: number): string {
  if (level <= 2) {
    return 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/35 dark:bg-rose-950/50 dark:text-rose-300';
  }
  if (level === 3) {
    return 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/35 dark:bg-amber-950/45 dark:text-amber-300';
  }
  return 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-950/45 dark:text-emerald-300';
}

export function HistorySection({
  sessions,
  editingId,
  demoDataEnabled = true,
  onEdit,
  onDelete,
}: HistorySectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [onlyLast7Days, setOnlyLast7Days] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const visibleSessions = useMemo(() => {
    if (!demoDataEnabled) return sessions;
    const sampleSessions = buildSampleStudySessions(daysAgoDateString);
    return [...sessions, ...sampleSessions];
  }, [sessions, demoDataEnabled]);

  const uniqueSubjects = useMemo(
    () =>
      Array.from(new Set(visibleSessions.map((s) => s.subject.trim()))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [visibleSessions]
  );

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortSessionsNewestFirst(visibleSessions).filter((s) => {
      if (subjectFilter !== 'all' && s.subject !== subjectFilter) return false;
      if (onlyLast7Days && !isInLast7Days(s.date)) return false;
      if (fromDate && s.date < fromDate) return false;
      if (toDate && s.date > toDate) return false;
      if (q) {
        const hay = `${s.subject} ${s.date} ${CONFIDENCE_LABELS[s.confidence]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [visibleSessions, searchQuery, subjectFilter, onlyLast7Days, fromDate, toDate]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    subjectFilter !== 'all' ||
    Boolean(fromDate) ||
    Boolean(toDate) ||
    onlyLast7Days;

  const clearFilters = () => {
    setSearchQuery('');
    setSubjectFilter('all');
    setFromDate('');
    setToDate('');
    setOnlyLast7Days(false);
  };

  return (
    <section
      aria-labelledby="history-heading"
      className="glass-surface rounded-3xl p-5 space-y-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="history-heading"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Saved History
            </h2>
            {demoDataEnabled && (
              <span className="rounded-md border border-amber-300 bg-amber-100/90 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wide text-amber-900 uppercase dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-200">
                SAMPLE DATA
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            Showing {filteredSessions.length} of {visibleSessions.length}{' '}
            {visibleSessions.length === 1 ? 'session' : 'sessions'} · Newest first · Saved in browser
          </p>
        </div>

        <AnimatePresence>
          {hasActiveFilters && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.16, ease: EASE_PREMIUM }}
              onClick={clearFilters}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] transition-colors hover:bg-sky-50 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-sky-300 dark:hover:bg-[#132242]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear filters</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Filter & Search Bar (F4) */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subject or date..."
            aria-label="Search study sessions"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:outline-none dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-[#081024]"
          />
          <AnimatePresence>
            {searchQuery && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div className="md:col-span-3">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter by subject"
            className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 transition-all focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:outline-none dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white dark:focus:bg-[#081024]"
          >
            <option value="all">All subjects</option>
            {uniqueSubjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 md:col-span-3">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setOnlyLast7Days(false);
            }}
            aria-label="From date"
            className="h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 font-mono text-xs text-slate-900 transition-all focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:outline-none dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white dark:focus:bg-[#081024]"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setOnlyLast7Days(false);
            }}
            aria-label="To date"
            className="h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 font-mono text-xs text-slate-900 transition-all focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:outline-none dark:border-[#1E325C] dark:bg-[#050A17] dark:text-white dark:focus:bg-[#081024]"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="button"
            onClick={() => {
              setOnlyLast7Days((v) => !v);
              setFromDate('');
              setToDate('');
            }}
            className={`h-10 w-full cursor-pointer whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-all ${
              onlyLast7Days
                ? 'border-transparent bg-gradient-to-r from-[#1E3A8A] via-[#5B21B6] to-[#0284C7] text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-300 dark:hover:border-sky-400/50 dark:hover:text-white'
            }`}
          >
            Last 7 days
          </button>
        </div>
      </div>

      {/* Empty states */}
      {visibleSessions.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center dark:border-[#1E325C] dark:bg-[#050A17]/60">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-[#6D28D9] dark:bg-violet-500/15 dark:text-violet-300">
            <BookOpenCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="max-w-sm text-sm text-slate-600 dark:text-slate-300">
            No study sessions saved yet. Use the form above to log your first real study session.
          </p>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center dark:border-[#1E325C] dark:bg-[#050A17]/60">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No sessions match your current search or filter.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-[#172544] dark:text-slate-400">
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Subject</th>
                  <th className="pb-3 pr-4">Duration</th>
                  <th className="pb-3 pr-4">Confidence</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#172544]/80">
                <AnimatePresence initial={false}>
                  {filteredSessions.map((session) => {
                    const isSample = session.id.startsWith('sample-session-');
                    const isEditing = !isSample && editingId === session.id;
                    const confirming = !isSample && confirmDeleteId === session.id;

                    return (
                      <motion.tr
                        key={session.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -12 }}
                        transition={{ duration: 0.22, ease: EASE_PREMIUM }}
                        className={`transition-colors ${
                          isEditing
                            ? 'bg-purple-50/70 dark:bg-violet-950/30'
                            : 'hover:bg-slate-50 dark:hover:bg-[#0F1B33]'
                        }`}
                      >
                        <td className="whitespace-nowrap py-3.5 pr-4 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                          {formatDisplayDate(session.date)}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-white">
                          <div className="flex items-center gap-2">
                            <span>{session.subject}</span>
                            {isSample && (
                              <span className="rounded-md border border-amber-300 bg-amber-100/90 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900 uppercase dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-200">
                                SAMPLE
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap py-3.5 pr-4 font-mono text-xs font-semibold text-[#0284C7] tabular-nums dark:text-sky-300">
                          {formatDuration(session.minutes)}
                        </td>
                        <td className="whitespace-nowrap py-3.5 pr-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${confidenceBadgeClass(
                              session.confidence
                            )}`}
                          >
                            {session.confidence}/5 ·{' '}
                            <span className="font-sans font-medium">
                              {CONFIDENCE_LABELS[session.confidence]}
                            </span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-3.5 text-right">
                          {isSample ? (
                            <span className="font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                              Demo Row
                            </span>
                          ) : confirming ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onDelete(session.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-rose-500"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-[#1E325C] dark:text-slate-300 dark:hover:bg-[#132242]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onEdit(session)}
                                aria-label={`Edit ${session.subject} session`}
                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-all hover:border-sky-300 hover:text-[#1E3A8A] dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-200 dark:hover:border-sky-400/60 dark:hover:text-white"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(session.id)}
                                aria-label={`Delete ${session.subject} session`}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition-all hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-[#1E325C] dark:bg-[#050A17] dark:hover:border-rose-500/50 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <ul className="space-y-2.5 sm:hidden">
            <AnimatePresence initial={false}>
              {filteredSessions.map((session) => {
                const isSample = session.id.startsWith('sample-session-');
                const isEditing = !isSample && editingId === session.id;
                const confirming = !isSample && confirmDeleteId === session.id;

                return (
                  <motion.li
                    key={session.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.22, ease: EASE_PREMIUM }}
                    className={`rounded-2xl border p-3.5 space-y-2.5 transition-colors ${
                      isEditing
                        ? 'border-violet-400/70 bg-purple-50/70 dark:border-violet-400/50 dark:bg-violet-950/30'
                        : 'border-slate-200 bg-slate-50/60 dark:border-[#172544] dark:bg-[#050A17]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 truncate text-sm font-bold text-slate-900 dark:text-white">
                          <span className="truncate">{session.subject}</span>
                          {isSample && (
                            <span className="rounded-md border border-amber-300 bg-amber-100/90 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900 uppercase dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-200">
                              SAMPLE
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                          {formatDisplayDate(session.date)}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-[#0284C7] tabular-nums dark:text-sky-300">
                        {formatDuration(session.minutes)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 dark:border-[#172544]">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold ${confidenceBadgeClass(
                          session.confidence
                        )}`}
                      >
                        {session.confidence}/5 ·{' '}
                        <span className="font-sans font-medium">
                          {CONFIDENCE_LABELS[session.confidence]}
                        </span>
                      </span>

                      {isSample ? (
                        <span className="font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                          Demo Row
                        </span>
                      ) : confirming ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDelete(session.id);
                              setConfirmDeleteId(null);
                            }}
                            className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-600 dark:border-[#1E325C] dark:text-slate-300"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEdit(session)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 dark:border-[#1E325C] dark:bg-[#0A1328] dark:text-slate-200"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(session.id)}
                            aria-label={`Delete ${session.subject} session`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-rose-600 dark:border-[#1E325C] dark:bg-[#0A1328] dark:hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </>
      )}
    </section>
  );
}
