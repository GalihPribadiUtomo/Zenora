import { loadPracticeAdaptiveState } from './kanjiPracticeEngine';
import { getSavedMistakes } from './exerciseGenerator';

export type LearningObjectiveId =
  | 'kanji_recognition'
  | 'kanji_reading'
  | 'kanji_meaning'
  | 'kanji_writing'
  | 'kanji_radical'
  | 'kanji_jukugo'
  | 'kanji_context'
  | 'kanji_similar'
  | 'vocabulary_recall'
  | 'grammar_pattern'
  | 'particle_usage'
  | 'verb_conjugation'
  | 'reading_comprehension'
  | 'listening_comprehension';

export const MIN_SAMPLE_FOR_WEAKNESS = 3;

export interface ObjectivePerformance {
  objectiveId: string;
  label: string;
  attempts: number;
  correct: number;
  incorrect: number;
  accuracy: number | null;
  status: 'insufficient_data' | 'weak' | 'developing' | 'strong';
  recommendedAction: string;
}

const OBJECTIVE_LABELS: Record<string, string> = {
  recognition: 'Kanji Recognition',
  reading: 'Kanji Reading (Onyomi/Kunyomi)',
  meaning: 'Kanji Meaning',
  writing: 'Kanji Writing',
  radical: 'Radical & Komponen',
  jukugo: 'Jukugo (Kata Majemuk)',
  context: 'Kanji dalam Konteks',
  similar: 'Pembedaan Kanji Mirip',
  memory: 'Ingatan Kanji',
  mixed: 'Latihan Kanji Campuran',
};

export function analyzeMistakeObjectives(): {
  objectives: ObjectivePerformance[];
  savedMistakeCount: number;
  insufficientDataCount: number;
} {
  const adaptive = loadPracticeAdaptiveState();
  const savedMistakes = getSavedMistakes();

  const objectives: ObjectivePerformance[] = Object.entries(adaptive).map(([key, stat]) => {
    const attempts = stat.attempts || 0;
    const correct = stat.correct || 0;
    const incorrect = Math.max(0, attempts - correct);
    const label = OBJECTIVE_LABELS[key] || key;

    if (attempts < MIN_SAMPLE_FOR_WEAKNESS) {
      return {
        objectiveId: key,
        label,
        attempts,
        correct,
        incorrect,
        accuracy: null,
        status: 'insufficient_data',
        recommendedAction: `Belum cukup data (minimal ${MIN_SAMPLE_FOR_WEAKNESS} percobaan untuk evaluasi akurat).`,
      };
    }

    const accuracy = Math.round((correct / attempts) * 100);
    let status: ObjectivePerformance['status'] = 'strong';
    let recommendedAction = 'Pertahankan akurasi melalui Smart Review terjadwal.';

    if (accuracy < 65) {
      status = 'weak';
      recommendedAction = `Fokus latihan remedial pada ${label} sebelum lanjut ke materi berikutnya.`;
    } else if (accuracy < 80) {
      status = 'developing';
      recommendedAction = `Lanjutkan latihan bertahap untuk menaikkan akurasi ${label} di atas 80%.`;
    }

    return {
      objectiveId: key,
      label,
      attempts,
      correct,
      incorrect,
      accuracy,
      status,
      recommendedAction,
    };
  });

  const insufficientDataCount = objectives.filter((o) => o.status === 'insufficient_data').length;

  return {
    objectives: objectives.sort((a, b) => (a.accuracy ?? 999) - (b.accuracy ?? 999)),
    savedMistakeCount: savedMistakes.length,
    insufficientDataCount,
  };
}
