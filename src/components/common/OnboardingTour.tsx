import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  Play,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { sound, speakJapanese } from '../../utils/audio';
import {
  loadTutorialState,
  saveTutorialState,
  TutorialGoalPreference,
} from '../../utils/onboardingService';
import { ZenoraLogo } from './ZenoraLogo';

export type OnboardingPhase = 'closed' | 'welcome' | 'tour';

export interface TourStep {
  id: string;
  title: string;
  badge: string;
  description: string;
  highlights: string[];
  selector: string;
  fallbackSelector?: string;
}

export const BASE_TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome-purpose',
    badge: '1 · Tujuan Platform',
    title: 'Alur Belajar Terstruktur ZENORA',
    description:
      'ZENORA menghubungkan materi, latihan aktif, Smart Review (SRS), dan simulasi ujian agar progres belajar bahasa Jepangmu terukur setiap hari.',
    highlights: ['Pelajari Materi → Latih Pemahaman → Ulangi di Smart Review'],
    selector: '[data-tour="dashboard-hero"]',
  },
  {
    id: 'dashboard',
    badge: '2 · Dashboard Beranda',
    title: 'Pusat Kendali Harian',
    description:
      'Pantau Tujuan Harian, lanjutkan bab terakhir lewat Continue Learning, lihat antrean Smart Review, dan cek aktivitas terbarumu.',
    highlights: ['Target harian & streak', 'Continue Learning & Aktivitas Terbaru'],
    selector: '[data-tour="dashboard-hero"]',
  },
  {
    id: 'navigasi',
    badge: '3 · Navigasi & Pencarian',
    title: 'Navigasi Utama & Quick Command (Ctrl + K)',
    description:
      'Gunakan Ctrl + K untuk mencari 10.000 kosakata, 3.894 Kanji, Jukugo, atau melompat ke halaman mana pun. Atur juga Furigana ON/OFF dan kecepatan audio.',
    highlights: ['Pencarian Kanji, Kana, Romaji, ID & EN', 'Toggle Furigana & Audio'],
    selector: '[data-tour="topbar-search"]',
  },
  {
    id: 'materi',
    badge: '4 · Learning Center',
    title: 'Pusat Materi Pembelajaran',
    description:
      'Buka menu Pembelajaran untuk mengakses Hiragana & Katakana, Minna no Nihongo Bab 1–50, Bank Kosakata N5–N1, 3.894 Kanji, dan Tata Bahasa N5–N1.',
    highlights: ['Hiragana/Katakana, Minna Bab 1–50, Tata Bahasa N5–N1'],
    selector: '[data-tour="nav-pembelajaran"]',
    fallbackSelector: '[data-tour="mobile-menu-trigger"]',
  },
  {
    id: 'kosakata',
    badge: '5 · Kosakata & Kanji',
    title: '10.000 Kosakata & 3.894 Kanji N5–N1',
    description:
      'Setiap kosakata dan Kanji dilengkapi Furigana, audio, detail bacaan Onyomi/Kunyomi, urutan goresan, Jukugo, catatan pribadi, dan tombol + Smart Review.',
    highlights: ['Filter level N5–N1 & status penguasaan', 'Stroke Order & Kanji Mirip'],
    selector: '[data-tour="continue-learning"]',
  },
  {
    id: 'latihan',
    badge: '6 · Practice Center',
    title: 'Latihan Kanji 10 Mode, Kosakata & Grammar',
    description:
      'Menu Aktivitas → Latihan menyediakan Latihan Kanji (10 Mode termasuk Guided/Free Writing), Vocabulary Center, Tata Bahasa N5–N1, Dictation, dan 18 Mode Bab.',
    highlights: ['Kesulitan adaptif berbasis akurasi', 'Pembahasan 1-per-1'],
    selector: '[data-tour="nav-aktivitas"]',
    fallbackSelector: '[data-tour="recommendations"]',
  },
  {
    id: 'smart-review',
    badge: '7 · Review Terpadu (SM-2)',
    title: 'Pengulangan Terjadwal di Menu Latihan',
    description:
      'Jawaban salah atau materi yang ditandai sulit otomatis masuk antrean Review Hari Ini di menu Aktivitas → Latihan → Review dengan pintasan keyboard Space & 1–4.',
    highlights: ['Kanji, Kosakata & Tata Bahasa terpadu', 'Pintasan Space & 1–4'],
    selector: '[data-tour="continue-learning"]',
  },
  {
    id: 'jlpt-jft',
    badge: '8 · Simulasi Ujian',
    title: 'JLPT N5–N1 & JFT-Basic CBT Terpisah',
    description:
      'Uji kesiapan melalui Simulasi JLPT (N5–N1) dengan Full/Sectional Mock Exam atau JFT-Basic CBT 4 domain dengan timer konsisten & autosave.',
    highlights: ['Timer tahan refresh & autosave', 'Evaluasi per seksi & Smart Review'],
    selector: '[data-tour="nav-aktivitas"]',
    fallbackSelector: '[data-tour="recommendations"]',
  },
  {
    id: 'progress',
    badge: '9 · Learning Analytics',
    title: 'Progress Belajar & Analitik',
    description:
      'Pantau akurasi latihan (7D/30D/90D), penguasaan per kategori, area yang perlu ditingkatkan, serta Kalender Aktivitas Belajar.',
    highlights: ['Grafik tren nyata & kalender konsistensi 12 minggu'],
    selector: '[data-tour="learning-progress"]',
  },
  {
    id: 'profil',
    badge: '10 · Profil & Preferensi',
    title: 'Profil, Ukuran Teks & Pengaturan',
    description:
      'Klik avatar profil untuk mengubah target harian, ukuran teks Jepang (Normal/Besar/Ekstra Besar), tema Silver Mist / Graphite Noir, atau mengulang tur.',
    highlights: ['Sinkronisasi cloud & kontrol privasi'],
    selector: '[data-tour="topbar-profile"]',
  },
  {
    id: 'first-session',
    badge: '11 · Sesi Pertama Dipandu',
    title: 'Coba Langkah Belajar Pertamamu!',
    description:
      'Sebelum mulai menjelajah bebas, Anda bisa mencoba latihan cepat 10 detik di bawah ini atau langsung masuk ke Dashboard.',
    highlights: ['Opsional: pelajari 1 kata dasar lalu uji pemahamanmu'],
    selector: '[data-tour="dashboard-hero"]',
  },
];

const GOAL_OPTIONS: Array<{ id: TutorialGoalPreference; label: string; desc: string }> = [
  { id: 'beginner', label: 'Pemula Bahasa Jepang', desc: 'Mulai dari Kana, Minna Bab 1 & dasar' },
  { id: 'kanji', label: 'Fokus Kanji', desc: 'Prioritaskan 3.894 Kanji & 10 Mode Latihan' },
  { id: 'vocabulary', label: 'Perluas Kosakata', desc: 'Prioritaskan Bank 10.000 Kosakata N5–N1' },
  { id: 'jlpt', label: 'Persiapan JLPT', desc: 'Prioritaskan Simulasi JLPT N5–N1' },
  { id: 'jft', label: 'Persiapan JFT-Basic', desc: 'Prioritaskan CBT 4 Domain & SSW' },
];

export function getOrderedTourSteps(goal: TutorialGoalPreference): TourStep[] {
  const priorityMap: Record<TutorialGoalPreference, string[]> = {
    beginner: ['welcome-purpose', 'dashboard', 'materi', 'kosakata', 'latihan'],
    kanji: ['welcome-purpose', 'kosakata', 'latihan', 'smart-review', 'dashboard'],
    vocabulary: ['welcome-purpose', 'kosakata', 'navigasi', 'smart-review', 'latihan'],
    jlpt: ['welcome-purpose', 'jlpt-jft', 'latihan', 'progress', 'smart-review'],
    jft: ['welcome-purpose', 'jlpt-jft', 'materi', 'latihan', 'smart-review'],
  };
  const order = priorityMap[goal] || [];
  return [...BASE_TOUR_STEPS].sort((a, b) => {
    if (a.id === 'first-session') return 1;
    if (b.id === 'first-session') return -1;
    const ia = order.indexOf(a.id);
    const ib = order.indexOf(b.id);
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}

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
  const [goal, setGoal] = useState<TutorialGoalPreference>(() => loadTutorialState().goal_preference);
  const [miniAnswer, setMiniAnswer] = useState<string | null>(null);

  const orderedSteps = useMemo(() => getOrderedTourSteps(goal), [goal]);
  const currentStep = orderedSteps[stepIndex] || orderedSteps[0];

  const handleGoalChange = (nextGoal: TutorialGoalPreference) => {
    sound.playClick();
    setGoal(nextGoal);
    saveTutorialState({ goal_preference: nextGoal });
  };

  useEffect(() => {
    if (phase === 'tour' && currentStep) {
      const prev = loadTutorialState();
      const completed = Array.from(new Set([...prev.completed_tutorial_steps, currentStep.id]));
      saveTutorialState({
        tutorial_started: true,
        current_tutorial_step: stepIndex,
        completed_tutorial_steps: completed,
      });
    }
  }, [phase, stepIndex, currentStep]);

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
        if (stepIndex < orderedSteps.length - 1) onStepChange(stepIndex + 1);
        else onComplete();
      } else if (phase === 'tour' && e.key === 'ArrowLeft' && stepIndex > 0) {
        onStepChange(stepIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, stepIndex, orderedSteps.length, onStepChange, onComplete, onSkip]);

  if (phase === 'closed') return null;

  // 1. TUTORIAL HOMEPAGE / WELCOME SCREEN
  if (phase === 'welcome') {
    const savedState = loadTutorialState();
    const hasResume = savedState.tutorial_started && !savedState.tutorial_completed && savedState.current_tutorial_step > 0;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="zenora-welcome-title"
      >
        <div className="relative w-full max-w-xl rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-hover-shadow)] overflow-hidden text-left animate-modal-pop my-auto">
          {/* Japanese Illustration Header */}
          <div className="relative h-40 sm:h-44 w-full overflow-hidden">
            <img
              src="/assets/homepage/zenora-hero-penguin.jpg"
              alt="Ilustrasi Gunung Fuji, Sakura, dan Maskot Penguin ZENORA"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-card)] via-[var(--bg-card)]/35 to-black/25" />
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
            <div className="absolute bottom-3 left-5 flex items-center gap-2.5">
              <ZenoraLogo size="sm" className="shadow-md" />
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-card)]/92 border border-[var(--border)] text-[11px] font-bold text-[var(--accent)] shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Interactive Learning Guide · v2.0</span>
              </span>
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
                Ekosistem belajar bahasa Jepang terstruktur: <strong>Hiragana &amp; Katakana</strong>,{' '}
                <strong>Minna no Nihongo Bab 1–50</strong>, <strong>10.000 Kosakata</strong>,{' '}
                <strong>3.894 Kanji N5–N1</strong>, <strong>Smart Review</strong>, serta simulasi <strong>JLPT &amp; JFT-Basic</strong>.
              </p>
            </div>

            {/* Goal Personalization */}
            <div className="space-y-2">
              <p className="text-[11px] font-black uppercase tracking-wider text-[var(--accent)]">
                Sesuaikan Prioritas Tur dengan Tujuanmu:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {GOAL_OPTIONS.map((opt) => {
                  const active = goal === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleGoalChange(opt.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                          : 'bg-[var(--bg-elevated)] border-[var(--border)] hover:border-[var(--accent)]/50'
                      }`}
                    >
                      <p className="text-xs font-bold text-[var(--text-primary)]">{opt.label}</p>
                      <p className="text-[10px] text-[var(--text-secondary)]">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] pt-1">
              <span>11 Tahapan Pengenalan Interaktif + Sesi Pertama</span>
              <span>
                Selesai: {savedState.completed_tutorial_steps.length} / {orderedSteps.length}
              </span>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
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
              <div className="flex flex-wrap gap-2 justify-end">
                {hasResume && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onStartTour();
                      onStepChange(savedState.current_tutorial_step);
                    }}
                    className="px-4 py-2.5 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold cursor-pointer"
                  >
                    Lanjutkan (Langkah {savedState.current_tutorial_step + 1})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onStartTour();
                  }}
                  className="px-6 py-2.5 rounded-full bg-[var(--accent)] hover:brightness-110 text-[#10151C] text-xs font-black shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>Mulai Tur</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. SPOTLIGHT TOUR + TOOLTIP
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === orderedSteps.length - 1;
  const isMiniSession = currentStep.id === 'first-session';

  const tooltipWidth = Math.min(390, viewport.width - 24);
  let tooltipTop = Math.round(viewport.height / 2 - 140);
  let tooltipLeft = Math.round((viewport.width - tooltipWidth) / 2);

  if (rect && viewport.width >= 640 && !isMiniSession) {
    const spaceBelow = viewport.height - (rect.top + rect.height);
    const spaceAbove = rect.top;
    const spaceRight = viewport.width - (rect.left + rect.width);

    if (spaceRight >= tooltipWidth + 24 && rect.width < 340) {
      tooltipLeft = rect.left + rect.width + 16;
      tooltipTop = Math.max(16, Math.min(viewport.height - 280, rect.top));
    } else if (spaceBelow >= 240) {
      tooltipTop = rect.top + rect.height + 14;
      tooltipLeft = Math.max(12, Math.min(viewport.width - tooltipWidth - 12, rect.left));
    } else if (spaceAbove >= 240) {
      tooltipTop = Math.max(12, rect.top - 250);
      tooltipLeft = Math.max(12, Math.min(viewport.width - tooltipWidth - 12, rect.left));
    }
  } else if (rect && viewport.width < 640 && !isMiniSession) {
    tooltipLeft = Math.round((viewport.width - tooltipWidth) / 2);
    tooltipTop =
      rect.top > viewport.height * 0.45
        ? 16
        : Math.max(16, viewport.height - 280);
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={currentStep.title}>
      {rect ? (
        <div
          className="fixed rounded-2xl pointer-events-none transition-all duration-300 ease-out"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: '0 0 0 9999px rgba(10, 15, 22, 0.74), 0 0 0 2px var(--accent)',
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-black/72 pointer-events-none" />
      )}

      {/* Interactive Tooltip / Guided Card */}
      <div
        className="fixed z-10 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-hover-shadow)] p-5 space-y-3.5 text-left transition-all duration-300 ease-out"
        style={{
          top: tooltipTop,
          left: tooltipLeft,
          width: tooltipWidth,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
            {currentStep.badge} ({stepIndex + 1} / {orderedSteps.length})
          </span>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onSkip();
            }}
            className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            Lewati Tur
          </button>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-black text-[var(--text-primary)] font-['Manrope']">
            {currentStep.title}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {currentStep.description}
          </p>
          {currentStep.highlights.length > 0 && (
            <ul className="space-y-1 pt-0.5">
              {currentStep.highlights.map((h) => (
                <li key={h} className="text-[11px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Guided First Learning Session (Optional Quick Try) */}
        {isMiniSession && (
          <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[var(--text-primary)]">
                Mini Latihan: 日本語 (にほんご)
              </span>
              <button
                type="button"
                onClick={() => speakJapanese('にほんご')}
                className="p-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[var(--accent)] cursor-pointer"
                title="Dengarkan pelafalan"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">Apa arti dari kata 「日本語」?</p>
            <div className="grid grid-cols-2 gap-1.5">
              {['Bahasa Jepang', 'Sekolah Dasar'].map((opt) => {
                const picked = miniAnswer === opt;
                const right = opt === 'Bahasa Jepang';
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setMiniAnswer(opt);
                      if (right) {
                        sound.playCorrect();
                        saveTutorialState({ first_learning_session_completed: true });
                      } else {
                        sound.playIncorrect();
                      }
                    }}
                    className={`py-2 px-2.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                      picked
                        ? right
                          ? 'bg-[var(--success-bg)] border-[var(--success)] text-[var(--success)]'
                          : 'bg-[var(--destructive-bg)] border-[var(--danger)] text-[var(--danger)]'
                        : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-primary)]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {miniAnswer === 'Bahasa Jepang' && (
              <p className="text-[11px] font-bold text-[var(--success)]">
                Benar! Anda siap mulai belajar secara mandiri.
              </p>
            )}
          </div>
        )}

        {/* Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-[var(--surface-secondary)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${Math.round(((stepIndex + 1) / orderedSteps.length) * 100)}%` }}
          />
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => {
              sound.playClick();
              onStepChange(Math.max(0, stepIndex - 1));
            }}
            className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Sebelumnya</span>
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={() => {
                sound.playCorrect();
                onComplete();
              }}
              className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:brightness-110 text-[#10151C] text-xs font-black inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Selesai & Mulai Belajar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onStepChange(Math.min(orderedSteps.length - 1, stepIndex + 1));
              }}
              className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:brightness-110 text-[#10151C] text-xs font-black inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Selanjutnya</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
