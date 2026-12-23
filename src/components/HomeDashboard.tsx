import React, { useEffect, useState } from 'react';
import {
  BookX,
  ArrowRight,
  Cloud,
  X,
  Play,
  Star,
  History,
  BookOpen,
  Clock,
  CheckCircle2,
  Trophy,
  Bookmark,
} from 'lucide-react';
import { KOTOBA_DATA } from '../data/kotobaData';
import { applyCustomKotoba } from '../utils/kotobaStorage';
import { HeroSection } from './homepage/HeroSection';
import { LearningStatsWidget } from './homepage/LearningStatsWidget';
import { MidnightFooter } from './homepage/MidnightFooter';
import { SrsReviewModal } from './SrsReviewModal';
import { MistakeNotebookModal } from './MistakeNotebookModal';
import { getDueSrsItems } from '../utils/srsService';
import { getSavedMistakes } from '../utils/exerciseGenerator';
import { computeGamificationSummary } from '../utils/gamificationEngine';
import { sound } from '../utils/audio';
import { KanjiItem, UserStats } from '../types';
import { TOTAL_KANJI_COUNT, TOTAL_KOTOBA_COUNT } from '../constants/curriculumStats';
import { getLastVisitedBab, LAST_BAB_CHANGED_EVENT } from '../utils/profileService';

export interface HomeDashboardProps {
  onNavigate: (tab: 'beranda' | 'kana' | 'kotoba' | 'kanji' | 'ssw' | 'latihan' | 'analitik') => void;
  onNavigateToPlanner?: () => void;
  userName?: string;
  onSelectKanji: (kanji: KanjiItem) => void;
  onSelectChapter: (bab: number) => void;
  onRecordActivity?: (count: number) => void;
  learnedKotobaCount?: number;
  learnedKanjiCount?: number;
  streakDays?: number;
  learnedKanjiIds: number[];
  learnedKotobaIds: string[];
  stats?: UserStats;
  darkMode?: boolean;
  isGuest?: boolean;
  onOpenAuth?: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  onNavigate,
  onNavigateToPlanner,
  userName,
  onSelectKanji: _onSelectKanji,
  onSelectChapter,
  onRecordActivity,
  streakDays = 0,
  learnedKanjiIds = [],
  learnedKotobaIds = [],
  stats,
  darkMode = true,
  isGuest = false,
  onOpenAuth,
}) => {
  const [srsOpen, setSrsOpen] = useState(false);
  const [mistakesOpen, setMistakesOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [guestBannerDismissed, setGuestBannerDismissed] = useState(false);
  const [lastBab, setLastBab] = useState<number>(() => getLastVisitedBab());

  useEffect(() => {
    const onBabChanged = (e: Event) => {
      const next = (e as CustomEvent<number>).detail;
      if (typeof next === 'number' && next >= 1 && next <= 50) {
        setLastBab(next);
      }
    };
    window.addEventListener(LAST_BAB_CHANGED_EVENT, onBabChanged);
    return () => window.removeEventListener(LAST_BAB_CHANGED_EVENT, onBabChanged);
  }, []);

  const totalKanji = TOTAL_KANJI_COUNT; // 3894
  const totalKotoba = TOTAL_KOTOBA_COUNT; // 2910

  const dueSrsCount = stats ? getDueSrsItems(stats).length : 0;
  const savedMistakesCount = getSavedMistakes().length;
  const gamification = stats ? computeGamificationSummary(stats) : null;

  const todayKey = new Date().toISOString().split('T')[0];
  const todayActivity = stats?.dailyActivityMap?.[todayKey] || 0;
  const dailyGoalTarget = stats?.dailyGoalTarget || 15;
  const dailyGoalPct = Math.min(100, Math.round((todayActivity / Math.max(1, dailyGoalTarget)) * 100));

  const kotobaPct = Math.min(100, Math.round((learnedKotobaIds.length / Math.max(1, totalKotoba)) * 100));

  const handleScrollToStats = () => {
    const el = document.getElementById('learning-stats-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      onNavigate('analitik');
    }
  };

  return (
    <div className="space-y-5 animate-fade-in text-left">
      {/* ROW 1: HERO BANNER (8 cols) + TUJUAN HARIAN (4 cols) */}
      <div data-tour="dashboard-hero">
        <HeroSection
          onStartLearning={() => onNavigate('kotoba')}
          onViewProgress={handleScrollToStats}
          onViewPlanner={onNavigateToPlanner}
          userName={userName}
          learnedKotobaCount={learnedKotobaIds.length}
          learnedKanjiCount={learnedKanjiIds.length}
          totalKotoba={totalKotoba}
          totalKanji={totalKanji}
          streakDays={streakDays}
          totalXp={gamification?.totalXp ?? 0}
          level={gamification?.level ?? 1}
          dailyGoalPct={dailyGoalPct}
          darkMode={darkMode}
        />
      </div>

      {/* COMPACT GUEST NOTIFICATION BAR (Single Horizontal Row) */}
      {isGuest && !guestBannerDismissed && onOpenAuth && (
        <div className="px-4 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <Cloud className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span className="text-xs font-bold text-[var(--text-primary)] shrink-0">Mode Tamu</span>
            <span className="text-xs text-[var(--text-secondary)] truncate">
              Progres belajar tersimpan lokal di perangkat ini.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenAuth();
              }}
              className="px-3 py-1.5 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold transition-colors cursor-pointer"
            >
              Masuk / Tautkan Akun
            </button>
            <button
              type="button"
              onClick={() => setGuestBannerDismissed(true)}
              className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* QUICK LEARNING LAUNCHPAD */}
      <section aria-label="Akses Cepat Pembelajaran" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Minna Bab 1–50', sub: `${totalKotoba.toLocaleString('id-ID')} kosakata`, tab: 'kotoba' as const },
          { label: 'Kanji N5–N1', sub: `${totalKanji.toLocaleString('id-ID')} karakter`, tab: 'kanji' as const },
          { label: 'Hiragana & Katakana', sub: '312 aksara dasar', tab: 'kana' as const },
          { label: 'Latihan 18 Mode', sub: 'Uji bab & JLPT', tab: 'latihan' as const },
        ].map((item) => (
          <button
            key={item.tab}
            type="button"
            onClick={() => {
              sound.playClick();
              onNavigate(item.tab);
            }}
            className="group p-3.5 rounded-2xl bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)]/50 transition-all text-left flex items-center justify-between gap-2 shadow-[var(--card-shadow)] cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">{item.label}</p>
              <p className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">{item.sub}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>
        ))}
      </section>

      {/* ROW 2: LANJUTKAN BELAJAR (5 cols) + PROGRESS BELAJAR (7 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch animate-card-reveal stagger-2">
        {/* Left 5 cols: Lanjutkan Belajar */}
        <div
          data-tour="continue-learning"
          className="lg:col-span-5 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center shrink-0">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </div>
              <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
                Lanjutkan Belajar
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('kotoba')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src="/assets/homepage/zenora-materials.jpg"
              alt="Minna no Nihongo"
              className="w-full sm:w-36 h-28 rounded-xl object-cover border border-[var(--border)] shrink-0"
            />

            <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-[var(--text-primary)] font-['Manrope'] leading-snug">
                  Minna no Nihongo
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Bab {lastBab} – Pelajaran {lastBab === 1 ? 'Dasar' : 'Aktif'}
                </p>
              </div>

              {/* Integrated Progress Block */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[var(--text-secondary)]">Progres Kosakata</span>
                  <span className="font-bold text-[var(--text-primary)]">{kotobaPct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[var(--surface-secondary)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                    style={{ width: `${kotobaPct === 0 ? 0 : Math.max(3, kotobaPct)}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSelectChapter(lastBab);
                }}
                className="w-full sm:w-auto self-start px-4 py-2 rounded-full bg-[var(--accent)] hover:brightness-110 text-[#10151C] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <span>Lanjutkan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Compact Metadata Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[var(--divider)] text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{totalKotoba.toLocaleString('id-ID')} kata</span>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSrsOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] text-[var(--text-primary)] font-semibold transition-colors cursor-pointer"
                title="Ulas Kartu SRS Jatuh Tempo"
              >
                <Clock className="w-3 h-3 text-[var(--accent)]" />
                <span>SRS ({dueSrsCount})</span>
              </button>
              {savedMistakesCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setMistakesOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] text-[var(--text-primary)] font-semibold transition-colors cursor-pointer"
                  title="Buka Catatan Kesalahan"
                >
                  <BookX className="w-3 h-3 text-[var(--warning)]" />
                  <span>Salah ({savedMistakesCount})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setFavoritesOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] text-[var(--text-primary)] font-semibold transition-colors cursor-pointer"
                title="Buka Daftar Materi Favorit"
              >
                <Bookmark className="w-3 h-3 text-[var(--accent)]" />
                <span>Favorit ({stats?.bookmarkedKotobaIds?.length || 0})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right 7 cols: Progress Belajar */}
        <div id="learning-stats-section" data-tour="learning-progress" className="lg:col-span-7">
          <LearningStatsWidget
            quizHistory={stats?.quizHistory || []}
            learnedKotobaCount={learnedKotobaIds.length}
            learnedKanjiCount={learnedKanjiIds.length}
          />
        </div>
      </section>

      {/* Modals for SRS & Mistake Notebook */}
      {stats && (
        <SrsReviewModal
          isOpen={srsOpen}
          onClose={() => setSrsOpen(false)}
          stats={stats}
          onActivityComplete={(cnt) => onRecordActivity && onRecordActivity(cnt)}
        />
      )}
      <MistakeNotebookModal
        isOpen={mistakesOpen}
        onClose={() => setMistakesOpen(false)}
        onPracticeComplete={(cnt) => onRecordActivity && onRecordActivity(cnt)}
      />

      {favoritesOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Materi Favorit"
          onClick={() => setFavoritesOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-hover-shadow)] p-5 sm:p-6 space-y-4 text-left animate-modal-pop max-h-[82vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                  <Bookmark className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[var(--text-primary)] font-['Manrope']">
                    Materi Favorit
                  </h3>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Kosakata yang kamu simpan pada akun ini
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFavoritesOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
                aria-label="Tutup Favorit"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const savedIds = new Set(stats?.bookmarkedKotobaIds || []);
              const favWords = applyCustomKotoba(KOTOBA_DATA).filter((w) => savedIds.has(w.id));
              if (favWords.length === 0) {
                return (
                  <div className="py-8 px-4 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-center space-y-2">
                    <p className="text-xs font-bold text-[var(--text-primary)]">
                      Belum ada materi favorit tersimpan
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Buka bab di Minna no Nihongo dan tandai kosakata penting agar mudah diulang di sini.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFavoritesOpen(false);
                        onNavigate('kotoba');
                      }}
                      className="mt-2 px-4 py-1.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer"
                    >
                      Buka Minna &amp; Kosakata
                    </button>
                  </div>
                );
              }
              return (
                <div className="overflow-y-auto space-y-2 pr-1">
                  {favWords.map((w) => (
                    <div
                      key={w.id}
                      className="p-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                          {w.kanji || w.kana}{' '}
                          <span className="text-xs font-normal text-[var(--text-secondary)]">({w.kana})</span>
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] truncate">{w.arti}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setFavoritesOpen(false);
                          onSelectChapter(w.bab);
                        }}
                        className="px-3 py-1.5 rounded-full bg-[var(--bg-card)] hover:bg-[var(--border)] border border-[var(--border)] text-[11px] font-bold text-[var(--text-primary)] shrink-0 cursor-pointer"
                      >
                        Bab {w.bab}
                      </button>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ROW 3: REKOMENDASI UNTUK KAMU (7 cols) + AKTIVITAS TERBARU (5 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch animate-card-reveal stagger-4">
        {/* Left 7 cols: Rekomendasi untuk Kamu (Full Readable Titles, No Awkward Truncation) */}
        <div
          data-tour="recommendations"
          className="lg:col-span-7 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-[var(--warning)] fill-current" />
              <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
                Rekomendasi untuk Kamu
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('kotoba')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                type: 'char' as const,
                char: 'あ',
                title: 'Latihan Hiragana',
                sub: 'Pemula · Dasar',
                tone: darkMode
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'bg-[#E2E8EE] text-[var(--text-primary)]',
                action: () => onNavigate('kana'),
              },
              {
                type: 'char' as const,
                char: '漢',
                title: 'Kanji Dasar',
                sub: 'JLPT N5 · 110 Kanji',
                tone: darkMode
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'bg-[#E2E8EE] text-[var(--text-primary)]',
                action: () => onNavigate('kanji'),
              },
              {
                type: 'icon' as const,
                icon: BookOpen,
                title: 'Tata Bahasa',
                sub: 'Pola Kalimat Dasar',
                tone: 'bg-[var(--accent-soft)] text-[var(--accent)]',
                action: () => onNavigate('kotoba'),
              },
            ].map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => {
                  sound.playClick();
                  item.action();
                }}
                className="p-4 rounded-2xl bg-[var(--surface-secondary)]/75 hover:bg-[var(--surface-secondary)] border border-[var(--border)] hover:border-[var(--accent)]/50 flex flex-col justify-between gap-3 text-left transition-all hover:-translate-y-0.5 cursor-pointer group"
              >
                <div className="flex items-center justify-between w-full">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold shrink-0 kanji-font ${item.tone}`}
                  >
                    {item.type === 'char' ? item.char : <item.icon className="w-5 h-5" />}
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all" />
                </div>

                <div>
                  <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)] leading-snug">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    {item.sub}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right 5 cols: Aktivitas Terbaru (Top-Aligned Structured Timeline) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[var(--accent)]" />
              <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
                Aktivitas Terbaru
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analitik')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {(stats?.quizHistory || []).length === 0 ? (
            <div className="flex-1 flex items-center justify-between gap-3 px-4 py-4 rounded-xl bg-[var(--surface-secondary)]/60 border border-[var(--border)]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[var(--text-primary)]">
                    Belum ada aktivitas latihan
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    Mulai kuis pertama untuk mencatat progresmu
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onNavigate('latihan');
                }}
                className="px-3.5 py-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold shrink-0 cursor-pointer"
              >
                Mulai
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--divider)]">
              {(stats?.quizHistory || []).slice(-3).reverse().map((q, idx) => {
                const pct = Math.round((q.score / (q.total || 1)) * 100);
                return (
                  <div
                    key={`${q.date}-${idx}`}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          pct >= 75
                            ? 'bg-[var(--success-bg)] text-[var(--success)]'
                            : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[var(--text-primary)] capitalize truncate">
                          Latihan {q.subject}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          Skor {q.score}/{q.total} · {pct}%
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-[var(--text-secondary)] shrink-0">
                      {new Date(q.date).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <MidnightFooter />
    </div>
  );
};
