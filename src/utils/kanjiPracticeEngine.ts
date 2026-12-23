import type { JLPTLevel, KanjiItem } from '../types';
import type { JukugoItem, RadicalItem } from '../data/jukugoAndRadicalsData';
import { CURATED_KANJI_SENTENCES } from '../data/kanjiSentencesData';
import { kanaToRomaji } from './kanaToRomaji';

export type KanjiPracticeMode =
  | 'recognition'
  | 'reading'
  | 'meaning'
  | 'writing'
  | 'radical'
  | 'jukugo'
  | 'context'
  | 'similar'
  | 'memory'
  | 'mixed';

export type PracticeDifficulty = 'easy' | 'medium' | 'hard';
export type DifficultySetting = 'auto' | PracticeDifficulty;
export type QuestionType = 'mcq' | 'input' | 'writing';

export interface KanjiPracticeQuestion {
  id: string;
  category: KanjiPracticeMode;
  subcategory: string;
  difficulty: PracticeDifficulty;
  jlptLevel: JLPTLevel;
  relatedMaterialId: number;
  kanjiItem: KanjiItem;
  questionType: QuestionType;
  prompt: string;
  subPrompt?: string;
  displayChar?: string;
  contextSentence?: string;
  furigana?: string;
  translationId?: string;
  translationEn?: string;
  options?: string[];
  correctAnswer: string;
  acceptableAnswers?: string[];
  explanation: string;
  source: string;
  active: boolean;
}

export interface SimilarKanjiPair {
  id: string;
  chars: [string, string];
  level: JLPTLevel;
  differenceNote: string;
  examples: Array<{ kanji: string; word: string; reading: string; meaning: string }>;
}

export const SIMILAR_KANJI_PAIRS: SimilarKanjiPair[] = [
  {
    id: 'sim-1',
    chars: ['未', '末'],
    level: 'N4',
    differenceNote: '未 (belum): garis horizontal atas lebih PENDEK dari garis kedua. 末 (akhir/ujung): garis horizontal atas lebih PANJANG.',
    examples: [
      { kanji: '未', word: '未来', reading: 'みらい', meaning: 'Masa depan (belum datang)' },
      { kanji: '末', word: '週末', reading: 'しゅうまつ', meaning: 'Akhir pekan' },
    ],
  },
  {
    id: 'sim-2',
    chars: ['土', '士'],
    level: 'N5',
    differenceNote: '土 (tanah): garis bawah lebih PANJANG. 士 (kesatria/ahli): garis atas lebih PANJANG.',
    examples: [
      { kanji: '土', word: '土曜日', reading: 'どようび', meaning: 'Hari Sabtu' },
      { kanji: '士', word: '弁護士', reading: 'べんごし', meaning: 'Pengacara' },
    ],
  },
  {
    id: 'sim-3',
    chars: ['待', '持'],
    level: 'N4',
    differenceNote: '待 (menunggu) memakai radikal 彳 (langkah/jalan). 持 (memegang) memakai radikal 扌 (tangan).',
    examples: [
      { kanji: '待', word: '待つ', reading: 'まつ', meaning: 'Menunggu' },
      { kanji: '持', word: '持つ', reading: 'もつ', meaning: 'Membawa / Memegang' },
    ],
  },
  {
    id: 'sim-4',
    chars: ['人', '入'],
    level: 'N5',
    differenceNote: '人 (orang): goresan kiri lebih tinggi menyangga kanan. 入 (masuk): goresan kanan melengkung di atas kiri.',
    examples: [
      { kanji: '人', word: '日本人', reading: 'にほんじん', meaning: 'Orang Jepang' },
      { kanji: '入', word: '入口', reading: 'いりぐち', meaning: 'Pintu masuk' },
    ],
  },
  {
    id: 'sim-5',
    chars: ['日', '目'],
    level: 'N5',
    differenceNote: '日 (matahari/hari) memiliki 1 garis horizontal di tengah. 目 (mata) memiliki 2 garis horizontal di tengah.',
    examples: [
      { kanji: '日', word: '日本', reading: 'にほん', meaning: 'Jepang' },
      { kanji: '目', word: '目的', reading: 'もくてき', meaning: 'Tujuan' },
    ],
  },
  {
    id: 'sim-6',
    chars: ['大', '太'],
    level: 'N5',
    differenceNote: '大 (besar) tidak memiliki titik di bawah. 太 (gemuk/tebal) memiliki satu titik di bawah.',
    examples: [
      { kanji: '大', word: '大学', reading: 'だいがく', meaning: 'Universitas' },
      { kanji: '太', word: '太陽', reading: 'たいよう', meaning: 'Matahari' },
    ],
  },
  {
    id: 'sim-7',
    chars: ['牛', '午'],
    level: 'N5',
    differenceNote: '牛 (sapi): garis vertikal menembus sampai atas. 午 (siang): garis vertikal berhenti di garis atas.',
    examples: [
      { kanji: '牛', word: '牛肉', reading: 'ぎゅうにく', meaning: 'Daging sapi' },
      { kanji: '午', word: '午前', reading: 'ごぜん', meaning: 'Pagi / AM' },
    ],
  },
  {
    id: 'sim-8',
    chars: ['右', '石'],
    level: 'N5',
    differenceNote: '右 (kanan): goresan miring kiri menembus garis atas. 石 (batu): goresan miring mulai dari bawah garis atas.',
    examples: [
      { kanji: '右', word: '右手', reading: 'みぎて', meaning: 'Tangan kanan' },
      { kanji: '石', word: '石油', reading: 'せきゆ', meaning: 'Minyak bumi' },
    ],
  },
  {
    id: 'sim-9',
    chars: ['白', '百'],
    level: 'N5',
    differenceNote: '白 (putih) tanpa garis atas tambahan. 百 (seratus) memiliki garis horizontal 一 di paling atas.',
    examples: [
      { kanji: '白', word: '白い', reading: 'しろい', meaning: 'Putih' },
      { kanji: '百', word: '百円', reading: 'ひゃくえん', meaning: '100 yen' },
    ],
  },
  {
    id: 'sim-10',
    chars: ['問', '間'],
    level: 'N4',
    differenceNote: '問 (bertanya) berisi 口 (mulut) di dalam gerbang 門. 間 (antara/waktu) berisi 日 (hari) di dalam 門.',
    examples: [
      { kanji: '問', word: '質問', reading: 'しつもん', meaning: 'Pertanyaan' },
      { kanji: '間', word: '時間', reading: 'じかん', meaning: 'Waktu' },
    ],
  },
];

export const KANJI_PRACTICE_MODE_META: Array<{
  id: KanjiPracticeMode;
  title: string;
  jpLabel: string;
  desc: string;
}> = [
  { id: 'recognition', title: 'Recognition', jpLabel: '漢字認識', desc: 'Kenali karakter Kanji, arti, Onyomi, Kunyomi & konteks kata.' },
  { id: 'reading', title: 'Reading Challenge', jpLabel: '読み方', desc: 'Baca Kanji & Jukugo ke Hiragana dengan furigana pembahasan.' },
  { id: 'meaning', title: 'Meaning Challenge', jpLabel: '意味理解', desc: 'Pahami makna Indonesia & Inggris tanpa kebingungan konteks.' },
  { id: 'writing', title: 'Writing Practice', jpLabel: '書き取り', desc: 'Guided Mode (urutan goresan) & Free Practice di kanvas.' },
  { id: 'radical', title: 'Component & Radical', jpLabel: '部首・構成', desc: 'Identifikasi radikal pembentuk & kesamaan komponen Kanji.' },
  { id: 'jukugo', title: 'Jukugo Practice', jpLabel: '熟語練習', desc: 'Latihan kata majemuk Kanji, bacaan, dan kelengkapan kata.' },
  { id: 'context', title: 'Context Challenge', jpLabel: '文脈漢字', desc: 'Tebak bacaan & makna Kanji dalam kalimat lengkap + terjemahan.' },
  { id: 'similar', title: 'Similar Kanji', jpLabel: '類似漢字', desc: 'Bedakan Kanji mirip seperti 未/末, 土/士, 待/持, 日/目.' },
  { id: 'memory', title: 'Memory Challenge', jpLabel: '記憶テスト', desc: 'Active recall arti, bacaan, dan karakter dari ingatan.' },
  { id: 'mixed', title: 'Mixed Challenge', jpLabel: '総合テスト', desc: 'Latihan campuran seimbang dari seluruh kategori Kanji.' },
];

const ADAPTIVE_KEY = 'zenora_kanji_adaptive_v1';
const HISTORY_KEY = 'zenora_kanji_practice_history_v1';
const RECENT_QIDS_KEY = 'zenora_kanji_recent_qids_v1';

export interface CategoryPerf {
  attempts: number;
  correct: number;
  recentOutcomes: boolean[]; // last 8 outcomes
  currentDifficulty: PracticeDifficulty;
}

export type AdaptiveState = Record<string, CategoryPerf>;

export interface KanjiPracticeSessionRecord {
  id: string;
  date: string;
  mode: KanjiPracticeMode;
  level: JLPTLevel | 'ALL';
  difficulty: DifficultySetting;
  score: number;
  total: number;
  accuracy: number;
  durationSeconds: number;
  weakestSubcategory?: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function loadPracticeAdaptiveState(): AdaptiveState {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(ADAPTIVE_KEY);
    return raw ? (JSON.parse(raw) as AdaptiveState) : {};
  } catch {
    return {};
  }
}

export function recordPracticePerformance(
  category: KanjiPracticeMode,
  isCorrect: boolean
): PracticeDifficulty {
  const state = loadPracticeAdaptiveState();
  const prev: CategoryPerf = state[category] || {
    attempts: 0,
    correct: 0,
    recentOutcomes: [],
    currentDifficulty: 'easy',
  };
  const recentOutcomes = [...prev.recentOutcomes, isCorrect].slice(-8);
  const attempts = prev.attempts + 1;
  const correct = prev.correct + (isCorrect ? 1 : 0);

  let nextDiff: PracticeDifficulty = prev.currentDifficulty;
  if (recentOutcomes.length >= 3) {
    const windowAcc = recentOutcomes.filter(Boolean).length / recentOutcomes.length;
    if (windowAcc >= 0.8 && recentOutcomes.slice(-3).every(Boolean)) {
      nextDiff = prev.currentDifficulty === 'easy' ? 'medium' : 'hard';
    } else if (windowAcc < 0.55) {
      nextDiff = prev.currentDifficulty === 'hard' ? 'medium' : 'easy';
    }
  }

  state[category] = { attempts, correct, recentOutcomes, currentDifficulty: nextDiff };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ADAPTIVE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota
    }
  }
  return nextDiff;
}

export function computeRecommendedDifficulty(category: KanjiPracticeMode): PracticeDifficulty {
  const state = loadPracticeAdaptiveState();
  return state[category]?.currentDifficulty || 'easy';
}

export function loadPracticeSessionHistory(): KanjiPracticeSessionRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as KanjiPracticeSessionRecord[]) : [];
  } catch {
    return [];
  }
}

export function savePracticeSessionHistory(record: KanjiPracticeSessionRecord): void {
  if (typeof window === 'undefined') return;
  const prev = loadPracticeSessionHistory();
  const next = [record, ...prev].slice(0, 30);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota
  }
}

function loadRecentQuestionIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_QIDS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function markQuestionsSeen(ids: string[]): void {
  if (typeof window === 'undefined' || ids.length === 0) return;
  const merged = Array.from(new Set([...ids, ...loadRecentQuestionIds()])).slice(0, 120);
  try {
    localStorage.setItem(RECENT_QIDS_KEY, JSON.stringify(merged));
  } catch {
    // Ignore quota
  }
}

function cleanReading(raw?: string): string {
  if (!raw || raw === '-' || raw === '—') return '';
  return raw.split(/[・,、\s]+/)[0]?.trim() || '';
}

function pickDistractors(
  pool: KanjiItem[],
  target: KanjiItem,
  extractor: (k: KanjiItem) => string,
  count = 3
): string[] {
  const correct = extractor(target).trim();
  const candidates = shuffle(pool)
    .map((k) => extractor(k).trim())
    .filter((v) => v && v !== '-' && v !== '—' && v !== correct);
  const unique = Array.from(new Set(candidates)).slice(0, count);
  return shuffle([correct, ...unique]);
}

function filterPool(
  allKanji: KanjiItem[],
  level: JLPTLevel | 'ALL',
  difficulty: PracticeDifficulty,
  learnedIds?: number[],
  onlyLearned?: boolean
): KanjiItem[] {
  let pool = level === 'ALL' ? allKanji : allKanji.filter((k) => k.jlpt === level);
  if (onlyLearned && learnedIds && learnedIds.length >= 4) {
    const learnedSet = new Set(learnedIds);
    const sub = pool.filter((k) => learnedSet.has(k.id));
    if (sub.length >= 4) pool = sub;
  }
  if (difficulty === 'easy') {
    const lowStroke = pool.filter((k) => k.strokeCount <= 8);
    if (lowStroke.length >= 8) return lowStroke;
  } else if (difficulty === 'hard') {
    const highStroke = pool.filter((k) => k.strokeCount >= 9);
    if (highStroke.length >= 8) return highStroke;
  }
  return pool.length > 0 ? pool : allKanji;
}

export interface GenerateKanjiPracticeParams {
  mode: KanjiPracticeMode;
  level: JLPTLevel | 'ALL';
  difficultySetting: DifficultySetting;
  count: number;
  allKanji: KanjiItem[];
  allJukugo: JukugoItem[];
  radicals: RadicalItem[];
  learnedKanjiIds: number[];
  onlyLearned?: boolean;
}

export function generateKanjiPracticeQuestions(
  params: GenerateKanjiPracticeParams
): KanjiPracticeQuestion[] {
  const {
    mode,
    level,
    difficultySetting,
    count,
    allKanji,
    allJukugo,
    radicals,
    learnedKanjiIds,
    onlyLearned,
  } = params;

  const effectiveDiff: PracticeDifficulty =
    difficultySetting === 'auto' ? computeRecommendedDifficulty(mode) : difficultySetting;

  const pool = filterPool(allKanji, level, effectiveDiff, learnedKanjiIds, onlyLearned);
  const recentSet = new Set(loadRecentQuestionIds());
  const kanjiByChar = new Map(allKanji.map((k) => [k.kanji, k]));

  const buildOne = (subMode: Exclude<KanjiPracticeMode, 'mixed'>, idx: number): KanjiPracticeQuestion => {
    const target = shuffle(pool)[0] || allKanji[idx % allKanji.length];

    if (subMode === 'recognition') {
      const variant = idx % 3;
      if (variant === 0) {
        return {
          id: `rec-k2m-${target.id}`,
          category: 'recognition',
          subcategory: 'Kanji → Arti',
          difficulty: effectiveDiff,
          jlptLevel: target.jlpt,
          relatedMaterialId: target.id,
          kanjiItem: target,
          questionType: 'mcq',
          prompt: `Apa arti utama dari karakter Kanji "${target.kanji}"?`,
          displayChar: target.kanji,
          options: pickDistractors(pool, target, (k) => k.meaning),
          correctAnswer: target.meaning,
          explanation: `${target.kanji} (${target.reading}) berarti "${target.meaning}" (${target.meaningEn}). ON: ${target.onyomi || '—'} · KUN: ${target.kunyomi || '—'}.`,
          source: 'KANJIDIC2 / Kurikulum ZENORA',
          active: true,
        };
      }
      if (variant === 1) {
        return {
          id: `rec-m2k-${target.id}`,
          category: 'recognition',
          subcategory: 'Arti → Kanji',
          difficulty: effectiveDiff,
          jlptLevel: target.jlpt,
          relatedMaterialId: target.id,
          kanjiItem: target,
          questionType: 'mcq',
          prompt: `Pilih karakter Kanji yang memiliki arti "${target.meaning}":`,
          subPrompt: `English: ${target.meaningEn}`,
          options: pickDistractors(pool, target, (k) => k.kanji),
          correctAnswer: target.kanji,
          explanation: `"${target.meaning}" ditulis dengan Kanji ${target.kanji} (bacaan: ${target.reading}, ${target.strokeCount} goresan).`,
          source: 'KANJIDIC2 / Kurikulum ZENORA',
          active: true,
        };
      }
      const hasOn = Boolean(cleanReading(target.onyomi));
      const readLabel = hasOn ? 'Onyomi' : 'Kunyomi';
      const ans = hasOn ? cleanReading(target.onyomi) : cleanReading(target.kunyomi) || target.reading;
      return {
        id: `rec-onkun-${target.id}`,
        category: 'recognition',
        subcategory: `Kenali ${readLabel}`,
        difficulty: effectiveDiff,
        jlptLevel: target.jlpt,
        relatedMaterialId: target.id,
        kanjiItem: target,
        questionType: 'mcq',
        prompt: `Manakah bacaan ${readLabel} yang tepat untuk Kanji "${target.kanji}"?`,
        displayChar: target.kanji,
        options: pickDistractors(
          pool,
          target,
          (k) => (hasOn ? cleanReading(k.onyomi) : cleanReading(k.kunyomi)) || k.reading
        ),
        correctAnswer: ans,
        explanation: `${target.kanji} (${target.meaning}) memiliki ${readLabel}: ${ans} (${kanaToRomaji(ans)}).`,
        source: 'KANJIDIC2',
        active: true,
      };
    }

    if (subMode === 'reading') {
      const jkPool = allJukugo.filter((j) => level === 'ALL' || j.level === level);
      const jk = (jkPool.length > 0 ? shuffle(jkPool)[0] : shuffle(allJukugo)[0]) || null;
      if (jk && idx % 2 === 0) {
        const linked = kanjiByChar.get(jk.constituentKanji[0]) || target;
        const dist = shuffle(allJukugo)
          .filter((x) => x.hiragana !== jk.hiragana)
          .slice(0, 3)
          .map((x) => x.hiragana);
        return {
          id: `read-jk-${jk.id}`,
          category: 'reading',
          subcategory: 'Bacaan Jukugo',
          difficulty: effectiveDiff,
          jlptLevel: jk.level,
          relatedMaterialId: linked.id,
          kanjiItem: linked,
          questionType: 'mcq',
          prompt: `Bagaimana cara membaca kata majemuk "${jk.word}"?`,
          subPrompt: `Arti: ${jk.meaningId}`,
          displayChar: jk.word,
          furigana: jk.hiragana,
          translationId: jk.meaningId,
          translationEn: jk.meaningEn,
          options: shuffle([jk.hiragana, ...dist]),
          correctAnswer: jk.hiragana,
          explanation: `${jk.word} dibaca "${jk.hiragana}" (${jk.romaji}). ${jk.constituentNote}`,
          source: jk.source,
          active: true,
        };
      }
      return {
        id: `read-k-${target.id}`,
        category: 'reading',
        subcategory: 'Kanji → Hiragana',
        difficulty: effectiveDiff,
        jlptLevel: target.jlpt,
        relatedMaterialId: target.id,
        kanjiItem: target,
        questionType: 'mcq',
        prompt: `Pilih bacaan utama untuk Kanji "${target.kanji}" (${target.meaning}):`,
        displayChar: target.kanji,
        furigana: target.reading,
        options: pickDistractors(pool, target, (k) => k.reading),
        correctAnswer: target.reading,
        explanation: `${target.kanji} dibaca ${target.reading} (${kanaToRomaji(target.reading)}). ON: ${target.onyomi || '—'} · KUN: ${target.kunyomi || '—'}.`,
        source: 'KANJIDIC2',
        active: true,
      };
    }

    if (subMode === 'meaning') {
      const useEn = idx % 2 === 1 && Boolean(target.meaningEn);
      return {
        id: `mean-${useEn ? 'en' : 'id'}-${target.id}`,
        category: 'meaning',
        subcategory: useEn ? 'Kanji → English' : 'Kanji → Indonesia',
        difficulty: effectiveDiff,
        jlptLevel: target.jlpt,
        relatedMaterialId: target.id,
        kanjiItem: target,
        questionType: 'mcq',
        prompt: useEn
          ? `What is the English meaning of "${target.kanji}"?`
          : `Manakah arti bahasa Indonesia yang tepat untuk "${target.kanji}"?`,
        subPrompt: `Kategori: ${target.category} · ${target.strokeCount} goresan`,
        displayChar: target.kanji,
        options: pickDistractors(pool, target, (k) => (useEn ? k.meaningEn : k.meaning)),
        correctAnswer: useEn ? target.meaningEn : target.meaning,
        explanation: `${target.kanji} (${target.reading}) berarti "${target.meaning}" / "${target.meaningEn}".`,
        source: 'KANJIDIC2 / Kurikulum ZENORA',
        active: true,
      };
    }

    if (subMode === 'writing') {
      return {
        id: `write-${target.id}`,
        category: 'writing',
        subcategory: 'Menulis Goresan',
        difficulty: effectiveDiff,
        jlptLevel: target.jlpt,
        relatedMaterialId: target.id,
        kanjiItem: target,
        questionType: 'writing',
        prompt: `Tuliskan Kanji "${target.meaning}" (${target.reading})`,
        subPrompt: `${target.strokeCount} goresan · ${target.jlpt}`,
        displayChar: target.kanji,
        correctAnswer: target.kanji,
        explanation: `${target.kanji} terdiri dari ${target.strokeCount} goresan. ${target.strokeRules || ''}`,
        source: 'KanjiVG',
        active: true,
      };
    }

    if (subMode === 'radical') {
      const rad = radicals[idx % radicals.length];
      const exampleChar = rad.exampleKanji[0];
      const linked = kanjiByChar.get(exampleChar) || target;
      const dist = shuffle(radicals)
        .filter((r) => r.id !== rad.id)
        .slice(0, 3)
        .map((r) => `${r.radical} (${r.nameId})`);
      const correct = `${rad.radical} (${rad.nameId})`;
      return {
        id: `rad-${rad.id}-${exampleChar}`,
        category: 'radical',
        subcategory: 'Identifikasi Radikal',
        difficulty: effectiveDiff,
        jlptLevel: linked.jlpt,
        relatedMaterialId: linked.id,
        kanjiItem: linked,
        questionType: 'mcq',
        prompt: `Radikal pembentuk utama pada Kanji "${exampleChar}" adalah:`,
        subPrompt: `Posisi umum: ${rad.position}`,
        displayChar: exampleChar,
        options: shuffle([correct, ...dist]),
        correctAnswer: correct,
        explanation: `Kanji ${exampleChar} menggunakan radikal ${rad.radical} (${rad.variants.join(', ')}) yang bermakna "${rad.meaningId}". Contoh lain: ${rad.exampleKanji.join(', ')}.`,
        source: rad.source,
        active: true,
      };
    }

    if (subMode === 'jukugo') {
      const jkPool = allJukugo.filter((j) => level === 'ALL' || j.level === level);
      const jk = shuffle(jkPool.length > 0 ? jkPool : allJukugo)[0];
      const linked = kanjiByChar.get(jk.constituentKanji[0]) || target;
      if (idx % 2 === 0 && jk.constituentKanji.length >= 2) {
        const missing = jk.constituentKanji[0];
        const masked = jk.word.replace(missing, '＿');
        return {
          id: `jk-fill-${jk.id}`,
          category: 'jukugo',
          subcategory: 'Lengkapi Jukugo',
          difficulty: effectiveDiff,
          jlptLevel: jk.level,
          relatedMaterialId: linked.id,
          kanjiItem: linked,
          questionType: 'mcq',
          prompt: `Lengkapi Kanji yang hilang pada kata "${masked}" (${jk.hiragana}):`,
          subPrompt: `Arti: ${jk.meaningId}`,
          displayChar: masked,
          options: pickDistractors(pool, linked, (k) => k.kanji),
          correctAnswer: missing,
          explanation: `Kata lengkapnya adalah ${jk.word} (${jk.hiragana} · ${jk.meaningId}). ${jk.constituentNote}`,
          source: jk.source,
          active: true,
        };
      }
      const dist = shuffle(allJukugo)
        .filter((x) => x.meaningId !== jk.meaningId)
        .slice(0, 3)
        .map((x) => x.meaningId);
      return {
        id: `jk-mean-${jk.id}`,
        category: 'jukugo',
        subcategory: 'Arti Jukugo',
        difficulty: effectiveDiff,
        jlptLevel: jk.level,
        relatedMaterialId: linked.id,
        kanjiItem: linked,
        questionType: 'mcq',
        prompt: `Apa arti dari kata majemuk "${jk.word}" (${jk.hiragana})?`,
        displayChar: jk.word,
        furigana: jk.hiragana,
        options: shuffle([jk.meaningId, ...dist]),
        correctAnswer: jk.meaningId,
        explanation: `${jk.word} (${jk.hiragana}) berarti "${jk.meaningId}" (${jk.meaningEn}). Contoh: ${jk.exampleJp} (${jk.exampleId})`,
        source: jk.source,
        active: true,
      };
    }

    if (subMode === 'context') {
      const candidates = shuffle(pool).filter((k) => Boolean(CURATED_KANJI_SENTENCES[k.kanji]?.length));
      const ctxKanji = candidates[0] || target;
      const sList = CURATED_KANJI_SENTENCES[ctxKanji.kanji];
      const sent = sList ? sList[idx % sList.length] : null;
      if (sent) {
        return {
          id: `ctx-${ctxKanji.id}-${idx % sList.length}`,
          category: 'context',
          subcategory: 'Kanji dalam Kalimat',
          difficulty: effectiveDiff,
          jlptLevel: ctxKanji.jlpt,
          relatedMaterialId: ctxKanji.id,
          kanjiItem: ctxKanji,
          questionType: 'mcq',
          prompt: `Dalam kalimat berikut, apa arti dari Kanji "${ctxKanji.kanji}"?`,
          contextSentence: sent.sentence,
          furigana: sent.furigana,
          translationId: sent.indonesian,
          translationEn: sent.english,
          options: pickDistractors(pool, ctxKanji, (k) => k.meaning),
          correctAnswer: ctxKanji.meaning,
          explanation: `${sent.sentence} (${sent.indonesian}). Catatan: ${sent.grammarNote || ctxKanji.meaningEn}`,
          source: 'Kurikulum Kalimat ZENORA',
          active: true,
        };
      }
      return buildOne('meaning', idx);
    }

    if (subMode === 'similar') {
      const simPool = SIMILAR_KANJI_PAIRS.filter((p) => level === 'ALL' || p.level === level);
      const pair = shuffle(simPool.length > 0 ? simPool : SIMILAR_KANJI_PAIRS)[0];
      const chosenEx = pair.examples[idx % pair.examples.length];
      const linked = kanjiByChar.get(chosenEx.kanji) || target;
      const extraDistractors = shuffle(pool)
        .map((k) => k.kanji)
        .filter((c) => !pair.chars.includes(c))
        .slice(0, 2);
      return {
        id: `sim-${pair.id}-${chosenEx.kanji}`,
        category: 'similar',
        subcategory: 'Diferensiasi Kanji Mirip',
        difficulty: effectiveDiff,
        jlptLevel: pair.level,
        relatedMaterialId: linked.id,
        kanjiItem: linked,
        questionType: 'mcq',
        prompt: `Pilih Kanji yang tepat untuk melengkapi kata "${chosenEx.word.replace(chosenEx.kanji, '＿')}" (${chosenEx.reading}):`,
        subPrompt: `Arti: ${chosenEx.meaning}`,
        displayChar: `${pair.chars[0]} vs ${pair.chars[1]}`,
        options: shuffle([pair.chars[0], pair.chars[1], ...extraDistractors]),
        correctAnswer: chosenEx.kanji,
        explanation: `${pair.differenceNote} Contoh: ${chosenEx.word} (${chosenEx.reading} = ${chosenEx.meaning}).`,
        source: 'KANJIDIC2 / Analisis Bentuk',
        active: true,
      };
    }

    // subMode === 'memory'
    const askMeaning = idx % 2 === 0;
    return {
      id: `mem-${askMeaning ? 'm' : 'r'}-${target.id}`,
      category: 'memory',
      subcategory: askMeaning ? 'Meaning Recall' : 'Reading Recall',
      difficulty: effectiveDiff,
      jlptLevel: target.jlpt,
      relatedMaterialId: target.id,
      kanjiItem: target,
      questionType: 'input',
      prompt: askMeaning
        ? `Ketikkan arti bahasa Indonesia dari Kanji "${target.kanji}":`
        : `Ketikkan bacaan (Hiragana/Romaji) dari Kanji "${target.kanji}" (${target.meaning}):`,
      displayChar: target.kanji,
      correctAnswer: askMeaning ? target.meaning : target.reading,
      acceptableAnswers: askMeaning
        ? [target.meaning.toLowerCase(), target.meaningEn.toLowerCase()]
        : [
            target.reading.toLowerCase(),
            kanaToRomaji(target.reading).toLowerCase(),
            cleanReading(target.onyomi).toLowerCase(),
            cleanReading(target.kunyomi).toLowerCase(),
          ].filter(Boolean),
      explanation: `${target.kanji} dibaca ${target.reading} (${kanaToRomaji(target.reading)}), artinya "${target.meaning}" (${target.meaningEn}).`,
      source: 'KANJIDIC2',
      active: true,
    };
  };

  const mixedModes: Array<Exclude<KanjiPracticeMode, 'mixed'>> = [
    'recognition',
    'reading',
    'meaning',
    'radical',
    'jukugo',
    'context',
    'similar',
  ];

  const generated: KanjiPracticeQuestion[] = [];
  const usedIds = new Set<string>();
  let guard = 0;

  while (generated.length < count && guard < count * 8) {
    guard++;
    const subMode =
      mode === 'mixed' ? mixedModes[generated.length % mixedModes.length] : mode;
    const q = buildOne(subMode, generated.length + guard);
    if (usedIds.has(q.id)) continue;
    if (recentSet.has(q.id) && guard < count * 4) continue;
    usedIds.add(q.id);
    generated.push(q);
  }

  return generated;
}
