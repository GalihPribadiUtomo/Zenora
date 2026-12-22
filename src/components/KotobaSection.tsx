import React, { useState } from 'react';
import { Search, CheckCircle2, BookOpen, Download } from 'lucide-react';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { KOTOBA_DATA } from '../data/kotobaData';
import { KanjiItem } from '../types';
import { ChapterDetail } from './ChapterDetail';
import { sound } from '../utils/audio';
import { PageHeader } from './common/PageHeader';

interface KotobaSectionProps {
  selectedBab: number | null;
  setSelectedBab: (bab: number | null) => void;
  learnedKotobaIds: string[];
  bookmarkedKotobaIds: string[];
  onToggleLearned: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onStartQuiz: (bab: number) => void;
  onSelectKanji?: (kanji: KanjiItem) => void;
  isAdminMode?: boolean;
}

export const KotobaSection: React.FC<KotobaSectionProps> = ({
  selectedBab,
  setSelectedBab,
  learnedKotobaIds,
  bookmarkedKotobaIds,
  onToggleLearned,
  onToggleBookmark,
  onStartQuiz,
  onSelectKanji,
  isAdminMode = false,
}) => {
  const [activeBook, setActiveBook] = useState<'I' | 'II'>('I');
  const [searchQuery, setSearchQuery] = useState('');

  if (selectedBab !== null) {
    return (
      <ChapterDetail
        bab={selectedBab}
        onBack={() => setSelectedBab(null)}
        onSelectChapter={(b) => setSelectedBab(b)}
        allKotoba={KOTOBA_DATA}
        learnedKotobaIds={learnedKotobaIds}
        bookmarkedKotobaIds={bookmarkedKotobaIds}
        onToggleLearned={onToggleLearned}
        onToggleBookmark={onToggleBookmark}
        onStartQuiz={onStartQuiz}
        onSelectKanji={onSelectKanji}
        isAdminMode={isAdminMode}
      />
    );
  }

  const currentChapters = CHAPTERS_DATA.filter((ch) => ch.book === activeBook);
  const filteredChapters = currentChapters.filter((ch) => {
    const q = searchQuery.toLowerCase();
    return ch.bab.toString().includes(q) || ch.title.toLowerCase().includes(q);
  });

  const totalLearned = learnedKotobaIds.length;
  const totalWords = KOTOBA_DATA.length;

  const handleExportKotoba = (format: 'json' | 'csv') => {
    sound.playClick();
    const bookChapters = new Set(currentChapters.map((c) => c.bab));
    const exportRows = KOTOBA_DATA.filter((item) => bookChapters.has(item.bab));
    let content = '';
    let mime = 'application/json;charset=utf-8';

    if (format === 'json') {
      content = JSON.stringify(exportRows, null, 2);
    } else {
      mime = 'text/csv;charset=utf-8';
      if (exportRows.length > 0) {
        const keys = Object.keys(exportRows[0]) as (keyof typeof exportRows[0])[];
        const header = keys.join(',');
        const lines = exportRows.map((row) =>
          keys
            .map((k) => {
              const raw = row[k] ?? '';
              const str = typeof raw === 'object' ? JSON.stringify(raw) : String(raw);
              return `"${str.replace(/"/g, '""')}"`;
            })
            .join(',')
        );
        content = [header, ...lines].join('\n');
      }
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zenora-kotoba-buku-${activeBook}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 text-left pb-16 max-w-6xl mx-auto">

      <PageHeader
        sectionLabel="Pembelajaran"
        title="Minna no Nihongo Bab 1–50"
        badge="2.910 Kosakata"
        description="Pelajari Tata Bahasa (Bunpou), Pola Kalimat (Bunkei), Percakapan (Kaiwa), Kosakata, dan Kanji terkait secara bertahap dari Bab 1 hingga Bab 50."
        rightSlot={
          <div className="w-full lg:w-72 space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari bab atau topik..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] transition-all"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
              <span>Progress Hafalan</span>
              <span className="font-bold text-[var(--accent)]">{totalLearned} / {totalWords}</span>
            </div>
            <div className="h-1.5 bg-[var(--bg-elevated)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                style={{ width: `${Math.max(1, Math.round((totalLearned / totalWords) * 100))}%` }}
              />
            </div>
          </div>
        }
      />

      {/* ── Book Tabs & Export Actions ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 p-1.5 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border)] max-w-xl flex-1 shadow-[var(--card-shadow)]">
          {(['I', 'II'] as const).map((book) => (
            <button
              key={book}
              onClick={() => { sound.playClick(); setActiveBook(book); }}
              className={`flex-1 py-2.5 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all text-center cursor-pointer ${
                activeBook === book
                  ? 'bg-[var(--accent)] text-[#10151C] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60'
              }`}
            >
              Minna no Nihongo {book} · Bab {book === 'I' ? '1–25' : '26–50'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleExportKotoba('json')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--primary)]/25 hover:border-[var(--primary)] text-xs font-bold text-[var(--text-primary)] transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>Ekspor JSON</span>
          </button>
          <button
            type="button"
            onClick={() => handleExportKotoba('csv')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--primary)]/25 hover:border-[var(--primary)] text-xs font-bold text-[var(--text-primary)] transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* ── Chapters Grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
        {filteredChapters.map((chapter) => {
          const wordsInBab = KOTOBA_DATA.filter((k) => k.bab === chapter.bab);
          const learnedCount = wordsInBab.filter((k) => learnedKotobaIds.includes(k.id)).length;
          const pct = chapter.totalKata > 0 ? Math.round((learnedCount / chapter.totalKata) * 100) : 0;
          const isDone = pct === 100;

          return (
            <div
              key={chapter.bab}
              onClick={() => { sound.playClick(); setSelectedBab(chapter.bab); }}
              className={`group relative overflow-hidden rounded-2xl cursor-pointer border transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--card-hover-shadow)] p-4 flex flex-col justify-between ${
                isDone
                  ? 'bg-gradient-to-br from-[var(--bg-elevated)] to-[var(--bg-surface)] border-[var(--primary)]/60 shadow-sm'
                  : 'bg-[var(--bg-surface)] border-[var(--primary)]/20 hover:border-[var(--primary)]/60 shadow-[var(--card-shadow)]'
              }`}
            >
              {/* Hover glow overlay */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none bg-gradient-to-br from-[var(--primary)]/15 to-[#69C9DF]/10 rounded-2xl" />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[var(--primary-deep)] uppercase tracking-wider font-mono">
                    第{chapter.bab}課
                  </span>
                  {learnedCount > 0 && (
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      isDone
                        ? 'text-white bg-[var(--primary)] border border-[var(--primary-deep)] shadow-sm'
                        : 'text-[var(--primary-deep)] bg-[var(--primary)]/15 border border-[var(--primary)]/30'
                    }`}>
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      {pct}%
                    </span>
                  )}
                </div>

                <h3 className={`text-3xl sm:text-4xl font-black tracking-tight group-hover:text-[var(--primary-deep)] transition-colors font-['Manrope'] ${
                  isDone ? 'text-[var(--secondary-accent)]' : 'text-[var(--text-primary)]'
                }`}>
                  {chapter.bab}
                </h3>

                <p className="text-xs font-semibold text-[var(--text-secondary)] mt-1">
                  {chapter.totalKata} kata · {learnedCount} hafal
                </p>

                {/* Badge fitur materi di bab ini */}
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--primary)]/35">
                    文法 Bunpou
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--bg-sidebar)] text-[var(--text-secondary)] border border-[var(--primary)]/25">
                    会話 Kaiwa
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="relative z-10 mt-4 pt-3 border-t border-[var(--primary)]/15">
                <div className="w-full h-1.5 rounded-full overflow-hidden bg-[var(--bg-sidebar)] flex">
                  {chapter.categories.length > 0 ? (
                    chapter.categories.map((c, i) => (
                      <div
                        key={i}
                        style={{ width: `${(c.count / chapter.totalKata) * 100}%`, backgroundColor: c.color }}
                        className="h-full opacity-70"
                        title={`${c.name}: ${c.count} kata`}
                      />
                    ))
                  ) : (
                    <div
                      className="h-full bg-gradient-to-r from-[var(--primary)] to-[#69C9DF] rounded-full shadow-sm"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
