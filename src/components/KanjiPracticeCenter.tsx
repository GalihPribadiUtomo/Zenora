import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  XCircle,
  Volume2,
  RotateCcw,
  ArrowRight,
  PenTool,
  Eye,
  EyeOff,
  History,
  Sparkles,
  Undo2,
  SlidersHorizontal,
  Clock,
  AlertTriangle,
  Play,
} from 'lucide-react';
import { KANJI_DATA } from '../data/kanjiData';
import { ADVANCED_KANJI_ITEMS } from '../data/jlptN3toN1Data';
import { JUKUGO_DATA, RADICAL_DATA, JukugoItem } from '../data/jukugoAndRadicalsData';
import type { JLPTLevel, KanjiItem } from '../types';
import { speakJapanese, sound } from '../utils/audio';
import { KanjiMasteryDimension, recordKanjiDimensionAttempt } from '../utils/kanjiProgressService';
import { enqueueSmartReviewItem } from '../utils/smartReviewService';
import { showToast } from '../utils/toastService';
import {
  computeRecommendedDifficulty,
  DifficultySetting,
  generateKanjiPracticeQuestions,
  KANJI_PRACTICE_MODE_META,
  KanjiPracticeMode,
  KanjiPracticeQuestion,
  KanjiPracticeSessionRecord,
  loadPracticeAdaptiveState,
  loadPracticeSessionHistory,
  markQuestionsSeen,
  recordPracticePerformance,
  savePracticeSessionHistory,
} from '../utils/kanjiPracticeEngine';
import { FuriganaText } from './FuriganaText';

const KanjiStrokeViewer = lazy(() =>
  import('./KanjiStrokeViewer').then((m) => ({ default: m.KanjiStrokeViewer }))
);

interface KanjiPracticeCenterProps {
  learnedKanjiIds?: number[];
  onRecordResult?: (score: number, total: number) => void;
  defaultLevel?: JLPTLevel | 'ALL';
  defaultQuestionCount?: number;
}

interface QuestionAttempt {
  question: KanjiPracticeQuestion;
  userAnswer: string;
  isCorrect: boolean;
}

function mapModeToDimension(mode: KanjiPracticeMode): KanjiMasteryDimension {
  if (mode === 'meaning') return 'meaning';
  if (mode === 'reading') return 'reading';
  if (mode === 'jukugo') return 'compound';
  if (mode === 'context') return 'context';
  if (mode === 'writing') return 'writing';
  return 'recognition';
}

const PRACTICE_GROUPS: Array<{
  id: 'kenali' | 'baca' | 'pahami' | 'tulis';
  title: string;
  desc: string;
  modes: KanjiPracticeMode[];
}> = [
  {
    id: 'kenali',
    title: 'A. Kenali Kanji',
    desc: 'Pengenalan karakter, arti dasar, dan membedakan Kanji mirip.',
    modes: ['recognition', 'meaning', 'similar'],
  },
  {
    id: 'baca',
    title: 'B. Baca Kanji',
    desc: 'Onyomi, Kunyomi, bacaan Jukugo, dan bacaan dalam konteks.',
    modes: ['reading', 'jukugo'],
  },
  {
    id: 'pahami',
    title: 'C. Pahami Kanji',
    desc: 'Radikal & komponen, arti kontekstual, ingatan, dan campuran.',
    modes: ['radical', 'context', 'memory', 'mixed'],
  },
  {
    id: 'tulis',
    title: 'D. Tulis Kanji',
    desc: 'Urutan goresan dan latihan menulis terpandu pada kanvas.',
    modes: ['writing'],
  },
];

export const KanjiPracticeCenter: React.FC<KanjiPracticeCenterProps> = ({
  learnedKanjiIds = [],
  onRecordResult,
  defaultLevel,
  defaultQuestionCount,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<'kenali' | 'baca' | 'pahami' | 'tulis'>('kenali');
  const [selectedMode, setSelectedMode] = useState<KanjiPracticeMode>('recognition');
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel | 'ALL'>(defaultLevel || 'N5');
  const [difficultySetting, setDifficultySetting] = useState<DifficultySetting>('auto');
  const [questionCount, setQuestionCount] = useState<number>(defaultQuestionCount || 10);

  useEffect(() => {
    if (defaultLevel) setSelectedLevel(defaultLevel);
  }, [defaultLevel]);

  useEffect(() => {
    if (defaultQuestionCount) setQuestionCount(defaultQuestionCount);
  }, [defaultQuestionCount]);
  const [onlyLearned, setOnlyLearned] = useState<boolean>(false);
  const [autoEnqueueWrong, setAutoEnqueueWrong] = useState<boolean>(true);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  // Lazy-loaded expanded datasets
  const [expandedKanji, setExpandedKanji] = useState<KanjiItem[]>([]);
  const [expandedJukugo, setExpandedJukugo] = useState<JukugoItem[]>([]);

  useEffect(() => {
    let active = true;
    import('../data/kanjiExpandedN3toN1').then((m) => {
      if (active) setExpandedKanji(m.EXPANDED_KANJI_N3_N1);
    });
    import('../data/jukugoExpandedData').then((m) => {
      if (active) setExpandedJukugo(m.EXPANDED_JUKUGO_DATA);
    });
    return () => {
      active = false;
    };
  }, []);

  const allKanji = useMemo(() => {
    const merged = [...KANJI_DATA, ...ADVANCED_KANJI_ITEMS, ...expandedKanji];
    const seen = new Set<string>();
    return merged.filter((k) => {
      if (seen.has(k.kanji)) return false;
      seen.add(k.kanji);
      return true;
    });
  }, [expandedKanji]);

  const allJukugo = useMemo(() => [...JUKUGO_DATA, ...expandedJukugo], [expandedJukugo]);

  const [history, setHistory] = useState<KanjiPracticeSessionRecord[]>(() =>
    loadPracticeSessionHistory()
  );
  const adaptiveState = useMemo(() => loadPracticeAdaptiveState(), [history]);

  // Active Session State
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [questions, setQuestions] = useState<KanjiPracticeQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [attempts, setAttempts] = useState<QuestionAttempt[]>([]);
  const [sessionStartMs, setSessionStartMs] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [autoEnqueuedCount, setAutoEnqueuedCount] = useState<number>(0);

  // Writing Canvas State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [writingGuideMode, setWritingGuideMode] = useState<'guided' | 'free'>('guided');
  const [showRefChar, setShowRefChar] = useState<boolean>(true);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokesHistory, setStrokesHistory] = useState<Array<Array<{ x: number; y: number }>>>([]);
  const [currentStroke, setCurrentStroke] = useState<Array<{ x: number; y: number }>>([]);

  useEffect(() => {
    if (!isActive || isFinished) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.max(1, Math.round((Date.now() - sessionStartMs) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isActive, isFinished, sessionStartMs]);

  const redrawCanvas = (strokes: Array<Array<{ x: number; y: number }>>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle crosshair guide
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 166, 200, 0.22)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#38A6C8';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of strokes) {
      if (stroke.length === 0) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].x, stroke[i].y);
      }
      ctx.stroke();
    }
  };

  useEffect(() => {
    if (isActive && questions[currentIdx]?.questionType === 'writing') {
      redrawCanvas(strokesHistory);
    }
  }, [isActive, currentIdx, strokesHistory, questions]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    setCurrentStroke([getPointerPos(e)]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const next = [...currentStroke, getPointerPos(e)];
    setCurrentStroke(next);
    redrawCanvas([...strokesHistory, next]);
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (currentStroke.length > 0) {
      setStrokesHistory((prev) => [...prev, currentStroke]);
    }
    setCurrentStroke([]);
  };

  const resetCanvas = () => {
    setStrokesHistory([]);
    setCurrentStroke([]);
  };

  const undoStroke = () => {
    setStrokesHistory((prev) => prev.slice(0, -1));
  };

  const startSession = (customQuestions?: KanjiPracticeQuestion[]) => {
    sound.playClick();
    const qs =
      customQuestions ||
      generateKanjiPracticeQuestions({
        mode: selectedMode,
        level: selectedLevel,
        difficultySetting,
        count: questionCount,
        allKanji,
        allJukugo,
        radicals: RADICAL_DATA,
        learnedKanjiIds,
        onlyLearned,
      });

    if (qs.length === 0) {
      showToast('Materi Kanji untuk filter ini belum mencukupi.', 'warning');
      return;
    }

    markQuestionsSeen(qs.map((q) => q.id));
    setQuestions(qs);
    setCurrentIdx(0);
    setSelectedOpt(null);
    setTypedAnswer('');
    setIsSubmitted(false);
    setAttempts([]);
    setAutoEnqueuedCount(0);
    setElapsedSeconds(0);
    setSessionStartMs(Date.now());
    setIsFinished(false);
    setIsActive(true);
    resetCanvas();
  };

  const activeQ = questions[currentIdx];

  const submitAnswer = (userAns: string, isCorrect: boolean) => {
    if (!activeQ || isSubmitted) return;
    setIsSubmitted(true);
    if (isCorrect) sound.playCorrect();
    else sound.playIncorrect();

    recordKanjiDimensionAttempt(
      activeQ.relatedMaterialId,
      activeQ.kanjiItem.kanji,
      mapModeToDimension(activeQ.category),
      isCorrect
    );
    recordPracticePerformance(activeQ.category, isCorrect);

    if (!isCorrect && autoEnqueueWrong) {
      const k = activeQ.kanjiItem;
      enqueueSmartReviewItem({
        sourceType: 'kanji',
        sourceId: String(k.id),
        prompt: k.kanji,
        reading: k.reading,
        meaningId: k.meaning,
        meaningEn: k.meaningEn,
        hint: `ON: ${k.onyomi || '—'} · KUN: ${k.kunyomi || '—'}`,
        level: k.jlpt,
      });
      setAutoEnqueuedCount((c) => c + 1);
    }

    setAttempts((prev) => [...prev, { question: activeQ, userAnswer: userAns, isCorrect }]);
  };

  const handleMcqSelect = (opt: string) => {
    if (isSubmitted || !activeQ) return;
    setSelectedOpt(opt);
    submitAnswer(opt, opt === activeQ.correctAnswer);
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitted || !activeQ || !typedAnswer.trim()) return;
    const norm = typedAnswer.trim().toLowerCase();
    const acceptable = activeQ.acceptableAnswers || [activeQ.correctAnswer.toLowerCase()];
    const isCorrect = acceptable.some((a) => a === norm);
    submitAnswer(typedAnswer.trim(), isCorrect);
  };

  const handleWritingComplete = (selfEvaluatedCorrect: boolean) => {
    if (!activeQ || isSubmitted) return;
    const summary = `${strokesHistory.length} goresan digambar (target ${activeQ.kanjiItem.strokeCount})`;
    submitAnswer(summary, selfEvaluatedCorrect);
  };

  const handleNext = () => {
    sound.playClick();
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOpt(null);
      setTypedAnswer('');
      setIsSubmitted(false);
      resetCanvas();
    } else {
      const total = attempts.length;
      const correct = attempts.filter((a) => a.isCorrect).length;
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
      const duration = Math.max(1, Math.round((Date.now() - sessionStartMs) / 1000));

      const subErrors: Record<string, number> = {};
      attempts.filter((a) => !a.isCorrect).forEach((a) => {
        subErrors[a.question.subcategory] = (subErrors[a.question.subcategory] || 0) + 1;
      });
      const weakestSubcategory = Object.entries(subErrors).sort((a, b) => b[1] - a[1])[0]?.[0];

      const rec: KanjiPracticeSessionRecord = {
        id: `kp-${Date.now()}`,
        date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
        mode: selectedMode,
        level: selectedLevel,
        difficulty: difficultySetting,
        score: correct,
        total,
        accuracy,
        durationSeconds: duration,
        weakestSubcategory,
      };
      savePracticeSessionHistory(rec);
      setHistory(loadPracticeSessionHistory());
      if (onRecordResult) onRecordResult(correct, total);
      setIsFinished(true);
    }
  };

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const recommendedDiff = computeRecommendedDifficulty(selectedMode);

  // ── RESULT & LEARNING ASSESSMENT VIEW ──
  if (isActive && isFinished) {
    const total = attempts.length;
    const correct = attempts.filter((a) => a.isCorrect).length;
    const wrongAttempts = attempts.filter((a) => !a.isCorrect);
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    return (
      <div className="space-y-5 animate-fade-in">
        <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                Evaluasi Hasil Latihan Kanji
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-['Manrope'] mt-0.5">
                {accuracy >= 80 ? 'Penguasaan Sangat Baik!' : accuracy >= 60 ? 'Progres Solid, Terus Latih!' : 'Perlu Penguatan Materi'}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {wrongAttempts.length > 0 && (
                <button
                  type="button"
                  onClick={() => startSession(wrongAttempts.map((w) => w.question))}
                  className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold hover:brightness-110 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Ulangi {wrongAttempts.length} Soal Salah</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => startSession()}
                className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
              >
                Latihan Baru
              </button>
              <button
                type="button"
                onClick={() => setIsActive(false)}
                className="px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Kembali
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[11px] text-[var(--text-secondary)]">Akurasi</span>
              <p className="text-xl font-black text-[var(--accent)]">{accuracy}%</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[11px] text-[var(--text-secondary)]">Benar / Total</span>
              <p className="text-xl font-black text-[var(--text-primary)]">{correct} / {total}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[11px] text-[var(--text-secondary)]">Durasi</span>
              <p className="text-xl font-black text-[var(--text-primary)]">{formatDuration(elapsedSeconds)}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[11px] text-[var(--text-secondary)]">Masuk Smart Review</span>
              <p className="text-xl font-black text-[var(--text-primary)]">{autoEnqueuedCount} Kanji</p>
            </div>
          </div>
        </div>

        {/* 1-by-1 Question Review */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
          <h3 className="text-sm font-black text-[var(--text-primary)]">Pembahasan Soal ({attempts.length})</h3>
          <div className="space-y-2.5">
            {attempts.map((a, idx) => (
              <div
                key={`${a.question.id}-${idx}`}
                className={`p-4 rounded-xl border space-y-1.5 ${
                  a.isCorrect
                    ? 'bg-[var(--success-bg)] border-[var(--success-border)]'
                    : 'bg-[var(--destructive-bg)] border-[var(--destructive-border)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {a.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />
                    )}
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      #{idx + 1} · {a.question.subcategory} ({a.question.kanjiItem.kanji})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const k = a.question.kanjiItem;
                      enqueueSmartReviewItem({
                        sourceType: 'kanji',
                        sourceId: String(k.id),
                        prompt: k.kanji,
                        reading: k.reading,
                        meaningId: k.meaning,
                        meaningEn: k.meaningEn,
                        hint: `ON: ${k.onyomi || '—'} · KUN: ${k.kunyomi || '—'}`,
                        level: k.jlpt,
                      });
                      showToast(`Kanji "${k.kanji}" masuk antrean Smart Review`, 'success');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[10px] font-bold text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer shrink-0"
                  >
                    + Smart Review
                  </button>
                </div>
                <p className="text-xs text-[var(--text-primary)] font-medium">{a.question.prompt}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Jawabanmu: <strong className="text-[var(--text-primary)]">{a.userAnswer}</strong> · Kunci:{' '}
                  <strong className="text-[var(--accent)]">{a.question.correctAnswer}</strong>
                </p>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{a.question.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── ACTIVE QUESTION SESSION VIEW ──
  if (isActive && activeQ) {
    const progressPct = Math.round(((currentIdx + (isSubmitted ? 1 : 0)) / Math.max(1, questions.length)) * 100);
    const lastAttempt = isSubmitted ? attempts[attempts.length - 1] : null;

    return (
      <div className="space-y-4 animate-fade-in">
        {/* Session Header */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold">
              {activeQ.subcategory}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-secondary)]">
              {activeQ.jlptLevel} · {activeQ.difficulty}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-bold text-[var(--text-secondary)]">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
              {formatDuration(elapsedSeconds)}
            </span>
            <span className="text-[var(--text-primary)]">
              Soal {currentIdx + 1} / {questions.length}
            </span>
            <button
              type="button"
              onClick={() => setIsActive(false)}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--danger)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Keluar
            </button>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="p-6 sm:p-7 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                {activeQ.prompt}
              </h3>
              {activeQ.subPrompt && (
                <p className="text-xs text-[var(--text-secondary)]">{activeQ.subPrompt}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => speakJapanese(activeQ.contextSentence || activeQ.kanjiItem.reading)}
              className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer shrink-0"
              title="Putar audio pelafalan"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {activeQ.contextSentence && (
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
              <p className="text-lg sm:text-xl font-bold text-[var(--text-primary)] japanese-text">
                {isSubmitted && activeQ.furigana ? (
                  <FuriganaText text={activeQ.contextSentence} />
                ) : (
                  activeQ.contextSentence
                )}
              </p>
              {isSubmitted && activeQ.translationId && (
                <div className="text-xs text-[var(--text-secondary)] pt-1 space-y-0.5">
                  <p>ID: {activeQ.translationId}</p>
                  {activeQ.translationEn && <p>EN: {activeQ.translationEn}</p>}
                </div>
              )}
            </div>
          )}

          {activeQ.displayChar && activeQ.questionType !== 'writing' && (
            <div className="flex justify-center py-2">
              <div className="px-7 py-5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] text-center">
                <span className="kanji-font text-4xl sm:text-5xl font-black text-[var(--text-primary)] tracking-wider">
                  {activeQ.displayChar}
                </span>
              </div>
            </div>
          )}

          {/* MCQ Options */}
          {activeQ.questionType === 'mcq' && activeQ.options && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeQ.options.map((opt) => {
                const isSelected = selectedOpt === opt;
                const isRight = opt === activeQ.correctAnswer;
                let cls =
                  'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--accent)]';
                if (isSubmitted) {
                  if (isRight) cls = 'bg-[var(--success-bg)] border-[var(--success)] text-[var(--success)]';
                  else if (isSelected) cls = 'bg-[var(--destructive-bg)] border-[var(--danger)] text-[var(--danger)]';
                  else cls = 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] opacity-60';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => handleMcqSelect(opt)}
                    className={`p-4 rounded-xl border text-sm font-bold text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {/* Input Recall Mode */}
          {activeQ.questionType === 'input' && (
            <form onSubmit={handleInputSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                disabled={isSubmitted}
                value={typedAnswer}
                onChange={(e) => setTypedAnswer(e.target.value)}
                placeholder="Ketik jawaban di sini..."
                className="flex-1 px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-sm text-[var(--text-primary)] focus:outline-hidden focus:border-[var(--accent)]"
              />
              {!isSubmitted && (
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold hover:brightness-110 cursor-pointer"
                >
                  Periksa Jawaban
                </button>
              )}
            </form>
          )}

          {/* Writing Practice Mode */}
          {activeQ.questionType === 'writing' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setWritingGuideMode('guided')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      writingGuideMode === 'guided'
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Guided Mode (Urutan Goresan)
                  </button>
                  <button
                    type="button"
                    onClick={() => setWritingGuideMode('free')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      writingGuideMode === 'free'
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Free Practice Mode
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRefChar((s) => !s)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] flex items-center gap-1.5 cursor-pointer"
                >
                  {showRefChar ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showRefChar ? 'Sembunyikan Contoh' : 'Tampilkan Contoh'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div className="space-y-2">
                  <div className="relative w-full max-w-[300px] mx-auto aspect-square rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] overflow-hidden">
                    {showRefChar && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-15">
                        <span className="kanji-font text-[180px] font-black text-[var(--text-primary)]">
                          {activeQ.kanjiItem.kanji}
                        </span>
                      </div>
                    )}
                    <canvas
                      ref={canvasRef}
                      width={300}
                      height={300}
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerUp}
                      className="relative z-10 w-full h-full touch-none cursor-crosshair"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={undoStroke}
                      disabled={strokesHistory.length === 0}
                      className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5" /> Undo
                    </button>
                    <button
                      type="button"
                      onClick={resetCanvas}
                      className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Clear
                    </button>
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      Goresan: {strokesHistory.length} / {activeQ.kanjiItem.strokeCount}
                    </span>
                  </div>
                </div>

                {writingGuideMode === 'guided' ? (
                  <Suspense fallback={<div className="h-48 rounded-2xl skeleton-shimmer" />}>
                    <KanjiStrokeViewer
                      kanji={activeQ.kanjiItem.kanji}
                      strokeCount={activeQ.kanjiItem.strokeCount}
                    />
                  </Suspense>
                ) : (
                  <div className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2 text-xs text-[var(--text-secondary)]">
                    <p className="font-bold text-[var(--text-primary)]">Free Practice Mode</p>
                    <p>
                      Tuliskan Kanji <strong>{activeQ.kanjiItem.meaning}</strong> ({activeQ.kanjiItem.reading}) tanpa panduan animasi langkah demi langkah.
                    </p>
                    <p className="text-[11px]">
                      Catatan: sistem menghitung jumlah tarikan goresan ({strokesHistory.length} dari {activeQ.kanjiItem.strokeCount}) dan tidak menilai akurasi kaligrafi secara otomatis.
                    </p>
                  </div>
                )}
              </div>

              {!isSubmitted && (
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleWritingComplete(false)}
                    className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] cursor-pointer"
                  >
                    Perlu Ulangi
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWritingComplete(true)}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold hover:brightness-110 cursor-pointer"
                  >
                    Selesai & Sesuai Contoh
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Post-Answer Explanation */}
          {isSubmitted && lastAttempt && (
            <div
              className={`p-4 rounded-xl border space-y-2 animate-fade-in ${
                lastAttempt.isCorrect
                  ? 'bg-[var(--success-bg)] border-[var(--success-border)]'
                  : 'bg-[var(--destructive-bg)] border-[var(--destructive-border)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black flex items-center gap-1.5 text-[var(--text-primary)]">
                  {lastAttempt.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[var(--success)]" /> Jawaban Tepat!
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-[var(--danger)]" /> Kunci: {activeQ.correctAnswer}
                    </>
                  )}
                </span>
                <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                  Sumber: {activeQ.source}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{activeQ.explanation}</p>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold hover:brightness-110 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{currentIdx + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Evaluasi Hasil'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── SETUP & MODE SELECTION VIEW ──
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Adaptive Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
              Priority 1 · 10 Mode Kanji
            </span>
            <span className="text-xs text-[var(--text-secondary)]">
              {allKanji.length.toLocaleString('id-ID')} Kanji · {allJukugo.length.toLocaleString('id-ID')} Jukugo
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)] font-['Manrope']">
            Kanji Practice Center
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Latih pengenalan, bacaan, arti, penulisan goresan, radikal, jukugo, konteks kalimat, hingga diferensiasi Kanji mirip.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHistory((h) => !h)}
          className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] flex items-center gap-1.5 self-start md:self-center cursor-pointer"
        >
          <History className="w-4 h-4 text-[var(--accent)]" />
          <span>{showHistory ? 'Tutup Riwayat' : `Riwayat (${history.length})`}</span>
        </button>
      </div>

      {showHistory && (
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-secondary)]">
            Riwayat Sesi Latihan Kanji
          </h3>
          {history.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Belum ada riwayat latihan Kanji tersimpan.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {history.slice(0, 9).map((h) => (
                <div key={h.id} className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                    <span className="capitalize">{h.mode} · {h.level}</span>
                    <span className="text-[var(--accent)]">{h.accuracy}%</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Skor {h.score}/{h.total} · {formatDuration(h.durationSeconds)} · {h.date}
                  </p>
                  {h.weakestSubcategory && (
                    <p className="text-[10px] text-[var(--warning)] flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Fokus ulang: {h.weakestSubcategory}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4 Main Practice Groups */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PRACTICE_GROUPS.map((grp) => {
          const active = selectedGroup === grp.id;
          return (
            <button
              key={grp.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setSelectedGroup(grp.id);
                if (!grp.modes.includes(selectedMode)) {
                  setSelectedMode(grp.modes[0]);
                }
              }}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-1 ${
                active
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] shadow-xs'
                  : 'bg-[var(--bg-card)] border-[var(--border)] hover:border-[var(--accent)]/50'
              }`}
            >
              <p className="text-xs font-black text-[var(--text-primary)]">{grp.title}</p>
              <p className="text-[11px] text-[var(--text-secondary)] leading-snug">{grp.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Modes inside selected group */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {KANJI_PRACTICE_MODE_META.filter((m) =>
          PRACTICE_GROUPS.find((g) => g.id === selectedGroup)?.modes.includes(m.id)
        ).map((m) => {
          const active = selectedMode === m.id;
          const perf = adaptiveState[m.id];
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setSelectedMode(m.id);
              }}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                active
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] shadow-xs'
                  : 'bg-[var(--bg-card)] border-[var(--border)] hover:border-[var(--accent)]/50'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold text-[var(--accent)]">{m.jpLabel}</span>
                  {perf && perf.attempts > 0 && (
                    <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                      {Math.round((perf.correct / perf.attempts) * 100)}%
                    </span>
                  )}
                </div>
                <p className="text-xs font-black text-[var(--text-primary)]">{m.title}</p>
                <p className="text-[11px] text-[var(--text-secondary)] leading-snug">{m.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-[var(--text-secondary)] mr-1">Preset Cepat:</span>
        {[
          { label: 'Latihan Singkat (5 Soal)', count: 5 },
          { label: 'Latihan Normal (10 Soal)', count: 10 },
          { label: 'Latihan Mendalam (15 Soal)', count: 15 },
        ].map((p) => (
          <button
            key={p.count}
            type="button"
            onClick={() => {
              setQuestionCount(p.count);
              startSession();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Session Settings Bar */}
      <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
        <div className="flex items-center gap-2 text-xs font-black text-[var(--text-primary)]">
          <SlidersHorizontal className="w-4 h-4 text-[var(--accent)]" />
          <span>Pengaturan Sesi</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">Level JLPT</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as JLPTLevel | 'ALL')}
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
            >
              <option value="ALL">Semua Level (N5–N1)</option>
              <option value="N5">JLPT N5 (Pemula)</option>
              <option value="N4">JLPT N4 (Dasar)</option>
              <option value="N3">JLPT N3 (Menengah)</option>
              <option value="N2">JLPT N2 (Lanjut)</option>
              <option value="N1">JLPT N1 (Mahir)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">
              Kesulitan (Rekomendasi: {recommendedDiff})
            </label>
            <select
              value={difficultySetting}
              onChange={(e) => setDifficultySetting(e.target.value as DifficultySetting)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
            >
              <option value="auto">Auto (Adaptif Performa)</option>
              <option value="easy">Mudah (≤ 8 goresan)</option>
              <option value="medium">Menengah</option>
              <option value="hard">Sulit (≥ 9 goresan)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">Jumlah Soal</label>
            <select
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
            >
              <option value={5}>5 Soal (Cepat)</option>
              <option value={10}>10 Soal (Standar)</option>
              <option value={15}>15 Soal (Intensif)</option>
              <option value={20}>20 Soal (Lengkap)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => startSession()}
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Mulai Latihan Kanji</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--text-secondary)]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoEnqueueWrong}
              onChange={(e) => setAutoEnqueueWrong(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            <span className="flex items-center gap-1">
              <Brain className="w-3.5 h-3.5 text-[var(--accent)]" />
              Otomatis masukkan jawaban salah ke Smart Review (SRS)
            </span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyLearned}
              onChange={(e) => setOnlyLearned(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
              Prioritaskan Kanji yang sudah dipelajari ({learnedKanjiIds.length})
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};
