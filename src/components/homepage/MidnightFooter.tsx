import React from 'react';
import { Sparkles, Heart } from 'lucide-react';

export const MidnightFooter: React.FC = () => {
  return (
    <footer className="w-full mt-10 pt-6 pb-8 border-t border-[var(--border)] text-left text-xs text-[var(--text-muted)]">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Brand & Platform details */}
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-[var(--primary-deep)] to-[var(--primary)] flex items-center justify-center text-white font-black text-xs shadow-sm">
            Z
          </div>
          <div>
            <span className="font-black text-[var(--text-primary)] font-['Manrope'] tracking-wide">
              ZENORA
            </span>
            <span className="mx-2 text-[var(--primary)]">·</span>
            <span className="text-[var(--text-secondary)]">
              Midnight Ocean Edition
            </span>
          </div>
        </div>

        {/* Kurikulum & Tech badges */}
        <div className="flex items-center gap-2 text-[11px]">
          <span className="px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-secondary)] flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-[var(--secondary-accent)]" />
            <span>Minna no Nihongo & JLPT N5–N4</span>
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-secondary)]">
            424 Kanji · 2.910 Kotoba
          </span>
        </div>

      </div>
    </footer>
  );
};
