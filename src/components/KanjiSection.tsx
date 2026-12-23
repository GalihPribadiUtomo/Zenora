import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { 
  Search, 
  PenTool, 
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Brain,
  LayoutGrid
} from 'lucide-react';
import { KANJI_DATA } from '../data/kanjiData';
import { ADVANCED_KANJI_ITEMS } from '../data/jlptN3toN1Data';
import { KanjiItem, JLPTLevel, KanjiCategory } from '../types';
import { sound } from '../utils/audio';
import { getKanjiProgressSummary, loadKanjiProgressMap } from '../utils/kanjiProgressService';

const KanjiMasteryStudio = lazy(() =>
  import('./KanjiMasteryStudio').then((m) => ({ default: m.KanjiMasteryStudio }))
);

interface KanjiSectionProps {
  onSelectKanji: (kanji: KanjiItem, list?: KanjiItem[]) => void;
  learnedKanjiIds: number[];
  onToggleLearned: (id: number) => void;
}

export const KanjiSection: React.FC<KanjiSectionProps> = ({
  onSelectKanji,
  learnedKanjiIds,
  onToggleLearned,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel | 'ALL'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [selectedBab, setSelectedBab] = useState<number | 'ALL'>('ALL');
  const [strokeFilter, setStrokeFilter] = useState<'ALL' | '1-4' | '5-8' | '9-12' | '13+'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'unlearned' | 'mastered' | 'review'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [kanjiFontStyle, setKanjiFontStyle] = useState<'klee' | 'serif' | 'sans'>('klee');
  const [studioView, setStudioView] = useState<'browse' | 'studio'>('browse');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [expandedKanji, setExpandedKanji] = useState<KanjiItem[]>([]);
  const PAGE_SIZE = 60;

  useEffect(() => {
    let active = true;
    import('../data/kanjiExpandedN3toN1').then((m) => {
      if (active) setExpandedKanji(m.EXPANDED_KANJI_N3_N1);
    });
    return () => {
      active = false;
    };
  }, []);

  const allKanji = useMemo(() => {
    const merged = [...KANJI_DATA, ...ADVANCED_KANJI_ITEMS, ...expandedKanji];
    const seen = new Set<string>();
    return merged.filter((item) => {
      if (seen.has(item.kanji)) return false;
      seen.add(item.kanji);
      return true;
    });
  }, [expandedKanji]);
  const progressMap = useMemo(() => loadKanjiProgressMap(), [learnedKanjiIds]);
  const progressSummary = useMemo(
    () => getKanjiProgressSummary(allKanji.length, learnedKanjiIds),
    [allKanji.length, learnedKanjiIds]
  );

  // JLPT Level cards data with Palet 04 Midnight Navy styling
  const levels = [
    { 
      level: 'N5', 
      name: 'Pemula', 
      count: allKanji.filter(k => k.jlpt === 'N5').length, 
      color: 'from-[var(--bg-surface)] to-[var(--bg-elevated)]', 
      bg: 'bg-[var(--bg-elevated)] text-[var(--primary)]' 
    },
    { 
      level: 'N4', 
      name: 'Dasar', 
      count: allKanji.filter(k => k.jlpt === 'N4').length, 
      color: 'from-[var(--primary-deep)] to-[var(--primary)]', 
      bg: 'bg-[var(--bg-surface)] text-[var(--primary)]' 
    },
    { 
      level: 'N3', 
      name: 'Menengah', 
      count: allKanji.filter(k => k.jlpt === 'N3').length, 
      color: 'from-[var(--bg-elevated)] to-[var(--primary)]', 
      bg: 'bg-[var(--bg-surface)] text-[var(--text-secondary)]' 
    },
    { 
      level: 'N2', 
      name: 'Menengah Atas', 
      count: allKanji.filter(k => k.jlpt === 'N2').length, 
      color: 'from-[var(--bg-surface)] to-[var(--bg-elevated)]', 
      bg: 'bg-[var(--bg-sidebar)] text-[var(--text-primary)]' 
    },
    { 
      level: 'N1', 
      name: 'Mahir', 
      count: allKanji.filter(k => k.jlpt === 'N1').length, 
      color: 'from-[var(--bg-surface)] via-[var(--bg-elevated)] to-[var(--primary)]', 
      bg: 'bg-[var(--bg-elevated)] text-[var(--primary)]' 
    },
  ];

  // All distinct categories
  const categories: KanjiCategory[] = [
    'Angka & Waktu',
    'Alam & Cuaca',
    'Manusia & Keluarga',
    'Tempat & Bangunan',
    'Makanan & Minuman',
    'Aktivitas & Kata Kerja',
    'Tubuh',
    'Arah & Posisi',
    'Warna & Benda',
    'Sifat & Keadaan',
    'Bunga & Tumbuhan',
    'Hewan'
  ];

  // Filter Kanji
  const filteredKanji = allKanji.filter((k) => {
    const matchesLevel = selectedLevel === 'ALL' || k.jlpt === selectedLevel;
    const matchesCat = selectedCategory === 'Semua' || k.category === selectedCategory;
    const matchesBab = selectedBab === 'ALL' || k.bab === selectedBab;

    const matchesStroke =
      strokeFilter === 'ALL' ||
      (strokeFilter === '1-4' && k.strokeCount <= 4) ||
      (strokeFilter === '5-8' && k.strokeCount >= 5 && k.strokeCount <= 8) ||
      (strokeFilter === '9-12' && k.strokeCount >= 9 && k.strokeCount <= 12) ||
      (strokeFilter === '13+' && k.strokeCount >= 13);

    const pEntry = progressMap[k.id];
    const isLearnedItem = learnedKanjiIds.includes(k.id);
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'unlearned' && !isLearnedItem) ||
      (statusFilter === 'mastered' && (pEntry?.mastered || isLearnedItem)) ||
      (statusFilter === 'review' && Boolean(pEntry?.needsReview));

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      k.kanji.toLowerCase().includes(q) ||
      k.reading.toLowerCase().includes(q) ||
      k.meaning.toLowerCase().includes(q) ||
      (k.meaningEn || '').toLowerCase().includes(q) ||
      k.onyomi.toLowerCase().includes(q) ||
      k.kunyomi.toLowerCase().includes(q) ||
      (k.radicals || '').toLowerCase().includes(q) ||
      String(k.strokeCount) === q ||
      (k.examples || []).some(
        (ex) =>
          ex.word.toLowerCase().includes(q) ||
          ex.reading.toLowerCase().includes(q) ||
          ex.meaning.toLowerCase().includes(q)
      );
    return matchesLevel && matchesCat && matchesBab && matchesStroke && matchesStatus && matchesSearch;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedLevel, selectedCategory, selectedBab, strokeFilter, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredKanji.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedKanji = filteredKanji.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-8 text-left pb-16">
      
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-[var(--bg-sidebar)] via-[var(--bg-surface)] to-[var(--bg-elevated)] rounded-2xl border border-[var(--primary)]/25 shadow-[var(--card-shadow)] p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--primary)]/30 text-[var(--primary)] text-xs font-black uppercase tracking-wider mb-2 font-mono">
              Kanji Hub · {allKanji.length} Kanji N5 – N1
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-[var(--text-primary)] tracking-tight flex items-center gap-3 font-['Manrope']">
              Kanji · 漢字
            </h1>
            <p className="text-[var(--text-muted)] text-sm mt-1">
              Pelajari {allKanji.length} Kanji (N5–N1) dengan panduan cara nulis berurutan, sistem bacaan lengkap Onyomi & Kunyomi, dan kanvas jiplak interaktif.
            </p>
          </div>

          {/* Search & Mode Switch */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="inline-flex p-1 rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border)] shrink-0">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setStudioView('browse');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  studioView === 'browse'
                    ? 'bg-[var(--accent)] text-[#10151C]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Jelajah</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setStudioView('studio');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  studioView === 'studio'
                    ? 'bg-[var(--accent)] text-[#10151C]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Brain className="w-3.5 h-3.5" />
                <span>Mastery Studio</span>
              </button>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (studioView === 'studio') setStudioView('browse');
                }}
                placeholder="Cari Kanji, On/Kun, arti, jukugo, goresan..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[var(--bg-sidebar)]/80 border border-[var(--primary)]/25 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-hidden focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)] transition-all"
              />
            </div>
          </div>
        </div>

        {/* Kanji Learning Progress Strip */}
        <div className="mt-5 pt-4 border-t border-[var(--border)] grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <div className="p-3 rounded-xl bg-[var(--bg-surface)]/80 border border-[var(--border)]">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Total Kanji</span>
            <p className="text-lg font-black text-[var(--text-primary)]">{progressSummary.totalAvailable}</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-surface)]/80 border border-[var(--border)]">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Dipelajari</span>
            <p className="text-lg font-black text-[var(--accent)]">{progressSummary.learnedCount}</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-surface)]/80 border border-[var(--border)]">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Dikuasai (SRS)</span>
            <p className="text-lg font-black text-[var(--success)]">{progressSummary.masteredCount}</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-surface)]/80 border border-[var(--border)]">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Perlu Diulang</span>
            <p className="text-lg font-black text-[var(--warning)]">{progressSummary.needsReviewCount}</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-surface)]/80 border border-[var(--border)] col-span-2 sm:col-span-1">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Akurasi Baca / Tulis</span>
            <p className="text-sm font-black text-[var(--text-primary)] mt-1">
              {progressSummary.readingAccuracy}% / {progressSummary.writingAccuracy}%
            </p>
          </div>
        </div>
      </div>

      {/* MASTERY STUDIO VIEW */}
      {studioView === 'studio' ? (
        <Suspense
          fallback={
            <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] text-center text-xs text-[var(--text-secondary)]">
              Memuat Kanji Mastery Studio...
            </div>
          }
        >
          <KanjiMasteryStudio
            allKanji={allKanji}
            learnedKanjiIds={learnedKanjiIds}
            onSelectKanji={onSelectKanji}
          />
        </Suspense>
      ) : (
      <>
      {/* STROKE & STATUS FILTERS */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-[var(--text-muted)] mr-1">Goresan:</span>
          {(['ALL', '1-4', '5-8', '9-12', '13+'] as const).map((rng) => (
            <button
              key={rng}
              type="button"
              onClick={() => setStrokeFilter(rng)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                strokeFilter === rng
                  ? 'bg-[var(--accent)] text-[#10151C] font-bold'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {rng === 'ALL' ? 'Semua' : `${rng} Goresan`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-[var(--text-muted)] mr-1">Status:</span>
          {([
            { id: 'ALL', label: 'Semua' },
            { id: 'unlearned', label: 'Belum Dipelajari' },
            { id: 'mastered', label: 'Sudah Dikuasai' },
            { id: 'review', label: 'Perlu Diulang' },
          ] as const).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                statusFilter === st.id
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* JLPT LEVEL CARDS */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
            Pilih Level JLPT
          </h3>
          {selectedLevel !== 'ALL' && (
            <button
              onClick={() => setSelectedLevel('ALL')}
              className="text-xs font-bold text-[var(--primary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Lihat Semua Level ({allKanji.length} Kanji)
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
          {levels.map((lvl) => {
            const isSelected = selectedLevel === lvl.level;
            const learnedInLevel = allKanji.filter(k => k.jlpt === lvl.level && learnedKanjiIds.includes(k.id)).length;
            const totalInLevel = lvl.count;

            return (
              <div
                key={lvl.level}
                onClick={() => {
                  sound.playClick();
                  setSelectedLevel(isSelected ? 'ALL' : (lvl.level as JLPTLevel));
                }}
                className={`p-4 rounded-2xl cursor-pointer border transition-all text-left relative overflow-hidden group shadow-[var(--card-shadow)] ${
                  isSelected 
                    ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/30 bg-[var(--bg-elevated)]' 
                    : 'border-[var(--primary)]/20 bg-[var(--bg-surface)] hover:border-[var(--primary)]/50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2.5 py-1 rounded-xl text-xs font-black bg-gradient-to-r ${lvl.color} text-[var(--text-primary)] border border-[var(--primary)]/30 shadow-xs`}>
                    {lvl.level}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--text-muted)]">
                    {lvl.name}
                  </span>
                </div>

                <div className="mt-2">
                  <div className="text-2xl font-black text-[var(--text-primary)] font-['Manrope']">
                    {totalInLevel} <span className="text-xs font-bold text-[var(--text-muted)]">Kanji</span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="mt-2 w-full bg-[var(--bg-sidebar)] border border-[var(--primary)]/15 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${totalInLevel > 0 ? (learnedInLevel / totalInLevel) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-[var(--text-muted)] mt-1 block">
                    {learnedInLevel} dihafal
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* KATEGORI FILTER */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
            Filter Kategori Tema
          </h3>
          {selectedCategory !== 'Semua' && (
            <button
              onClick={() => setSelectedCategory('Semua')}
              className="text-xs font-bold text-[var(--primary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Semua Kategori
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              sound.playClick();
              setSelectedCategory('Semua');
            }}
            className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all ${
              selectedCategory === 'Semua'
                ? 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-xs'
                : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--primary)]/20'
            }`}
          >
            Semua ({KANJI_DATA.length})
          </button>

          {categories.map((cat) => {
            const count = allKanji.filter(k => k.category === cat && (selectedLevel === 'ALL' || k.jlpt === selectedLevel)).length;
            if (count === 0 && selectedLevel !== 'ALL') return null;

            return (
              <button
                key={cat}
                onClick={() => {
                  sound.playClick();
                  setSelectedCategory(cat);
                }}
                className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-xs'
                    : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--primary)]/20'
                }`}
              >
                <span>{cat}</span>
                <span className="opacity-75 text-[10px] font-mono ml-0.5">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FILTER BAB MINNA NO NIHONGO (BAB 1–50) */}
      <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--primary)]/25 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--primary)]" />
            <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider font-['Manrope']">
              Filter Bab Minna no Nihongo (Bab 1–50)
            </h3>
          </div>
          {selectedBab !== 'ALL' && (
            <button
              onClick={() => setSelectedBab('ALL')}
              className="text-xs font-bold text-[var(--primary)] hover:text-[var(--text-primary)] transition-colors text-left"
            >
              Reset Filter Bab (Tampilkan Semua)
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          <button
            onClick={() => {
              sound.playClick();
              setSelectedBab('ALL');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedBab === 'ALL'
                ? 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-xs'
                : 'bg-[var(--bg-sidebar)]/60 hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--primary)]/15'
            }`}
          >
            Semua Bab
          </button>
          {Array.from({ length: 50 }, (_, i) => i + 1).map((b) => {
            const count = KANJI_DATA.filter((k) => k.bab === b).length;
            const isSelected = selectedBab === b;
            return (
              <button
                key={b}
                onClick={() => {
                  sound.playClick();
                  setSelectedBab(isSelected ? 'ALL' : b);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-xs'
                    : 'bg-[var(--bg-sidebar)]/60 hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--primary)]/15'
                }`}
              >
                <span>Bab {b}</span>
                {count > 0 && (
                  <span className="text-[10px] opacity-75 font-mono">({count})</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* KANJI CARDS GRID */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-bold text-[var(--text-muted)]">
          <div className="flex items-center gap-2">
            <span className="text-[var(--text-primary)]">Menampilkan {filteredKanji.length} Kanji</span>
            <span className="text-[var(--text-muted)]/60">•</span>
            <span className="text-[var(--primary)]">Klik kartu untuk panduan cara nulis & kanvas latihan</span>
          </div>

          {/* SAKELAR GAYA FONT KANJI */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[var(--bg-surface)] border border-[var(--primary)]/25 self-start sm:self-auto shadow-xs">
            <span className="text-[10px] uppercase font-mono text-[var(--primary)] px-2 font-black">Font:</span>
            <button
              onClick={() => {
                sound.playClick();
                setKanjiFontStyle('klee');
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                kanjiFontStyle === 'klee'
                  ? 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              title="Font Buku Teks Edukasi Jepang (Goresan tangan sangat jelas, presisi dan alami)"
            >
              Edukasi (Klee)
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setKanjiFontStyle('serif');
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                kanjiFontStyle === 'serif'
                  ? 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              title="Font Kaligrafi Tradisional Mincho (Tajam, bersudut elegan dan kontras)"
            >
              Kaligrafi (Mincho)
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setKanjiFontStyle('sans');
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                kanjiFontStyle === 'sans'
                  ? 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              title="Font Cetak Modern Gothic (Sans-serif tebal)"
            >
              Cetak (Gothic)
            </button>
          </div>
        </div>

        {filteredKanji.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] text-center space-y-3">
            <p className="text-sm font-bold text-[var(--text-primary)]">Tidak ada Kanji yang cocok dengan filter saat ini.</p>
            <p className="text-xs text-[var(--text-secondary)]">Coba ubah kata kunci pencarian, level JLPT, atau rentang goresan.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedLevel('ALL');
                setSelectedCategory('Semua');
                setSelectedBab('ALL');
                setStrokeFilter('ALL');
                setStatusFilter('ALL');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold cursor-pointer"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
          {pagedKanji.map((kanji) => {
            const isLearned = learnedKanjiIds.includes(kanji.id);

            return (
              <div
                key={kanji.id}
                onClick={() => {
                  sound.playClick();
                  onSelectKanji(kanji, filteredKanji);
                }}
                className={`p-4 rounded-2xl cursor-pointer border transition-all flex flex-col justify-between group shadow-[var(--card-shadow)] ${
                  isLearned
                    ? 'border-[var(--success-border)] bg-[var(--success-bg)]'
                    : 'border-[var(--border)] bg-[var(--bg-card)] hover:border-[var(--primary)] hover:shadow-[var(--card-hover-shadow)]'
                }`}
              >
                <div>
                  {/* Top: ID, Bab & Strokes */}
                  <div className="flex items-center justify-between text-[var(--text-muted)] text-xs mb-1">
                    <span className="font-mono text-[11px] font-bold text-[var(--primary)]">#{kanji.id}</span>
                    <div className="flex items-center gap-1">
                      {kanji.bab && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border)]">
                          Bab {kanji.bab}
                        </span>
                      )}
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--primary)] border border-[var(--border)] font-mono">
                        {kanji.strokeCount}画
                      </span>
                    </div>
                  </div>

                  {/* Big Kanji Character — Jelas, Tajam, dan Mengikuti Tema */}
                  <div className="py-2.5 text-center flex items-center justify-center min-h-[96px]">
                    <span className={`text-6xl sm:text-7xl ${
                      kanjiFontStyle === 'klee' ? 'kanji-font-klee font-semibold' :
                      kanjiFontStyle === 'serif' ? 'kanji-font-serif font-bold' :
                      'kanji-font-sans font-bold'
                    } text-[var(--text-primary)] group-hover:scale-110 group-hover:text-[var(--primary)] transition-all inline-block select-none leading-none`}>
                      {kanji.kanji}
                    </span>
                  </div>

                  {/* Main Reading & Meaning */}
                  <div className="text-center mt-1">
                    <p className="text-base font-extrabold text-[var(--text-primary)] font-['Manrope'] tracking-wide">
                      {kanji.reading}
                    </p>
                    <p className="text-xs font-bold text-[var(--primary)] truncate mt-0.5">
                      {kanji.meaning}
                    </p>
                  </div>

                  {/* ONYOMI & KUNYOMI MINI BADGES (Tema-aware & Kontras Tinggi) */}
                  <div className="mt-3 pt-2.5 border-t border-[var(--border)] space-y-1.5">
                    {kanji.onyomi && kanji.onyomi !== '—' && (
                      <div className="flex items-center gap-1.5 text-xs text-[var(--text-primary)] bg-[var(--bg-elevated)] px-2 py-1 rounded-xl border border-[var(--border)]" title={`Onyomi: ${kanji.onyomi}`}>
                        <span className="font-black text-[10px] px-1 py-0.2 rounded bg-[var(--bg-card)] text-[var(--primary)] border border-[var(--border)] shrink-0">音</span>
                        <span className="font-bold font-['Noto_Sans_JP'] tracking-wider truncate text-[var(--text-primary)]">{kanji.onyomi}</span>
                      </div>
                    )}
                    {kanji.kunyomi && kanji.kunyomi !== '—' && (
                      <div className="flex items-center gap-1.5 text-xs text-[var(--text-primary)] bg-[var(--bg-elevated)] px-2 py-1 rounded-xl border border-[var(--border)]" title={`Kunyomi: ${kanji.kunyomi}`}>
                        <span className="font-black text-[10px] px-1 py-0.2 rounded bg-[var(--bg-card)] text-[var(--furigana-color)] border border-[var(--border)] shrink-0">訓</span>
                        <span className="font-bold font-['Noto_Sans_JP'] tracking-wider truncate text-[var(--text-primary)]">{kanji.kunyomi}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom: Cara Nulis Pill & Checkmark */}
                <div className="mt-3 pt-2.5 border-t border-[var(--primary)]/15 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-[var(--primary)] group-hover:text-[var(--text-primary)] transition-colors">
                    <PenTool className="w-3 h-3 text-[var(--primary)]" />
                    <span>Cara Nulis</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLearned(kanji.id);
                      if (!isLearned) sound.playCorrect();
                    }}
                    className={`p-1 rounded-md transition-colors ${
                      isLearned ? 'text-emerald-400' : 'text-[var(--text-muted)]/40 hover:text-emerald-400'
                    }`}
                    title={isLearned ? 'Sudah hafal' : 'Tandai sudah hafal'}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        )}

        {/* Pagination Controls */}
        {filteredKanji.length > PAGE_SIZE && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-[var(--text-secondary)]">
              Halaman <strong className="text-[var(--text-primary)]">{safePage}</strong> dari{' '}
              <strong className="text-[var(--text-primary)]">{totalPages}</strong> ({filteredKanji.length} Kanji)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Sebelumnya</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
      </>
      )}

      {/* CREDITS & DATA SOURCES */}
      <footer className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-5 space-y-2 text-xs text-[var(--text-secondary)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-bold text-[var(--text-primary)]">Credits &amp; Sumber Data Kanji</h4>
          <span className="text-[11px] font-mono text-[var(--accent)]">KANJIDIC2 · JMdict · KanjiVG</span>
        </div>
        <p className="leading-relaxed">
          Data karakter, bacaan Onyomi/Kunyomi, grade, frekuensi, dan jukugo bersumber dari <strong>KANJIDIC2</strong> &amp; <strong>JMdict</strong> (Electronic Dictionary Research and Development Group, CC BY-SA 4.0). Data urutan goresan SVG bersumber dari <strong>KanjiVG</strong> (Ulrich Apel, CC BY-SA 3.0). Klasifikasi level JLPT N5–N1 bersifat estimasi pedagogis dan bukan daftar resmi JLPT pasca-2010.
        </p>
      </footer>

    </div>
  );
};
