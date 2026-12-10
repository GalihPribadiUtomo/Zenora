import React, { useState, useEffect } from 'react';
import { 
  Play, 
  BarChart2, 
  Sparkles, 
  ArrowRight
} from 'lucide-react';
import { sound } from '../../utils/audio';

interface HeroSectionProps {
  onStartLearning: () => void;
  onViewProgress: () => void;
  learnedKotobaCount: number;
  learnedKanjiCount: number;
  totalKotoba: number;
  totalKanji: number;
  streakDays: number;
  totalXp?: number;
  level?: number;
  darkMode?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartLearning,
  onViewProgress,
  learnedKotobaCount,
  learnedKanjiCount,
  totalKotoba,
  totalKanji,
  streakDays,
  totalXp = 0,
  level = 1,
  darkMode = true
}) => {
  // Calculate real learning progress & actual percentage
  const totalLearned = (learnedKotobaCount || 0) + (learnedKanjiCount || 0);
  const totalItems = (totalKotoba || 2910) + (totalKanji || 424);
  const calculatedPct = totalItems > 0 ? Math.round((totalLearned / totalItems) * 100) : 0;

  // Always show real calculated percentage (never fabricate progress)
  const displayPct = calculatedPct;
  const displayStreak = (streakDays && streakDays > 0) ? streakDays : 0;

  // Smooth loading animation for circular progress (respects prefers-reduced-motion)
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

  // Circular gauge math (radius = 64, circumference = 2 * PI * 64 = 402.12)
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedPct / 100) * circumference;

  // Exact SVG coordinates for the progress arc tip (in -rotate-90 coordinate space)
  const angleRad = (animatedPct / 100) * 2 * Math.PI;
  const tipX = 85 + radius * Math.cos(angleRad);
  const tipY = 85 + radius * Math.sin(angleRad);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left 8 Columns: Japanese Scenery Hero Card */}
      <div
        className={`lg:col-span-8 relative rounded-2xl overflow-hidden border transition-all duration-300 shadow-[var(--card-shadow)] ${
          darkMode
            ? 'border-[var(--border)] bg-[var(--bg-card)]'
            : 'border-[var(--border)] bg-[#E8F1FB]'
        }`}
      >
        {/* Background Hero Image with Atmospheric Overlays */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-700 hover:scale-105"
          style={{ backgroundImage: `url('/assets/homepage/zenora-hero-japan.jpg')` }}
        >
          {darkMode ? (
            <>
              <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-base)]/95 via-[var(--bg-base)]/75 via-55% to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-base)]/60 via-transparent to-transparent" />
            </>
          ) : (
            <>
              <div className="absolute inset-0 bg-gradient-to-r from-[#F3F7FF]/95 via-[#EAF0FC]/78 via-55% to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#F3F7FF]/40 via-transparent to-transparent" />
            </>
          )}
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 p-6 sm:p-8 min-h-[260px] flex flex-col justify-center">
          <div className="space-y-4 text-left max-w-xl">
            
            {/* Time-based Greeting Badge */}
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold tracking-wide transition-colors ${
                darkMode
                  ? 'bg-[var(--bg-surface)]/90 border-[var(--border)] text-[var(--text-primary)]'
                  : 'bg-white/90 border-[var(--border)] text-[var(--text-primary)] shadow-xs'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>
                {(() => {
                  const h = new Date().getHours();
                  if (h < 11) return 'Selamat pagi! Siap belajar hari ini?';
                  if (h < 15) return 'Selamat siang! Tetap semangat belajar.';
                  if (h < 19) return 'Selamat sore! Waktunya mengulas materi.';
                  return 'Selamat malam! Konsisten setiap hari.';
                })()}
              </span>
            </div>

            {/* Main Headline */}
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-black font-['Manrope'] tracking-tight leading-[1.2] text-[var(--text-primary)]">
                Kuasai Bahasa Jepang
              </h1>
              <h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-black font-['Manrope'] tracking-tight leading-[1.2] text-[var(--primary)]">
                Lebih Mudah & Terstruktur
              </h2>
            </div>

            {/* Description Paragraph */}
            <p className="text-sm sm:text-base leading-relaxed max-w-xl font-normal text-[var(--text-secondary)]">
              Terus semangat belajar bahasa Jepang dengan materi Minna no Nihongo Bab 1–50, 424 Kanji, Furigana global, dan latihan terarah.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => {
                  sound.playClick();
                  onStartLearning();
                }}
                className="px-6 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm sm:text-base flex items-center gap-2 shadow-sm active:scale-95 cursor-pointer transition-all"
              >
                <Play className="w-4 h-4 fill-white text-white" />
                <span>Lanjut Belajar</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  onViewProgress();
                }}
                className="px-5 py-3 rounded-xl font-bold text-sm sm:text-base border bg-[var(--bg-surface)]/95 hover:bg-[var(--surface-secondary)] text-[var(--text-primary)] border-[var(--border)] transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
              >
                <BarChart2 className="w-4 h-4 text-[var(--primary)]" />
                <span>Lihat Progress</span>
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Right 4 Columns: Standalone Progress & Tujuan Harian Card */}
      <div className="lg:col-span-4 rounded-2xl p-5 sm:p-6 relative overflow-hidden bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between">

              {/* CARD HEADER */}
              <div className="relative z-10 flex items-center justify-between gap-2 mb-4 sm:mb-5">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Rising Chart Icon Container */}
                  <div 
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                      darkMode
                        ? 'border-[#83B7EE]/45 shadow-sm'
                        : 'border-[#2866B5]/25 shadow-[0_4px_12px_rgba(40,102,181,0.12)]'
                    }`}
                    style={{
                      background: darkMode
                        ? 'linear-gradient(135deg, rgba(57, 120, 214, 0.38) 0%, rgba(16, 36, 71, 0.55) 100%)'
                        : 'linear-gradient(135deg, rgba(40, 102, 181, 0.14) 0%, rgba(232, 241, 251, 0.85) 100%)',
                      backdropFilter: 'blur(8px)'
                    }}
                  >
                    <svg className={`w-5 h-5 ${darkMode ? 'text-[#69C9DF]' : 'text-[#2866B5]'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 3v18h18" />
                      <path d="M18 9l-5 5-4-4-3 3" />
                      <path d="M14 9h4v4" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-black font-['Manrope'] tracking-tight text-[var(--text-primary)]">
                      Progress Belajar
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Ringkasan capaian akun
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onViewProgress();
                  }}
                  className="text-xs font-bold text-[var(--primary)] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <span>Detail</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {/* CIRCULAR PROGRESS GAUGE */}
              <div className="relative z-10 flex items-center justify-center my-2">
                <svg className="w-36 h-36 sm:w-40 sm:h-40 transform -rotate-90" viewBox="0 0 170 170">
                  {/* Track Circle */}
                  <circle
                    cx="85"
                    cy="85"
                    r={radius}
                    stroke="var(--border)"
                    strokeWidth="11"
                    fill="transparent"
                  />

                  {/* Active Progress Circle */}
                  <circle
                    cx="85"
                    cy="85"
                    r={radius}
                    stroke="var(--primary)"
                    strokeWidth="11.5"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-700 ease-out"
                  />

                  {animatedPct > 0 && animatedPct < 100 && (
                    <circle
                      cx={tipX}
                      cy={tipY}
                      r="5"
                      fill="var(--primary)"
                      className="transition-all duration-700 ease-out"
                    />
                  )}
                </svg>

                {/* Center Content: Percentage & Total Progress */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none select-none">
                  <span className="text-3xl sm:text-4xl font-black font-['Manrope'] tracking-tight text-[var(--text-primary)]">
                    {animatedPct}%
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--text-muted)] mt-0.5">
                    Total Progress
                  </span>
                </div>
              </div>

              {/* 3 Mini Metric Columns: Streak, Total XP, Level */}
              <div className="relative z-10 pt-3 border-t border-[var(--border)]">
                <div className="grid grid-cols-3 gap-2 w-full text-center">
                  <div className="px-2 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
                    <div className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
                      {displayStreak}
                    </div>
                    <div className="text-[10px] font-bold text-[var(--text-muted)]">Hari Streak</div>
                  </div>
                  <div className="px-2 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
                    <div className="text-sm sm:text-base font-black text-[var(--text-primary)] font-['Manrope']">
                      {totalXp.toLocaleString('id-ID')}
                    </div>
                    <div className="text-[10px] font-bold text-[var(--text-muted)]">Total XP</div>
                  </div>
                  <div className="px-2 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
                    <div className="text-sm sm:text-base font-black text-[var(--primary)] font-['Manrope']">
                      Lv.{level}
                    </div>
                    <div className="text-[10px] font-bold text-[var(--text-muted)]">Level</div>
                  </div>
                </div>
              </div>
      </div>
    </section>
  );
};
