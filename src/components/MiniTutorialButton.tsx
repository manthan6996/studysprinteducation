import { HelpCircle } from 'lucide-react';

interface MiniTutorialButtonProps {
  onClick: () => void;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function MiniTutorialButton({
  onClick,
  label = 'How does this work?',
  compact = false,
  className = '',
}: MiniTutorialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-200/85 bg-sky-50/75 px-3 text-xs font-semibold text-[#0369A1] transition-all hover:border-sky-400 hover:bg-sky-100/80 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:border-sky-400/55 dark:hover:bg-sky-500/20 ${className}`}
    >
      <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {!compact && <span>{label}</span>}
    </button>
  );
}
