import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, Flame, Star, Trophy, TrendingUp } from 'lucide-react';
import { sound } from '../../utils/audio';
import { ZenoraMascot } from '../common/ZenoraMascot';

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

const LightJapaneseHeroScene: React.FC = () => (
  <svg
    viewBox="0 0 900 320"
    preserveAspectRatio="xMidYMid slice"
    className="w-full h-full object-cover"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="zenoraSkyGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#E6F0FF" />
        <stop offset="55%" stopColor="#CFE3FF" />
        <stop offset="100%" stopColor="#B8D5FF" />
      </linearGradient>
      <linearGradient id="zenoraFujiGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="38%" stopColor="#9ABCF0" />
        <stop offset="100%" stopColor="#4F82CF" />
      </linearGradient>
      <linearGradient id="zenoraLakeGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#86B7FA" />
        <stop offset="100%" stopColor="#4E8AE6" />
      </linearGradient>
    </defs>

    {/* Sky */}
    <rect width="900" height="320" fill="url(#zenoraSkyGrad)" />

    {/* Soft Clouds */}
    <g fill="#FFFFFF" opacity="0.82">
      <ellipse cx="420" cy="68" rx="68" ry="18" />
      <ellipse cx="458" cy="60" rx="42" ry="16" />
      <ellipse cx="670" cy="54" rx="76" ry="20" />
      <ellipse cx="715" cy="48" rx="48" ry="16" />
      <ellipse cx="260" cy="86" rx="52" ry="14" opacity="0.55" />
    </g>

    {/* Distant Hills */}
    <path d="M0 218 Q180 186 380 212 T760 202 L900 210 L900 245 L0 245 Z" fill="#9EC1F5" opacity="0.6" />

    {/* Mount Fuji */}
    <path d="M350 226 L515 74 Q535 60 555 74 L725 226 Z" fill="url(#zenoraFujiGrad)" />
    {/* Fuji Snow Cap */}
    <path d="M482 105 L515 74 Q535 60 555 74 L590 106 L568 118 L548 104 L532 120 L512 104 L495 117 Z" fill="#FFFFFF" />

    {/* Lake */}
    <rect x="0" y="224" width="900" height="96" fill="url(#zenoraLakeGrad)" />
    <ellipse cx="535" cy="248" rx="140" ry="8" fill="#FFFFFF" opacity="0.22" />
    <ellipse cx="640" cy="272" rx="90" ry="6" fill="#FFFFFF" opacity="0.18" />

    {/* Green Lakeshore */}
    <path d="M310 226 Q420 206 530 226 L310 226 Z" fill="#469A8A" />
    <path d="M620 226 Q760 198 900 220 L900 232 L620 232 Z" fill="#3B8778" />

    {/* Red Torii Gate */}
    <g transform="translate(615, 168)">
      <rect x="10" y="14" width="6" height="54" fill="#D94E4E" rx="2" />
      <rect x="44" y="14" width="6" height="54" fill="#D94E4E" rx="2" />
      <path d="M0 12 Q30 4 60 12 L58 18 Q30 12 2 18 Z" fill="#C43B3B" />
      <rect x="6" y="24" width="48" height="5" fill="#D94E4E" rx="1.5" />
    </g>

    {/* Subtle Sakura Branch Top-Right */}
    <g opacity="0.92">
      <path d="M900 18 Q825 46 745 58" stroke="#6B4F4B" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="765" cy="52" r="11" fill="#F9C5D5" />
      <circle cx="792" cy="40" r="14" fill="#F7B3C8" />
      <circle cx="826" cy="34" r="12" fill="#FAD2DF" />
      <circle cx="858" cy="24" r="15" fill="#F7B3C8" />
      <circle cx="884" cy="46" r="11" fill="#F9C5D5" />
      <circle cx="838" cy="56" r="9" fill="#FAD2DF" />
    </g>

    {/* Left Text Readability Fade */}
    <linearGradient id="zenoraLeftFade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#F2F7FF" stopOpacity="0.95" />
      <stop offset="46%" stopColor="#EEF5FF" stopOpacity="0.72" />
      <stop offset="72%" stopColor="#EEF5FF" stopOpacity="0.08" />
      <stop offset="100%" stopColor="#EEF5FF" stopOpacity="0" />
    </linearGradient>
    <rect width="900" height="320" fill="url(#zenoraLeftFade)" />
  </svg>
);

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
      {/* Left 8 Columns: Japanese Scenery Hero Card */}
      <div
        className={`lg:col-span-8 relative rounded-3xl overflow-hidden border transition-all duration-300 shadow-[var(--card-shadow)] ${
          darkMode
            ? 'border-[var(--border)] bg-[var(--bg-card)]'
            : 'border-[var(--border)] bg-[#EAF2FF]'
        }`}
      >
        {/* Background Hero Illustration */}
        {darkMode ? (
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-700"
            style={{ backgroundImage: `url('/assets/homepage/zenora-hero-japan.jpg')` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#0C1220]/95 via-[#0C1220]/75 via-55% to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0C1220]/50 via-transparent to-transparent" />
          </div>
        ) : (
          <div className="absolute inset-0">
            <LightJapaneseHeroScene />
          </div>
        )}

        {/* Hero Foreground Content */}
        <div className="relative z-10 p-6 sm:p-8 min-h-[268px] flex items-center justify-between gap-4">
          <div className="space-y-4 text-left max-w-md">
            {/* Time-based Personal Greeting */}
            <div className="space-y-1.5">
              <p className="text-xl sm:text-2xl font-bold font-['Manrope'] tracking-tight text-[var(--text-primary)] leading-snug">
                {greeting},
              </p>
              <h1 className="text-2xl sm:text-4xl font-black font-['Manrope'] tracking-tight leading-[1.1] text-[var(--text-primary)] flex items-center gap-2">
                <span className="truncate">{userName}!</span>
                <span aria-hidden="true" className="text-2xl sm:text-3xl">👋</span>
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
                className="px-5 py-2.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm active:scale-95 cursor-pointer transition-all"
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
                className="px-4 sm:px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm border bg-[var(--bg-card)]/90 hover:bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border)] transition-all inline-flex items-center gap-2 active:scale-95 cursor-pointer shadow-xs"
              >
                <Calendar className="w-4 h-4 text-[var(--primary)]" />
                <span>Lihat Rencana</span>
              </button>
            </div>
          </div>

          {/* Right Mascot */}
          <div className="hidden sm:flex items-end justify-end shrink-0 pr-1">
            <ZenoraMascot className="w-32 h-32 md:w-36 md:h-36 drop-shadow-lg" />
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
                  ? 'w-5 bg-[var(--primary)]'
                  : 'w-1.5 bg-[var(--text-muted)]/45 hover:bg-[var(--primary)]/60'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Right 4 Columns: Tujuan Harian Card */}
      <div className="lg:col-span-4 rounded-3xl p-5 sm:p-6 bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between">
        {/* Card Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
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
            className="text-xs font-bold text-[var(--primary)] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>Lihat Detail</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Circular Progress Gauge */}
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
              stroke="var(--primary)"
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
            <span className="text-[11px] font-semibold text-[var(--text-muted)] mt-0.5">
              Target Harian
            </span>
          </div>
        </div>

        {/* Bottom 3 Metrics: Hari Streak, Total XP, Level */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--divider)] text-center">
          <div className="flex flex-col items-center gap-0.5">
            <Flame className="w-4 h-4 text-[var(--warning)] mb-0.5" />
            <div className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
              {displayStreak}
            </div>
            <div className="text-[10px] font-semibold text-[var(--text-muted)]">Hari Streak</div>
          </div>

          <div className="flex flex-col items-center gap-0.5">
            <Star className="w-4 h-4 text-[var(--achievement)] mb-0.5" />
            <div className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
              {totalXp.toLocaleString('id-ID')}
            </div>
            <div className="text-[10px] font-semibold text-[var(--text-muted)]">Total XP</div>
          </div>

          <div className="flex flex-col items-center gap-0.5">
            <Trophy className="w-4 h-4 text-[var(--achievement)] mb-0.5" />
            <div className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
              Lv.{level}
            </div>
            <div className="text-[10px] font-semibold text-[var(--text-muted)]">Level</div>
          </div>
        </div>
      </div>
    </section>
  );
};
