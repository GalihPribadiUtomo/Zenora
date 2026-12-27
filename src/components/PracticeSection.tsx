import React, { useState, useEffect, useRef, lazy, Suspense, useMemo } from 'react';
import {
  Award,
  Layers,
  BookOpen,
  Zap,
  BookX,
  Home,
  ChevronRight,
  ChevronLeft,
  BarChart2,
  PenTool,
  RotateCcw,
  Compass,
  Sparkles,
  CheckCircle2,
  Play,
  History,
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
import { MistakeNotebookModal } from './MistakeNotebookModal';
import { loadChapterLesson, ChapterLesson } from '../data/materi';
import {
  computePracticeRecommendations,
  LEARNING_STAGES,
  loadLastPracticeTab,
  PracticeCategoryId,
  saveLastPracticeTab,
} from '../utils/practicePathEngine';
import { loadPracticeSessionHistory } from '../utils/kanjiPracticeEngine';
import { getSmartReviewStats, loadSmartReviewStore } from '../utils/smartReviewService';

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
  learnedKanjiIds?: number[];
}

type GrammarSubTab = 'patterns' | 'particles' | 'dictation';
type FoundationSubTab = 'kana-drill' | 'bab1-exercise';

function normalizeTab(raw?: PracticeSectionProps['initialPracticeType']): PracticeCategoryId {
  if (!raw) return 'home';
  if (raw === 'particle-conj' || raw === 'dictation-builder') return 'grammar-practice';
  return raw;
}

export const PracticeSection: React.FC<PracticeSectionProps> = ({
  initialBab,
  onRecordResult,
  initialPracticeType = 'home',
  initialExamPackageId,
  onNavigateHome,
  learnedKanjiIds = [],
}) => {
  const [practiceType, setPracticeType] = useState<PracticeCategoryId>(() =>
    initialBab ? '18-modes' : normalizeTab(initialPracticeType)
  );
  const [grammarSubTab, setGrammarSubTab] = useState<GrammarSubTab>(() => {
    if (initialPracticeType === 'particle-conj') return 'particles';
    if (initialPracticeType === 'dictation-builder') return 'dictation';
    return 'patterns';
  });
  const [foundationSubTab, setFoundationSubTab] = useState<FoundationSubTab>('kana-drill');

  const [mistakeModalOpen, setMistakeModalOpen] = useState(false);
  const [activeExerciseBab, setActiveExerciseBab] = useState<number>(initialBab || 1);
  const [exerciseLesson, setExerciseLesson] = useState<ChapterLesson | null>(null);
  const [examPackageId, setExamPackageId] = useState<string | undefined>(initialExamPackageId);
  const babScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialPracticeType) {
      const normalized = normalizeTab(initialPracticeType);
      setPracticeType(normalized);
      if (initialPracticeType === 'particle-conj') setGrammarSubTab('particles');
      if (initialPracticeType === 'dictation-builder') setGrammarSubTab('dictation');
    }
  }, [initialPracticeType]);

  useEffect(() => {
    if (initialExamPackageId) {
      setExamPackageId(initialExamPackageId);
    }
  }, [initialExamPackageId]);

  useEffect(() => {
    if (practiceType === '18-modes' || practiceType === 'foundation') {
      loadChapterLesson(practiceType === 'foundation' ? 1 : activeExerciseBab).then((data) => {
        setExerciseLesson(data);
      });
    }
  }, [practiceType, activeExerciseBab]);

  const selectTab = (tab: PracticeCategoryId) => {
    sound.playClick();
    setPracticeType(tab);
    saveLastPracticeTab(tab);
  };

  const scrollBabList = (dir: 'left' | 'right') => {
    if (!babScrollRef.current) return;
    babScrollRef.current.scrollBy({
      left: dir === 'left' ? -300 : 300,
      behavior: 'smooth',
    });
  };

  const lastTab = useMemo(() => loadLastPracticeTab(), [practiceType]);
  const recommendations = useMemo(
    () => computePracticeRecommendations(learnedKanjiIds.length),
    [learnedKanjiIds.length, practiceType]
  );
  const recentKanjiSessions = useMemo(() => loadPracticeSessionHistory().slice(0, 4), [practiceType]);
  const srsStats = useMemo(() => getSmartReviewStats(loadSmartReviewStore('guest')), [practiceType]);

  const CATEGORY_CARDS: Array<{
    id: PracticeCategoryId;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'foundation',
      title: 'Foundation Practice',
      desc: 'Latihan Kana mirip (あ/お, シ/ツ) & dasar Bab 1 untuk pemula.',
      icon: Sparkles,
    },
    {
      id: 'kanji-practice',
      title: 'Kanji Practice (10 Mode)',
      desc: 'Recognition, Reading, Meaning, Writing Guided/Free, Radical, Jukugo & Similar Kanji.',
      icon: PenTool,
    },
    {
      id: 'classic',
      title: 'Vocabulary Practice',
      desc: 'Latihan kosakata N5–N1, listening vocab, konteks kalimat & flashcard.',
      icon: Layers,
    },
    {
      id: 'grammar-practice',
      title: 'Grammar & Kalimat',
      desc: 'Pola N5–N1, perbandingan grammar mirip, partikel, konjugasi & dictation.',
      icon: BookOpen,
    },
    {
      id: '18-modes',
      title: '18 Mode Latihan Bab (1–50)',
      desc: 'Reading, Listening, Speaking, Writing & kuis komprehensif per bab Minna.',
      icon: BarChart2,
    },
    {
      id: 'smart-review',
      title: 'Smart Review (SRS)',
      desc: `${srsStats.dueTodayTotal} materi jatuh tempo siap diulang terjadwal.`,
      icon: RotateCcw,
    },
    {
      id: 'jlpt-jft',
      title: 'Exam Preparation (JLPT & JFT)',
      desc: 'Simulasi JLPT N5–N1 & JFT-Basic CBT terpisah dengan timer & autosave.',
      icon: Award,
    },
  ];

  const NAV_TABS: Array<{
    id: PracticeCategoryId;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'home', label: 'Ringkasan', sub: 'Path & Rekomendasi', icon: Compass },
    { id: 'foundation', label: 'Foundation', sub: 'Kana & Dasar', icon: Sparkles },
    { id: 'kanji-practice', label: 'Kanji', sub: '(10 Mode)', icon: PenTool },
    { id: 'classic', label: 'Kosakata', sub: '(N5–N1)', icon: Layers },
    { id: 'grammar-practice', label: 'Grammar', sub: '& Kalimat', icon: BookOpen },
    { id: '18-modes', label: '18 Mode', sub: '(Bab 1–50)', icon: BarChart2 },
    { id: 'smart-review', label: 'Smart Review', sub: `(${srsStats.dueTodayTotal} Due)`, icon: RotateCcw },
    { id: 'jlpt-jft', label: 'Simulasi', sub: 'JLPT & JFT', icon: Award },
  ];

  return (
    <div className="space-y-6 text-left pb-16 max-w-6xl mx-auto">
      {/* ── CLEAN PAGE HEADER ── */}
      <header className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25 bg-[url('/assets/homepage/zenora-hero-japan.jpg')] bg-cover bg-right"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--bg-card)] via-[var(--bg-card)]/90 to-[var(--bg-card)]/45"
        />
        <div className="relative px-6 py-6 sm:px-8 sm:py-7 space-y-2.5">
          <div className="flex items-start gap-3.5">
            <span className="mt-1 w-1.5 h-8 rounded-full bg-[var(--accent)] shrink-0" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] font-['Manrope']">
                Practice Center
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
                Sistem latihan terstruktur dari fondasi Kana hingga persiapan JLPT N5–N1 &amp; JFT-Basic, terhubung langsung dengan Smart Review.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* ── UNIFIED PRACTICE NAVIGATION ── */}
      <nav aria-label="Navigasi Mode Latihan" className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-1.5 shadow-[var(--card-shadow)]">
        <div className="flex items-stretch gap-1.5 overflow-x-auto lg:grid lg:grid-cols-[repeat(8,minmax(0,1fr))_auto] lg:overflow-visible">
          {NAV_TABS.map((t) => {
            const Icon = t.icon;
            const active = practiceType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => selectTab(t.id)}
                className={`min-w-[112px] lg:min-w-0 px-2 py-2.5 rounded-xl transition-all flex flex-col items-center justify-center gap-1 text-center cursor-pointer border ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] border-[var(--accent)]/40 shadow-xs'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'}`} />
                <span className="text-xs font-bold leading-tight">
                  {t.label}
                  <span className="block text-[10px] font-medium text-[var(--text-muted)]">{t.sub}</span>
                </span>
              </button>
            );
          })}

          <div className="shrink-0 pl-1 flex items-center">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setMistakeModalOpen(true);
              }}
              className="h-full px-3.5 py-2.5 rounded-xl text-xs font-bold bg-[var(--bg-elevated)] hover:bg-[var(--accent-soft)] text-[var(--text-primary)] hover:text-[var(--accent)] border border-[var(--border)] flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
              title="Buka Buku Catatan Kesalahan"
            >
              <BookX className="w-4 h-4 text-[var(--accent)]" />
              <span className="hidden xl:inline">Catatan Salah</span>
            </button>
          </div>
        </div>
      </nav>

      {/* ── VIEW: PRACTICE CENTER HOMEPAGE ── */}
      {practiceType === 'home' && (
        <div className="space-y-6 animate-fade-in">
          {/* Continue Practice + Review Due */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  Continue Practice
                </span>
                <h2 className="text-base font-black text-[var(--text-primary)]">
                  {lastTab
                    ? `Lanjutkan: ${CATEGORY_CARDS.find((c) => c.id === lastTab)?.title || 'Latihan'}`
                    : 'Mulai Sesi Latihan Pertamamu'}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {lastTab
                    ? 'Kembali langsung ke modul latihan terakhir yang kamu buka.'
                    : 'Direkomendasikan memulai dari Kanji Practice atau Foundation.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectTab(lastTab || 'kanji-practice')}
                className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Lanjutkan</span>
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  Review Due Today
                </span>
                <h2 className="text-base font-black text-[var(--text-primary)]">
                  {srsStats.dueTodayTotal} Materi Siap Diulang (SRS)
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Akurasi review: {srsStats.accuracy}% · Terlambat: {srsStats.overdueCount}
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectTab('smart-review')}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] shrink-0 cursor-pointer"
              >
                Buka Smart Review
              </button>
            </div>
          </div>

          {/* Rule-Based Recommended Practice */}
          <div className="space-y-3">
            <h2 className="text-sm font-black text-[var(--text-primary)]">
              Rekomendasi Latihan Untukmu (Berbasis Aktivitas Aktual)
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
                    onClick={() => selectTab(rec.targetTab)}
                    className="w-full py-2 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 text-xs font-bold text-[var(--accent)] hover:brightness-110 cursor-pointer"
                  >
                    {rec.ctaLabel}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 4-Stage Structured Learning Path */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-black text-[var(--text-primary)]">
                Structured Learning Path (4 Tahap)
              </h2>
              <span className="text-[11px] text-[var(--text-muted)]">
                Jalur pembelajaran internal ZENORA (pengguna bebas memilih tahap mana pun)
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {LEARNING_STAGES.map((st) => (
                <div
                  key={st.id}
                  className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] font-bold">
                      {st.jlptScopeNote}
                    </span>
                    <h3 className="text-xs font-black text-[var(--text-primary)]">{st.title}</h3>
                    <p className="text-[11px] text-[var(--text-secondary)]">{st.subtitle}</p>
                    <ul className="space-y-1 pt-1">
                      {st.objectives.map((obj) => (
                        <li key={obj} className="text-[10px] text-[var(--text-secondary)] flex items-start gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-[var(--accent)] mt-0.5 shrink-0" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-[10px] text-[var(--text-muted)] pt-1">
                      Target: {st.targetMastery}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab(st.recommendedTab)}
                    className="w-full py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                  >
                    {st.recommendedLabel}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* All Practice Categories */}
          <div className="space-y-3">
            <h2 className="text-sm font-black text-[var(--text-primary)]">Semua Kategori Latihan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {CATEGORY_CARDS.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => selectTab(cat.id)}
                    className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--accent)] text-left transition-all cursor-pointer flex items-start gap-3"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-black text-[var(--text-primary)]">{cat.title}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] leading-snug">{cat.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recent Practice Sessions */}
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

      {/* ── VIEW: FOUNDATION PRACTICE ── */}
      {practiceType === 'foundation' && (
        <div className="space-y-4 animate-fade-in">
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

      {/* ── VIEW: KANJI PRACTICE CENTER (10 MODES) ── */}
      {practiceType === 'kanji-practice' && (
        <Suspense fallback={<div className="h-64 rounded-2xl skeleton-shimmer border border-[var(--border)]" />}>
          <KanjiPracticeCenter
            learnedKanjiIds={learnedKanjiIds}
            onRecordResult={(s, t) => {
              if (onRecordResult) onRecordResult(s, t, 'multiple-choice', 'kanji');
            }}
          />
        </Suspense>
      )}

      {/* ── VIEW: VOCABULARY PRACTICE CENTER ── */}
      {practiceType === 'classic' && (
        <Suspense fallback={<div className="h-64 rounded-2xl skeleton-shimmer border border-[var(--border)]" />}>
          <VocabularyPracticeCenter
            onRecordResult={(s, t) => {
              if (onRecordResult) onRecordResult(s, t, 'multiple-choice', 'kotoba');
            }}
          />
        </Suspense>
      )}

      {/* ── VIEW: UNIFIED GRAMMAR, PARTICLES & SENTENCE PRACTICE ── */}
      {practiceType === 'grammar-practice' && (
        <div className="space-y-4 animate-fade-in">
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

      {/* ── VIEW: 18 MODES COMPREHENSIVE PRACTICE (BAB 1–50) ── */}
      {practiceType === '18-modes' && (
        <div className="space-y-6 animate-fade-in">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[var(--accent)]" />
                <span>Pilih Bab Latihan (Mencakup Reading, Listening, Speaking &amp; Writing):</span>
              </span>

              <div className="flex items-center gap-2">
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

      {/* ── VIEW: SMART REVIEW (SRS TERPADU) ── */}
      {practiceType === 'smart-review' && (
        <SmartReviewSection onNavigateHome={onNavigateHome} />
      )}

      {/* ── VIEW: SIMULASI JLPT & JFT-BASIC ── */}
      {practiceType === 'jlpt-jft' && (
        <JlptExamSection
          onBackToPractice={() => selectTab('home')}
          initialPackageId={examPackageId}
        />
      )}

      <MistakeNotebookModal
        isOpen={mistakeModalOpen}
        onClose={() => setMistakeModalOpen(false)}
      />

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
