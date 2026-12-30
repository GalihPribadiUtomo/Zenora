import { KOTOBA_DATA } from '../data/kotobaData';
import { KANJI_DATA } from '../data/kanjiData';
import { GRAMMAR_DATA } from '../data/grammarData';
import { kanaToRomaji } from './kanaToRomaji';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export type ReviewCategory = 'kanji' | 'vocabulary' | 'grammar';
export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';
export type ReviewLearningStatus = 'New' | 'Learning' | 'Reviewing' | 'Mastered';

export const INITIAL_REVIEW_INTERVALS = [1, 3, 7, 14, 30] as const;
const MAX_INTERVAL_DAYS = 180;

export interface SmartReviewItem {
  key: string; // e.g. "kanji:1" | "vocabulary:k1" | "grammar:n5-desu"
  sourceType: ReviewCategory;
  sourceId: string;
  prompt: string;
  reading: string;
  romaji: string;
  meaningId: string;
  meaningEn: string;
  hint: string;
  exampleJp?: string;
  exampleId?: string;
  level: string;
  isPriority: boolean;
  learningStatus: ReviewLearningStatus;
  difficulty: number;
  intervalDays: number;
  reviewCount: number;
  correctCount: number;
  incorrectCount: number;
  lastReviewedAt: string | null;
  nextReviewAt: string;
}

export interface SmartReviewSessionRecord {
  id: string;
  date: string;
  category: ReviewCategory | 'all';
  total: number;
  correct: number;
  incorrect: number;
  durationSeconds: number;
}

export interface SmartReviewStore {
  items: Record<string, SmartReviewItem>;
  sessions: SmartReviewSessionRecord[];
  dailyLimit: number;
  dailyActivity: Record<string, number>;
}

function getStorageKey(userId: string) {
  return `zenora_smart_review_v1_${userId || 'guest'}`;
}

export function applySmartReviewSchedule(
  item: SmartReviewItem,
  rating: ReviewRating,
  nowMs = Date.now()
): SmartReviewItem {
  const safeNow = Number.isFinite(nowMs) ? nowMs : Date.now();
  const prevInterval = Math.max(1, Math.min(MAX_INTERVAL_DAYS, item.intervalDays || 1));
  const prevDiff = Number.isFinite(item.difficulty) ? item.difficulty : 2.5;

  let nextInterval = 1;
  let nextDiff = prevDiff;
  const isCorrect = rating !== 'again';

  if (rating === 'again') {
    nextInterval = INITIAL_REVIEW_INTERVALS[0];
    nextDiff = Math.max(1.3, prevDiff - 0.2);
  } else if (rating === 'hard') {
    const stepIdx = INITIAL_REVIEW_INTERVALS.findIndex((d) => d > prevInterval);
    nextInterval = stepIdx > 0 ? Math.max(1, Math.round(prevInterval * 1.2)) : 2;
    nextDiff = Math.max(1.3, prevDiff - 0.08);
  } else if (rating === 'good') {
    const nextPreset = INITIAL_REVIEW_INTERVALS.find((d) => d > prevInterval);
    nextInterval = nextPreset ?? Math.round(prevInterval * prevDiff);
  } else {
    // easy
    const nextPreset = INITIAL_REVIEW_INTERVALS.find((d) => d > prevInterval * 1.3);
    nextInterval = nextPreset ?? Math.round(prevInterval * (prevDiff + 0.35));
    nextDiff = Math.min(3.0, prevDiff + 0.12);
  }

  nextInterval = Math.max(1, Math.min(MAX_INTERVAL_DAYS, nextInterval));
  const nextReviewAt = new Date(safeNow + nextInterval * 86400_000).toISOString();

  const reviewCount = item.reviewCount + 1;
  const correctCount = item.correctCount + (isCorrect ? 1 : 0);
  const incorrectCount = item.incorrectCount + (isCorrect ? 0 : 1);

  let learningStatus: ReviewLearningStatus = 'Learning';
  if (rating === 'again') {
    learningStatus = 'Learning';
  } else if (nextInterval >= 14 && correctCount >= 2) {
    learningStatus = 'Mastered';
  } else if (reviewCount >= 1) {
    learningStatus = 'Reviewing';
  }

  return {
    ...item,
    difficulty: Number(nextDiff.toFixed(2)),
    intervalDays: nextInterval,
    reviewCount,
    correctCount,
    incorrectCount,
    lastReviewedAt: new Date(safeNow).toISOString(),
    nextReviewAt,
    learningStatus,
  };
}

function buildSeedItems(): Record<string, SmartReviewItem> {
  const items: Record<string, SmartReviewItem> = {};
  const nowIso = new Date().toISOString();

  for (const k of KANJI_DATA.slice(0, 8)) {
    const key = `kanji:${k.id}`;
    items[key] = {
      key,
      sourceType: 'kanji',
      sourceId: String(k.id),
      prompt: k.kanji,
      reading: `${k.onyomi} / ${k.kunyomi}`,
      romaji: kanaToRomaji(k.reading || k.kunyomi || k.onyomi),
      meaningId: k.meaning,
      meaningEn: k.meaningEn,
      hint: k.radicals ? `Radikal: ${k.radicals} · ${k.strokeCount} goresan` : `${k.strokeCount} goresan`,
      exampleJp: k.examples?.[0]?.word,
      exampleId: k.examples?.[0]?.meaning,
      level: k.jlpt,
      isPriority: false,
      learningStatus: 'New',
      difficulty: 2.5,
      intervalDays: 1,
      reviewCount: 0,
      correctCount: 0,
      incorrectCount: 0,
      lastReviewedAt: null,
      nextReviewAt: nowIso,
    };
  }

  for (const w of KOTOBA_DATA.slice(0, 8)) {
    const key = `vocabulary:${w.id}`;
    items[key] = {
      key,
      sourceType: 'vocabulary',
      sourceId: w.id,
      prompt: w.kanji || w.kana,
      reading: w.kana,
      romaji: w.romaji || kanaToRomaji(w.kana),
      meaningId: w.arti,
      meaningEn: w.arti,
      hint: `Minna Bab ${w.bab} · ${w.kategori}`,
      exampleJp: w.sentences?.[0]?.sentence,
      exampleId: w.sentences?.[0]?.indonesian,
      level: w.bab <= 25 ? 'N5' : 'N4',
      isPriority: false,
      learningStatus: 'New',
      difficulty: 2.5,
      intervalDays: 1,
      reviewCount: 0,
      correctCount: 0,
      incorrectCount: 0,
      lastReviewedAt: null,
      nextReviewAt: nowIso,
    };
  }

  for (const g of GRAMMAR_DATA.slice(0, 6)) {
    const key = `grammar:${g.id}`;
    items[key] = {
      key,
      sourceType: 'grammar',
      sourceId: g.id,
      prompt: g.pattern,
      reading: g.reading,
      romaji: kanaToRomaji(g.reading),
      meaningId: g.meaning,
      meaningEn: g.meaning,
      hint: `Struktur: ${g.structure}`,
      exampleJp: g.examples?.[0]?.japanese,
      exampleId: g.examples?.[0]?.indonesian,
      level: g.level,
      isPriority: false,
      learningStatus: 'New',
      difficulty: 2.5,
      intervalDays: 1,
      reviewCount: 0,
      correctCount: 0,
      incorrectCount: 0,
      lastReviewedAt: null,
      nextReviewAt: nowIso,
    };
  }

  return items;
}

export function loadSmartReviewStore(userId: string): SmartReviewStore {
  if (typeof window === 'undefined') {
    return { items: buildSeedItems(), sessions: [], dailyLimit: 20, dailyActivity: {} };
  }
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) {
      const initial: SmartReviewStore = {
        items: buildSeedItems(),
        sessions: [],
        dailyLimit: 20,
        dailyActivity: {},
      };
      localStorage.setItem(getStorageKey(userId), JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<SmartReviewStore>;
    return {
      items: parsed.items || buildSeedItems(),
      sessions: parsed.sessions || [],
      dailyLimit: parsed.dailyLimit || 20,
      dailyActivity: parsed.dailyActivity || {},
    };
  } catch {
    return { items: buildSeedItems(), sessions: [], dailyLimit: 20, dailyActivity: {} };
  }
}

export const SMART_REVIEW_CHANGED_EVENT = 'zenora-smart-review-changed';

export function saveSmartReviewStore(userId: string, store: SmartReviewStore): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(SMART_REVIEW_CHANGED_EVENT));
    if (userId && userId !== 'guest') {
      void syncSmartReviewToCloud(userId);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export async function syncSmartReviewToCloud(userId: string): Promise<void> {
  if (!supabase || !isSupabaseConfigured || !userId || userId === 'guest') return;
  try {
    const store = loadSmartReviewStore(userId);
    await supabase.from('user_review_settings').upsert({
      user_id: userId,
      daily_limit: store.dailyLimit,
      updated_at: new Date().toISOString(),
    });

    const items = Object.values(store.items);
    if (items.length > 0) {
      const itemRows = items.map((it) => ({
        user_id: userId,
        source_type: it.sourceType,
        source_id: it.sourceId,
        is_priority: it.isPriority,
      }));
      const { data: upserted } = await supabase
        .from('review_items')
        .upsert(itemRows, { onConflict: 'user_id,source_type,source_id' })
        .select('id, source_type, source_id');

      if (Array.isArray(upserted) && upserted.length > 0) {
        const idMap = new Map<string, string>();
        for (const r of upserted) {
          idMap.set(`${r.source_type}:${r.source_id}`, r.id);
        }
        const scheduleRows = items
          .map((it) => {
            const reviewItemId = idMap.get(it.key);
            if (!reviewItemId) return null;
            return {
              review_item_id: reviewItemId,
              user_id: userId,
              learning_status: it.learningStatus,
              difficulty_level: it.difficulty,
              current_interval_days: Math.max(1, Math.min(180, it.intervalDays)),
              review_count: it.reviewCount,
              correct_count: it.correctCount,
              incorrect_count: it.incorrectCount,
              last_reviewed_at: it.lastReviewedAt,
              next_review_at: it.nextReviewAt,
            };
          })
          .filter((r): r is NonNullable<typeof r> => r !== null);
        if (scheduleRows.length > 0) {
          await supabase
            .from('review_schedules')
            .upsert(scheduleRows, { onConflict: 'review_item_id' });
        }
      }
    }

    if (store.sessions.length > 0) {
      const { data: existingSessions } = await supabase
        .from('review_sessions')
        .select('completed_at, category_filter, total_items')
        .eq('user_id', userId)
        .limit(40);

      const existingKeys = new Set(
        (existingSessions || []).map(
          (r: any) => `${String(r.completed_at || '').slice(0, 19)}|${r.category_filter}|${r.total_items}`
        )
      );

      const newSessions = store.sessions
        .filter((s) => !existingKeys.has(`${s.date.slice(0, 19)}|${s.category}|${s.total}`))
        .map((s) => ({
          user_id: userId,
          category_filter: s.category,
          total_items: s.total,
          correct_items: s.correct,
          incorrect_items: s.incorrect,
          duration_seconds: s.durationSeconds,
          completed_at: s.date,
        }));

      if (newSessions.length > 0) {
        await supabase.from('review_sessions').insert(newSessions);
      }
    }
  } catch {
    // Non-fatal if review tables migration is pending
  }
}

export async function pullSmartReviewFromCloud(userId: string): Promise<void> {
  if (!supabase || !isSupabaseConfigured || !userId || userId === 'guest' || typeof window === 'undefined') {
    return;
  }
  try {
    const store = loadSmartReviewStore(userId);
    const [{ data: settings }, { data: schedules }, { data: cloudSessions }] = await Promise.all([
      supabase.from('user_review_settings').select('daily_limit').eq('user_id', userId).maybeSingle(),
      supabase
        .from('review_schedules')
        .select('learning_status, difficulty_level, current_interval_days, review_count, correct_count, incorrect_count, last_reviewed_at, next_review_at, review_items!inner(source_type, source_id, is_priority)')
        .eq('user_id', userId),
      supabase
        .from('review_sessions')
        .select('id, category_filter, total_items, correct_items, incorrect_items, duration_seconds, completed_at')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false })
        .limit(40),
    ]);

    let changed = false;
    if (settings?.daily_limit && Number.isFinite(settings.daily_limit)) {
      store.dailyLimit = settings.daily_limit;
      changed = true;
    }

    if (Array.isArray(schedules)) {
      for (const row of schedules as Array<any>) {
        const ref = Array.isArray(row.review_items) ? row.review_items[0] : row.review_items;
        if (!ref?.source_type || !ref?.source_id) continue;
        const key = `${ref.source_type}:${ref.source_id}`;
        const existing = store.items[key];
        if (existing && (row.review_count || 0) >= existing.reviewCount) {
          store.items[key] = {
            ...existing,
            isPriority: Boolean(ref.is_priority),
            learningStatus: row.learning_status || existing.learningStatus,
            difficulty: Number(row.difficulty_level) || existing.difficulty,
            intervalDays: Number(row.current_interval_days) || existing.intervalDays,
            reviewCount: Number(row.review_count) || 0,
            correctCount: Number(row.correct_count) || 0,
            incorrectCount: Number(row.incorrect_count) || 0,
            lastReviewedAt: row.last_reviewed_at || null,
            nextReviewAt: row.next_review_at || existing.nextReviewAt,
          };
          changed = true;
        }
      }
    }

    if (Array.isArray(cloudSessions) && cloudSessions.length > 0) {
      const seenSess = new Set(
        store.sessions.map((s) => `${s.date.slice(0, 19)}|${s.category}|${s.total}`)
      );
      for (const cs of cloudSessions as Array<any>) {
        const dateIso = cs.completed_at || new Date().toISOString();
        const cat = cs.category_filter || 'all';
        const total = Number(cs.total_items) || 0;
        const sig = `${String(dateIso).slice(0, 19)}|${cat}|${total}`;
        if (!seenSess.has(sig)) {
          seenSess.add(sig);
          store.sessions.push({
            id: `sr-cloud-${cs.id}`,
            date: dateIso,
            category: cat,
            total,
            correct: Number(cs.correct_items) || 0,
            incorrect: Number(cs.incorrect_items) || 0,
            durationSeconds: Number(cs.duration_seconds) || 1,
          });
          const dayKey = String(dateIso).slice(0, 10);
          store.dailyActivity[dayKey] = Math.max(store.dailyActivity[dayKey] || 0, total);
          changed = true;
        }
      }
      store.sessions.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
      store.sessions = store.sessions.slice(0, 40);
    }

    if (changed) {
      localStorage.setItem(getStorageKey(userId), JSON.stringify(store));
      window.dispatchEvent(new CustomEvent(SMART_REVIEW_CHANGED_EVENT));
    }
  } catch {
    // Non-fatal if review tables migration is pending
  }
}

export interface EnqueueReviewInput {
  sourceType: ReviewCategory;
  sourceId: string;
  prompt: string;
  reading: string;
  romaji?: string;
  meaningId: string;
  meaningEn?: string;
  hint: string;
  exampleJp?: string;
  exampleId?: string;
  level: string;
}

export function isItemInSmartReview(
  sourceType: ReviewCategory,
  sourceId: string,
  userId = 'guest'
): boolean {
  const store = loadSmartReviewStore(userId);
  return Boolean(store.items[`${sourceType}:${sourceId}`]);
}

export function enqueueSmartReviewItem(
  input: EnqueueReviewInput,
  userId = 'guest'
): { added: boolean; key: string } {
  const store = loadSmartReviewStore(userId);
  const key = `${input.sourceType}:${input.sourceId}`;
  const nowIso = new Date().toISOString();
  if (store.items[key]) {
    store.items[key] = {
      ...store.items[key],
      isPriority: true,
      nextReviewAt: nowIso,
    };
    saveSmartReviewStore(userId, store);
    return { added: false, key };
  }

  store.items[key] = {
    key,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    prompt: input.prompt,
    reading: input.reading,
    romaji: input.romaji || kanaToRomaji(input.reading),
    meaningId: input.meaningId,
    meaningEn: input.meaningEn || input.meaningId,
    hint: input.hint,
    exampleJp: input.exampleJp,
    exampleId: input.exampleId,
    level: input.level,
    isPriority: true,
    learningStatus: 'New',
    difficulty: 2.5,
    intervalDays: 1,
    reviewCount: 0,
    correctCount: 0,
    incorrectCount: 0,
    lastReviewedAt: null,
    nextReviewAt: nowIso,
  };
  saveSmartReviewStore(userId, store);
  return { added: true, key };
}

export function buildDailyReviewQueue(
  store: SmartReviewStore,
  category: ReviewCategory | 'all' = 'all',
  nowMs = Date.now()
): SmartReviewItem[] {
  const startOfToday = new Date(nowMs);
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(nowMs);
  endOfToday.setHours(23, 59, 59, 999);

  const candidates = Object.values(store.items).filter(
    (item) => category === 'all' || item.sourceType === category
  );

  const overdue: SmartReviewItem[] = [];
  const dueToday: SmartReviewItem[] = [];
  const learningNew: SmartReviewItem[] = [];

  for (const item of candidates) {
    const dueMs = Date.parse(item.nextReviewAt);
    if (!Number.isFinite(dueMs) || dueMs < startOfToday.getTime()) {
      overdue.push(item);
    } else if (dueMs <= endOfToday.getTime()) {
      dueToday.push(item);
    } else if (item.learningStatus === 'New' || item.learningStatus === 'Learning') {
      learningNew.push(item);
    }
  }

  const byPriority = (a: SmartReviewItem, b: SmartReviewItem) =>
    Number(b.isPriority) - Number(a.isPriority);

  overdue.sort(byPriority);
  dueToday.sort(byPriority);
  learningNew.sort(byPriority);

  return [...overdue, ...dueToday, ...learningNew].slice(0, store.dailyLimit);
}

export function getSmartReviewStats(store: SmartReviewStore, nowMs = Date.now()) {
  const all = Object.values(store.items);
  const startOfToday = new Date(nowMs);
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(nowMs);
  endOfToday.setHours(23, 59, 59, 999);
  const soonCutoff = nowMs + 3 * 86400_000;

  let overdueCount = 0;
  let dueTodayCount = 0;
  let upcomingSoonCount = 0;
  let masteredCount = 0;
  let learningCount = 0;

  for (const item of all) {
    const dueMs = Date.parse(item.nextReviewAt);
    if (Number.isFinite(dueMs)) {
      if (dueMs < startOfToday.getTime()) overdueCount++;
      else if (dueMs <= endOfToday.getTime()) dueTodayCount++;
      else if (dueMs <= soonCutoff) upcomingSoonCount++;
    }
    if (item.learningStatus === 'Mastered') masteredCount++;
    if (item.learningStatus === 'Learning' || item.learningStatus === 'New') learningCount++;
  }

  const todayKey = new Date(nowMs).toISOString().slice(0, 10);
  const completedToday = store.dailyActivity[todayKey] || 0;

  const totalAttempts = all.reduce((s, i) => s + i.reviewCount, 0);
  const totalCorrect = all.reduce((s, i) => s + i.correctCount, 0);
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  // Compute review streak
  let streakDays = 0;
  for (let i = 0; i < 60; i++) {
    const d = new Date(nowMs - i * 86400_000).toISOString().slice(0, 10);
    if ((store.dailyActivity[d] || 0) > 0) streakDays++;
    else if (i > 0) break;
  }

  const weeklyActivity = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(nowMs - (6 - idx) * 86400_000);
    const key = d.toISOString().slice(0, 10);
    return {
      date: key,
      label: d.toLocaleDateString('id-ID', { weekday: 'short' }),
      count: store.dailyActivity[key] || 0,
    };
  });

  return {
    totalItems: all.length,
    dueTodayTotal: overdueCount + dueTodayCount,
    overdueCount,
    completedToday,
    upcomingSoonCount,
    masteredCount,
    learningCount,
    accuracy,
    streakDays,
    weeklyActivity,
  };
}
