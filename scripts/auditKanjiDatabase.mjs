import fs from 'node:fs';
import path from 'node:path';

const strokeTxt = fs.readFileSync('src/data/kanjiStrokeData.ts', 'utf8');
const strokeChars = new Set([...strokeTxt.matchAll(/^\s*"([^"]+)":\s*\{/gm)].map((m) => m[1]));

const seen = new Set();
let duplicates = 0;
const missingOnyomi = [];
const missingKunyomi = [];
const missingExamples = [];
const missingStrokeData = [];
const missingKanjiVG = [];
const byLevel = { N5: 0, N4: 0, N3: 0, N2: 0, N1: 0 };

function checkKanjiRecord(k) {
  if (!k.kanji) return;
  if (seen.has(k.kanji)) {
    duplicates++;
    return;
  }
  seen.add(k.kanji);
  if (k.jlpt && byLevel[k.jlpt] !== undefined) byLevel[k.jlpt]++;
  if (!k.onyomi || k.onyomi === '-') missingOnyomi.push(k.kanji);
  if (!k.kunyomi || k.kunyomi === '-') missingKunyomi.push(k.kanji);
  if (!k.examples || k.examples.length === 0) missingExamples.push(k.kanji);
  if (!strokeChars.has(k.kanji)) missingStrokeData.push(k.kanji);
  const hex = k.kanji.codePointAt(0).toString(16).padStart(5, '0');
  if (!fs.existsSync(path.join('node_modules/@madcat/kanjivg/dist/main', `${hex}.svg`))) {
    missingKanjiVG.push(k.kanji);
  }
}

for (const file of ['src/data/kanjiDataN5.ts', 'src/data/kanjiDataN4A.ts', 'src/data/kanjiDataN4B.ts']) {
  const txt = fs.readFileSync(file, 'utf8');
  const start = txt.indexOf('= [') + 2;
  const end = txt.lastIndexOf(']');
  const arr = JSON.parse(txt.slice(start, end + 1));
  arr.forEach(checkKanjiRecord);
}

for (const file of [
  'src/data/kanjiExpandedN3N2.ts',
  'src/data/kanjiExpandedN2B.ts',
  'src/data/kanjiExpandedN1A.ts',
  'src/data/kanjiExpandedN1B.ts',
  'src/data/kanjiExpandedN1C.ts',
  'src/data/kanjiExpandedN1D.ts',
]) {
  const txt = fs.readFileSync(file, 'utf8');
  const start = txt.indexOf('= [') + 2;
  const end = txt.lastIndexOf(']');
  const arr = JSON.parse(txt.slice(start, end + 1));
  arr.forEach(checkKanjiRecord);
}

console.log({
  totalChecked: seen.size,
  duplicates,
  byLevel,
  inKanjiStrokeData: seen.size - missingStrokeData.length,
  missingFromKanjiStrokeData: missingStrokeData.length,
  inMadcatKanjiVG: seen.size - missingKanjiVG.length,
  missingFromKanjiVG: missingKanjiVG,
  missingOnyomiCount: missingOnyomi.length,
  missingKunyomiCount: missingKunyomi.length,
  missingExamplesCount: missingExamples.length,
});
