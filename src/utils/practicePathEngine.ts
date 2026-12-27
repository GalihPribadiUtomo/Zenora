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
