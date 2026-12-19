import React, { useMemo, useState } from 'react';
import { Volume2, CheckCircle2, XCircle, RotateCcw, Sparkles, Keyboard, Puzzle } from 'lucide-react';
import { KOTOBA_DATA } from '../data/kotobaData';
import { speakJapanese, sound } from '../utils/audio';

interface DictationAndSentenceDrillProps {
  onComplete?: (score: number, total: number) => void;
}

interface SentencePuzzleItem {
  id: string;
  meaningId: string;
  tokens: string[];
  correctOrder: string[];
}

const SENTENCE_PUZZLES: SentencePuzzleItem[] = [
  {
    id: 'sb-1',
    meaningId: 'Saya pergi ke perusahaan dengan kereta setiap hari.',
    tokens: ['毎日', '会社へ', '行きます', '電車で', '私は'],
    correctOrder: ['私は', '毎日', '電車で', '会社へ', '行きます'],
  },
  {
    id: 'sb-2',
    meaningId: 'Kemarin saya belajar bahasa Jepang di perpustakaan.',
    tokens: ['日本語を', '昨日', '勉強しました', '図書館で'],
    correctOrder: ['昨日', '図書館で', '日本語を', '勉強しました'],
  },
  {
    id: 'sb-3',
    meaningId: 'Tolong jelaskan sekali lagi dengan pelan.',
    tokens: ['説明してください', 'ゆっくり', 'もう一度'],
    correctOrder: ['もう一度', 'ゆっくり', '説明してください'],
  },
  {
    id: 'sb-4',
    meaningId: 'Saya ingin bekerja di Jepang setelah lulus.',
    tokens: ['日本で', '卒業してから', '働きたいです'],
    correctOrder: ['卒業してから', '日本で', '働きたいです'],
  },
  {
    id: 'sb-5',
    meaningId: 'Karena laporan sudah selesai, tolong periksa.',
    tokens: ['終わりましたから', '確認を', 'お願いします', '報告は'],
    correctOrder: ['報告は', '終わりましたから', '確認を', 'お願いします'],
  },
];

export const DictationAndSentenceDrill: React.FC<DictationAndSentenceDrillProps> = ({
  onComplete,
}) => {
  const [subMode, setSubMode] = useState<'dictation' | 'sentence-builder'>('dictation');

  // Dictation state
  const dictationPool = useMemo(() => KOTOBA_DATA.slice(0, 40), []);
  const [dictIdx, setDictIdx] = useState(0);
  const [dictInput, setDictInput] = useState('');
  const [dictChecked, setDictChecked] = useState<boolean | null>(null);
  const [dictScore, setDictScore] = useState(0);

  // Sentence Builder state
  const [sbIdx, setSbIdx] = useState(0);
  const [chosenTokens, setChosenTokens] = useState<string[]>([]);
  const [sbChecked, setSbChecked] = useState<boolean | null>(null);
  const [sbScore, setSbScore] = useState(0);

  const currentDict = dictationPool[dictIdx % dictationPool.length];
  const currentPuzzle = SENTENCE_PUZZLES[sbIdx % SENTENCE_PUZZLES.length];

  const handleCheckDictation = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = dictInput.trim().toLowerCase();
    if (!cleaned || dictChecked !== null) return;

    const ok =
      cleaned === currentDict.kana.toLowerCase() ||
      cleaned === (currentDict.kanji || '').toLowerCase() ||
      cleaned === currentDict.romaji.toLowerCase();

    setDictChecked(ok);
    if (ok) {
      sound.playCorrect();
      setDictScore((s) => s + 1);
    } else {
      sound.playIncorrect();
    }
  };

  const handleNextDictation = () => {
    const next = dictIdx + 1;
    if (next % 5 === 0) {
      onComplete?.(dictScore, 5);
    }
    setDictIdx(next);
    setDictInput('');
    setDictChecked(null);
  };

  const handleToggleToken = (tok: string) => {
    if (sbChecked !== null) return;
    sound.playClick();
    setChosenTokens((prev) =>
      prev.includes(tok) ? prev.filter((t) => t !== tok) : [...prev, tok]
    );
  };

  const handleCheckSentence = () => {
    if (chosenTokens.length === 0 || sbChecked !== null) return;
    const ok = chosenTokens.join('') === currentPuzzle.correctOrder.join('');
    setSbChecked(ok);
    if (ok) {
      sound.playCorrect();
      setSbScore((s) => s + 1);
      speakJapanese(currentPuzzle.correctOrder.join(''));
    } else {
      sound.playIncorrect();
    }
  };

  const handleNextSentence = () => {
    const next = sbIdx + 1;
    if (next % SENTENCE_PUZZLES.length === 0) {
      onComplete?.(sbScore, SENTENCE_PUZZLES.length);
    }
    setSbIdx(next);
    setChosenTokens([]);
    setSbChecked(null);
  };

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-5 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            <span>Latihan Dictation &amp; Susun Kalimat</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Latih pendengaran aktif (Choukai) dengan mengetik ulang kata atau menyusun kalimat bahasa Jepang.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] self-start">
          <button
            type="button"
            onClick={() => setSubMode('dictation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              subMode === 'dictation'
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Dictation</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('sentence-builder')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              subMode === 'sentence-builder'
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Puzzle className="w-3.5 h-3.5" />
            <span>Susun Kalimat</span>
          </button>
        </div>
      </div>

      {subMode === 'dictation' ? (
        <form onSubmit={handleCheckDictation} className="space-y-4">
          <div className="p-5 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-[var(--accent)]">
                Soal {(dictIdx % 5) + 1} dari 5 · Bab {currentDict.bab}
              </span>
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Dengarkan audio lalu ketik kata dalam Kana, Kanji, atau Romaji:
              </p>
              <p className="text-xs text-[var(--text-secondary)]">Petunjuk arti: {currentDict.arti}</p>
            </div>
            <button
              type="button"
              onClick={() => speakJapanese(currentDict.kana)}
              className="px-4 py-2.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Putar Audio</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={dictInput}
              onChange={(e) => setDictInput(e.target.value)}
              disabled={dictChecked !== null}
              placeholder="Ketik jawaban (contoh: わたし / 私 / watashi)..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            {dictChecked === null ? (
              <button
                type="submit"
                disabled={!dictInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                Periksa
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextDictation}
                className="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer"
              >
                Soal Berikutnya
              </button>
            )}
          </div>

          {dictChecked !== null && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                dictChecked
                  ? 'bg-[var(--success-bg)] border-[var(--success)]/30 text-[var(--success)]'
                  : 'bg-[var(--destructive-bg)] border-[var(--destructive-border)] text-[var(--destructive)]'
              }`}
            >
              {dictChecked ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
              <span>
                {dictChecked ? 'Benar!' : 'Belum tepat.'} Jawaban: <strong>{currentDict.kanji || currentDict.kana}</strong> ({currentDict.kana} / {currentDict.romaji}) — {currentDict.arti}
              </span>
            </div>
          )}
        </form>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--border)] space-y-1">
            <span className="text-[11px] font-bold text-[var(--accent)]">
              Susun Kalimat {(sbIdx % SENTENCE_PUZZLES.length) + 1} dari {SENTENCE_PUZZLES.length}
            </span>
            <p className="text-sm font-bold text-[var(--text-primary)]">{currentPuzzle.meaningId}</p>
          </div>

          {/* Assembled sentence */}
          <div className="min-h-[52px] p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border)] flex flex-wrap items-center gap-2">
            {chosenTokens.length === 0 ? (
              <span className="text-xs text-[var(--text-muted)]">Klik potongan kata di bawah untuk menyusun kalimat...</span>
            ) : (
              chosenTokens.map((t, idx) => (
                <button
                  key={`${t}-${idx}`}
                  type="button"
                  onClick={() => handleToggleToken(t)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer"
                >
                  {t}
                </button>
              ))
            )}
          </div>

          {/* Available tokens */}
          <div className="flex flex-wrap gap-2">
            {currentPuzzle.tokens.map((t) => {
              const used = chosenTokens.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  disabled={used || sbChecked !== null}
                  onClick={() => handleToggleToken(t)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                    used
                      ? 'opacity-40 bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-muted)]'
                      : 'bg-[var(--surface-secondary)] hover:bg-[var(--border)] border-[var(--border)] text-[var(--text-primary)]'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {sbChecked === null ? (
              <>
                <button
                  type="button"
                  onClick={() => setChosenTokens([])}
                  className="px-3.5 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  disabled={chosenTokens.length === 0}
                  onClick={handleCheckSentence}
                  className="px-5 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Periksa Kalimat
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleNextSentence}
                className="px-5 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer"
              >
                Kalimat Berikutnya
              </button>
            )}
          </div>

          {sbChecked !== null && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                sbChecked
                  ? 'bg-[var(--success-bg)] border-[var(--success)]/30 text-[var(--success)]'
                  : 'bg-[var(--destructive-bg)] border-[var(--destructive-border)] text-[var(--destructive)]'
              }`}
            >
              {sbChecked ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
              <span>
                {sbChecked ? 'Susunan tepat!' : 'Susunan benar:'}{' '}
                <strong>{currentPuzzle.correctOrder.join(' ')}</strong>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
