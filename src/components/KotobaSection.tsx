import React, { useState } from 'react';
import { Search, CheckCircle2, BookOpen, Download } from 'lucide-react';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { KOTOBA_DATA } from '../data/kotobaData';
import { KanjiItem } from '../types';
import { ChapterDetail } from './ChapterDetail';
import { sound } from '../utils/audio';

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
    <div className="space-y-8 text-left pb-16">

      {/* ── Dark Hero Header ── */}
      <div className="relative overflow-hidden rounded-3xl border border-[#3978D6]/25 shadow-[0_20px_60px_-15px_rgba(8,21,47,0.9),0_0_40px_rgba(57, 120, 214,0.15)] bg-gradient-to-br from-[var(--bg-sidebar)] via-[var(--bg-surface)] to-[var(--bg-elevated)]">
        {/* Glow blobs */}
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#3978D6]/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full bg-[#69C9DF]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 p-6 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              {/* Pill badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-elevated)]/80 border border-[#3978D6]/35 text-[var(--text-primary)] text-xs font-black tracking-wider uppercase font-mono shadow-[0_0_12px_rgba(57,120,214,0.25)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3978D6] animate-pulse" />
                Minna no Nihongo I & II · Materi Lengkap Bab 1–50
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-[var(--text-primary)] tracking-tight font-['Manrope'] flex items-center gap-3">
                <BookOpen className="w-8 h-8 text-[#3978D6]" />
                Materi & Pelajaran Bab 1–50
              </h1>

              <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-relaxed max-w-xl">
                Akses lengkap pembelajaran Minna no Nihongo Bab 1–50: <span className="text-[#2456A6] font-bold">Tata Bahasa (Bunpou)</span>, <span className="text-[var(--secondary-accent)] font-bold">Pola Kalimat (Bunkei)</span>, <span className="text-[#2456A6] font-bold">Percakapan Interaktif (Kaiwa)</span>, <span className="text-[var(--secondary-accent)] font-bold">2.910 Kosakata</span>, dan <span className="text-[var(--text-primary)] font-bold">Kanji</span> terkait. Pilih nomor bab untuk mulai belajar!
              </p>

              {/* Progress bar */}
              <div className="max-w-xs">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-[var(--text-muted)] font-semibold">Progress Hafalan</span>
                  <span className="text-xs text-[#2456A6] font-bold">
                    {totalLearned} / {totalWords}
                  </span>
                </div>
                <div className="h-2 bg-[var(--bg-sidebar)] rounded-full overflow-hidden border border-[#3978D6]/20">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#3978D6] to-[#69C9DF] shadow-[0_0_8px_rgba(57,120,214,0.5)] transition-all duration-700"
                    style={{ width: `${Math.max(1, Math.round((totalLearned / totalWords) * 100))}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Search input */}
            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 text-[#3978D6] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari bab atau kata..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[var(--bg-sidebar)]/80 border border-[#3978D6]/25 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#3978D6]/40 focus:border-[#3978D6] transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Book Tabs & Export Actions ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 p-1.5 bg-[var(--bg-surface)] rounded-2xl border border-[#3978D6]/25 max-w-lg flex-1 shadow-[0_4px_20px_rgba(8,21,47,0.6)]">
          {(['I', 'II'] as const).map((book) => (
            <button
              key={book}
              onClick={() => { sound.playClick(); setActiveBook(book); }}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all text-center ${
                activeBook === book
                  ? 'bg-gradient-to-r from-[#2456A6] to-[#3978D6] text-white border border-[#3978D6]/40 shadow-[0_0_20px_rgba(57,120,214,0.45)]'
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[#3978D6]/25 hover:border-[#3978D6] text-xs font-bold text-[var(--text-primary)] transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#3978D6]" />
            <span>Ekspor JSON</span>
          </button>
          <button
            type="button"
            onClick={() => handleExportKotoba('csv')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[#3978D6]/25 hover:border-[#3978D6] text-xs font-bold text-[var(--text-primary)] transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#3978D6]" />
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
              className={`group relative overflow-hidden rounded-2xl cursor-pointer border transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_30px_-6px_rgba(57,120,214,0.3)] p-4 flex flex-col justify-between ${
                isDone
                  ? 'bg-gradient-to-br from-[var(--bg-elevated)] to-[var(--bg-surface)] border-[#3978D6]/60 shadow-[0_0_20px_rgba(57,120,214,0.3)]'
                  : 'bg-[var(--bg-surface)] border-[#3978D6]/20 hover:border-[#3978D6]/60 shadow-[0_4px_16px_rgba(8,21,47,0.7)]'
              }`}
            >
              {/* Hover glow overlay */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none bg-gradient-to-br from-[#3978D6]/15 to-[#69C9DF]/10 rounded-2xl" />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#2456A6] uppercase tracking-wider font-mono">
                    第{chapter.bab}課
                  </span>
                  {learnedCount > 0 && (
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      isDone
                        ? 'text-white bg-[#3978D6] border border-[#2456A6] shadow-[0_0_8px_rgba(57,120,214,0.6)]'
                        : 'text-[#2456A6] bg-[#3978D6]/15 border border-[#3978D6]/30'
                    }`}>
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      {pct}%
                    </span>
                  )}
                </div>

                <h3 className={`text-3xl sm:text-4xl font-black tracking-tight group-hover:text-[#2456A6] transition-colors font-['Manrope'] ${
                  isDone ? 'text-[var(--secondary-accent)]' : 'text-[var(--text-primary)]'
                }`}>
                  {chapter.bab}
                </h3>

                <p className="text-xs font-semibold text-[var(--text-secondary)] mt-1">
                  {chapter.totalKata} kata · {learnedCount} hafal
                </p>

                {/* Badge fitur materi di bab ini */}
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[#3978D6]/35">
                    文法 Bunpou
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--bg-sidebar)] text-[var(--text-secondary)] border border-[#3978D6]/25">
                    会話 Kaiwa
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="relative z-10 mt-4 pt-3 border-t border-[#3978D6]/15">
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
                      className="h-full bg-gradient-to-r from-[#3978D6] to-[#69C9DF] rounded-full shadow-[0_0_6px_rgba(57,120,214,0.4)]"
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
