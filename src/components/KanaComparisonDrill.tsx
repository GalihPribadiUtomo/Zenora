import React, { useState, useEffect, useMemo } from 'react';
import { Volume2, Timer, RotateCcw, Play, CheckCircle2, XCircle, Sparkles, ArrowLeftRight } from 'lucide-react';
import { HIRAGANA_DATA, KATAKANA_DATA } from '../data/kanaData';
import { speakJapanese, sound } from '../utils/audio';

interface ConfusingGroup {
  id: string;
  script: 'Hiragana' | 'Katakana';
  title: string;
  tip: string;
  items: { char: string; romaji: string; note: string }[];
}

const CONFUSING_GROUPS: ConfusingGroup[] = [
  {
    id: 'h-ao',
    script: 'Hiragana',
    title: 'あ (a) vs お (o)',
    tip: 'あ memiliki lengkungan tertutup di kiri bawah; お memiliki garis vertikal lurus dengan titik terpisah di kanan atas.',
    items: [
      { char: 'あ', romaji: 'a', note: 'Lengkung tertutup kiri bawah' },
      { char: 'お', romaji: 'o', note: 'Ada titik kecil di kanan atas' },
    ],
  },
  {
    id: 'h-nume',
    script: 'Hiragana',
    title: 'ぬ (nu) vs め (me)',
    tip: 'ぬ berakhir dengan simpul kecil (ekor melingkar) di kanan bawah, sedangkan め berakhir polos tanpa simpul.',
    items: [
      { char: 'ぬ', romaji: 'nu', note: 'Ada simpul/ekor di ujung kanan' },
      { char: 'め', romaji: 'me', note: 'Ujung kanan polos tanpa simpul' },
    ],
  },
  {
    id: 'h-nerewa',
    script: 'Hiragana',
    title: 'ね (ne) vs れ (re) vs わ (wa)',
    tip: 'Ketiganya berawal dari garis vertikal kiri: ね bersimpul di ujung, れ melengkung keluar ke kanan, わ membulat ke dalam.',
    items: [
      { char: 'ね', romaji: 'ne', note: 'Ada simpul kecil di ujung' },
      { char: 'れ', romaji: 're', note: 'Melengkung keluar ke kanan' },
      { char: 'わ', romaji: 'wa', note: 'Membulat halus ke dalam' },
    ],
  },
  {
    id: 'k-shitsu',
    script: 'Katakana',
    title: 'シ (shi) vs ツ (tsu)',
    tip: 'シ (shi) goresannya lebih mendatar dan ditarik dari bawah ke atas; ツ (tsu) lebih tegak dan ditarik dari atas ke bawah.',
    items: [
      { char: 'シ', romaji: 'shi', note: 'Dua titik bertumpuk vertikal, sapuan naik' },
      { char: 'ツ', romaji: 'tsu', note: 'Dua titik berjajar horizontal, sapuan turun' },
    ],
  },
  {
    id: 'k-son',
    script: 'Katakana',
    title: 'ソ (so) vs ン (n)',
    tip: 'ソ (so) memiliki satu titik hampir vertikal dengan sapuan dari atas; ン (n) memiliki titik lebih datar dengan sapuan naik.',
    items: [
      { char: 'ソ', romaji: 'so', note: 'Titik atas tegak, sapuan turun' },
      { char: 'ン', romaji: 'n', note: 'Titik lebih datar, sapuan naik' },
    ],
  },
  {
    id: 'k-kuketa',
    script: 'Katakana',
    title: 'ク (ku) vs ケ (ke) vs タ (ta)',
    tip: 'ク tanpa garis tengah; タ punya satu goresan kecil menyilang di dalam; ケ memiliki garis horizontal panjang ke kanan.',
    items: [
      { char: 'ク', romaji: 'ku', note: '2 goresan, bagian dalam kosong' },
      { char: 'ケ', romaji: 'ke', note: 'Garis atas memanjang dengan kaki tengah' },
      { char: 'タ', romaji: 'ta', note: 'Ada garis pendek menyilang di tengah' },
    ],
  },
];

export const KanaComparisonDrill: React.FC = () => {
  const [scriptMode, setScriptMode] = useState<'hiragana' | 'katakana' | 'mixed'>('hiragana');
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const pool = useMemo(() => {
    const hira = HIRAGANA_DATA.filter((k) => k.group === 'gojuon');
    const kata = KATAKANA_DATA.filter((k) => k.group === 'gojuon');
    if (scriptMode === 'hiragana') return hira;
    if (scriptMode === 'katakana') return kata;
    return [...hira, ...kata];
  }, [scriptMode]);

  const currentQuestion = useMemo(() => {
    const target = pool[(questionIndex * 7 + 3) % pool.length];
    const distractors = pool
      .filter((k) => k.char !== target.char && k.romaji !== target.romaji)
      .slice((questionIndex * 3) % Math.max(1, pool.length - 4), ((questionIndex * 3) % Math.max(1, pool.length - 4)) + 3);
    const options = [target, ...distractors].sort((a, b) => a.char.localeCompare(b.char));
    return { target, options };
  }, [pool, questionIndex]);

  useEffect(() => {
    if (!isPlaying) return;
    if (timeLeft <= 0) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, timeLeft]);

  const startDrill = () => {
    sound.playClick();
    setTimeLeft(60);
    setScore(0);
    setAttempts(0);
    setStreak(0);
    setFeedback(null);
    setQuestionIndex((prev) => prev + 1);
    setIsPlaying(true);
  };

  const handleSelectOption = (chosenChar: string) => {
    if (!isPlaying || feedback) return;
    const isCorrect = chosenChar === currentQuestion.target.char;
    setAttempts((a) => a + 1);
    if (isCorrect) {
      sound.playCorrect();
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
      setFeedback('correct');
    } else {
      sound.playIncorrect();
      setStreak(0);
      setFeedback('wrong');
    }
    window.setTimeout(() => {
      setFeedback(null);
      setQuestionIndex((q) => q + 1);
    }, 450);
  };

  const accuracy = attempts > 0 ? Math.round((score / attempts) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* 1. Timed Romaji-to-Kana Drill */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--primary)] text-xs font-bold mb-2">
              <Timer className="w-3.5 h-3.5" />
              <span>Latihan Cepat 60 Detik</span>
            </div>
            <h2 className="text-xl font-black text-[var(--text-primary)]">
              Konversi Romaji ke Kana
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Pilih karakter Hiragana atau Katakana yang tepat berdasarkan bunyi Romaji sebelum waktu habis.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[var(--bg-sidebar)] p-1 rounded-xl border border-[var(--border-subtle)]">
            {(['hiragana', 'katakana', 'mixed'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                disabled={isPlaying}
                onClick={() => {
                  sound.playClick();
                  setScriptMode(mode);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                  scriptMode === mode
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                } disabled:opacity-60`}
              >
                {mode === 'mixed' ? 'Campur' : mode}
              </button>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 my-5">
          <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3 text-center">
            <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Waktu</div>
            <div className={`text-2xl font-black font-mono ${timeLeft <= 10 && isPlaying ? 'text-amber-500' : 'text-[var(--text-primary)]'}`}>
              {timeLeft}s
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3 text-center">
            <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Skor & Akurasi</div>
            <div className="text-2xl font-black font-mono text-[var(--primary)]">
              {score}/{attempts} <span className="text-xs text-[var(--text-secondary)]">({accuracy}%)</span>
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3 text-center">
            <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Streak</div>
            <div className="text-2xl font-black font-mono text-emerald-500">{streak}x</div>
          </div>
        </div>

        {!isPlaying ? (
          <div className="text-center py-8 space-y-4 rounded-2xl bg-[var(--bg-elevated)] border border-dashed border-[var(--border-subtle)]">
            {attempts > 0 ? (
              <div className="space-y-1">
                <div className="text-sm font-bold text-emerald-500 flex items-center justify-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Sesi Selesai!
                </div>
                <p className="text-lg font-black text-[var(--text-primary)]">
                  Skor Akhir: {score} benar dari {attempts} soal ({accuracy}%)
                </p>
              </div>
            ) : (
              <p className="text-sm text-[var(--text-secondary)]">
                Siap menguji kecepatan membaca Romaji ke {scriptMode === 'mixed' ? 'Hiragana & Katakana' : scriptMode}?
              </p>
            )}
            <button
              type="button"
              onClick={startDrill}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              {attempts > 0 ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{attempts > 0 ? 'Main Lagi (60s)' : 'Mulai Latihan 60 Detik'}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="text-center py-6 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Pilih Aksara Untuk Romaji
              </div>
              <div className="flex items-center justify-center gap-3">
                <span className="text-5xl font-black font-mono text-[var(--primary)] uppercase">
                  {currentQuestion.target.romaji}
                </span>
                <button
                  type="button"
                  onClick={() => speakJapanese(currentQuestion.target.char)}
                  className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--primary)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
                  title="Putar suara"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {currentQuestion.options.map((opt) => {
                const isTarget = opt.char === currentQuestion.target.char;
                return (
                  <button
                    key={opt.char}
                    type="button"
                    onClick={() => handleSelectOption(opt.char)}
                    className={`py-5 rounded-2xl border text-4xl font-black kanji-font transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      feedback && isTarget
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                        : feedback === 'wrong' && !isTarget
                        ? 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] opacity-60 text-[var(--text-primary)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--primary)] text-[var(--text-primary)] hover:-translate-y-0.5'
                    }`}
                  >
                    <span>{opt.char}</span>
                    {feedback && isTarget && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    {feedback === 'wrong' && !isTarget && <XCircle className="w-4 h-4 text-[var(--text-muted)] opacity-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Confusing Characters Comparison */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <ArrowLeftRight className="w-5 h-5 text-[var(--primary)]" />
          <h2 className="text-xl font-black text-[var(--text-primary)]">
            Perbandingan Aksara yang Sering Tertukar
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CONFUSING_GROUPS.map((group) => (
            <div
              key={group.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-black text-[var(--text-primary)]">{group.title}</h3>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--primary)]">
                  {group.script}
                </span>
              </div>

              <div className={`grid gap-3 ${group.items.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {group.items.map((item) => (
                  <button
                    key={item.char}
                    type="button"
                    onClick={() => speakJapanese(item.char)}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-center hover:border-[var(--primary)] transition-all cursor-pointer group"
                  >
                    <div className="text-3xl font-black kanji-font text-[var(--text-primary)] group-hover:text-[var(--primary)]">
                      {item.char}
                    </div>
                    <div className="text-xs font-mono font-bold text-[var(--primary)] uppercase mt-1">
                      {item.romaji}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] mt-1 leading-snug">
                      {item.note}
                    </div>
                  </button>
                ))}
              </div>

              <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-elevated)] rounded-xl p-3 border border-[var(--border-subtle)] leading-relaxed">
                <span className="font-bold text-[var(--text-primary)]">Tips pembeda: </span>
                {group.tip}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
