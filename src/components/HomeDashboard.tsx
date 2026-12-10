import React, { useState } from 'react';
import { Brain, Target, BookX, ArrowRight, CheckCircle2, Cloud, X } from 'lucide-react';
import { HeroSection } from './homepage/HeroSection';
import { QuickAccess } from './homepage/QuickAccess';
import { RecommendationsSection } from './homepage/RecommendationsSection';
import { LearningStatsWidget } from './homepage/LearningStatsWidget';
import { MotivationalChibiCard } from './homepage/MotivationalChibiCard';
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

  const today = new Date().toISOString().split('T')[0];
  const todayCount = stats?.dailyActivityMap?.[today] || 0;
  const dailyGoal = stats?.dailyGoalTarget || 15;
  const dailyPct = Math.min(100, Math.round((todayCount / dailyGoal) * 100));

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

      {/* SECTION 2: LANJUTKAN BELAJAR & AKTIVITAS TERBARU (LINGORA-INSPIRED SPLIT) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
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
                  {learnedKotobaIds.length} / {totalKotoba} kosakata dikuasai
                </div>
              </div>
              <div className="h-2 rounded-full bg-[var(--surface-secondary)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--primary)] transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.round((learnedKotobaIds.length / Math.max(1, totalKotoba)) * 100))}%` }}
                />
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onSelectChapter(1);
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Lanjutkan Bab 1</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right 7 cols: Aktivitas Terbaru (Data Riil) */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-[var(--text-primary)] font-['Manrope']">
              Aktivitas Terbaru
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('analitik')}
              className="text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer"
            >
              Lihat Semua
            </button>
          </div>
          {(stats?.quizHistory || []).length === 0 ? (
            <div className="py-6 text-center text-xs text-[var(--text-muted)] bg-[var(--surface-secondary)] rounded-xl border border-[var(--border)]">
              Belum ada riwayat kuis. Mulai latihan pertama Anda untuk melihat progres di sini.
            </div>
          ) : (
            <div className="space-y-2">
              {(stats?.quizHistory || []).slice(-3).reverse().map((q, idx) => (
                <div
                  key={`${q.date}-${idx}`}
                  className="px-3.5 py-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[var(--text-primary)] truncate capitalize">
                      Latihan {q.subject} · {q.mode}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Skor {q.score}/{q.total} ({q.total ? Math.round((q.score / q.total) * 100) : 0}%)
                    </div>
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

      {/* SECTION 2.2: QUICK ACCESS (Build Your Skills) */}
      <QuickAccess
        onNavigate={onNavigate}
        onScrollToStats={handleScrollToStats}
      />

      {/* SECTION 2.5: SMART STUDY HUB (DAILY GOAL, SRS REVIEW, MISTAKE NOTEBOOK) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. Target Harian */}
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-lg flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-black text-[var(--text-primary)]">Target Belajar Harian</div>
                <div className="text-[11px] text-[var(--text-secondary)]">{todayCount} / {dailyGoal} aktivitas hari ini</div>
              </div>
            </div>
            {dailyPct >= 100 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--success-bg)] border border-[var(--success-border)] text-[var(--success)] text-[10px] font-bold">
                <CheckCircle2 className="w-3 h-3" /> Tercapai
              </span>
            )}
          </div>
          <div className="w-full h-2.5 rounded-full bg-[var(--bg-sidebar)] border border-[var(--border)] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#45C6A5] to-[var(--primary)] rounded-full transition-all duration-500"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>

        {/* 2. Waktunya Review SRS */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-[var(--bg-surface)] to-[var(--bg-elevated)] border border-[var(--border)] shadow-lg flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[var(--primary-deep)]/20 border border-[var(--primary)]/40 text-[var(--soft-sky)]">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black text-[var(--text-primary)]">Review Spasi (SRS)</div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                <strong className="text-[var(--soft-sky)]">{dueSrsCount} kartu</strong> siap diulas
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              setSrsOpen(true);
            }}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-white text-xs font-bold shadow-md hover:brightness-110 transition-all cursor-pointer"
          >
            <span>Mulai</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3. Buku Catatan Kesalahan */}
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[var(--accent-violet-soft)] border border-[var(--border)] text-[var(--accent-violet)]">
              <BookX className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black text-[var(--text-primary)]">Catatan Kesalahan</div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                <strong className="text-[var(--accent-violet)]">{savedMistakesCount} soal</strong> perlu diulang
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              setMistakesOpen(true);
            }}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--accent-violet-soft)] text-[var(--text-primary)] border border-[var(--border)] text-xs font-bold transition-all cursor-pointer"
          >
            <span>Buka</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Ringkasan Belajar Minggu Ini (4 Stat Cards — Data Riil) */}
      {stats && gamification && (() => {
        const quizzes = stats.quizHistory || [];
        const avgAcc = quizzes.length > 0
          ? Math.round(quizzes.reduce((s, q) => s + (q.total ? (q.score / q.total) * 100 : 0), 0) / quizzes.length)
          : 0;
        const completedCount = learnedKotobaIds.length + learnedKanjiIds.length + (stats.learnedKanaChars?.length || 0);
        const cards = [
          { label: 'Materi Selesai', value: `${completedCount}`, sub: 'Kana, Kotoba & Kanji' },
          { label: 'Akurasi Latihan', value: `${avgAcc}%`, sub: `${quizzes.length} sesi kuis` },
          { label: 'Aktivitas Minggu Ini', value: `${gamification.weeklyActivityTotal}`, sub: `Target ${gamification.weeklyTarget} poin` },
          { label: 'Level & Peringkat', value: `Lv.${gamification.level}`, sub: gamification.rankTitle },
        ];
        return (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
                Ringkasan Belajar Minggu Ini
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('analitik')}
                className="text-xs font-bold text-[var(--primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Lihat Analitik</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {cards.map((c) => (
                <div
                  key={c.label}
                  className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-1"
                >
                  <div className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-['Manrope']">
                    {c.value}
                  </div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">{c.label}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">{c.sub}</div>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* Modals for SRS & Mistake Notebook */}
      {stats && gamification && (() => {
        return (
          <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">
                  Level {gamification.level} · {gamification.rankTitle}
                </div>
                <div className="text-base font-black text-[var(--text-primary)]">
                  {gamification.totalXp} XP <span className="text-xs font-semibold text-[var(--text-secondary)]">({gamification.xpIntoLevel}/{gamification.xpForNextLevel} XP ke level berikutnya)</span>
                </div>
              </div>
              <div className="text-xs font-bold text-[var(--text-secondary)]">
                Aktivitas Mingguan: <strong className="text-[var(--primary)]">{gamification.weeklyActivityTotal}</strong> / {gamification.weeklyTarget} poin
              </div>
            </div>

            <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--primary-deep)] to-[#4B91F1] transition-all duration-500"
                style={{ width: `${gamification.levelProgressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {gamification.dailyMissions.map((m) => (
                <div
                  key={m.id}
                  className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
                    m.completed
                      ? 'bg-emerald-500/10 border-emerald-500/35 text-[var(--text-primary)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)]'
                  }`}
                >
                  <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${m.completed ? 'text-emerald-500' : 'text-[var(--text-muted)]'}`} />
                  <div className="space-y-0.5">
                    <div className="font-bold text-[var(--text-primary)]">{m.title}</div>
                    <div className="text-[11px]">
                      Progres: {m.current}/{m.target} · <strong className="text-[var(--primary)]">+{m.xpReward} XP</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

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

      {/* SECTION 3: RECOMMENDATIONS GRID & STATS / CHIBI SIDEBAR */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Left 4 Recommendation Cards */}
        <div className="xl:col-span-8 2xl:col-span-9">
          <RecommendationsSection
            onNavigate={onNavigate}
            totalKanji={totalKanji}
            totalKotoba={totalKotoba}
          />
        </div>

        {/* Right Column: Statistics Widget & Motivational Anime Chibi Card */}
        <div className="xl:col-span-4 2xl:col-span-3 space-y-6">
          
          {/* Learning Stats Wave Chart */}
          <LearningStatsWidget
            quizHistory={stats?.quizHistory || []}
            learnedKotobaCount={learnedKotobaIds.length}
            learnedKanjiCount={learnedKanjiIds.length}
          />

          {/* Motivational Anime Chibi Card */}
          <MotivationalChibiCard />

        </div>

      </section>

      {/* SECTION 4: MINIMALIST FOOTER */}
      <MidnightFooter />

    </div>
  );
};
