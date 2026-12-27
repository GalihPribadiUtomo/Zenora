export type KanjiSrsStatus = 'New' | 'Learning' | 'Reviewing' | 'Mastered';
export type KanjiMasteryDimension =
  | 'recognition'
  | 'meaning'
  | 'reading'
  | 'compound'
  | 'context'
  | 'writing';

export type KanjiMasteryState =
  | 'Not Started'
  | 'Learning'
  | 'Practicing'
  | 'Needs Review'
  | 'Mastered';

export interface DimensionMetric {
  attempts: number;
  correct: number;
}

export const KANJI_MASTERY_THRESHOLDS = {
  minAttemptsPerDimension: 2,
  minMasteryAccuracy: 80,
  minDimensionsForMastered: 3,
} as const;

export const SRS_INTERVAL_STEPS = [1, 3, 7, 14, 30] as const;

export interface KanjiProgressEntry {
  kanjiId: number;
  kanji: string;
  readingCorrect: number;
  readingAttempts: number;
  writingCorrect: number;
  writingAttempts: number;
  dimensions?: Partial<Record<KanjiMasteryDimension, DimensionMetric>>;
  lastPracticedAt: string;
  nextReviewAt: string;
  intervalDays: number;
  status?: KanjiSrsStatus;
  masteryState?: KanjiMasteryState;
  needsReview: boolean;
  mastered: boolean;
}

export interface DailyChallengeRecord {
  date: string;
  score: number;
  total: number;
  level: string;
}

export interface KanjiNotebookState {
  difficultIds: number[];
  confusedIds: number[];
  notes: Record<number, string>;
  collections: Record<string, number[]>;
}

const KANJI_PROGRESS_KEY = 'zenora_kanji_progress_v1';

export function loadKanjiProgressMap(): Record<number, KanjiProgressEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(KANJI_PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as Record<number, KanjiProgressEntry>) : {};
  } catch {
    return {};
  }
}

function saveKanjiProgressMap(map: Record<number, KanjiProgressEntry>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(KANJI_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

export function recordKanjiAttempt(
  kanjiId: number,
  kanji: string,
  kind: 'reading' | 'writing',
  isCorrect: boolean
): KanjiProgressEntry {
  const map = loadKanjiProgressMap();
  const prev: KanjiProgressEntry = map[kanjiId] || {
    kanjiId,
    kanji,
    readingCorrect: 0,
    readingAttempts: 0,
    writingCorrect: 0,
    writingAttempts: 0,
    lastPracticedAt: new Date().toISOString(),
    nextReviewAt: new Date().toISOString(),
    intervalDays: 1,
    needsReview: false,
    mastered: false,
  };

  const nextReadingAttempts = prev.readingAttempts + (kind === 'reading' ? 1 : 0);
  const nextReadingCorrect = prev.readingCorrect + (kind === 'reading' && isCorrect ? 1 : 0);
  const nextWritingAttempts = prev.writingAttempts + (kind === 'writing' ? 1 : 0);
  const nextWritingCorrect = prev.writingCorrect + (kind === 'writing' && isCorrect ? 1 : 0);

  const currentStepIdx = SRS_INTERVAL_STEPS.indexOf(prev.intervalDays as any);
  const nextInterval = isCorrect
    ? SRS_INTERVAL_STEPS[Math.min(SRS_INTERVAL_STEPS.length - 1, currentStepIdx === -1 ? 1 : currentStepIdx + 1)]
    : SRS_INTERVAL_STEPS[0];
  const nextReview = new Date(Date.now() + nextInterval * 86400_000).toISOString();
  const totalAttempts = nextReadingAttempts + nextWritingAttempts;
  const totalCorrect = nextReadingCorrect + nextWritingCorrect;
  const accuracy = totalAttempts > 0 ? totalCorrect / totalAttempts : 0;

  const isMastered = totalAttempts >= 2 && accuracy >= 0.8 && isCorrect && nextInterval >= 7;
  const needsReview = !isCorrect || accuracy < 0.7;
  const status: KanjiSrsStatus = isMastered
    ? 'Mastered'
    : needsReview || totalAttempts >= 2
    ? 'Reviewing'
    : 'Learning';

  const updated: KanjiProgressEntry = {
    ...prev,
    readingAttempts: nextReadingAttempts,
    readingCorrect: nextReadingCorrect,
    writingAttempts: nextWritingAttempts,
    writingCorrect: nextWritingCorrect,
    lastPracticedAt: new Date().toISOString(),
    nextReviewAt: nextReview,
    intervalDays: nextInterval,
    status,
    needsReview,
    mastered: isMastered,
  };

  map[kanjiId] = updated;
  saveKanjiProgressMap(map);
  return updated;
}

export function computeKanjiMasteryState(entry?: KanjiProgressEntry): KanjiMasteryState {
  if (!entry) return 'Not Started';
  const dims = entry.dimensions || {};
  const dimValues = Object.values(dims).filter(Boolean) as DimensionMetric[];
  const totalAttempts =
    dimValues.length > 0
      ? dimValues.reduce((s, d) => s + d.attempts, 0)
      : entry.readingAttempts + entry.writingAttempts;

  if (totalAttempts === 0) return 'Not Started';
  if (entry.needsReview) return 'Needs Review';

  const masteredDims = dimValues.filter(
    (d) =>
      d.attempts >= KANJI_MASTERY_THRESHOLDS.minAttemptsPerDimension &&
      (d.correct / d.attempts) * 100 >= KANJI_MASTERY_THRESHOLDS.minMasteryAccuracy
  ).length;

  if (
    entry.mastered ||
    masteredDims >= KANJI_MASTERY_THRESHOLDS.minDimensionsForMastered
  ) {
    return 'Mastered';
  }
  if (totalAttempts >= 3) return 'Practicing';
  return 'Learning';
}

export function recordKanjiDimensionAttempt(
  kanjiId: number,
  kanji: string,
  dimension: KanjiMasteryDimension,
  isCorrect: boolean
): KanjiProgressEntry {
  const kind: 'reading' | 'writing' = dimension === 'writing' ? 'writing' : 'reading';
  const base = recordKanjiAttempt(kanjiId, kanji, kind, isCorrect);
  const map = loadKanjiProgressMap();
  const dims = { ...(base.dimensions || {}) };
  const prevDim = dims[dimension] || { attempts: 0, correct: 0 };
  dims[dimension] = {
    attempts: prevDim.attempts + 1,
    correct: prevDim.correct + (isCorrect ? 1 : 0),
  };
  const updated: KanjiProgressEntry = {
    ...base,
    dimensions: dims,
  };
  updated.masteryState = computeKanjiMasteryState(updated);
  map[kanjiId] = updated;
  saveKanjiProgressMap(map);
  return updated;
}

const LAST_KANJI_KEY = 'zenora_last_studied_kanji_v1';

export interface LastStudiedKanji {
  id: number;
  kanji: string;
  meaning: string;
  jlpt: string;
  category: string;
  visitedAt: string;
}

export function saveLastStudiedKanji(item: {
  id: number;
  kanji: string;
  meaning: string;
  jlpt: string;
  category: string;
}): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: LastStudiedKanji = {
      ...item,
      visitedAt: new Date().toISOString(),
    };
    localStorage.setItem(LAST_KANJI_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}

export function loadLastStudiedKanji(): LastStudiedKanji | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LAST_KANJI_KEY);
    return raw ? (JSON.parse(raw) as LastStudiedKanji) : null;
  } catch {
    return null;
  }
}

export function getKanjiProgressSummary(totalKanjiCount: number, learnedIds: number[]) {
  const map = loadKanjiProgressMap();
  const entries = Object.values(map);
  const masteredCount = entries.filter((e) => e.mastered).length;
  const needsReviewCount = entries.filter((e) => e.needsReview).length;

  const readingAttempts = entries.reduce((sum, e) => sum + e.readingAttempts, 0);
  const readingCorrect = entries.reduce((sum, e) => sum + e.readingCorrect, 0);
  const writingAttempts = entries.reduce((sum, e) => sum + e.writingAttempts, 0);
  const writingCorrect = entries.reduce((sum, e) => sum + e.writingCorrect, 0);

  return {
    totalAvailable: totalKanjiCount,
    learnedCount: learnedIds.length,
    unlearnedCount: Math.max(0, totalKanjiCount - learnedIds.length),
    masteredCount,
    needsReviewCount,
    readingAccuracy: readingAttempts > 0 ? Math.round((readingCorrect / readingAttempts) * 100) : 0,
    writingAccuracy: writingAttempts > 0 ? Math.round((writingCorrect / writingAttempts) * 100) : 0,
    recentHistory: [...entries]
      .sort((a, b) => b.lastPracticedAt.localeCompare(a.lastPracticedAt))
      .slice(0, 8),
  };
}

const DAILY_CHALLENGE_KEY = 'zenora_kanji_daily_challenge_v1';
const KANJI_NOTEBOOK_KEY = 'zenora_kanji_notebook_v1';

export function loadDailyChallengeHistory(): DailyChallengeRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DAILY_CHALLENGE_KEY);
    return raw ? (JSON.parse(raw) as DailyChallengeRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveDailyChallengeResult(record: DailyChallengeRecord): DailyChallengeRecord[] {
  const prev = loadDailyChallengeHistory().filter((r) => r.date !== record.date);
  const next = [record, ...prev].slice(0, 30);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(DAILY_CHALLENGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

const DEFAULT_NOTEBOOK: KanjiNotebookState = {
  difficultIds: [],
  confusedIds: [],
  notes: {},
  collections: {
    'Kanji Sulit': [],
    'Persiapan Ujian': [],
  },
};

export function loadKanjiNotebook(): KanjiNotebookState {
  if (typeof window === 'undefined') return DEFAULT_NOTEBOOK;
  try {
    const raw = localStorage.getItem(KANJI_NOTEBOOK_KEY);
    if (!raw) return DEFAULT_NOTEBOOK;
    const parsed = JSON.parse(raw) as Partial<KanjiNotebookState>;
    return {
      difficultIds: parsed.difficultIds || [],
      confusedIds: parsed.confusedIds || [],
      notes: parsed.notes || {},
      collections: parsed.collections || DEFAULT_NOTEBOOK.collections,
    };
  } catch {
    return DEFAULT_NOTEBOOK;
  }
}

export function saveKanjiNotebook(state: KanjiNotebookState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(KANJI_NOTEBOOK_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}
