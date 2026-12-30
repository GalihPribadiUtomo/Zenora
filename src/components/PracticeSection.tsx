import React, { useState, useEffect, useRef, lazy, Suspense, useMemo } from 'react';
import {
  Award,
  Layers,
  BookOpen,
  Zap,
  Home,
  ChevronRight,
  ChevronLeft,
  PenTool,
  RotateCcw,
  Compass,
  Sparkles,
  CheckCircle2,
  Play,
  History,
  Headphones,
  MessageSquare,
  FileText,
  ArrowLeft,
  Map,
  Sliders,
  CalendarCheck,
  Lock,
  Check,
} from 'lucide-react';
import { QuizMode, QuizSubject } from '../types';
import { KOTOBA_DATA } from '../data/kotobaData';
import { KANJI_DATA } from '../data/kanjiData';
import { sound } from '../utils/audio';
import { ChapterExerciseSection } from './ChapterExerciseSection';
import { JlptExamSection } from './JlptExamSection';
import { ParticleConjugationDrill } from './ParticleConjugationDrill';
import { DictationAndSentenceDrill } from './DictationAndSentenceDrill';
import { SmartReviewSection } from './SmartReviewSection';
import { InitialAssessmentPanel } from './InitialAssessmentPanel';
import { loadChapterLesson, ChapterLesson } from '../data/materi';
import {
  computeLearningUnitStates,
  computePracticeRecommendations,
  LEARNING_STAGES,
  LEARNING_UNITS,
  loadLastPracticeTab,
  PracticeCategoryId,
  saveLastPracticeTab,
  UnitProgressState,
} from '../utils/practicePathEngine';
import { loadPracticeSessionHistory } from '../utils/kanjiPracticeEngine';
import { getSmartReviewStats, loadSmartReviewStore } from '../utils/smartReviewService';
import { getSavedMistakes } from '../utils/exerciseGenerator';
import {
  DailyPlannerTask,
  generateDailyPlannerTasks,
  updateDailyTaskStatus,
} from '../utils/dailyPlannerService';
import { loadLearningProfile, saveLearningProfile } from '../utils/learningProfileService';

const KanjiPracticeCenter = lazy(() =>
  import('./KanjiPracticeCenter').then((m) => ({ default: m.KanjiPracticeCenter }))
);
const VocabularyPracticeCenter = lazy(() =>
  import('./VocabularyPracticeCenter').then((m) => ({ default: m.VocabularyPracticeCenter }))
);
const GrammarPracticeCenter = lazy(() =>
  import('./GrammarPracticeCenter').then((m) => ({ default: m.GrammarPracticeCenter }))
);
const KanaComparisonDrill = lazy(() =>
  import('./KanaComparisonDrill').then((m) => ({ default: m.KanaComparisonDrill }))
);

interface PracticeSectionProps {
  initialBab?: number | null;
  onRecordResult?: (score: number, total: number, mode: QuizMode, subject: QuizSubject) => void;
  initialPracticeType?:
    | 'home'
    | 'foundation'
    | 'kanji-practice'
    | 'grammar-practice'
    | '18-modes'
    | 'jlpt-jft'
    | 'classic'
    | 'particle-conj'
    | 'dictation-builder'
    | 'smart-review';
  initialExamPackageId?: string;
  onNavigateHome?: () => void;
  onNavigateToTutor?: () => void;
  learnedKanjiIds?: number[];
  userId?: string;
}

type PrimaryNavId = 'overview' | 'materials' | 'review' | 'history' | 'exams' | 'learning-path';
type MaterialCategoryId =
  | 'foundation'
  | 'kanji-practice'
  | 'classic'
  | 'grammar-practice'
  | 'reading'
  | 'listening'
  | 'conversation';
type GrammarSubTab = 'patterns' | 'particles' | 'dictation';
type FoundationSubTab = 'kana-drill' | 'bab1-exercise';

function mapLegacyToPrimary(raw?: PracticeSectionProps['initialPracticeType']): PrimaryNavId {
  if (!raw || raw === 'home') return 'overview';
  if (raw === 'smart-review') return 'review';
  if (raw === 'jlpt-jft') return 'exams';
  return 'materials';
}

function mapLegacyToMaterial(raw?: PracticeSectionProps['initialPracticeType']): MaterialCategoryId | null {
  if (!raw || raw === 'home' || raw === 'smart-review' || raw === 'jlpt-jft') return null;
  if (raw === 'foundation') return 'foundation';
  if (raw === 'kanji-practice') return 'kanji-practice';
  if (raw === 'classic') return 'classic';
  if (raw === 'grammar-practice' || raw === 'particle-conj' || raw === 'dictation-builder') return 'grammar-practice';
  if (raw === '18-modes') return 'conversation';
  return null;
}

export const PracticeSection: React.FC<PracticeSectionProps> = ({
  initialBab,
  onRecordResult,
  initialPracticeType = 'home',
  initialExamPackageId,
  onNavigateHome,
  onNavigateToTutor,
  learnedKanjiIds = [],
  userId = 'guest',
}) => {
  const [primaryNav, setPrimaryNav] = useState<PrimaryNavId>(() =>
    initialBab ? 'materials' : mapLegacyToPrimary(initialPracticeType)
  );
  const [activeMaterial, setActiveMaterial] = useState<MaterialCategoryId | null>(() =>
    initialBab ? 'conversation' : mapLegacyToMaterial(initialPracticeType)
  );
  const [grammarSubTab, setGrammarSubTab] = useState<GrammarSubTab>(() => {
    if (initialPracticeType === 'particle-conj') return 'particles';
    if (initialPracticeType === 'dictation-builder') return 'dictation';
    return 'patterns';
  });
  const [foundationSubTab, setFoundationSubTab] = useState<FoundationSubTab>('kana-drill');

  const [activeExerciseBab, setActiveExerciseBab] = useState<number>(initialBab || 1);
  const [sessionLevel, setSessionLevel] = useState<'ALL' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1'>('ALL');
  const [sessionCount, setSessionCount] = useState<5 | 10 | 20>(10);
  const [exerciseLesson, setExerciseLesson] = useState<ChapterLesson | null>(null);
  const [examPackageId, setExamPackageId] = useState<string | undefined>(initialExamPackageId);
  const [showAssessment, setShowAssessment] = useState(false);
  const [plannerTasks, setPlannerTasks] = useState<DailyPlannerTask[]>(() =>
    generateDailyPlannerTasks(userId)
  );
  const babScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialPracticeType) {
      setPrimaryNav(mapLegacyToPrimary(initialPracticeType));
      setActiveMaterial(mapLegacyToMaterial(initialPracticeType));
      if (initialPracticeType === 'particle-conj') setGrammarSubTab('particles');
      if (initialPracticeType === 'dictation-builder') setGrammarSubTab('dictation');
    }
  }, [initialPracticeType]);

  useEffect(() => {
    if (initialExamPackageId) {
      setExamPackageId(initialExamPackageId);
    }
  }, [initialExamPackageId]);

  const isBabMaterial =
    activeMaterial === 'reading' || activeMaterial === 'listening' || activeMaterial === 'conversation';

  useEffect(() => {
    if (primaryNav === 'materials' && (isBabMaterial || activeMaterial === 'foundation')) {
      loadChapterLesson(activeMaterial === 'foundation' ? 1 : activeExerciseBab).then((data) => {
        setExerciseLesson(data);
      });
    }
  }, [primaryNav, activeMaterial, isBabMaterial, activeExerciseBab]);

  const navigateToLegacyTarget = (target: PracticeCategoryId) => {
    sound.playClick();
    if (target !== 'home') saveLastPracticeTab(target);
    if (target === 'home') {
      setPrimaryNav('overview');
      setActiveMaterial(null);
      return;
    }
    if (target === 'smart-review') {
      setPrimaryNav('review');
      return;
    }
    if (target === 'jlpt-jft') {
      setPrimaryNav('exams');
      return;
    }
    setPrimaryNav('materials');
    setActiveMaterial(mapLegacyToMaterial(target));
  };

  const selectPrimaryNav = (nav: PrimaryNavId) => {
    sound.playClick();
    setPrimaryNav(nav);
    if (nav === 'materials' && activeMaterial === null) {
      // Keep category selection screen visible when user opens Latihan Materi directly
    }
  };

  const selectMaterialCategory = (cat: MaterialCategoryId) => {
    sound.playClick();
    setActiveMaterial(cat);
    const legacyMap: Record<MaterialCategoryId, PracticeCategoryId> = {
      foundation: 'foundation',
      'kanji-practice': 'kanji-practice',
      classic: 'classic',
      'grammar-practice': 'grammar-practice',
      reading: '18-modes',
      listening: '18-modes',
      conversation: '18-modes',
    };
    saveLastPracticeTab(legacyMap[cat]);
  };

  const scrollBabList = (dir: 'left' | 'right') => {
    if (!babScrollRef.current) return;
    babScrollRef.current.scrollBy({
      left: dir === 'left' ? -300 : 300,
      behavior: 'smooth',
    });
  };

  const lastTab = useMemo(() => loadLastPracticeTab(), [primaryNav, activeMaterial]);
  const recommendations = useMemo(
    () => computePracticeRecommendations(learnedKanjiIds.length),
    [learnedKanjiIds.length, primaryNav, activeMaterial]
  );
  const recentKanjiSessions = useMemo(() => loadPracticeSessionHistory().slice(0, 8), [primaryNav]);
  const srStore = useMemo(() => loadSmartReviewStore(userId), [primaryNav, userId]);
  const srsStats = useMemo(() => getSmartReviewStats(srStore), [srStore]);
  const mistakeCount = useMemo(() => getSavedMistakes().length, [primaryNav]);
  const learningProfile = useMemo(() => loadLearningProfile(userId), [primaryNav, showAssessment, userId]);
  const unitStates = useMemo(
    () => computeLearningUnitStates(userId, learnedKanjiIds.length),
    [learnedKanjiIds.length, primaryNav, userId]
  );

  const UNIT_STATE_BADGE: Record<UnitProgressState, { label: string; cls: string }> = {
    locked: { label: 'Terkunci', cls: 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border-[var(--border)]' },
    available: { label: 'Tersedia', cls: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/30' },
    in_progress: { label: 'Diproses', cls: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40' },
    completed: { label: 'Selesai', cls: 'bg-[var(--success)]/15 text-[var(--success)] border-[var(--success)]/30' },
    mastered: { label: 'Dikuasai', cls: 'bg-[var(--success)]/20 text-[var(--success)] border-[var(--success)]/40' },
    needs_review: { label: 'Perlu Review', cls: 'bg-[var(--warning)]/15 text-[var(--warning)] border-[var(--warning)]/30' },
  };

  const MATERIAL_CATEGORIES: Array<{
    id: MaterialCategoryId;
    title: string;
    desc: string;
    badge: string;
    goal: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'foundation',
      title: 'Dasar Bahasa Jepang',
      desc: 'Pengenalan Kana mirip (あ/お, シ/ツ) & latihan dasar Bab 1 untuk membangun fondasi.',
      badge: 'Pemula · N5 Awal',
      goal: 'Membedakan huruf Kana mirip & memahami dasar kalimat Bab 1.',
      icon: Sparkles,
    },
    {
      id: 'kanji-practice',
      title: 'Kanji',
      desc: 'Latihan Kanji N5–N1: Recognition, Reading, Meaning, Writing, Radical, Jukugo & Similar Kanji.',
      badge: '10 Mode · N5–N1',
      goal: 'Menguasai bacaan, arti, urutan goresan, dan gabungan kata Kanji.',
      icon: PenTool,
    },
    {
      id: 'classic',
      title: 'Kosakata',
      desc: 'Latihan kosakata N5–N1, listening vocab, konteks kalimat, dan flashcard cepat.',
      badge: 'N5–N1 · 10.000 Kata',
      goal: 'Mengingat kosakata aktif beserta bacaan hiragana dan konteksnya.',
      icon: Layers,
    },
    {
      id: 'grammar-practice',
      title: 'Tata Bahasa',
      desc: 'Pola tata bahasa N5–N1, latihan partikel & konjugasi, serta dictation & susun kalimat.',
      badge: '3 Metode · N5–N1',
      goal: 'Menyusun kalimat yang tepat secara gramatikal dan konteks.',
      icon: BookOpen,
    },
    {
      id: 'reading',
      title: 'Reading',
      desc: 'Pemahaman teks, bacaan pendek, dan latihan membaca terstruktur per Bab 1–50.',
      badge: 'Bab 1–50',
      goal: 'Memahami isi bacaan dan kosakata dalam konteks wacana.',
      icon: FileText,
    },
    {
      id: 'listening',
      title: 'Listening',
      desc: 'Latihan mendengarkan pelafalan, audio kalimat, dan pemahaman lisan per Bab 1–50.',
      badge: 'Bab 1–50 · Audio',
      goal: 'Melatih ketajaman pendengaran (Choukai) terhadap kosakata & dialog.',
      icon: Headphones,
    },
    {
      id: 'conversation',
      title: 'Conversation',
      desc: 'Latihan percakapan, speaking & 18 Mode kuis komprehensif per Bab 1–50.',
      badge: 'Bab 1–50 · 18 Mode',
      goal: 'Merespons percakapan sehari-hari dan menguji seluruh aspek bab.',
      icon: MessageSquare,
    },
  ];

  const PRIMARY_NAV: Array<{
    id: PrimaryNavId;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Ringkasan', sub: 'Status & Rekomendasi', icon: Compass },
    { id: 'materials', label: 'Pusat Latihan', sub: '7 Kategori Materi', icon: Layers },
    { id: 'review', label: 'Review', sub: `${srsStats.dueTodayTotal + mistakeCount} Antrean`, icon: RotateCcw },
    { id: 'history', label: 'Riwayat', sub: `${recentKanjiSessions.length + srStore.sessions.length} Sesi`, icon: History },
    { id: 'exams', label: 'Persiapan Ujian', sub: 'JLPT & JFT-Basic', icon: Award },
  ];

  const activeMaterialMeta = MATERIAL_CATEGORIES.find((m) => m.id === activeMaterial) || null;

  return (
    <div className="space-y-4 text-left pb-12 max-w-6xl mx-auto">
      {/* ── CLEAN PAGE HEADER (disembunyikan di tab Review agar ringkas) ── */}
      {primaryNav !== 'review' && (
        <header className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25 bg-[url('/assets/homepage/zenora-hero-japan.jpg')] bg-cover bg-right"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--bg-card)] via-[var(--bg-card)]/90 to-[var(--bg-card)]/45"
          />
          <div className="relative px-5 py-4 sm:px-7 sm:py-5 space-y-1.5">
            <div className="flex items-start gap-3">
              <span className="mt-1 w-1.5 h-7 rounded-full bg-[var(--accent)] shrink-0" />
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--text-primary)] font-['Manrope']">
                  Practice Center
                </h1>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5 max-w-2xl">
                  Pilih jalur belajar, latihan materi per kategori, review terjadwal, atau simulasi ujian JLPT &amp; JFT-Basic dalam alur yang sederhana.
                </p>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* ── PRIMARY NAVIGATION (5 BAGIAN UTAMA) ── */}
      <nav aria-label="Navigasi Utama Practice Center" className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-1.5 shadow-[var(--card-shadow)]">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {PRIMARY_NAV.map((t) => {
            const Icon = t.icon;
            const active = primaryNav === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => selectPrimaryNav(t.id)}
                className={`min-w-0 px-3 py-2.5 rounded-xl transition-all flex items-center justify-center sm:justify-start gap-2.5 text-left cursor-pointer border ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] border-[var(--accent)]/40 shadow-xs'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'}`} />
                <span className="min-w-0">
                  <span className="block text-xs font-bold leading-tight truncate">{t.label}</span>
                  <span className="block text-[10px] font-medium text-[var(--text-muted)] truncate">{t.sub}</span>
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ── 1. RINGKASAN ── */}
      {primaryNav === 'overview' && (
        <div className="space-y-6 animate-fade-in">
          {showAssessment && (
            <InitialAssessmentPanel
              onClose={() => setShowAssessment(false)}
              onStartLearningPath={() => {
                setShowAssessment(false);
                setPrimaryNav('learning-path');
              }}
            />
          )}

          {/* Learning Profile & Daily Planner Bar */}
          <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  Rencana Harian &amp; Profil Belajar
                </span>
                <h2 className="text-base font-black text-[var(--text-primary)]">
                  Target {learningProfile.dailyTargetMinutes} Menit/Hari ·{' '}
                  {learningProfile.latestAssessment
                    ? `Evaluasi Awal ${learningProfile.latestAssessment.overallAccuracy}%`
                    : 'Evaluasi Awal Opsional'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowAssessment((v) => !v);
                }}
                className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>{showAssessment ? 'Tutup Assessment' : 'Atur Profil & Assessment'}</span>
              </button>
            </div>

            {plannerTasks.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)]">
                  <CalendarCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>Agenda Hari Ini ({plannerTasks.filter((t) => t.status === 'completed').length}/{plannerTasks.length} selesai)</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {plannerTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                        task.status === 'completed'
                          ? 'bg-[var(--bg-elevated)]/50 border-[var(--border)] opacity-75'
                          : 'bg-[var(--bg-elevated)] border-[var(--border)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className={`text-xs font-bold truncate ${task.status === 'completed' ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                          {task.title}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)] truncate">
                          ~{task.estimatedMinutes} mnt · {task.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setPlannerTasks(
                              updateDailyTaskStatus(
                                task.id,
                                task.status === 'completed' ? 'pending' : 'completed'
                              )
                            )
                          }
                          className="p-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[var(--success)] cursor-pointer"
                          title={task.status === 'completed' ? 'Batalkan selesai' : 'Tandai selesai'}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToLegacyTarget(task.targetTab)}
                          className="px-2.5 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold cursor-pointer"
                        >
                          Buka
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  Continue Practice · Lanjutkan Latihan
                </span>
                <h2 className="text-base font-black text-[var(--text-primary)]">
                  {lastTab
                    ? `Terakhir: ${
                        MATERIAL_CATEGORIES.find((c) => c.id === mapLegacyToMaterial(lastTab))?.title || 'Latihan Materi'
                      }`
                    : 'Mulai dari Latihan Materi'}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {lastTab
                    ? 'Lanjutkan langsung ke kategori latihan terakhir yang kamu buka.'
                    : 'Pilih kategori Foundation, Kanji, Kosakata, atau Grammar untuk memulai.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateToLegacyTarget(lastTab || 'kanji-practice')}
                className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Mulai</span>
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  Pusat Review Terpadu
                </span>
                <h2 className="text-base font-black text-[var(--text-primary)]">
                  {srsStats.dueTodayTotal} Jatuh Tempo · {mistakeCount} Jawaban Salah
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Akurasi review: {srsStats.accuracy}% · Terlambat: {srsStats.overdueCount}
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectPrimaryNav('review')}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] shrink-0 cursor-pointer"
              >
                Buka Review
              </button>
            </div>
          </div>

          {/* Akses Terintegrasi: Jalur Belajar & Tutor Bahasa Jepang */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-xs font-bold text-[var(--text-primary)] block">Jalur Belajar Terstruktur (4 Tahap)</span>
                <span className="text-[11px] text-[var(--text-secondary)] block truncate">
                  Tahapan pembelajaran dari fondasi Kana hingga persiapan ujian JLPT.
                </span>
              </div>
              <button
                type="button"
                onClick={() => selectPrimaryNav('learning-path')}
                className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] shrink-0 cursor-pointer"
              >
                Lihat Jalur
              </button>
            </div>
            {onNavigateToTutor && (
              <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-xs font-bold text-[var(--text-primary)] block">Tutor &amp; Rencana Belajar</span>
                  <span className="text-[11px] text-[var(--text-secondary)] block truncate">
                    Tanya kosakata/tata bahasa &amp; atur target belajar adaptif harian.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onNavigateToTutor();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] shrink-0 cursor-pointer"
                >
                  Buka Tutor
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-black text-[var(--text-primary)]">
              Rekomendasi Latihan Untukmu
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-[var(--text-primary)]">{rec.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{rec.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToLegacyTarget(rec.targetTab)}
                    className="w-full py-2 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 text-xs font-bold text-[var(--accent)] hover:brightness-110 cursor-pointer"
                  >
                    {rec.ctaLabel}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {recentKanjiSessions.length > 0 && (
            <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                <span>Sesi Latihan Terbaru</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {recentKanjiSessions.map((s) => (
                  <div key={s.id} className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs">
                    <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                      <span className="capitalize">Kanji · {s.mode}</span>
                      <span className="text-[var(--accent)]">{s.accuracy}%</span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                      {s.level} · {s.score}/{s.total} · {s.date}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── 2. JALUR BELAJAR ── */}
      {primaryNav === 'learning-path' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-black text-[var(--text-primary)]">
                Structured Learning Path (4 Tahap)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Ikuti tahapan dari fondasi Kana hingga persiapan ujian tingkat lanjut. Kamu bebas memilih tahap mana saja.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {LEARNING_STAGES.map((st) => (
              <div
                key={st.id}
                className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
                      Tahap {st.stageNumber} · {st.jlptScopeNote}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-[var(--text-primary)]">{st.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">{st.subtitle}</p>
                  <ul className="space-y-1.5 pt-1">
                    {st.objectives.map((obj) => (
                      <li key={obj} className="text-xs text-[var(--text-secondary)] flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent)] mt-0.5 shrink-0" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-[var(--text-muted)] pt-1">
                    Target: {st.targetMastery}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateToLegacyTarget(st.recommendedTab)}
                  className="w-full py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 cursor-pointer"
                >
                  {st.recommendedLabel}
                </button>
              </div>
            ))}
          </div>

          {/* Learning Units Hierarchy & Explicit 6-State Progress */}
          <div className="space-y-3 pt-2">
            <div>
              <h3 className="text-sm font-black text-[var(--text-primary)]">
                Unit Pembelajaran &amp; Status Penguasaan
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Setiap unit memiliki prasyarat, kriteria penyelesaian, dan kriteria penguasaan (Mastery) yang terpisah.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {LEARNING_UNITS.map((unit) => {
                const statusInfo = unitStates[unit.id] || { state: 'available' as UnitProgressState, reason: 'Siap dipelajari.' };
                const badge = UNIT_STATE_BADGE[statusInfo.state];
                const isLocked = statusInfo.state === 'locked';
                return (
                  <div
                    key={unit.id}
                    className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                          {unit.stageId.toUpperCase()} · ~{unit.estimatedMinutes} mnt
                        </span>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold inline-flex items-center gap-1 ${badge.cls}`}>
                          {isLocked && <Lock className="w-2.5 h-2.5" />}
                          {badge.label}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-[var(--text-primary)]">{unit.title}</h4>
                      <p className="text-xs text-[var(--text-secondary)]">{unit.description}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{statusInfo.reason}</p>
                    </div>
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        saveLearningProfile({ currentStageId: unit.stageId, currentUnitId: unit.id }, 'guest');
                        navigateToLegacyTarget(unit.targetTab);
                      }}
                      className="w-full py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] disabled:opacity-45 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                    >
                      {isLocked ? 'Terkunci oleh Prasyarat' : 'Buka Unit Ini'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── 3. LATIHAN MATERI (7 KATEGORI + KONFIGURASI SESI) ── */}
      {primaryNav === 'materials' && (
        <div className="space-y-5 animate-fade-in">
          {!activeMaterialMeta ? (
            <div className="space-y-4">
              <div>
                <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)]">Pusat Latihan</h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Pilih kategori materi yang ingin dilatih.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {MATERIAL_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => selectMaterialCategory(cat.id)}
                      className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--accent)] text-left transition-all cursor-pointer flex flex-col justify-between gap-3 group"
                    >
                      <div className="space-y-2">
                        <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                          <Icon className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-black text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                            {cat.title}
                          </h3>
                          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{cat.desc}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)]">
                        <span>Pilih Materi &amp; Level</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Contextual Flow Bar: Always clear where user is & what the goal is */}
              <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
                    <button
                      type="button"
                      onClick={() => selectPrimaryNav('overview')}
                      className="hover:text-[var(--accent)] cursor-pointer"
                    >
                      Ringkasan
                    </button>
                    <ChevronRight className="w-3 h-3" />
                    <button
                      type="button"
                      onClick={() => setActiveMaterial(null)}
                      className="hover:text-[var(--accent)] cursor-pointer"
                    >
                      Pusat Latihan
                    </button>
                    <ChevronRight className="w-3 h-3" />
                    <span className="text-[var(--accent)] font-bold">{activeMaterialMeta.title}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Tujuan: {activeMaterialMeta.goal}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setActiveMaterial(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Ganti Kategori</span>
                </button>
              </div>

              {/* Konfigurasi Sesi Seragam Pusat Latihan */}
              <div className="px-4 py-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[var(--text-secondary)] font-semibold">Level:</span>
                    {(['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSessionLevel(lvl);
                        }}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          sessionLevel === lvl
                            ? 'bg-[var(--accent)] text-[#10151C]'
                            : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {lvl === 'ALL' ? 'Semua' : lvl}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[var(--text-secondary)] font-semibold">Jumlah Soal:</span>
                    {([5, 10, 20] as const).map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSessionCount(cnt);
                        }}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                          sessionCount === cnt
                            ? 'bg-[var(--accent)] text-[#10151C]'
                            : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>

                {mistakeCount > 0 && (
                  <button
                    type="button"
                    onClick={() => selectPrimaryNav('review')}
                    className="px-3 py-1.5 rounded-xl bg-[var(--warning-bg)] border border-[var(--warning)]/40 text-[var(--warning)] font-bold hover:brightness-110 cursor-pointer"
                  >
                    Latih Jawaban Salah ({mistakeCount}) →
                  </button>
                )}
              </div>

              {/* Material Engines */}
              {activeMaterial === 'foundation' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] w-fit">
                    <button
                      type="button"
                      onClick={() => setFoundationSubTab('kana-drill')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        foundationSubTab === 'kana-drill'
                          ? 'bg-[var(--accent)] text-[#10151C]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      Latihan Kana Mirip (あ/お · シ/ツ)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFoundationSubTab('bab1-exercise')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        foundationSubTab === 'bab1-exercise'
                          ? 'bg-[var(--accent)] text-[#10151C]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      Latihan Dasar Bab 1
                    </button>
                  </div>

                  {foundationSubTab === 'kana-drill' ? (
                    <Suspense fallback={<div className="h-64 rounded-2xl skeleton-shimmer border border-[var(--border)]" />}>
                      <KanaComparisonDrill />
                    </Suspense>
                  ) : (
                    <ChapterExerciseSection
                      bab={1}
                      lesson={exerciseLesson}
                      chapterWords={KOTOBA_DATA.filter((k) => k.bab === 1)}
                      chapterKanji={KANJI_DATA.filter((k) => k.bab === 1)}
                      onFinishExercise={(sc, tot, exMode) => {
                        if (onRecordResult) {
                          const mapped: QuizMode =
                            exMode === 'matching'
                              ? 'matching'
                              : exMode === 'writing-practice' || exMode === 'fill-blank'
                              ? 'typing'
                              : 'multiple-choice';
                          onRecordResult(sc, tot, mapped, 'kotoba');
                        }
                      }}
                    />
                  )}
                </div>
              )}

              {activeMaterial === 'kanji-practice' && (
                <Suspense fallback={<div className="h-64 rounded-2xl skeleton-shimmer border border-[var(--border)]" />}>
                  <KanjiPracticeCenter
                    learnedKanjiIds={learnedKanjiIds}
                    defaultLevel={sessionLevel}
                    defaultQuestionCount={sessionCount}
                    onRecordResult={(s, t) => {
                      if (onRecordResult) onRecordResult(s, t, 'multiple-choice', 'kanji');
                    }}
                  />
                </Suspense>
              )}

              {activeMaterial === 'classic' && (
                <Suspense fallback={<div className="h-64 rounded-2xl skeleton-shimmer border border-[var(--border)]" />}>
                  <VocabularyPracticeCenter
                    defaultLevel={sessionLevel}
                    defaultQuestionCount={sessionCount}
                    onRecordResult={(s, t) => {
                      if (onRecordResult) onRecordResult(s, t, 'multiple-choice', 'kotoba');
                    }}
                  />
                </Suspense>
              )}

              {activeMaterial === 'grammar-practice' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] w-fit">
                    <button
                      type="button"
                      onClick={() => setGrammarSubTab('patterns')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        grammarSubTab === 'patterns'
                          ? 'bg-[var(--accent)] text-[#10151C]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      Pola Tata Bahasa (N5–N1)
                    </button>
                    <button
                      type="button"
                      onClick={() => setGrammarSubTab('particles')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        grammarSubTab === 'particles'
                          ? 'bg-[var(--accent)] text-[#10151C]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Partikel &amp; Konjugasi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGrammarSubTab('dictation')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        grammarSubTab === 'dictation'
                          ? 'bg-[var(--accent)] text-[#10151C]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      Dictation &amp; Susun Kalimat
                    </button>
                  </div>

                  {grammarSubTab === 'patterns' && (
                    <Suspense fallback={<div className="h-64 rounded-2xl skeleton-shimmer border border-[var(--border)]" />}>
                      <GrammarPracticeCenter
                        defaultLevel={sessionLevel}
                        defaultQuestionCount={sessionCount}
                        onRecordResult={(s, t) => {
                          if (onRecordResult) onRecordResult(s, t, 'multiple-choice', 'kotoba');
                        }}
                      />
                    </Suspense>
                  )}
                  {grammarSubTab === 'particles' && (
                    <ParticleConjugationDrill
                      onComplete={(s, t) => {
                        if (onRecordResult) onRecordResult(s, t, 'multiple-choice', 'kotoba');
                      }}
                    />
                  )}
                  {grammarSubTab === 'dictation' && (
                    <DictationAndSentenceDrill
                      onComplete={(s, t) => {
                        if (onRecordResult) onRecordResult(s, t, 'typing', 'kotoba');
                      }}
                    />
                  )}
                </div>
              )}

              {isBabMaterial && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[var(--accent)]" />
                        <span>
                          Pilih Bab ({activeMaterialMeta.title} · Bab 1–50):
                        </span>
                      </span>

                      <select
                        aria-label="Pilih Bab Cepat"
                        value={activeExerciseBab}
                        onChange={(e) => {
                          sound.playClick();
                          setActiveExerciseBab(Number(e.target.value));
                        }}
                        className="px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                      >
                        {Array.from({ length: 50 }, (_, i) => i + 1).map((b) => (
                          <option key={b} value={b}>
                            Sedang Dipilih: 第{b}課 (Bab {b})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => scrollBabList('left')}
                        aria-label="Geser daftar bab ke kiri"
                        className="hidden sm:flex w-8 h-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <div
                        ref={babScrollRef}
                        className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-thin flex-1"
                      >
                        {Array.from({ length: 50 }, (_, i) => i + 1).map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setActiveExerciseBab(b);
                            }}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer border ${
                              activeExerciseBab === b
                                ? 'bg-[var(--accent)] text-[#10151C] border-[var(--accent)] font-bold shadow-xs'
                                : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border)]'
                            }`}
                          >
                            Bab {b}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => scrollBabList('right')}
                        aria-label="Geser daftar bab ke kanan"
                        className="hidden sm:flex w-8 h-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <ChapterExerciseSection
                    bab={activeExerciseBab}
                    lesson={exerciseLesson}
                    chapterWords={KOTOBA_DATA.filter((k) => k.bab === activeExerciseBab)}
                    chapterKanji={KANJI_DATA.filter((k) => k.bab === activeExerciseBab)}
                    onFinishExercise={(sc, tot, exMode) => {
                      if (onRecordResult) {
                        const mapped: QuizMode =
                          exMode === 'matching'
                            ? 'matching'
                            : exMode === 'writing-practice' || exMode === 'fill-blank'
                            ? 'typing'
                            : 'multiple-choice';
                        onRecordResult(sc, tot, mapped, 'kotoba');
                      }
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── 4. REVIEW TERPADU (SMART REVIEW + JAWABAN SALAH) ── */}
      {primaryNav === 'review' && (
        <SmartReviewSection
          userId={userId}
          onNavigateHome={onNavigateHome}
          onBackToPractice={() => selectPrimaryNav('overview')}
        />
      )}

      {/* ── 5. RIWAYAT AKTIVITAS LATIHAN & REVIEW ── */}
      {primaryNav === 'history' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
              <span className="text-[11px] text-[var(--text-muted)] block">Sesi Latihan Kanji</span>
              <strong className="text-xl font-black text-[var(--text-primary)] mt-1 block">{recentKanjiSessions.length}</strong>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
              <span className="text-[11px] text-[var(--text-muted)] block">Sesi Review SM-2</span>
              <strong className="text-xl font-black text-[var(--accent)] mt-1 block">{srStore.sessions.length}</strong>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
              <span className="text-[11px] text-[var(--text-muted)] block">Akurasi Review</span>
              <strong className="text-xl font-black text-[var(--success)] mt-1 block">{srsStats.accuracy}%</strong>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
              <span className="text-[11px] text-[var(--text-muted)] block">Jawaban Salah Tersimpan</span>
              <strong className="text-xl font-black text-[var(--warning)] mt-1 block">{mistakeCount}</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-[var(--text-primary)]">Riwayat Latihan Kanji</h2>
                <button
                  type="button"
                  onClick={() => {
                    setPrimaryNav('materials');
                    setActiveMaterial('kanji-practice');
                  }}
                  className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Buka Latihan Kanji →
                </button>
              </div>
              {recentKanjiSessions.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">Belum ada riwayat sesi latihan Kanji.</p>
              ) : (
                <div className="space-y-2">
                  {recentKanjiSessions.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-between text-xs">
                      <div>
                        <strong className="text-[var(--text-primary)] block">{s.mode}</strong>
                        <span className="text-[11px] text-[var(--text-muted)]">{s.date.slice(0, 10)} · {s.level}</span>
                      </div>
                      <span className="font-black text-[var(--accent)]">{s.score}/{s.total} ({s.accuracy}%)</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-[var(--text-primary)]">Riwayat Sesi Review</h2>
                <button
                  type="button"
                  onClick={() => selectPrimaryNav('review')}
                  className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Buka Menu Review →
                </button>
              </div>
              {srStore.sessions.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">Belum ada riwayat sesi review terjadwal.</p>
              ) : (
                <div className="space-y-2">
                  {srStore.sessions.slice(0, 8).map((s) => {
                    const acc = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
                    return (
                      <div key={s.id} className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-between text-xs">
                        <div>
                          <strong className="text-[var(--text-primary)] uppercase block">{s.category === 'all' ? 'Review Campuran' : `${s.category} Review`}</strong>
                          <span className="text-[11px] text-[var(--text-muted)]">{s.date.slice(0, 10)} · {s.durationSeconds}s</span>
                        </div>
                        <span className="font-black text-[var(--success)]">{s.correct}/{s.total} ({acc}%)</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── 5. PERSIAPAN UJIAN (JLPT N5–N1 & JFT-BASIC) ── */}
      {primaryNav === 'exams' && (
        <JlptExamSection
          onBackToPractice={() => selectPrimaryNav('overview')}
          initialPackageId={examPackageId}
        />
      )}

      {onNavigateHome && (
        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      )}
    </div>
  );
};
