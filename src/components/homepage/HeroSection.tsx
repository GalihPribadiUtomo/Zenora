import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, Flame, Star, Trophy, TrendingUp } from 'lucide-react';
import { sound } from '../../utils/audio';

interface HeroSectionProps {
  onStartLearning: () => void;
  onViewProgress: () => void;
  onViewPlanner?: () => void;
  userName?: string;
  learnedKotobaCount: number;
  learnedKanjiCount: number;
  totalKotoba: number;
  totalKanji: number;
  streakDays: number;
  totalXp?: number;
  level?: number;
  dailyGoalPct?: number;
  darkMode?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartLearning,
  onViewProgress,
  onViewPlanner,
  userName = 'Pelajar',
  learnedKotobaCount,
  learnedKanjiCount,
  totalKotoba,
  totalKanji,
  streakDays,
  totalXp = 0,
  level = 1,
  dailyGoalPct,
  darkMode = true,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);

  const totalLearned = (learnedKotobaCount || 0) + (learnedKanjiCount || 0);
  const totalItems = (totalKotoba || 2910) + (totalKanji || 424);
  const calculatedPct = totalItems > 0 ? Math.round((totalLearned / totalItems) * 100) : 0;

  const displayPct = typeof dailyGoalPct === 'number' ? Math.min(100, Math.max(0, dailyGoalPct)) : calculatedPct;
  const displayStreak = streakDays && streakDays > 0 ? streakDays : 0;

  const [animatedPct, setAnimatedPct] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return displayPct;
    }
    return 0;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setAnimatedPct(displayPct);
      return;
    }
    const frame = requestAnimationFrame(() => {
      setAnimatedPct(displayPct);
    });
    return () => cancelAnimationFrame(frame);
  }, [displayPct]);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedPct / 100) * circumference;

  const heroSlides = [
    {
      subtitle: 'Terus semangat belajar bahasa Jepang untuk mencapai tujuanmu!',
    },
    {
      subtitle: 'Kuasai 424 Kanji N5–N4 dan 2.910 kosakata Minna no Nihongo secara terstruktur.',
    },
    {
      subtitle: 'Siapkan dirimu menghadapi JLPT & Tokutei Ginou dengan latihan konsisten setiap hari.',
    },
  ];

  const activeSlide = heroSlides[slideIdx] || heroSlides[0];
  const h = new Date().getHours();
  const greeting =
    h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 19 ? 'Selamat sore' : 'Selamat malam';

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left 8 Columns: Penguin & Mount Fuji Hero Banner */}
      <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-[var(--border)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]">
        {/* Background Hero Image (Direct Asset, No Filter Alteration) */}
        <div className="absolute inset-0">
          <img
            src="/assets/homepage/zenora-hero-penguin.jpg"
            alt="Maskot Penguin ZENORA dan Gunung Fuji"
            className="w-full h-full object-cover object-[72%_center] sm:object-right"
          />
          {darkMode ? (
            <div className="absolute inset-0 bg-gradient-to-r from-[#101418]/92 via-[#101418]/70 via-48% to-transparent" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-[#F4F6F8]/95 via-[#F4F6F8]/72 via-46% to-transparent" />
          )}
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 p-6 sm:p-8 min-h-[268px] flex items-center justify-between gap-4">
          <div className="space-y-4 text-left max-w-md">
            <div className="space-y-1.5">
              <p className="text-xl sm:text-2xl font-bold font-['Manrope'] tracking-tight text-[var(--text-primary)] leading-snug">
                {greeting},
              </p>
              <h1 className="text-2xl sm:text-4xl font-black font-['Manrope'] tracking-tight leading-[1.1] text-[var(--text-primary)] flex items-center gap-2">
                <span className="truncate">{userName}!</span>
              </h1>
              <p className="text-xs sm:text-sm leading-relaxed max-w-sm font-medium text-[var(--text-secondary)] pt-1">
                {activeSlide.subtitle}
              </p>
            </div>

            {/* Action Pill Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onStartLearning();
                }}
                className="px-5 py-2.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm active:scale-95 cursor-pointer transition-all"
              >
                <span>Lanjut Belajar</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  (onViewPlanner || onViewProgress)();
                }}
                className="px-4 sm:px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm border bg-[var(--bg-card)]/92 hover:bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border)] transition-all inline-flex items-center gap-2 active:scale-95 cursor-pointer shadow-xs"
              >
                <Calendar className="w-4 h-4 text-[var(--accent)]" />
                <span>Lihat Rencana</span>
              </button>
            </div>
          </div>
        </div>

        {/* Slide Dots Indicator */}
        <div className="absolute bottom-3.5 right-5 z-20 flex items-center gap-1.5">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                slideIdx === idx
                  ? 'w-5 bg-[var(--accent)]'
                  : 'w-1.5 bg-white/70 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Right 4 Columns: Tujuan Harian Card */}
      <div className="lg:col-span-4 rounded-3xl p-5 sm:p-6 bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="text-sm sm:text-base font-black font-['Manrope'] tracking-tight text-[var(--text-primary)] truncate">
              Tujuan Harian
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onViewProgress();
            }}
            className="text-xs font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>Lihat Detail</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="relative flex items-center justify-center my-3">
          <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 150 150">
            <circle
              cx="75"
              cy="75"
              r={radius}
              stroke="var(--border)"
              strokeWidth="11"
              fill="transparent"
            />
            <circle
              cx="75"
              cy="75"
              r={radius}
              stroke="var(--accent)"
              strokeWidth="11"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none select-none">
            <span className="text-3xl font-black font-['Manrope'] tracking-tight text-[var(--text-primary)]">
              {animatedPct}%
            </span>
            <span className="text-[11px] font-semibold text-[var(--text-secondary)] mt-0.5">
              Target Harian
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--divider)] text-center">
          <div className="flex flex-col items-center gap-0.5">
            <Flame className="w-4 h-4 text-[var(--warning)] mb-0.5" />
            <div className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
              {displayStreak}
            </div>
            <div className="text-[10px] font-semibold text-[var(--text-secondary)]">Hari Streak</div>
          </div>

          <div className="flex flex-col items-center gap-0.5">
            <Star className="w-4 h-4 text-[var(--warning)] mb-0.5" />
            <div className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
              {totalXp.toLocaleString('id-ID')}
            </div>
            <div className="text-[10px] font-semibold text-[var(--text-secondary)]">Total XP</div>
          </div>

          <div className="flex flex-col items-center gap-0.5">
            <Trophy className="w-4 h-4 text-[var(--accent)] mb-0.5" />
            <div className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
              Lv.{level}
            </div>
            <div className="text-[10px] font-semibold text-[var(--text-secondary)]">Level</div>
          </div>
        </div>
      </div>
    </section>
  );
};
