import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, Flame, Star, Trophy, Target } from 'lucide-react';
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
  const [heroPaused, setHeroPaused] = useState(false);

  const totalLearned = (learnedKotobaCount || 0) + (learnedKanjiCount || 0);
  const totalItems = (totalKotoba || 10000) + (totalKanji || 3894);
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

  useEffect(() => {
    if (heroPaused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % 3);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [heroPaused]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedPct / 100) * circumference;

  const heroSlides = [
    {
      subtitle: 'Terus semangat belajar bahasa Jepang untuk mencapai tujuanmu!',
    },
    {
      subtitle: 'Kuasai 3.894 Kanji N5–N1 dan 10.000 kosakata terstruktur beserta Minna no Nihongo.',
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
      <div
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]"
      >
        {/* Background Hero Image */}
        <div className="absolute inset-0">
          <img
            src="/assets/homepage/zenora-hero-penguin.jpg"
            alt="Maskot Penguin ZENORA dan Gunung Fuji"
            className="w-full h-full object-cover object-[75%_center] sm:object-right"
          />
          {darkMode ? (
            <div className="absolute inset-0 bg-gradient-to-r from-[#101418]/92 via-[#101418]/78 via-55% to-[#101418]/35 sm:via-[#101418]/48 sm:via-38% sm:to-transparent" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-[#EBF2FA]/96 via-[#EBF2FA]/84 via-55% to-[#EBF2FA]/40 sm:via-[#EBF2FA]/56 sm:via-36% sm:to-transparent" />
          )}
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 p-6 sm:p-8 min-h-[248px] flex items-center">
          <div className="space-y-4 text-left max-w-md">
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-[28px] font-black font-['Manrope'] tracking-tight leading-tight text-[var(--text-primary)]">
                {greeting}, {userName}!
              </h1>
              <p
                key={slideIdx}
                className="text-xs sm:text-sm leading-relaxed max-w-sm font-medium text-[var(--text-secondary)] animate-fade-in"
              >
                {activeSlide.subtitle}
              </p>
            </div>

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
                <Calendar className="w-4 h-4 text-[var(--text-secondary)]" />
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
              className={`h-2 rounded-full transition-all cursor-pointer ${
                slideIdx === idx
                  ? 'w-2.5 bg-white shadow-xs'
                  : 'w-2 bg-white/55 hover:bg-white/85'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Right 4 Columns: Tujuan Harian Card */}
      <div className="lg:col-span-4 rounded-2xl p-5 bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Target className="w-4 h-4 text-[var(--text-primary)] shrink-0" />
            <h3 className="text-sm font-bold font-['Manrope'] text-[var(--text-primary)] truncate">
              Tujuan Harian
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onViewProgress();
            }}
            className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>Lihat Detail</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="relative flex items-center justify-center my-2">
          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r={radius}
              stroke="var(--border)"
              strokeWidth="10"
              fill="transparent"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              stroke="var(--accent)"
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none select-none">
            <span className="text-2xl font-black font-['Manrope'] tracking-tight text-[var(--text-primary)]">
              {animatedPct}%
            </span>
            <span className="text-[10px] font-medium text-[var(--text-secondary)]">
              Target Harian
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[var(--divider)] pt-2 border-t border-[var(--divider)] text-center">
          <div className="flex flex-col items-center gap-0.5 px-1">
            <Flame className="w-3.5 h-3.5 text-[var(--warning)] mb-0.5" />
            <div className="text-sm font-black text-[var(--text-primary)] font-['Manrope']">
              {displayStreak}
            </div>
            <div className="text-[10px] text-[var(--text-secondary)]">Hari Streak</div>
          </div>

          <div className="flex flex-col items-center gap-0.5 px-1">
            <Star className="w-3.5 h-3.5 text-[var(--warning)] mb-0.5" />
            <div className="text-sm font-black text-[var(--text-primary)] font-['Manrope']">
              {totalXp.toLocaleString('id-ID')}
            </div>
            <div className="text-[10px] text-[var(--text-secondary)]">Total XP</div>
          </div>

          <div className="flex flex-col items-center gap-0.5 px-1">
            <Trophy className="w-3.5 h-3.5 text-[var(--warning)] mb-0.5" />
            <div className="text-sm font-black text-[var(--text-primary)] font-['Manrope']">
              Lv.{level}
            </div>
            <div className="text-[10px] text-[var(--text-secondary)]">Level</div>
          </div>
        </div>
      </div>
    </section>
  );
};
