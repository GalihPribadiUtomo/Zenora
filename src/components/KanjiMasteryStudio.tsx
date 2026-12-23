import React, { useMemo, useRef, useState } from 'react';
import {
  Brain,
  Trophy,
  GitBranch,
  BookMarked,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Volume2,
  PenTool,
  Eye,
  AlertTriangle,
  FolderPlus,
  Star,
} from 'lucide-react';
import type { KanjiItem, JLPTLevel } from '../types';
import { speakJapanese, sound } from '../utils/audio';
import {
  DailyChallengeRecord,
  KanjiNotebookState,
  loadDailyChallengeHistory,
  loadKanjiNotebook,
  loadKanjiProgressMap,
  recordKanjiAttempt,
  saveDailyChallengeResult,
  saveKanjiNotebook,
} from '../utils/kanjiProgressService';
import { JUKUGO_DATA } from '../data/jukugoAndRadicalsData';
import { EXPANDED_JUKUGO_DATA } from '../data/jukugoExpandedData';

interface KanjiMasteryStudioProps {
  allKanji: KanjiItem[];
  learnedKanjiIds: number[];
  onSelectKanji: (kanji: KanjiItem, list?: KanjiItem[]) => void;
}

type StudioTab = 'training' | 'challenge' | 'explorer' | 'notebook';
type TrainingMode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

interface QuizQuestion {
  kanji: KanjiItem;
  prompt: string;
  subPrompt?: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

const MODE_META: Array<{ id: TrainingMode; title: string; desc: string }> = [
  { id: 'A', title: 'Mode A · Kanji → Arti', desc: 'Lihat karakter Kanji dan pilih arti yang tepat.' },
  { id: 'B', title: 'Mode B · Arti → Kanji', desc: 'Lihat arti Indonesia dan pilih karakter Kanji.' },
  { id: 'C', title: 'Mode C · Onyomi / Kunyomi', desc: 'Kenali bacaan Onyomi atau Kunyomi yang benar.' },
  { id: 'D', title: 'Mode D · Jukugo Recognition', desc: 'Identifikasi kata gabungan Jukugo dan artinya.' },
  { id: 'E', title: 'Mode E · Fill in the Blank', desc: 'Lengkapi Kanji yang hilang pada kata gabungan.' },
  { id: 'F', title: 'Mode F · Writing Recall', desc: 'Tulis Kanji dari ingatan berdasarkan arti/bacaan.' },
];

export const KanjiMasteryStudio: React.FC<KanjiMasteryStudioProps> = ({
  allKanji,
  learnedKanjiIds: _learnedKanjiIds,
  onSelectKanji,
}) => {
  const [studioTab, setStudioTab] = useState<StudioTab>('training');
  const [trainingLevel, setTrainingLevel] = useState<JLPTLevel | 'ALL'>('N5');
  const [trainingMode, setTrainingMode] = useState<TrainingMode>('A');
  const [questionCount, setQuestionCount] = useState<number>(8);

  // Active Quiz State
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // Mode F Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokeCountDrawn, setStrokeCountDrawn] = useState(0);
  const [showAnswerChar, setShowAnswerChar] = useState(false);

  // Daily Challenge
  const [challengeCount, setChallengeCount] = useState(5);
  const [challengeHistory, setChallengeHistory] = useState<DailyChallengeRecord[]>(() =>
    loadDailyChallengeHistory()
  );
  const [isChallengeSession, setIsChallengeSession] = useState(false);

  // Relationship Explorer
  const [explorerQuery, setExplorerQuery] = useState('日');

  // Personal Notebook
  const [notebook, setNotebook] = useState<KanjiNotebookState>(() => loadKanjiNotebook());
  const [newCollection, setNewCollection] = useState('');
  const [activeCollection, setActiveCollection] = useState<string>('Kanji Sulit');
  const [favoriteIds] = useState<number[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem('zenora_favorite_kanji_v1');
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  const progressMap = useMemo(() => loadKanjiProgressMap(), [isFinished, isSubmitted]);

  const allJukugo = useMemo(() => [...JUKUGO_DATA, ...EXPANDED_JUKUGO_DATA], []);

  const updateNotebook = (updater: (prev: KanjiNotebookState) => KanjiNotebookState) => {
    setNotebook((prev) => {
      const next = updater(prev);
      saveKanjiNotebook(next);
      return next;
    });
  };

  const buildQuestions = (mode: TrainingMode, lvl: JLPTLevel | 'ALL', count: number): QuizQuestion[] => {
    const pool = lvl === 'ALL' ? allKanji : allKanji.filter((k) => k.jlpt === lvl);
    const source = pool.length >= 4 ? pool : allKanji;
    const picked = [...source].sort(() => 0.5 - Math.random()).slice(0, count);

    return picked.map((k) => {
      const distractors = source.filter((o) => o.id !== k.id).sort(() => 0.5 - Math.random()).slice(0, 3);

      if (mode === 'A') {
        return {
          kanji: k,
          prompt: k.kanji,
          subPrompt: `Level ${k.jlpt} · ${k.strokeCount} goresan`,
          options: [k.meaning, ...distractors.map((d) => d.meaning)].sort(() => 0.5 - Math.random()),
          correctAnswer: k.meaning,
          explanation: `${k.kanji} berarti "${k.meaning}" (${k.meaningEn}). ON: ${k.onyomi}, KUN: ${k.kunyomi}.`,
        };
      }
      if (mode === 'B') {
        return {
          kanji: k,
          prompt: k.meaning,
          subPrompt: `English: ${k.meaningEn}`,
          options: [k.kanji, ...distractors.map((d) => d.kanji)].sort(() => 0.5 - Math.random()),
          correctAnswer: k.kanji,
          explanation: `"${k.meaning}" ditulis dengan Kanji ${k.kanji} (${k.reading || k.onyomi}).`,
        };
      }
      if (mode === 'C') {
        const correctReading = k.onyomi !== '-' ? k.onyomi : k.kunyomi;
        const otherReadings = distractors.map((d) => (d.onyomi !== '-' ? d.onyomi : d.kunyomi));
        return {
          kanji: k,
          prompt: k.kanji,
          subPrompt: `Pilih bacaan Onyomi/Kunyomi untuk "${k.meaning}"`,
          options: [correctReading, ...otherReadings].sort(() => 0.5 - Math.random()),
          correctAnswer: correctReading,
          explanation: `${k.kanji} (${k.meaning}) · ON: ${k.onyomi} · KUN: ${k.kunyomi}.`,
        };
      }
      if (mode === 'D') {
        const jk = allJukugo.find((j) => j.word.includes(k.kanji)) || {
          word: k.examples?.[0]?.word || k.kanji,
          furigana: k.examples?.[0]?.reading || k.reading,
          meaningId: k.examples?.[0]?.meaning || k.meaning,
        };
        return {
          kanji: k,
          prompt: jk.word,
          subPrompt: `Bacaan: ${jk.furigana}`,
          options: [jk.meaningId, ...distractors.map((d) => d.meaning)].sort(() => 0.5 - Math.random()),
          correctAnswer: jk.meaningId,
          explanation: `${jk.word} (${jk.furigana}) berarti "${jk.meaningId}".`,
        };
      }
      if (mode === 'E') {
        const exWord = k.examples?.[0]?.word || k.kanji;
        const masked = exWord.includes(k.kanji) ? exWord.replace(k.kanji, '＿') : `＿ (${k.meaning})`;
        return {
          kanji: k,
          prompt: masked,
          subPrompt: `Arti: ${k.examples?.[0]?.meaning || k.meaning}`,
          options: [k.kanji, ...distractors.map((d) => d.kanji)].sort(() => 0.5 - Math.random()),
          correctAnswer: k.kanji,
          explanation: `Kata lengkapnya adalah ${exWord} (${k.examples?.[0]?.reading || k.reading}).`,
        };
      }
      return {
        kanji: k,
        prompt: k.meaning,
        subPrompt: `Bacaan: ${k.reading || k.kunyomi || k.onyomi} · Target: ${k.strokeCount} goresan`,
        correctAnswer: k.kanji,
        explanation: `Kanji ${k.kanji} memiliki ${k.strokeCount} goresan (ON: ${k.onyomi}, KUN: ${k.kunyomi}).`,
      };
    });
  };

  const startSession = (mode: TrainingMode, lvl: JLPTLevel | 'ALL', count: number, isDaily = false) => {
    sound.playClick();
    setQuestions(buildQuestions(mode, lvl, count));
    setCurrentIdx(0);
    setSelectedOpt(null);
    setIsSubmitted(false);
    setScore(0);
    setIsFinished(false);
    setStrokeCountDrawn(0);
    setShowAnswerChar(false);
    setIsChallengeSession(isDaily);
    clearCanvas();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokeCountDrawn(0);
  };

  const handleCanvasStart = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || isSubmitted) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    ctx.strokeStyle = '#38A6C8';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setStrokeCountDrawn((c) => c + 1);
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleCanvasEnd = () => setIsDrawing(false);

  const submitAnswer = (ans: string) => {
    const q = questions[currentIdx];
    if (!q || isSubmitted) return;
    setSelectedOpt(ans);
    setIsSubmitted(true);
    const isRight = ans === q.correctAnswer;
    if (isRight) {
      sound.playCorrect();
      setScore((s) => s + 1);
    } else {
      sound.playIncorrect();
    }
    recordKanjiAttempt(q.kanji.id, q.kanji.kanji, trainingMode === 'F' ? 'writing' : 'reading', isRight);
  };

  const submitWritingRecall = () => {
    const q = questions[currentIdx];
    if (!q || isSubmitted) return;
    const expected = q.kanji.strokeCount;
    const isCountRight = strokeCountDrawn === expected;
    setIsSubmitted(true);
    if (isCountRight) {
      sound.playCorrect();
      setScore((s) => s + 1);
    } else {
      sound.playIncorrect();
    }
    recordKanjiAttempt(q.kanji.id, q.kanji.kanji, 'writing', isCountRight);
  };

  const nextQuestion = () => {
    if (currentIdx + 1 >= questions.length) {
      setIsFinished(true);
      if (isChallengeSession) {
        const today = new Date().toISOString().slice(0, 10);
        setChallengeHistory(
          saveDailyChallengeResult({
            date: today,
            score,
            total: questions.length,
            level: trainingLevel,
          })
        );
      }
      return;
    }
    setCurrentIdx((i) => i + 1);
    setSelectedOpt(null);
    setIsSubmitted(false);
    setShowAnswerChar(false);
    clearCanvas();
  };

  // Relationship Explorer Matches
  const explorerTarget = useMemo(() => {
    const q = explorerQuery.trim();
    return allKanji.find((k) => k.kanji === q || k.meaning.toLowerCase() === q.toLowerCase()) || allKanji[0];
  }, [explorerQuery, allKanji]);

  const relatedKanjiGroups = useMemo(() => {
    if (!explorerTarget) return { sameRadical: [], similarMeaning: [], sameStroke: [] };
    const sameRadical = explorerTarget.radicals
      ? allKanji.filter((k) => k.id !== explorerTarget.id && k.radicals === explorerTarget.radicals).slice(0, 8)
      : [];
    const meaningTokens = explorerTarget.meaning.toLowerCase().split(/[\s,;]+/).filter((t) => t.length >= 3);
    const similarMeaning = allKanji
      .filter(
        (k) =>
          k.id !== explorerTarget.id &&
          meaningTokens.some((tok) => k.meaning.toLowerCase().includes(tok))
      )
      .slice(0, 8);
    const sameStroke = allKanji
      .filter(
        (k) =>
          k.id !== explorerTarget.id &&
          k.strokeCount === explorerTarget.strokeCount &&
          k.jlpt === explorerTarget.jlpt
      )
      .slice(0, 8);
    return { sameRadical, similarMeaning, sameStroke };
  }, [explorerTarget, allKanji]);

  const activeQ = questions[currentIdx];

  return (
    <div className="space-y-6 text-left">
      {/* Studio Sub-Navigation */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
        {(
          [
            { id: 'training', label: 'Latihan Memori (6 Mode)', icon: Brain },
            { id: 'challenge', label: 'Tantangan Harian', icon: Trophy },
            { id: 'explorer', label: 'Eksplorasi Hubungan Kanji', icon: GitBranch },
            { id: 'notebook', label: 'Buku Catatan Kanji', icon: BookMarked },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = studioTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setStudioTab(tab.id);
              }}
              className={`flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-[#10151C]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── TAB 1: MEMORY TRAINING (6 MODES) & DAILY CHALLENGE SESSION ── */}
      {(studioTab === 'training' || studioTab === 'challenge') && (
        <div className="space-y-5">
          {studioTab === 'challenge' && questions.length === 0 && (
            <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">Tantangan Kanji Harian</h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Uji konsistensi harian dengan soal arti, bacaan, dan Jukugo sesuai level pilihanmu.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={challengeCount}
                    onChange={(e) => setChallengeCount(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
                  >
                    <option value={5}>5 Soal</option>
                    <option value={10}>10 Soal</option>
                    <option value={15}>15 Soal</option>
                    <option value={20}>20 Soal</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => startSession('A', trainingLevel, challengeCount, true)}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold cursor-pointer"
                  >
                    Mulai Tantangan Hari Ini
                  </button>
                </div>
              </div>

              {challengeHistory.length > 0 && (
                <div className="pt-3 border-t border-[var(--border)] space-y-2">
                  <p className="text-xs font-bold text-[var(--text-secondary)]">Riwayat Tantangan Terakhir:</p>
                  <div className="flex flex-wrap gap-2">
                    {challengeHistory.slice(0, 7).map((r) => (
                      <span
                        key={r.date}
                        className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
                      >
                        {r.date} · {r.level} · <strong className="text-[var(--accent)]">{r.score}/{r.total}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {studioTab === 'training' && questions.length === 0 && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setTrainingLevel(lvl)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        trainingLevel === lvl
                          ? 'bg-[var(--accent)] text-[#10151C]'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {lvl === 'ALL' ? 'Semua Level' : lvl}
                    </button>
                  ))}
                </div>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
                >
                  <option value={5}>5 Soal</option>
                  <option value={8}>8 Soal</option>
                  <option value={12}>12 Soal</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {MODE_META.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setTrainingMode(m.id);
                      startSession(m.id, trainingLevel, questionCount, false);
                    }}
                    className="p-5 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)]/50 text-left space-y-2 transition-colors cursor-pointer"
                  >
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{m.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{m.desc}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] pt-1">
                      Mulai Latihan <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Quiz Session */}
          {questions.length > 0 && !isFinished && activeQ && (
            <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-5 max-w-2xl mx-auto">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span className="font-bold">
                  Soal {currentIdx + 1} / {questions.length} · Skor: {score}
                </span>
                <button
                  type="button"
                  onClick={() => setQuestions([])}
                  className="text-xs font-semibold hover:text-[var(--text-primary)] cursor-pointer"
                >
                  ✕ Akhiri
                </button>
              </div>

              <div className="p-6 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] text-center space-y-2">
                <div className="text-4xl sm:text-5xl font-black kanji-font text-[var(--text-primary)]">
                  {activeQ.prompt}
                </div>
                {activeQ.subPrompt && (
                  <p className="text-xs text-[var(--text-secondary)]">{activeQ.subPrompt}</p>
                )}
                <button
                  type="button"
                  onClick={() => speakJapanese(activeQ.kanji.reading || activeQ.kanji.kanji)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-xs text-[var(--accent)] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Audio</span>
                </button>
              </div>

              {activeQ.options ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeQ.options.map((opt) => {
                    const isChosen = selectedOpt === opt;
                    const isRight = opt === activeQ.correctAnswer;
                    let cls = 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)]';
                    if (isSubmitted) {
                      if (isRight) cls = 'bg-[var(--success-bg)] border-[var(--success)] text-[var(--success)]';
                      else if (isChosen) cls = 'bg-[var(--destructive-bg)] border-[var(--destructive)] text-[var(--destructive)]';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => submitAnswer(opt)}
                        className={`p-3.5 rounded-xl border text-sm font-bold text-left cursor-pointer transition-colors ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="relative mx-auto w-[240px] h-[240px] rounded-2xl bg-[var(--bg-sidebar)] border border-[var(--border)] overflow-hidden">
                    {showAnswerChar && (
                      <div className="absolute inset-0 flex items-center justify-center text-[150px] kanji-font text-[var(--text-primary)]/20 pointer-events-none select-none">
                        {activeQ.kanji.kanji}
                      </div>
                    )}
                    <canvas
                      ref={canvasRef}
                      width={240}
                      height={240}
                      onPointerDown={handleCanvasStart}
                      onPointerMove={handleCanvasMove}
                      onPointerUp={handleCanvasEnd}
                      onPointerLeave={handleCanvasEnd}
                      className="relative z-10 w-full h-full touch-none cursor-crosshair"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                    <span className="text-[var(--text-secondary)]">Goresan digambar: {strokeCountDrawn}</span>
                    <button type="button" onClick={clearCanvas} className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] cursor-pointer">
                      Hapus
                    </button>
                    <button type="button" onClick={() => setShowAnswerChar((v) => !v)} className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] inline-flex items-center gap-1 cursor-pointer">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{showAnswerChar ? 'Sembunyikan' : 'Tampilkan Jawaban'}</span>
                    </button>
                    {!isSubmitted && (
                      <button type="button" onClick={submitWritingRecall} className="px-4 py-1.5 rounded-lg bg-[var(--accent)] text-[#10151C] font-bold cursor-pointer">
                        Periksa Jumlah Goresan
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] text-center">
                    Catatan evaluasi: sistem memverifikasi jumlah tarikan goresan ({strokeCountDrawn} vs {activeQ.kanji.strokeCount}) dan tidak menilai akurasi kaligrafi bentuk secara otomatis.
                  </p>
                </div>
              )}

              {isSubmitted && (
                <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    {(selectedOpt === activeQ.correctAnswer || (!activeQ.options && strokeCountDrawn === activeQ.kanji.strokeCount)) ? (
                      <span className="text-[var(--success)] inline-flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Tepat! (Interval SRS ditingkatkan)
                      </span>
                    ) : (
                      <span className="text-[var(--destructive)] inline-flex items-center gap-1">
                        <XCircle className="w-4 h-4" /> Perlu Diulang (Dijadwalkan ulang 1 hari)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{activeQ.explanation}</p>
                  <button
                    type="button"
                    onClick={nextQuestion}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{currentIdx + 1 >= questions.length ? 'Lihat Hasil' : 'Lanjut'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {isFinished && (
            <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] text-center space-y-4 max-w-lg mx-auto">
              <h3 className="text-xl font-black text-[var(--text-primary)]">Sesi Latihan Selesai</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Skor kamu: <strong className="text-[var(--accent)]">{score} / {questions.length}</strong> (
                {Math.round((score / Math.max(1, questions.length)) * 100)}%)
              </p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuestions([])}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold cursor-pointer"
                >
                  Kembali ke Menu
                </button>
                <button
                  type="button"
                  onClick={() => startSession(trainingMode, trainingLevel, questions.length, isChallengeSession)}
                  className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Ulangi</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: KANJI RELATIONSHIP EXPLORER ── */}
      {studioTab === 'explorer' && explorerTarget && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">Kanji Relationship Explorer</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Bandingkan karakter dengan radikal sama, makna berkaitan, atau jumlah goresan mirip agar tidak tertukar.
              </p>
            </div>
            <input
              type="text"
              value={explorerQuery}
              onChange={(e) => setExplorerQuery(e.target.value)}
              placeholder="Ketik 1 Kanji atau arti (mis. 日)..."
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-sm text-[var(--text-primary)] w-full sm:w-64"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { title: 'Radikal Sama', items: relatedKanjiGroups.sameRadical },
              { title: 'Makna Berkaitan', items: relatedKanjiGroups.similarMeaning },
              { title: 'Jumlah Goresan Mirip', items: relatedKanjiGroups.sameStroke },
            ].map((grp) => (
              <div key={grp.title} className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-3">
                <h3 className="text-xs font-bold text-[var(--accent)] uppercase tracking-wider">{grp.title}</h3>
                {grp.items.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">Belum ada pasangan untuk kriteria ini.</p>
                ) : (
                  <div className="space-y-2">
                    {grp.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectKanji(item, grp.items)}
                        className="w-full p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)]/50 flex items-center justify-between text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl font-black kanji-font text-[var(--text-primary)]">{item.kanji}</span>
                          <div className="min-w-0 text-xs">
                            <p className="font-bold text-[var(--text-primary)] truncate">{item.meaning}</p>
                            <p className="text-[11px] text-[var(--text-secondary)] truncate">{item.onyomi} · {item.strokeCount} goresan</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-[var(--accent)]">{item.jlpt}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 3: PERSONAL KANJI NOTEBOOK ── */}
      {studioTab === 'notebook' && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">Personal Kanji Notebook</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Favorit ({favoriteIds.length}) · Sulit ({notebook.difficultIds.length}) · Sering Tertukar ({notebook.confusedIds.length}) · Perlu Review ({Object.values(progressMap).filter((p) => p.needsReview).length})
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const name = newCollection.trim();
                if (!name || notebook.collections[name]) return;
                updateNotebook((prev) => ({
                  ...prev,
                  collections: { ...prev.collections, [name]: [] },
                }));
                setActiveCollection(name);
                setNewCollection('');
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={newCollection}
                onChange={(e) => setNewCollection(e.target.value)}
                placeholder="Nama koleksi baru..."
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
              />
              <button type="submit" className="px-3 py-1.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                <FolderPlus className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            </form>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.keys(notebook.collections).map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setActiveCollection(col)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border ${
                  activeCollection === col
                    ? 'bg-[var(--accent)] text-[#10151C] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border)]'
                }`}
              >
                {col} ({notebook.collections[col].length})
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {allKanji
              .filter((k) => favoriteIds.includes(k.id) || (notebook.collections[activeCollection] || []).includes(k.id))
              .slice(0, 18)
              .map((k) => {
                const isDiff = notebook.difficultIds.includes(k.id);
                const isConf = notebook.confusedIds.includes(k.id);
                return (
                  <div key={k.id} className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => onSelectKanji(k)}
                        className="flex items-center gap-3 text-left cursor-pointer"
                      >
                        <span className="text-3xl font-black kanji-font text-[var(--text-primary)]">{k.kanji}</span>
                        <div>
                          <p className="text-sm font-bold text-[var(--text-primary)]">{k.meaning}</p>
                          <p className="text-xs text-[var(--text-secondary)]">{k.jlpt} · {k.onyomi}</p>
                        </div>
                      </button>
                      <Star className={`w-4 h-4 ${favoriteIds.includes(k.id) ? 'text-amber-400 fill-current' : 'text-[var(--text-muted)]'}`} />
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() =>
                          updateNotebook((prev) => ({
                            ...prev,
                            difficultIds: isDiff ? prev.difficultIds.filter((id) => id !== k.id) : [...prev.difficultIds, k.id],
                          }))
                        }
                        className={`px-2 py-1 rounded-lg border cursor-pointer ${
                          isDiff ? 'bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning)]/40' : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {isDiff ? '✓ Sulit' : '+ Tandai Sulit'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateNotebook((prev) => ({
                            ...prev,
                            confusedIds: isConf ? prev.confusedIds.filter((id) => id !== k.id) : [...prev.confusedIds, k.id],
                          }))
                        }
                        className={`px-2 py-1 rounded-lg border inline-flex items-center gap-1 cursor-pointer ${
                          isConf ? 'bg-[var(--destructive-bg)] text-[var(--destructive)] border-[var(--destructive)]/40' : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <AlertTriangle className="w-3 h-3" />
                        <span>{isConf ? 'Sering Tertukar' : 'Tandai Tertukar'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};
