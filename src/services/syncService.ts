import type { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserStats } from '../types';
import { loadKotobaCustomData, saveKotobaCustomData } from '../utils/kotobaStorage';
import { loadAllCustomMateri, saveAllCustomMateri } from '../utils/materiStorage';
import { pullSmartReviewFromCloud, syncSmartReviewToCloud } from '../utils/smartReviewService';

export interface CloudSyncResult {
  success: boolean;
  message?: string;
  mergedStats?: UserStats;
}

/**
 * Ensures a user's profile row exists in public.profiles without duplicating rows
 * and without ever assigning or escalating to 'admin'.
 */
export const ensureUserProfile = async (authUser: User): Promise<void> => {
  if (!supabase || !isSupabaseConfigured || !authUser?.id) return;

  try {
    const { data: existing, error: selectError } = await supabase
      .from('profiles')
      .select('id, display_name, avatar_url')
      .eq('id', authUser.id)
      .maybeSingle();

    if (selectError) return;

    const meta = authUser.user_metadata || {};
    const resolvedName =
      meta.full_name ||
      meta.name ||
      (authUser.email ? authUser.email.split('@')[0] : 'Pembelajar');
    const resolvedAvatar = meta.avatar_url || meta.picture || '';

    if (!existing) {
      // Explicitly omit role or set 'user' so new Google/Email users never become admin
      await supabase.from('profiles').upsert(
        {
          id: authUser.id,
          display_name: resolvedName,
          avatar_url: resolvedAvatar,
          role: 'user',
        },
        { onConflict: 'id', ignoreDuplicates: true }
      );
    } else if (!existing.display_name || (!existing.avatar_url && resolvedAvatar)) {
      await supabase
        .from('profiles')
        .update({
          display_name: existing.display_name || resolvedName,
          avatar_url: existing.avatar_url || resolvedAvatar,
          updated_at: new Date().toISOString(),
        })
        .eq('id', authUser.id);
    }
  } catch (err) {
    console.error('Failed to ensure user profile:', err);
  }
};

/**
 * Sync all local user stats up to Supabase cloud
 */
export const syncAllToCloud = async (userId: string, stats: UserStats): Promise<boolean> => {
  if (!supabase || !isSupabaseConfigured || !userId) return false;

  try {
    // 1. Update Profile (streak & last active date)
    await supabase.from('profiles').upsert({
      id: userId,
      streak_days: stats.streakDays,
      last_active_date: stats.lastActiveDate,
      updated_at: new Date().toISOString(),
    });

    // 2. Batch sync learned items (Kotoba, Kanji, Kana)
    const learnedRows: { user_id: string; item_type: string; item_id: string; learned_at: string }[] = [];
    const now = new Date().toISOString();

    stats.learnedKotobaIds.forEach((id) => {
      learnedRows.push({ user_id: userId, item_type: 'kotoba', item_id: id, learned_at: now });
    });
    stats.learnedKanjiIds.forEach((id) => {
      learnedRows.push({ user_id: userId, item_type: 'kanji', item_id: id.toString(), learned_at: now });
    });
    (stats.learnedKanaChars || []).forEach((char) => {
      learnedRows.push({ user_id: userId, item_type: 'kana', item_id: char, learned_at: now });
    });

    if (learnedRows.length > 0) {
      // Upsert in batches of 200 to avoid request size limits
      for (let i = 0; i < learnedRows.length; i += 200) {
        const batch = learnedRows.slice(i, i + 200);
        await supabase.from('user_learned_items').upsert(batch, {
          onConflict: 'user_id,item_type,item_id',
          ignoreDuplicates: true,
        });
      }
    }

    // 3. Batch sync bookmarks
    const bookmarkRows: { user_id: string; item_type: string; item_id: string; created_at: string }[] = [];
    stats.bookmarkedKotobaIds.forEach((id) => {
      bookmarkRows.push({ user_id: userId, item_type: 'kotoba', item_id: id, created_at: now });
    });
    (stats.bookmarkedKanjiIds || []).forEach((id) => {
      bookmarkRows.push({ user_id: userId, item_type: 'kanji', item_id: id.toString(), created_at: now });
    });

    if (bookmarkRows.length > 0) {
      await supabase.from('user_bookmarks').upsert(bookmarkRows, {
        onConflict: 'user_id,item_type,item_id',
        ignoreDuplicates: true,
      });
    }

    // 4. Sync custom kotoba, custom materi & kanji practice adaptive state
    await syncCustomKotobaToCloud(userId);
    await syncCustomMateriToCloud(userId);
    await syncKanjiPracticeStateToCloud(userId);
    await syncSmartReviewToCloud(userId);

    return true;
  } catch (err) {
    console.error('Failed to sync data to Supabase cloud:', err);
    return false;
  }
};

/**
 * Pull cloud stats and merge with local stats
 */
export const pullAndMergeFromCloud = async (userId: string, localStats: UserStats): Promise<UserStats> => {
  if (!supabase || !isSupabaseConfigured || !userId) return localStats;

  try {
    // 1. Fetch Profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('streak_days, last_active_date')
      .eq('id', userId)
      .maybeSingle();

    // 2. Fetch Learned Items
    const { data: learnedItems } = await supabase
      .from('user_learned_items')
      .select('item_type, item_id')
      .eq('user_id', userId);

    // 3. Fetch Bookmarks
    const { data: bookmarks } = await supabase
      .from('user_bookmarks')
      .select('item_type, item_id')
      .eq('user_id', userId);

    // Merge Kotoba
    const cloudKotoba = (learnedItems || [])
      .filter((i) => i.item_type === 'kotoba')
      .map((i) => i.item_id);
    const mergedKotobaIds = Array.from(new Set([...localStats.learnedKotobaIds, ...cloudKotoba]));

    // Merge Kanji
    const cloudKanji = (learnedItems || [])
      .filter((i) => i.item_type === 'kanji')
      .map((i) => parseInt(i.item_id, 10))
      .filter((n) => !isNaN(n));
    const mergedKanjiIds = Array.from(new Set([...localStats.learnedKanjiIds, ...cloudKanji]));

    // Merge Kana
    const cloudKana = (learnedItems || [])
      .filter((i) => i.item_type === 'kana')
      .map((i) => i.item_id);
    const mergedKanaChars = Array.from(new Set([...(localStats.learnedKanaChars || []), ...cloudKana]));

    // Merge Bookmarked Kotoba & Kanji
    const cloudBookmarkedKotoba = (bookmarks || [])
      .filter((b) => b.item_type === 'kotoba')
      .map((b) => b.item_id);
    const mergedBookmarkedKotobaIds = Array.from(new Set([...localStats.bookmarkedKotobaIds, ...cloudBookmarkedKotoba]));

    const cloudBookmarkedKanji = (bookmarks || [])
      .filter((b) => b.item_type === 'kanji')
      .map((b) => parseInt(b.item_id, 10))
      .filter((n) => !isNaN(n));
    const mergedBookmarkedKanjiIds = Array.from(
      new Set([...(localStats.bookmarkedKanjiIds || []), ...cloudBookmarkedKanji])
    );

    // Sync localStorage favorite kanji with merged cloud bookmarks
    if (typeof window !== 'undefined' && mergedBookmarkedKanjiIds.length > 0) {
      try {
        const localFavRaw = localStorage.getItem('zenora_favorite_kanji_v1');
        const localFav = localFavRaw ? (JSON.parse(localFavRaw) as number[]) : [];
        const combinedFav = Array.from(new Set([...localFav, ...mergedBookmarkedKanjiIds]));
        localStorage.setItem('zenora_favorite_kanji_v1', JSON.stringify(combinedFav));
      } catch {
        // Ignore storage errors
      }
    }

    // Pull custom kotoba, materi edits & kanji practice adaptive state
    await pullCustomKotobaFromCloud(userId);
    await pullCustomMateriFromCloud(userId);
    await pullKanjiPracticeStateFromCloud(userId);
    await pullSmartReviewFromCloud(userId);

    const merged: UserStats = {
      ...localStats,
      learnedKotobaIds: mergedKotobaIds,
      learnedKanjiIds: mergedKanjiIds,
      learnedKanaChars: mergedKanaChars,
      bookmarkedKotobaIds: mergedBookmarkedKotobaIds,
      bookmarkedKanjiIds: mergedBookmarkedKanjiIds,
      streakDays: Math.max(localStats.streakDays, profile?.streak_days || 1),
      lastActiveDate: profile?.last_active_date || localStats.lastActiveDate,
    };

    return merged;
  } catch (err) {
    console.error('Failed to pull data from Supabase cloud:', err);
    return localStats;
  }
};

/**
 * Sync local custom kotoba (edits and deletes) to cloud
 */
export const syncCustomKotobaToCloud = async (userId: string): Promise<void> => {
  if (!supabase || !isSupabaseConfigured || !userId) return;

  try {
    const custom = loadKotobaCustomData();
    const rows = [];
    const now = new Date().toISOString();

    // Overrides
    for (const [id, val] of Object.entries(custom.overrides)) {
      rows.push({
        user_id: userId,
        kotoba_id: id,
        kanji: val.kanji || null,
        kana: val.kana || null,
        romaji: val.romaji || null,
        arti: val.arti || null,
        kategori: val.kategori || null,
        is_deleted: false,
        updated_at: now,
      });
    }

    // Deleted items
    for (const id of custom.deletedIds) {
      rows.push({
        user_id: userId,
        kotoba_id: id,
        is_deleted: true,
        updated_at: now,
      });
    }

    if (rows.length > 0) {
      await supabase.from('user_custom_kotoba').upsert(rows, {
        onConflict: 'user_id,kotoba_id',
      });
    }
  } catch (e) {
    console.error('Failed to sync custom kotoba to cloud', e);
  }
};

/**
 * Pull custom kotoba from cloud and update localStorage
 */
export const pullCustomKotobaFromCloud = async (userId: string): Promise<void> => {
  if (!supabase || !isSupabaseConfigured || !userId) return;

  try {
    const { data } = await supabase
      .from('user_custom_kotoba')
      .select('*')
      .eq('user_id', userId);

    if (data && data.length > 0) {
      const current = loadKotobaCustomData();
      data.forEach((row) => {
        if (row.is_deleted) {
          if (!current.deletedIds.includes(row.kotoba_id)) {
            current.deletedIds.push(row.kotoba_id);
          }
          delete current.overrides[row.kotoba_id];
        } else {
          current.overrides[row.kotoba_id] = {
            kanji: row.kanji || '',
            kana: row.kana || '',
            romaji: row.romaji || '',
            arti: row.arti || '',
            kategori: row.kategori || 'Umum & Ungkapan',
          };
          current.deletedIds = current.deletedIds.filter((id) => id !== row.kotoba_id);
        }
      });
      saveKotobaCustomData(current);
    }
  } catch (e) {
    console.error('Failed to pull custom kotoba from cloud', e);
  }
};

/**
 * Sync local custom materi (Bunpou, Bunkei, Reibun, Kaiwa overrides) to cloud
 */
export const syncCustomMateriToCloud = async (userId: string): Promise<void> => {
  if (!supabase || !isSupabaseConfigured || !userId) return;

  try {
    const customMateri = loadAllCustomMateri();
    const rows = [];
    const now = new Date().toISOString();

    for (const [babKey, lessonOverride] of Object.entries(customMateri)) {
      rows.push({
        user_id: userId,
        bab: parseInt(babKey, 10),
        lesson_data: lessonOverride,
        updated_at: now,
      });
    }

    if (rows.length > 0) {
      await supabase.from('user_custom_materi').upsert(rows, {
        onConflict: 'user_id,bab',
      });
    }
  } catch (e) {
    console.error('Failed to sync custom materi to cloud (non-fatal if table pending)', e);
  }
};

/**
 * Sync local Kanji Practice adaptive state, session history, exam history & vocab mastery to Supabase cloud
 */
export const syncKanjiPracticeStateToCloud = async (userId: string): Promise<void> => {
  if (!supabase || !isSupabaseConfigured || !userId || typeof window === 'undefined') return;
  try {
    const adaptiveRaw = localStorage.getItem('zenora_kanji_adaptive_v1');
    const historyRaw = localStorage.getItem('zenora_kanji_practice_history_v1');
    const examRaw = localStorage.getItem('zenora_exam_history_v1');
    const vocabMasteryRaw = localStorage.getItem('zenora_vocab_mastery_v1');

    const adaptiveState = adaptiveRaw ? JSON.parse(adaptiveRaw) : {};
    const sessionHistory = historyRaw ? JSON.parse(historyRaw) : [];
    const examHistory = examRaw ? JSON.parse(examRaw) : [];
    const vocabMastery = vocabMasteryRaw ? JSON.parse(vocabMasteryRaw) : {};

    await supabase.from('user_practice_state').upsert({
      user_id: userId,
      adaptive_state: adaptiveState,
      session_history: sessionHistory,
      exam_history: examHistory,
      vocab_mastery: vocabMastery,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Non-fatal if user_practice_state migration is pending
  }
};

/**
 * Pull and merge Kanji Practice adaptive state, session history, exam history & vocab mastery from Supabase cloud
 */
export const pullKanjiPracticeStateFromCloud = async (userId: string): Promise<void> => {
  if (!supabase || !isSupabaseConfigured || !userId || typeof window === 'undefined') return;
  try {
    const { data, error } = await supabase
      .from('user_practice_state')
      .select('adaptive_state, session_history, exam_history, vocab_mastery')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return;

    if (data.adaptive_state && typeof data.adaptive_state === 'object') {
      const localRaw = localStorage.getItem('zenora_kanji_adaptive_v1');
      const localAdaptive = localRaw ? JSON.parse(localRaw) : {};
      const mergedAdaptive = { ...data.adaptive_state, ...localAdaptive };
      localStorage.setItem('zenora_kanji_adaptive_v1', JSON.stringify(mergedAdaptive));
    }

    if (Array.isArray(data.session_history)) {
      const localHistRaw = localStorage.getItem('zenora_kanji_practice_history_v1');
      const localHist = localHistRaw ? (JSON.parse(localHistRaw) as Array<{ id: string }>) : [];
      const seen = new Set(localHist.map((h) => h.id));
      const mergedHist = [
        ...localHist,
        ...data.session_history.filter((h: any) => h?.id && !seen.has(h.id)),
      ].slice(0, 30);
      localStorage.setItem('zenora_kanji_practice_history_v1', JSON.stringify(mergedHist));
    }

    if (Array.isArray(data.exam_history)) {
      const localExamRaw = localStorage.getItem('zenora_exam_history_v1');
      const localExam = localExamRaw ? (JSON.parse(localExamRaw) as Array<{ id: string }>) : [];
      const seenExam = new Set(localExam.map((h) => h.id));
      const mergedExam = [
        ...localExam,
        ...data.exam_history.filter((h: any) => h?.id && !seenExam.has(h.id)),
      ].slice(0, 40);
      localStorage.setItem('zenora_exam_history_v1', JSON.stringify(mergedExam));
    }

    if (data.vocab_mastery && typeof data.vocab_mastery === 'object') {
      const localMasteryRaw = localStorage.getItem('zenora_vocab_mastery_v1');
      const localMastery = localMasteryRaw ? JSON.parse(localMasteryRaw) : {};
      const mergedMastery = { ...data.vocab_mastery, ...localMastery };
      localStorage.setItem('zenora_vocab_mastery_v1', JSON.stringify(mergedMastery));
    }
  } catch {
    // Non-fatal if user_practice_state migration is pending
  }
};

/**
 * Pull custom materi from cloud and update localStorage without duplication
 */
export const pullCustomMateriFromCloud = async (userId: string): Promise<void> => {
  if (!supabase || !isSupabaseConfigured || !userId) return;

  try {
    const { data } = await supabase
      .from('user_custom_materi')
      .select('bab, lesson_data')
      .eq('user_id', userId);

    if (data && data.length > 0) {
      const current = loadAllCustomMateri();
      data.forEach((row) => {
        if (row.bab && row.lesson_data && typeof row.lesson_data === 'object') {
          const prev = current[row.bab] || {};
          const incoming = row.lesson_data;
          current[row.bab] = {
            ...prev,
            ...incoming,
            // Never overwrite non-empty sections with empty arrays from stale cloud rows
            tataBahasa: Array.isArray(incoming.tataBahasa) && incoming.tataBahasa.length > 0 ? incoming.tataBahasa : prev.tataBahasa,
            polaKalimat: Array.isArray(incoming.polaKalimat) && incoming.polaKalimat.length > 0 ? incoming.polaKalimat : prev.polaKalimat,
            contohKalimat: Array.isArray(incoming.contohKalimat) && incoming.contohKalimat.length > 0 ? incoming.contohKalimat : prev.contohKalimat,
            percakapan: incoming.percakapan?.dialogs?.length > 0 ? incoming.percakapan : prev.percakapan,
          };
        }
      });
      saveAllCustomMateri(current);
    }
  } catch (e) {
    console.error('Failed to pull custom materi from cloud (non-fatal if table pending)', e);
  }
};
