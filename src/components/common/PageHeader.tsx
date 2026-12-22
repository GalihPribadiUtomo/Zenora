import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description: string;
  sectionLabel: string;
  badge?: string;
  onNavigateHome?: () => void;
  rightSlot?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  sectionLabel,
  badge,
  onNavigateHome,
  rightSlot,
}) => {
  return (
    <header className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] px-5 py-5 sm:px-7 sm:py-6 shadow-[var(--card-shadow)]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2.5 min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <button
              type="button"
              onClick={onNavigateHome}
              disabled={!onNavigateHome}
              className={`inline-flex items-center gap-1.5 transition-colors ${
                onNavigateHome ? 'hover:text-[var(--text-primary)] cursor-pointer' : 'cursor-default'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span>{sectionLabel}</span>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span className="font-semibold text-[var(--text-primary)] truncate">{title}</span>
          </nav>

          <div className="flex items-start gap-3">
            <span className="mt-1 w-1.5 h-7 rounded-full bg-[var(--accent)] shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] font-['Manrope']">
                  {title}
                </h1>
                {badge && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30">
                    {badge}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-2xl leading-relaxed">
                {description}
              </p>
            </div>
          </div>
        </div>

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </header>
  );
};
