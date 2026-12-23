import React, { useRef, useState, useEffect, Suspense, lazy } from 'react';
import { 
  X, 
  Volume2, 
  CheckCircle2, 
  RotateCcw, 
  PenTool, 
  Sparkles, 
  BookOpen, 
  Eye, 
  EyeOff, 
  HelpCircle, 
  ListOrdered, 
  Undo2, 
  Redo2, 
  Check, 
  Award,
  Star,
  Info,
  Languages,
  Brain,
} from 'lucide-react';
import { enqueueSmartReviewItem, isItemInSmartReview } from '../utils/smartReviewService';
import { showToast } from '../utils/toastService';
import { KanjiItem, KanjiSentenceExample } from '../types';
import { speakJapanese, sound } from '../utils/audio';
const KanjiStrokeViewer = lazy(() => import('./KanjiStrokeViewer').then((m) => ({ default: m.KanjiStrokeViewer })));
import { getKanjiSentences } from '../data/kanjiSentencesData';
import { SentenceCard } from './SentenceCard';
import { FuriganaText } from './FuriganaText';
import { KANJI_DATA } from '../data/kanjiData';
import { ADVANCED_KANJI_ITEMS } from '../data/jlptN3toN1Data';
import { EXPANDED_KANJI_N3_N1 } from '../data/kanjiExpandedN3toN1';
import { JUKUGO_DATA } from '../data/jukugoAndRadicalsData';
import { EXPANDED_JUKUGO_DATA } from '../data/jukugoExpandedData';
import { KOTOBA_DATA } from '../data/kotobaData';
import { recordKanjiAttempt } from '../utils/kanjiProgressService';
import { kanaToRomaji } from '../utils/kanaToRomaji';
import {
  applyFuriganaPreference,
  FURIGANA_CHANGED_EVENT,
  getStoredFuriganaPreference,
} from '../utils/furiganaService';
import { ItemNavigationButtons } from './common/ItemNavigationButtons';
import { PersonalNoteBox } from './common/PersonalNoteBox';

interface KanjiModalProps {
  kanji: KanjiItem | null;
  onClose: () => void;
  isLearned: boolean;
  onToggleLearned: (id: number) => void;
  kanjiList?: KanjiItem[];
  onSelectKanji?: (kanji: KanjiItem) => void;
}

interface StrokePoint {
  x: number;
  y: number;
}

interface CanvasStroke {
  points: StrokePoint[];
  color: string;
  size: number;
}

export const KanjiModal: React.FC<KanjiModalProps> = ({
  kanji,
  onClose,
  isLearned,
  onToggleLearned,
  kanjiList,
  onSelectKanji
}) => {
  if (!kanji) return null;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contentScrollRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<'informasi' | 'goresan' | 'jukugo' | 'kalimat' | 'menulis'>('goresan');
  const [favoriteIds, setFavoriteIds] = useState<number[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem('zenora_favorite_kanji_v1');
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });
  const [quizSelection, setQuizSelection] = useState<string | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [showFurigana, setShowFurigana] = useState<boolean>(() => getStoredFuriganaPreference());

  useEffect(() => {
    const sync = () => setShowFurigana(getStoredFuriganaPreference());
    window.addEventListener(FURIGANA_CHANGED_EVENT, sync);
    return () => window.removeEventListener(FURIGANA_CHANGED_EVENT, sync);
  }, []);

  const handleToggleFurigana = () => {
    sound.playClick();
    const next = !showFurigana;
    setShowFurigana(next);
    applyFuriganaPreference(next);
  };

  const isKanjiFavorite = favoriteIds.includes(kanji.id);
  const toggleKanjiFavorite = () => {
    sound.playClick();
    setFavoriteIds((prev) => {
      const next = prev.includes(kanji.id) ? prev.filter((id) => id !== kanji.id) : [...prev, kanji.id];
      try {
        localStorage.setItem('zenora_favorite_kanji_v1', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const relatedJukugo = React.useMemo(() => {
    const kotobaMap = new Map<string, string>();
    for (const w of KOTOBA_DATA) {
      if (w.kanji && w.arti && !kotobaMap.has(w.kanji)) kotobaMap.set(w.kanji, w.arti);
    }
    const jukugoMap = new Map<string, { meaningId: string; meaningEn: string; exampleJp?: string; exampleId?: string; level?: string; type?: string }>();
    for (const j of [...JUKUGO_DATA, ...EXPANDED_JUKUGO_DATA]) {
      if (!jukugoMap.has(j.word)) {
        jukugoMap.set(j.word, {
          meaningId: j.meaningId,
          meaningEn: j.meaningEn,
          exampleJp: j.exampleJp,
          exampleId: j.exampleId,
          level: j.level,
          type: j.type,
        });
      }
    }

    const base: Array<{
      word: string;
      reading: string;
      romaji: string;
      meaningId: string;
      meaningEn: string;
      level?: string;
      type?: string;
      exampleJp?: string;
      exampleId?: string;
    }> = [];
    const seen = new Set<string>();

    for (const ex of kanji.examples || []) {
      if (seen.has(ex.word)) continue;
      seen.add(ex.word);
      const extra = jukugoMap.get(ex.word);
      const idMeaning = kotobaMap.get(ex.word) || (extra?.meaningId && extra.meaningId !== extra.meaningEn ? extra.meaningId : '');
      base.push({
        word: ex.word,
        reading: ex.reading,
        romaji: kanaToRomaji(ex.reading),
        meaningId: idMeaning || ex.meaning,
        meaningEn: extra?.meaningEn || ex.meaning,
        level: extra?.level || kanji.jlpt,
        type: extra?.type,
        exampleJp: extra?.exampleJp,
        exampleId: extra?.exampleId,
      });
    }

    for (const item of [...JUKUGO_DATA, ...EXPANDED_JUKUGO_DATA]) {
      if (item.word.includes(kanji.kanji) && !seen.has(item.word)) {
        seen.add(item.word);
        const reading = item.furigana || item.hiragana;
        const idMeaning = kotobaMap.get(item.word) || item.meaningId;
        base.push({
          word: item.word,
          reading,
          romaji: kanaToRomaji(reading),
          meaningId: idMeaning,
          meaningEn: item.meaningEn,
          level: item.level,
          type: item.type,
          exampleJp: item.exampleJp,
          exampleId: item.exampleId,
        });
      }
      if (base.length >= 24) break;
    }
    return base;
  }, [kanji]);

  const readingQuizOptions = React.useMemo(() => {
    const srcList = kanjiList && kanjiList.length > 0 ? kanjiList : KANJI_DATA;
    const pool = srcList
      .filter((k) => k.id !== kanji.id && k.meaning !== kanji.meaning)
      .slice(0, 12)
      .map((k) => k.meaning);
    const distractors = pool.slice(0, 3);
    return [kanji.meaning, ...distractors].sort((a, b) => a.localeCompare(b));
  }, [kanji, kanjiList]);

  // Scroll to top when active kanji changes
  useEffect(() => {
    if (contentScrollRef.current) {
      contentScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [kanji?.id]);

  // Navigation context
  const activeKanjiList =
    kanjiList && kanjiList.length > 0
      ? kanjiList
      : [...KANJI_DATA, ...ADVANCED_KANJI_ITEMS, ...EXPANDED_KANJI_N3_N1];
  const currentIndex = activeKanjiList.findIndex(k => k.id === kanji.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex !== -1 && currentIndex < activeKanjiList.length - 1;
  const prevKanji = hasPrev ? activeKanjiList[currentIndex - 1] : null;
  const nextKanji = hasNext ? activeKanjiList[currentIndex + 1] : null;
  
  // Handwriting Canvas States
  const [isDrawing, setIsDrawing] = useState(false);
  const [showGhost, setShowGhost] = useState(true);
  const [isGuidedMode, setIsGuidedMode] = useState(true);
  const [brushColor, setBrushColor] = useState('#F2F6FC');
  const [brushSize, setBrushSize] = useState(12);
  const [strokes, setStrokes] = useState<CanvasStroke[]>([]);
  const [redoStack, setRedoStack] = useState<CanvasStroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<StrokePoint[]>([]);
  
  // Canvas Evaluation Feedback State
  const [evalResult, setEvalResult] = useState<{
    status: 'success' | 'incomplete' | 'excess' | null;
    message: string;
    scoreText: string;
  } | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Fetch educational sentence examples for this kanji
  const sentenceExamples: KanjiSentenceExample[] = getKanjiSentences(kanji);

  // Re-draw canvas whenever strokes, ghost, or mode change
  useEffect(() => {
    redrawCanvas();
  }, [strokes, kanji]);

  // Reset states on kanji change
  useEffect(() => {
    setStrokes([]);
    setRedoStack([]);
    setCurrentStroke([]);
    setEvalResult(null);
    setShowHint(false);
    setQuizSelection(null);
    setQuizChecked(false);
  }, [kanji]);

  // Redraw full canvas from strokes history
  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 320, 320);
    drawGrid(ctx);

    // Draw all recorded strokes
    strokes.forEach(stroke => {
      if (stroke.points.length === 0) return;
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    });
  };

  const drawGrid = (ctx: CanvasRenderingContext2D) => {
    ctx.save();
    ctx.strokeStyle = 'rgba(57, 120, 214, 0.25)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);

    // Horizontal crosshair
    ctx.beginPath();
    ctx.moveTo(0, 160);
    ctx.lineTo(320, 160);
    ctx.stroke();

    // Vertical crosshair
    ctx.beginPath();
    ctx.moveTo(160, 0);
    ctx.lineTo(160, 320);
    ctx.stroke();

    ctx.restore();
  };

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDrawing(true);
    setEvalResult(null); // Clear previous evaluation on new draw
    const pos = getCanvasCoordinates(e);
    setCurrentStroke([pos]);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const pos = getCanvasCoordinates(e);
    setCurrentStroke(prev => [...prev, pos]);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = (e?: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    if (e) e.preventDefault();
    setIsDrawing(false);

    if (currentStroke.length > 0) {
      const newStroke: CanvasStroke = {
        points: currentStroke,
        color: brushColor,
        size: brushSize
      };
      setStrokes(prev => [...prev, newStroke]);
      setRedoStack([]); // New action clears redo
      setCurrentStroke([]);
    }
  };

  // Undo last stroke
  const handleUndo = () => {
    if (strokes.length === 0) return;
    sound.playClick();
    const last = strokes[strokes.length - 1];
    setStrokes(prev => prev.slice(0, prev.length - 1));
    setRedoStack(prev => [...prev, last]);
    setEvalResult(null);
  };

  // Redo stroke
  const handleRedo = () => {
    if (redoStack.length === 0) return;
    sound.playClick();
    const restored = redoStack[redoStack.length - 1];
    setRedoStack(prev => prev.slice(0, prev.length - 1));
    setStrokes(prev => [...prev, restored]);
    setEvalResult(null);
  };

  // Clear all strokes
  const handleClear = () => {
    sound.playClick();
    setStrokes([]);
    setRedoStack([]);
    setCurrentStroke([]);
    setEvalResult(null);
  };

  // Stroke evaluation check (evaluates stroke count + bounding box coverage/proportion)
  const handleCheckWriting = () => {
    const userStrokeCount = strokes.length;
    const expected = kanji.strokeCount;
    const allPts = strokes.flatMap((s) => s.points);
    const xs = allPts.map((p) => p.x);
    const ys = allPts.map((p) => p.y);
    const spanW = xs.length ? Math.max(...xs) - Math.min(...xs) : 0;
    const spanH = ys.length ? Math.max(...ys) - Math.min(...ys) : 0;
    const goodProportion = spanW >= 50 || spanH >= 50;

    if (userStrokeCount === expected && goodProportion) {
      sound.playCorrect();
      recordKanjiAttempt(kanji.id, kanji.kanji, 'writing', true);
      setEvalResult({
        status: 'success',
        scoreText: 'たいへんよくできました！',
        message: `Jumlah goresan tepat (${userStrokeCount}/${expected} goresan) dan proporsi kanvas seimbang. Dicatat ke progres menulis!`
      });
    } else if (userStrokeCount === expected && !goodProportion) {
      sound.playIncorrect();
      recordKanjiAttempt(kanji.id, kanji.kanji, 'writing', false);
      setEvalResult({
        status: 'incomplete',
        scoreText: 'Proporsi Terlalu Kecil',
        message: `Jumlah goresan pas (${userStrokeCount}/${expected}), tetapi ukuran tulisan terlalu kecil di kanvas. Gunakan area kotak panduan lebih penuh.`
      });
    } else if (userStrokeCount < expected) {
      sound.playIncorrect();
      recordKanjiAttempt(kanji.id, kanji.kanji, 'writing', false);
      const diff = expected - userStrokeCount;
      setEvalResult({
        status: 'incomplete',
        scoreText: 'もうすこし！ (Sedikit lagi!)',
        message: `Goresan masih kurang ${diff} langkah lagi (${userStrokeCount}/${expected}). Periksa urutan nomor goresan pada tab 書き順.`
      });
    } else {
      sound.playIncorrect();
      recordKanjiAttempt(kanji.id, kanji.kanji, 'writing', false);
      const diff = userStrokeCount - expected;
      setEvalResult({
        status: 'excess',
        scoreText: 'おしい！ (Hampir!)',
        message: `Terlalu banyak tarikan goresan (${userStrokeCount}/${expected}, lebih ${diff} goresan). Usahakan menarik garis menyatu sesuai kaidah goresan.`
      });
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[var(--bg-sidebar)]/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Modal Container */}
      <div 
        className="relative w-full max-w-4xl my-auto rounded-2xl bg-[var(--bg-card)] shadow-2xl border border-[var(--border)] text-[var(--text-primary)] overflow-hidden text-left animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Top Gradient Header Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[var(--bg-sidebar)] via-[var(--bg-elevated)] to-[var(--primary)]"></div>

        {/* Modal Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-3.5 border-b border-[var(--border)] bg-[var(--bg-sidebar)]">
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/35 text-xs font-bold uppercase tracking-wider font-mono">
              {kanji.jlpt} · #{kanji.id}
            </span>
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Kategori: {kanji.category}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleFurigana}
              aria-pressed={showFurigana}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                showFurigana
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border)]'
              }`}
              title="Tampilkan atau sembunyikan Furigana"
            >
              <Languages className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Furigana {showFurigana ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                const res = enqueueSmartReviewItem({
                  sourceType: 'kanji',
                  sourceId: String(kanji.id),
                  prompt: kanji.kanji,
                  reading: kanji.reading,
                  meaningId: kanji.meaning,
                  meaningEn: kanji.meaningEn,
                  hint: `ON: ${kanji.onyomi || '—'} · KUN: ${kanji.kunyomi || '—'}`,
                  level: kanji.jlpt,
                });
                showToast(
                  res.added
                    ? `Kanji "${kanji.kanji}" ditambahkan ke Smart Review`
                    : `Kanji "${kanji.kanji}" diprioritaskan di Smart Review`,
                  'success'
                );
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/30 hover:brightness-110 cursor-pointer"
              title="Tambahkan Kanji ini ke antrean Smart Review"
            >
              <Brain className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isItemInSmartReview('kanji', String(kanji.id)) ? 'Di Review' : '+ Review'}
              </span>
            </button>
            <button
              type="button"
              onClick={toggleKanjiFavorite}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                isKanjiFavorite
                  ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-amber-400 border-[var(--border)]'
              }`}
              title="Simpan Kanji Favorit"
            >
              <Star className={`w-3.5 h-3.5 ${isKanjiFavorite ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{isKanjiFavorite ? 'Favorit' : 'Simpan'}</span>
            </button>

            <button
              onClick={() => {
                onToggleLearned(kanji.id);
                if (!isLearned) sound.playCorrect();
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                isLearned 
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-xs' 
                  : 'bg-[var(--bg-surface)] hover:bg-emerald-500/15 hover:text-emerald-400 text-[var(--text-primary)] border border-[var(--primary)]/25'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {isLearned ? 'Sudah Dikuasai' : 'Tandai Hafal'}
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content Body */}
        <div ref={contentScrollRef} className="p-6 sm:p-8 space-y-6 max-h-[82vh] overflow-y-auto">
          
          {/* Main Info Row (Blue Sakura Future Study Banner Card) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            
            {/* Left: Big Kanji Display with Furigana & Meaning */}
            <div className="md:col-span-5 flex flex-col justify-between p-6 rounded-2xl bg-gradient-to-b from-[var(--bg-sidebar)] via-[var(--bg-surface)] to-[var(--bg-elevated)] border border-[var(--primary)]/30 text-[var(--text-primary)] shadow-md relative overflow-hidden">
              
              {/* Subtle decorative watermark */}
              <div className="absolute -right-6 -bottom-6 text-[180px] font-black kanji-font text-[var(--text-primary)]/5 pointer-events-none select-none">
                {kanji.kanji}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)] bg-[var(--bg-sidebar)]/80 border border-[var(--primary)]/20 px-2.5 py-1 rounded-lg">
                    JLPT {kanji.jlpt}
                  </span>
                  <span className="text-xs font-mono font-bold text-[var(--primary)]">
                    {kanji.strokeCount} Goresan
                  </span>
                </div>

                {/* Furigana & Master Kanji */}
                <div className="text-center py-4">
                  <span className="text-sm font-bold text-[var(--primary)] tracking-wider block mb-1">
                    {kanji.reading}
                  </span>
                  <h1 className="kanji-font text-8xl font-black text-[var(--text-primary)] select-none drop-shadow-sm">
                    {kanji.kanji}
                  </h1>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--primary)]/20">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[var(--text-muted)] font-medium block">Arti Bahasa Indonesia:</span>
                    <h3 className="text-2xl font-black text-[var(--text-primary)] tracking-tight font-['Manrope']">
                      {kanji.meaning}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] font-medium mt-0.5">
                      English: {kanji.meaningEn}
                    </p>
                  </div>

                  <button
                    onClick={() => speakJapanese(kanji.reading)}
                    className="p-3 rounded-2xl bg-[var(--bg-sidebar)]/80 hover:bg-[var(--bg-elevated)] text-[var(--primary)] border border-[var(--primary)]/25 transition-all shadow-xs"
                    title="Dengarkan pelafalan"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

            </div>

            {/* Right: Comprehensive Reading Breakdown & Writing Keys */}
            <div className="md:col-span-7 flex flex-col justify-between space-y-4">
              
              <div className="p-5 rounded-2xl space-y-4 border border-[var(--border)] bg-[var(--bg-elevated)] flex-1 shadow-[var(--card-shadow)]">
                
                <div className="flex items-center justify-between border-b border-[var(--primary)]/15 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[var(--primary)]" />
                    <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                      Sistem Pelafalan Huruf (Onyomi & Kunyomi)
                    </h4>
                  </div>
                  <span className="text-[11px] font-bold text-[var(--text-muted)]">
                    Kaidah Standar Minna no Nihongo
                  </span>
                </div>

                {/* ONYOMI */}
                <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--primary)]/20 flex items-center justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-[var(--primary)]">
                      <span className="px-1.5 py-0.5 rounded bg-[var(--bg-sidebar)] text-[var(--primary)] border border-[var(--primary)]/25 text-[10px]">音 ON</span>
                      Onyomi (Bacaan Serapan Han / Katakana)
                    </span>
                    <p className="font-mono text-lg font-black text-[var(--text-primary)] tracking-wider mt-0.5">
                      {kanji.onyomi || '—'}
                    </p>
                    {kanji.onyomi && kanji.onyomi !== '-' && kanji.onyomi !== '—' && (
                      <p className="text-xs text-[var(--text-secondary)] font-mono mt-0.5">
                        Romaji: {kanaToRomaji(kanji.onyomi)}
                      </p>
                    )}
                  </div>

                  {kanji.onyomi && kanji.onyomi !== '—' && (
                    <button
                      onClick={() => speakJapanese(kanji.onyomi)}
                      className="text-[var(--primary)] hover:text-[var(--text-primary)] p-2 rounded-xl bg-[var(--bg-sidebar)]/80 hover:bg-[var(--bg-elevated)] border border-[var(--primary)]/25 transition-colors"
                      title="Dengarkan Onyomi"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* KUNYOMI */}
                <div className="p-3.5 rounded-2xl bg-[var(--bg-elevated)]/60 border border-[var(--primary)]/25 flex items-center justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-[var(--text-secondary)]">
                      <span className="px-1.5 py-0.5 rounded bg-[var(--bg-sidebar)] text-[var(--text-secondary)] border border-[var(--primary)]/25 text-[10px]">訓 KUN</span>
                      Kunyomi (Bacaan Asli Jepang / Hiragana)
                    </span>
                    <p className="font-mono text-lg font-black text-[var(--text-primary)] tracking-wider mt-0.5">
                      {kanji.kunyomi || '—'}
                    </p>
                    {kanji.kunyomi && kanji.kunyomi !== '-' && kanji.kunyomi !== '—' && (
                      <p className="text-xs text-[var(--text-secondary)] font-mono mt-0.5">
                        Romaji: {kanaToRomaji(kanji.kunyomi)}
                      </p>
                    )}
                  </div>

                  {kanji.kunyomi && kanji.kunyomi !== '—' && (
                    <button
                      onClick={() => speakJapanese(kanji.kunyomi)}
                      className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-2 rounded-xl bg-[var(--bg-sidebar)]/80 hover:bg-[var(--bg-elevated)] border border-[var(--primary)]/25 transition-colors"
                      title="Dengarkan Kunyomi"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Stroke Rules & Writing Key */}
                {kanji.strokeRules && (
                  <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--primary)]/20">
                    <div className="flex items-center gap-1.5 text-xs font-black text-[var(--primary)] mb-1">
                      <HelpCircle className="w-4 h-4 text-[var(--primary)]" />
                      Kaidah & Kunci Urutan Penulisan:
                    </div>
                    <p className="text-xs text-[var(--text-muted)] font-medium leading-relaxed">
                      {kanji.strokeRules}
                    </p>
                  </div>
                )}

              </div>

            </div>

          </div>

          {/* LOWER SECTION: INTERACTIVE EDUCATIONAL TABS */}
          <div className="rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--bg-elevated)] shadow-[var(--card-shadow)]">
            
            {/* Tab Switcher (5 Tabs: Informasi, Stroke Order, Jukugo, Contoh Kalimat, Latihan) */}
            <div className="flex items-center border-b border-[var(--primary)]/20 bg-[var(--bg-surface)] px-4 py-2 gap-2 overflow-x-auto">
              
              {/* Tab 1: Informasi */}
              <button
                onClick={() => setActiveTab('informasi')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                  activeTab === 'informasi'
                    ? 'bg-[var(--bg-elevated)] shadow-xs text-[var(--text-primary)] border border-[var(--primary)]/40'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Info className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Informasi</span>
              </button>

              {/* Tab 2: Stroke Order */}
              <button
                onClick={() => setActiveTab('goresan')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                  activeTab === 'goresan'
                    ? 'bg-[var(--bg-elevated)] shadow-xs text-[var(--text-primary)] border border-[var(--primary)]/40'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <ListOrdered className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>書き順 Stroke Order</span>
              </button>

              {/* Tab 3: Jukugo */}
              <button
                onClick={() => setActiveTab('jukugo')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                  activeTab === 'jukugo'
                    ? 'bg-[var(--bg-elevated)] shadow-xs text-[var(--text-primary)] border border-[var(--primary)]/40'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>語彙 Jukugo ({relatedJukugo.length})</span>
              </button>

              {/* Tab 4: Sentence Examples */}
              <button
                onClick={() => setActiveTab('kalimat')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                  activeTab === 'kalimat'
                    ? 'bg-[var(--bg-elevated)] shadow-xs text-[var(--text-primary)] border border-[var(--primary)]/40'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>例文 Contoh Kalimat ({sentenceExamples.length})</span>
              </button>

              {/* Tab 5: Latihan Menulis & Kuis */}
              <button
                onClick={() => setActiveTab('menulis')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                  activeTab === 'menulis'
                    ? 'bg-[var(--bg-elevated)] shadow-xs text-[var(--text-primary)] border border-[var(--primary)]/40'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <PenTool className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>なぞり書き Latihan</span>
              </button>

            </div>

            {/* TAB 0: INFORMASI LENGKAP KANJI */}
            {activeTab === 'informasi' && (
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
                    <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase">Level Perkiraan (JLPT)</span>
                    <p className="text-base font-bold text-[var(--text-primary)] mt-1">{kanji.jlpt}</p>
                    <span className="text-[11px] text-[var(--text-secondary)]">Klasifikasi pedagogis pra-2010 &amp; frekuensi</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
                    <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase">Grade &amp; Frekuensi</span>
                    <p className="text-base font-bold text-[var(--text-primary)] mt-1">
                      {kanji.grade ? `Grade ${kanji.grade}` : 'Jōyō / Umum'} · {kanji.freq ? `Top #${kanji.freq}` : 'Frekuensi Standar'}
                    </p>
                    <span className="text-[11px] text-[var(--text-secondary)]">{kanji.strokeCount} goresan · {kanji.category}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
                    <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase">Status Verifikasi</span>
                    <p className="text-base font-bold text-[var(--accent)] mt-1">{kanji.sourceStatus || 'VERIFIED'}</p>
                    <span className="text-[11px] text-[var(--text-secondary)]">Sumber: KANJIDIC2, JMdict &amp; KanjiVG</span>
                  </div>
                </div>

                {(kanji.radicals || (kanji.components && kanji.components.length > 0)) && (
                  <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-2">
                    <span className="text-xs font-bold text-[var(--text-primary)] block">Radikal &amp; Komponen Pembentuk</span>
                    {kanji.radicals && (
                      <p className="text-xs text-[var(--text-secondary)]">Radikal utama: <strong className="text-[var(--text-primary)]">{kanji.radicals}</strong></p>
                    )}
                    {kanji.components && kanji.components.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {kanji.components.map((comp, i) => (
                          <span key={i} className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)]">
                            <span className="kanji-font font-bold">{comp.kanji}</span> — {comp.meaning}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {kanji.nameReadings && kanji.nameReadings.length > 0 && (
                  <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
                    <span className="text-xs font-bold text-[var(--text-primary)] block mb-1">Bacaan Nama (Nanori / 人名用)</span>
                    <p className="text-xs font-mono text-[var(--text-secondary)]">{kanji.nameReadings.join('・')}</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 1: VISUAL STROKE ORDER VIEWER */}
            {activeTab === 'goresan' && (
              <div className="p-6">
                <Suspense fallback={<div className="p-6 text-center text-xs text-[var(--text-secondary)]">Memuat animasi urutan goresan...</div>}>
                  <KanjiStrokeViewer kanji={kanji.kanji} strokeCount={kanji.strokeCount} />
                </Suspense>

                {/* Stroke step descriptions below */}
                {kanji.strokeOrderGuide && kanji.strokeOrderGuide.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-[var(--primary)]/15">
                    <h5 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-3">
                      Deskripsi Kaidah Langkah Goresan:
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {kanji.strokeOrderGuide.map((stepDesc, idx) => (
                        <div 
                          key={idx}
                          className="flex items-start gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--primary)]/20 hover:border-[var(--primary)]/40 transition-colors"
                        >
                          <span 
                            className="w-5 h-5 rounded-full flex items-center justify-center text-[var(--text-primary)] text-[10px] font-black shrink-0 mt-0.5 bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] border border-[var(--primary)]/30 shadow-xs"
                          >
                            {idx + 1}
                          </span>
                          <p className="text-xs font-medium text-[var(--text-primary)] leading-relaxed">
                            {stepDesc}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: SENTENCE EXAMPLES (DIGITAL TEXTBOOK MATERIAL - 4 CONTOH KALIMAT) */}
            {activeTab === 'kalimat' && (
              <div className="p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--primary)]/15 pb-4">
                  <div>
                    <h4 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[var(--primary)]" />
                      <span>4 Contoh Kalimat Kanji 「{kanji.kanji}」</span>
                    </h4>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Empat variasi kalimat alami untuk memahami makna, cara baca, dan konteks penggunaan kanji ini dalam 3 bahasa (日本語, English, Indonesia).
                    </p>
                  </div>
                  <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--primary)]/30 text-[var(--primary)] text-xs font-black font-mono">
                    4 Kalimat Lengkap
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {sentenceExamples.map((item, idx) => (
                    <SentenceCard
                      key={idx}
                      index={idx}
                      sentence={item.sentence}
                      furigana={item.furigana}
                      romaji={item.romaji}
                      english={item.english}
                      indonesian={item.indonesian}
                      highlight={kanji.kanji}
                      grammarNote={item.grammarNote}
                      isPlaceholder={item.isPlaceholder}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: ADVANCED HANDWRITING CANVAS */}
            {activeTab === 'menulis' && (
              <div className="p-6 space-y-5">
                
                {/* Header & Modes Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--primary)]/15">
                  <div>
                    <h4 className="text-sm font-extrabold text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
                      <PenTool className="w-4 h-4 text-[var(--primary)]" />
                      <span>Digital Handwriting Learning Canvas</span>
                    </h4>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Latih memori otot tulisan tangan Anda. Didukung mouse, stylus, dan layar sentuh.
                    </p>
                  </div>

                  {/* Mode Selector Pill: Guided vs Freehand */}
                  <div className="flex items-center gap-1 bg-[var(--bg-sidebar)] p-1 rounded-2xl border border-[var(--primary)]/25">
                    <button
                      onClick={() => {
                        setIsGuidedMode(true);
                        setShowGhost(true);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        isGuidedMode
                          ? 'bg-[var(--bg-elevated)] shadow-xs text-[var(--text-primary)] border border-[var(--primary)]/30'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Mode Berpanduan
                    </button>
                    <button
                      onClick={() => {
                        setIsGuidedMode(false);
                        setShowGhost(false);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        !isGuidedMode
                          ? 'bg-[var(--bg-elevated)] shadow-xs text-[var(--text-primary)] border border-[var(--primary)]/30'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Mode Mandiri (Ujian)
                    </button>
                  </div>
                </div>

                {/* Canvas Toolbar Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--primary)]/20">
                  
                  {/* Colors & Pen Sizes */}
                  <div className="flex items-center gap-4">
                    
                    {/* Color Swatches */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-[var(--text-muted)] mr-1">Tinta:</span>
                      {[
                        { color: '#F2F6FC', label: 'Perak Terang' },
                        { color: '#3978D6', label: 'Biru Perak' },
                        { color: '#172945', label: 'Deep Blue' },
                        { color: '#10B981', label: 'Hijau Sukses' },
                        { color: '#F43F5E', label: 'Merah Koreksi' }
                      ].map((swatch) => (
                        <button
                          key={swatch.color}
                          onClick={() => setBrushColor(swatch.color)}
                          className={`w-6 h-6 rounded-lg transition-transform ${
                            brushColor === swatch.color 
                              ? 'ring-2 ring-[var(--primary)] scale-110 shadow-xs' 
                              : 'opacity-80 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: swatch.color }}
                          title={swatch.label}
                        />
                      ))}
                    </div>

                    <div className="h-5 w-px bg-[var(--primary)]/20"></div>

                    {/* Pen Size Buttons */}
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] font-bold text-[var(--text-muted)] mr-1">Tebal:</span>
                      {[
                        { size: 7, label: 'Tipis' },
                        { size: 12, label: 'Sedang' },
                        { size: 18, label: 'Tebal' }
                      ].map((item) => (
                        <button
                          key={item.size}
                          onClick={() => setBrushSize(item.size)}
                          className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors ${
                            brushSize === item.size
                              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-xs border border-[var(--primary)]/30'
                              : 'text-[var(--text-muted)] hover:bg-[var(--bg-sidebar)]'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                  </div>

                  {/* Canvas Operations: Undo, Redo, Ghost, Hint, Clear */}
                  <div className="flex items-center gap-1.5">
                    
                    <button
                      onClick={handleUndo}
                      disabled={strokes.length === 0}
                      className="p-2 rounded-xl bg-[var(--bg-sidebar)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--primary)]/20 disabled:opacity-30 transition-colors"
                      title="Undo (Batalkan goresan)"
                    >
                      <Undo2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                    </button>

                    <button
                      onClick={handleRedo}
                      disabled={redoStack.length === 0}
                      className="p-2 rounded-xl bg-[var(--bg-sidebar)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--primary)]/20 disabled:opacity-30 transition-colors"
                      title="Redo (Ulangi goresan)"
                    >
                      <Redo2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                    </button>

                    <button
                      onClick={() => setShowGhost(!showGhost)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        showGhost 
                          ? 'bg-[var(--bg-elevated)] border-[var(--primary)]/40 text-[var(--text-primary)]' 
                          : 'bg-[var(--bg-sidebar)] text-[var(--text-muted)] border-[var(--primary)]/20'
                      }`}
                    >
                      {showGhost ? <Eye className="w-3.5 h-3.5 text-[var(--primary)]" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>Pola Bayangan</span>
                    </button>

                    <button
                      onClick={() => setShowHint(!showHint)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        showHint 
                          ? 'bg-[var(--bg-elevated)] border-[var(--primary)]/40 text-[var(--primary)]' 
                          : 'bg-[var(--bg-sidebar)] text-[var(--text-muted)] border-[var(--primary)]/20'
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-[var(--primary)]" />
                      <span>Petunjuk</span>
                    </button>

                    <button
                      onClick={handleClear}
                      className="p-2 rounded-xl bg-[var(--bg-sidebar)] hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--primary)]/20 transition-colors"
                      title="Bersihkan Kanvas"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>

                  </div>

                </div>

                {/* Educational Hint Banner if triggered */}
                {showHint && kanji.strokeRules && (
                  <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--primary)]/30 text-xs text-[var(--text-primary)] font-medium leading-relaxed flex items-center gap-2">
                    <span className="font-bold text-[var(--primary)] shrink-0">💡 Kunci:</span>
                    <span>{kanji.strokeRules}</span>
                  </div>
                )}

                {/* Centered Large Canvas Area */}
                <div className="relative mx-auto w-[320px] h-[320px] rounded-2xl bg-[var(--bg-sidebar)] border-2 border-[var(--primary)]/30 shadow-inner overflow-hidden select-none touch-none flex items-center justify-center">
                  
                  {/* Ghost Kanji Reference */}
                  {showGhost && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                      <span className="kanji-font text-[210px] font-black text-[var(--primary)] select-none">
                        {kanji.kanji}
                      </span>
                    </div>
                  )}

                  {/* Actual Interactive Canvas */}
                  <canvas
                    ref={canvasRef}
                    width={320}
                    height={320}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="relative z-10 w-full h-full cursor-crosshair"
                  />

                  {/* Stroke counter floating badge */}
                  <div className="absolute bottom-3 left-3 z-20 px-2.5 py-1 rounded-xl bg-[var(--bg-surface)]/90 backdrop-blur-xs border border-[var(--primary)]/25 text-[11px] font-mono font-bold text-[var(--text-primary)] shadow-xs">
                    {strokes.length} / {kanji.strokeCount} Goresan
                  </div>
                </div>

                {/* Evaluation Feedback Panel */}
                {evalResult && (
                  <div className={`p-4 rounded-2xl border flex items-start gap-3 transition-all ${
                    evalResult.status === 'success'
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : evalResult.status === 'incomplete'
                      ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                      : 'bg-red-500/15 border-red-500/30 text-red-300'
                  }`}>
                    <Award className={`w-5 h-5 shrink-0 mt-0.5 ${
                      evalResult.status === 'success' ? 'text-emerald-400' : evalResult.status === 'incomplete' ? 'text-amber-400' : 'text-red-400'
                    }`} />
                    <div>
                      <span className="text-xs font-black uppercase tracking-wider block">
                        {evalResult.scoreText}
                      </span>
                      <p className="text-xs font-medium mt-0.5">
                        {evalResult.message}
                      </p>
                    </div>
                  </div>
                )}

                {/* Bottom Canvas Footer Action */}
                <div className="flex items-center justify-between pt-2">
                  <p className="text-xs text-[var(--text-muted)] font-medium">
                    Tarik goresan dari atas ke bawah, kiri ke kanan sesuai urutan.
                  </p>

                  <button
                    onClick={handleCheckWriting}
                    className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] hover:brightness-110 text-[var(--text-primary)] border border-[var(--primary)]/40 font-bold text-xs shadow-xs transition-all flex items-center gap-2"
                  >
                    <Check className="w-4 h-4 text-[var(--primary)]" />
                    <span>Periksa Tulisan</span>
                  </button>
                </div>

                {/* Mini Quiz Reading & Meaning inside Tab Latihan */}
                <div className="mt-5 pt-5 border-t border-[var(--border)] space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                      Uji Arti &amp; Bacaan Kanji 「{kanji.kanji}」
                    </h5>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                      {kanji.onyomi !== '-' ? `ON: ${kanji.onyomi}` : ''} {kanji.kunyomi !== '-' ? `· KUN: ${kanji.kunyomi}` : ''}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {readingQuizOptions.map((opt) => {
                      const isChosen = quizSelection === opt;
                      const isRight = opt === kanji.meaning;
                      let cls = 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--accent)]/50';
                      if (quizChecked) {
                        if (isRight) cls = 'bg-[var(--success-bg)] border-[var(--success)] text-[var(--success)]';
                        else if (isChosen) cls = 'bg-[var(--destructive-bg)] border-[var(--destructive)] text-[var(--destructive)]';
                      } else if (isChosen) {
                        cls = 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (quizChecked) return;
                            setQuizSelection(opt);
                            setQuizChecked(true);
                            const correct = opt === kanji.meaning;
                            if (correct) sound.playCorrect();
                            else sound.playIncorrect();
                            recordKanjiAttempt(kanji.id, kanji.kanji, 'reading', correct);
                          }}
                          className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition-colors cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}

            {/* TAB 4: COMPOUND WORDS (JUKUGO) */}
            {activeTab === 'jukugo' && (
              <div className="p-6 space-y-4">
                <div>
                  <h4 className="text-sm font-extrabold text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[var(--primary)]" />
                    <span>Gabungan Kanji &amp; Kata Majemuk (Jukugo)</span>
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Kombinasi kanji 「{kanji.kanji}」 dari contoh kamus dan database Jukugo ZENORA.
                  </p>
                </div>

                {relatedJukugo.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">Belum ada jukugo terhubung untuk karakter ini.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                    {relatedJukugo.map((ex, idx) => (
                      <div 
                        key={idx}
                        className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--accent)]/50 flex flex-col justify-between gap-3 transition-colors shadow-xs"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xl sm:text-2xl font-black text-[var(--text-primary)] leading-snug">
                              <FuriganaText text={ex.word} reading={ex.reading} />
                            </div>
                            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[var(--text-secondary)]">
                              <span className="font-japanese">{ex.reading}</span>
                              {ex.romaji && (
                                <span className="font-mono text-[var(--text-muted)]">· {ex.romaji}</span>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => speakJapanese(ex.word)}
                            className="p-2.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--border)] transition-colors shrink-0 cursor-pointer"
                            title="Dengarkan kata"
                            aria-label={`Dengarkan ${ex.word}`}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="pt-2.5 border-t border-[var(--border-subtle)] space-y-1 text-xs">
                          <p className="text-[var(--text-primary)] leading-relaxed">
                            <span className="font-bold text-[var(--accent)] mr-1.5">ID:</span>
                            <span>{ex.meaningId}</span>
                          </p>
                          <p className="text-[var(--text-secondary)] leading-relaxed">
                            <span className="font-bold text-[var(--text-muted)] mr-1.5">EN:</span>
                            <span>{ex.meaningEn}</span>
                          </p>
                        </div>

                        {(ex.level || ex.type) && (
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-[var(--text-muted)]">
                            {ex.level && (
                              <span className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border)]">
                                {ex.level}
                              </span>
                            )}
                            {ex.type && (
                              <span className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border)]">
                                {ex.type}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

          <PersonalNoteBox
            itemKey={`kanji-${kanji.id}`}
            label={`Catatan Pribadi Kanji 「${kanji.kanji}」`}
            placeholder="Tulis mnemonik atau trik mengingat Kanji ini..."
          />

          {/* NEXT & BACK NAVIGATION BUTTONS */}
          {onSelectKanji && (
            <ItemNavigationButtons
              currentIndex={currentIndex !== -1 ? currentIndex : 0}
              totalCount={activeKanjiList.length}
              hasPrev={hasPrev}
              hasNext={hasNext}
              onPrev={() => {
                if (prevKanji) onSelectKanji(prevKanji);
              }}
              onNext={() => {
                if (nextKanji) onSelectKanji(nextKanji);
              }}
              prevLabel={prevKanji ? `${prevKanji.kanji} (${prevKanji.meaning})` : undefined}
              nextLabel={nextKanji ? `${nextKanji.kanji} (${nextKanji.meaning})` : undefined}
              itemTypeLabel="Kanji"
            />
          )}

        </div>
      </div>
    </div>
  );
};
