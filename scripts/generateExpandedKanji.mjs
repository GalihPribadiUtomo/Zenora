import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const kd = require('kanji-data');

const existingKanji = new Set();
for (const file of ['src/data/kanjiDataN5.ts', 'src/data/kanjiDataN4A.ts', 'src/data/kanjiDataN4B.ts']) {
  const txt = fs.readFileSync(file, 'utf8');
  for (const m of txt.matchAll(/"kanji":\s*"([^"]+)"/g)) existingKanji.add(m[1]);
}
const advTxt = fs.readFileSync('src/data/jlptN3toN1Data.ts', 'utf8');
for (const m of advTxt.matchAll(/kanji:\s*'([^']+)'/g)) existingKanji.add(m[1]);

const existingJukugo = new Set();
const jkTxt = fs.readFileSync('src/data/jukugoAndRadicalsData.ts', 'utf8');
for (const m of jkTxt.matchAll(/word:\s*'([^']+)'/g)) existingJukugo.add(m[1]);

function pickPriorityWords(ch, max = 2) {
  const raw = kd.getWords(ch) || [];
  const out = [];
  for (const w of raw) {
    const v = w.variants?.[0];
    if (!v || !v.written || !v.pronounced) continue;
    if (!v.priorities || v.priorities.length === 0) continue;
    if (v.written.length < 2 || v.written.length > 4) continue;
    if (/[\u3040-\u309F\u30A0-\u30FF]/.test(v.written)) continue;
    const gloss = w.meanings?.[0]?.glosses?.[0];
    if (!gloss) continue;
    out.push({ word: v.written, reading: v.pronounced, meaning: gloss });
    if (out.length >= max) break;
  }
  return out;
}

const expandedKanji = [];
let nextId = 2001;
const limits = { 3: 367, 2: 367, 1: 300 };

for (const lvlNum of [3, 2, 1]) {
  const chars = kd
    .getJlpt(lvlNum)
    .map((c) => kd.get(c))
    .filter(Boolean)
    .sort((a, b) => (a.freq_mainichi_shinbun || 9999) - (b.freq_mainichi_shinbun || 9999));

  let added = 0;
  for (const info of chars) {
    if (added >= limits[lvlNum]) break;
    if (existingKanji.has(info.kanji)) continue;
    existingKanji.add(info.kanji);

    const on = (info.on_readings || []).join('・') || '-';
    const kun = (info.kun_readings || []).join('・') || '-';
    const meaningEn = (info.meanings || []).slice(0, 3).join(', ') || info.heisig_en || '-';
    const examples = pickPriorityWords(info.kanji, 2);
    const primaryReading = (info.kun_readings?.[0] || info.on_readings?.[0] || '').replace(/\./g, '');

    expandedKanji.push({
      id: nextId++,
      kanji: info.kanji,
      reading: primaryReading,
      meaning: meaningEn,
      meaningEn,
      strokeCount: info.stroke_count || 1,
      onyomi: on,
      kunyomi: kun,
      jlpt: `N${lvlNum}`,
      category: 'Sifat & Keadaan',
      bab: lvlNum === 3 ? 51 : lvlNum === 2 ? 52 : 53,
      strokeRules: `Referensi KANJIDIC2 & KanjiVG (${info.stroke_count || 1} goresan).`,
      examples,
    });
    added++;
  }
}

const expandedJukugo = [];
let jkIdx = 1;
for (const lvlNum of [5, 4, 3, 2, 1]) {
  const chars = kd
    .getJlpt(lvlNum)
    .map((c) => kd.get(c))
    .filter(Boolean)
    .sort((a, b) => (a.freq_mainichi_shinbun || 9999) - (b.freq_mainichi_shinbun || 9999));

  let lvlCount = 0;
  for (const info of chars) {
    if (lvlCount >= 80) break;
    const words = pickPriorityWords(info.kanji, 2);
    for (const w of words) {
      if (lvlCount >= 80) break;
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
        type: len === 2 ? 'Nijijukugo (2 Kanji)' : len === 3 ? 'Sanjijukugo (3 Kanji)' : 'Yojijukugo (4 Kanji)',
        partOfSpeech: 'Kata Benda / Umum',
        meaningId: w.meaning,
        meaningEn: w.meaning,
        constituentKanji: [...w.word],
        constituentNote: `Gabungan karakter ${[...w.word].join(' + ')}.`,
        exampleJp: `${w.word}（${w.reading}）`,
        exampleId: w.meaning,
        usageNote: 'Kosakata gabungan terverifikasi JMdict (prioritas umum).',
        source: 'JMdict / KANJIDIC2',
        status: 'VERIFIED',
      });
      lvlCount++;
    }
  }
}

fs.writeFileSync(
  'src/data/kanjiExpandedN3toN1.ts',
  `import type { KanjiItem } from '../types';\n\nexport const EXPANDED_KANJI_N3_N1: KanjiItem[] = ${JSON.stringify(expandedKanji)};\n`
);
fs.writeFileSync(
  'src/data/jukugoExpandedData.ts',
  `import type { JukugoItem } from './jukugoAndRadicalsData';\n\nexport const EXPANDED_JUKUGO_DATA: JukugoItem[] = ${JSON.stringify(expandedJukugo)};\n`
);

console.log({ expandedKanjiCount: expandedKanji.length, expandedJukugoCount: expandedJukugo.length });
