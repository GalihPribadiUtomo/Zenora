import React, { useState } from 'react';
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
} from 'lucide-react';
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
  const [guestBannerDismissed, setGuestBannerDismissed] = useState(false);

  const totalKanji = KANJI_DATA.length; // 424
  const totalKotoba = KOTOBA_DATA.length; // 2910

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

      {/* ROW 2: LANJUTKAN BELAJAR (5 cols) + PROGRESS BELAJAR (7 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 5 cols: Lanjutkan Belajar */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center shrink-0">
                <Play className="w-3 h-3 fill-current ml-0.5" />
              </div>
              <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
                Lanjutkan Belajar
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('kotoba')}
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            {/* Left Column: Thumbnail + Word Count */}
            <div className="w-full sm:w-36 shrink-0 space-y-2">
              <img
                src="/assets/homepage/zenora-materials.jpg"
                alt="Minna no Nihongo"
                className="w-full h-24 rounded-xl object-cover border border-[var(--border)]"
              />
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-[var(--text-secondary)] font-medium">
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>{totalKotoba.toLocaleString('id-ID')} kata</span>
              </div>
            </div>

            {/* Right Column: Title, Progress Bar + Lanjutkan CTA, SRS */}
            <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                  Minna no Nihongo
                </div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Bab 1 – Pelajaran Dasar
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex-1 h-2 rounded-full bg-[var(--surface-secondary)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                    style={{ width: `${kotobaPct}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-[var(--text-secondary)] shrink-0">
                  {kotobaPct}%
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onSelectChapter(1);
                  }}
                  className="px-4 py-2 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-2xs"
                >
                  <span>Lanjutkan</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSrsOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors cursor-pointer font-medium"
                  title="Ulas Kartu SRS Jatuh Tempo"
                >
                  <Clock className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                  <span>SRS ({dueSrsCount})</span>
                </button>
                {savedMistakesCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setMistakesOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors cursor-pointer font-medium"
                    title="Buka Catatan Kesalahan"
                  >
                    <BookX className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                    <span>Salah ({savedMistakesCount})</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right 7 cols: Progress Belajar */}
        <div id="learning-stats-section" className="lg:col-span-7">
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
        {/* Left 7 cols: Rekomendasi untuk Kamu (Maksimal 3 Kartu Horizontal) */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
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
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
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
                sub: 'Pemula',
                tone: darkMode
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'bg-[#E2E8EE] text-[var(--text-primary)]',
                action: () => onNavigate('kana'),
              },
              {
                type: 'char' as const,
                char: '漢',
                title: 'Kanji Dasar',
                sub: 'N5',
                tone: darkMode
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'bg-[#E2E8EE] text-[var(--text-primary)]',
                action: () => onNavigate('kanji'),
              },
              {
                type: 'icon' as const,
                icon: BookOpen,
                title: 'Tata Bahasa',
                sub: 'Dasar',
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
                className="p-3.5 rounded-2xl bg-[var(--surface-secondary)]/85 hover:bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center text-lg font-bold shrink-0 kanji-font ${item.tone}`}
                  >
                    {item.type === 'char' ? item.char : <item.icon className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] truncate">
                      {item.sub}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Right 5 cols: Aktivitas Terbaru (Timeline Vertikal Data Riil) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[var(--text-primary)]" />
              <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
                Aktivitas Terbaru
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analitik')}
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {(stats?.quizHistory || []).length === 0 ? (
            <div className="flex-1 flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-[var(--surface-secondary)]/70 border border-[var(--border)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    Belum ada aktivitas latihan
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] truncate">
                    Mulai kuis pertama untuk mencatat progres Anda
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onNavigate('latihan');
                }}
                className="px-3 py-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-[11px] font-bold shrink-0 cursor-pointer"
              >
                Mulai
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {(stats?.quizHistory || []).slice(-3).reverse().map((q, idx) => (
                <div
                  key={`${q.date}-${idx}`}
                  className="flex items-center justify-between gap-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        idx === 0 ? 'text-[var(--accent)]' : 'text-[var(--success)]'
                      }`}
                    />
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'bg-[var(--success-bg)] text-[var(--success)]'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-semibold text-[var(--text-primary)] truncate capitalize">
                      Latihan {q.subject} ({q.score}/{q.total})
                    </span>
                  </div>
                  <span className="text-[11px] text-[var(--text-secondary)] shrink-0">
                    {new Date(q.date).toLocaleDateString('id-ID')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <MidnightFooter />
    </div>
  );
};
