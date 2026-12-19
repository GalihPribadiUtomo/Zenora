import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Sparkles,
  X,
} from 'lucide-react';
import { sound } from '../../utils/audio';

export type OnboardingPhase = 'closed' | 'welcome' | 'tour';

interface TourStep {
  id: string;
  title: string;
  description: string;
  selector: string;
  fallbackSelector?: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'dashboard',
    title: 'Dashboard Beranda',
    description:
      'Halaman utama ZENORA menampilkan sapaan personal, ringkasan aktivitas belajar, serta kartu Tujuan Harian untuk memantau target XP dan streak.',
    selector: '[data-tour="dashboard-hero"]',
  },
  {
    id: 'progress',
    title: 'Progress Belajar',
    description:
      'Pantau perkembangan akurasi kuis dengan filter 7D, 30D, dan 90D, serta lihat persentase penguasaan Kosakata, Kanji, dan Tata Bahasa.',
    selector: '[data-tour="learning-progress"]',
  },
  {
    id: 'materi',
    title: 'Materi Pembelajaran',
    description:
      'Buka menu Pembelajaran untuk mengakses Minna no Nihongo Bab 1–50, Hiragana & Katakana, 424 Kanji N5–N4, Kosakata, dan Tata Bahasa N5–N1.',
    selector: '[data-tour="nav-pembelajaran"]',
    fallbackSelector: '[data-tour="mobile-menu-trigger"]',
  },
  {
    id: 'latihan',
    title: 'Latihan dan Kuis',
    description:
      'Uji pemahamanmu melalui 18 Mode Latihan Bab, simulasi resmi JLPT & JFT-Basic, serta Tutor & Rencana Belajar di menu Aktivitas.',
    selector: '[data-tour="nav-aktivitas"]',
    fallbackSelector: '[data-tour="recommendations"]',
  },
  {
    id: 'kosakata',
    title: 'Kosakata & Review SRS',
    description:
      'Lanjutkan bab terakhir yang sedang dipelajari dan ulangi kosakata Jepang secara terjadwal menggunakan tombol Review SRS.',
    selector: '[data-tour="continue-learning"]',
  },
  {
    id: 'profil',
    title: 'Profil Pengguna',
    description:
      'Klik avatar profil untuk memperbarui nama, mengatur target harian, mengganti tema Silver Mist / Graphite Noir, atau mengulang tur panduan ini.',
    selector: '[data-tour="topbar-profile"]',
  },
  {
    id: 'navigasi',
    title: 'Navigasi Utama & Pencarian',
    description:
      'Gunakan pencarian cepat (Ctrl + K) untuk mencari materi, aktifkan Furigana ON/OFF, atur kecepatan audio 0.75x/1.0x, dan cek notifikasi.',
    selector: '[data-tour="topbar-search"]',
  },
];

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface OnboardingTourProps {
  phase: OnboardingPhase;
  stepIndex: number;
  onStartTour: () => void;
  onStepChange: (nextIndex: number) => void;
  onComplete: () => void;
  onSkip: () => void;
}

function findVisibleElement(selector: string, fallbackSelector?: string): HTMLElement | null {
  const check = (sel?: string): HTMLElement | null => {
    if (!sel) return null;
    const nodes = document.querySelectorAll<HTMLElement>(sel);
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) return el;
    }
    return null;
  };
  return check(selector) || check(fallbackSelector);
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  phase,
  stepIndex,
  onStartTour,
  onStepChange,
  onComplete,
  onSkip,
}) => {
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });

  const currentStep = TOUR_STEPS[stepIndex] || TOUR_STEPS[0];

  const updatePosition = useCallback(() => {
    if (typeof window === 'undefined' || phase !== 'tour') return;
    setViewport({ width: window.innerWidth, height: window.innerHeight });

    const target = findVisibleElement(currentStep.selector, currentStep.fallbackSelector);
    if (!target) {
      setRect(null);
      return;
    }

    const r = target.getBoundingClientRect();
    const pad = 6;
    setRect({
      top: Math.max(4, r.top - pad),
      left: Math.max(4, r.left - pad),
      width: Math.min(window.innerWidth - 8, r.width + pad * 2),
      height: r.height + pad * 2,
    });
  }, [phase, currentStep]);

  useEffect(() => {
    if (phase !== 'tour') return;
    const target = findVisibleElement(currentStep.selector, currentStep.fallbackSelector);
    if (target) {
      const r = target.getBoundingClientRect();
      if (currentStep.id === 'dashboard' && window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (r.top < 76 || r.bottom > window.innerHeight - 20) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
    }
    const raf = window.requestAnimationFrame(updatePosition);
    const t1 = window.setTimeout(updatePosition, 120);
    const t2 = window.setTimeout(updatePosition, 380);

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [phase, stepIndex, currentStep, updatePosition]);

  useEffect(() => {
    if (phase === 'closed') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSkip();
      } else if (phase === 'tour' && e.key === 'ArrowRight') {
        if (stepIndex < TOUR_STEPS.length - 1) onStepChange(stepIndex + 1);
        else onComplete();
      } else if (phase === 'tour' && e.key === 'ArrowLeft' && stepIndex > 0) {
        onStepChange(stepIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, stepIndex, onStepChange, onComplete, onSkip]);

  if (phase === 'closed') return null;

  // 1. WELCOME OVERLAY
  if (phase === 'welcome') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="zenora-welcome-title"
      >
        <div className="relative w-full max-w-lg rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-hover-shadow)] overflow-hidden text-left animate-modal-pop">
          {/* Japanese Illustration Header */}
          <div className="relative h-44 sm:h-48 w-full overflow-hidden">
            <img
              src="/assets/homepage/zenora-hero-penguin.jpg"
              alt="Ilustrasi Gunung Fuji, Sakura, dan Maskot Penguin ZENORA"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-card)] via-transparent to-black/20" />
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onSkip();
              }}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/45 hover:bg-black/65 text-white transition-colors cursor-pointer"
              aria-label="Lewati panduan"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-card)]/92 border border-[var(--border)] text-[11px] font-bold text-[var(--accent)] shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Panduan Pengguna Baru</span>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 sm:p-7 space-y-4 bg-[var(--bg-card)]">
            <div className="space-y-1.5">
              <h2
                id="zenora-welcome-title"
                className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-['Manrope'] tracking-tight"
              >
                Selamat Datang di ZENORA!
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                Platform pembelajaran bahasa Jepang terstruktur dari <strong>Hiragana &amp; Katakana</strong>,{' '}
                <strong>Minna no Nihongo Bab 1–50</strong>, hingga <strong>424 Kanji N5–N4</strong> dan persiapan <strong>JLPT / SSW</strong>.
              </p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Ikuti tur singkat 7 langkah untuk mengenal navigasi utama, cara memulai materi, dan memantau progres belajarmu.
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSkip();
                }}
                className="px-4 py-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] hover:bg-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Lewati
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onStartTour();
                }}
                className="px-5 py-2.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Mulai Tur</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. SPOTLIGHT GUIDED TOUR
  const isMobile = viewport.width < 640;
  const tooltipWidth = isMobile ? Math.max(260, viewport.width - 24) : 360;
  const estimatedTooltipHeight = 225;

  let tooltipStyle: React.CSSProperties;
  if (!rect || isMobile) {
    tooltipStyle = {
      left: '12px',
      right: '12px',
      bottom: '16px',
      maxWidth: '400px',
      marginInline: 'auto',
    };
  } else if (rect.left < 280 && rect.width < 280) {
    // Sidebar item: place tooltip cleanly to the right of the sidebar
    const top = Math.min(viewport.height - estimatedTooltipHeight - 16, Math.max(16, rect.top - 8));
    const left = Math.min(viewport.width - tooltipWidth - 16, rect.left + rect.width + 16);
    tooltipStyle = {
      top: `${top}px`,
      left: `${left}px`,
      width: `${tooltipWidth}px`,
    };
  } else {
    const spaceBelow = viewport.height - (rect.top + rect.height);
    const placeBelow = spaceBelow >= estimatedTooltipHeight + 16 || rect.top < estimatedTooltipHeight + 16;
    const top = placeBelow
      ? Math.min(viewport.height - estimatedTooltipHeight - 12, rect.top + rect.height + 12)
      : Math.max(12, rect.top - estimatedTooltipHeight - 12);
    const left = Math.min(
      viewport.width - tooltipWidth - 16,
      Math.max(16, rect.left)
    );
    tooltipStyle = {
      top: `${top}px`,
      left: `${left}px`,
      width: `${tooltipWidth}px`,
    };
  }

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-50 pointer-events-auto" role="dialog" aria-modal="true" aria-label={currentStep.title}>
      {/* Backdrop click skips/dismisses or keeps spotlight */}
      {!rect && (
        <div
          className="fixed inset-0 bg-[#101418]/70 transition-opacity duration-200"
          onClick={onSkip}
        />
      )}

      {/* Spotlight Cutout Frame */}
      {rect && (
        <div
          className="fixed rounded-2xl border-2 border-[var(--accent)] pointer-events-none transition-all duration-300 ease-out"
          style={{
            top: `${rect.top}px`,
            left: `${rect.left}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            boxShadow: '0 0 0 9999px rgba(16, 20, 24, 0.68)',
          }}
        />
      )}

      {/* Tooltip Popover Card */}
      <div
        className="fixed z-10 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-hover-shadow)] p-5 space-y-3.5 text-left transition-all duration-200"
        style={tooltipStyle}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
              Langkah {stepIndex + 1} dari {TOUR_STEPS.length}
            </span>
            <h3 className="text-base font-black text-[var(--text-primary)] font-['Manrope']">
              {currentStep.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onSkip();
            }}
            className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
            aria-label="Tutup Tur"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-relaxed">
          {currentStep.description}
        </p>

        {/* Progress Dots */}
        <div className="flex items-center gap-1.5">
          {TOUR_STEPS.map((s, idx) => (
            <span
              key={s.id}
              className={`h-1.5 rounded-full transition-all ${
                idx === stepIndex
                  ? 'w-5 bg-[var(--accent)]'
                  : idx < stepIndex
                  ? 'w-2 bg-[var(--primary)]'
                  : 'w-1.5 bg-[var(--border)]'
              }`}
            />
          ))}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--divider)]">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onSkip();
            }}
            className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Lewati Tur
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onStepChange(stepIndex - 1);
                }}
                className="px-3 py-1.5 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Sebelumnya</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                if (isLast) onComplete();
                else onStepChange(stepIndex + 1);
              }}
              className="px-4 py-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{isLast ? 'Selesai' : 'Selanjutnya'}</span>
              {isLast ? <Check className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
