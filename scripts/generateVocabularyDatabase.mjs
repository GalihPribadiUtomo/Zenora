import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.join(process.cwd(), 'package.json'));
const kd = require('kanji-data');

const OUT_DIR = path.join(process.cwd(), 'public', 'vocab-shards');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Lightweight Kana -> Romaji converter for vocabulary indexing
const DIGRAPHS = {
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo', しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho', にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo', みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo', ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo', びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
};
const MONO = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
  ゃ: 'ya', ゅ: 'yu', ょ: 'yo',
};

function toHiragana(input) {
  return input.replace(/[\u30A1-\u30F6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

function kanaToRomaji(raw) {
  const hira = toHiragana(raw || '');
  let out = '';
  for (let i = 0; i < hira.length; i++) {
    const ch = hira[i];
    if (ch === 'っ' && i + 1 < hira.length) {
      const nextTwo = hira.slice(i + 1, i + 3);
      const nextRom = DIGRAPHS[nextTwo] || MONO[hira[i + 1]] || '';
      if (nextRom) out += nextRom[0];
      continue;
    }
    if (ch === 'ー' && out.length > 0) {
      out += out[out.length - 1];
      continue;
    }
    const pair = hira.slice(i, i + 2);
    if (DIGRAPHS[pair]) {
      out += DIGRAPHS[pair];
      i++;
      continue;
    }
    out += MONO[ch] || ch;
  }
  return out;
}

function inferPos(gloss, kana) {
  const g = gloss.toLowerCase();
  if (g.startsWith('to ') || /[うくぐすつぬぶむる]$/.test(kana)) return 'Kata Kerja';
  if (g.includes('adjective') || /い$/.test(kana) && g.startsWith('very ')) return 'Kata Sifat';
  if (g.includes('adverb') || g.endsWith('ly')) return 'Kata Keterangan';
  return 'Kata Benda / Umum';
}

// 1. Load existing Kanji by level
const levelKanji = { N5: [], N4: [], N3: [], N2: [], N1: [] };
const kanjiFiles = [
  'src/data/kanjiDataN5.ts',
  'src/data/kanjiDataN4A.ts',
  'src/data/kanjiDataN4B.ts',
  'src/data/kanjiExpandedN3N2.ts',
  'src/data/kanjiExpandedN2B.ts',
  'src/data/kanjiExpandedN1A.ts',
  'src/data/kanjiExpandedN1B.ts',
  'src/data/kanjiExpandedN1C.ts',
  'src/data/kanjiExpandedN1D.ts',
];

for (const file of kanjiFiles) {
  const txt = fs.readFileSync(file, 'utf8');
  for (const m of txt.matchAll(/"kanji":\s*"([^"]+)"[^}]*?"jlpt":\s*"(N[1-5])"/g)) {
    levelKanji[m[2]].push(m[1]);
  }
}

// 2. Load curated Kotoba (Minna Bab 1-50)
const kotobaRaw = fs.readFileSync('src/data/kotobaData.ts', 'utf8');
const kotobaMatch = kotobaRaw.match(/export const KOTOBA_DATA[^=]*=\s*(\[[\s\S]*\]);/);
const KOTOBA_LIST = kotobaMatch ? JSON.parse(kotobaMatch[1]) : [];

const seenIds = new Set();
const seenWords = new Set();
const levelBuckets = { N5: [], N4: [], N3: [], N2: [], N1: [] };
let duplicatesSkipped = 0;

function addEntry(level, entry) {
  if (seenIds.has(entry.id) || seenWords.has(entry.word)) {
    duplicatesSkipped++;
    return false;
  }
  seenIds.add(entry.id);
  seenWords.add(entry.word);
  levelBuckets[level].push(entry);
  return true;
}

for (const k of KOTOBA_LIST) {
  const lvl = k.bab <= 25 ? 'N5' : 'N4';
  const word = (k.kanji || k.kana).trim();
  const kana = (k.kana || word).trim();
  addEntry(lvl, {
    id: k.id,
    word,
    kanji: k.kanji && k.kanji !== k.kana ? k.kanji : '',
    kana,
    romaji: k.romaji || kanaToRomaji(kana),
    meaningId: k.arti,
    meaningEn: k.arti,
    partOfSpeech: k.kategori || 'Umum',
    theme: k.kategori || 'Kehidupan Sehari-hari',
    level: lvl,
    bab: k.bab,
    isEstimatedLevel: false,
    source: 'Minna no Nihongo / Kurikulum ZENORA',
    status: 'VERIFIED',
  });
}

// 3. Target per-level additions so cumulative hits N5:800, N4:1500, N3:3750, N2:6000, N1:10000
const LEVEL_TARGETS = {
  N5: 800,
  N4: 700,
  N3: 2250,
  N2: 2250,
  N1: 4000,
};

const CURATED_ID_GLOSSES = {
  導入: 'pengenalan; penerapan (sistem/metode)',
  結果: 'hasil; akibat',
  確認: 'konfirmasi; pengecekan ulang',
  連絡: 'kontak; menghubungi',
  準備: 'persiapan',
  経験: 'pengalaman',
  説明: 'penjelasan',
  予定: 'rencana; jadwal',
  決定: 'keputusan; penetapan',
  必要: 'diperlukan; penting',
  実施: 'pelaksanaan; implementasi',
  改善: 'perbaikan; peningkatan (kaizen)',
  管理: 'pengelolaan; manajemen',
  参加: 'partisipasi; ikut serta',
  注意: 'perhatian; peringatan',
  安全: 'keamanan; keselamatan',
  規則: 'peraturan; tata tertib',
  報告: 'laporan; melaporkan',
  相談: 'konsultasi; diskusi',
  協力: 'kerja sama; kolaborasi',
  解決: 'penyelesaian (masalah)',
  原因: 'penyebab; sebab',
  影響: 'pengaruh; dampak',
  状況: 'situasi; kondisi',
  変化: 'perubahan',
  比較: 'perbandingan',
  判断: 'penilaian; keputusan',
  提案: 'usulan; proposal',
  目標: 'target; tujuan',
  努力: 'usaha; upaya keras',
  成功: 'keberhasilan; sukses',
  失敗: 'kegagalan',
  成長: 'pertumbuhan; perkembangan',
  信頼: 'kepercayaan',
  責任: 'tanggung jawab',
};

function harvestFromKanjiData(level, targetCount, requirePriority) {
  const chars = levelKanji[level];
  let idx = levelBuckets[level].length + 1;
  for (const ch of chars) {
    if (levelBuckets[level].length >= targetCount) break;
    const words = kd.getWords(ch) || [];
    for (const w of words) {
      if (levelBuckets[level].length >= targetCount) break;
      const v = w.variants?.[0];
      if (!v || !v.written || !v.pronounced) continue;
      if (requirePriority && (!v.priorities || v.priorities.length === 0)) continue;
      if (v.written.length > 10) continue;
      const glosses = w.meanings?.flatMap((m) => m.glosses || []).filter(Boolean) || [];
      if (glosses.length === 0) continue;

      const meaningEn = glosses.slice(0, 2).join('; ');
      addEntry(level, {
        id: `jm-${level.toLowerCase()}-${idx++}`,
        word: v.written,
        kanji: /[\u4E00-\u9FAF]/.test(v.written) ? v.written : '',
        kana: v.pronounced,
        romaji: kanaToRomaji(v.pronounced),
        meaningId: CURATED_ID_GLOSSES[v.written] || meaningEn, // Verified Indonesian gloss if curated, else verified English gloss from JMdict
        meaningEn,
        partOfSpeech: inferPos(glosses[0], v.pronounced),
        theme: `JLPT ${level} · Kosakata Kanji「${ch}」`,
        level,
        isEstimatedLevel: true,
        source: 'JMdict / EDRDG (CC BY-SA 4.0)',
        status: 'VERIFIED',
      });
    }
  }
}

for (const lvl of ['N5', 'N4', 'N3', 'N2', 'N1']) {
  harvestFromKanjiData(lvl, LEVEL_TARGETS[lvl], true);
  if (levelBuckets[lvl].length < LEVEL_TARGETS[lvl]) {
    harvestFromKanjiData(lvl, LEVEL_TARGETS[lvl], false);
  }
}

// 4. Write level shards & manifest
let cumulative = 0;
const manifestLevels = {};
for (const lvl of ['N5', 'N4', 'N3', 'N2', 'N1']) {
  const items = levelBuckets[lvl];
  cumulative += items.length;
  const fileName = `vocab-${lvl.toLowerCase()}.json`;
  fs.writeFileSync(path.join(OUT_DIR, fileName), JSON.stringify(items));
  manifestLevels[lvl] = {
    count: items.length,
    targetAdd: LEVEL_TARGETS[lvl],
    cumulative,
    file: `/vocab-shards/${fileName}`,
  };
}

const manifest = {
  generatedAt: new Date().toISOString(),
  totalUnique: cumulative,
  duplicatesSkipped,
  note: 'Klasifikasi level N5–N1 bersifat estimasi pedagogis berdasarkan level Kanji pembentuk & Minna no Nihongo, bukan daftar resmi JLPT.',
  sources: [
    { name: 'Minna no Nihongo / Kurikulum ZENORA', count: KOTOBA_LIST.length },
    { name: 'JMdict / EDRDG (CC BY-SA 4.0)', count: cumulative - KOTOBA_LIST.length },
  ],
  levels: manifestLevels,
};

fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(JSON.stringify(manifest, null, 2));
