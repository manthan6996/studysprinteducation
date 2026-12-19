import { ArrowLeft } from 'lucide-react';
import type { ThemeMode } from '../utils/storage';
import { SampleDashboardShowcase } from './SampleDashboardShowcase';

interface SampleDetailsSectionProps {
  theme: ThemeMode;
  onBackToDashboard: () => void;
}

export function SampleDetailsSection({
  theme,
  onBackToDashboard,
}: SampleDetailsSectionProps) {
  return (
    <section
      aria-label="Sample Student Details — Demonstration Preview"
      className="space-y-4"
    >
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:border-sky-400 hover:bg-sky-50 dark:border-[#1E325C] dark:bg-[#050A17] dark:text-slate-100 dark:hover:border-sky-400/60"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Student Dashboard</span>
        </button>
      </div>
      <SampleDashboardShowcase theme={theme} />
    </section>
  );
}
