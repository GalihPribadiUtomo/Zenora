import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  History,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { KanjiItem } from '../types';
import { speakJapanese, sound } from '../utils/audio';
import { loadKanjiProgressMap, recordKanjiDimensionAttempt } from '../utils/kanjiProgressService';
import {
  applySmartReviewSchedule,
  buildDailyReviewQueue,
  loadSmartReviewStore,
  ReviewRating,
  saveSmartReviewStore,
  SMART_REVIEW_CHANGED_EVENT,
  SmartReviewItem,
  SmartReviewStore,
} from '../utils/smartReviewService';

interface KanjiReviewCenterProps {
  allKanji: KanjiItem[];
  userId?: string;
  onSelectKanji?: (kanji: KanjiItem) => void;
  onGoToPractice?: () => void;
}

type ReviewFilterTab = 'due' | 'overdue' | 'improve' | 'history';

export const KanjiReviewCenter: React.FC<KanjiReviewCenterProps> = ({
  allKanji,
  userId = 'guest',
  onSelectKanji,
  onGoToPractice,
}) => {
  const [store, setStore] = useState<SmartReviewStore>(() => loadSmartReviewStore(userId));
  const [activeSubTab, setActiveSubTab] = useState<ReviewFilterTab>('due');
  const [queue, setQueue] = useState<SmartReviewItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [sessionResults, setSessionResults] = useState<Array<{ item: SmartReviewItem; rating: ReviewRating }>>([]);
  const [sessionStartMs, setSessionStartMs] = useState(0);

  useEffect(() => {
    const sync = () => setStore(loadSmartReviewStore(userId));
    window.addEventListener(SMART_REVIEW_CHANGED_EVENT, sync);
    return () => window.removeEventListener(SMART_REVIEW_CHANGED_EVENT, sync);
  }, [userId]);

  const progressMap = useMemo(() => loadKanjiProgressMap(), [store]);
  const kanjiByChar = useMemo(() => {
    const m = new Map<string, KanjiItem>();
    allKanji.forEach((k) => m.set(k.kanji, k));
    return m;
  }, [allKanji]);

  const nowMs = Date.now();
  const todayEndMs = useMemo(() => {
    const d = new Date();
    d.setHours(23, 59, 59, 999);
    return d.getTime();
  }, []);
  const todayStartMs = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }, []);

  const kanjiSrsItems = useMemo(
    () => Object.values(store.items).filter((i) => i.sourceType === 'kanji'),
    [store.items]
  );

  const overdueItems = useMemo(
    () => kanjiSrsItems.filter((i) => new Date(i.nextReviewAt).getTime() < todayStartMs),
    [kanjiSrsItems, todayStartMs]
  );

  const dueTodayItems = useMemo(
    () => kanjiSrsItems.filter((i) => new Date(i.nextReviewAt).getTime() <= todayEndMs),
    [kanjiSrsItems, todayEndMs]
  );

  const improveItems = useMemo(() => {
    return Object.values(progressMap).filter((p) => p.needsReview);
  }, [progressMap]);

  const kanjiSessions = useMemo(
    () => store.sessions.filter((s) => s.category === 'kanji' || s.category === 'all').slice(0, 20),
    [store.sessions]
  );

  const startKanjiReview = (customList?: SmartReviewItem[]) => {
    const q =
      customList && customList.length > 0
        ? customList
        : buildDailyReviewQueue(store, 'kanji');
    if (q.length === 0) return;
    sound.playClick();
    setQueue(q);
    setCurrentIdx(0);
    setShowAnswer(false);
    setSessionDone(false);
    setSessionResults([]);
    setSessionStartMs(Date.now());
  };

  const handleRate = (rating: ReviewRating) => {
    const active = queue[currentIdx];
    if (!active) return;

    if (rating === 'again') sound.playIncorrect();
    else sound.playCorrect();

    const updatedItem = applySmartReviewSchedule(active, rating);
    const numericId = Number(active.sourceId);
    if (Number.isFinite(numericId) && numericId > 0) {
      recordKanjiDimensionAttempt(numericId, active.prompt, 'recognition', rating !== 'again');
    }

    const nextResults = [...sessionResults, { item: updatedItem, rating }];
    setSessionResults(nextResults);

    const isLast = currentIdx + 1 >= queue.length;
    const todayKey = new Date().toISOString().slice(0, 10);
    const durationSec = Math.max(1, Math.round((Date.now() - sessionStartMs) / 1000));

    setStore((prev) => {
      const next: SmartReviewStore = {
        ...prev,
        items: { ...prev.items, [updatedItem.key]: updatedItem },
        dailyActivity: {
          ...prev.dailyActivity,
          [todayKey]: (prev.dailyActivity[todayKey] || 0) + 1,
        },
        sessions: isLast
          ? [
              {
                id: `sr-kanji-${Date.now()}`,
                date: new Date().toISOString(),
                category: 'kanji' as const,
                total: nextResults.length,
                correct: nextResults.filter((r) => r.rating !== 'again').length,
                incorrect: nextResults.filter((r) => r.rating === 'again').length,
                durationSeconds: durationSec,
              },
              ...prev.sessions,
            ].slice(0, 40)
          : prev.sessions,
      };
      saveSmartReviewStore(userId, next);
      return next;
    });

    if (isLast) {
      setSessionDone(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setShowAnswer(false);
    }
  };

  if (queue.length > 0 && !sessionDone) {
    const item = queue[currentIdx];
    const progressPct = Math.round(((currentIdx + 1) / queue.length) * 100);
    return (
      <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setQueue([])}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Akhiri Review</span>
          </button>
          <span className="text-xs font-mono font-bold text-[var(--text-secondary)]">
            {currentIdx + 1} / {queue.length} ({progressPct}%)
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
          <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-center space-y-5">
          <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
            {item.level} · {item.learningStatus}
          </span>
          <div className="text-6xl font-black text-[var(--text-primary)] kanji-font py-2">
            {item.prompt}
          </div>
          <button
            type="button"
            onClick={() => speakJapanese(item.prompt)}
            className="px-3.5 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--accent)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Putar Audio</span>
          </button>

          {!showAnswer ? (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setShowAnswer(true);
              }}
              className="w-full py-3 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 cursor-pointer"
            >
              Tampilkan Arti &amp; Bacaan
            </button>
          ) : (
            <div className="space-y-4 pt-2 border-t border-[var(--border)]">
              <div className="space-y-1">
                <p className="text-lg font-black text-[var(--text-primary)]">{item.meaningId}</p>
                <p className="text-xs font-semibold text-[var(--accent)]">{item.reading}</p>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    { id: 'again', label: 'Ulangi', cls: 'border-[var(--destructive)]/40 text-[var(--destructive)]' },
                    { id: 'hard', label: 'Sulit', cls: 'border-[var(--warning)]/40 text-[var(--warning)]' },
                    { id: 'good', label: 'Pas', cls: 'border-[var(--accent)]/40 text-[var(--accent)]' },
                    { id: 'easy', label: 'Mudah', cls: 'border-[var(--success)]/40 text-[var(--success)]' },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => handleRate(btn.id)}
                    className={`py-2.5 rounded-xl bg-[var(--bg-elevated)] border text-xs font-black hover:brightness-110 cursor-pointer ${btn.cls}`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (sessionDone) {
    const passed = sessionResults.filter((r) => r.rating !== 'again').length;
    const failed = sessionResults.length - passed;
    return (
      <div className="max-w-xl mx-auto p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-center space-y-4 animate-fade-in">
        <CheckCircle2 className="w-10 h-10 text-[var(--success)] mx-auto" />
        <h2 className="text-lg font-black text-[var(--text-primary)]">Sesi Review Kanji Selesai</h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Diulang: {sessionResults.length} Kanji · Berhasil: {passed} · Perlu diulang lagi: {failed}
        </p>
        <p className="text-[11px] text-[var(--text-muted)]">
          Jadwal pengulangan berikutnya sudah diperbarui ke Smart Review global ZENORA.
        </p>
        <button
          type="button"
          onClick={() => {
            setQueue([]);
            setSessionDone(false);
          }}
          className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
        >
          Kembali ke Review Kanji
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-black text-[var(--text-primary)] flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-[var(--accent)]" />
            <span>Review Kanji Terpadu (Smart Review SM-2)</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {dueTodayItems.length} jatuh tempo hari ini · {overdueItems.length} terlambat · {improveItems.length} perlu ditingkatkan
          </p>
        </div>
        <button
          type="button"
          disabled={dueTodayItems.length === 0}
          onClick={() => startKanjiReview(dueTodayItems)}
          className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 disabled:opacity-40 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Mulai Review ({dueTodayItems.length})</span>
        </button>
      </div>

      {/* 4 Review Categories inside one page */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] w-fit">
        {(
          [
            { id: 'due', label: `Review Hari Ini (${dueTodayItems.length})` },
            { id: 'overdue', label: `Terlambat Diulang (${overdueItems.length})` },
            { id: 'improve', label: `Perlu Ditingkatkan (${improveItems.length})` },
            { id: 'history', label: `Riwayat Review (${kanjiSessions.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveSubTab(t.id);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              activeSubTab === t.id
                ? 'bg-[var(--accent)] text-[#10151C]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {(activeSubTab === 'due' || activeSubTab === 'overdue') && (
        (() => {
          const list = activeSubTab === 'due' ? dueTodayItems : overdueItems;
          if (list.length === 0) {
            return (
              <div className="p-8 text-center rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-2">
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {activeSubTab === 'due' ? 'Tidak ada Kanji jatuh tempo hari ini' : 'Tidak ada Kanji yang terlambat diulang'}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Tambahkan Kanji dari detail materi atau kerjakan latihan untuk menjadwalkan pengulangan otomatis.
                </p>
              </div>
            );
          }
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {list.map((item) => {
                const isOverdue = new Date(item.nextReviewAt).getTime() < nowMs;
                const matched = kanjiByChar.get(item.prompt);
                return (
                  <div
                    key={item.key}
                    className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-3xl font-black text-[var(--text-primary)] kanji-font shrink-0">
                        {item.prompt}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-black text-[var(--text-primary)] truncate">{item.meaningId}</p>
                        <p className="text-[11px] text-[var(--accent)] truncate">{item.reading}</p>
                        <p className="text-[10px] text-[var(--text-muted)]">
                          {isOverdue ? 'Terlambat jadwal' : 'Jatuh tempo hari ini'} · Interval {item.intervalDays}h
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {matched && onSelectKanji && (
                        <button
                          type="button"
                          onClick={() => onSelectKanji(matched)}
                          className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                        >
                          Detail
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => startKanjiReview([item])}
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold cursor-pointer"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()
      )}

      {activeSubTab === 'improve' && (
        improveItems.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-2">
            <p className="text-sm font-bold text-[var(--text-primary)]">Belum ada Kanji yang ditandai perlu ditingkatkan</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Kanji dengan jawaban salah atau akurasi di bawah batas penguasaan akan muncul otomatis di sini.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {improveItems.map((entry) => {
              const matched = kanjiByChar.get(entry.kanji);
              return (
                <div
                  key={entry.kanjiId}
                  className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-3xl font-black text-[var(--text-primary)] kanji-font shrink-0">
                      {entry.kanji}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--warning)] flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Perlu Ditingkatkan</span>
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">
                        {matched ? `${matched.meaning} · ${matched.onyomi || matched.kunyomi}` : 'Perlu latihan ulang'}
                      </p>
                    </div>
                  </div>
                  {onGoToPractice && (
                    <button
                      type="button"
                      onClick={onGoToPractice}
                      className="px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold cursor-pointer shrink-0"
                    >
                      Latih
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )
      )}

      {activeSubTab === 'history' && (
        kanjiSessions.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
            <p className="text-sm font-bold text-[var(--text-primary)]">Belum ada riwayat review Kanji</p>
          </div>
        ) : (
          <div className="space-y-2">
            {kanjiSessions.map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-between gap-2 text-xs"
              >
                <span className="font-mono text-[var(--text-secondary)] flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-[var(--accent)]" />
                  {s.date.slice(0, 10)}
                </span>
                <span className="font-bold text-[var(--success)]">
                  Benar {s.correct} / {s.total}
                </span>
                <span className="text-[var(--text-muted)] inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {s.durationSeconds}d
                </span>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
};
