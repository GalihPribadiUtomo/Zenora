import React, { useEffect, useMemo, useState } from 'react';
import {
  Repeat,
  Play,
  Volume2,
  Eye,
  HelpCircle,
  Star,
  Trash2,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Flame,
  BarChart3,
  ArrowLeft,
  BookX,
  RotateCcw,
  BookOpen,
  Languages,
  Layers,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { FuriganaText } from './FuriganaText';
import { speakJapanese, sound } from '../utils/audio';
import { KANJI_DATA } from '../data/kanjiData';
import { KOTOBA_DATA } from '../data/kotobaData';
import { GRAMMAR_DATA } from '../data/grammarData';
import { kanaToRomaji } from '../utils/kanaToRomaji';
import { ExerciseQuestion } from '../types';
import { getSavedMistakes, resolveMistake } from '../utils/exerciseGenerator';
import { analyzeMistakeObjectives } from '../utils/mistakeAnalysisService';
import {
  listUnifiedNotebookEntries,
  NotebookItemType,
  savePersonalNote,
  saveUnifiedNotebookEntry,
} from '../utils/notesService';
import {
  applySmartReviewSchedule,
  buildDailyReviewQueue,
  getSmartReviewStats,
  loadSmartReviewStore,
  ReviewCategory,
  ReviewLearningStatus,
  ReviewRating,
  saveSmartReviewStore,
  SmartReviewItem,
  SmartReviewStore,
  SMART_REVIEW_CHANGED_EVENT,
} from '../utils/smartReviewService';

interface SmartReviewSectionProps {
  userId?: string;
  onNavigateHome?: () => void;
  onBackToPractice?: () => void;
}

type ViewTab = 'dashboard' | 'manage' | 'mistakes' | 'unmastered' | 'analytics';

export const SmartReviewSection: React.FC<SmartReviewSectionProps> = ({
  userId = 'guest',
  onNavigateHome,
  onBackToPractice,
}) => {
  const [store, setStore] = useState<SmartReviewStore>(() => loadSmartReviewStore(userId));

  useEffect(() => {
    const syncStore = () => setStore(loadSmartReviewStore(userId));
    window.addEventListener(SMART_REVIEW_CHANGED_EVENT, syncStore);
    return () => window.removeEventListener(SMART_REVIEW_CHANGED_EVENT, syncStore);
  }, [userId]);
  const [viewTab, setViewTab] = useState<ViewTab>('dashboard');
  const [sessionCategory, setSessionCategory] = useState<ReviewCategory | 'all'>('all');

  // Active Review Session
  const [queue, setQueue] = useState<SmartReviewItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [selectedSessionDetail, setSelectedSessionDetail] = useState<string | null>(null);
  const [sessionStartMs, setSessionStartMs] = useState<number>(0);
  const [sessionResults, setSessionResults] = useState<Array<{ item: SmartReviewItem; rating: ReviewRating }>>([]);
  const [isSessionDone, setIsSessionDone] = useState(false);

  // Personal Review Management Filters
  const [manageQuery, setManageQuery] = useState('');
  const [manageCategory, setManageCategory] = useState<ReviewCategory | 'all'>('all');
  const [manageStatus, setManageStatus] = useState<'ALL' | ReviewLearningStatus>('ALL');
  const [addSourceQuery, setAddSourceQuery] = useState('');

  // Integrated Mistake Notebook ("Jawaban Salah")
  const [mistakes, setMistakes] = useState<ExerciseQuestion[]>(() => getSavedMistakes());
  const [mistakeQuizList, setMistakeQuizList] = useState<ExerciseQuestion[]>([]);
  const [mistakeQuizIdx, setMistakeQuizIdx] = useState(0);
  const [mistakeSelectedOpt, setMistakeSelectedOpt] = useState<string | null>(null);
  const [mistakeSubmitted, setMistakeSubmitted] = useState(false);

  const refreshMistakes = () => setMistakes(getSavedMistakes());

  const startMistakeQuiz = () => {
    const usable = mistakes.filter((m) => m.options && m.options.length >= 2);
    const target = usable.length > 0 ? usable : mistakes;
    if (target.length === 0) return;
    sound.playClick();
    setMistakeQuizList(target.slice(0, 15));
    setMistakeQuizIdx(0);
    setMistakeSelectedOpt(null);
    setMistakeSubmitted(false);
  };

  const unmasteredItems = useMemo(
    () => Object.values(store.items).filter((item) => item.learningStatus !== 'Mastered'),
    [store.items]
  );
  const mistakeAnalysis = useMemo(() => analyzeMistakeObjectives(), [viewTab, mistakes.length]);
  const [notebookEntries, setNotebookEntries] = useState(() => listUnifiedNotebookEntries(userId));
  const [nbLabel, setNbLabel] = useState('');
  const [nbNote, setNbNote] = useState('');
  const [nbType, setNbType] = useState<NotebookItemType>('vocabulary');
  const [nbCollection, setNbCollection] = useState('Umum');

  const updateStore = (updater: (prev: SmartReviewStore) => SmartReviewStore) => {
    setStore((prev) => {
      const next = updater(prev);
      saveSmartReviewStore(userId, next);
      return next;
    });
  };

  const stats = useMemo(() => getSmartReviewStats(store), [store]);

  const startReviewSession = (cat: ReviewCategory | 'all') => {
    sound.playClick();
    const q = buildDailyReviewQueue(store, cat);
    setSessionCategory(cat);
    setQueue(q);
    setCurrentIdx(0);
    setShowHint(false);
    setShowAnswer(false);
    setConfirmExit(false);
    setSessionResults([]);
    setIsSessionDone(false);
    setSessionStartMs(Date.now());
  };

  const startSingleItemReview = (item: SmartReviewItem) => {
    sound.playClick();
    setSessionCategory(item.sourceType);
    setQueue([item]);
    setCurrentIdx(0);
    setShowHint(false);
    setShowAnswer(false);
    setConfirmExit(false);
    setSessionResults([]);
    setIsSessionDone(false);
    setSessionStartMs(Date.now());
  };

  const handleRate = (rating: ReviewRating) => {
    const active = queue[currentIdx];
    if (!active) return;

    if (rating === 'again') sound.playIncorrect();
    else sound.playCorrect();

    const updatedItem = applySmartReviewSchedule(active, rating);
    const todayKey = new Date().toISOString().slice(0, 10);

    const nextResults = [...sessionResults, { item: updatedItem, rating }];
    setSessionResults(nextResults);

    const isLast = currentIdx + 1 >= queue.length;
    const durationSec = Math.max(1, Math.round((Date.now() - sessionStartMs) / 1000));

    updateStore((prev) => {
      const nextSessions = isLast
        ? [
            {
              id: `sr-${Date.now()}`,
              date: new Date().toISOString(),
              category: sessionCategory,
              total: nextResults.length,
              correct: nextResults.filter((r) => r.rating !== 'again').length,
              incorrect: nextResults.filter((r) => r.rating === 'again').length,
              durationSeconds: durationSec,
            },
            ...prev.sessions,
          ].slice(0, 40)
        : prev.sessions;

      return {
        ...prev,
        items: { ...prev.items, [updatedItem.key]: updatedItem },
        dailyActivity: {
          ...prev.dailyActivity,
          [todayKey]: (prev.dailyActivity[todayKey] || 0) + 1,
        },
        sessions: nextSessions,
      };
    });

    if (isLast) {
      setIsSessionDone(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setShowHint(false);
      setShowAnswer(false);
    }
  };

  // Keyboard shortcuts: Space to reveal answer, 1-4 to rate Again/Hard/Good/Easy
  useEffect(() => {
    if (queue.length === 0 || isSessionDone) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (!showAnswer && e.code === 'Space') {
        e.preventDefault();
        sound.playClick();
        setShowAnswer(true);
        return;
      }
      if (showAnswer) {
        if (e.key === '1') handleRate('again');
        else if (e.key === '2') handleRate('hard');
        else if (e.key === '3') handleRate('good');
        else if (e.key === '4') handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Search existing Kanji/Vocab/Grammar to add into personal review queue
  const addableCandidates = useMemo(() => {
    const q = addSourceQuery.trim().toLowerCase();
    if (!q) return [];
    const results: SmartReviewItem[] = [];
    const nowIso = new Date().toISOString();

    for (const k of KANJI_DATA) {
      if (k.kanji.includes(q) || k.meaning.toLowerCase().includes(q)) {
        const key = `kanji:${k.id}`;
        if (!store.items[key]) {
          results.push({
            key,
            sourceType: 'kanji',
            sourceId: String(k.id),
            prompt: k.kanji,
            reading: `${k.onyomi} / ${k.kunyomi}`,
            romaji: kanaToRomaji(k.reading || k.kunyomi || k.onyomi),
            meaningId: k.meaning,
            meaningEn: k.meaningEn,
            hint: `${k.strokeCount} goresan`,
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
          });
        }
      }
      if (results.length >= 6) break;
    }

    for (const w of KOTOBA_DATA) {
      if (w.kanji.includes(q) || w.kana.includes(q) || w.arti.toLowerCase().includes(q)) {
        const key = `vocabulary:${w.id}`;
        if (!store.items[key]) {
          results.push({
            key,
            sourceType: 'vocabulary',
            sourceId: w.id,
            prompt: w.kanji || w.kana,
            reading: w.kana,
            romaji: w.romaji || kanaToRomaji(w.kana),
            meaningId: w.arti,
            meaningEn: w.arti,
            hint: `Minna Bab ${w.bab}`,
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
          });
        }
      }
      if (results.length >= 12) break;
    }

    for (const g of GRAMMAR_DATA) {
      if (g.pattern.toLowerCase().includes(q) || g.meaning.toLowerCase().includes(q)) {
        const key = `grammar:${g.id}`;
        if (!store.items[key]) {
          results.push({
            key,
            sourceType: 'grammar',
            sourceId: g.id,
            prompt: g.pattern,
            reading: g.reading,
            romaji: kanaToRomaji(g.reading),
            meaningId: g.meaning,
            meaningEn: g.meaning,
            hint: g.structure,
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
          });
        }
      }
      if (results.length >= 16) break;
    }

    return results;
  }, [addSourceQuery, store.items]);

  const managedItems = useMemo(() => {
    const q = manageQuery.trim().toLowerCase();
    return Object.values(store.items).filter((item) => {
      if (manageCategory !== 'all' && item.sourceType !== manageCategory) return false;
      if (manageStatus !== 'ALL' && item.learningStatus !== manageStatus) return false;
      if (!q) return true;
      return (
        item.prompt.toLowerCase().includes(q) ||
        item.reading.toLowerCase().includes(q) ||
        item.meaningId.toLowerCase().includes(q)
      );
    });
  }, [store.items, manageQuery, manageCategory, manageStatus]);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // ACTIVE REVIEW SESSION OR RESULT SCREEN
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  if (queue.length > 0 && !isSessionDone) {
    const item = queue[currentIdx];
    const progressPct = Math.round(((currentIdx + 1) / queue.length) * 100);

    return (
      <div className="space-y-6 pb-16 max-w-3xl mx-auto text-left animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setConfirmExit(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer hover:border-[var(--accent)]/50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Akhiri Sesi</span>
          </button>
          <span className="text-xs font-mono font-bold text-[var(--text-secondary)]">
            Soal {currentIdx + 1} dari {queue.length} ({progressPct}%)
          </span>
        </div>

        {confirmExit && (
          <div className="p-4 rounded-2xl bg-[var(--warning-bg)] border border-[var(--warning)]/40 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              Sesi review belum selesai. Yakin ingin keluar?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] font-bold text-[var(--text-primary)] cursor-pointer"
              >
                Lanjutkan Sesi
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmExit(false);
                  setQueue([]);
                }}
                className="px-3 py-1.5 rounded-lg bg-[var(--destructive)] text-white font-bold cursor-pointer"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        )}

        <div className="h-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] overflow-hidden">
          <div className="h-full bg-[var(--accent)] transition-all duration-300" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-6 text-center">
          <div className="flex items-center justify-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-bold uppercase">
              {item.sourceType}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] font-mono">
              {item.level} · Interval {item.intervalDays}h
            </span>
          </div>

          <div className="py-5 space-y-3">
            <div className="text-4xl sm:text-5xl font-black kanji-font text-[var(--text-primary)] leading-relaxed">
              {showAnswer ? <FuriganaText text={item.prompt} reading={item.reading} /> : item.prompt}
            </div>
            <button
              type="button"
              onClick={() => speakJapanese(item.reading || item.prompt)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--accent)] cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Putar Audio</span>
            </button>
          </div>

          {!showAnswer && (
            <div className="space-y-3">
              {showHint && (
                <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-elevated)] p-3 rounded-xl border border-[var(--border)]">
                  Petunjuk: {item.hint}
                </p>
              )}
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>{showHint ? 'Sembunyikan Petunjuk' : 'Tampilkan Petunjuk'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowAnswer(true);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>Tampilkan Jawaban [Space]</span>
                </button>
              </div>
            </div>
          )}

          {showAnswer && (
            <div className="space-y-5 pt-4 border-t border-[var(--border)] text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                  <span className="text-[10px] font-bold uppercase text-[var(--accent)]">Bacaan &amp; Romaji</span>
                  <p className="text-sm font-bold text-[var(--text-primary)] mt-0.5">{item.reading}</p>
                  {item.romaji && <p className="text-xs font-mono text-[var(--text-muted)]">{item.romaji}</p>}
                </div>
                <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                  <span className="text-[10px] font-bold uppercase text-[var(--accent)]">Arti (ID / EN)</span>
                  <p className="text-sm font-bold text-[var(--text-primary)] mt-0.5">{item.meaningId}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{item.meaningEn}</p>
                </div>
              </div>

              {item.exampleJp && (
                <div className="p-3.5 rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border)] text-xs space-y-1">
                  <p className="font-bold text-[var(--text-primary)]">{item.exampleJp}</p>
                  {item.exampleId && <p className="text-[var(--text-secondary)]">{item.exampleId}</p>}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                {(
                  [
                    { id: 'again', label: '1 · Again', sub: 'Belum ingat (1h)', cls: 'border-[var(--destructive)]/50 text-[var(--destructive)] bg-[var(--destructive-bg)]' },
                    { id: 'hard', label: '2 · Hard', sub: 'Masih sulit', cls: 'border-[var(--warning)]/50 text-[var(--warning)] bg-[var(--warning-bg)]' },
                    { id: 'good', label: '3 · Good', sub: 'Berhasil ingat', cls: 'border-[var(--accent)]/50 text-[var(--accent)] bg-[var(--accent-soft)]' },
                    { id: 'easy', label: '4 · Easy', sub: 'Sangat mudah', cls: 'border-[var(--success)]/50 text-[var(--success)] bg-[var(--success-bg)]' },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => handleRate(btn.id)}
                    className={`p-3 rounded-xl border text-center cursor-pointer transition-transform active:scale-95 ${btn.cls}`}
                  >
                    <span className="block text-sm font-bold">{btn.label}</span>
                    <span className="block text-[10px] opacity-85">{btn.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (isSessionDone) {
    const correct = sessionResults.filter((r) => r.rating !== 'again').length;
    const incorrect = sessionResults.filter((r) => r.rating === 'again').length;
    const accuracyPct =
      sessionResults.length > 0 ? Math.round((correct / sessionResults.length) * 100) : 0;
    const repeatItems = sessionResults.filter((r) => r.rating === 'again').map((r) => r.item);
    const lastSession = store.sessions[0];

    return (
      <div className="space-y-6 pb-16 max-w-3xl mx-auto text-left animate-fade-in">
        <div className="p-6 sm:p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-7 h-7 text-[var(--success)] shrink-0" />
            <div>
              <h2 className="text-xl font-black text-[var(--text-primary)]">Sesi Review Selesai!</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Jadwal SM-2 setiap materi telah diperbarui sesuai performa belajarmu.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[var(--text-muted)] block">Total Soal</span>
              <strong className="text-lg text-[var(--text-primary)]">{sessionResults.length}</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[var(--text-muted)] block">Jawaban Benar</span>
              <strong className="text-lg text-[var(--success)]">{correct}</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[var(--text-muted)] block">Jawaban Salah</span>
              <strong className="text-lg text-[var(--destructive)]">{incorrect}</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[var(--text-muted)] block">Akurasi</span>
              <strong className="text-lg text-[var(--accent)]">{accuracyPct}%</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[var(--text-muted)] block">Durasi</span>
              <strong className="text-lg text-[var(--text-primary)]">{lastSession?.durationSeconds || 1}s</strong>
            </div>
          </div>

          {repeatItems.length > 0 && (
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2">
              <strong className="text-xs font-bold text-[var(--warning)] block">
                Materi yang Perlu Diulang Kembali ({repeatItems.length})
              </strong>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {repeatItems.map((ri) => (
                  <div key={ri.key} className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[var(--text-primary)] truncate">{ri.prompt}</span>
                    <span className="text-[var(--text-secondary)] truncate">{ri.meaningId}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => startReviewSession(sessionCategory)}
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Review Lagi</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setQueue([]);
                setIsSessionDone(false);
                if (onBackToPractice) onBackToPractice();
              }}
              className="px-5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              Kembali ke Latihan
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // DASHBOARD / MANAGE / ANALYTICS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  return (
    <div className="space-y-4 pb-8 max-w-6xl mx-auto text-left">
      {/* A. Header Review + Navigasi Sederhana */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] font-['Manrope']">
            Review
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Ulangi materi untuk memperkuat ingatanmu.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)]">
          {(
            [
              { id: 'dashboard', label: 'Review Hari Ini' },
              { id: 'manage', label: 'Materi Terjadwal' },
              { id: 'mistakes', label: `Jawaban Salah (${mistakes.length})` },
              { id: 'unmastered', label: `Belum Dikuasai (${unmasteredItems.length})` },
              { id: 'analytics', label: 'Riwayat Review' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                sound.playClick();
                if (t.id === 'mistakes') refreshMistakes();
                setViewTab(t.id);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                viewTab === t.id
                  ? 'bg-[var(--accent)] text-[#10151C]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {viewTab === 'dashboard' && (
        <div className="space-y-4">
          {/* B. Ringkasan Statistik (4 Kartu Ringkas) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Jatuh Tempo', value: stats.dueTodayTotal, icon: Repeat, cls: 'text-[var(--accent)]' },
              { label: 'Terlambat', value: stats.overdueCount, icon: Clock, cls: 'text-[var(--warning)]' },
              { label: 'Selesai Hari Ini', value: stats.completedToday, icon: CheckCircle2, cls: 'text-[var(--success)]' },
              { label: 'Akurasi', value: `${stats.accuracy}%`, icon: BarChart3, cls: 'text-[var(--accent)]' },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.label}
                  className="px-4 py-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-between gap-3 min-w-0"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] text-[var(--text-muted)] block truncate">{c.label}</span>
                    <strong className={`text-xl font-black block leading-tight mt-0.5 ${c.cls}`}>{c.value}</strong>
                  </div>
                  <span className="w-8 h-8 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center shrink-0">
                    <Icon className={`w-4 h-4 ${c.cls}`} />
                  </span>
                </div>
              );
            })}
          </div>

          {/* C. Review Hari Ini */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Repeat className="w-4 h-4 text-[var(--accent)]" />
                <span>Review Hari Ini</span>
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {stats.dueTodayTotal} materi jatuh tempo ({stats.overdueCount} terlambat) siap diulang.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <select
                aria-label="Batas materi per sesi"
                value={store.dailyLimit}
                onChange={(e) =>
                  updateStore((prev) => ({ ...prev, dailyLimit: Number(e.target.value) }))
                }
                className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] font-bold"
              >
                {[10, 20, 30, 50].map((n) => (
                  <option key={n} value={n}>
                    {n} materi/sesi
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={buildDailyReviewQueue(store, 'all').length === 0}
                onClick={() => startReviewSession('all')}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] font-black inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Mulai Review</span>
              </button>
            </div>
          </div>

          {/* D. Kategori Review (4 Card Seragam) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(
              [
                { id: 'all', title: 'Review Campuran', icon: Sparkles },
                { id: 'kanji', title: 'Kanji Review', icon: Layers },
                { id: 'vocabulary', title: 'Vocabulary Review', icon: Languages },
                { id: 'grammar', title: 'Grammar Review', icon: BookOpen },
              ] as const
            ).map((cat) => {
              const Icon = cat.icon;
              const qLen = buildDailyReviewQueue(store, cat.id).length;
              const allCat = Object.values(store.items).filter(
                (i) => cat.id === 'all' || i.sourceType === cat.id
              );
              const masteredCat = allCat.filter((i) => i.learningStatus === 'Mastered').length;
              const pct = allCat.length > 0 ? Math.round((masteredCat / allCat.length) * 100) : 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  disabled={qLen === 0}
                  onClick={() => startReviewSession(cat.id)}
                  className="p-4 rounded-2xl bg-[var(--bg-surface)] hover:border-[var(--accent)]/60 border border-[var(--border)] text-left flex flex-col justify-between gap-3 disabled:opacity-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-mono font-bold text-[var(--accent)]">
                      {qLen} perlu diulang
                    </span>
                  </div>
                  <span className="text-sm font-bold text-[var(--text-primary)] block">{cat.title}</span>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                      <span>Penguasaan {masteredCat}/{allCat.length}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                      <div className="h-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* E. Riwayat Aktivitas 7 Hari Terakhir */}
          {(() => {
            const totalWeek = stats.weeklyActivity.reduce((s, d) => s + d.count, 0);
            const activeDays = stats.weeklyActivity.filter((d) => d.count > 0).length;
            const maxDay = Math.max(1, ...stats.weeklyActivity.map((x) => x.count));
            return (
              <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center shrink-0">
                      <Flame className="w-4 h-4 text-[var(--warning)]" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[var(--text-primary)] leading-tight">
                        Aktivitas Review 7 Hari Terakhir
                      </h3>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        Konsistensi ulasan harian dalam seminggu terakhir
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] font-semibold text-[var(--text-secondary)]">
                      Total: <strong className="text-[var(--text-primary)]">{totalWeek}</strong> materi
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] font-semibold text-[var(--text-secondary)]">
                      Aktif: <strong className="text-[var(--accent)]">{activeDays}/7</strong> hari
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] font-semibold text-[var(--text-secondary)]">
                      Streak: <strong className="text-[var(--warning)]">{stats.streakDays}</strong> hari
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {stats.weeklyActivity.map((d, idx) => {
                    const isToday = idx === stats.weeklyActivity.length - 1;
                    const h = d.count === 0 ? 6 : Math.max(14, Math.round((d.count / maxDay) * 52));
                    return (
                      <div
                        key={d.date}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 min-w-0 transition-colors ${
                          isToday
                            ? 'bg-[var(--accent-soft)]/40 border-[var(--accent)]/40'
                            : 'bg-[var(--bg-elevated)]/60 border-[var(--border)]'
                        }`}
                      >
                        <span
                          className={`text-[11px] font-mono font-bold leading-none ${
                            d.count > 0 ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {d.count}
                        </span>
                        <div className="h-14 w-full flex items-end justify-center">
                          <div
                            className={`w-full max-w-[24px] rounded-t-md transition-all ${
                              d.count > 0 ? 'bg-[var(--accent)]' : 'bg-[var(--border)]/60'
                            }`}
                            style={{ height: `${h}px` }}
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <span
                            className={`text-[10px] font-bold leading-none ${
                              isToday ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            {d.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {viewTab === 'manage' && (
        <div className="space-y-4">
          {/* Add New Item from Existing Database */}
          <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Tambah Materi ke Antrean Review (Kanji / Kosakata / Grammar)
            </h3>
            <input
              type="text"
              value={addSourceQuery}
              onChange={(e) => setAddSourceQuery(e.target.value)}
              placeholder="Cari Kanji, kata, atau pola tata bahasa untuk ditambahkan..."
              className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-sm text-[var(--text-primary)]"
            />
            {addableCandidates.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {addableCandidates.map((cand) => (
                  <button
                    key={cand.key}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      updateStore((prev) => ({
                        ...prev,
                        items: { ...prev.items, [cand.key]: cand },
                      }));
                    }}
                    className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)]/50 flex items-center justify-between text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--text-primary)] truncate">{cand.prompt}</p>
                      <p className="text-xs text-[var(--text-secondary)] truncate">{cand.meaningId}</p>
                    </div>
                    <Plus className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filter & Manage List */}
          <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={manageQuery}
                  onChange={(e) => setManageQuery(e.target.value)}
                  placeholder="Cari item review..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
                />
              </div>
              <select
                value={manageCategory}
                onChange={(e) => setManageCategory(e.target.value as any)}
                className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
              >
                <option value="all">Semua Kategori</option>
                <option value="kanji">Kanji</option>
                <option value="vocabulary">Vocabulary</option>
                <option value="grammar">Grammar</option>
              </select>
              <select
                value={manageStatus}
                onChange={(e) => setManageStatus(e.target.value as any)}
                className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
              >
                <option value="ALL">Semua Status</option>
                <option value="New">New</option>
                <option value="Learning">Learning</option>
                <option value="Reviewing">Reviewing</option>
                <option value="Mastered">Mastered</option>
              </select>
            </div>

            <div className="space-y-2">
              {managedItems.map((item) => (
                <div
                  key={item.key}
                  className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-[var(--text-primary)]">{item.prompt}</span>
                      <span className="text-xs text-[var(--accent)]">{item.reading}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-surface)] text-[var(--text-secondary)]">
                        {item.sourceType} · {item.learningStatus}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] truncate">{item.meaningId}</p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                      Interval: {item.intervalDays}h · Review berikutnya: {item.nextReviewAt.slice(0, 10)} · Benar/Salah: {item.correctCount}/{item.incorrectCount}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateStore((prev) => ({
                          ...prev,
                          items: {
                            ...prev.items,
                            [item.key]: { ...item, isPriority: !item.isPriority },
                          },
                        }))
                      }
                      className={`p-2 rounded-lg border cursor-pointer ${
                        item.isPriority
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border)]'
                      }`}
                      title="Prioritaskan materi ini"
                    >
                      <Star className={`w-3.5 h-3.5 ${item.isPriority ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateStore((prev) => {
                          const nextItems = { ...prev.items };
                          delete nextItems[item.key];
                          return { ...prev, items: nextItems };
                        })
                      }
                      className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--destructive)] cursor-pointer"
                      title="Hapus dari daftar review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {viewTab === 'mistakes' && (
        <div className="space-y-4">
          {mistakeQuizList.length > 0 ? (
            (() => {
              const currentQ = mistakeQuizList[mistakeQuizIdx];
              if (!currentQ) return null;
              return (
                <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-4 max-w-3xl mx-auto">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--accent)]">
                      Latih Ulang Jawaban Salah · Soal {mistakeQuizIdx + 1} / {mistakeQuizList.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMistakeQuizList([])}
                      className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] font-semibold text-[var(--text-secondary)] cursor-pointer"
                    >
                      Keluar Latihan
                    </button>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{currentQ.instruction}</p>
                  <div className="text-xl sm:text-2xl font-black text-[var(--text-primary)] kanji-font">
                    {currentQ.question}
                  </div>
                  {currentQ.options && currentQ.options.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentQ.options.map((opt, idx) => {
                        let cls = 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--accent)]';
                        if (mistakeSubmitted) {
                          if (opt === currentQ.correctAnswer) cls = 'bg-[var(--success)]/15 border-[var(--success)] text-[var(--success)]';
                          else if (opt === mistakeSelectedOpt) cls = 'bg-[var(--destructive)]/15 border-[var(--destructive)] text-[var(--destructive)]';
                          else cls = 'opacity-40 bg-[var(--bg-elevated)] border-transparent';
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={mistakeSubmitted}
                            onClick={() => {
                              setMistakeSelectedOpt(opt);
                              setMistakeSubmitted(true);
                              if (opt === currentQ.correctAnswer) {
                                sound.playCorrect();
                                resolveMistake(currentQ.id);
                                refreshMistakes();
                              } else {
                                sound.playIncorrect();
                              }
                            }}
                            className={`p-3.5 rounded-xl border text-sm font-bold text-left transition-all cursor-pointer ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2">
                      <span className="text-xs text-[var(--text-secondary)]">Jawaban Benar:</span>
                      <p className="text-base font-black text-[var(--success)]">{currentQ.correctAnswer}</p>
                      {!mistakeSubmitted && (
                        <button
                          type="button"
                          onClick={() => {
                            setMistakeSelectedOpt(currentQ.correctAnswer);
                            setMistakeSubmitted(true);
                            sound.playCorrect();
                            resolveMistake(currentQ.id);
                            refreshMistakes();
                          }}
                          className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
                        >
                          Tandai Sudah Paham
                        </button>
                      )}
                    </div>
                  )}

                  {mistakeSubmitted && (
                    <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs space-y-1">
                        <div className={`font-bold flex items-center gap-1.5 ${mistakeSelectedOpt === currentQ.correctAnswer ? 'text-[var(--success)]' : 'text-[var(--destructive)]'}`}>
                          {mistakeSelectedOpt === currentQ.correctAnswer ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          <span>
                            {mistakeSelectedOpt === currentQ.correctAnswer
                              ? 'Benar! Dihapus dari daftar jawaban salah.'
                              : `Kurang tepat. Jawaban benar: ${currentQ.correctAnswer}`}
                          </span>
                        </div>
                        {currentQ.explanation && <p className="text-[var(--text-secondary)]">{currentQ.explanation}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          if (mistakeQuizIdx + 1 < mistakeQuizList.length) {
                            setMistakeQuizIdx((i) => i + 1);
                            setMistakeSelectedOpt(null);
                            setMistakeSubmitted(false);
                          } else {
                            setMistakeQuizList([]);
                            refreshMistakes();
                            sound.playFanfare();
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer shrink-0"
                      >
                        {mistakeQuizIdx + 1 === mistakeQuizList.length ? 'Selesai' : 'Soal Berikutnya'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <BookX className="w-4 h-4 text-[var(--accent)]" />
                    <span>Jawaban Salah ({mistakes.length})</span>
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Kumpulan soal latihan yang pernah dijawab kurang tepat untuk diulang kembali sampai tuntas.
                  </p>
                </div>
                {mistakes.length > 0 && (
                  <button
                    type="button"
                    onClick={startMistakeQuiz}
                    className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Latih Ulang Semua ({Math.min(15, mistakes.length)})</span>
                  </button>
                )}
              </div>

              {/* Deterministic Error Analysis by Learning Objective */}
              <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2.5">
                <h3 className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">
                  Analisis Kelemahan per Tujuan Belajar
                </h3>
                {mistakeAnalysis.objectives.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Belum cukup data percobaan untuk menganalisis kelemahan per kategori (minimal 3 soal per kategori).
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {mistakeAnalysis.objectives.map((obj) => (
                      <div key={obj.objectiveId} className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-xs space-y-1">
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-[var(--text-primary)]">{obj.label}</span>
                          <span className={
                            obj.status === 'insufficient_data'
                              ? 'text-[var(--text-muted)]'
                              : obj.status === 'weak'
                              ? 'text-[var(--destructive)]'
                              : obj.status === 'developing'
                              ? 'text-[var(--warning)]'
                              : 'text-[var(--success)]'
                          }>
                            {obj.accuracy === null ? 'Belum cukup data' : `${obj.accuracy}%`}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)]">{obj.recommendedAction}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {mistakes.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                  <p className="text-sm font-bold text-[var(--text-primary)]">Belum ada catatan jawaban salah</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Soal yang dijawab salah saat latihan akan otomatis masuk ke sini agar mudah direview ulang.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {mistakes.map((m) => (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-[var(--text-muted)]">{m.instruction}</span>
                        <p className="text-sm font-bold text-[var(--text-primary)] kanji-font">{m.question}</p>
                        <p className="text-xs text-[var(--success)] font-semibold">Jawaban: {m.correctAnswer}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakJapanese(m.question)}
                          className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
                          title="Putar audio"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            resolveMistake(m.id);
                            refreshMistakes();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--success)] cursor-pointer"
                        >
                          Tandai Paham
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {viewTab === 'unmastered' && (
        <div className="space-y-4">
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Materi Belum Dikuasai ({unmasteredItems.length})
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Materi yang masih berstatus New, Learning, atau Relearning (belum mencapai interval panjang Mastered).
              </p>
            </div>
            {unmasteredItems.length > 0 && (
              <button
                type="button"
                onClick={() => startReviewSession('all')}
                className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Mulai Review Campuran</span>
              </button>
            )}
          </div>

          {unmasteredItems.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <p className="text-sm font-bold text-[var(--text-primary)]">Semua materi terjadwal sudah dikuasai!</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Tambahkan materi baru dari tab Materi Terjadwal atau teruskan latihan di Latihan Materi.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {unmasteredItems.slice(0, 45).map((item) => (
                <div
                  key={item.key}
                  className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
                          {item.sourceType}
                        </span>
                        <span className="text-[10px] font-bold text-[var(--warning)]">{item.learningStatus}</span>
                      </div>
                      <p className="text-sm font-black text-[var(--text-primary)] truncate">{item.prompt}</p>
                      <p className="text-xs text-[var(--text-secondary)] truncate">{item.meaningId}</p>
                      <p className="text-[10px] text-[var(--text-muted)]">
                        Salah: {item.incorrectCount}× · Benar: {item.correctCount}×
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakJapanese(item.prompt)}
                      className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer shrink-0"
                      title="Putar audio"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => startSingleItemReview(item)}
                    className="w-full py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold hover:brightness-110 cursor-pointer"
                  >
                    Ulangi Materi
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Unified Personal Learning Notebook */}
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-4">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Learning Notebook Pribadi ({notebookEntries.length})
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Simpan catatan mnemonik, kosakata, tata bahasa, atau kalimat penting per koleksi.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <select
              value={nbType}
              onChange={(e) => setNbType(e.target.value as NotebookItemType)}
              className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
            >
              <option value="vocabulary">Kosakata</option>
              <option value="kanji">Kanji</option>
              <option value="grammar">Tata Bahasa</option>
              <option value="sentence">Kalimat</option>
            </select>
            <input
              type="text"
              value={nbLabel}
              onChange={(e) => setNbLabel(e.target.value)}
              placeholder="Judul / Kata (mis. 確認)"
              className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
            />
            <input
              type="text"
              value={nbCollection}
              onChange={(e) => setNbCollection(e.target.value)}
              placeholder="Koleksi (mis. Kerja / N3)"
              className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={nbNote}
                onChange={(e) => setNbNote(e.target.value)}
                placeholder="Catatan singkat..."
                className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!nbLabel.trim() || !nbNote.trim()) return;
                  saveUnifiedNotebookEntry(
                    {
                      key: `${nbType}:${nbLabel.trim()}`,
                      materialType: nbType,
                      label: nbLabel.trim(),
                      collection: nbCollection.trim() || 'Umum',
                      tags: [nbType],
                      note: nbNote.trim(),
                    },
                    userId
                  );
                  setNbLabel('');
                  setNbNote('');
                  setNotebookEntries(listUnifiedNotebookEntries(userId));
                }}
                className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer shrink-0"
              >
                Simpan
              </button>
            </div>
          </div>
          {notebookEntries.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {notebookEntries.map((entry) => (
                <div key={entry.key} className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-start justify-between gap-2 text-xs">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] font-bold uppercase">
                        {entry.materialType}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">{entry.collection}</span>
                    </div>
                    <p className="font-black text-[var(--text-primary)] truncate">{entry.label}</p>
                    <p className="text-[var(--text-secondary)]">{entry.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      savePersonalNote(entry.key, '', userId);
                      setNotebookEntries(listUnifiedNotebookEntries(userId));
                    }}
                    className="p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--destructive)] cursor-pointer shrink-0"
                    title="Hapus catatan"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        </div>
      )}

      {viewTab === 'analytics' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
              <span className="text-xs text-[var(--text-secondary)]">Total Materi Terdaftar</span>
              <p className="text-2xl font-black text-[var(--text-primary)] mt-1">{stats.totalItems}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
              <span className="text-xs text-[var(--text-secondary)]">Tahap Learning / Baru</span>
              <p className="text-2xl font-black text-[var(--warning)] mt-1">{stats.learningCount}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
              <span className="text-xs text-[var(--text-secondary)]">Interval Panjang (Mastered)</span>
              <p className="text-2xl font-black text-[var(--success)] mt-1">{stats.masteredCount}</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[var(--accent)]" />
              <span>Riwayat Review</span>
            </h3>
            {store.sessions.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Belum ada riwayat sesi review. Mulai sesi pertamamu dari tab Review Hari Ini!
              </p>
            ) : (
              <div className="space-y-2">
                {store.sessions.map((s) => {
                  const acc = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
                  const isExpanded = selectedSessionDetail === s.id;
                  return (
                    <div key={s.id} className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setSelectedSessionDetail(isExpanded ? null : s.id)}
                        className="w-full p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-left cursor-pointer hover:bg-[var(--bg-card)]/40"
                      >
                        <span className="font-mono text-[var(--text-secondary)]">{s.date.slice(0, 10)}</span>
                        <span className="font-bold text-[var(--text-primary)] uppercase">
                          {s.category === 'all' ? 'Review Campuran' : `${s.category} Review`}
                        </span>
                        <span className="text-[var(--text-secondary)]">Soal: {s.total}</span>
                        <span className="text-[var(--success)] font-bold">Benar: {s.correct}</span>
                        <span className="text-[var(--destructive)] font-bold">Salah: {s.incorrect}</span>
                        <span className="font-black text-[var(--accent)]">{acc}%</span>
                        <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                          <Clock className="w-3.5 h-3.5" />
                          {s.durationSeconds}s
                        </span>
                      </button>
                      {isExpanded && (
                        <div className="px-3 pb-3 pt-2 border-t border-[var(--border)] text-[11px] text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2">
                          <span>
                            ID Sesi: {s.id} · Akurasi {acc}% · Durasi {s.durationSeconds} detik
                          </span>
                          <button
                            type="button"
                            onClick={() => startReviewSession(s.category)}
                            className="font-bold text-[var(--accent)] hover:underline cursor-pointer"
                          >
                            Ulangi Kategori Ini →
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
