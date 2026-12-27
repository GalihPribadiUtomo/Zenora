import { loadPracticeAdaptiveState, loadPracticeSessionHistory } from './kanjiPracticeEngine';
import { getSmartReviewStats, loadSmartReviewStore } from './smartReviewService';

export type PracticeCategoryId =
  | 'home'
  | 'foundation'
  | 'kanji-practice'
  | 'classic'
  | 'grammar-practice'
  | '18-modes'
  | 'smart-review'
  | 'jlpt-jft';

export interface LearningStage {
  id: 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4';
  stageNumber: number;
  title: string;
  subtitle: string;
  jlptScopeNote: string;
  prerequisite: string;
  objectives: string[];
  targetMastery: string;
  recommendedTab: PracticeCategoryId;
  recommendedLabel: string;
}

export const LEARNING_STAGES: LearningStage[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    title: 'Stage 1 · Japanese Foundations',
    subtitle: 'Hiragana, Katakana, kosakata dasar & pola kalimat sederhana',
    jlptScopeNote: 'Struktur internal ZENORA (setara pengantar N5)',
    prerequisite: 'Tidak ada (cocok untuk pemula)',
    objectives: [
      'Mengenali seluruh Hiragana & Katakana dasar',
      'Memahami partikel dasar (は, が, を, に, で)',
      'Mengenal Kanji awal & kosakata sehari-hari',
    ],
    targetMastery: 'Akurasi ≥ 80% pada latihan Kana & Bab 1–10',
    recommendedTab: 'foundation',
    recommendedLabel: 'Mulai Foundation',
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    title: 'Stage 2 · Elementary Skills',
    subtitle: 'Perluasan kosakata, Kanji dasar, konjugasi kata kerja & reading sederhana',
    jlptScopeNote: 'Struktur internal ZENORA (cakupan N5–N4)',
    prerequisite: 'Menguasai Kana dasar & pola ~ます / ~です',
    objectives: [
      'Menguasai konjugasi kata kerja (て, た, ない, 辞書形)',
      'Membaca Jukugo 2-kanji & wacana pendek',
      'Merespons percakapan & instruksi sederhana',
    ],
    targetMastery: 'Akurasi ≥ 75% pada 18 Mode Bab & Kanji N5–N4',
    recommendedTab: '18-modes',
    recommendedLabel: 'Latihan Bab 1–50',
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    title: 'Stage 3 · Intermediate Skills',
    subtitle: 'Kanji menengah, grammar kompleks, reading lebih panjang & listening',
    jlptScopeNote: 'Struktur internal ZENORA (cakupan N3)',
    prerequisite: 'Fondasi Minna Bab 1–50 & Kanji N5–N4',
    objectives: [
      'Membedakan Kanji mirip & pola grammar bersyarat/pasif',
      'Memahami artikel pendek & percakapan konteks kerja',
      'Mengulang kosakata aktif melalui Smart Review',
    ],
    targetMastery: 'Akurasi ≥ 75% pada Latihan Kanji N3 & Tata Bahasa',
    recommendedTab: 'kanji-practice',
    recommendedLabel: 'Latihan Kanji & N3',
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    title: 'Stage 4 · Advanced Skills',
    subtitle: 'Kosakata formal, Kanji N2–N1, reading mendalam & nuansa bahasa',
    jlptScopeNote: 'Struktur internal ZENORA (cakupan N2–N1)',
    prerequisite: 'Penguasaan materi menengah & struktur kalimat majemuk',
    objectives: [
      'Memahami kosakata editorial, bisnis & akademis',
      'Menguasai Jukugo & bacaan kontekstual tingkat lanjut',
      'Menguji kesiapan melalui Simulasi JLPT N2/N1',
    ],
    targetMastery: 'Akurasi ≥ 75% pada bank soal N2–N1 & simulasi',
    recommendedTab: 'jlpt-jft',
    recommendedLabel: 'Persiapan Ujian',
  },
];

export interface PracticeRecommendation {
  id: string;
  title: string;
  reason: string;
  targetTab: PracticeCategoryId;
  ctaLabel: string;
}

const LAST_PRACTICE_KEY = 'zenora_last_practice_tab_v1';

export function saveLastPracticeTab(tab: PracticeCategoryId): void {
  if (typeof window === 'undefined' || tab === 'home') return;
  try {
    localStorage.setItem(LAST_PRACTICE_KEY, tab);
  } catch {
    // Ignore quota
  }
}

export function loadLastPracticeTab(): PracticeCategoryId | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(LAST_PRACTICE_KEY) as PracticeCategoryId | null;
  if (
    raw === 'foundation' ||
    raw === 'kanji-practice' ||
    raw === 'classic' ||
    raw === 'grammar-practice' ||
    raw === '18-modes' ||
    raw === 'smart-review' ||
    raw === 'jlpt-jft'
  ) {
    return raw;
  }
  return null;
}

export type UnitProgressState =
  | 'locked'
  | 'available'
  | 'in_progress'
  | 'completed'
  | 'mastered'
  | 'needs_review';

export const MASTERY_THRESHOLDS = {
  minCompletionAccuracy: 60,
  minMasteryAccuracy: 80,
  minAttemptsForMastery: 5,
} as const;

export interface LearningUnit {
  id: string;
  stageId: LearningStage['id'];
  title: string;
  description: string;
  category: 'foundation' | 'kanji' | 'vocabulary' | 'grammar' | 'reading' | 'listening' | 'exam';
  prerequisites: string[];
  objectives: string[];
  targetTab: PracticeCategoryId;
  completionCriteria: string;
  masteryCriteria: string;
  estimatedMinutes: number;
  nextUnitId: string | null;
}

export const LEARNING_UNITS: LearningUnit[] = [
  {
    id: 'unit-1-1',
    stageId: 'stage-1',
    title: 'Kana & Pengenalan Dasar',
    description: 'Membedakan huruf Hiragana & Katakana mirip serta kosakata salam Bab 1.',
    category: 'foundation',
    prerequisites: [],
    objectives: ['Membedakan あ/お, シ/ツ, ソ/ン', 'Membaca kosakata pengenalan diri'],
    targetTab: 'foundation',
    completionCriteria: 'Selesaikan minimal 1 sesi latihan Foundation (skor ≥ 60%)',
    masteryCriteria: 'Akurasi ≥ 80% pada latihan Foundation',
    estimatedMinutes: 15,
    nextUnitId: 'unit-1-2',
  },
  {
    id: 'unit-1-2',
    stageId: 'stage-1',
    title: 'Partikel & Kalimat Dasar',
    description: 'Menggunakan partikel dasar は, が, を, に, で dalam kalimat sederhana.',
    category: 'grammar',
    prerequisites: ['unit-1-1'],
    objectives: ['Menentukan partikel subjek & objek', 'Menyusun kalimat sederhana'],
    targetTab: 'grammar-practice',
    completionCriteria: 'Selesaikan latihan partikel dasar',
    masteryCriteria: 'Akurasi ≥ 80% pada pola tata bahasa dasar',
    estimatedMinutes: 20,
    nextUnitId: 'unit-2-1',
  },
  {
    id: 'unit-2-1',
    stageId: 'stage-2',
    title: 'Kanji Dasar & Jukugo Awal',
    description: 'Mengenali Kanji N5–N4 beserta bacaan Onyomi, Kunyomi, dan kata majemuk.',
    category: 'kanji',
    prerequisites: ['unit-1-1'],
    objectives: ['Mengenal arti & bacaan Kanji dasar', 'Membaca Jukugo 2-kanji'],
    targetTab: 'kanji-practice',
    completionCriteria: 'Selesaikan minimal 1 sesi Kanji Practice (≥ 5 soal)',
    masteryCriteria: 'Akurasi ≥ 80% pada Recognition & Reading',
    estimatedMinutes: 20,
    nextUnitId: 'unit-2-2',
  },
  {
    id: 'unit-2-2',
    stageId: 'stage-2',
    title: 'Kosakata & Percakapan Bab 1–50',
    description: 'Memperluas kosakata aktif serta pemahaman bacaan dan listening dasar.',
    category: 'vocabulary',
    prerequisites: ['unit-1-2'],
    objectives: ['Mengingat kosakata sehari-hari', 'Memahami dialog situasi kerja & harian'],
    targetTab: '18-modes',
    completionCriteria: 'Selesaikan latihan komprehensif bab',
    masteryCriteria: 'Akurasi ≥ 80% pada latihan kosakata & bab',
    estimatedMinutes: 25,
    nextUnitId: 'unit-3-1',
  },
  {
    id: 'unit-3-1',
    stageId: 'stage-3',
    title: 'Kanji Menengah & Pembedaan Mirip',
    description: 'Membedakan pasangan Kanji mirip (未/末, 土/士, 待/持) dan bacaan kontekstual.',
    category: 'kanji',
    prerequisites: ['unit-2-1'],
    objectives: ['Membedakan Kanji mirip', 'Membaca Kanji dalam konteks kalimat N3'],
    targetTab: 'kanji-practice',
    completionCriteria: 'Selesaikan sesi Similar Kanji atau Context N3',
    masteryCriteria: 'Akurasi ≥ 80% pada mode Similar & Context',
    estimatedMinutes: 25,
    nextUnitId: 'unit-3-2',
  },
  {
    id: 'unit-3-2',
    stageId: 'stage-3',
    title: 'Tata Bahasa & Kosakata Menengah',
    description: 'Menguasai pola kalimat bersyarat, pasif, kausatif, serta kosakata N3.',
    category: 'grammar',
    prerequisites: ['unit-2-2'],
    objectives: ['Membedakan pola tata bahasa mirip', 'Menggunakan kosakata menengah dalam konteks'],
    targetTab: 'classic',
    completionCriteria: 'Selesaikan latihan kosakata & tata bahasa N3',
    masteryCriteria: 'Akurasi ≥ 80% pada sesi latihan N3',
    estimatedMinutes: 25,
    nextUnitId: 'unit-4-1',
  },
  {
    id: 'unit-4-1',
    stageId: 'stage-4',
    title: 'Kosakata Formal & Kanji Lanjut (N2–N1)',
    description: 'Memahami kosakata editorial, bisnis, dan Jukugo tingkat lanjut.',
    category: 'vocabulary',
    prerequisites: ['unit-3-1', 'unit-3-2'],
    objectives: ['Menguasai bacaan & arti kata formal N2–N1', 'Membaca wacana analitis'],
    targetTab: 'classic',
    completionCriteria: 'Selesaikan sesi latihan tingkat N2 atau N1',
    masteryCriteria: 'Akurasi ≥ 80% pada sesi N2–N1',
    estimatedMinutes: 30,
    nextUnitId: 'unit-4-2',
  },
  {
    id: 'unit-4-2',
    stageId: 'stage-4',
    title: 'Simulasi Evaluasi JLPT & JFT-Basic',
    description: 'Menguji kesiapan melalui latihan per bagian atau simulasi ujian penuh.',
    category: 'exam',
    prerequisites: ['unit-3-2'],
    objectives: ['Mengelola waktu ujian', 'Menganalisis bagian yang masih perlu diperkuat'],
    targetTab: 'jlpt-jft',
    completionCriteria: 'Selesaikan minimal 1 paket latihan per bagian atau simulasi',
    masteryCriteria: 'Memenuhi batas skor lulus simulasi internal',
    estimatedMinutes: 30,
    nextUnitId: null,
  },
];

export function computeLearningUnitStates(
  userId = 'guest',
  learnedKanjiCount = 0
): Record<string, { state: UnitProgressState; reason: string }> {
  const history = loadPracticeSessionHistory();
  const srStats = getSmartReviewStats(loadSmartReviewStore(userId));
  const adaptive = loadPracticeAdaptiveState();
  const totalKanjiAttempts = Object.values(adaptive).reduce((s, v) => s + v.attempts, 0);
  const totalKanjiCorrect = Object.values(adaptive).reduce((s, v) => s + v.correct, 0);
  const kanjiAcc = totalKanjiAttempts > 0 ? Math.round((totalKanjiCorrect / totalKanjiAttempts) * 100) : 0;

  const states: Record<string, { state: UnitProgressState; reason: string }> = {};

  for (const unit of LEARNING_UNITS) {
    const prereqsMet = unit.prerequisites.every((pid) => {
      const pState = states[pid]?.state;
      return pState === 'completed' || pState === 'mastered';
    });

    if (!prereqsMet) {
      states[unit.id] = {
        state: 'locked',
        reason: `Selesaikan prasyarat: ${unit.prerequisites.join(', ')}`,
      };
      continue;
    }

    if (unit.category === 'kanji') {
      if (srStats.overdueCount > 5 && totalKanjiAttempts > 0) {
        states[unit.id] = { state: 'needs_review', reason: `${srStats.overdueCount} materi review terlambat.` };
      } else if (
        totalKanjiAttempts >= MASTERY_THRESHOLDS.minAttemptsForMastery &&
        kanjiAcc >= MASTERY_THRESHOLDS.minMasteryAccuracy
      ) {
        states[unit.id] = { state: 'mastered', reason: `Akurasi Kanji ${kanjiAcc}% (≥ ${MASTERY_THRESHOLDS.minMasteryAccuracy}%).` };
      } else if (history.length > 0 || learnedKanjiCount > 0) {
        states[unit.id] = { state: 'completed', reason: `${history.length} sesi tercatat · akurasi ${kanjiAcc}%.` };
      } else {
        states[unit.id] = { state: 'available', reason: 'Siap dipelajari.' };
      }
      continue;
    }

    if (unit.id === 'unit-1-1' && (history.length > 0 || learnedKanjiCount > 0)) {
      states[unit.id] = { state: 'completed', reason: 'Aktivitas belajar awal sudah tercatat.' };
      continue;
    }

    states[unit.id] = {
      state: unit.prerequisites.length === 0 ? 'available' : 'available',
      reason: 'Prasyarat terpenuhi, siap dipelajari.',
    };
  }

  return states;
}

export function computePracticeRecommendations(
  learnedKanjiCount: number,
  userId = 'guest'
): PracticeRecommendation[] {
  const recs: PracticeRecommendation[] = [];
  const srStats = getSmartReviewStats(loadSmartReviewStore(userId));
  const adaptive = loadPracticeAdaptiveState();
  const history = loadPracticeSessionHistory();

  if (srStats.dueTodayTotal > 0) {
    recs.push({
      id: 'rec-srs',
      title: `Ulangi ${srStats.dueTodayTotal} Materi Jatuh Tempo`,
      reason: 'Jadwal Smart Review hari ini memiliki antrean aktif agar ingatan jangka panjang tetap terjaga.',
      targetTab: 'smart-review',
      ctaLabel: 'Buka Smart Review',
    });
  }

  // Find weakest Kanji category with >= 3 attempts
  const weakKanji = Object.entries(adaptive)
    .filter(([, perf]) => perf.attempts >= 3)
    .map(([cat, perf]) => ({
      cat,
      acc: Math.round((perf.correct / perf.attempts) * 100),
    }))
    .sort((a, b) => a.acc - b.acc)[0];

  if (weakKanji && weakKanji.acc < 75) {
    recs.push({
      id: 'rec-weak-kanji',
      title: `Perkuat Kanji (${weakKanji.cat})`,
      reason: `Akurasi kategori ${weakKanji.cat} saat ini ${weakKanji.acc}%. Disarankan latihan penguatan.`,
      targetTab: 'kanji-practice',
      ctaLabel: 'Latih Kanji',
    });
  } else if (learnedKanjiCount < 20 || history.length === 0) {
    recs.push({
      id: 'rec-kanji-start',
      title: 'Mulai Latihan Kanji Terstruktur (10 Mode)',
      reason: 'Latih pengenalan, bacaan, arti, radikal, hingga Kanji mirip dengan kesulitan adaptif.',
      targetTab: 'kanji-practice',
      ctaLabel: 'Mulai Latihan Kanji',
    });
  }

  if (recs.length < 3) {
    recs.push({
      id: 'rec-vocab',
      title: 'Latihan Kosakata N5–N1 & Konteks',
      reason: 'Hubungkan kosakata dari Vocabulary Center langsung ke sesi aktif & Smart Review.',
      targetTab: 'classic',
      ctaLabel: 'Latih Kosakata',
    });
  }

  if (recs.length < 3) {
    recs.push({
      id: 'rec-grammar',
      title: 'Latih Pola Tata Bahasa & Partikel',
      reason: 'Perkuat struktur kalimat, konjugasi kata kerja, dan perbandingan pola mirip.',
      targetTab: 'grammar-practice',
      ctaLabel: 'Latih Tata Bahasa',
    });
  }

  return recs.slice(0, 3);
}
