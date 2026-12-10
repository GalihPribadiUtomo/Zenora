import React, { useState } from 'react';
import {
  Brain,
  BookX,
  ArrowRight,
  Cloud,
  X,
  Play,
  Bookmark,
  Star,
  History,
  Trophy,
  Mountain,
  BookOpen,
  Crown,
  Sparkles,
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
  const [bookmarkedCurrent, setBookmarkedCurrent] = useState(false);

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

  const achievements = [
    {
      id: 'first-quiz',
      title: 'Langkah Pertama',
      desc: 'Selesaikan kuis pertama',
      icon: Trophy,
      unlocked: (stats?.quizHistory?.length || 0) >= 1,
    },
    {
      id: 'kanji-explorer',
      title: 'Penakluk Kanji',
      desc: 'Pelajari minimal 10 Kanji',
      icon: Mountain,
      unlocked: learnedKanjiIds.length >= 10,
    },
    {
      id: 'xp-collector',
      title: 'Kolektor XP',
      desc: 'Capai Level 2 atau lebih',
      icon: Star,
      unlocked: (gamification?.level || 1) >= 2,
    },
    {
      id: 'kotoba-reader',
      title: 'Pustakawan Kata',
      desc: 'Kuasai minimal 25 Kosakata',
      icon: BookOpen,
      unlocked: learnedKotobaIds.length >= 25,
    },
    {
      id: 'streak-master',
      title: 'Juara Konsisten',
      desc: 'Pertahankan 3+ hari streak',
      icon: Crown,
      unlocked: streakDays >= 3,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in text-left">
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
                className="px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold transition-all cursor-pointer shadow-xs"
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
        <div className="lg:col-span-5 p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[var(--primary)] text-white flex items-center justify-center shrink-0">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </div>
              <h2 className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
                Lanjutkan Belajar
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setBookmarkedCurrent(!bookmarkedCurrent);
              }}
              className="p-1.5 rounded-lg text-[var(--primary)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
              aria-label="Tandai materi"
              title="Tandai materi"
            >
              <Bookmark className={`w-4 h-4 ${bookmarkedCurrent ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src="/assets/homepage/zenora-materials.jpg"
              alt="Minna no Nihongo"
              className="w-full sm:w-28 h-24 rounded-2xl object-cover border border-[var(--border)] shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-2.5">
              <div>
                <div className="text-sm font-black text-[var(--text-primary)] truncate">
                  Minna no Nihongo
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  Bab 1 - Pelajaran Dasar
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex-1 h-2 rounded-full bg-[var(--surface-secondary)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--primary)] transition-all duration-500"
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
                  className="px-4 py-2 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-xs"
                >
                  <span>Lanjutkan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Compact SRS & Catatan Salah pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--divider)]">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setSrsOpen(true);
              }}
              className="py-1.5 px-3 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--accent-soft)] text-[var(--text-primary)] border border-[var(--border)] text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Ulas Kartu SRS Jatuh Tempo"
            >
              <Brain className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>Review SRS ({dueSrsCount})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setMistakesOpen(true);
              }}
              className="py-1.5 px-3 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--accent-violet-soft)] text-[var(--text-primary)] border border-[var(--border)] text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Buka Catatan Kesalahan"
            >
              <BookX className="w-3.5 h-3.5 text-[var(--accent-violet)]" />
              <span>Catatan Salah ({savedMistakesCount})</span>
            </button>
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
        {/* Left 7 cols: Rekomendasi untuk Kamu (4 horizontal cards) */}
        <div className="lg:col-span-7 p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-[var(--achievement)] fill-current" />
              <h2 className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
                Rekomendasi untuk Kamu
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('kotoba')}
              className="text-xs font-bold text-[var(--primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {[
              {
                type: 'char' as const,
                char: 'あ',
                title: 'Latihan Hiragana',
                sub: 'Pemula',
                tone: 'bg-[var(--primary-soft)] text-[var(--primary)]',
                action: () => onNavigate('kana'),
              },
              {
                type: 'char' as const,
                char: '漢',
                title: 'Kanji Dasar',
                sub: 'N5',
                tone: 'bg-[var(--accent-violet-soft)] text-[var(--accent-violet)]',
                action: () => onNavigate('kanji'),
              },
              {
                type: 'icon' as const,
                icon: BookOpen,
                title: 'Tata Bahasa',
                sub: 'Dasar',
                tone: 'bg-[var(--soft-blue)] text-[var(--primary-deep)]',
                action: () => onNavigate('kotoba'),
              },
              {
                type: 'icon' as const,
                icon: Sparkles,
                title: 'Review Kosakata',
                sub: `${dueSrsCount} kartu`,
                tone: 'bg-[var(--success)]/12 text-[var(--success)]',
                action: () => setSrsOpen(true),
              },
            ].map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => {
                  sound.playClick();
                  item.action();
                }}
                className="p-3.5 rounded-2xl bg-[var(--surface-secondary)] hover:bg-[var(--accent-soft)] border border-[var(--border)] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-base font-black shrink-0 kanji-font ${item.tone}`}
                  >
                    {item.type === 'char' ? (
                      item.char
                    ) : (
                      <item.icon className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {item.sub}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--primary)] shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Right 5 cols: Aktivitas Terbaru (Timeline Vertikal Data Riil) */}
        <div className="lg:col-span-5 p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
                Aktivitas Terbaru
              </h2>
            </div>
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
            <div className="py-6 text-center text-xs text-[var(--text-muted)] bg-[var(--surface-secondary)] rounded-2xl border border-[var(--border)]">
              Belum ada riwayat latihan. Mulai kuis pertama untuk mencatat aktivitas.
            </div>
          ) : (
            <div className="relative pl-4 space-y-3 before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-[var(--border)]">
              {(stats?.quizHistory || []).slice(-3).reverse().map((q, idx) => (
                <div
                  key={`${q.date}-${idx}`}
                  className="relative flex items-center justify-between gap-2 text-xs"
                >
                  <span
                    className={`absolute -left-4 w-2.5 h-2.5 rounded-full border-2 ${
                      idx === 0
                        ? 'bg-[var(--primary)] border-[var(--primary-soft)]'
                        : 'bg-[var(--bg-card)] border-[var(--primary)]'
                    }`}
                  />
                  <div className="flex items-center gap-2 min-w-0">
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

      {/* ROW 4: PENCAPAIAN SAYA */}
      <section className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[var(--achievement)]" />
            <h2 className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
              Pencapaian Saya
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('analitik')}
            className="text-xs font-bold text-[var(--primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {achievements.map((ach) => {
            const Icon = ach.icon;
            return (
              <div
                key={ach.id}
                title={ach.desc}
                className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center gap-2 transition-all ${
                  ach.unlocked
                    ? 'bg-[var(--surface-secondary)] border-[var(--primary)]/35 shadow-2xs'
                    : 'bg-[var(--bg-surface-secondary)]/50 border-[var(--border)] opacity-60'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                    ach.unlocked
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border)]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">{ach.title}</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">{ach.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <MidnightFooter />
    </div>
  );
};
