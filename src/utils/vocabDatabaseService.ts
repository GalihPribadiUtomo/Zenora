import type { JLPTLevel } from '../types';

export interface VocabShardEntry {
  id: string;
  word: string;
  kanji: string;
  kana: string;
  romaji: string;
  meaningId: string;
  meaningEn: string;
  partOfSpeech: string;
  theme: string;
  level: JLPTLevel;
  bab?: number;
  isEstimatedLevel: boolean;
  source: string;
  status: 'VERIFIED';
}

export interface VocabManifest {
  generatedAt: string;
  totalUnique: number;
  duplicatesSkipped: number;
  note: string;
  sources: Array<{ name: string; count: number }>;
  levels: Record<
    JLPTLevel,
    { count: number; targetAdd: number; cumulative: number; file: string }
  >;
}

export type VocabMasteryStatus = 'unlearned' | 'learning' | 'understood' | 'mastered';

const MASTERY_MAP_KEY = 'zenora_vocab_mastery_v1';
const RECENT_VOCAB_KEY = 'zenora_vocab_recent_v1';
const LAST_LEVEL_KEY = 'zenora_vocab_last_level_v1';

let cachedManifest: VocabManifest | null = null;
const shardCache: Partial<Record<JLPTLevel, VocabShardEntry[]>> = {};

export async function loadVocabManifest(): Promise<VocabManifest | null> {
  if (cachedManifest) return cachedManifest;
  try {
    const res = await fetch('/vocab-shards/manifest.json');
    if (!res.ok) return null;
    cachedManifest = (await res.json()) as VocabManifest;
    return cachedManifest;
  } catch {
    return null;
  }
}

export async function loadVocabLevelShard(level: JLPTLevel): Promise<VocabShardEntry[]> {
  if (shardCache[level]) return shardCache[level]!;
  try {
    const res = await fetch(`/vocab-shards/vocab-${level.toLowerCase()}.json`);
    if (!res.ok) return [];
    const data = (await res.json()) as VocabShardEntry[];
    shardCache[level] = data;
    return data;
  } catch {
    return [];
  }
}

export function loadVocabMasteryMap(): Record<string, VocabMasteryStatus> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(MASTERY_MAP_KEY);
    return raw ? (JSON.parse(raw) as Record<string, VocabMasteryStatus>) : {};
  } catch {
    return {};
  }
}

export function setVocabMasteryStatus(id: string, status: VocabMasteryStatus): Record<string, VocabMasteryStatus> {
  const map = loadVocabMasteryMap();
  if (status === 'unlearned') {
    delete map[id];
  } else {
    map[id] = status;
  }
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(MASTERY_MAP_KEY, JSON.stringify(map));
    } catch {
      // Ignore quota
    }
  }
  return map;
}

export function loadRecentVocab(): VocabShardEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_VOCAB_KEY);
    return raw ? (JSON.parse(raw) as VocabShardEntry[]) : [];
  } catch {
    return [];
  }
}

export function recordRecentVocab(entry: VocabShardEntry): VocabShardEntry[] {
  const prev = loadRecentVocab().filter((x) => x.id !== entry.id);
  const next = [entry, ...prev].slice(0, 8);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(RECENT_VOCAB_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }
  return next;
}

export function getLastVocabLevel(): JLPTLevel {
  if (typeof window === 'undefined') return 'N5';
  const raw = localStorage.getItem(LAST_LEVEL_KEY);
  if (raw === 'N5' || raw === 'N4' || raw === 'N3' || raw === 'N2' || raw === 'N1') return raw;
  return 'N5';
}

export function saveLastVocabLevel(level: JLPTLevel): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LAST_LEVEL_KEY, level);
  } catch {
    // Ignore
  }
}
