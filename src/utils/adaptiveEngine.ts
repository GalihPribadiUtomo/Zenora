import type { UserStats } from '../types';

export interface AdaptiveRecommendation {
  id: string;
  priority: 'tinggi' | 'sedang' | 'normal';
  title: string;
  reason: string;
  actionTab: 'kana' | 'kotoba' | 'kanji' | 'grammar' | 'skills' | 'ssw' | 'latihan';
  actionLabel: string;
}

export interface LearningPathItem {
  id: string;
  title: string;
  audience: string;
  estimatedDuration: string;
  steps: { label: string; tab: AdaptiveRecommendation['actionTab'] }[];
}

export const LEARNING_PATHS: LearningPathItem[] = [
  {
    id: 'path-beginner',
    title: 'Jalur Pemula (Nol ke N5)',
    audience: 'Pelajar baru yang mulai dari huruf dasar hingga percakapan awal.',
    estimatedDuration: '8–12 Minggu',
    steps: [
      { label: 'Kuasai 46 Hiragana & Katakana dasar', tab: 'kana' },
      { label: 'Pelajari Minna no Nihongo Bab 1–12', tab: 'kotoba' },
      { label: 'Hafalkan 110 Kanji JLPT N5', tab: 'kanji' },
      { label: 'Latihan Listening & Reading N5', tab: 'skills' },
    ],
  },
  {
    id: 'path-jlpt-n4',
    title: 'Jalur Target JLPT N4',
    audience: 'Pelajar yang sudah menguasai N5 dan menargetkan level dasar-menengah.',
    estimatedDuration: '12–16 Minggu',
    steps: [
      { label: 'Selesaikan Minna no Nihongo Bab 26–50', tab: 'kotoba' },
      { label: 'Kuasai 314 Kanji JLPT N4', tab: 'kanji' },
      { label: 'Dalami Tata Bahasa N4 (～ように, ～てしまう)', tab: 'grammar' },
      { label: 'Uji di Bank Soal & Simulasi JLPT N4', tab: 'latihan' },
    ],
  },
  {
    id: 'path-ssw',
    title: 'Jalur Persiapan Kerja SSW (Tokutei Ginou)',
    audience: 'Calon pekerja sektor Kaigo, Food Service, Manufaktur, Agrikultur, Hospitality, & Kebersihan.',
    estimatedDuration: '6–10 Minggu',
    steps: [
      { label: 'Pelajari 6 Sektor SSW & K3 Tempat Kerja', tab: 'ssw' },
      { label: 'Latihan Speaking & Hou-Ren-Sou', tab: 'skills' },
      { label: 'Simulasi JFT-Basic A2', tab: 'latihan' },
    ],
  },
];

export function buildAdaptiveRecommendations(
  stats: UserStats,
  srsDueCount: number,
  qbankStats?: Record<string, { correct: number; total: number }>
): AdaptiveRecommendation[] {
  const recs: AdaptiveRecommendation[] = [];

  if (srsDueCount > 0) {
    recs.push({
      id: 'rec-srs-due',
      priority: 'tinggi',
      title: `${srsDueCount} Kartu SRS Jatuh Tempo`,
      reason: 'Mengulas kartu yang jatuh tempo mencegah lupa dan menjaga retensi jangka panjang.',
      actionTab: 'latihan',
      actionLabel: 'Ulas Sekarang',
    });
  }

  if ((stats.learnedKanaChars?.length || 0) < 46) {
    recs.push({
      id: 'rec-kana-base',
      priority: 'tinggi',
      title: 'Selesaikan Penguasaan Hiragana Dasar',
      reason: `Anda baru menguasai ${stats.learnedKanaChars?.length || 0} karakter Kana. Kuasai 46 gojuon terlebih dahulu.`,
      actionTab: 'kana',
      actionLabel: 'Buka Modul Kana',
    });
  }

  if (qbankStats) {
    const weakest = Object.entries(qbankStats)
      .filter(([, v]) => v.total >= 2)
      .map(([skill, v]) => ({ skill, acc: Math.round((v.correct / v.total) * 100) }))
      .sort((a, b) => a.acc - b.acc)[0];

    if (weakest && weakest.acc < 75) {
      recs.push({
        id: 'rec-weak-skill',
        priority: 'sedang',
        title: `Perkuat Keterampilan ${weakest.skill.toUpperCase()}`,
        reason: `Akurasi latihan terakhir pada area ${weakest.skill} adalah ${weakest.acc}%.`,
        actionTab: 'skills',
        actionLabel: 'Latih di Pusat Skill',
      });
    }
  }

  if ((stats.learnedKanjiIds?.length || 0) < 110) {
    recs.push({
      id: 'rec-kanji-n5',
      priority: 'normal',
      title: 'Tambah Hafalan Kanji N5',
      reason: `Progres Kanji saat ini: ${stats.learnedKanjiIds?.length || 0}/424. Targetkan 5 Kanji baru hari ini.`,
      actionTab: 'kanji',
      actionLabel: 'Belajar Kanji',
    });
  }

  if (recs.length === 0) {
    recs.push({
      id: 'rec-grammar-next',
      priority: 'normal',
      title: 'Eksplorasi Tata Bahasa & Latihan Lanjutan',
      reason: 'Progres dasar Anda sudah sangat baik. Lanjutkan ke pola kalimat N4–N1 atau simulasi JLPT.',
      actionTab: 'grammar',
      actionLabel: 'Buka Tata Bahasa',
    });
  }

  return recs;
}
