import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const kd = require('kanji-data');

const existingKanji = new Set();
const allKanjiChars = new Set();
for (const file of ['src/data/kanjiDataN5.ts', 'src/data/kanjiDataN4A.ts', 'src/data/kanjiDataN4B.ts']) {
  const txt = fs.readFileSync(file, 'utf8');
  for (const m of txt.matchAll(/"kanji":\s*"([^"]+)"/g)) {
    existingKanji.add(m[1]);
    allKanjiChars.add(m[1]);
  }
}
const advTxt = fs.readFileSync('src/data/jlptN3toN1Data.ts', 'utf8');
for (const m of advTxt.matchAll(/kanji:\s*'([^']+)'/g)) {
  existingKanji.add(m[1]);
  allKanjiChars.add(m[1]);
}

const existingJukugo = new Set();
const jkTxt = fs.readFileSync('src/data/jukugoAndRadicalsData.ts', 'utf8');
for (const m of jkTxt.matchAll(/word:\s*'([^']+)'/g)) existingJukugo.add(m[1]);

function pickWords(ch, max = 2, requirePriority = true) {
  const raw = kd.getWords(ch) || [];
  const out = [];
  for (const w of raw) {
    const v = w.variants?.[0];
    if (!v || !v.written || !v.pronounced) continue;
    if (requirePriority && (!v.priorities || v.priorities.length === 0)) continue;
    if (v.written.length < 2 || v.written.length > 5) continue;
    if (/[\u3040-\u309F\u30A0-\u30FF]/.test(v.written)) continue;
    const gloss = w.meanings?.[0]?.glosses?.[0];
    if (!gloss) continue;
    out.push({ word: v.written, reading: v.pronounced, meaning: gloss });
    if (out.length >= max) break;
  }
  return out;
}

function pickPriorityWords(ch, max = 2) {
  const preferred = pickWords(ch, max, true);
  if (preferred.length >= max) return preferred;
  const fallback = pickWords(ch, max, false);
  const seen = new Set(preferred.map((p) => p.word));
  for (const item of fallback) {
    if (seen.has(item.word)) continue;
    preferred.push(item);
    seen.add(item.word);
    if (preferred.length >= max) break;
  }
  return preferred;
}

const expandedKanji = [];
let nextId = 2001;

const jlpt3Chars = kd.getJlpt(3).map((c) => kd.get(c)).filter(Boolean);
const jlpt2Chars = kd.getJlpt(2).map((c) => kd.get(c)).filter(Boolean);
const jlpt1Chars = kd.getJlpt(1).map((c) => kd.get(c)).filter(Boolean);
const jouyouChars = [1, 2, 3, 4, 5, 6, 8]
  .flatMap((g) => kd.getGrade(g))
  .map((c) => kd.get(c))
  .filter(Boolean)
  .sort((a, b) => (a.freq_mainichi_shinbun || 9999) - (b.freq_mainichi_shinbun || 9999));

function getKvgStrokeCount(ch) {
  const cp = ch.codePointAt(0);
  if (!cp) return null;
  const hex = cp.toString(16).padStart(5, '0');
  const svgPath = path.join('node_modules/@madcat/kanjivg/dist/main', `${hex}.svg`);
  if (!fs.existsSync(svgPath)) return null;
  const svg = fs.readFileSync(svgPath, 'utf8');
  const paths = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)];
  return paths.length > 0 ? paths.length : null;
}

function buildKanjiEntry(info, jlptLevel) {
  const on = (info.on_readings || []).join('・') || '-';
  const kun = (info.kun_readings || []).join('・') || '-';
  const meaningEn = (info.meanings || []).slice(0, 3).join(', ') || info.heisig_en || '-';
  const examples = pickPriorityWords(info.kanji, 2);
  const primaryReading = (info.kun_readings?.[0] || info.on_readings?.[0] || '').replace(/\./g, '');
  const lvlNum = Number(jlptLevel.replace('N', ''));
  const kvgCount = getKvgStrokeCount(info.kanji);
  const finalStrokeCount = kvgCount || info.stroke_count || 1;

  return {
    id: nextId++,
    kanji: info.kanji,
    reading: primaryReading,
    meaning: meaningEn,
    meaningEn,
    strokeCount: finalStrokeCount,
    onyomi: on,
    kunyomi: kun,
    jlpt: jlptLevel,
    category: 'Sifat & Keadaan',
    bab: lvlNum === 3 ? 51 : lvlNum === 2 ? 52 : 53,
    ...(info.grade ? { grade: info.grade } : {}),
    ...(info.freq_mainichi_shinbun ? { freq: info.freq_mainichi_shinbun } : {}),
    ...(info.name_readings?.length ? { nameReadings: info.name_readings.slice(0, 5) } : {}),
    sourceStatus: examples.length > 0 && on !== '-' ? 'VERIFIED' : 'PARTIAL',
    strokeRules: `Referensi KANJIDIC2 & KanjiVG (${finalStrokeCount} goresan).`,
    examples,
  };
}

const allVerifiedPool = kd
  .getAll()
  .map((c) => kd.get(c))
  .filter((info) => {
    if (!info) return false;
    const hasReading = (info.on_readings?.length || 0) > 0 || (info.kun_readings?.length || 0) > 0;
    const hasMeaning = (info.meanings?.length || 0) > 0 || Boolean(info.heisig_en);
    return hasReading && hasMeaning && getKvgStrokeCount(info.kanji) !== null;
  })
  .sort((a, b) => (a.freq_mainichi_shinbun || 99999) - (b.freq_mainichi_shinbun || 99999));

let n3Count = 0;
for (const info of [...jlpt3Chars, ...jouyouChars.filter((c) => (c.grade || 9) <= 4)]) {
  if (n3Count >= 365) break;
  if (existingKanji.has(info.kanji)) continue;
  existingKanji.add(info.kanji);
  allKanjiChars.add(info.kanji);
  expandedKanji.push(buildKanjiEntry(info, 'N3'));
  n3Count++;
}

let n2Count = 0;
for (const info of [...jlpt2Chars, ...jouyouChars, ...allVerifiedPool]) {
  if (n2Count >= 1020) break;
  if (existingKanji.has(info.kanji)) continue;
  existingKanji.add(info.kanji);
  allKanjiChars.add(info.kanji);
  expandedKanji.push(buildKanjiEntry(info, 'N2'));
  n2Count++;
}

let n1Count = 0;
for (const info of [...jlpt1Chars, ...jouyouChars, ...allVerifiedPool]) {
  if (n1Count >= 2050) break;
  if (existingKanji.has(info.kanji)) continue;
  existingKanji.add(info.kanji);
  allKanjiChars.add(info.kanji);
  expandedKanji.push(buildKanjiEntry(info, 'N1'));
  n1Count++;
}

const expandedJukugo = [];
let jkIdx = 1;
const jukugoTargetPerLevel = 500;
const levelPools = {
  5: kd.getJlpt(5),
  4: kd.getJlpt(4),
  3: [...kd.getJlpt(3), ...kd.getGrade(3)],
  2: [...kd.getJlpt(2), ...kd.getGrade(5), ...kd.getGrade(6)],
  1: [...kd.getJlpt(1), ...kd.getGrade(8)],
};

for (const lvlNum of [5, 4, 3, 2, 1]) {
  const chars = [...new Set(levelPools[lvlNum])]
    .map((c) => kd.get(c))
    .filter(Boolean)
    .sort((a, b) => (a.freq_mainichi_shinbun || 9999) - (b.freq_mainichi_shinbun || 9999));

  let lvlCount = 0;
  for (const info of chars) {
    if (lvlCount >= jukugoTargetPerLevel) break;
    const words = pickPriorityWords(info.kanji, 4);
    for (const w of words) {
      if (lvlCount >= jukugoTargetPerLevel) break;
      if (existingJukugo.has(w.word)) continue;
      existingJukugo.add(w.word);
      const len = [...w.word].length;
      expandedJukugo.push({
        id: `jkx-n${lvlNum}-${jkIdx++}`,
        word: w.word,
        furigana: w.reading,
        hiragana: w.reading,
        romaji: w.reading,
        level: `N${lvlNum}`,
        type: len === 2 ? 'Nijijukugo (2 Kanji)' : len === 3 ? 'Sanjijukugo (3 Kanji)' : len === 4 ? 'Yojijukugo (4 Kanji)' : 'Jukugo (5+ Kanji)',
        partOfSpeech: 'Kata Benda / Umum',
        meaningId: w.meaning,
        meaningEn: w.meaning,
        constituentKanji: [...w.word],
        constituentNote: `Gabungan karakter ${[...w.word].join(' + ')}.`,
        exampleJp: `${w.word}（${w.reading}）`,
        exampleId: w.meaning,
        usageNote: 'Kosakata gabungan terverifikasi JMdict.',
        source: 'JMdict / KANJIDIC2',
        status: 'VERIFIED',
      });
      lvlCount++;
    }
  }
}

const n3n2Kanji = expandedKanji.filter((k) => k.jlpt === 'N3' || k.jlpt === 'N2');
const n3n2Half = Math.ceil(n3n2Kanji.length / 2);
const n3n2Part1 = n3n2Kanji.slice(0, n3n2Half);
const n3n2Part2 = n3n2Kanji.slice(n3n2Half);

const n1Kanji = expandedKanji.filter((k) => k.jlpt === 'N1');
const n1Quarter = Math.ceil(n1Kanji.length / 4);
const n1Part1 = n1Kanji.slice(0, n1Quarter);
const n1Part2 = n1Kanji.slice(n1Quarter, n1Quarter * 2);
const n1Part3 = n1Kanji.slice(n1Quarter * 2, n1Quarter * 3);
const n1Part4 = n1Kanji.slice(n1Quarter * 3);

fs.writeFileSync(
  'src/data/kanjiExpandedN3N2.ts',
  `import type { KanjiItem } from '../types';\n\nexport const EXPANDED_KANJI_N3_N2: KanjiItem[] = ${JSON.stringify(n3n2Part1)};\n`
);
fs.writeFileSync(
  'src/data/kanjiExpandedN2B.ts',
  `import type { KanjiItem } from '../types';\n\nexport const EXPANDED_KANJI_N2_B: KanjiItem[] = ${JSON.stringify(n3n2Part2)};\n`
);
fs.writeFileSync(
  'src/data/kanjiExpandedN1A.ts',
  `import type { KanjiItem } from '../types';\n\nexport const EXPANDED_KANJI_N1_A: KanjiItem[] = ${JSON.stringify(n1Part1)};\n`
);
fs.writeFileSync(
  'src/data/kanjiExpandedN1B.ts',
  `import type { KanjiItem } from '../types';\n\nexport const EXPANDED_KANJI_N1_B: KanjiItem[] = ${JSON.stringify(n1Part2)};\n`
);
fs.writeFileSync(
  'src/data/kanjiExpandedN1C.ts',
  `import type { KanjiItem } from '../types';\n\nexport const EXPANDED_KANJI_N1_C: KanjiItem[] = ${JSON.stringify(n1Part3)};\n`
);
fs.writeFileSync(
  'src/data/kanjiExpandedN1D.ts',
  `import type { KanjiItem } from '../types';\n\nexport const EXPANDED_KANJI_N1_D: KanjiItem[] = ${JSON.stringify(n1Part4)};\n`
);
fs.writeFileSync(
  'src/data/kanjiExpandedN3toN1.ts',
  `import type { KanjiItem } from '../types';\nimport { EXPANDED_KANJI_N3_N2 } from './kanjiExpandedN3N2';\nimport { EXPANDED_KANJI_N2_B } from './kanjiExpandedN2B';\nimport { EXPANDED_KANJI_N1_A } from './kanjiExpandedN1A';\nimport { EXPANDED_KANJI_N1_B } from './kanjiExpandedN1B';\nimport { EXPANDED_KANJI_N1_C } from './kanjiExpandedN1C';\nimport { EXPANDED_KANJI_N1_D } from './kanjiExpandedN1D';\n\nexport const EXPANDED_KANJI_N3_N1: KanjiItem[] = [\n  ...EXPANDED_KANJI_N3_N2,\n  ...EXPANDED_KANJI_N2_B,\n  ...EXPANDED_KANJI_N1_A,\n  ...EXPANDED_KANJI_N1_B,\n  ...EXPANDED_KANJI_N1_C,\n  ...EXPANDED_KANJI_N1_D,\n];\n`
);
const jkThird = Math.ceil(expandedJukugo.length / 3);
const jkPart1 = expandedJukugo.slice(0, jkThird);
const jkPart2 = expandedJukugo.slice(jkThird, jkThird * 2);
const jkPart3 = expandedJukugo.slice(jkThird * 2);

fs.writeFileSync(
  'src/data/jukugoExpandedPart1.ts',
  `import type { JukugoItem } from './jukugoAndRadicalsData';\n\nexport const EXPANDED_JUKUGO_PART1: JukugoItem[] = ${JSON.stringify(jkPart1)};\n`
);
fs.writeFileSync(
  'src/data/jukugoExpandedPart2.ts',
  `import type { JukugoItem } from './jukugoAndRadicalsData';\n\nexport const EXPANDED_JUKUGO_PART2: JukugoItem[] = ${JSON.stringify(jkPart2)};\n`
);
fs.writeFileSync(
  'src/data/jukugoExpandedPart3.ts',
  `import type { JukugoItem } from './jukugoAndRadicalsData';\n\nexport const EXPANDED_JUKUGO_PART3: JukugoItem[] = ${JSON.stringify(jkPart3)};\n`
);
fs.writeFileSync(
  'src/data/jukugoExpandedData.ts',
  `import type { JukugoItem } from './jukugoAndRadicalsData';\nimport { EXPANDED_JUKUGO_PART1 } from './jukugoExpandedPart1';\nimport { EXPANDED_JUKUGO_PART2 } from './jukugoExpandedPart2';\nimport { EXPANDED_JUKUGO_PART3 } from './jukugoExpandedPart3';\n\nexport const EXPANDED_JUKUGO_DATA: JukugoItem[] = [\n  ...EXPANDED_JUKUGO_PART1,\n  ...EXPANDED_JUKUGO_PART2,\n  ...EXPANDED_JUKUGO_PART3,\n];\n`
);

// Generate 16 KanjiVG stroke order shards in public/kanji-strokes/ for all 2,218 Kanji
const strokeOutDir = 'public/kanji-strokes';
fs.mkdirSync(strokeOutDir, { recursive: true });
const shards = Array.from({ length: 16 }, () => ({}));
let strokeCountFound = 0;

for (const ch of allKanjiChars) {
  const cp = ch.codePointAt(0);
  if (!cp) continue;
  const hex = cp.toString(16).padStart(5, '0');
  const svgPath = path.join('node_modules/@madcat/kanjivg/dist/main', `${hex}.svg`);
  const jsonPath = path.join('node_modules/@madcat/kanjivg/dist/main', `${hex}.json`);
  if (!fs.existsSync(svgPath)) continue;

  const svg = fs.readFileSync(svgPath, 'utf8');
  const paths = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
  if (paths.length === 0) continue;

  let starts = [];
  if (fs.existsSync(jsonPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      starts = parsed.map((item) => item.start).filter(Boolean);
    } catch {
      starts = [];
    }
  }
  shards[cp % 16][ch] = { paths, starts, viewBox: '0 0 109 109' };
  strokeCountFound++;
}

for (let i = 0; i < 16; i++) {
  fs.writeFileSync(path.join(strokeOutDir, `shard-${i}.json`), JSON.stringify(shards[i]));
}

console.log({
  expandedKanjiCount: expandedKanji.length,
  n3n2Count: n3n2Kanji.length,
  n1Count: n1Kanji.length,
  expandedJukugoCount: expandedJukugo.length,
  strokeShardsGenerated: strokeCountFound,
});
