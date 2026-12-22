import React, { useState, useEffect, useRef } from 'react';
import {
  CheckSquare,
  Shuffle,
  Edit3,
  AlignLeft,
  PenTool,
  Headphones,
  BookOpen,
  Mic,
  Layers,
  Hash,
  FileText,
  Languages,
  AlertCircle,
  MessageSquare,
  RefreshCw,
  Clock,
  RotateCcw,
  Award,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Volume2,
  Sparkles,
  ChevronLeft,
  Flame,
  Eraser,
  Play,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  ExerciseMode, 
  ExerciseQuestion, 
  KotobaItem, 
  KanjiItem,
  ChapterLesson
} from '../types';
import { speakJapanese, sound } from '../utils/audio';
import { 
  EXERCISE_MODES_LIST, 
  generateExerciseQuestions, 
  recordMistake, 
  resolveMistake,
  ExerciseModeMeta 
} from '../utils/exerciseGenerator';
import { FuriganaText } from './FuriganaText';

interface ChapterExerciseSectionProps {
  bab: number;
  lesson: ChapterLesson | null;
  chapterWords: KotobaItem[];
  chapterKanji: KanjiItem[];
  onFinishExercise?: (score: number, total: number, mode: ExerciseMode) => void;
}

// Icon mapper for dynamic mode list
const ICON_COMPONENTS: Record<string, React.FC<{ className?: string }>> = {
  CheckSquare,
  Shuffle,
  Edit3,
  AlignLeft,
  PenTool,
  Headphones,
  BookOpen,
  Mic,
  Layers,
  Hash,
  FileText,
  Languages,
  AlertCircle,
  MessageSquare,
  RefreshCw,
  Clock,
  RotateCcw,
  Award
};

  const getCategoryMeta = (category: string) => {
  switch (category) {
    case 'Dasar':
      return {
        badgeBg: 'bg-gradient-to-br from-[var(--primary-deep)] to-[#55BDD2]',
        badgeShadow: 'shadow-[0_4px_14px_rgba(85,189,210,0.3)]',
        badgeBorder: 'border-[var(--secondary)]/35',
        pillBg: 'bg-[#55BDD2]/15 text-[var(--primary-deep)] border-[#55BDD2]/35',
        pillIcon: Sparkles,
        hoverBorder: 'hover:border-[#55BDD2]/60'
      };
    case 'Tata Bahasa':
      return {
        badgeBg: 'bg-gradient-to-br from-[var(--primary-deep)] to-[var(--primary)]',
        badgeShadow: 'shadow-[0_4px_14px_rgba(57,120,214,0.3)]',
        badgeBorder: 'border-[var(--secondary)]/35',
        pillBg: 'bg-[var(--primary)]/15 text-[var(--primary)] border-[var(--primary)]/30',
        pillIcon: BookOpen,
        hoverBorder: 'hover:border-[var(--primary)]/60'
      };
    case 'Keterampilan':
      return {
        badgeBg: 'bg-gradient-to-br from-[var(--success)] to-[var(--accent)]',
        badgeShadow: 'shadow-[0_4px_14px_rgba(39,185,154,0.3)]',
        badgeBorder: 'border-[var(--success)]/35',
        pillBg: 'bg-[var(--success)]/15 text-[var(--success)] border-[var(--success)]/30',
        pillIcon: PenTool,
        hoverBorder: 'hover:border-[var(--success)]/60'
      };
    case 'Ujian & Review':
    default:
      return {
        badgeBg: 'bg-gradient-to-br from-[var(--warning)] to-[var(--destructive)]',
        badgeShadow: 'shadow-[0_4px_14px_rgba(233,180,94,0.3)]',
        badgeBorder: 'border-[var(--warning)]/35',
        pillBg: 'bg-[var(--warning)]/15 text-[#C48B28] border-[var(--warning)]/35',
        pillIcon: Award,
        hoverBorder: 'hover:border-[var(--warning)]/60'
      };
  }
};

export const ChapterExerciseSection: React.FC<ChapterExerciseSectionProps> = ({
  bab,
  lesson,
  chapterWords,
  chapterKanji,
  onFinishExercise
}) => {
  // Category filter in exercise hub
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  // Active quiz state
  const [activeMode, setActiveMode] = useState<ExerciseMode | null>(null);
  const [questions, setQuestions] = useState<ExerciseQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Timed exam timer
  const [timeLeft, setTimeLeft] = useState<number>(15);
  const timerRef = useRef<any>(null);

  // Sentence arrangement state
  const [userArrangedTokens, setUserArrangedTokens] = useState<string[]>([]);

  // Matching game state
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);

  // Writing canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Speaking state
  const [isSpeakingActive, setIsSpeakingActive] = useState(false);

  // Answer Review state (Pembahasan Soal setelah selesai)
  const [answerHistory, setAnswerHistory] = useState<Array<{
    question: ExerciseQuestion;
    userAnswer: string;
    isCorrect: boolean;
  }>>([]);
  const [showAnswerReview, setShowAnswerReview] = useState(false);

  // Start selected mode
  const handleStartMode = (mode: ExerciseMode) => {
    sound.playClick();
    const generated = generateExerciseQuestions(mode, bab, lesson, chapterWords, chapterKanji, 10);
    setQuestions(generated);
    setActiveMode(mode);
    setCurrentIdx(0);
    setScore(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setIsFinished(false);
    setUserArrangedTokens([]);
    setMatchedPairs([]);
    setSelectedLeft(null);
    setAnswerHistory([]);
    setShowAnswerReview(false);

    if (generated[0]?.timeLimitSeconds) {
      setTimeLeft(generated[0].timeLimitSeconds);
    }
  };

  // Return cleanly to the 18-mode selection grid without losing saved results
  const handleExitToModeSelector = () => {
    sound.playClick();
    if (timerRef.current) clearInterval(timerRef.current);
    setIsFinished(false);
    setActiveMode(null);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setUserArrangedTokens([]);
    setMatchedPairs([]);
    setSelectedLeft(null);
  };

  // Timer countdown for timed-exam & final-exam
  useEffect(() => {
    if (!activeMode || isFinished || isAnswerSubmitted) return;
    const currentQ = questions[currentIdx];
    if (!currentQ?.timeLimitSeconds) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleTimeExpired();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeMode, currentIdx, isFinished, isAnswerSubmitted, questions]);

  const handleTimeExpired = () => {
    if (isAnswerSubmitted) return;
    sound.playIncorrect();
    setIsAnswerSubmitted(true);
    const currentQ = questions[currentIdx];
    if (currentQ) {
      recordMistake(currentQ);
      setAnswerHistory((prev) => [...prev, { question: currentQ, userAnswer: '(Waktu habis)', isCorrect: false }]);
    }
  };

  // Check Multiple Choice / Test Answer
  const handleSelectOption = (option: string) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(option);
    setIsAnswerSubmitted(true);

    const currentQ = questions[currentIdx];
    const isCorrect = option === currentQ.correctAnswer;

    if (isCorrect) {
      sound.playCorrect();
      setScore((prev) => prev + 1);
      resolveMistake(currentQ.id);
    } else {
      sound.playIncorrect();
      recordMistake(currentQ);
    }
    setAnswerHistory((prev) => [...prev, { question: currentQ, userAnswer: option, isCorrect }]);
  };

  // Sentence Arrangement: click token
  const handleTokenClick = (token: string, fromUserList: boolean) => {
    sound.playClick();
    if (fromUserList) {
      setUserArrangedTokens((prev) => prev.filter((_, i) => i !== prev.lastIndexOf(token)));
    } else {
      setUserArrangedTokens((prev) => [...prev, token]);
    }
  };

  // Sentence Arrangement: submit
  const handleCheckArrangement = () => {
    if (isAnswerSubmitted) return;
    setIsAnswerSubmitted(true);
    const currentQ = questions[currentIdx];
    const userString = userArrangedTokens.join(' ').trim();
    const correctString = currentQ.correctAnswer.trim();

    const isCorrect = userString === correctString;
    if (isCorrect) {
      sound.playCorrect();
      setScore((prev) => prev + 1);
      resolveMistake(currentQ.id);
    } else {
      sound.playIncorrect();
      recordMistake(currentQ);
    }
    setAnswerHistory((prev) => [...prev, { question: currentQ, userAnswer: userString || '(Kosong)', isCorrect }]);
  };

  // Matching: match click
  const handleMatchClick = (side: 'left' | 'right', id: string) => {
    sound.playClick();
    if (side === 'left') {
      setSelectedLeft(id);
    } else if (side === 'right' && selectedLeft) {
      if (selectedLeft === id) {
        // Correct pair!
        sound.playCorrect();
        setMatchedPairs((prev) => [...prev, id]);
        setSelectedLeft(null);

        const currentQ = questions[currentIdx];
        if (currentQ.matchingPairs && matchedPairs.length + 1 >= currentQ.matchingPairs.length) {
          setIsAnswerSubmitted(true);
          setScore((prev) => prev + 1);
          setAnswerHistory((prev) => [...prev, { question: currentQ, userAnswer: 'Semua pasangan cocok', isCorrect: true }]);
        }
      } else {
        // Wrong pair
        sound.playIncorrect();
        setSelectedLeft(null);
      }
    }
  };

  // Next Question
  const handleNextQuestion = () => {
    sound.playClick();
    if (currentIdx + 1 < questions.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
      setUserArrangedTokens([]);
      setMatchedPairs([]);
      setSelectedLeft(null);

      const nextQ = questions[nextIdx];
      if (nextQ?.timeLimitSeconds) {
        setTimeLeft(nextQ.timeLimitSeconds);
      }
      clearCanvas();
    } else {
      // Quiz Finished!
      setIsFinished(true);
      sound.playFanfare();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      if (onFinishExercise && activeMode) {
        onFinishExercise(score, questions.length, activeMode);
      }
    }
  };

  // Canvas drawing handlers for Writing Practice
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'var(--accent)';
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Filter modes by category
  const categories = ['Semua', 'Dasar', 'Tata Bahasa', 'Keterampilan', 'Ujian & Review'];
  const filteredModes = EXERCISE_MODES_LIST.filter(m => {
    if (selectedCategory === 'Semua') return true;
    return m.category === selectedCategory;
  });

  // Current question & mode metadata helper
  const currentQ = questions[currentIdx];
  const activeModeMeta = EXERCISE_MODES_LIST.find((m) => m.id === activeMode);

  // ─────────────────────────────────────────────────────────────
  // RENDER: FINISHED RESULTS SCREEN
  // ─────────────────────────────────────────────────────────────
  if (isFinished) {
    const pct = Math.round((score / Math.max(1, questions.length)) * 100);
    const isPassed = pct >= 70;

    return (
      <div className="p-6 sm:p-10 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-center text-[var(--text-primary)] space-y-6 shadow-[var(--card-shadow)]">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-tr from-[var(--primary-deep)] to-[#55BDD2] p-0.5 shadow-[0_8px_24px_rgba(40,102,181,0.28)] flex items-center justify-center">
          <Award className="w-10 h-10 text-white animate-bounce" />
        </div>

        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-[var(--primary)] font-black">
            Latihan Selesai · Bab {bab}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black mt-1 font-['Manrope'] text-[var(--text-primary)]">
            {isPassed ? 'Luar Biasa! お疲れ様でした！' : 'Tetap Semangat! 頑張ってください！'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto mt-2">
            Anda telah menyelesaikan latihan <span className="text-[var(--primary)] font-bold">{activeModeMeta?.name || activeMode}</span> untuk materi Bab {bab}.
          </p>
        </div>

        {/* Score Ring / Card */}
        <div className="inline-block p-6 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)]">
          <span className="text-5xl sm:text-6xl font-black font-['Manrope'] bg-gradient-to-r from-[var(--primary-deep)] via-[var(--primary)] to-[var(--secondary-accent)] bg-clip-text text-transparent">
            {pct}%
          </span>
          <div className="text-xs font-semibold text-[var(--text-muted)] mt-2">
            Benar <span className="text-[var(--primary)] font-bold">{score}</span> dari <span className="text-[var(--text-primary)] font-bold">{questions.length}</span> soal
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <button
            type="button"
            onClick={() => handleStartMode(activeMode!)}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[var(--primary-deep)] to-[var(--accent)] hover:brightness-110 text-white font-bold text-sm shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-white" />
            <span>Ulangi Mode Ini</span>
          </button>

          <button
            type="button"
            onClick={handleExitToModeSelector}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--bg-elevated)] hover:bg-[var(--primary)]/10 text-[var(--text-primary)] font-bold text-sm border border-[var(--border)] hover:border-[var(--primary)]/45 transition-all active:scale-95 cursor-pointer"
          >
            <Layers className="w-4 h-4 text-[var(--primary)]" />
            <span>Pilih Mode Latihan Lain</span>
          </button>

          {answerHistory.length > 0 && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setShowAnswerReview((prev) => !prev);
              }}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--bg-elevated)] hover:bg-[var(--primary)]/10 text-[var(--primary)] font-bold text-sm border border-[var(--border)] transition-all active:scale-95 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>{showAnswerReview ? 'Tutup Pembahasan' : `Lihat Pembahasan (${answerHistory.length})`}</span>
            </button>
          )}
        </div>

        {/* Pembahasan Soal Panel */}
        {showAnswerReview && answerHistory.length > 0 && (
          <div className="mt-6 pt-6 border-t border-[var(--border)] text-left space-y-3 max-h-[420px] overflow-y-auto pr-1">
            <h3 className="text-sm font-black text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--primary)]" />
              <span>Pembahasan Jawaban ({answerHistory.filter((a) => a.isCorrect).length}/{answerHistory.length} Benar)</span>
            </h3>
            {answerHistory.map((item, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl border space-y-2 ${
                  item.isCorrect
                    ? 'bg-[var(--success)]/10 border-[var(--success)]/30'
                    : 'bg-[var(--destructive)]/10 border-[var(--destructive)]/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-bold text-[var(--text-muted)]">Soal #{idx + 1}</span>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        item.isCorrect ? 'bg-[var(--success)]/20 text-[var(--success)]' : 'bg-[var(--destructive)]/20 text-[var(--destructive)]'
                      }`}>
                        {item.isCorrect ? 'Benar' : 'Salah'}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[var(--text-primary)] japanese-text">
                      <FuriganaText text={item.question.japaneseText || item.question.question} />
                    </p>
                  </div>
                  {(item.question.audioText || item.question.japaneseText || item.question.correctAnswer) && (
                    <button
                      type="button"
                      onClick={() => speakJapanese(item.question.audioText || item.question.japaneseText || item.question.correctAnswer)}
                      className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-[var(--primary)] shrink-0 cursor-pointer"
                      title="Dengarkan audio"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border)]">
                    <span className="text-[10px] text-[var(--text-muted)] block">Jawaban Anda</span>
                    <span className={`font-bold ${item.isCorrect ? 'text-[var(--success)]' : 'text-[var(--destructive)]'}`}>
                      {item.userAnswer}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border)]">
                    <span className="text-[10px] text-[var(--text-muted)] block">Jawaban Benar</span>
                    <span className="font-bold text-[var(--success)]">{item.question.correctAnswer}</span>
                  </div>
                </div>

                {item.question.explanation && (
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {item.question.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER: ACTIVE EXERCISE SESSION
  // ─────────────────────────────────────────────────────────────
  if (activeMode && currentQ) {
    return (
      <div className="space-y-6 text-left">
        {/* Top Bar Navigation */}
        <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--primary)]/25 shadow-xs">
          <button
            type="button"
            onClick={handleExitToModeSelector}
            className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-[var(--primary)]" />
            <span>Keluar Latihan</span>
          </button>

          {/* Progress */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold text-[var(--primary)]">
              Soal {currentIdx + 1} / {questions.length}
            </span>
            <div className="w-24 sm:w-36 h-2 rounded-full bg-[var(--bg-sidebar)] border border-[var(--primary)]/20 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[var(--bg-elevated)] to-[var(--primary)] rounded-full transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Timer if applicable */}
          {currentQ.timeLimitSeconds ? (
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono font-bold border ${
              timeLeft <= 5 
                ? 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse' 
                : 'bg-[var(--bg-sidebar)] text-[var(--primary)] border-[var(--primary)]/30'
            }`}>
              <Clock className="w-3.5 h-3.5" />
              <span>{timeLeft}s</span>
            </div>
          ) : (
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              Skor: <span className="text-[var(--primary)] font-bold">{score}</span>
            </div>
          )}
        </div>

        {/* Question Card Box */}
        <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[var(--bg-sidebar)] via-[var(--bg-surface)] to-[var(--bg-elevated)] border border-[var(--primary)]/25 shadow-xl space-y-6">
          {/* Header Info */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--primary)]/30 text-[var(--primary)] text-xs font-bold font-mono">
              <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>{currentQ.title}</span>
            </div>

            {currentQ.audioText && (
              <button
                onClick={() => {
                  sound.playClick();
                  speakJapanese(currentQ.audioText!);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-sidebar)]/80 hover:bg-[var(--bg-elevated)] text-[var(--primary)] text-xs font-bold border border-[var(--primary)]/30 transition-colors"
                title="Dengarkan Audio"
              >
                <Volume2 className="w-4 h-4" />
                <span>Audio</span>
              </button>
            )}
          </div>

          {/* Instruction */}
          <p className="text-sm font-semibold text-[var(--text-muted)]">
            {currentQ.instruction}
          </p>

          {/* Reading Passage if Dokkai */}
          {currentQ.readingPassage && (
            <div className="p-4 rounded-2xl bg-[var(--bg-sidebar)]/90 border border-[var(--primary)]/20 whitespace-pre-line text-sm text-[var(--text-primary)] leading-relaxed font-sans">
              <FuriganaText text={currentQ.readingPassage} />
            </div>
          )}

          {/* Question Main Highlight */}
          <div className="text-center py-4 px-2">
            <h3 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] font-['Manrope'] tracking-wide leading-loose">
              <FuriganaText text={currentQ.question} reading={currentQ.reading} />
            </h3>
            {currentQ.reading && (
              <p className="text-xs sm:text-sm font-mono text-[var(--primary)] mt-1">
                {currentQ.reading}
              </p>
            )}
          </div>

          {/* ── QUESTION BODY BY MODE ── */}

          {/* A. SENTENCE ARRANGEMENT */}
          {currentQ.mode === 'sentence-arrange' && (
            <div className="space-y-4">
              {/* Target Drop Zone */}
              <div className="min-h-[56px] p-3 rounded-2xl bg-[var(--bg-sidebar)]/60 border-2 border-dashed border-[var(--primary)]/30 flex flex-wrap items-center gap-2">
                {userArrangedTokens.length === 0 ? (
                  <span className="text-xs text-[var(--text-muted)] italic px-2">
                    Klik potongan kata di bawah untuk menyusun kalimat...
                  </span>
                ) : (
                  userArrangedTokens.map((tok, i) => (
                    <button
                      key={i}
                      onClick={() => handleTokenClick(tok, true)}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 text-sm font-bold shadow-xs hover:opacity-80 transition-opacity"
                    >
                      {tok} ✕
                    </button>
                  ))
                )}
              </div>

              {/* Source Tokens */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                {currentQ.sentenceTokens?.map((tok, i) => (
                  <button
                    key={i}
                    onClick={() => handleTokenClick(tok, false)}
                    className="px-4 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--primary)]/25 text-sm font-bold transition-all shadow-xs"
                  >
                    {tok}
                  </button>
                ))}
              </div>

              {!isAnswerSubmitted && (
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleCheckArrangement}
                    disabled={userArrangedTokens.length === 0}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] hover:brightness-110 disabled:opacity-50 text-[var(--text-primary)] border border-[var(--primary)]/40 font-bold text-xs shadow-md transition-all"
                  >
                    Periksa Susunan
                  </button>
                </div>
              )}
            </div>
          )}

          {/* B. MATCHING GAME */}
          {currentQ.mode === 'matching' && currentQ.matchingPairs && (
            <div className="grid grid-cols-2 gap-4">
              {/* Left Column (Japanese) */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[var(--primary)] uppercase block mb-1">
                  Bahasa Jepang
                </span>
                {currentQ.matchingPairs.map((p) => {
                  const isMatched = matchedPairs.includes(p.id);
                  const isSelected = selectedLeft === p.id;
                  return (
                    <button
                      key={p.id}
                      disabled={isMatched}
                      onClick={() => handleMatchClick('left', p.id)}
                      className={`w-full p-3 rounded-xl text-xs sm:text-sm font-bold text-left transition-all ${
                        isMatched
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 opacity-60'
                          : isSelected
                          ? 'bg-[var(--bg-elevated)] border-[var(--primary)] text-[var(--text-primary)] shadow-sm'
                          : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--primary)]/20'
                      }`}
                    >
                      {p.left}
                    </button>
                  );
                })}
              </div>

              {/* Right Column (Indonesian) */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[var(--primary)] uppercase block mb-1">
                  Arti Indonesia
                </span>
                {currentQ.matchingPairs
                  .slice()
                  .reverse()
                  .map((p) => {
                    const isMatched = matchedPairs.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        disabled={isMatched}
                        onClick={() => handleMatchClick('right', p.id)}
                        className={`w-full p-3 rounded-xl text-xs sm:text-sm font-bold text-left transition-all ${
                          isMatched
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 opacity-60'
                            : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--primary)]/20'
                        }`}
                      >
                        {p.right}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {/* C. WRITING PRACTICE CANVAS */}
          {currentQ.mode === 'writing-practice' && (
            <div className="space-y-4 flex flex-col items-center">
              <div className="relative w-64 h-64 rounded-2xl bg-[var(--bg-sidebar)] border-2 border-[var(--primary)]/30 shadow-inner overflow-hidden">
                {/* Background watermark of the character */}
                <div className="absolute inset-0 flex items-center justify-center text-7xl font-black text-[var(--text-primary)]/5 pointer-events-none select-none font-sans">
                  {currentQ.targetWritingChar}
                </div>
                {/* Center cross guide lines */}
                <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[var(--primary)]/15 pointer-events-none" />
                <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-[var(--primary)]/15 pointer-events-none" />

                <canvas
                  ref={canvasRef}
                  width={256}
                  height={256}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-full cursor-crosshair touch-none"
                />
              </div>

              {/* Canvas controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={clearCanvas}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] text-xs font-bold border border-[var(--primary)]/25"
                >
                  <Eraser className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>Hapus Kanvas</span>
                </button>
                <button
                  onClick={() => {
                    sound.playCorrect();
                    setIsAnswerSubmitted(true);
                    setScore((prev) => prev + 1);
                  }}
                  disabled={isAnswerSubmitted}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 text-xs font-bold shadow-md hover:brightness-110"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>Selesai Menulis</span>
                </button>
              </div>
            </div>
          )}

          {/* D. SPEAKING / KAIWA INTERACTIVE PRACTICE */}
          {currentQ.mode === 'speaking' && (
            <div className="space-y-4 text-center">
              <div className="p-4 rounded-2xl bg-[var(--bg-sidebar)]/80 border border-[var(--primary)]/25">
                <span className="text-xs font-mono text-[var(--primary)] block mb-1">
                  Tokoh: {currentQ.speaker || 'Penutur'}
                </span>
                <p className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
                  {currentQ.question}
                </p>
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => {
                    sound.playClick();
                    speakJapanese(currentQ.question);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-surface)] text-[var(--primary)] text-xs font-bold border border-[var(--primary)]/30 hover:bg-[var(--bg-elevated)]"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Dengarkan Intonasi Asli</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    setIsSpeakingActive(!isSpeakingActive);
                    if (!isAnswerSubmitted) {
                      setTimeout(() => {
                        sound.playCorrect();
                        setIsAnswerSubmitted(true);
                        setScore((prev) => prev + 1);
                      }, 1500);
                    }
                  }}
                  className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                    isSpeakingActive
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-md'
                  }`}
                >
                  <Mic className="w-4 h-4 text-[var(--primary)]" />
                  <span>{isSpeakingActive ? 'Mendengarkan Suara...' : 'Latih Ucapkan'}</span>
                </button>
              </div>
            </div>
          )}

          {/* E. MULTIPLE CHOICE / OPTIONS GRID (For 14 other modes) */}
          {currentQ.options && currentQ.options.length > 0 && currentQ.mode !== 'sentence-arrange' && currentQ.mode !== 'matching' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {currentQ.options.map((opt, i) => {
                const isSelected = selectedOption === opt;
                const isCorrect = opt === currentQ.correctAnswer;
                let btnStyle = 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--primary)]/20 hover:border-[var(--primary)]/50';

                if (isAnswerSubmitted) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-500/20 text-emerald-400 border-emerald-500 shadow-sm';
                  } else if (isSelected) {
                    btnStyle = 'bg-red-500/20 text-red-300 border-red-500';
                  } else {
                    btnStyle = 'bg-[var(--bg-surface)]/40 text-[var(--text-muted)]/40 border-transparent';
                  }
                }

                return (
                  <button
                    key={i}
                    disabled={isAnswerSubmitted}
                    onClick={() => handleSelectOption(opt)}
                    className={`p-4 rounded-2xl border text-left text-xs sm:text-sm font-bold transition-all flex items-center justify-between gap-3 active:scale-[0.98] ${btnStyle}`}
                  >
                    <div className="flex-1 leading-relaxed">
                      <FuriganaText text={opt} />
                    </div>
                    {isAnswerSubmitted && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    {isAnswerSubmitted && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Explanation Box on Submit */}
          {isAnswerSubmitted && currentQ.explanation && (
            <div className="p-4 rounded-2xl bg-[var(--bg-sidebar)]/90 border border-[var(--primary)]/25 text-xs sm:text-sm text-[var(--text-primary)]/90 space-y-1">
              <span className="font-bold text-[var(--primary)] block">Pembahasan:</span>
              <div className="leading-relaxed">
                <FuriganaText text={currentQ.explanation} />
              </div>
            </div>
          )}

          {/* Next Button */}
          {isAnswerSubmitted && (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleNextQuestion}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] hover:brightness-110 text-[var(--text-primary)] border border-[var(--primary)]/40 font-black text-sm shadow-sm transition-all active:scale-95"
              >
                <span>{currentIdx + 1 === questions.length ? 'Lihat Hasil Akhir' : 'Soal Selanjutnya'}</span>
                <ArrowRight className="w-4 h-4 text-[var(--primary)]" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER: EXERCISE HUB (Grid 18 Modes for this Chapter)
  // ─────────────────────────────────────────────────────────────
  const primaryStartMode = filteredModes[0]?.id ?? 'multiple-choice';

  return (
    <div className="space-y-6 text-left">
      {/* Main Practice Hero Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-6 sm:p-8 shadow-[var(--card-shadow)]">
        {/* Right-side Japanese Illustration (Mount Fuji, Pagoda, Sakura) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[52%] opacity-75"
          style={{
            backgroundImage: 'url(/assets/homepage/zenora-hero-japan.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'right center',
            maskImage: 'linear-gradient(to left, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 45%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 45%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--bg-surface)] via-[var(--bg-surface)]/90 md:via-[var(--bg-surface)]/75 to-transparent"
        />

        <div className="relative z-10 max-w-2xl space-y-5">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-elevated)]/90 border border-[var(--border)] text-[var(--text-secondary)] text-[11px] font-bold uppercase tracking-wider font-mono">
              <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>PUSAT LATIHAN INTERAKTIF · 第{bab}課</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight font-['Manrope']">
              18 Mode Latihan &amp; Ujian Bab {bab}
            </h2>

            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-xl">
              Uji dan kuasai kosakata, pola kalimat, kanji, pendengaran, terjemahan, dan percakapan Bab {bab} dengan 18 format latihan interaktif.
            </p>
          </div>

          {/* Primary CTA + Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleStartMode(primaryStartMode)}
              className="px-5 py-2.5 rounded-full bg-[var(--accent)] hover:brightness-110 text-[#10151C] font-bold text-xs sm:text-sm shadow-sm transition-all inline-flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Mulai Latihan</span>
            </button>

            {categories
              .filter((cat) => cat !== 'Semua')
              .map((cat) => {
                const getFilterIcon = () => {
                  if (cat === 'Dasar') return Sparkles;
                  if (cat === 'Tata Bahasa') return BookOpen;
                  if (cat === 'Keterampilan') return Headphones;
                  return Award;
                };
                const FilterIcon = getFilterIcon();
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setSelectedCategory(isSelected ? 'Semua' : cat);
                    }}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer border ${
                      isSelected
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/50'
                        : 'bg-[var(--bg-elevated)]/85 hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border)]'
                    }`}
                  >
                    <FilterIcon className="w-3.5 h-3.5" />
                    <span>{cat}</span>
                  </button>
                );
              })}

            {selectedCategory !== 'Semua' && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedCategory('Semua');
                }}
                className="px-3 py-2 rounded-full text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid 18 Modes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredModes.map((meta) => {
          const IconComp = ICON_COMPONENTS[meta.icon] || Sparkles;

          return (
            <button
              key={meta.id}
              type="button"
              onClick={() => handleStartMode(meta.id)}
              className="group text-left rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]/85 border border-[var(--border)] hover:border-[var(--accent)]/50 p-5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 shadow-[var(--card-shadow)] flex flex-col justify-between h-full"
            >
              <div className="w-full">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 flex items-center justify-center text-[var(--accent)] group-hover:scale-105 transition-transform">
                    <IconComp className="w-5 h-5 stroke-[2]" />
                  </div>

                  <span className="px-3.5 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] group-hover:bg-[var(--accent)] group-hover:text-[#10151C] group-hover:border-[var(--accent)] transition-colors">
                    Mulai
                  </span>
                </div>

                <h3 className="text-base font-bold text-[var(--text-primary)] font-['Manrope'] leading-snug">
                  {meta.name}
                </h3>

                <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed line-clamp-2">
                  {meta.description}
                </p>
              </div>

              <div className="w-full mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span className="font-medium truncate">{meta.category}</span>
                <span className="font-mono shrink-0">10 Soal</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
