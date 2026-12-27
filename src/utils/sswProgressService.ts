import { SswCategoryType, SswQuizQuestion, SswSectorData, SswSectorId, SswUserProgress } from '../types/ssw';
import { getSmartReviewStats, loadSmartReviewStore } from './smartReviewService';

export type SswPracticeCategory = 'language' | 'technical' | 'safety' | 'mixed';
export type SswPracticeMode = 'guided' | 'standard' | 'challenge' | 'mixed';

export interface SswPracticeSessionRecord {
  id: string;
  date: string;
  sectorId: SswSectorId;
  category: SswPracticeCategory;
  mode: SswPracticeMode;
  score: number;
  total: number;
  accuracy: number;
  durationSeconds: number;
}

export interface SswSimulationRecord {
  id: string;
  date: string;
  sectorId: SswSectorId;
  title: string;
  score: number;
  total: number;
  accuracy: number;
  durationSeconds: number;
  passedNote: string;
  topicBreakdown: Array<{
    topic: string;
    correct: number;
    total: number;
  }>;
}

export interface SswTopicMetric {
  attempts: number;
  correct: number;
}

export interface SswEcosystemState {
  lastActiveChapterId?: string;
  practiceHistory: SswPracticeSessionRecord[];
  simulationHistory: SswSimulationRecord[];
  topicStats: Record<string, SswTopicMetric>;
}

const SSW_PROGRESS_KEY = 'zenora_ssw_progress_v1';
const SSW_ECOSYSTEM_KEY = 'zenora_ssw_ecosystem_v1';

export const MIN_SSW_SAMPLE_FOR_EVAL = 3;

export function loadSswProgress(): SswUserProgress {
  if (typeof window === 'undefined') {
    return { completedLessonIds: [], lastActiveSectorId: 'kaigo', quizScores: {} };
  }
  try {
    const raw = localStorage.getItem(SSW_PROGRESS_KEY);
    if (raw) return JSON.parse(raw) as SswUserProgress;
  } catch {
    // Ignore parse errors
  }
  return {
    completedLessonIds: [],
    lastActiveSectorId: 'kaigo',
    quizScores: {},
  };
}

export function saveSswProgress(progress: SswUserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SSW_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors
  }
}

export function loadSswEcosystemState(): SswEcosystemState {
  if (typeof window === 'undefined') {
    return { practiceHistory: [], simulationHistory: [], topicStats: {} };
  }
  try {
    const raw = localStorage.getItem(SSW_ECOSYSTEM_KEY);
    if (!raw) return { practiceHistory: [], simulationHistory: [], topicStats: {} };
    const parsed = JSON.parse(raw) as Partial<SswEcosystemState>;
    return {
      lastActiveChapterId: parsed.lastActiveChapterId,
      practiceHistory: Array.isArray(parsed.practiceHistory) ? parsed.practiceHistory : [],
      simulationHistory: Array.isArray(parsed.simulationHistory) ? parsed.simulationHistory : [],
      topicStats: parsed.topicStats && typeof parsed.topicStats === 'object' ? parsed.topicStats : {},
    };
  } catch {
    return { practiceHistory: [], simulationHistory: [], topicStats: {} };
  }
}

export function saveSswEcosystemState(state: SswEcosystemState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SSW_ECOSYSTEM_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function recordSswPracticeSession(
  record: SswPracticeSessionRecord,
  topicKey: string
): SswEcosystemState {
  const prev = loadSswEcosystemState();
  const prevTopic = prev.topicStats[topicKey] || { attempts: 0, correct: 0 };
  const next: SswEcosystemState = {
    ...prev,
    practiceHistory: [record, ...prev.practiceHistory].slice(0, 30),
    topicStats: {
      ...prev.topicStats,
      [topicKey]: {
        attempts: prevTopic.attempts + record.total,
        correct: prevTopic.correct + record.score,
      },
    },
  };
  saveSswEcosystemState(next);
  return next;
}

export function recordSswSimulation(record: SswSimulationRecord): SswEcosystemState {
  const prev = loadSswEcosystemState();
  const next: SswEcosystemState = {
    ...prev,
    simulationHistory: [record, ...prev.simulationHistory].slice(0, 20),
  };
  saveSswEcosystemState(next);
  return next;
}

export interface SswExamBlueprint {
  sectorId: SswSectorId;
  examName: string;
  organizer: string;
  officialPassNote: string;
  languageOptions: string;
  simulationDurationMinutes: number;
  isPracticeApproximation: boolean;
}

export function getSswExamBlueprint(sector: SswSectorData): SswExamBlueprint {
  return {
    sectorId: sector.id,
    examName: sector.overview.technicalExamName,
    organizer: sector.overview.examOrganizer,
    officialPassNote: sector.overview.passRequirement,
    languageOptions: sector.id === 'kaigo' ? 'Jepang / Bahasa Indonesia (sesuai jadwal Prometric)' : 'Jepang (dengan furigana / sesuai ketentuan penyelenggara)',
    simulationDurationMinutes: sector.examSimulation.timeMinutes || Math.max(10, sector.examSimulation.questions.length * 2),
    isPracticeApproximation: true,
  };
}

export function buildSswPracticeQuestions(
  sector: SswSectorData,
  category: SswPracticeCategory,
  maxCount: number
): Array<SswQuizQuestion & { sourceCategory: SswCategoryType }> {
  const categoryMap: Record<SswPracticeCategory, SswCategoryType[]> = {
    language: ['pengenalan', 'kosakata', 'komunikasi'],
    technical: ['keterampilan', 'persiapan_ujian'],
    safety: ['keterampilan'],
    mixed: ['pengenalan', 'kosakata', 'komunikasi', 'keterampilan', 'persiapan_ujian'],
  };

  const allowed = new Set(categoryMap[category]);
  const pool: Array<SswQuizQuestion & { sourceCategory: SswCategoryType }> = [];
  const seen = new Set<string>();

  for (const ch of sector.chapters) {
    if (!allowed.has(ch.category)) continue;
    for (const q of ch.practiceQuestions) {
      if (seen.has(q.id)) continue;
      seen.add(q.id);
      pool.push({ ...q, sourceCategory: ch.category });
    }
  }

  if (category === 'mixed' || category === 'technical') {
    for (const q of sector.examSimulation.questions) {
      if (seen.has(q.id)) continue;
      seen.add(q.id);
      pool.push({ ...q, sourceCategory: 'persiapan_ujian' });
    }
  }

  return pool.slice(0, maxCount);
}

export interface SswTopicEvaluation {
  topicKey: string;
  label: string;
  attempts: number;
  correct: number;
  accuracy: number | null;
  tier: 'Strong' | 'Developing' | 'Needs Improvement' | 'Not Yet Assessed';
}

export function evaluateSswTopics(
  sectorId: SswSectorId,
  eco: SswEcosystemState
): SswTopicEvaluation[] {
  const defs: Array<{ key: string; label: string }> = [
    { key: `${sectorId}:language`, label: 'Bahasa Jepang Kerja & Kosakata' },
    { key: `${sectorId}:technical`, label: 'Pengetahuan Teknis Bidang' },
    { key: `${sectorId}:safety`, label: 'Keselamatan Kerja (K3)' },
    { key: `${sectorId}:mixed`, label: 'Latihan Campuran' },
  ];

  return defs.map((d) => {
    const stat = eco.topicStats[d.key];
    if (!stat || stat.attempts < MIN_SSW_SAMPLE_FOR_EVAL) {
      return {
        topicKey: d.key,
        label: d.label,
        attempts: stat?.attempts || 0,
        correct: stat?.correct || 0,
        accuracy: null,
        tier: 'Not Yet Assessed',
      };
    }
    const accuracy = Math.round((stat.correct / stat.attempts) * 100);
    const tier: SswTopicEvaluation['tier'] =
      accuracy >= 80 ? 'Strong' : accuracy >= 60 ? 'Developing' : 'Needs Improvement';
    return {
      topicKey: d.key,
      label: d.label,
      attempts: stat.attempts,
      correct: stat.correct,
      accuracy,
      tier,
    };
  });
}

export interface SswRecommendation {
  id: string;
  title: string;
  reason: string;
  targetSection: 'materi' | 'latihan' | 'simulasi';
  ctaLabel: string;
}

export function computeSswRecommendations(
  sector: SswSectorData,
  progress: SswUserProgress,
  eco: SswEcosystemState
): SswRecommendation[] {
  const recs: SswRecommendation[] = [];
  const nextChapter = sector.chapters.find((c) => !progress.completedLessonIds.includes(c.id));

  if (nextChapter) {
    recs.push({
      id: 'ssw-next-lesson',
      title: `Pelajari Bab ${nextChapter.chapterNumber}: ${nextChapter.title}`,
      reason: `Materi berikutnya pada bidang ${sector.name} belum diselesaikan.`,
      targetSection: 'materi',
      ctaLabel: 'Buka Materi',
    });
  }

  const safetyChapter = sector.chapters.find(
    (c) => c.category === 'keterampilan' && !progress.completedLessonIds.includes(c.id)
  );
  if (safetyChapter && safetyChapter.id !== nextChapter?.id) {
    recs.push({
      id: 'ssw-safety',
      title: `Pelajari Keselamatan & K3 (${sector.name})`,
      reason: 'Materi keselamatan kerja wajib dikuasai sebelum latihan simulasi.',
      targetSection: 'materi',
      ctaLabel: 'Buka K3',
    });
  }

  const evals = evaluateSswTopics(sector.id, eco);
  const weak = evals.find((e) => e.tier === 'Needs Improvement');
  if (weak) {
    recs.push({
      id: 'ssw-weak-topic',
      title: `Perkuat ${weak.label}`,
      reason: `Akurasi saat ini ${weak.accuracy}% (${weak.correct}/${weak.attempts}).`,
      targetSection: 'latihan',
      ctaLabel: 'Latih Topik Ini',
    });
  }

  const srStats = getSmartReviewStats(loadSmartReviewStore('guest'));
  if (srStats.dueTodayTotal > 0 && recs.length < 3) {
    recs.push({
      id: 'ssw-srs-due',
      title: `${srStats.dueTodayTotal} Materi Jatuh Tempo di Smart Review`,
      reason: 'Ulangi kosakata dan istilah kerja di menu Latihan → Review.',
      targetSection: 'latihan',
      ctaLabel: 'Latih Sekarang',
    });
  }

  if (recs.length < 3) {
    recs.push({
      id: 'ssw-sim',
      title: `Coba Simulasi Ujian ${sector.name}`,
      reason: `Ukur kesiapan dengan ${sector.examSimulation.questions.length} soal terkurasi.`,
      targetSection: 'simulasi',
      ctaLabel: 'Buka Simulasi',
    });
  }

  return recs.slice(0, 3);
}
