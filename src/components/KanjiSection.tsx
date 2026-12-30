import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  Search,
  PenTool,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Home,
  BookOpen,
  Target,
  RotateCcw,
  Play,
  SlidersHorizontal,
  ArrowRight,
  Sparkles,
  Volume2,
  LayoutGrid,
  Layers,
  Eye,
} from 'lucide-react';
import { KANJI_DATA } from '../data/kanjiData';
import { ADVANCED_KANJI_ITEMS } from '../data/jlptN3toN1Data';
import { KanjiItem, JLPTLevel, KanjiCategory } from '../types';
import { sound, speakJapanese } from '../utils/audio';
import {
  computeKanjiMasteryState,
  getKanjiProgressSummary,
  loadKanjiProgressMap,
  loadLastStudiedKanji,
  saveLastStudiedKanji,
} from '../utils/kanjiProgressService';
import { getSmartReviewStats, loadSmartReviewStore } from '../utils/smartReviewService';

const KanjiPracticeCenter = lazy(() =>
  import('./KanjiPracticeCenter').then((m) => ({ default: m.KanjiPracticeCenter }))
);
const KanjiReviewCenter = lazy(() =>
  import('./KanjiReviewCenter').then((m) => ({ default: m.KanjiReviewCenter }))
);

interface KanjiSectionProps {
  onSelectKanji: (kanji: KanjiItem, list?: KanjiItem[]) => void;
  learnedKanjiIds: number[];
  onToggleLearned: (id: number) => void;
}

type KanjiPrimaryTab = 'beranda' | 'belajar' | 'latihan' | 'review';
type KanjiStatusFilter = 'ALL' | 'unlearned' | 'learning' | 'learned' | 'mastered' | 'review';
type KanjiSortOption = 'curriculum' | 'progress' | 'strokes' | 'alphabetical';

export const KanjiSection: React.FC<KanjiSectionProps> = ({
  onSelectKanji,
  learnedKanjiIds,
  onToggleLearned,
}) => {
  const [primaryTab, setPrimaryTab] = useState<KanjiPrimaryTab>('beranda');
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel | 'ALL'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [selectedBab, setSelectedBab] = useState<number | 'ALL'>('ALL');
  const [strokeFilter, setStrokeFilter] = useState<'ALL' | '1-4' | '5-8' | '9-12' | '13+'>('ALL');
  const [statusFilter, setStatusFilter] = useState<KanjiStatusFilter>('ALL');
  const [sortBy, setSortBy] = useState<KanjiSortOption>('curriculum');
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [kanjiFontStyle, setKanjiFontStyle] = useState<'klee' | 'serif' | 'sans'>('klee');
  const [studyViewMode, setStudyViewMode] = useState<'grid' | 'flashcard'>('grid');
  const [flashcardIdx, setFlashcardIdx] = useState<number>(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [expandedKanji, setExpandedKanji] = useState<KanjiItem[]>([]);
  const PAGE_SIZE = 60;

  // Debounce search query for smooth performance
  useEffect(() => {
    const t = setTimeout(() => setSearchQuery(searchInput), 180);
    return () => clearTimeout(t);
  }, [searchInput]);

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

  const progressMap = useMemo(() => loadKanjiProgressMap(), [learnedKanjiIds, primaryTab]);
  const progressSummary = useMemo(
    () => getKanjiProgressSummary(allKanji.length, learnedKanjiIds),
    [allKanji.length, learnedKanjiIds, primaryTab]
  );
  const lastStudied = useMemo(() => loadLastStudiedKanji(), [primaryTab, learnedKanjiIds]);
  const srsStats = useMemo(() => getSmartReviewStats(loadSmartReviewStore('guest')), [primaryTab]);

  const levelsMeta = useMemo(() => {
    const defs: Array<{ level: JLPTLevel; name: string }> = [
      { level: 'N5', name: 'Pemula' },
      { level: 'N4', name: 'Dasar' },
      { level: 'N3', name: 'Menengah' },
      { level: 'N2', name: 'Menengah Lanjut' },
      { level: 'N1', name: 'Mahir' },
    ];
    return defs.map((d) => {
      const items = allKanji.filter((k) => k.jlpt === d.level);
      const learned = items.filter((k) => learnedKanjiIds.includes(k.id)).length;
      const mastered = items.filter((k) => progressMap[k.id]?.mastered).length;
      const unlearned = Math.max(0, items.length - learned);
      const pct = items.length > 0 ? Math.round((learned / items.length) * 100) : 0;
      return { ...d, total: items.length, learned, mastered, unlearned, pct };
    });
  }, [allKanji, learnedKanjiIds, progressMap]);

  const recommendations = useMemo(() => {
    const recs: Array<{
      id: string;
      title: string;
      reason: string;
      actionLabel: string;
      onClick: () => void;
    }> = [];

    if (srsStats.dueTodayTotal > 0 || progressSummary.needsReviewCount > 0) {
      recs.push({
        id: 'rec-review',
        title: `Review ${Math.max(srsStats.dueTodayTotal, progressSummary.needsReviewCount)} Kanji Jatuh Tempo`,
        reason: 'Ada Kanji yang terjadwal atau pernah dijawab salah dan perlu diulang.',
        actionLabel: 'Buka Review Kanji',
        onClick: () => setPrimaryTab('review'),
      });
    }

    if (lastStudied) {
      recs.push({
        id: 'rec-continue',
        title: `Lanjutkan Kanji ${lastStudied.jlpt}「${lastStudied.kanji}」`,
        reason: `Terakhir membuka materi ${lastStudied.category} (${lastStudied.meaning}).`,
        actionLabel: 'Buka Belajar Kanji',
        onClick: () => {
          setSelectedLevel(lastStudied.jlpt as JLPTLevel);
          setPrimaryTab('belajar');
        },
      });
    } else {
      recs.push({
        id: 'rec-start-n5',
        title: 'Mulai Kelompok Kanji N5',
        reason: 'Belum ada Kanji yang dipelajari; N5 adalah fondasi paling tepat untuk memulai.',
        actionLabel: 'Mulai N5',
        onClick: () => {
          setSelectedLevel('N5');
          setPrimaryTab('belajar');
        },
      });
    }

    if (recs.length < 3) {
      recs.push({
        id: 'rec-practice',
        title: 'Uji Pemahaman di Latihan Kanji',
        reason: 'Latih pengenalan karakter, bacaan Onyomi/Kunyomi, dan Kanji mirip.',
        actionLabel: 'Mulai Latihan',
        onClick: () => setPrimaryTab('latihan'),
      });
    }

    return recs.slice(0, 3);
  }, [srsStats.dueTodayTotal, progressSummary.needsReviewCount, lastStudied]);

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
    'Hewan',
  ];

  const filteredKanji = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allKanji.filter((k) => {
      if (selectedLevel !== 'ALL' && k.jlpt !== selectedLevel) return false;
      if (selectedCategory !== 'Semua' && k.category !== selectedCategory) return false;
      if (selectedBab !== 'ALL' && k.bab !== selectedBab) return false;

      if (strokeFilter === '1-4' && k.strokeCount > 4) return false;
      if (strokeFilter === '5-8' && (k.strokeCount < 5 || k.strokeCount > 8)) return false;
      if (strokeFilter === '9-12' && (k.strokeCount < 9 || k.strokeCount > 12)) return false;
      if (strokeFilter === '13+' && k.strokeCount < 13) return false;

      const pEntry = progressMap[k.id];
      const mState = computeKanjiMasteryState(pEntry);
      const isLearnedItem = learnedKanjiIds.includes(k.id);

      if (statusFilter === 'unlearned' && (isLearnedItem || mState !== 'Not Started')) return false;
      if (statusFilter === 'learning' && mState !== 'Learning' && mState !== 'Practicing') return false;
      if (statusFilter === 'learned' && !isLearnedItem) return false;
      if (statusFilter === 'mastered' && mState !== 'Mastered' && !pEntry?.mastered) return false;
      if (statusFilter === 'review' && !pEntry?.needsReview) return false;

      if (!q) return true;
      return (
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
        )
      );
    });

    if (sortBy === 'strokes') {
      return [...list].sort((a, b) => a.strokeCount - b.strokeCount);
    }
    if (sortBy === 'alphabetical') {
      return [...list].sort((a, b) => a.meaning.localeCompare(b.meaning));
    }
    if (sortBy === 'progress') {
      return [...list].sort((a, b) => {
        const aL = learnedKanjiIds.includes(a.id) ? 1 : 0;
        const bL = learnedKanjiIds.includes(b.id) ? 1 : 0;
        return aL - bL;
      });
    }
    return list;
  }, [
    allKanji,
    selectedLevel,
    selectedCategory,
    selectedBab,
    strokeFilter,
    statusFilter,
    searchQuery,
    sortBy,
    progressMap,
    learnedKanjiIds,
  ]);

  useEffect(() => {
    setCurrentPage(1);
    setFlashcardIdx(0);
    setFlashcardFlipped(false);
  }, [selectedLevel, selectedCategory, selectedBab, strokeFilter, statusFilter, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredKanji.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedKanji = filteredKanji.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openKanjiDetail = (kanji: KanjiItem, list?: KanjiItem[]) => {
    sound.playClick();
    saveLastStudiedKanji({
      id: kanji.id,
      kanji: kanji.kanji,
      meaning: kanji.meaning,
      jlpt: kanji.jlpt,
      category: kanji.category,
    });
    onSelectKanji(kanji, list);
  };

  const PRIMARY_TABS: Array<{
    id: KanjiPrimaryTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'beranda', label: 'Beranda Kanji', icon: Home },
    { id: 'belajar', label: 'Belajar Kanji', icon: BookOpen },
    { id: 'latihan', label: 'Latihan Kanji', icon: Target },
    { id: 'review', label: 'Review Kanji', icon: RotateCcw },
  ];

  return (
    <div className="space-y-6 text-left pb-16 max-w-6xl mx-auto">
      {/* ── CLEAN HEADER & 4-TAB NAVIGATION ── */}
      <header className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-1 w-1.5 h-8 rounded-full bg-[var(--accent)] shrink-0" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] font-['Manrope']">
                Kanji Center
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                Pelajari dan kuasai Kanji Jepang secara bertahap ({allKanji.length} karakter N5–N1).
              </p>
            </div>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (primaryTab !== 'belajar') setPrimaryTab('belajar');
              }}
              placeholder="Cari Kanji, On/Kun, arti..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs sm:text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-hidden focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <nav aria-label="Navigasi Kanji Center" className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)]">
          {PRIMARY_TABS.map((t) => {
            const Icon = t.icon;
            const active = primaryTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setPrimaryTab(t.id);
                }}
                className={`px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-[#10151C] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* ── PAGE 1: BERANDA KANJI ── */}
      {primaryTab === 'beranda' && (
        <div className="space-y-6 animate-fade-in">
          {/* A. Continue Learning (Top Visual Priority) */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--accent)]/35 shadow-[var(--card-shadow)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center text-4xl font-black text-[var(--text-primary)] kanji-font shrink-0">
                {lastStudied ? lastStudied.kanji : '漢'}
              </div>
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  Continue Learning
                </span>
                <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)]">
                  {lastStudied
                    ? `Terakhir: 「${lastStudied.kanji}」 · ${lastStudied.meaning}`
                    : 'Mulai Perjalanan Belajar Kanji'}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {lastStudied
                    ? `${lastStudied.jlpt} · ${lastStudied.category}`
                    : 'Mulai dari kelompok Kanji N5 dasar dengan bacaan dan urutan goresan.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (lastStudied) {
                  const found = allKanji.find((k) => k.id === lastStudied.id);
                  if (found) {
                    openKanjiDetail(found, allKanji.filter((k) => k.jlpt === found.jlpt));
                    return;
                  }
                }
                setSelectedLevel('N5');
                setPrimaryTab('belajar');
              }}
              className="px-5 py-3 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{lastStudied ? 'Lanjutkan Belajar' : 'Mulai Belajar'}</span>
            </button>
          </div>

          {/* B. Learning Progress (4 Metrics) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Kanji Valid', value: progressSummary.totalAvailable, cls: 'text-[var(--text-primary)]' },
              { label: 'Telah Dipelajari', value: progressSummary.learnedCount, cls: 'text-[var(--accent)]' },
              { label: 'Telah Dikuasai', value: progressSummary.masteredCount, cls: 'text-[var(--success)]' },
              { label: 'Perlu Review', value: progressSummary.needsReviewCount, cls: 'text-[var(--warning)]' },
            ].map((m) => (
              <div key={m.label} className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
                <span className="text-[11px] font-semibold text-[var(--text-muted)] block">{m.label}</span>
                <strong className={`text-2xl font-black mt-1 block ${m.cls}`}>{m.value}</strong>
              </div>
            ))}
          </div>

          {/* C. Level Selection (N5–N1 -> Navigates to Belajar Kanji filtered) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-[var(--text-primary)]">Pilih Level Belajar (Estimasi N5–N1)</h2>
              <span className="text-[11px] text-[var(--text-muted)]">Klik level untuk membuka Belajar Kanji</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {levelsMeta.map((lvl) => (
                <button
                  key={lvl.level}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSelectedLevel(lvl.level);
                    setPrimaryTab('belajar');
                  }}
                  className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--accent)] text-left transition-all cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-black">
                      {lvl.level}
                    </span>
                    <span className="text-[11px] font-semibold text-[var(--text-muted)]">{lvl.name}</span>
                  </div>
                  <p className="text-lg font-black text-[var(--text-primary)]">{lvl.total} Kanji</p>
                  <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div className="h-full bg-[var(--accent)]" style={{ width: `${lvl.pct}%` }} />
                  </div>
                  <p className="text-[10px] text-[var(--text-secondary)]">
                    Dipelajari {lvl.learned} · Dikuasai {lvl.mastered}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* D. Quick Actions (3 Actions) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { title: 'Belajar Kanji', desc: 'Jelajahi karakter, bacaan & goresan', tab: 'belajar' as KanjiPrimaryTab, icon: BookOpen },
              { title: 'Latihan Kanji', desc: 'Kenali, Baca, Pahami & Tulis Kanji', tab: 'latihan' as KanjiPrimaryTab, icon: Target },
              { title: 'Review Kanji', desc: 'Ulangi jadwal jatuh tempo & salah', tab: 'review' as KanjiPrimaryTab, icon: RotateCcw },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.tab}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setPrimaryTab(act.tab);
                  }}
                  className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--accent)] text-left flex items-center justify-between gap-3 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-[var(--text-primary)]">{act.title}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">{act.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                </button>
              );
            })}
          </div>

          {/* E. Recommended Learning */}
          <div className="space-y-3">
            <h2 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" />
              <span>Rekomendasi Belajar</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <h3 className="text-xs font-black text-[var(--text-primary)]">{rec.title}</h3>
                    <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{rec.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={rec.onClick}
                    className="w-full py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold hover:brightness-110 cursor-pointer"
                  >
                    {rec.actionLabel}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── PAGE 2: BELAJAR KANJI ── */}
      {primaryTab === 'belajar' && (
        <div className="space-y-4 animate-fade-in">
          {/* Level & Status Filters + Toggle More Filters */}
          <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setSelectedLevel(lvl);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      selectedLevel === lvl
                        ? 'bg-[var(--accent)] text-[#10151C]'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {lvl === 'ALL' ? 'Semua Level' : lvl}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center p-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setStudyViewMode('grid');
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                      studyViewMode === 'grid'
                        ? 'bg-[var(--accent)] text-[#10151C]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Grid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setStudyViewMode('flashcard');
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                      studyViewMode === 'flashcard'
                        ? 'bg-[var(--accent)] text-[#10151C]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Flashcard</span>
                  </button>
                </div>

                <select
                  aria-label="Urutkan Kanji"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as KanjiSortOption)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value="curriculum">Urutan Kurikulum</option>
                  <option value="progress">Berdasarkan Kemajuan</option>
                  <option value="strokes">Jumlah Goresan</option>
                  <option value="alphabetical">Alfabetis (Arti)</option>
                </select>

                <button
                  type="button"
                  onClick={() => setShowMoreFilters((v) => !v)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>Filter Lanjutan</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'ALL', label: 'Semua Status' },
                  { id: 'unlearned', label: 'Belum Dipelajari' },
                  { id: 'learning', label: 'Sedang Dipelajari' },
                  { id: 'learned', label: 'Sudah Dipelajari' },
                  { id: 'mastered', label: 'Sudah Dikuasai' },
                  { id: 'review', label: 'Perlu Review' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    statusFilter === st.id
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {showMoreFilters && (
              <div className="pt-3 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-bold text-[var(--text-muted)] block">Jumlah Goresan</span>
                  <select
                    value={strokeFilter}
                    onChange={(e) => setStrokeFilter(e.target.value as any)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)]"
                  >
                    <option value="ALL">Semua Goresan</option>
                    <option value="1-4">1–4 Goresan</option>
                    <option value="5-8">5–8 Goresan</option>
                    <option value="9-12">9–12 Goresan</option>
                    <option value="13+">13+ Goresan</option>
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-bold text-[var(--text-muted)] block">Topik / Kategori</span>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)]"
                  >
                    <option value="Semua">Semua Topik</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-bold text-[var(--text-muted)] block">Gaya Huruf &amp; Bab</span>
                  <div className="flex gap-2">
                    <select
                      value={selectedBab}
                      onChange={(e) => setSelectedBab(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)]"
                    >
                      <option value="ALL">Semua Bab</option>
                      {Array.from({ length: 50 }, (_, i) => i + 1).map((b) => (
                        <option key={b} value={b}>
                          Bab {b}
                        </option>
                      ))}
                    </select>
                    <select
                      value={kanjiFontStyle}
                      onChange={(e) => setKanjiFontStyle(e.target.value as any)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)]"
                    >
                      <option value="klee">Klee</option>
                      <option value="serif">Serif</option>
                      <option value="sans">Sans</option>
                    </select>
                  </div>
                </label>
              </div>
            )}
          </div>

          {/* Kanji Grid or Flashcard Mode */}
          {pagedKanji.length === 0 ? (
            <div className="p-10 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-center space-y-3">
              <p className="text-sm font-bold text-[var(--text-primary)]">Tidak ada Kanji yang cocok dengan filter</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedLevel('ALL');
                  setSelectedCategory('Semua');
                  setSelectedBab('ALL');
                  setStrokeFilter('ALL');
                  setStatusFilter('ALL');
                  setSearchInput('');
                }}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : studyViewMode === 'flashcard' ? (
            (() => {
              const safeIdx = Math.min(flashcardIdx, filteredKanji.length - 1);
              const card = filteredKanji[safeIdx];
              const isCardLearned = learnedKanjiIds.includes(card.id);
              const audioReading = card.kunyomi && card.kunyomi !== '—' ? card.kunyomi : card.onyomi;
              return (
                <div className="max-w-2xl mx-auto space-y-4">
                  <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span>
                      Kartu <strong className="text-[var(--text-primary)]">{safeIdx + 1}</strong> dari{' '}
                      <strong className="text-[var(--text-primary)]">{filteredKanji.length}</strong>
                    </span>
                    <span>
                      {filteredKanji.filter((k) => learnedKanjiIds.includes(k.id)).length} / {filteredKanji.length} dipelajari
                    </span>
                  </div>

                  <div className="p-6 sm:p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-6 text-center">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-bold">
                        {card.jlpt} · {card.strokeCount} Goresan
                      </span>
                      <span className="text-[var(--text-muted)]">{card.category}</span>
                    </div>

                    <div className="py-4 space-y-3">
                      <span
                        className={`text-7xl sm:text-8xl ${
                          kanjiFontStyle === 'klee'
                            ? 'kanji-font-klee font-semibold'
                            : kanjiFontStyle === 'serif'
                            ? 'kanji-font-serif font-bold'
                            : 'kanji-font-sans font-bold'
                        } text-[var(--text-primary)] inline-block leading-none`}
                      >
                        {card.kanji}
                      </span>
                      <div>
                        <button
                          type="button"
                          onClick={() => speakJapanese(audioReading || card.kanji)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--accent)] cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Putar Pelafalan</span>
                        </button>
                      </div>
                    </div>

                    {!flashcardFlipped ? (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setFlashcardFlipped(true);
                        }}
                        className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Tampilkan Arti &amp; Bacaan</span>
                      </button>
                    ) : (
                      <div className="pt-4 border-t border-[var(--border)] space-y-4 text-left">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                            <span className="text-[10px] font-bold uppercase text-[var(--accent)] block">Arti</span>
                            <strong className="text-sm text-[var(--text-primary)] block mt-0.5">{card.meaning}</strong>
                            {card.meaningEn && <span className="text-[var(--text-secondary)]">{card.meaningEn}</span>}
                          </div>
                          <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
                            <span className="text-[10px] font-bold uppercase text-[var(--accent)] block">Bacaan</span>
                            <p className="text-[var(--text-primary)] font-semibold">音 On: {card.onyomi || '—'}</p>
                            <p className="text-[var(--text-secondary)] font-semibold">訓 Kun: {card.kunyomi || '—'}</p>
                          </div>
                        </div>

                        {card.examples && card.examples[0] && (() => {
                          const ex0 = card.examples[0];
                          return (
                            <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-between gap-2 text-xs">
                              <div>
                                <strong className="text-[var(--text-primary)]">{ex0.word}</strong>{' '}
                                <span className="text-[var(--accent)]">({ex0.reading})</span>
                                <span className="text-[var(--text-secondary)]"> — {ex0.meaning}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => speakJapanese(ex0.reading || ex0.word)}
                                className="p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--accent)] cursor-pointer shrink-0"
                                title="Putar contoh kata"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={safeIdx <= 0}
                        onClick={() => {
                          setFlashcardIdx((i) => Math.max(0, i - 1));
                          setFlashcardFlipped(false);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                      >
                        ← Sebelumnya
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openKanjiDetail(card, filteredKanji)}
                          className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                        >
                          Detail &amp; Goresan
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onToggleLearned(card.id);
                            if (!isCardLearned) sound.playCorrect();
                          }}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                            isCardLearned
                              ? 'bg-[var(--success-bg)] text-[var(--success)] border border-[var(--success-border)]'
                              : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isCardLearned ? 'Sudah Dipelajari' : 'Tandai Dipelajari'}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={safeIdx >= filteredKanji.length - 1}
                        onClick={() => {
                          setFlashcardIdx((i) => Math.min(filteredKanji.length - 1, i + 1));
                          setFlashcardFlipped(false);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black disabled:opacity-40 cursor-pointer"
                      >
                        Berikutnya →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {pagedKanji.map((kanji) => {
                const isLearned = learnedKanjiIds.includes(kanji.id);
                const pEntry = progressMap[kanji.id];
                const mastery = computeKanjiMasteryState(pEntry);
                const onRead = kanji.onyomi && kanji.onyomi !== '—' ? kanji.onyomi : '';
                const kunRead = kanji.kunyomi && kanji.kunyomi !== '—' ? kanji.kunyomi : '';
                const primaryReading = onRead || kunRead || kanji.reading;

                return (
                  <div
                    key={kanji.id}
                    onClick={() => openKanjiDetail(kanji, filteredKanji)}
                    className={`p-3.5 rounded-2xl cursor-pointer border transition-all flex flex-col justify-between group shadow-[var(--card-shadow)] ${
                      isLearned
                        ? 'border-[var(--success-border)] bg-[var(--success-bg)]'
                        : 'border-[var(--border)] bg-[var(--bg-card)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--accent)]">
                        {kanji.jlpt}
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {mastery === 'Mastered' ? 'Dikuasai' : isLearned ? 'Dipelajari' : `${kanji.strokeCount}画`}
                      </span>
                    </div>

                    <div className="py-3 text-center">
                      <span
                        className={`text-5xl ${
                          kanjiFontStyle === 'klee'
                            ? 'kanji-font-klee font-semibold'
                            : kanjiFontStyle === 'serif'
                            ? 'kanji-font-serif font-bold'
                            : 'kanji-font-sans font-bold'
                        } text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors inline-block leading-none`}
                      >
                        {kanji.kanji}
                      </span>
                    </div>

                    <div className="text-center space-y-0.5">
                      <p className="text-xs font-black text-[var(--text-primary)] truncate">{kanji.meaning}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">{primaryReading}</p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-[var(--border)] flex items-center justify-between gap-1">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--accent)]">
                        <PenTool className="w-3 h-3" />
                        <span>Detail</span>
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakJapanese(kunRead || onRead || kanji.kanji);
                          }}
                          className="p-1 rounded-md text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
                          title="Putar pelafalan Kanji"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleLearned(kanji.id);
                            if (!isLearned) sound.playCorrect();
                          }}
                          className={`p-1 rounded-md cursor-pointer ${
                            isLearned ? 'text-[var(--success)]' : 'text-[var(--text-muted)]/50 hover:text-[var(--success)]'
                          }`}
                          title={isLearned ? 'Sudah dipelajari' : 'Tandai dipelajari'}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {studyViewMode === 'grid' && filteredKanji.length > PAGE_SIZE && (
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
      )}

      {/* ── PAGE 3: LATIHAN KANJI ── */}
      {primaryTab === 'latihan' && (
        <Suspense
          fallback={
            <div className="p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-center text-xs text-[var(--text-secondary)]">
              Memuat Latihan Kanji...
            </div>
          }
        >
          <KanjiPracticeCenter learnedKanjiIds={learnedKanjiIds} />
        </Suspense>
      )}

      {/* ── PAGE 4: REVIEW KANJI ── */}
      {primaryTab === 'review' && (
        <Suspense
          fallback={
            <div className="p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-center text-xs text-[var(--text-secondary)]">
              Memuat Review Kanji...
            </div>
          }
        >
          <KanjiReviewCenter
            allKanji={allKanji}
            onSelectKanji={(k) => openKanjiDetail(k, allKanji.filter((x) => x.jlpt === k.jlpt))}
            onGoToPractice={() => setPrimaryTab('latihan')}
          />
        </Suspense>
      )}

      <footer className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-4 text-xs text-[var(--text-secondary)]">
        <strong className="text-[var(--text-primary)]">Sumber Data:</strong> KANJIDIC2 &amp; JMdict (EDRDG, CC BY-SA 4.0) · KanjiVG (CC BY-SA 3.0). Klasifikasi level N5–N1 bersifat estimasi pedagogis.
      </footer>
    </div>
  );
};
