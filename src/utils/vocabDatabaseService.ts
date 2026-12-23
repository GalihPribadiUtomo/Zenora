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
