import React, { lazy, Suspense, useState } from 'react';
import { Search, CheckCircle2, BookOpen, Download, Languages } from 'lucide-react';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { KOTOBA_DATA } from '../data/kotobaData';
import { KanjiItem } from '../types';
import { ChapterDetail } from './ChapterDetail';
import { sound } from '../utils/audio';
import { PageHeader } from './common/PageHeader';

const VocabularyCenterSection = lazy(() =>
  import('./VocabularyCenterSection').then((m) => ({ default: m.VocabularyCenterSection }))
);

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
  const [viewMode, setViewMode] = useState<'minna' | 'vocab-bank'>('minna');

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

      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] w-fit">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setViewMode('minna');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            viewMode === 'minna'
              ? 'bg-[var(--accent)] text-[#10151C]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Minna no Nihongo (Bab 1–50)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setViewMode('vocab-bank');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            viewMode === 'vocab-bank'
              ? 'bg-[var(--accent)] text-[#10151C]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Languages className="w-3.5 h-3.5" />
          <span>Bank Kosakata N5–N1 (10.000 Kata)</span>
        </button>
      </div>

      {viewMode === 'vocab-bank' ? (
        <Suspense fallback={<div className="h-64 rounded-2xl skeleton-shimmer border border-[var(--border)]" />}>
          <VocabularyCenterSection
            learnedKotobaIds={learnedKotobaIds}
            bookmarkedKotobaIds={bookmarkedKotobaIds}
            onToggleLearned={onToggleLearned}
            onToggleBookmark={onToggleBookmark}
          />
        </Suspense>
      ) : (
        <>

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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filteredChapters.map((chapter) => {
          const wordsInBab = KOTOBA_DATA.filter((k) => k.bab === chapter.bab);
          const learnedCount = wordsInBab.filter((k) => learnedKotobaIds.includes(k.id)).length;
          const pct = chapter.totalKata > 0 ? Math.round((learnedCount / chapter.totalKata) * 100) : 0;
          const isDone = pct === 100;

          return (
            <button
              key={chapter.bab}
              type="button"
              onClick={() => { sound.playClick(); setSelectedBab(chapter.bab); }}
              className={`group text-left rounded-2xl cursor-pointer border transition-all duration-200 hover:-translate-y-0.5 p-4 flex flex-col justify-between shadow-[var(--card-shadow)] ${
                isDone
                  ? 'bg-[var(--bg-elevated)] border-[var(--accent)]/50'
                  : 'bg-[var(--bg-surface)] border-[var(--border)] hover:border-[var(--accent)]/50 hover:bg-[var(--bg-elevated)]/70'
              }`}
            >
              <div className="w-full space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold font-mono">
                    Bab {chapter.bab} · 第{chapter.bab}課
                  </span>
                  <span className={`text-[11px] font-bold font-mono flex items-center gap-1 ${
                    isDone ? 'text-[var(--success)]' : 'text-[var(--text-secondary)]'
                  }`}>
                    {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {pct}%
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope'] leading-snug line-clamp-2 group-hover:text-[var(--accent)] transition-colors">
                    {chapter.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    {chapter.totalKata} kosakata · {learnedCount} dikuasai
                  </p>
                </div>
              </div>

              <div className="w-full mt-4 pt-3 border-t border-[var(--border-subtle)] space-y-2">
                <div className="w-full h-1.5 rounded-full overflow-hidden bg-[var(--bg-elevated)]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isDone ? 'bg-[var(--success)]' : 'bg-[var(--accent)]'
                    }`}
                    style={{ width: `${pct === 0 ? 0 : Math.max(4, pct)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>Bunpou · Bunkei · Kaiwa</span>
                  <span className="font-semibold text-[var(--text-secondary)] group-hover:text-[var(--accent)]">Buka →</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
        </>
      )}

    </div>
  );
};
