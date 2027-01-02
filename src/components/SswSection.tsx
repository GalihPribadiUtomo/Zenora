import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Factory,
  Flag,
  HeartHandshake,
  Home,
  Hotel,
  Languages,
  Layers,
  MessageSquare,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  Target,
  Utensils,
  Volume2,
  XCircle,
  ExternalLink,
  Video,
  Brush,
  Shirt,
  HardHat,
  Ship,
  Wrench,
  Plane,
  Truck,
  TrainFront,
  Warehouse,
  Fish,
  PackageCheck,
  Trees,
  Hammer,
  Recycle,
} from 'lucide-react';
import { sound, speakJapanese } from '../utils/audio';
import { SSW_ALL_SECTORS } from '../data/ssw';
import {
  auditSswFieldInventory,
  computeSswFieldCompleteness,
  getChapterCurriculumLevel,
  SSW_CATALOG_META,
  SSW_CURRICULUM_LEVEL_META,
  SSW_GROUP_LABELS,
} from '../data/ssw/sswCatalogMeta';
import { getSourceMetaById, getVideosForChapter } from '../data/ssw/sswVideoReferences';
import {
  getFieldSpecificResources,
  getResourcesForField,
  getResourceVerificationSummary,
} from '../data/ssw/sswResourceLibrary';
import { SswContentRenderer } from './SswContentRenderer';
import { SswVisualLearning } from './SswVisualLearning';
import { FuriganaText } from './FuriganaText';
import { enqueueSmartReviewItem, getSmartReviewStats, loadSmartReviewStore } from '../utils/smartReviewService';
import { showToast } from '../utils/toastService';
import {
  buildSswPracticeQuestions,
  computeSswRecommendations,
  evaluateSswTopics,
  getSswExamBlueprint,
  loadSswEcosystemState,
  loadSswProgress,
  recordSswPracticeSession,
  recordSswSimulation,
  saveSswEcosystemState,
  saveSswProgress,
  SswPracticeCategory,
  SswPracticeMode,
} from '../utils/sswProgressService';
import type {
  SswCurriculumLevel,
  SswFieldGroup,
  SswLessonChapter,
  SswQuizQuestion,
  SswSectorData,
  SswSectorId,
  SswUserProgress,
} from '../types/ssw';

interface SswSectionProps {
  onNavigateToJft?: () => void;
  onNavigateToBab?: (bab: number) => void;
}

type SswPrimaryTab = 'beranda' | 'bidang' | 'materi' | 'latihan' | 'simulasi' | 'evaluasi';
type SswMaterialSubTab = 'bahasa' | 'kosakata' | 'teknis' | 'keselamatan' | 'situasi';

const SECTOR_ICON_MAP: Record<SswSectorId, React.ComponentType<{ className?: string }>> = {
  kaigo: HeartHandshake,
  building_cleaning: Brush,
  linen_supply: Shirt,
  industrial_manufacturing: Factory,
  construction: HardHat,
  shipbuilding: Ship,
  auto_maintenance: Wrench,
  aviation: Plane,
  hospitality: Hotel,
  auto_transport: Truck,
  railway: TrainFront,
  logistics_warehousing: Warehouse,
  agriculture: Sprout,
  fishery: Fish,
  manufacturing: PackageCheck,
  food_service: Utensils,
  forestry: Trees,
  timber_industry: Hammer,
  resource_circulation: Recycle,
};

function getSectorIcon(sectorId: SswSectorId): React.ComponentType<{ className?: string }> {
  return SECTOR_ICON_MAP[sectorId] || Briefcase;
}

export const SswSection: React.FC<SswSectionProps> = ({ onNavigateToJft }) => {
  const [primaryTab, setPrimaryTab] = useState<SswPrimaryTab>('beranda');
  const [progress, setProgress] = useState<SswUserProgress>(loadSswProgress);
  const [ecoState, setEcoState] = useState(loadSswEcosystemState);

  const [selectedSectorId, setSelectedSectorId] = useState<SswSectorId>(
    () => loadSswProgress().lastActiveSectorId || 'kaigo'
  );
  const [fieldDetailId, setFieldDetailId] = useState<SswSectorId | null>(null);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogGroup, setCatalogGroup] = useState<SswFieldGroup | 'ALL'>('ALL');
  const [curriculumLevelFilter, setCurriculumLevelFilter] = useState<SswCurriculumLevel | 'ALL'>('ALL');
  const [catalogSswType, setCatalogSswType] = useState<'ALL' | 'ssw1' | 'ssw2'>('ALL');
  const [catalogStatus, setCatalogStatus] = useState<'ALL' | 'unstarted' | 'in_progress' | 'completed'>('ALL');
  const [materialSubTab, setMaterialSubTab] = useState<SswMaterialSubTab>('bahasa');
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [vocabSearch, setVocabSearch] = useState('');
  const [videoQuizAnswers, setVideoQuizAnswers] = useState<Record<string, number>>({});
  const [showResourcePanel, setShowResourcePanel] = useState(true);

  const toggleVideoCompleted = (videoId: string) => {
    sound.playCorrect();
    const cur = progress.completedVideoIds || [];
    const nextIds = cur.includes(videoId) ? cur.filter((id) => id !== videoId) : [...cur, videoId];
    const nextProg: SswUserProgress = { ...progress, completedVideoIds: nextIds };
    setProgress(nextProg);
    saveSswProgress(nextProg);
  };

  // Practice State
  const [practiceCategory, setPracticeCategory] = useState<SswPracticeCategory>('language');
  const [practiceMode, setPracticeMode] = useState<SswPracticeMode>('guided');
  const [practiceCount, setPracticeCount] = useState<number>(5);
  const [practiceActive, setPracticeActive] = useState(false);
  const [practiceQuestions, setPracticeQuestions] = useState<SswQuizQuestion[]>([]);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [practiceStartMs, setPracticeStartMs] = useState(0);

  const [assessmentSubMode, setAssessmentSubMode] = useState<'practice' | 'exam'>('practice');
  const [simActive, setSimActive] = useState(false);
  const [simSubmitted, setSimSubmitted] = useState(false);
  const [simIdx, setSimIdx] = useState(0);
  const [simAnswers, setSimAnswers] = useState<Record<string, number>>({});
  const [simFlagged, setSimFlagged] = useState<Record<string, boolean>>({});
  const [simRemainingSec, setSimRemainingSec] = useState(0);
  const [simStartMs, setSimStartMs] = useState(0);
  const [simConfirmOpen, setSimConfirmOpen] = useState(false);

  const activeSector: SswSectorData = useMemo(
    () => SSW_ALL_SECTORS.find((s) => s.id === selectedSectorId) || SSW_ALL_SECTORS[0],
    [selectedSectorId]
  );

  const totalChaptersAll = useMemo(
    () => SSW_ALL_SECTORS.reduce((s, sec) => s + sec.chapters.length, 0),
    []
  );
  const srStats = useMemo(() => getSmartReviewStats(loadSmartReviewStore('guest')), [primaryTab]);

  const selectActiveSector = (id: SswSectorId) => {
    sound.playClick();
    setSelectedSectorId(id);
    setActiveChapterId(null);
    const nextProg: SswUserProgress = { ...progress, lastActiveSectorId: id };
    setProgress(nextProg);
    saveSswProgress(nextProg);
  };

  const openChapter = (ch: SswLessonChapter) => {
    sound.playClick();
    setActiveChapterId(ch.id);
    const nextEco = { ...ecoState, lastActiveChapterId: ch.id };
    setEcoState(nextEco);
    saveSswEcosystemState(nextEco);
  };

  const toggleChapterCompleted = (chapterId: string) => {
    sound.playCorrect();
    const exists = progress.completedLessonIds.includes(chapterId);
    const nextIds = exists
      ? progress.completedLessonIds.filter((id) => id !== chapterId)
      : [...progress.completedLessonIds, chapterId];
    const nextProg: SswUserProgress = { ...progress, completedLessonIds: nextIds };
    setProgress(nextProg);
    saveSswProgress(nextProg);
  };

  // Simulation Timer
  useEffect(() => {
    if (!simActive || simSubmitted || simRemainingSec <= 0) return;
    const t = setInterval(() => {
      setSimRemainingSec((s) => {
        if (s <= 1) {
          clearInterval(t);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [simActive, simSubmitted, simRemainingSec]);

  const sectorCompletedCount = activeSector.chapters.filter((c) =>
    progress.completedLessonIds.includes(c.id)
  ).length;
  const sectorProgressPct =
    activeSector.chapters.length > 0
      ? Math.round((sectorCompletedCount / activeSector.chapters.length) * 100)
      : 0;

  const totalPracticeDone = ecoState.practiceHistory.length;
  const avgPracticeAcc = useMemo(() => {
    if (ecoState.practiceHistory.length === 0) return 0;
    const sum = ecoState.practiceHistory.reduce((s, r) => s + r.accuracy, 0);
    return Math.round(sum / ecoState.practiceHistory.length);
  }, [ecoState.practiceHistory]);

  const lastChapter = useMemo(() => {
    if (!ecoState.lastActiveChapterId) return activeSector.chapters[0];
    return (
      activeSector.chapters.find((c) => c.id === ecoState.lastActiveChapterId) ||
      activeSector.chapters[0]
    );
  }, [activeSector, ecoState.lastActiveChapterId]);

  const recommendations = useMemo(
    () => computeSswRecommendations(activeSector, progress, ecoState),
    [activeSector, progress, ecoState]
  );

  const topicEvaluations = useMemo(
    () => evaluateSswTopics(activeSector.id, ecoState),
    [activeSector.id, ecoState]
  );

  const blueprint = useMemo(() => getSswExamBlueprint(activeSector), [activeSector]);

  // Aggregated key terms / vocabulary for Kosakata Bidang
  const sectorVocab = useMemo(() => {
    const seen = new Set<string>();
    return activeSector.chapters.flatMap((ch) =>
      ch.keyTerms
        .filter((t) => {
          const k = `${t.japanese}:${t.kana}`;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        })
        .map((t) => ({ ...t, chapterTitle: ch.title }))
    );
  }, [activeSector]);

  const filteredVocab = useMemo(() => {
    const q = vocabSearch.trim().toLowerCase();
    if (!q) return sectorVocab;
    return sectorVocab.filter(
      (v) =>
        v.japanese.toLowerCase().includes(q) ||
        v.kana.toLowerCase().includes(q) ||
        v.romaji.toLowerCase().includes(q) ||
        v.indonesian.toLowerCase().includes(q) ||
        v.chapterTitle.toLowerCase().includes(q)
    );
  }, [sectorVocab, vocabSearch]);

  // Available questions for current practice category
  const availablePracticePool = useMemo(
    () => buildSswPracticeQuestions(activeSector, practiceCategory, 50),
    [activeSector, practiceCategory]
  );

  const startPracticeSession = () => {
    const qs = availablePracticePool.slice(0, Math.min(practiceCount, availablePracticePool.length));
    if (qs.length === 0) {
      showToast('Belum ada soal valid untuk kategori ini.', 'warning');
      return;
    }
    sound.playClick();
    setPracticeQuestions(qs);
    setPracticeIdx(0);
    setPracticeAnswers({});
    setPracticeSubmitted(false);
    setPracticeStartMs(Date.now());
    setPracticeActive(true);
  };

  const finishPracticeSession = () => {
    if (practiceSubmitted) return;
    setPracticeSubmitted(true);
    let score = 0;
    practiceQuestions.forEach((q) => {
      const picked = practiceAnswers[q.id];
      if (picked === q.correctAnswerIndex) {
        score++;
      } else {
        enqueueSmartReviewItem({
          sourceType: 'vocabulary',
          sourceId: `ssw-${q.id}`,
          prompt: q.questionText,
          reading: activeSector.name,
          meaningId: q.options[q.correctAnswerIndex] || '',
          hint: q.explanation,
          level: 'N4',
        });
      }
    });
    const total = practiceQuestions.length;
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
    const durationSeconds = Math.max(1, Math.round((Date.now() - practiceStartMs) / 1000));
    const nextEco = recordSswPracticeSession(
      {
        id: `ssw-prac-${Date.now()}`,
        date: new Date().toISOString(),
        sectorId: activeSector.id,
        category: practiceCategory,
        mode: practiceMode,
        score,
        total,
        accuracy,
        durationSeconds,
      },
      `${activeSector.id}:${practiceCategory}`
    );
    setEcoState(nextEco);
    sound.playFanfare();
  };

  const startSimulation = () => {
    if (activeSector.examSimulation.questions.length === 0) return;
    sound.playClick();
    setSimIdx(0);
    setSimAnswers({});
    setSimFlagged({});
    setSimSubmitted(false);
    setSimConfirmOpen(false);
    setSimRemainingSec(blueprint.simulationDurationMinutes * 60);
    setSimStartMs(Date.now());
    setSimActive(true);
  };

  const finishSimulation = () => {
    if (simSubmitted) return;
    setSimConfirmOpen(false);
    setSimSubmitted(true);
    const qs = activeSector.examSimulation.questions;
    let score = 0;
    qs.forEach((q: SswQuizQuestion) => {
      if (simAnswers[q.id] === q.correctAnswerIndex) score++;
    });
    const total = qs.length;
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
    const durationSeconds = Math.max(1, Math.round((Date.now() - simStartMs) / 1000));

    const nextEco = recordSswSimulation({
      id: `ssw-sim-${Date.now()}`,
      date: new Date().toISOString(),
      sectorId: activeSector.id,
      title: `${activeSector.name} · Simulasi Latihan`,
      score,
      total,
      accuracy,
      durationSeconds,
      passedNote: `Akurasi simulasi latihan: ${accuracy}% (bukan kelulusan sertifikasi resmi)`,
      topicBreakdown: [{ topic: activeSector.name, correct: score, total }],
    });
    setEcoState(nextEco);
    sound.playFanfare();
  };

  const PRIMARY_TABS: Array<{
    id: SswPrimaryTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'beranda', label: 'SSW Overview', icon: Home },
    { id: 'bidang', label: 'Field Explorer', icon: Briefcase },
    { id: 'materi', label: 'Learning Academy', icon: BookOpen },
    { id: 'latihan', label: 'Assessment & Exams', icon: Target },
    { id: 'evaluasi', label: 'My Performance', icon: BarChart3 },
  ];

  const ActiveSectorIcon = getSectorIcon(activeSector.id);

  return (
    <div className="space-y-5 text-left pb-14 max-w-6xl mx-auto">
      {/* ── CLEAN SSW HEADER & UNDERLINE NAVIGATION ── */}
      <header className="space-y-3 border-b border-[var(--border)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--text-primary)] font-['Manrope']">
              SSW Learning Center
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
              Pembelajaran terstruktur 19 bidang Tokutei Ginou, bahasa Jepang kerja, K3 &amp; persiapan ujian.
            </p>
          </div>

          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] self-start sm:self-auto shrink-0">
            <ActiveSectorIcon className="w-4 h-4 text-[var(--accent)]" />
            <div className="text-xs">
              <span className="text-[var(--text-muted)] mr-1.5">Bidang Aktif:</span>
              <strong className="text-[var(--text-primary)]">
                {activeSector.name} ({sectorProgressPct}%)
              </strong>
            </div>
          </div>
        </div>

        <nav aria-label="Navigasi SSW Center" className="flex flex-wrap gap-5 -mb-px">
          {PRIMARY_TABS.map((t) => {
            const Icon = t.icon;
            const active = primaryTab === t.id || (t.id === 'latihan' && primaryTab === 'simulasi');
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setPrimaryTab(t.id);
                  if (t.id !== 'bidang') setFieldDetailId(null);
                  if (t.id === 'latihan') setAssessmentSubMode('practice');
                }}
                className={`pb-2.5 text-xs sm:text-sm font-semibold border-b-2 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] text-[var(--text-primary)]'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[var(--accent)]' : ''}`} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* ── 1. SSW OVERVIEW ── */}
      {primaryTab === 'beranda' && (() => {
        const completedTotal = progress.completedLessonIds.length;
        const unstartedTotal = Math.max(0, totalChaptersAll - completedTotal);
        const inProgressFields = SSW_ALL_SECTORS.filter((s) => {
          const done = s.chapters.filter((c) => progress.completedLessonIds.includes(c.id)).length;
          return done > 0 && done < s.chapters.length;
        }).length;
        const overallPct = totalChaptersAll > 0 ? Math.round((completedTotal / totalChaptersAll) * 100) : 0;
        const ringRadius = 32;
        const ringCirc = 2 * Math.PI * ringRadius;
        const ringOffset = ringCirc - (overallPct / 100) * ringCirc;

        return (
          <div className="space-y-5 animate-fade-in">
            {/* Compact Hero Banner */}
            <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] shadow-[var(--card-shadow)] p-5 sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20 bg-[url('/assets/homepage/zenora-hero-japan.jpg')] bg-cover bg-right"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--bg-card)] via-[var(--bg-card)]/92 to-[var(--bg-card)]/45"
              />
              <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2 max-w-xl">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
                    SSW Learning Center · 19 Bidang
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--text-primary)] font-['Manrope']">
                    Build Your Skills for Japan.
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    Persiapkan diri bekerja di Jepang dengan materi bahasa kerja, prosedur teknis, K3, dan simulasi ujian untuk 19 bidang SSW.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPrimaryTab('bidang')}
                    className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold hover:brightness-110 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Explore Fields</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPrimaryTab('materi');
                      if (lastChapter) openChapter(lastChapter);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>Continue Learning</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 4-Metric Unified Strip */}
            <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-subtle)]">
              {[
                { label: 'Materi Selesai', value: `${completedTotal} bab`, icon: CheckCircle2, cls: 'text-[var(--success)]' },
                { label: 'Belum Dipelajari', value: `${unstartedTotal} bab`, icon: BookOpen, cls: 'text-[var(--accent)]' },
                { label: 'Perlu Review (SRS)', value: `${srStats.dueTodayTotal} item`, icon: RotateCcw, cls: 'text-[var(--warning)]' },
                { label: 'Akurasi Latihan', value: `${avgPracticeAcc}%`, icon: Target, cls: 'text-[var(--accent)]' },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.label} className="px-5 py-3.5 flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center shrink-0">
                      <Icon className={`w-4 h-4 ${m.cls}`} />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[11px] text-[var(--text-secondary)] block truncate">{m.label}</span>
                      <strong className="text-lg font-extrabold text-[var(--text-primary)] block leading-tight">{m.value}</strong>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pusat Belajar SSW — 19 Bidang Grid */}
            <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
                    Pusat Belajar SSW
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Pilih bidang pekerjaan yang ingin dipelajari ({SSW_ALL_SECTORS.length} bidang SSW)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPrimaryTab('bidang')}
                  className="px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--accent)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Lihat Semua Bidang</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {SSW_ALL_SECTORS.map((sec) => {
                  const Icon = getSectorIcon(sec.id);
                  const done = sec.chapters.filter((c) => progress.completedLessonIds.includes(c.id)).length;
                  const pct = sec.chapters.length > 0 ? Math.round((done / sec.chapters.length) * 100) : 0;
                  const isSelected = sec.id === selectedSectorId;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        selectActiveSector(sec.id);
                        setPrimaryTab('bidang');
                        setFieldDetailId(sec.id);
                      }}
                      className={`px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border)] hover:border-[var(--accent)]/60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[var(--text-primary)] block truncate">
                            {sec.name}
                          </span>
                          {pct > 0 && (
                            <span className="text-[10px] text-[var(--accent)] font-semibold block">
                              {pct}% selesai
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom 2-Column Row: Progress Belajar Anda + Lanjutkan Belajar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                    <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                      <circle cx="40" cy="40" r={ringRadius} fill="none" stroke="var(--bg-elevated)" strokeWidth="7" />
                      <circle
                        cx="40"
                        cy="40"
                        r={ringRadius}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeDasharray={ringCirc}
                        strokeDashoffset={ringOffset}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <strong className="text-base font-black text-[var(--text-primary)] leading-none">{overallPct}%</strong>
                      <span className="text-[9px] text-[var(--text-muted)] mt-0.5">Total</span>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <h3 className="text-sm font-extrabold text-[var(--text-primary)]">Progress Belajar Anda</h3>
                    <div className="space-y-1 text-[var(--text-secondary)]">
                      <p className="flex items-center justify-between gap-4">
                        <span>Materi Selesai</span>
                        <strong className="text-[var(--text-primary)]">{completedTotal}</strong>
                      </p>
                      <p className="flex items-center justify-between gap-4">
                        <span>Bidang Diproses</span>
                        <strong className="text-[var(--text-primary)]">{inProgressFields}</strong>
                      </p>
                      <p className="flex items-center justify-between gap-4">
                        <span>Belum Dimulai</span>
                        <strong className="text-[var(--text-primary)]">{unstartedTotal}</strong>
                      </p>
                    </div>
                  </div>
                </div>
                {onNavigateToJft && (
                  <button
                    type="button"
                    onClick={onNavigateToJft}
                    className="px-3.5 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold self-start sm:self-center shrink-0 cursor-pointer"
                  >
                    JFT-Basic A2 →
                  </button>
                )}
              </div>

              <div className="lg:col-span-6 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] font-bold">
                    SSW · {activeSector.name}
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] truncate">
                    {lastChapter ? lastChapter.title : `Mulai Belajar ${activeSector.name}`}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {lastChapter
                      ? `${lastChapter.estimatedMinutes} menit · Bab ${lastChapter.chapterNumber} (${sectorCompletedCount}/${activeSector.chapters.length} selesai)`
                      : `${activeSector.chapters.length} bab tersedia untuk bidang ini`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPrimaryTab('materi');
                    if (lastChapter) openChapter(lastChapter);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold hover:brightness-110 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <span>Lanjutkan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── 2. BIDANG SSW (KATALOG 19 BIDANG & DETAIL BIDANG) ── */}
      {primaryTab === 'bidang' && (
        <div className="space-y-5 animate-fade-in">
          {!fieldDetailId ? (
            (() => {
              const q = catalogSearch.trim().toLowerCase();
              const filteredSectors = SSW_ALL_SECTORS.filter((sec) => {
                const meta = SSW_CATALOG_META[sec.id];
                if (catalogGroup !== 'ALL' && meta?.group !== catalogGroup) return false;
                if (catalogSswType === 'ssw2' && !meta?.ssw2Available) return false;
                const done = sec.chapters.filter((c) => progress.completedLessonIds.includes(c.id)).length;
                if (catalogStatus === 'unstarted' && done > 0) return false;
                if (catalogStatus === 'in_progress' && (done === 0 || done >= sec.chapters.length)) return false;
                if (catalogStatus === 'completed' && done < sec.chapters.length) return false;
                if (!q) return true;
                return (
                  sec.name.toLowerCase().includes(q) ||
                  sec.japaneseName.toLowerCase().includes(q) ||
                  sec.romajiName.toLowerCase().includes(q) ||
                  sec.tagline.toLowerCase().includes(q)
                );
              });

              return (
                <div className="space-y-4">
                  {/* Catalog Filters */}
                  <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
                    <div className="flex flex-col md:flex-row gap-3">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={catalogSearch}
                          onChange={(e) => setCatalogSearch(e.target.value)}
                          placeholder="Cari 19 bidang SSW (mis. Kaigo, Konstruksi, Penerbangan, Logistik)..."
                          className="w-full pl-10 pr-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
                        />
                      </div>
                      <select
                        aria-label="Filter Kelompok Bidang"
                        value={catalogGroup}
                        onChange={(e) => setCatalogGroup(e.target.value as SswFieldGroup | 'ALL')}
                        className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
                      >
                        <option value="ALL">Semua Kelompok ({SSW_ALL_SECTORS.length} Bidang)</option>
                        {(Object.keys(SSW_GROUP_LABELS) as SswFieldGroup[]).map((g) => (
                          <option key={g} value={g}>
                            {SSW_GROUP_LABELS[g]}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Filter Tipe SSW"
                        value={catalogSswType}
                        onChange={(e) => setCatalogSswType(e.target.value as 'ALL' | 'ssw1' | 'ssw2')}
                        className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
                      >
                        <option value="ALL">SSW (i) &amp; (ii)</option>
                        <option value="ssw1">SSW (i) Tersedia (19 Bidang)</option>
                        <option value="ssw2">Tersedia Jalur SSW (ii) (10 Bidang)</option>
                      </select>
                      <select
                        aria-label="Filter Status Belajar"
                        value={catalogStatus}
                        onChange={(e) => setCatalogStatus(e.target.value as any)}
                        className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
                      >
                        <option value="ALL">Semua Status</option>
                        <option value="unstarted">Belum Dimulai</option>
                        <option value="in_progress">Sedang Dipelajari</option>
                        <option value="completed">Selesai</option>
                      </select>
                    </div>
                  </div>

                  {filteredSectors.length === 0 ? (
                    <div className="p-8 text-center rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
                      Tidak ada bidang SSW yang cocok dengan filter pencarian.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredSectors.map((sec) => {
                        const Icon = getSectorIcon(sec.id);
                        const meta = SSW_CATALOG_META[sec.id];
                        const done = sec.chapters.filter((c) => progress.completedLessonIds.includes(c.id)).length;
                        const pct = sec.chapters.length > 0 ? Math.round((done / sec.chapters.length) * 100) : 0;
                        const isSelected = sec.id === selectedSectorId;
                        return (
                          <div
                            key={sec.id}
                            className={`p-5 rounded-2xl bg-[var(--bg-card)] border flex flex-col justify-between gap-4 ${
                              isSelected ? 'border-[var(--accent)]' : 'border-[var(--border)]'
                            }`}
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                                  <Icon className="w-4.5 h-4.5" />
                                </div>
                                <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                                  {meta?.ssw2Available ? 'SSW (i) & (ii)' : 'SSW (i)'}
                                  {isSelected ? ' · Aktif' : ''}
                                </span>
                              </div>
                              <div>
                                <span className="text-[11px] font-semibold text-[var(--accent)] block">
                                  {sec.japaneseName}
                                </span>
                                <h3 className="text-sm font-extrabold text-[var(--text-primary)] mt-0.5">{sec.name}</h3>
                                <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">{sec.tagline}</p>
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                                <span>{sec.chapters.length} Bab · {sec.chapters.reduce((s, c) => s + c.keyTerms.length, 0)} Istilah</span>
                                <span className="font-mono font-bold text-[var(--text-primary)]">{pct}%</span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                                <div className="h-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setFieldDetailId(sec.id)}
                                className="flex-1 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                              >
                                Lihat Bidang
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  selectActiveSector(sec.id);
                                  setPrimaryTab('materi');
                                }}
                                className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
                              >
                                Pilih
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            (() => {
              const sec = SSW_ALL_SECTORS.find((s) => s.id === fieldDetailId) || activeSector;
              const meta = SSW_CATALOG_META[sec.id];
              const completeness = computeSswFieldCompleteness(sec);
              const inv = auditSswFieldInventory(sec);
              return (
                <div className="space-y-5">
                  <button
                    type="button"
                    onClick={() => setFieldDetailId(null)}
                    className="px-3.5 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali ke Katalog 19 Bidang</span>
                  </button>

                  <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-xs font-bold text-[var(--accent)]">{sec.japaneseName}</span>
                          <span className="px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border)] text-[10px] font-bold">
                            SSW (i) {meta?.ssw2Available ? '· SSW (ii) Tersedia' : '· Fokus SSW (i)'}
                          </span>
                        </div>
                        <h2 className="text-xl font-black text-[var(--text-primary)]">{sec.name}</h2>
                        <p className="text-xs text-[var(--text-secondary)] mt-1">{sec.overview.workEnvironment}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          selectActiveSector(sec.id);
                          setPrimaryTab('materi');
                        }}
                        className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
                      >
                        Jadikan Bidang Aktif &amp; Belajar
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2">
                        <strong className="text-[var(--text-primary)] block">Tugas Utama Pekerjaan</strong>
                        <ul className="space-y-1 text-[var(--text-secondary)] list-disc pl-4">
                          {sec.overview.mainDuties.map((d) => (
                            <li key={d}>{d}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1.5">
                        <strong className="text-[var(--text-primary)] block">Informasi Ujian &amp; Referensi</strong>
                        <p className="text-[var(--text-secondary)]">Ujian: {sec.overview.technicalExamName}</p>
                        <p className="text-[var(--text-secondary)]">Penyelenggara: {sec.overview.examOrganizer}</p>
                        <p className="text-[var(--text-secondary)]">Kriteria: {sec.overview.passRequirement}</p>
                        <p className="text-[var(--text-muted)] pt-1">
                          Verifikasi Terakhir: {meta?.lastVerifiedDate || '2026-12'} · {meta?.officialAgency}
                        </p>
                      </div>
                    </div>

                    {/* Content Completeness & Inventory Audit Tracker */}
                    <div className="pt-2 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-xs font-black text-[var(--text-primary)] block">
                          Audit Kurikulum &amp; Kelengkapan Materi Bidang
                        </strong>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                            inv.overallStatus === 'Complete'
                              ? 'bg-[var(--success)]/15 text-[var(--success)] border-[var(--success)]/30'
                              : 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/30'
                          }`}
                        >
                          Status Audit: {inv.overallStatus} · {inv.levelsCovered}/4 Level Kurikulum
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                        {completeness.map((row) => (
                          <div key={row.component} className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[11px]">
                            <span className="text-[var(--text-muted)] block truncate">{row.component}</span>
                            <strong className="text-[var(--accent)] block mt-0.5">{row.status}</strong>
                            <span className="text-[10px] text-[var(--text-secondary)]">{row.detail}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <SswVisualLearning sector={sec} />

                  {/* Direktori Sumber Belajar Resmi & Lisensi Bidang */}
                  {(() => {
                    const fieldRes = getFieldSpecificResources(sec.id);
                    return (
                      <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-black text-[var(--text-primary)]">
                              Sumber Resmi &amp; Buku Teks Bidang ({fieldRes.length})
                            </h3>
                            <p className="text-xs text-[var(--text-secondary)]">
                              Tautan terverifikasi ke kementerian Jepang, lembaga ujian, dan portal resmi.
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          {fieldRes.map((res) => (
                            <div key={res.id} className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    res.verificationStatus === 'VERIFIED OFFICIAL'
                                      ? 'bg-[var(--success-bg)] text-[var(--success)]'
                                      : res.verificationStatus === 'NOT FOUND'
                                      ? 'bg-[var(--warning-bg)] text-[var(--warning)]'
                                      : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                  }`}
                                >
                                  {res.verificationStatus}
                                </span>
                                <span className="text-[10px] text-[var(--text-muted)]">{res.language}</span>
                              </div>
                              <strong className="text-[var(--text-primary)] block">{res.title}</strong>
                              <p className="text-[11px] text-[var(--text-secondary)]">{res.organization} · {res.notes}</p>
                              <div className="flex items-center justify-between pt-1">
                                <span className="text-[10px] text-[var(--text-muted)] truncate">{res.licenseInfo}</span>
                                {res.verificationStatus !== 'NOT FOUND' && (
                                  <a
                                    href={res.originalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[11px] font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1 shrink-0"
                                  >
                                    <span>Buka</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* ── 3. MATERI BELAJAR (5 SUB-BAGIAN TERSTRUKTUR) ── */}
      {primaryTab === 'materi' && (
        <div className="space-y-5 animate-fade-in">
          {activeChapterId ? (
            (() => {
              const chIdx = activeSector.chapters.findIndex((c) => c.id === activeChapterId);
              const ch = activeSector.chapters[chIdx];
              if (!ch) return null;
              const isDone = progress.completedLessonIds.includes(ch.id);
              const prevCh = chIdx > 0 ? activeSector.chapters[chIdx - 1] : null;
              const nextCh = chIdx < activeSector.chapters.length - 1 ? activeSector.chapters[chIdx + 1] : null;

              return (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveChapterId(null)}
                      className="px-3.5 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Kembali ke Daftar Materi</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleChapterCompleted(ch.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
                        isDone
                          ? 'bg-[var(--success)]/20 text-[var(--success)] border border-[var(--success)]/40'
                          : 'bg-[var(--accent)] text-[#10151C]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isDone ? 'Selesai Dipelajari' : 'Tandai Selesai'}</span>
                    </button>
                  </div>

                  <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] font-black">
                          {SSW_CURRICULUM_LEVEL_META[getChapterCurriculumLevel(ch)].shortLabel} · {SSW_CURRICULUM_LEVEL_META[getChapterCurriculumLevel(ch)].label}
                        </span>
                        <span className="text-xs font-bold text-[var(--accent)]">{ch.japaneseTitle}</span>
                      </div>
                      <h2 className="text-xl font-black text-[var(--text-primary)]">{ch.title}</h2>
                      <p className="text-xs text-[var(--text-muted)] mt-1">
                        Sumber: {ch.officialReference.agency} · {ch.officialReference.documentTitle}
                      </p>
                    </div>
                    <div className="text-[15px] leading-[1.7] text-[var(--text-primary)]">
                      <SswContentRenderer content={ch.contentExplanation} />
                    </div>
                    <SswVisualLearning sector={activeSector} chapter={ch} />
                    {ch.grammarNotes && ch.grammarNotes.length > 0 && (
                      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3 text-xs">
                        <strong className="text-[var(--accent)] block">Pola Tata Bahasa &amp; Ekspresi Kerja</strong>
                        <div className="space-y-2.5">
                          {ch.grammarNotes.map((gn) => (
                            <div key={gn.pattern} className="p-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-black text-[var(--text-primary)]">{gn.pattern}</span>
                                <span className="text-[11px] font-semibold text-[var(--accent)]">{gn.meaning}</span>
                              </div>
                              <div className="flex items-center justify-between gap-2 pt-1">
                                <p className="text-[var(--text-primary)]">
                                  <FuriganaText text={gn.exampleJp} />
                                </p>
                                <button
                                  type="button"
                                  onClick={() => speakJapanese(gn.exampleJp)}
                                  className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--accent)] cursor-pointer shrink-0"
                                  title="Putar audio contoh kalimat"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <p className="text-[11px] text-[var(--text-secondary)]">{gn.exampleId}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {ch.importantPoints.length > 0 && (
                      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1.5 text-xs">
                        <strong className="text-[var(--text-primary)] block">Poin Penting:</strong>
                        <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                          {ch.importantPoints.map((pt) => (
                            <li key={pt}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {ch.commonMistakes && ch.commonMistakes.length > 0 && (
                      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1.5 text-xs">
                        <strong className="text-[var(--text-primary)] block">Kesalahan Umum yang Harus Dihindari:</strong>
                        <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                          {ch.commonMistakes.map((cm) => (
                            <li key={cm}>{cm}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {ch.workplaceCaseStudy && (
                      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2.5 text-xs">
                        <strong className="text-[var(--accent)] block">Situasi Kerja: {ch.workplaceCaseStudy.title}</strong>
                        <p className="text-[var(--text-secondary)]">{ch.workplaceCaseStudy.scenario}</p>
                        {ch.workplaceCaseStudy.dialogue && ch.workplaceCaseStudy.dialogue.length > 0 && (
                          <div className="space-y-2 pt-1">
                            {ch.workplaceCaseStudy.dialogue.map((dl, dlIdx) => (
                              <div key={`${dl.speaker}-${dlIdx}`} className="p-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-[var(--accent)]">
                                    {dl.speaker} <span className="text-[var(--text-muted)] font-normal">({dl.role})</span>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => speakJapanese(dl.kana || dl.japanese)}
                                    className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--accent)] cursor-pointer shrink-0"
                                    title="Putar dialog"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <p className="text-sm font-bold text-[var(--text-primary)]">
                                  <FuriganaText text={dl.japanese} />
                                </p>
                                <p className="text-[11px] text-[var(--text-muted)]">{dl.kana}</p>
                                <p className="text-[11px] text-[var(--text-secondary)]">{dl.indonesian}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        <p className="text-[var(--text-primary)] font-semibold">Intisari: {ch.workplaceCaseStudy.takeaway}</p>
                      </div>
                    )}

                    {/* Video Pembelajaran & Materi Pendamping Orisinal ZENORA */}
                    {(() => {
                      const chapterVideos = getVideosForChapter(activeSector.id, ch.id);
                      if (chapterVideos.length === 0) return null;
                      return (
                        <div className="pt-2 space-y-3 border-t border-[var(--border)]">
                          <h3 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
                            <Video className="w-4 h-4 text-[var(--accent)]" />
                            <span>Video Referensi &amp; Materi Pendamping</span>
                          </h3>
                          {chapterVideos.map((vid) => {
                            const srcMeta = getSourceMetaById(vid.sourceRefId);
                            const isVidDone = (progress.completedVideoIds || []).includes(vid.id);
                            return (
                              <div key={vid.id} className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3 text-xs">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] font-bold">
                                        {srcMeta?.originType === 'ssw_mandiri_reference'
                                          ? 'Referensi SSW Mandiri'
                                          : srcMeta?.originType === 'official_government'
                                          ? 'Resmi Pemerintah Jepang'
                                          : 'Materi Orisinal ZENORA'}
                                      </span>
                                      {srcMeta?.accessStatus === 'requires_login_or_permission' && (
                                        <span className="px-2 py-0.5 rounded bg-[var(--warning-bg)] text-[var(--warning)] text-[10px] font-bold">
                                          Tautan Eksternal · Perlu Login Sumber
                                        </span>
                                      )}
                                    </div>
                                    <h4 className="text-sm font-bold text-[var(--text-primary)]">{vid.title}</h4>
                                    <p className="text-[var(--text-secondary)]">{vid.description}</p>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    <a
                                      href={vid.externalUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--accent)] text-[var(--text-primary)] font-bold inline-flex items-center gap-1"
                                    >
                                      <span>Buka Sumber Asli</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => toggleVideoCompleted(vid.id)}
                                      className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer ${
                                        isVidDone
                                          ? 'bg-[var(--success-bg)] text-[var(--success)] border border-[var(--success-border)]'
                                          : 'bg-[var(--accent)] text-[#10151C]'
                                      }`}
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>{isVidDone ? 'Video Selesai' : 'Tandai Selesai'}</span>
                                    </button>
                                  </div>
                                </div>

                                {srcMeta && (
                                  <p className="text-[11px] text-[var(--text-muted)]">
                                    Atribusi: {srcMeta.attribution} · Dicek {srcMeta.checkedDate} — {srcMeta.accessNote}
                                  </p>
                                )}

                                <div className="p-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] space-y-2">
                                  <strong className="text-[var(--accent)] block">Materi Pendamping Orisinal ZENORA</strong>
                                  <p className="text-[var(--text-secondary)] leading-relaxed">{vid.companionStudy.topicIntro}</p>
                                  <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                                    {vid.companionStudy.keyConcepts.map((kc) => (
                                      <li key={kc}>{kc}</li>
                                    ))}
                                  </ul>
                                  <p className="text-[var(--text-primary)] font-semibold">Rangkuman: {vid.companionStudy.summary}</p>
                                </div>

                                {vid.postWatchQuestions.length > 0 && (
                                  <div className="space-y-2">
                                    <strong className="text-[var(--text-primary)] block">Latihan Setelah Menonton (Orisinal ZENORA):</strong>
                                    {vid.postWatchQuestions.map((vq) => {
                                      const picked = videoQuizAnswers[vq.id];
                                      const answered = typeof picked === 'number';
                                      return (
                                        <div key={vq.id} className="p-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] space-y-2">
                                          <p className="font-bold text-[var(--text-primary)]">{vq.questionText}</p>
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                            {vq.options.map((opt, optIdx) => {
                                              const isSelected = picked === optIdx;
                                              const isRight = optIdx === vq.correctAnswerIndex;
                                              return (
                                                <button
                                                  key={opt}
                                                  type="button"
                                                  onClick={() => {
                                                    sound.playClick();
                                                    setVideoQuizAnswers((prev) => ({ ...prev, [vq.id]: optIdx }));
                                                  }}
                                                  className={`p-2 rounded-lg border text-left text-[11px] cursor-pointer transition-colors ${
                                                    answered && isRight
                                                      ? 'bg-[var(--success-bg)] border-[var(--success)] text-[var(--success)] font-bold'
                                                      : answered && isSelected && !isRight
                                                      ? 'bg-[var(--destructive-bg)] border-[var(--destructive)] text-[var(--destructive)]'
                                                      : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                                                  }`}
                                                >
                                                  {opt}
                                                </button>
                                              );
                                            })}
                                          </div>
                                          {answered && (
                                            <p className="text-[11px] text-[var(--text-secondary)]">
                                              Pembahasan: {vq.explanation}
                                            </p>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      disabled={!prevCh}
                      onClick={() => prevCh && openChapter(prevCh)}
                      className="px-4 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                    >
                      ← Bab Sebelumnya
                    </button>
                    <button
                      type="button"
                      disabled={!nextCh}
                      onClick={() => nextCh && openChapter(nextCh)}
                      className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black disabled:opacity-40 cursor-pointer"
                    >
                      Bab Berikutnya →
                    </button>
                  </div>
                </div>
              );
            })()
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-2">
                <div className="flex flex-wrap gap-4">
                {(
                  [
                    { id: 'bahasa', label: 'Bahasa Jepang Kerja', icon: MessageSquare },
                    { id: 'kosakata', label: `Kosakata Bidang (${sectorVocab.length})`, icon: Languages },
                    { id: 'teknis', label: 'Pengetahuan Teknis', icon: Layers },
                    { id: 'keselamatan', label: 'Keselamatan Kerja (K3)', icon: ShieldCheck },
                    { id: 'situasi', label: 'Situasi Kerja', icon: Compass },
                  ] as const
                ).map((sub) => {
                  const Icon = sub.icon;
                  const active = materialSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setMaterialSubTab(sub.id)}
                      className={`pb-1.5 text-xs font-semibold border-b-2 inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--accent)] text-[var(--text-primary)]'
                          : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${active ? 'text-[var(--accent)]' : ''}`} />
                      <span>{sub.label}</span>
                    </button>
                  );
                })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowResourcePanel((v) => !v);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{showResourcePanel ? 'Tutup Sumber & Irodori' : 'Sumber Resmi & Irodori'}</span>
                </button>
              </div>

              {showResourcePanel && (() => {
                const fieldAndFoundation = getResourcesForField(activeSector.id);
                const summary = getResourceVerificationSummary();
                return (
                  <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-black text-[var(--text-primary)]">
                          Direktori Sumber Belajar ({activeSector.name} &amp; Pondasi Irodori)
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)]">
                          Cakupan pustaka global: {summary.totalResources} sumber teraudit di {summary.fieldsCovered}/19 bidang SSW.
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                      {fieldAndFoundation.map((res) => (
                        <div key={res.id} className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  res.verificationStatus === 'VERIFIED OFFICIAL'
                                    ? 'bg-[var(--success-bg)] text-[var(--success)]'
                                    : res.verificationStatus === 'NOT FOUND'
                                    ? 'bg-[var(--warning-bg)] text-[var(--warning)]'
                                    : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                }`}
                              >
                                {res.verificationStatus}
                              </span>
                              <span className="text-[10px] text-[var(--text-muted)]">{res.language}</span>
                            </div>
                            <strong className="text-[var(--text-primary)] block">{res.title}</strong>
                            <p className="text-[11px] text-[var(--text-secondary)]">{res.organization}</p>
                            <p className="text-[11px] text-[var(--text-muted)]">{res.notes}</p>
                          </div>
                          {res.verificationStatus !== 'NOT FOUND' && (
                            <a
                              href={res.originalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1 w-fit"
                            >
                              <span>Buka Sumber Resmi</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {materialSubTab === 'kosakata' ? (
                <div className="space-y-4">
                  <div className="relative max-w-md">
                    <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={vocabSearch}
                      onChange={(e) => setVocabSearch(e.target.value)}
                      placeholder="Cari kosakata kerja, kana, arti..."
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredVocab.map((v, idx) => (
                      <div key={`${v.japanese}-${idx}`} className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-lg font-black text-[var(--text-primary)]">
                              <FuriganaText text={v.japanese} />
                            </p>
                            <p className="text-xs text-[var(--accent)] font-semibold">{v.kana} · {v.romaji}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => speakJapanese(v.kana)}
                            className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--accent)] cursor-pointer"
                            title="Putar audio"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs font-bold text-[var(--text-primary)]">{v.indonesian}</p>
                        {v.note && (
                          <p className="text-[11px] text-[var(--text-secondary)] border-t border-[var(--border)] pt-2">
                            {v.note}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            enqueueSmartReviewItem({
                              sourceType: 'vocabulary',
                              sourceId: `ssw-${activeSector.id}-${v.japanese}`,
                              prompt: v.japanese,
                              reading: v.kana,
                              meaningId: v.indonesian,
                              hint: `${activeSector.name} · ${v.chapterTitle}`,
                              level: 'N4',
                            });
                            showToast(`"${v.japanese}" ditambahkan ke Smart Review`, 'success');
                          }}
                          className="text-[11px] font-bold text-[var(--accent)] hover:underline cursor-pointer"
                        >
                          + Tambah ke Smart Review
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCurriculumLevelFilter('ALL')}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        curriculumLevelFilter === 'ALL'
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                          : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'
                      }`}
                    >
                      Semua Level
                    </button>
                    {(['level_1_foundation', 'level_2_basic', 'level_3_technical', 'level_4_exam'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setCurriculumLevelFilter(lvl)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          curriculumLevelFilter === lvl
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                            : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {SSW_CURRICULUM_LEVEL_META[lvl].shortLabel} · {SSW_CURRICULUM_LEVEL_META[lvl].label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeSector.chapters
                      .filter((ch) => {
                        if (curriculumLevelFilter !== 'ALL' && getChapterCurriculumLevel(ch) !== curriculumLevelFilter) {
                          return false;
                        }
                        if (materialSubTab === 'bahasa') return ch.category === 'pengenalan' || ch.category === 'komunikasi' || ch.category === 'kosakata';
                        if (materialSubTab === 'teknis') return ch.category === 'keterampilan' || ch.category === 'persiapan_ujian';
                        if (materialSubTab === 'keselamatan') return ch.category === 'keterampilan';
                        return Boolean(ch.workplaceCaseStudy);
                      })
                      .map((ch) => {
                        const isDone = progress.completedLessonIds.includes(ch.id);
                        const chLevel = SSW_CURRICULUM_LEVEL_META[getChapterCurriculumLevel(ch)];
                        return (
                          <div key={ch.id} className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col justify-between gap-3">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-[var(--accent)]">
                                  {chLevel.shortLabel} · Bab {ch.chapterNumber} · ~{ch.estimatedMinutes} mnt
                                </span>
                                {isDone && (
                                  <span className="text-[var(--success)] font-bold inline-flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
                                  </span>
                                )}
                              </div>
                              <h3 className="text-sm font-black text-[var(--text-primary)]">{ch.title}</h3>
                              <p className="text-xs text-[var(--text-secondary)]">{ch.summary}</p>
                              <p className="text-[10px] text-[var(--text-muted)]">
                                Sumber: {ch.officialReference.agency} ({ch.officialReference.source})
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => openChapter(ch)}
                              className="w-full py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold hover:brightness-110 cursor-pointer"
                            >
                              Buka Pelajaran
                            </button>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── 4. ASSESSMENT & EXAMS (LATIHAN TERARAH + SIMULASI UJIAN) ── */}
      {(primaryTab === 'latihan' || primaryTab === 'simulasi') && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] w-fit">
            <button
              type="button"
              onClick={() => {
                setPrimaryTab('latihan');
                setAssessmentSubMode('practice');
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                primaryTab === 'latihan' && assessmentSubMode === 'practice'
                  ? 'bg-[var(--accent)] text-[#10151C]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Latihan Terarah
            </button>
            <button
              type="button"
              onClick={() => {
                setPrimaryTab('latihan');
                setAssessmentSubMode('exam');
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                primaryTab === 'simulasi' || assessmentSubMode === 'exam'
                  ? 'bg-[var(--accent)] text-[#10151C]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Simulasi Ujian Bidang
            </button>
          </div>

          {primaryTab === 'latihan' && assessmentSubMode === 'practice' && (
            <>
          {!practiceActive ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {(
                  [
                    { id: 'language', title: 'Latihan Bahasa', desc: 'Kosakata kerja, ungkapan & komunikasi.' },
                    { id: 'technical', title: 'Latihan Pengetahuan', desc: 'Prosedur, istilah & konsep teknis bidang.' },
                    { id: 'safety', title: 'Latihan Keselamatan', desc: 'Risiko K3, tanda peringatan & darurat.' },
                    { id: 'mixed', title: 'Latihan Campuran', desc: 'Gabungan seluruh kategori bidang.' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setPracticeCategory(cat.id)}
                    className={`p-4 rounded-2xl border text-left cursor-pointer space-y-1 ${
                      practiceCategory === cat.id
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                        : 'bg-[var(--bg-card)] border-[var(--border)]'
                    }`}
                  >
                    <p className="text-xs font-black text-[var(--text-primary)]">{cat.title}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{cat.desc}</p>
                  </button>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <label className="text-xs space-y-1">
                  <span className="font-bold text-[var(--text-secondary)] block">Mode Latihan</span>
                  <select
                    value={practiceMode}
                    onChange={(e) => setPracticeMode(e.target.value as SswPracticeMode)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] font-bold"
                  >
                    <option value="guided">Guided Practice</option>
                    <option value="standard">Standard Practice</option>
                    <option value="challenge">Challenge Practice</option>
                    <option value="mixed">Mixed Practice</option>
                  </select>
                </label>

                <label className="text-xs space-y-1">
                  <span className="font-bold text-[var(--text-secondary)] block">
                    Jumlah Soal (Tersedia: {availablePracticePool.length})
                  </span>
                  <select
                    value={practiceCount}
                    onChange={(e) => setPracticeCount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] font-bold"
                  >
                    {[5, 10, 15].map((n) => (
                      <option key={n} value={n}>
                        {Math.min(n, availablePracticePool.length)} Soal
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={startPracticeSession}
                  className="py-2.5 px-4 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Mulai Latihan</span>
                </button>
              </div>
            </div>
          ) : (
            (() => {
              const q = practiceQuestions[practiceIdx];
              if (!q) return null;
              const picked = practiceAnswers[q.id];
              const isGuidedFeedback = practiceMode === 'guided' && picked !== undefined;
              return (
                <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-5 max-w-3xl mx-auto">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--accent)]">
                      {activeSector.name} · Soal {practiceIdx + 1} / {practiceQuestions.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPracticeActive(false)}
                      className="px-3 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-secondary)] cursor-pointer"
                    >
                      Keluar
                    </button>
                  </div>

                  {q.situation && (
                    <p className="text-xs text-[var(--text-secondary)] p-3 rounded-xl bg-[var(--bg-elevated)]">
                      {q.situation}
                    </p>
                  )}
                  <p className="text-base font-bold text-[var(--text-primary)]">{q.questionText}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, idx) => {
                      const chosen = picked === idx;
                      let cls = 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)]';
                      if (practiceSubmitted || isGuidedFeedback) {
                        if (idx === q.correctAnswerIndex) cls = 'bg-[var(--success)]/15 border-[var(--success)] text-[var(--success)]';
                        else if (chosen) cls = 'bg-[var(--destructive)]/15 border-[var(--destructive)] text-[var(--destructive)]';
                      } else if (chosen) {
                        cls = 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={practiceSubmitted || isGuidedFeedback}
                          onClick={() => {
                            sound.playClick();
                            setPracticeAnswers((prev) => ({ ...prev, [q.id]: idx }));
                          }}
                          className={`p-3.5 rounded-xl border text-xs font-bold text-left cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {(practiceSubmitted || isGuidedFeedback) && (
                    <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)] block mb-1">Pembahasan:</strong>
                      {q.explanation}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      disabled={practiceIdx === 0}
                      onClick={() => setPracticeIdx((i) => Math.max(0, i - 1))}
                      className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Sebelumnya
                    </button>
                    {practiceIdx + 1 < practiceQuestions.length ? (
                      <button
                        type="button"
                        onClick={() => setPracticeIdx((i) => i + 1)}
                        className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
                      >
                        Berikutnya
                      </button>
                    ) : !practiceSubmitted ? (
                      <button
                        type="button"
                        onClick={finishPracticeSession}
                        className="px-5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
                      >
                        Selesaikan &amp; Nilai
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPracticeActive(false)}
                        className="px-5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
                      >
                        Selesai
                      </button>
                    )}
                  </div>
                </div>
              );
            })()
          )}
            </>
          )}

          {(primaryTab === 'simulasi' || assessmentSubMode === 'exam') && (
            <>
          {!simActive ? (
            <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] font-bold">
                    Blueprint Ujian Bidang · {activeSector.name}
                  </span>
                  <h2 className="text-lg font-black text-[var(--text-primary)]">{blueprint.examName}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Penyelenggara Resmi: {blueprint.organizer} · Bahasa: {blueprint.languageOptions}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startSimulation}
                  className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Mulai Simulasi ({activeSector.examSimulation.questions.length} Soal · {blueprint.simulationDurationMinutes} mnt)</span>
                </button>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-secondary)] space-y-1">
                <p><strong className="text-[var(--text-primary)]">Kriteria Resmi:</strong> {blueprint.officialPassNote}</p>
                <p><strong className="text-[var(--text-primary)]">Catatan:</strong> Simulasi ini adalah latihan persiapan internal ZENORA berdasarkan contoh soal terkurasi, bukan ujian sertifikasi resmi Prometric/penyelenggara.</p>
              </div>
            </div>
          ) : (
            (() => {
              const qs = activeSector.examSimulation.questions;
              const q = qs[simIdx];
              if (!q) return null;
              const mm = String(Math.floor(simRemainingSec / 60)).padStart(2, '0');
              const ss = String(simRemainingSec % 60).padStart(2, '0');
              const correctCount = qs.filter((item: SswQuizQuestion) => simAnswers[item.id] === item.correctAnswerIndex).length;

              if (simSubmitted) {
                const acc = qs.length > 0 ? Math.round((correctCount / qs.length) * 100) : 0;
                return (
                  <div className="space-y-4">
                    <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
                      <h2 className="text-lg font-black text-[var(--text-primary)]">Hasil Simulasi · {activeSector.name}</h2>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Benar: <strong className="text-[var(--accent)]">{correctCount}/{qs.length}</strong> ({acc}%) · Bukan klaim kelulusan resmi.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSimActive(false)}
                        className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
                      >
                        Kembali ke Blueprint Simulasi
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {qs.map((item, i) => (
                        <div key={item.id} className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-xs space-y-1">
                          <div className="flex items-center justify-between font-bold">
                            <span>Soal {i + 1}: {item.questionText}</span>
                            {simAnswers[item.id] === item.correctAnswerIndex ? (
                              <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-[var(--destructive)] shrink-0" />
                            )}
                          </div>
                          <p className="text-[var(--success)]">Kunci: {item.options[item.correctAnswerIndex]}</p>
                          <p className="text-[var(--text-secondary)]">{item.explanation}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[var(--accent)]">
                      Simulasi {activeSector.name} · Soal {simIdx + 1}/{qs.length}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-[var(--text-primary)] inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[var(--accent)]" /> {mm}:{ss}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSimFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                          simFlagged[q.id] ? 'bg-[var(--warning)]/20 border-[var(--warning)] text-[var(--warning)]' : 'bg-[var(--bg-elevated)] border-[var(--border)]'
                        }`}
                      >
                        <Flag className="w-3 h-3" /> Tandai
                      </button>
                    </div>
                  </div>

                  <p className="text-base font-bold text-[var(--text-primary)]">{q.questionText}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSimAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                        className={`p-3.5 rounded-xl border text-xs font-bold text-left cursor-pointer ${
                          simAnswers[q.id] === idx
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
                            : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      disabled={simIdx === 0}
                      onClick={() => setSimIdx((i) => Math.max(0, i - 1))}
                      className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Sebelumnya
                    </button>
                    {simIdx + 1 < qs.length ? (
                      <button
                        type="button"
                        onClick={() => setSimIdx((i) => i + 1)}
                        className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
                      >
                        Berikutnya
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSimConfirmOpen(true)}
                        className="px-5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
                      >
                        Kumpulkan Ujian
                      </button>
                    )}
                  </div>

                  {simConfirmOpen && (
                    <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--accent)]/40 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span>Konfirmasi: akhiri simulasi dan lihat hasil &amp; pembahasan?</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setSimConfirmOpen(false)}
                          className="px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={finishSimulation}
                          className="px-3.5 py-1.5 rounded-lg bg-[var(--accent)] text-[#10151C] font-black cursor-pointer"
                        >
                          Ya, Kumpulkan
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()
          )}
            </>
          )}
        </div>
      )}

      {/* ── 6. PROGRES & EVALUASI SSW ── */}
      {primaryTab === 'evaluasi' && (
        <div className="space-y-5 animate-fade-in">
          <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
            <h2 className="text-base font-black text-[var(--text-primary)]">
              Analisis Topik · {activeSector.name}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Topik dengan percobaan &lt; 3 soal ditandai sebagai &ldquo;Not Yet Assessed&rdquo; agar evaluasi tetap akurat.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {topicEvaluations.map((ev) => (
                <div key={ev.topicKey} className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">{ev.label}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {ev.attempts > 0 ? `${ev.correct}/${ev.attempts} benar` : 'Belum ada percobaan'}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      ev.tier === 'Strong'
                        ? 'bg-[var(--success)]/15 text-[var(--success)]'
                        : ev.tier === 'Developing'
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : ev.tier === 'Needs Improvement'
                        ? 'bg-[var(--warning)]/15 text-[var(--warning)]'
                        : 'bg-[var(--bg-card)] text-[var(--text-muted)]'
                    }`}
                  >
                    {ev.tier}
                    {ev.accuracy !== null ? ` (${ev.accuracy}%)` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
            <h3 className="text-sm font-black text-[var(--text-primary)]">
              Riwayat Simulasi SSW ({ecoState.simulationHistory.length})
            </h3>
            {ecoState.simulationHistory.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">Belum ada riwayat simulasi ujian SSW tersimpan.</p>
            ) : (
              <div className="space-y-2">
                {ecoState.simulationHistory.map((sim) => (
                  <div key={sim.id} className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[var(--text-primary)]">{sim.title}</span>
                    <span className="text-[var(--accent)] font-bold">{sim.score}/{sim.total} ({sim.accuracy}%)</span>
                    <span className="text-[var(--text-muted)]">{sim.date.slice(0, 10)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
