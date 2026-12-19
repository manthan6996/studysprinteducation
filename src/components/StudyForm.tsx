import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Plus, Save, X } from 'lucide-react';
import {
  ConfidenceLevel,
  StudyFormErrors,
  StudyFormValues,
  StudySession,
} from '../types/study';
import {
  CONFIDENCE_LABELS,
  getTodayDateString,
  PRESET_SUBJECTS,
  validateStudyForm,
} from '../utils/studyLogic';
import { EASE_PREMIUM } from './MotionPrimitives';

interface StudyFormProps {
  editingSession: StudySession | null;
  knownSubjects: string[];
  onSave: (values: {
    date: string;
    subject: string;
    minutes: number;
    confidence: ConfidenceLevel;
  }) => void;
  onCancelEdit: () => void;
}

export function StudyForm({
  editingSession,
  knownSubjects,
  onSave,
  onCancelEdit,
}: StudyFormProps) {
  const [values, setValues] = useState<StudyFormValues>({
    date: getTodayDateString(),
    subject: '',
    minutes: '',
    confidence: null,
  });
  const [errors, setErrors] = useState<StudyFormErrors>({});
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (editingSession) {
      setValues({
        date: editingSession.date,
        subject: editingSession.subject,
        minutes: String(editingSession.minutes),
        confidence: editingSession.confidence,
      });
      setErrors({});
    } else {
      setValues({
        date: getTodayDateString(),
        subject: '',
        minutes: '',
        confidence: null,
      });
      setErrors({});
    }
  }, [editingSession]);

  const subjectSuggestions = Array.from(
    new Set([...knownSubjects, ...PRESET_SUBJECTS])
  );

  const quickChips = subjectSuggestions.slice(0, 6);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateStudyForm(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    onSave({
      date: values.date.trim(),
      subject: values.subject.trim(),
      minutes: Number(values.minutes.trim()),
      confidence: values.confidence as ConfidenceLevel,
    });

    setToast(editingSession ? 'Session updated successfully.' : 'Session added to history.');
    window.setTimeout(() => setToast(''), 2600);

    if (!editingSession) {
      setValues({
        date: getTodayDateString(),
        subject: '',
        minutes: '',
        confidence: null,
      });
    }
    setErrors({});
  };

  return (
    <section
      id="log-session"
      data-tour="log-session-form"
      aria-labelledby="study-form-heading"
      className={`glass-surface rounded-3xl p-5 transition-all duration-300 sm:p-6 ${
        editingSession
          ? 'ring-1 ring-violet-400/55 shadow-[0_14px_34px_-12px_rgba(124,58,237,0.3)]'
          : ''
      }`}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="study-form-heading"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            {editingSession ? 'Edit Study Session' : 'Log a Study Session'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {editingSession
              ? 'Update any field below and save your changes immediately.'
              : 'Record date, subject, minutes studied, and confidence (1–5).'}
          </p>
        </div>

        <AnimatePresence>
          {toast && (
            <motion.span
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: EASE_PREMIUM }}
              role="status"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{toast}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Date */}
          <div className="space-y-1.5">
            <label
              htmlFor="session-date"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Date
            </label>
            <input
              id="session-date"
              type="date"
              max={getTodayDateString()}
              value={values.date}
              onChange={(e) => {
                setValues((v) => ({ ...v, date: e.target.value }));
                setErrors((err) => ({ ...err, date: undefined }));
              }}
              className={`h-11 w-full rounded-xl border bg-slate-50 px-3 font-mono text-sm text-slate-900 transition-all focus:bg-white focus:ring-2 focus:outline-none dark:bg-[#050A17] dark:text-white dark:focus:bg-[#081024] ${
                errors.date
                  ? 'border-rose-500 focus:border-rose-400 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-[#0284C7] focus:ring-sky-500/20 dark:border-[#1E325C]'
              }`}
            />
            <AnimatePresence>
              {errors.date && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-rose-600 dark:text-rose-400"
                  role="alert"
                >
                  {errors.date}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Subject */}
          <div className="space-y-1.5">
            <label
              htmlFor="session-subject"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Subject
            </label>
            <input
              id="session-subject"
              type="text"
              list="studysprint-subject-list"
              maxLength={50}
              placeholder="e.g. Science or Maths – Algebra"
              value={values.subject}
              onChange={(e) => {
                setValues((v) => ({ ...v, subject: e.target.value }));
                setErrors((err) => ({ ...err, subject: undefined }));
              }}
              className={`h-11 w-full rounded-xl border bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:bg-white focus:ring-2 focus:outline-none dark:bg-[#050A17] dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-[#081024] ${
                errors.subject
                  ? 'border-rose-500 focus:border-rose-400 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-[#0284C7] focus:ring-sky-500/20 dark:border-[#1E325C]'
              }`}
            />
            <datalist id="studysprint-subject-list">
              {subjectSuggestions.map((subj) => (
                <option key={subj} value={subj} />
              ))}
            </datalist>
            <AnimatePresence>
              {errors.subject && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-rose-600 dark:text-rose-400"
                  role="alert"
                >
                  {errors.subject}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Minutes studied */}
          <div className="space-y-1.5">
            <label
              htmlFor="session-minutes"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Minutes studied
            </label>
            <input
              id="session-minutes"
              type="number"
              inputMode="numeric"
              min="1"
              max="1440"
              step="1"
              placeholder="e.g. 45"
              value={values.minutes}
              onChange={(e) => {
                setValues((v) => ({ ...v, minutes: e.target.value }));
                setErrors((err) => ({ ...err, minutes: undefined }));
              }}
              className={`h-11 w-full rounded-xl border bg-slate-50 px-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:bg-white focus:ring-2 focus:outline-none dark:bg-[#050A17] dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-[#081024] ${
                errors.minutes
                  ? 'border-rose-500 focus:border-rose-400 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-[#0284C7] focus:ring-sky-500/20 dark:border-[#1E325C]'
              }`}
            />
            <AnimatePresence>
              {errors.minutes && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-rose-600 dark:text-rose-400"
                  role="alert"
                >
                  {errors.minutes}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Confidence (1 to 5) */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Confidence (1–5)
            </span>
            <div
              role="radiogroup"
              aria-label="Confidence rating from 1 to 5"
              className="grid grid-cols-5 gap-1.5"
            >
              {([1, 2, 3, 4, 5] as ConfidenceLevel[]).map((level) => {
                const selected = values.confidence === level;
                return (
                  <motion.button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    whileTap={{ scale: 0.9 }}
                    title={`${level} – ${CONFIDENCE_LABELS[level]}`}
                    onClick={() => {
                      setValues((v) => ({ ...v, confidence: level }));
                      setErrors((err) => ({ ...err, confidence: undefined }));
                    }}
                    className={`h-11 cursor-pointer rounded-xl border font-mono text-sm font-bold transition-all ${
                      selected
                        ? 'border-transparent bg-gradient-to-br from-[#1E3A8A] via-[#6D28D9] to-[#0284C7] text-white shadow-md shadow-indigo-500/25'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-300 dark:hover:border-sky-400/50 dark:hover:text-white'
                    }`}
                  >
                    {level}
                  </motion.button>
                );
              })}
            </div>
            {errors.confidence ? (
              <p className="text-xs text-rose-600 dark:text-rose-400" role="alert">
                {errors.confidence}
              </p>
            ) : (
              values.confidence && (
                <p className="text-[11px] font-medium text-[#6D28D9] dark:text-sky-300">
                  {values.confidence}/5 — {CONFIDENCE_LABELS[values.confidence]}
                </p>
              )
            )}
          </div>
        </div>

        {/* One-tap Subject Quick Picks (keeps all subjects as-is) */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="mr-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Quick pick:
          </span>
          {quickChips.map((subj) => {
            const active = values.subject === subj;
            return (
              <button
                key={subj}
                type="button"
                onClick={() => {
                  setValues((v) => ({ ...v, subject: subj }));
                  setErrors((err) => ({ ...err, subject: undefined }));
                }}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                  active
                    ? 'border-[#6D28D9] bg-purple-50 text-[#6D28D9] dark:border-sky-400/60 dark:bg-sky-500/15 dark:text-sky-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-300 hover:text-slate-900 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-400 dark:hover:border-sky-400/40 dark:hover:text-slate-200'
                }`}
              >
                {subj}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="submit"
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#1E3A8A] via-[#5B21B6] to-[#0284C7] px-5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30 btn-premium"
          >
            {editingSession ? (
              <>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Changes</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Session</span>
              </>
            )}
          </button>

          {editingSession && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-300 dark:hover:bg-[#132242] dark:hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
