import React, { useState } from 'react';
import { Brain, BookX, ArrowRight, Cloud, X } from 'lucide-react';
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
import { KANJI_DATA } from '../data/kanjiData';
import { KOTOBA_DATA } from '../data/kotobaData';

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
  onSelectKanji,
  onSelectChapter,
  onRecordActivity,
  learnedKotobaCount = 0,
  learnedKanjiCount = 0,
  streakDays = 0,
  learnedKanjiIds = [],
  learnedKotobaIds = [],
  stats,
  darkMode = true,
  isGuest = false,
  onOpenAuth
}) => {
  const [srsOpen, setSrsOpen] = useState(false);
  const [mistakesOpen, setMistakesOpen] = useState(false);
  const [guestBannerDismissed, setGuestBannerDismissed] = useState(false);

  const totalKanji = KANJI_DATA.length; // 424
  const totalKotoba = KOTOBA_DATA.length; // 2910

  const dueSrsCount = stats ? getDueSrsItems(stats).length : 0;
  const savedMistakesCount = getSavedMistakes().length;
  const gamification = stats ? computeGamificationSummary(stats) : null;

  const handleScrollToStats = () => {
    const el = document.getElementById('learning-stats-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      onNavigate('analitik');
    }
  };

  return (
    <div className="space-y-8 sm:space-y-10 animate-fade-in text-left">
      
      {/* SECTION 1: HERO SHOWCASE (Mount Fuji, Pagoda, Moon, Sakura + Floating Progress Gauge) */}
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
        darkMode={darkMode}
      />

      {/* GUEST SYNC PROMPT BANNER */}
      {isGuest && !guestBannerDismissed && onOpenAuth && (
        <div className="p-4 sm:p-5 rounded-2xl bg-[var(--accent-soft)] border border-[var(--primary)]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[var(--card-shadow)]">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--primary)] text-white flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-black text-[var(--text-primary)]">
                Mode Tamu Aktif — Progres Tersimpan Lokal
              </p>
              <p className="text-[11px] sm:text-xs text-[var(--text-secondary)]">
                Masuk dengan akun Google atau Email kapan saja agar progres belajar dan riwayat latihan Anda tersinkronisasi di semua perangkat.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenAuth();
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#205FB8] to-[#4B91F1] text-white text-xs font-bold hover:brightness-110 transition-all cursor-pointer shadow-sm"
            >
              Masuk / Tautkan Akun
            </button>
            <button
              type="button"
              onClick={() => setGuestBannerDismissed(true)}
              className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              aria-label="Tutup pengingat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ROW 2: LANJUTKAN BELAJAR (5 cols) + PROGRESS BELAJAR (7 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 5 cols: Lanjutkan Belajar */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-[var(--text-primary)] font-['Manrope']">
              Lanjutkan Belajar
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('kotoba')}
              className="text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer"
            >
              Semua Bab
            </button>
          </div>
          <div className="flex items-center gap-4">
            <img
              src="/assets/homepage/zenora-materials.jpg"
              alt="Minna no Nihongo"
              className="w-24 h-20 rounded-xl object-cover border border-[var(--border)] shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-2">
              <div>
                <div className="text-sm font-black text-[var(--text-primary)] truncate">Minna no Nihongo</div>
                <div className="text-xs text-[var(--text-secondary)]">
                  Bab 1 · {learnedKotobaIds.length} / {totalKotoba} kata
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-[var(--surface-secondary)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--primary)] transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.round((learnedKotobaIds.length / Math.max(1, totalKotoba)) * 100))}%` }}
                  />
                </div>
                <span className="text-[11px] font-bold text-[var(--text-muted)]">
                  {Math.min(100, Math.round((learnedKotobaIds.length / Math.max(1, totalKotoba)) * 100))}%
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onSelectChapter(1);
              }}
              className="flex-1 py-2.5 px-4 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Lanjutkan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setSrsOpen(true);
              }}
              className="py-2.5 px-3 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--accent-soft)] text-[var(--text-primary)] border border-[var(--border)] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Ulas Kartu SRS Jatuh Tempo"
            >
              <Brain className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>SRS ({dueSrsCount})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setMistakesOpen(true);
              }}
              className="py-2.5 px-3 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--accent-violet-soft)] text-[var(--text-primary)] border border-[var(--border)] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Buka Catatan Kesalahan"
            >
              <BookX className="w-3.5 h-3.5 text-[var(--accent-violet)]" />
              <span>{savedMistakesCount}</span>
            </button>
          </div>
        </div>

        {/* Right 7 cols: Progress Belajar */}
        <div className="lg:col-span-7">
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

      {/* ROW 3: REKOMENDASI UNTUK KAMU (7 cols) + AKTIVITAS TERBARU (5 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 7 cols: Rekomendasi untuk Kamu (3 compact horizontal cards) */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-[var(--text-primary)] font-['Manrope']">
              Rekomendasi untuk Kamu
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('kotoba')}
              className="text-xs font-bold text-[var(--primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { char: 'あ', title: 'Latihan Hiragana', sub: 'Pemula', tab: 'kana' as const },
              { char: '漢', title: 'Kanji Dasar', sub: `${learnedKanjiIds.length}/${totalKanji} Kanji`, tab: 'kanji' as const },
              { char: '文', title: 'Latihan Soal', sub: 'JLPT & Bab', tab: 'latihan' as const },
            ].map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onNavigate(item.tab);
                }}
                className="p-3.5 rounded-xl bg-[var(--surface-secondary)] hover:bg-[var(--accent-soft)] border border-[var(--border)] flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-center text-sm font-black text-[var(--primary)] shrink-0 kanji-font">
                    {item.char}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--text-primary)] truncate">{item.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">{item.sub}</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--primary)] shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Right 5 cols: Aktivitas Terbaru (Data Riil) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-[var(--text-primary)] font-['Manrope']">
              Aktivitas Terbaru
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('analitik')}
              className="text-xs font-bold text-[var(--primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {(stats?.quizHistory || []).length === 0 ? (
            <div className="py-5 text-center text-xs text-[var(--text-muted)] bg-[var(--surface-secondary)] rounded-xl border border-[var(--border)]">
              Belum ada riwayat latihan. Mulai kuis pertama untuk mencatat aktivitas.
            </div>
          ) : (
            <div className="space-y-2">
              {(stats?.quizHistory || []).slice(-3).reverse().map((q, idx) => (
                <div
                  key={`${q.date}-${idx}`}
                  className="px-3 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[var(--primary)] shrink-0" />
                    <span className="font-bold text-[var(--text-primary)] truncate capitalize">
                      Latihan {q.subject} ({q.score}/{q.total})
                    </span>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                    {new Date(q.date).toLocaleDateString('id-ID')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: MINIMALIST FOOTER */}
      <MidnightFooter />

    </div>
  );
};
