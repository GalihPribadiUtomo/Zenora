import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  Volume2,
  RotateCcw,
  ArrowRight,
  Brain,
  Play,
  AlertTriangle,
} from 'lucide-react';
import { GRAMMAR_DATA, GrammarLevel, GrammarPoint } from '../data/grammarData';
import { speakJapanese, sound } from '../utils/audio';
import { enqueueSmartReviewItem } from '../utils/smartReviewService';
import { showToast } from '../utils/toastService';
import { FuriganaText } from './FuriganaText';

export type GrammarPracticeMode =
  | 'recognition'
  | 'meaning-to-pattern'
  | 'comparison'
  | 'contextual';

interface GrammarQuestion {
  id: string;
  gp: GrammarPoint;
  prompt: string;
  subPrompt?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

const GRAMMAR_MODE_META: Array<{ id: GrammarPracticeMode; title: string; desc: string }> = [
  { id: 'recognition', title: 'Grammar Recognition', desc: 'Kenali fungsi dan makna pola tata bahasa.' },
  { id: 'meaning-to-pattern', title: 'Arti → Pola', desc: 'Pilih pola grammar Jepang sesuai makna Indonesia.' },
  { id: 'comparison', title: 'Grammar Comparison', desc: 'Bedakan pola yang mirip dan pahami kesalahan umum.' },
  { id: 'contextual', title: 'Contextual Sentence', desc: 'Pahami pola grammar dari contoh kalimat nyata.' },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface GrammarPracticeCenterProps {
  onRecordResult?: (score: number, total: number) => void;
  defaultLevel?: GrammarLevel | 'ALL';
  defaultQuestionCount?: number;
}

export const GrammarPracticeCenter: React.FC<GrammarPracticeCenterProps> = ({
  onRecordResult,
  defaultLevel,
  defaultQuestionCount,
}) => {
  const [selectedMode, setSelectedMode] = useState<GrammarPracticeMode>('recognition');
  const [selectedLevel, setSelectedLevel] = useState<GrammarLevel | 'ALL'>(defaultLevel || 'ALL');
  const [questionCount, setQuestionCount] = useState<number>(defaultQuestionCount || 8);

  useEffect(() => {
    if (defaultLevel) setSelectedLevel(defaultLevel);
  }, [defaultLevel]);

  useEffect(() => {
    if (defaultQuestionCount) setQuestionCount(defaultQuestionCount);
  }, [defaultQuestionCount]);
  const [autoEnqueueWrong, setAutoEnqueueWrong] = useState<boolean>(true);

  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [questions, setQuestions] = useState<GrammarQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [attempts, setAttempts] = useState<Array<{ q: GrammarQuestion; userAns: string; isCorrect: boolean }>>([]);

  const pool = useMemo(
    () =>
      selectedLevel === 'ALL'
        ? GRAMMAR_DATA
        : GRAMMAR_DATA.filter((g) => g.level === selectedLevel),
    [selectedLevel]
  );

  const startSession = (customQs?: GrammarQuestion[]) => {
    sound.playClick();
    let qs = customQs;
    if (!qs) {
      const source = pool.length >= 4 ? pool : GRAMMAR_DATA;
      const picked = shuffle(source).slice(0, Math.min(questionCount, source.length));
      qs = picked.map((gp, idx) => {
        const dist = shuffle(source.filter((x) => x.id !== gp.id)).slice(0, 3);
        if (selectedMode === 'meaning-to-pattern') {
          return {
            id: `gp-m2p-${gp.id}-${idx}`,
            gp,
            prompt: `Manakah pola tata bahasa untuk makna "${gp.meaning}"?`,
            subPrompt: `Struktur: ${gp.structure}`,
            options: shuffle([gp.pattern, ...dist.map((d) => d.pattern)]),
            correctAnswer: gp.pattern,
            explanation: `${gp.pattern} (${gp.level}): ${gp.explanation}${gp.commonMistake ? ` Hindari: ${gp.commonMistake}` : ''}`,
          };
        }
        if (selectedMode === 'comparison' && gp.similarTo) {
          return {
            id: `gp-cmp-${gp.id}-${idx}`,
            gp,
            prompt: `Apa perbedaan utama "${gp.pattern}" dibanding "${gp.similarTo.pattern}"?`,
            subPrompt: `Makna ${gp.pattern}: ${gp.meaning}`,
            options: shuffle([
              gp.similarTo.difference,
              ...dist.map((d) => d.similarTo?.difference || d.explanation),
            ]),
            correctAnswer: gp.similarTo.difference,
            explanation: `${gp.pattern} vs ${gp.similarTo.pattern}: ${gp.similarTo.difference}`,
          };
        }
        if (selectedMode === 'contextual' && gp.examples[0]) {
          return {
            id: `gp-ctx-${gp.id}-${idx}`,
            gp,
            prompt: `Pola tata bahasa apa yang digunakan pada kalimat "${gp.examples[0].japanese}"?`,
            subPrompt: `Terjemahan: ${gp.examples[0].indonesian}`,
            options: shuffle([gp.pattern, ...dist.map((d) => d.pattern)]),
            correctAnswer: gp.pattern,
            explanation: `${gp.examples[0].japanese} menggunakan pola ${gp.pattern} (${gp.meaning}). ${gp.explanation}`,
          };
        }
        return {
          id: `gp-rec-${gp.id}-${idx}`,
          gp,
          prompt: `Apa makna dari pola tata bahasa "${gp.pattern}" (${gp.level})?`,
          subPrompt: `Struktur: ${gp.structure}`,
          options: shuffle([gp.meaning, ...dist.map((d) => d.meaning)]),
          correctAnswer: gp.meaning,
          explanation: `${gp.pattern}: ${gp.explanation} (${gp.conjugationRule})`,
        };
      });
    }

    setQuestions(qs);
    setCurrentIdx(0);
    setSelectedOpt(null);
    setIsSubmitted(false);
    setAttempts([]);
    setIsFinished(false);
    setIsActive(true);
  };

  const activeQ = questions[currentIdx];

  const handleSelect = (opt: string) => {
    if (!activeQ || isSubmitted) return;
    setSelectedOpt(opt);
    setIsSubmitted(true);
    const isCorrect = opt === activeQ.correctAnswer;
    if (isCorrect) sound.playCorrect();
    else {
      sound.playIncorrect();
      if (autoEnqueueWrong) {
        enqueueSmartReviewItem({
          sourceType: 'grammar',
          sourceId: activeQ.gp.id,
          prompt: activeQ.gp.pattern,
          reading: activeQ.gp.reading,
          meaningId: activeQ.gp.meaning,
          meaningEn: activeQ.gp.meaning,
          hint: `Struktur: ${activeQ.gp.structure}`,
          exampleJp: activeQ.gp.examples?.[0]?.japanese,
          exampleId: activeQ.gp.examples?.[0]?.indonesian,
          level: activeQ.gp.level,
        });
      }
    }
    setAttempts((prev) => [...prev, { q: activeQ, userAns: opt, isCorrect }]);
  };

  const handleNext = () => {
    sound.playClick();
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOpt(null);
      setIsSubmitted(false);
    } else {
      const correct = attempts.filter((a) => a.isCorrect).length;
      if (onRecordResult) onRecordResult(correct, attempts.length);
      setIsFinished(true);
    }
  };

  if (isActive && isFinished) {
    const correct = attempts.filter((a) => a.isCorrect).length;
    const wrong = attempts.filter((a) => !a.isCorrect);
    const acc = attempts.length > 0 ? Math.round((correct / attempts.length) * 100) : 0;

    return (
      <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase text-[var(--accent)]">Hasil Latihan Tata Bahasa</span>
            <h3 className="text-xl font-black text-[var(--text-primary)]">
              Skor {correct}/{attempts.length} ({acc}%)
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {wrong.length > 0 && (
              <button
                type="button"
                onClick={() => startSession(wrong.map((w) => w.q))}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ulangi {wrong.length} Salah
              </button>
            )}
            <button
              type="button"
              onClick={() => startSession()}
              className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              Latihan Baru
            </button>
            <button
              type="button"
              onClick={() => setIsActive(false)}
              className="px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] cursor-pointer"
            >
              Kembali
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {attempts.map((a, idx) => (
            <div
              key={`${a.q.id}-${idx}`}
              className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                a.isCorrect
                  ? 'bg-[var(--success-bg)] border-[var(--success-border)]'
                  : 'bg-[var(--destructive-bg)] border-[var(--destructive-border)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[var(--text-primary)]">
                  #{idx + 1} · {a.q.gp.pattern} ({a.q.gp.level})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    enqueueSmartReviewItem({
                      sourceType: 'grammar',
                      sourceId: a.q.gp.id,
                      prompt: a.q.gp.pattern,
                      reading: a.q.gp.reading,
                      meaningId: a.q.gp.meaning,
                      meaningEn: a.q.gp.meaning,
                      hint: `Struktur: ${a.q.gp.structure}`,
                      level: a.q.gp.level,
                    });
                    showToast(`"${a.q.gp.pattern}" masuk Smart Review`, 'success');
                  }}
                  className="px-2 py-0.5 rounded-md bg-[var(--bg-card)] border border-[var(--border)] text-[10px] font-bold text-[var(--accent)] cursor-pointer"
                >
                  + Review
                </button>
              </div>
              <p className="text-[var(--text-secondary)]">{a.q.explanation}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isActive && activeQ) {
    const pct = Math.round(((currentIdx + (isSubmitted ? 1 : 0)) / Math.max(1, questions.length)) * 100);
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold">
            JLPT {activeQ.gp.level} · {activeQ.gp.register}
          </span>
          <div className="flex items-center gap-3 text-xs font-bold text-[var(--text-secondary)]">
            <span>Soal {currentIdx + 1} / {questions.length}</span>
            <button
              type="button"
              onClick={() => setIsActive(false)}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] cursor-pointer"
            >
              Keluar
            </button>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div className="h-full bg-[var(--accent)] transition-all duration-200" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">{activeQ.prompt}</h3>
              {activeQ.subPrompt && (
                <p className="text-xs text-[var(--text-secondary)] mt-1">{activeQ.subPrompt}</p>
              )}
            </div>
            {activeQ.gp.examples[0] && (
              <button
                type="button"
                onClick={() => speakJapanese(activeQ.gp.examples[0].japanese)}
                className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--accent)] cursor-pointer shrink-0"
                title="Dengarkan contoh kalimat"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {activeQ.options.map((opt) => {
              const isSel = selectedOpt === opt;
              const isRight = opt === activeQ.correctAnswer;
              let cls = 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--accent)]';
              if (isSubmitted) {
                if (isRight) cls = 'bg-[var(--success-bg)] border-[var(--success)] text-[var(--success)]';
                else if (isSel) cls = 'bg-[var(--destructive-bg)] border-[var(--danger)] text-[var(--danger)]';
                else cls = 'bg-[var(--bg-elevated)] border-[var(--border)] opacity-60';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => handleSelect(opt)}
                  className={`p-3.5 rounded-xl border text-xs sm:text-sm font-bold text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {isSubmitted && (
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2">
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{activeQ.explanation}</p>
              {activeQ.gp.examples[0] && (
                <p className="text-xs font-bold text-[var(--text-primary)] japanese-text">
                  Contoh: <FuriganaText text={activeQ.gp.examples[0].japanese} /> — {activeQ.gp.examples[0].indonesian}
                </p>
              )}
              {activeQ.gp.commonMistake && (
                <p className="text-[11px] text-[var(--warning)] flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{activeQ.gp.commonMistake}</span>
                </p>
              )}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{currentIdx + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Hasil'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
        <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
          Priority 3 · Tata Bahasa N5–N1
        </span>
        <h2 className="text-lg font-black text-[var(--text-primary)] mt-1 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[var(--accent)]" />
          <span>Grammar Practice Center ({GRAMMAR_DATA.length} Pola)</span>
        </h2>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Uji pemahaman struktur kalimat, perbandingan pola mirip, dan identifikasi kesalahan umum.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {GRAMMAR_MODE_META.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              sound.playClick();
              setSelectedMode(m.id);
            }}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              selectedMode === m.id
                ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                : 'bg-[var(--bg-card)] border-[var(--border)] hover:border-[var(--accent)]/50'
            }`}
          >
            <p className="text-xs font-black text-[var(--text-primary)]">{m.title}</p>
            <p className="text-[11px] text-[var(--text-secondary)] mt-1">{m.desc}</p>
          </button>
        ))}
      </div>

      <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value as GrammarLevel | 'ALL')}
            className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
          >
            <option value="ALL">Semua Level (N5–N1)</option>
            <option value="N5">JLPT N5</option>
            <option value="N4">JLPT N4</option>
            <option value="N3">JLPT N3</option>
            <option value="N2">JLPT N2</option>
            <option value="N1">JLPT N1</option>
          </select>
          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
          >
            <option value={5}>5 Soal</option>
            <option value={8}>8 Soal</option>
            <option value={12}>12 Soal</option>
          </select>
          <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={autoEnqueueWrong}
              onChange={(e) => setAutoEnqueueWrong(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            <Brain className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Auto ke Smart Review jika salah</span>
          </label>
        </div>

        <button
          type="button"
          onClick={() => startSession()}
          className="py-2.5 px-5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 flex items-center gap-2 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Mulai Latihan Grammar</span>
        </button>
      </div>
    </div>
  );
};
