import { KOTOBA_DATA } from '../data/kotobaData';
import { KANJI_DATA } from '../data/kanjiData';
import { ADVANCED_KANJI_ITEMS, JLPT_ADVANCED_VOCAB } from '../data/jlptN3toN1Data';
import { EXPANDED_KANJI_N3_N1 } from '../data/kanjiExpandedN3toN1';
import { JUKUGO_DATA } from '../data/jukugoAndRadicalsData';
import { EXPANDED_JUKUGO_DATA } from '../data/jukugoExpandedData';
import { GRAMMAR_DATA } from '../data/grammarData';
import { kanaToRomaji } from './kanaToRomaji';
import type { KanjiItem } from '../types';

export type DictionaryCategory = 'all' | 'kanji' | 'kosakata' | 'jukugo' | 'grammar';
export type DictionaryLearningStatus = 'New' | 'Learning' | 'Reviewing' | 'Mastered';

export interface DictionaryExampleItem {
  japanese: string;
  furigana: string;
  romaji: string;
  english: string;
  indonesian: string;
}

export interface DictionaryEntry {
  id: string;
  category: Exclude<DictionaryCategory, 'all'>;
  word: string;
  normalizedWord: string;
  kana: string;
  romaji: string;
  partOfSpeech: string;
  jlptEstimate: 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | 'General';
  meaningId: string;
  meaningEn: string;
  onyomi?: string;
  kunyomi?: string;
  constituentKanji: string[];
  examples: DictionaryExampleItem[];
  sourceReference: string;
  verificationStatus: 'VERIFIED' | 'PARTIAL' | 'NEEDS REVIEW';
  kanjiItem?: KanjiItem;
  bab?: number;
}

export interface UserDictionaryState {
  favorites: string[];
  saved: string[];
  statuses: Record<string, DictionaryLearningStatus>;
  notes: Record<string, string>;
  collections: Record<string, string[]>;
  history: string[];
}

function normalizeQuery(text: string): string {
  return text.normalize('NFKC').trim().toLowerCase();
}

function normalizeRomaji(text: string): string {
  return normalizeQuery(text)
    .replace(/ou/g, 'o')
    .replace(/uu/g, 'u')
    .replace(/[-'’\s]+/g, '');
}

function extractKanjiChars(word: string): string[] {
  return Array.from(new Set([...word].filter((ch) => /[\u4E00-\u9FAF]/.test(ch))));
}

let cachedIndex: DictionaryEntry[] | null = null;
let cachedKanjiMap: Map<string, KanjiItem> | null = null;

export function getKanjiLookupMap(): Map<string, KanjiItem> {
  if (cachedKanjiMap) return cachedKanjiMap;
  const map = new Map<string, KanjiItem>();
  for (const k of [...KANJI_DATA, ...ADVANCED_KANJI_ITEMS, ...EXPANDED_KANJI_N3_N1]) {
    if (!map.has(k.kanji)) map.set(k.kanji, k);
  }
  cachedKanjiMap = map;
  return map;
}

export function getDictionaryIndex(): DictionaryEntry[] {
  if (cachedIndex) return cachedIndex;

  const entries: DictionaryEntry[] = [];
  const seenKeys = new Set<string>();
  const kanjiMap = getKanjiLookupMap();

  const pushEntry = (entry: DictionaryEntry) => {
    const key = `${entry.category}:${entry.word}:${entry.kana}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    entries.push(entry);
  };

  // 1. Kotoba Minna no Nihongo (N5/N4)
  for (const w of KOTOBA_DATA) {
    const word = w.kanji || w.kana;
    const lvl = w.bab <= 25 ? 'N5' : 'N4';
    const romaji = w.romaji || kanaToRomaji(w.kana);
    const examples: DictionaryExampleItem[] = (w.sentences || []).map((s) => ({
      japanese: s.sentence,
      furigana: s.furigana || s.sentence,
      romaji: s.romaji || kanaToRomaji(s.furigana || ''),
      english: s.english || s.indonesian,
      indonesian: s.indonesian,
    }));
    pushEntry({
      id: `kotoba-${w.id}`,
      category: 'kosakata',
      word,
      normalizedWord: normalizeQuery(word),
      kana: w.kana,
      romaji,
      partOfSpeech: w.kategori || 'Umum',
      jlptEstimate: lvl,
      meaningId: w.arti,
      meaningEn: w.arti,
      constituentKanji: extractKanjiChars(word),
      examples,
      sourceReference: `Minna no Nihongo Bab ${w.bab}`,
      verificationStatus: 'VERIFIED',
      bab: w.bab,
    });
  }

  // 2. JLPT N3–N1 Vocabulary
  for (const v of JLPT_ADVANCED_VOCAB) {
    const word = v.kanji || v.word;
    pushEntry({
      id: `vocab-${v.id}`,
      category: 'kosakata',
      word,
      normalizedWord: normalizeQuery(word),
      kana: v.hiragana,
      romaji: v.romaji || kanaToRomaji(v.hiragana),
      partOfSpeech: v.partOfSpeech || 'Umum',
      jlptEstimate: v.level,
      meaningId: v.meaningId,
      meaningEn: v.meaningId,
      constituentKanji: extractKanjiChars(word),
      examples: [
        {
          japanese: v.exampleJp,
          furigana: v.exampleJp,
          romaji: kanaToRomaji(v.hiragana),
          english: v.exampleId,
          indonesian: v.exampleId,
        },
      ],
      sourceReference: `Kurikulum JLPT ${v.level} (JMdict)`,
      verificationStatus: 'VERIFIED',
    });
  }

  // 3. Jukugo (Compounds N5–N1)
  for (const j of [...JUKUGO_DATA, ...EXPANDED_JUKUGO_DATA]) {
    const kana = j.furigana || j.hiragana;
    const romaji = kanaToRomaji(kana);
    pushEntry({
      id: `jukugo-${j.id}`,
      category: 'jukugo',
      word: j.word,
      normalizedWord: normalizeQuery(j.word),
      kana,
      romaji,
      partOfSpeech: j.type || j.partOfSpeech,
      jlptEstimate: j.level,
      meaningId: j.meaningId,
      meaningEn: j.meaningEn,
      constituentKanji: j.constituentKanji.length > 0 ? j.constituentKanji : extractKanjiChars(j.word),
      examples: j.exampleJp
        ? [
            {
              japanese: j.exampleJp,
              furigana: kana,
              romaji,
              english: j.meaningEn,
              indonesian: j.exampleId || j.meaningId,
            },
          ]
        : [],
      sourceReference: j.source || 'JMdict / KANJIDIC2',
      verificationStatus: j.status === 'VERIFIED' ? 'VERIFIED' : 'PARTIAL',
    });
  }

  // 4. Kanji N5–N1
  for (const k of kanjiMap.values()) {
    const kana = k.reading || k.kunyomi || k.onyomi || '';
    const romaji = kanaToRomaji(kana);
    pushEntry({
      id: `kanji-${k.id}`,
      category: 'kanji',
      word: k.kanji,
      normalizedWord: normalizeQuery(k.kanji),
      kana,
      romaji,
      partOfSpeech: `Kanji · ${k.strokeCount} Goresan`,
      jlptEstimate: k.jlpt,
      meaningId: k.meaning,
      meaningEn: k.meaningEn || k.meaning,
      onyomi: k.onyomi,
      kunyomi: k.kunyomi,
      constituentKanji: [k.kanji],
      examples: (k.examples || []).map((ex) => ({
        japanese: ex.word,
        furigana: ex.reading,
        romaji: kanaToRomaji(ex.reading),
        english: ex.meaning,
        indonesian: ex.meaning,
      })),
      sourceReference: 'KANJIDIC2 & KanjiVG',
      verificationStatus: k.sourceStatus === 'PARTIAL' ? 'PARTIAL' : 'VERIFIED',
      kanjiItem: k,
      bab: k.bab,
    });
  }

  // 5. Grammar N5–N1
  for (const g of GRAMMAR_DATA) {
    pushEntry({
      id: `grammar-${g.id}`,
      category: 'grammar',
      word: g.pattern,
      normalizedWord: normalizeQuery(g.pattern),
      kana: g.reading,
      romaji: kanaToRomaji(g.reading),
      partOfSpeech: 'Tata Bahasa (Bunpou)',
      jlptEstimate: g.level,
      meaningId: g.meaning,
      meaningEn: g.meaning,
      constituentKanji: extractKanjiChars(g.pattern),
      examples: g.examples.map((ex) => ({
        japanese: ex.japanese,
        furigana: ex.japanese,
        romaji: ex.romaji || '',
        english: ex.indonesian,
        indonesian: ex.indonesian,
      })),
      sourceReference: `Grammar Center ${g.level}`,
      verificationStatus: 'VERIFIED',
    });
  }

  cachedIndex = entries;
  return entries;
}

export interface DictionarySearchOptions {
  query: string;
  category?: DictionaryCategory;
  level?: 'ALL' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | 'General';
  onlyFavorites?: boolean;
  onlySaved?: boolean;
  statusFilter?: 'ALL' | DictionaryLearningStatus;
  userState?: UserDictionaryState;
  page?: number;
  pageSize?: number;
}

export function searchDictionary(opts: DictionarySearchOptions) {
  const all = getDictionaryIndex();
  const q = normalizeQuery(opts.query || '');
  const qRom = normalizeRomaji(opts.query || '');
  const cat = opts.category || 'all';
  const lvl = opts.level || 'ALL';
  const page = Math.max(1, opts.page || 1);
  const pageSize = opts.pageSize || 24;

  const filtered = all.filter((item) => {
    if (cat !== 'all' && item.category !== cat) return false;
    if (lvl !== 'ALL' && item.jlptEstimate !== lvl) return false;
    if (opts.onlyFavorites && !opts.userState?.favorites.includes(item.id)) return false;
    if (opts.onlySaved && !opts.userState?.saved.includes(item.id)) return false;
    if (opts.statusFilter && opts.statusFilter !== 'ALL') {
      const st = opts.userState?.statuses[item.id] || 'New';
      if (st !== opts.statusFilter) return false;
    }

    if (!q) return true;
    const matchExact =
      item.normalizedWord.includes(q) ||
      normalizeQuery(item.kana).includes(q) ||
      normalizeQuery(item.meaningId).includes(q) ||
      normalizeQuery(item.meaningEn).includes(q) ||
      normalizeQuery(item.onyomi || '').includes(q) ||
      normalizeQuery(item.kunyomi || '').includes(q);
    if (matchExact) return true;

    if (qRom.length >= 2) {
      const itemRom = normalizeRomaji(item.romaji);
      if (itemRom.includes(qRom)) return true;
    }
    return false;
  });

  // Prioritize exact word/kana matches first
  if (q) {
    filtered.sort((a, b) => {
      const aExact = a.normalizedWord === q || normalizeQuery(a.kana) === q ? 0 : 1;
      const bExact = b.normalizedWord === q || normalizeQuery(b.kana) === q ? 0 : 1;
      return aExact - bExact;
    });
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const items = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return { items, total, page: safePage, totalPages };
}

export function getRelatedDictionaryEntries(entry: DictionaryEntry, limit = 8): DictionaryEntry[] {
  const all = getDictionaryIndex();
  const targetKanji = new Set(entry.constituentKanji);
  if (targetKanji.size === 0) return [];

  const related: DictionaryEntry[] = [];
  for (const candidate of all) {
    if (candidate.id === entry.id) continue;
    if (candidate.constituentKanji.some((ch) => targetKanji.has(ch))) {
      related.push(candidate);
      if (related.length >= limit) break;
    }
  }
  return related;
}

const DEFAULT_USER_STATE: UserDictionaryState = {
  favorites: [],
  saved: [],
  statuses: {},
  notes: {},
  collections: {
    'Kosakata Sehari-hari': [],
    'Persiapan JLPT': [],
    'Kosakata Pekerjaan': [],
  },
  history: [],
};

export function loadUserDictionaryState(userId: string): UserDictionaryState {
  if (typeof window === 'undefined') return DEFAULT_USER_STATE;
  try {
    const raw = localStorage.getItem(`zenora_dictionary_state_v1_${userId || 'guest'}`);
    if (!raw) return DEFAULT_USER_STATE;
    const parsed = JSON.parse(raw) as Partial<UserDictionaryState>;
    return {
      favorites: parsed.favorites || [],
      saved: parsed.saved || [],
      statuses: parsed.statuses || {},
      notes: parsed.notes || {},
      collections: parsed.collections || DEFAULT_USER_STATE.collections,
      history: parsed.history || [],
    };
  } catch {
    return DEFAULT_USER_STATE;
  }
}

export function saveUserDictionaryState(userId: string, state: UserDictionaryState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`zenora_dictionary_state_v1_${userId || 'guest'}`, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function getDictionaryQualityMetrics() {
  const all = getDictionaryIndex();
  return {
    totalEntries: all.length,
    withIndonesian: all.filter((e) => Boolean(e.meaningId && e.meaningId !== '-')).length,
    withEnglish: all.filter((e) => Boolean(e.meaningEn && e.meaningEn !== '-')).length,
    withFurigana: all.filter((e) => Boolean(e.kana)).length,
    withExamples: all.filter((e) => e.examples.length > 0).length,
    needsReview: all.filter((e) => e.verificationStatus !== 'VERIFIED').length,
    byCategory: {
      kanji: all.filter((e) => e.category === 'kanji').length,
      kosakata: all.filter((e) => e.category === 'kosakata').length,
      jukugo: all.filter((e) => e.category === 'jukugo').length,
      grammar: all.filter((e) => e.category === 'grammar').length,
    },
  };
}
