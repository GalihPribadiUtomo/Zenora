import { HIRAGANA_DATA, KATAKANA_DATA } from '../data/kanaData';
import { KOTOBA_DATA } from '../data/kotobaData';
import { KANJI_DATA } from '../data/kanjiData';
import { GRAMMAR_DATA } from '../data/grammarData';
import { READING_PASSAGES, LISTENING_EXERCISES } from '../data/skillCentersData';
import { AssessmentCategorySummary, StoredAssessmentResult } from './learningProfileService';

export type AssessmentCategoryId =
  | 'hiragana_recognition'
  | 'katakana_recognition'
  | 'vocabulary_meaning'
  | 'vocabulary_reading'
  | 'kanji_recognition'
  | 'kanji_reading'
  | 'grammar_understanding'
  | 'sentence_structure'
  | 'reading_comprehension'
  | 'listening_comprehension';

export interface AssessmentCategoryMeta {
  id: AssessmentCategoryId;
  label: string;
  description: string;
  questionLimit: number;
}

export const ASSESSMENT_CATEGORIES: AssessmentCategoryMeta[] = [
  { id: 'hiragana_recognition', label: 'Hiragana Recognition', description: 'Mengenali karakter Hiragana dasar & bacaannya.', questionLimit: 2 },
  { id: 'katakana_recognition', label: 'Katakana Recognition', description: 'Mengenali karakter Katakana & kata serapan.', questionLimit: 2 },
  { id: 'vocabulary_meaning', label: 'Vocabulary Meaning', description: 'Menentukan arti kosakata bahasa Jepang.', questionLimit: 2 },
  { id: 'vocabulary_reading', label: 'Vocabulary Reading', description: 'Menentukan bacaan Hiragana dari kata berkanji.', questionLimit: 2 },
  { id: 'kanji_recognition', label: 'Kanji Recognition', description: 'Mengenali arti dasar karakter Kanji.', questionLimit: 2 },
  { id: 'kanji_reading', label: 'Kanji Reading', description: 'Mengenali Onyomi atau Kunyomi karakter Kanji.', questionLimit: 2 },
  { id: 'grammar_understanding', label: 'Grammar Understanding', description: 'Memahami fungsi pola tata bahasa.', questionLimit: 2 },
  { id: 'sentence_structure', label: 'Sentence Structure', description: 'Memilih struktur & partikel yang tepat dalam kalimat.', questionLimit: 2 },
  { id: 'reading_comprehension', label: 'Reading Comprehension', description: 'Memahami isi bacaan pendek.', questionLimit: 1 },
  { id: 'listening_comprehension', label: 'Listening Comprehension', description: 'Memahami kalimat lisan / audio.', questionLimit: 1 },
];

export interface AssessmentQuestion {
  id: string;
  category: AssessmentCategoryId;
  categoryLabel: string;
  materialId: string;
  prompt: string;
  audioText?: string;
  passage?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface AssessmentAttemptRecord {
  questionId: string;
  category: AssessmentCategoryId;
  materialId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  timestamp: string;
  sessionId: string;
}

function pickDistractors(pool: string[], exclude: string, count = 3): string[] {
  const unique = Array.from(new Set(pool.filter((v) => v && v !== exclude)));
  return unique.slice(0, count);
}

function rotateOptions(correct: string, distractors: string[], seed: number): string[] {
  const list = [correct, ...distractors.slice(0, 3)];
  const offset = seed % list.length;
  return [...list.slice(offset), ...list.slice(0, offset)];
}

export function buildAssessmentQuestions(
  selectedCategories?: AssessmentCategoryId[]
): AssessmentQuestion[] {
  const activeCats =
    selectedCategories && selectedCategories.length > 0
      ? selectedCategories
      : ASSESSMENT_CATEGORIES.map((c) => c.id);

  const questions: AssessmentQuestion[] = [];
  const catSet = new Set(activeCats);

  if (catSet.has('hiragana_recognition') && HIRAGANA_DATA.length >= 10) {
    const samples = [HIRAGANA_DATA[0], HIRAGANA_DATA[7]];
    samples.forEach((item, idx) => {
      const distractors = pickDistractors(
        HIRAGANA_DATA.map((h) => h.romaji),
        item.romaji
      );
      questions.push({
        id: `assess-hira-${item.char}`,
        category: 'hiragana_recognition',
        categoryLabel: 'Hiragana Recognition',
        materialId: `kana:${item.char}`,
        prompt: `Apa bacaan Romaji dari karakter Hiragana 「${item.char}」?`,
        options: rotateOptions(item.romaji, distractors, idx + 1),
        correctAnswer: item.romaji,
        explanation: `Hiragana 「${item.char}」 dibaca "${item.romaji}".`,
      });
    });
  }

  if (catSet.has('katakana_recognition') && KATAKANA_DATA.length >= 10) {
    const samples = [KATAKANA_DATA[2], KATAKANA_DATA[11]];
    samples.forEach((item, idx) => {
      const distractors = pickDistractors(
        KATAKANA_DATA.map((k) => k.romaji),
        item.romaji
      );
      questions.push({
        id: `assess-kata-${item.char}`,
        category: 'katakana_recognition',
        categoryLabel: 'Katakana Recognition',
        materialId: `kana:${item.char}`,
        prompt: `Apa bacaan Romaji dari karakter Katakana 「${item.char}」?`,
        options: rotateOptions(item.romaji, distractors, idx + 2),
        correctAnswer: item.romaji,
        explanation: `Katakana 「${item.char}」 dibaca "${item.romaji}".`,
      });
    });
  }

  const kanjiKotoba = KOTOBA_DATA.filter((w) => w.kanji && w.kanji !== w.kana && w.arti);
  if (catSet.has('vocabulary_meaning') && kanjiKotoba.length >= 8) {
    const samples = [kanjiKotoba[0], kanjiKotoba[15] || kanjiKotoba[2]];
    samples.forEach((w, idx) => {
      const distractors = pickDistractors(
        kanjiKotoba.map((k) => k.arti),
        w.arti
      );
      questions.push({
        id: `assess-vmean-${w.id}`,
        category: 'vocabulary_meaning',
        categoryLabel: 'Vocabulary Meaning',
        materialId: `vocab:${w.id}`,
        prompt: `Apa arti kosakata 「${w.kanji} (${w.kana})」?`,
        options: rotateOptions(w.arti, distractors, idx + 1),
        correctAnswer: w.arti,
        explanation: `「${w.kanji} (${w.kana})」 berarti "${w.arti}".`,
      });
    });
  }

  if (catSet.has('vocabulary_reading') && kanjiKotoba.length >= 8) {
    const samples = [kanjiKotoba[4] || kanjiKotoba[1], kanjiKotoba[20] || kanjiKotoba[3]];
    samples.forEach((w, idx) => {
      const distractors = pickDistractors(
        kanjiKotoba.map((k) => k.kana),
        w.kana
      );
      questions.push({
        id: `assess-vread-${w.id}`,
        category: 'vocabulary_reading',
        categoryLabel: 'Vocabulary Reading',
        materialId: `vocab:${w.id}`,
        prompt: `Bagaimana cara membaca kata 「${w.kanji}」 dalam Hiragana?`,
        options: rotateOptions(w.kana, distractors, idx + 3),
        correctAnswer: w.kana,
        explanation: `「${w.kanji}」 dibaca 「${w.kana}」 (${w.arti}).`,
      });
    });
  }

  if (catSet.has('kanji_recognition') && KANJI_DATA.length >= 10) {
    const samples = [KANJI_DATA[0], KANJI_DATA[12] || KANJI_DATA[4]];
    samples.forEach((k, idx) => {
      const distractors = pickDistractors(
        KANJI_DATA.map((x) => x.meaning),
        k.meaning
      );
      questions.push({
        id: `assess-kmean-${k.id}`,
        category: 'kanji_recognition',
        categoryLabel: 'Kanji Recognition',
        materialId: `kanji:${k.id}`,
        prompt: `Apa arti utama dari Kanji 「${k.kanji}」?`,
        options: rotateOptions(k.meaning, distractors, idx + 1),
        correctAnswer: k.meaning,
        explanation: `Kanji 「${k.kanji}」 bermakna "${k.meaning}".`,
      });
    });
  }

  if (catSet.has('kanji_reading') && KANJI_DATA.length >= 10) {
    const valid = KANJI_DATA.filter((k) => k.onyomi && k.onyomi !== '-');
    const samples = [valid[1] || valid[0], valid[8] || valid[2]];
    samples.forEach((k, idx) => {
      const distractors = pickDistractors(
        valid.map((x) => x.onyomi),
        k.onyomi
      );
      questions.push({
        id: `assess-kread-${k.id}`,
        category: 'kanji_reading',
        categoryLabel: 'Kanji Reading',
        materialId: `kanji:${k.id}`,
        prompt: `Manakah bacaan Onyomi untuk Kanji 「${k.kanji} (${k.meaning})」?`,
        options: rotateOptions(k.onyomi, distractors, idx + 2),
        correctAnswer: k.onyomi,
        explanation: `Onyomi dari 「${k.kanji}」 adalah 「${k.onyomi}」.`,
      });
    });
  }

  if (catSet.has('grammar_understanding') && GRAMMAR_DATA.length >= 6) {
    const samples = [GRAMMAR_DATA[0], GRAMMAR_DATA[4] || GRAMMAR_DATA[1]];
    samples.forEach((g, idx) => {
      const distractors = pickDistractors(
        GRAMMAR_DATA.map((x) => x.meaning),
        g.meaning
      );
      questions.push({
        id: `assess-gram-${g.id}`,
        category: 'grammar_understanding',
        categoryLabel: 'Grammar Understanding',
        materialId: `grammar:${g.id}`,
        prompt: `Apa fungsi/arti pola tata bahasa 「${g.pattern}」?`,
        options: rotateOptions(g.meaning, distractors, idx + 1),
        correctAnswer: g.meaning,
        explanation: `「${g.pattern}」 (${g.level}) digunakan untuk menyatakan "${g.meaning}".`,
      });
    });
  }

  if (catSet.has('sentence_structure')) {
    questions.push(
      {
        id: 'assess-struct-1',
        category: 'sentence_structure',
        categoryLabel: 'Sentence Structure',
        materialId: 'grammar:particle-wo',
        prompt: 'Pilih partikel yang tepat: 「毎日 日本語（　）勉強します。」',
        options: ['を', 'に', 'で', 'へ'],
        correctAnswer: 'を',
        explanation: 'Partikel 「を」 menandai objek langsung dari kata kerja transitif 「勉強します」.',
      },
      {
        id: 'assess-struct-2',
        category: 'sentence_structure',
        categoryLabel: 'Sentence Structure',
        materialId: 'grammar:particle-de',
        prompt: 'Pilih partikel yang tepat: 「図書館（　）本を 読みます。」',
        options: ['で', 'を', 'へ', 'が'],
        correctAnswer: 'で',
        explanation: 'Partikel 「で」 menandai tempat terjadinya aktivitas/aksi.',
      }
    );
  }

  if (catSet.has('reading_comprehension') && READING_PASSAGES.length > 0) {
    const item = READING_PASSAGES[0];
    questions.push({
      id: `assess-read-${item.id}`,
      category: 'reading_comprehension',
      categoryLabel: 'Reading Comprehension',
      materialId: `reading:${item.id}`,
      passage: item.japanese,
      prompt: item.question,
      options: item.options,
      correctAnswer: item.options[item.correctIndex],
      explanation: item.explanation,
    });
  }

  if (catSet.has('listening_comprehension') && LISTENING_EXERCISES.length > 0) {
    const item = LISTENING_EXERCISES[0];
    questions.push({
      id: `assess-listen-${item.id}`,
      category: 'listening_comprehension',
      categoryLabel: 'Listening Comprehension',
      materialId: `listening:${item.id}`,
      audioText: item.speakerText,
      prompt: item.question,
      options: item.options,
      correctAnswer: item.options[item.correctIndex],
      explanation: item.explanation,
    });
  }

  return questions;
}

export function evaluateAssessmentSession(
  sessionId: string,
  mode: 'full' | 'category',
  questions: AssessmentQuestion[],
  attempts: AssessmentAttemptRecord[]
): StoredAssessmentResult {
  const attemptByQ = new Map(attempts.map((a) => [a.questionId, a]));
  const catStats = new Map<AssessmentCategoryId, { attempted: number; correct: number }>();

  questions.forEach((q) => {
    const att = attemptByQ.get(q.id);
    if (!att) return;
    const prev = catStats.get(q.category) || { attempted: 0, correct: 0 };
    catStats.set(q.category, {
      attempted: prev.attempted + 1,
      correct: prev.correct + (att.isCorrect ? 1 : 0),
    });
  });

  const categoryResults: AssessmentCategorySummary[] = [];
  const untestedCategories: string[] = [];

  ASSESSMENT_CATEGORIES.forEach((meta) => {
    const stat = catStats.get(meta.id);
    if (!stat || stat.attempted === 0) {
      untestedCategories.push(meta.label);
    } else {
      categoryResults.push({
        category: meta.id,
        label: meta.label,
        attempted: stat.attempted,
        correct: stat.correct,
        accuracy: Math.round((stat.correct / stat.attempted) * 100),
      });
    }
  });

  const totalQuestions = attempts.length;
  const correctAnswers = attempts.filter((a) => a.isCorrect).length;
  const overallAccuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

  let suggestedStageId: StoredAssessmentResult['suggestedStageId'] = 'stage-1';
  let suggestedStartingPoint = 'Stage A · Japanese Foundations (Kana & Bab 1–10)';

  if (totalQuestions >= 6) {
    if (overallAccuracy >= 85) {
      suggestedStageId = 'stage-3';
      suggestedStartingPoint = 'Stage C · Intermediate Japanese (Kanji & Tata Bahasa Lanjutan)';
    } else if (overallAccuracy >= 65) {
      suggestedStageId = 'stage-2';
      suggestedStartingPoint = 'Stage B · Elementary Japanese (Bab 11–50 & Kanji Dasar)';
    }
  } else if (totalQuestions > 0 && overallAccuracy >= 70) {
    suggestedStageId = 'stage-2';
    suggestedStartingPoint = 'Stage B · Elementary Japanese (evaluasi parsial; disarankan lengkapi kategori lain)';
  }

  return {
    sessionId,
    completedAt: new Date().toISOString(),
    mode,
    totalQuestions,
    correctAnswers,
    overallAccuracy,
    suggestedStageId,
    suggestedStartingPoint,
    categoryResults,
    untestedCategories,
  };
}
