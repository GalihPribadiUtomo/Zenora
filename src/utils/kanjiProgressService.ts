export interface KanjiProgressEntry {
  kanjiId: number;
  kanji: string;
  readingCorrect: number;
  readingAttempts: number;
  writingCorrect: number;
  writingAttempts: number;
  lastPracticedAt: string;
  nextReviewAt: string;
  intervalDays: number;
  needsReview: boolean;
  mastered: boolean;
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

  const nextInterval = isCorrect ? Math.min(30, prev.intervalDays * 2) : 1;
  const nextReview = new Date(Date.now() + nextInterval * 86400_000).toISOString();
  const totalAttempts = nextReadingAttempts + nextWritingAttempts;
  const totalCorrect = nextReadingCorrect + nextWritingCorrect;
  const accuracy = totalAttempts > 0 ? totalCorrect / totalAttempts : 0;

  const updated: KanjiProgressEntry = {
    ...prev,
    readingAttempts: nextReadingAttempts,
    readingCorrect: nextReadingCorrect,
    writingAttempts: nextWritingAttempts,
    writingCorrect: nextWritingCorrect,
    lastPracticedAt: new Date().toISOString(),
    nextReviewAt: nextReview,
    intervalDays: nextInterval,
    needsReview: !isCorrect || accuracy < 0.7,
    mastered: totalAttempts >= 2 && accuracy >= 0.8 && isCorrect,
  };

  map[kanjiId] = updated;
  saveKanjiProgressMap(map);
  return updated;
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
