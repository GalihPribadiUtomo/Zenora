import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  Volume2,
  RotateCcw,
  ArrowRight,
  Brain,
  SlidersHorizontal,
  Play,
  Clock,
  Headphones,
  Layers,
} from 'lucide-react';
import { KOTOBA_DATA } from '../data/kotobaData';
import { JLPT_ADVANCED_VOCAB } from '../data/jlptN3toN1Data';
import { speakJapanese, sound } from '../utils/audio';
import { enqueueSmartReviewItem } from '../utils/smartReviewService';
import { showToast } from '../utils/toastService';
import { FuriganaText } from './FuriganaText';
import type { JLPTLevel } from '../types';

export type VocabPracticeMode =
  | 'jp-to-id'
  | 'id-to-jp'
  | 'reading'
  | 'word-completion'
  | 'listening'
  | 'context'
  | 'flashcard';

interface VocabEntry {
  id: string;
  word: string;
  kana: string;
  romaji: string;
  meaningId: string;
  level: JLPTLevel;
  theme: string;
  exampleJp?: string;
  exampleId?: string;
}

interface VocabQuestion {
  id: string;
  entry: VocabEntry;
  mode: VocabPracticeMode;
  prompt: string;
  subPrompt?: string;
  displayWord?: string;
  audioText?: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

const VOCAB_MODE_META: Array<{ id: VocabPracticeMode; title: string; desc: string }> = [
  { id: 'jp-to-id', title: 'JP → Indonesia', desc: 'Lihat kata Jepang dan pilih arti bahasa Indonesia.' },
  { id: 'id-to-jp', title: 'Indonesia → JP', desc: 'Pilih padanan kosakata bahasa Jepang yang tepat.' },
  { id: 'reading', title: 'Reading Recognition', desc: 'Kenali bacaan Hiragana dari kosakata ber-Kanji.' },
  { id: 'word-completion', title: 'Word Completion', desc: 'Lengkapi suku kata yang hilang pada kosakata.' },
  { id: 'listening', title: 'Listening Vocab', desc: 'Dengarkan pelafalan audio dan pilih arti yang benar.' },
  { id: 'context', title: 'Sentence Context', desc: 'Pahami penggunaan kosakata dalam contoh kalimat.' },
  { id: 'flashcard', title: 'Flashcard Recall', desc: 'Kartu aktif balik-jawab untuk mengingat cepat.' },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface VocabularyPracticeCenterProps {
  onRecordResult?: (score: number, total: number) => void;
  defaultLevel?: JLPTLevel | 'ALL';
  defaultQuestionCount?: number;
}

export const VocabularyPracticeCenter: React.FC<VocabularyPracticeCenterProps> = ({
  onRecordResult,
  defaultLevel,
  defaultQuestionCount,
}) => {
  const [selectedMode, setSelectedMode] = useState<VocabPracticeMode>('jp-to-id');
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel | 'ALL'>(defaultLevel || 'N5');
  const [selectedTheme, setSelectedTheme] = useState<string>('ALL');
  const [questionCount, setQuestionCount] = useState<number>(defaultQuestionCount || 10);

  useEffect(() => {
    if (defaultLevel) setSelectedLevel(defaultLevel);
  }, [defaultLevel]);

  useEffect(() => {
    if (defaultQuestionCount) setQuestionCount(defaultQuestionCount);
  }, [defaultQuestionCount]);
  const [autoEnqueueWrong, setAutoEnqueueWrong] = useState<boolean>(true);

  const allVocab: VocabEntry[] = useMemo(() => {
    const base: VocabEntry[] = KOTOBA_DATA.map((w) => ({
      id: String(w.id),
      word: w.kanji || w.kana,
      kana: w.kana,
      romaji: w.romaji,
      meaningId: w.arti,
      level: w.bab <= 25 ? 'N5' : 'N4',
      theme: w.kategori,
      exampleJp: w.sentences?.[0]?.sentence,
      exampleId: w.sentences?.[0]?.indonesian,
    }));
    const adv: VocabEntry[] = JLPT_ADVANCED_VOCAB.map((v) => ({
      id: v.id,
      word: v.kanji || v.word,
      kana: v.hiragana,
      romaji: v.romaji,
      meaningId: v.meaningId,
      level: v.level,
      theme: v.theme,
      exampleJp: v.exampleJp,
      exampleId: v.exampleId,
    }));
    return [...base, ...adv];
  }, []);

  const themes = useMemo(() => {
    const set = new Set(allVocab.map((v) => v.theme).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [allVocab]);

  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [questions, setQuestions] = useState<VocabQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [attempts, setAttempts] = useState<Array<{ q: VocabQuestion; userAns: string; isCorrect: boolean }>>([]);
  const [startMs, setStartMs] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const startSession = (customQs?: VocabQuestion[]) => {
    sound.playClick();
    let qs = customQs;
    if (!qs) {
      let pool = allVocab.filter(
        (v) =>
          (selectedLevel === 'ALL' || v.level === selectedLevel) &&
          (selectedTheme === 'ALL' || v.theme === selectedTheme)
      );
      if (pool.length < 4) {
        pool = allVocab.filter((v) => selectedLevel === 'ALL' || v.level === selectedLevel);
      }
      if (pool.length < 4) pool = allVocab;

      const picked = shuffle(pool).slice(0, questionCount);
      qs = picked.map((entry, idx) => {
        const dist = shuffle(pool.filter((x) => x.id !== entry.id)).slice(0, 3);
        if (selectedMode === 'id-to-jp') {
          const ans = `${entry.word} (${entry.kana})`;
          return {
            id: `vp-id2jp-${entry.id}-${idx}`,
            entry,
            mode: selectedMode,
            prompt: `Pilih bahasa Jepang untuk arti "${entry.meaningId}":`,
            subPrompt: `${entry.level} · ${entry.theme}`,
            options: shuffle([ans, ...dist.map((d) => `${d.word} (${d.kana})`)]),
            correctAnswer: ans,
            explanation: `${entry.word} (${entry.kana} · ${entry.romaji}) berarti "${entry.meaningId}".`,
          };
        }
        if (selectedMode === 'reading') {
          return {
            id: `vp-read-${entry.id}-${idx}`,
            entry,
            mode: selectedMode,
            prompt: `Bagaimana bacaan Hiragana untuk "${entry.word}"?`,
            subPrompt: `Arti: ${entry.meaningId}`,
            displayWord: entry.word,
            options: shuffle([entry.kana, ...dist.map((d) => d.kana)]),
            correctAnswer: entry.kana,
            explanation: `${entry.word} dibaca "${entry.kana}" (${entry.romaji}) = ${entry.meaningId}.`,
          };
        }
        if (selectedMode === 'word-completion' && entry.kana.length >= 2) {
          const mid = Math.floor(entry.kana.length / 2);
          const missingChar = entry.kana[mid];
          const masked = `${entry.kana.slice(0, mid)}＿${entry.kana.slice(mid + 1)}`;
          const kanaDistractors = Array.from(
            new Set(
              shuffle(pool)
                .map((d) => d.kana[0])
                .filter((c) => c && c !== missingChar)
            )
          ).slice(0, 3);
          return {
            id: `vp-comp-${entry.id}-${idx}`,
            entry,
            mode: selectedMode,
            prompt: `Lengkapi karakter yang hilang pada "${masked}" (${entry.meaningId}):`,
            displayWord: masked,
            options: shuffle([missingChar, ...kanaDistractors]),
            correctAnswer: missingChar,
            explanation: `Kata lengkapnya: ${entry.word} (${entry.kana} · ${entry.romaji}) = "${entry.meaningId}".`,
          };
        }
        if (selectedMode === 'listening') {
          return {
            id: `vp-list-${entry.id}-${idx}`,
            entry,
            mode: selectedMode,
            prompt: 'Dengarkan audio berikut lalu pilih arti yang tepat:',
            audioText: entry.kana || entry.word,
            options: shuffle([entry.meaningId, ...dist.map((d) => d.meaningId)]),
            correctAnswer: entry.meaningId,
            explanation: `Audio mengucapkan "${entry.kana}" (${entry.word} · ${entry.romaji}) yang berarti "${entry.meaningId}".`,
          };
        }
        if (selectedMode === 'context' && entry.exampleJp) {
          return {
            id: `vp-ctx-${entry.id}-${idx}`,
            entry,
            mode: selectedMode,
            prompt: `Apa arti kata "${entry.word}" dalam kalimat berikut?`,
            subPrompt: entry.exampleJp,
            displayWord: entry.word,
            options: shuffle([entry.meaningId, ...dist.map((d) => d.meaningId)]),
            correctAnswer: entry.meaningId,
            explanation: `${entry.exampleJp} (${entry.exampleId || entry.meaningId}).`,
          };
        }
        return {
          id: `vp-jp2id-${entry.id}-${idx}`,
          entry,
          mode: selectedMode,
          prompt: `Apa arti kosakata "${entry.word}" (${entry.kana})?`,
          subPrompt: `${entry.level} · ${entry.theme}`,
          displayWord: entry.word,
          options: shuffle([entry.meaningId, ...dist.map((d) => d.meaningId)]),
          correctAnswer: entry.meaningId,
          explanation: `${entry.word} (${entry.kana} · ${entry.romaji}) berarti "${entry.meaningId}".`,
        };
      });
    }

    setQuestions(qs);
    setCurrentIdx(0);
    setSelectedOpt(null);
    setIsSubmitted(false);
    setIsCardFlipped(false);
    setAttempts([]);
    setStartMs(Date.now());
    setElapsedSec(0);
    setIsFinished(false);
    setIsActive(true);
    if (qs[0]?.audioText) {
      speakJapanese(qs[0].audioText);
    }
  };

  const activeQ = questions[currentIdx];

  const submitAnswer = (userAns: string, isCorrect: boolean) => {
    if (!activeQ || isSubmitted) return;
    setIsSubmitted(true);
    if (isCorrect) sound.playCorrect();
    else {
      sound.playIncorrect();
      if (autoEnqueueWrong) {
        enqueueSmartReviewItem({
          sourceType: 'vocabulary',
          sourceId: activeQ.entry.id,
          prompt: activeQ.entry.word,
          reading: activeQ.entry.kana,
          romaji: activeQ.entry.romaji,
          meaningId: activeQ.entry.meaningId,
          meaningEn: activeQ.entry.meaningId,
          hint: `${activeQ.entry.level} · ${activeQ.entry.theme}`,
          exampleJp: activeQ.entry.exampleJp,
          exampleId: activeQ.entry.exampleId,
          level: activeQ.entry.level,
        });
      }
    }
    setAttempts((prev) => [...prev, { q: activeQ, userAns, isCorrect }]);
  };

  const handleNext = () => {
    sound.playClick();
    if (currentIdx + 1 < questions.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      setSelectedOpt(null);
      setIsSubmitted(false);
      setIsCardFlipped(false);
      if (questions[nextIdx]?.audioText) {
        speakJapanese(questions[nextIdx].audioText!);
      }
    } else {
      const dur = Math.max(1, Math.round((Date.now() - startMs) / 1000));
      setElapsedSec(dur);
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
      <div className="space-y-4 animate-fade-in">
        <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase text-[var(--accent)]">Hasil Latihan Kosakata</span>
              <h3 className="text-xl font-black text-[var(--text-primary)]">
                Skor {correct}/{attempts.length} ({acc}%) · {elapsedSec} detik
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
                className={`p-3.5 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                  a.isCorrect
                    ? 'bg-[var(--success-bg)] border-[var(--success-border)]'
                    : 'bg-[var(--destructive-bg)] border-[var(--destructive-border)]'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-[var(--text-primary)]">
                    #{idx + 1} · {a.q.entry.word} ({a.q.entry.kana}) — {a.q.entry.meaningId}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    Jawabanmu: <strong>{a.userAns}</strong> · Kunci: <strong className="text-[var(--accent)]">{a.q.correctAnswer}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    enqueueSmartReviewItem({
                      sourceType: 'vocabulary',
                      sourceId: a.q.entry.id,
                      prompt: a.q.entry.word,
                      reading: a.q.entry.kana,
                      romaji: a.q.entry.romaji,
                      meaningId: a.q.entry.meaningId,
                      meaningEn: a.q.entry.meaningId,
                      hint: `${a.q.entry.level} · ${a.q.entry.theme}`,
                      level: a.q.entry.level,
                    });
                    showToast(`"${a.q.entry.word}" ditambahkan ke Smart Review`, 'success');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[10px] font-bold text-[var(--accent)] shrink-0 cursor-pointer"
                >
                  + Review
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isActive && activeQ) {
    const progressPct = Math.round(((currentIdx + (isSubmitted ? 1 : 0)) / Math.max(1, questions.length)) * 100);
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold">
              {activeQ.entry.level} · {activeQ.entry.theme}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold text-[var(--text-secondary)]">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
              {currentIdx + 1} / {questions.length}
            </span>
            <button
              type="button"
              onClick={() => setIsActive(false)}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] cursor-pointer"
            >
              Keluar
            </button>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div className="h-full bg-[var(--accent)] transition-all duration-200" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">{activeQ.prompt}</h3>
              {activeQ.subPrompt && (
                <p className="text-xs text-[var(--text-secondary)] mt-1 japanese-text">{activeQ.subPrompt}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => speakJapanese(activeQ.entry.kana || activeQ.entry.word)}
              className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--accent)] cursor-pointer shrink-0"
              title="Dengarkan pelafalan"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {selectedMode === 'listening' && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => speakJapanese(activeQ.entry.kana || activeQ.entry.word)}
                className="px-6 py-4 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/40 text-[var(--accent)] font-bold text-sm flex items-center gap-2 cursor-pointer"
              >
                <Headphones className="w-5 h-5" />
                <span>Putar Audio Kosakata</span>
              </button>
            </div>
          )}

          {selectedMode === 'flashcard' ? (
            <div className="space-y-4 text-center">
              <div
                onClick={() => setIsCardFlipped((f) => !f)}
                className="p-8 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] cursor-pointer space-y-2"
              >
                <p className="text-3xl font-black text-[var(--text-primary)] japanese-text">
                  <FuriganaText text={activeQ.entry.word} />
                </p>
                <p className="text-xs text-[var(--accent)] font-bold">
                  {activeQ.entry.kana} ({activeQ.entry.romaji})
                </p>
                {isCardFlipped ? (
                  <p className="text-base font-bold text-[var(--text-primary)] pt-3 border-t border-[var(--border)]">
                    {activeQ.entry.meaningId}
                  </p>
                ) : (
                  <p className="text-xs text-[var(--text-muted)] pt-2">Klik kartu untuk melihat arti</p>
                )}
              </div>
              {isCardFlipped && !isSubmitted && (
                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => submitAnswer('Belum hafal', false)}
                    className="px-5 py-2.5 rounded-xl bg-[var(--destructive-bg)] border border-[var(--destructive-border)] text-[var(--danger)] text-xs font-bold cursor-pointer"
                  >
                    Belum Hafal
                  </button>
                  <button
                    type="button"
                    onClick={() => submitAnswer('Sudah hafal', true)}
                    className="px-5 py-2.5 rounded-xl bg-[var(--success-bg)] border border-[var(--success-border)] text-[var(--success)] text-xs font-bold cursor-pointer"
                  >
                    Sudah Hafal
                  </button>
                </div>
              )}
            </div>
          ) : (
            activeQ.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                      onClick={() => {
                        setSelectedOpt(opt);
                        submitAnswer(opt, opt === activeQ.correctAnswer);
                      }}
                      className={`p-4 rounded-xl border text-sm font-bold text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )
          )}

          {isSubmitted && (
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[var(--text-secondary)]">{activeQ.explanation}</p>
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <span>{currentIdx + 1 < questions.length ? 'Lanjut' : 'Lihat Hasil'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
            Priority 2 · 7 Mode Kosakata
          </span>
          <h2 className="text-lg font-black text-[var(--text-primary)] mt-1 flex items-center gap-2">
            <Layers className="w-5 h-5 text-[var(--accent)]" />
            <span>Vocabulary Practice Center ({allVocab.length.toLocaleString('id-ID')} Kata)</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Latih kosakata N5–N1 berdasarkan tema, pelafalan audio, kelengkapan kata, hingga konteks kalimat.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {VOCAB_MODE_META.map((m) => (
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

      <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
        <div className="flex items-center gap-2 text-xs font-black text-[var(--text-primary)]">
          <SlidersHorizontal className="w-4 h-4 text-[var(--accent)]" />
          <span>Filter & Mulai</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value as JLPTLevel | 'ALL')}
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
            value={selectedTheme}
            onChange={(e) => setSelectedTheme(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
          >
            {themes.map((t) => (
              <option key={t} value={t}>
                {t === 'ALL' ? 'Semua Tema' : t}
              </option>
            ))}
          </select>

          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
          >
            <option value={5}>5 Soal</option>
            <option value={10}>10 Soal</option>
            <option value={15}>15 Soal</option>
            <option value={20}>20 Soal</option>
          </select>

          <button
            type="button"
            onClick={() => startSession()}
            className="py-2.5 px-4 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Mulai Latihan Kosakata</span>
          </button>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={autoEnqueueWrong}
            onChange={(e) => setAutoEnqueueWrong(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          <Brain className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Otomatis masukkan kosakata yang salah ke Smart Review</span>
        </label>
      </div>
    </div>
  );
};
