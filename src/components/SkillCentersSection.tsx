import React, { useState, useMemo } from 'react';
import {
  Headphones,
  Mic,
  BookOpen,
  PenTool,
  Award,
  Volume2,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Save,
  Trash2,
  AlertCircle,
  Sparkles,
  Gauge,
  GraduationCap,
} from 'lucide-react';
import { JlptLearningCenter } from './JlptLearningCenter';
import {
  LISTENING_EXERCISES,
  SPEAKING_PROMPTS,
  READING_PASSAGES,
  WRITING_PROMPTS,
} from '../data/skillCentersData';
import {
  QUESTION_BANK_DATA,
  BankLevel,
  BankSkill,
} from '../data/questionBankData';
import { speakJapanese, sound } from '../utils/audio';
import { FuriganaText } from './FuriganaText';

type SkillTab = 'center' | 'listening' | 'speaking' | 'reading' | 'writing' | 'bank';

interface DiaryEntry {
  id: string;
  promptTitle: string;
  text: string;
  savedAt: string;
}

const DIARY_STORAGE_KEY = 'zenora_writing_diary_v1';
const BANK_STATS_STORAGE_KEY = 'zenora_qbank_stats_v1';

function loadDiary(): DiaryEntry[] {
  try {
    const raw = localStorage.getItem(DIARY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadBankStats(): Record<BankSkill, { correct: number; total: number }> {
  const empty: Record<BankSkill, { correct: number; total: number }> = {
    vocabulary: { correct: 0, total: 0 },
    kanji: { correct: 0, total: 0 },
    grammar: { correct: 0, total: 0 },
    reading: { correct: 0, total: 0 },
    listening: { correct: 0, total: 0 },
  };
  try {
    const raw = localStorage.getItem(BANK_STATS_STORAGE_KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    return empty;
  }
}

function speakWithRate(text: string, rate: number) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
}

export const SkillCentersSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SkillTab>('center');

  // Listening state
  const [listenAnswers, setListenAnswers] = useState<Record<string, number>>({});
  const [dictationInputs, setDictationInputs] = useState<Record<string, string>>({});
  const [showListenTranscript, setShowListenTranscript] = useState<Record<string, boolean>>({});

  // Speaking state
  const [recognizedSpeech, setRecognizedSpeech] = useState<Record<string, string>>({});
  const [isRecordingId, setIsRecordingId] = useState<string | null>(null);
  const [speechSupported] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  });

  // Reading state
  const [showFurigana, setShowFurigana] = useState(true);
  const [showTranslation, setShowTranslation] = useState<Record<string, boolean>>({});
  const [readingAnswers, setReadingAnswers] = useState<Record<string, number>>({});

  // Writing state
  const [selectedPromptId, setSelectedPromptId] = useState(WRITING_PROMPTS[0].id);
  const [draftText, setDraftText] = useState('');
  const [showSample, setShowSample] = useState(false);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(() => loadDiary());

  // Question Bank state
  const [bankLevel, setBankLevel] = useState<'ALL' | BankLevel>('ALL');
  const [bankSkill, setBankSkill] = useState<'ALL' | BankSkill>('ALL');
  const [bankAnswers, setBankAnswers] = useState<Record<string, number>>({});
  const [bankStats, setBankStats] = useState<Record<BankSkill, { correct: number; total: number }>>(() =>
    loadBankStats()
  );

  const filteredQuestions = useMemo(() => {
    return QUESTION_BANK_DATA.filter((q) => {
      const matchLevel = bankLevel === 'ALL' || q.level === bankLevel;
      const matchSkill = bankSkill === 'ALL' || q.skill === bankSkill;
      return matchLevel && matchSkill;
    });
  }, [bankLevel, bankSkill]);

  const weakestSkill = useMemo(() => {
    const entries = (Object.entries(bankStats) as [BankSkill, { correct: number; total: number }][])
      .filter(([, s]) => s.total > 0)
      .map(([skill, s]) => ({ skill, accuracy: Math.round((s.correct / s.total) * 100) }))
      .sort((a, b) => a.accuracy - b.accuracy);
    return entries[0] || null;
  }, [bankStats]);

  const startVoiceCheck = (promptId: string) => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) return;
    sound.playClick();
    const rec = new Recognition();
    rec.lang = 'ja-JP';
    rec.interimResults = false;
    setIsRecordingId(promptId);
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      setRecognizedSpeech((prev) => ({ ...prev, [promptId]: transcript }));
    };
    rec.onerror = () => setIsRecordingId(null);
    rec.onend = () => setIsRecordingId(null);
    rec.start();
  };

  const handleSaveDiary = () => {
    if (!draftText.trim()) return;
    sound.playCorrect();
    const promptObj = WRITING_PROMPTS.find((p) => p.id === selectedPromptId);
    const next: DiaryEntry[] = [
      {
        id: `diary-${Date.now()}`,
        promptTitle: promptObj?.title || 'Catatan Harian',
        text: draftText.trim(),
        savedAt: new Date().toLocaleString('id-ID'),
      },
      ...diaryEntries,
    ];
    setDiaryEntries(next);
    localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(next));
    setDraftText('');
  };

  const handleDeleteDiary = (id: string) => {
    const next = diaryEntries.filter((e) => e.id !== id);
    setDiaryEntries(next);
    localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(next));
  };

  const handleAnswerBank = (qId: string, skill: BankSkill, optIdx: number, correctIdx: number) => {
    if (bankAnswers[qId] !== undefined) return;
    const isCorrect = optIdx === correctIdx;
    if (isCorrect) sound.playCorrect();
    else sound.playIncorrect();
    setBankAnswers((prev) => ({ ...prev, [qId]: optIdx }));
    setBankStats((prev) => {
      const updated = {
        ...prev,
        [skill]: {
          correct: prev[skill].correct + (isCorrect ? 1 : 0),
          total: prev[skill].total + 1,
        },
      };
      localStorage.setItem(BANK_STATS_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const tabs: { id: SkillTab; label: string; icon: React.ReactNode }[] = [
    { id: 'center', label: 'JLPT Center (N5–N1)', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'listening', label: 'Listening (Choukai)', icon: <Headphones className="w-4 h-4" /> },
    { id: 'speaking', label: 'Speaking (Kaiwa)', icon: <Mic className="w-4 h-4" /> },
    { id: 'reading', label: 'Reading (Dokkai)', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'writing', label: 'Writing (Sakubun)', icon: <PenTool className="w-4 h-4" /> },
    { id: 'bank', label: 'Bank Soal JLPT N5–N1', icon: <Award className="w-4 h-4" /> },
  ];

  const activePrompt = WRITING_PROMPTS.find((p) => p.id === selectedPromptId) || WRITING_PROMPTS[0];

  return (
    <div className="space-y-6 pb-16 max-w-6xl mx-auto text-left">
      {/* Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-sm">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--primary)] text-xs font-bold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Pusat Keterampilan Terpadu ZENORA</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)]">
          Listening, Speaking, Reading, Writing & Bank Soal JLPT
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">
          Latih empat keterampilan utama bahasa Jepang dan uji pemahaman Anda melalui Bank Soal terpusat dari level N5 hingga N1.
        </p>

        {/* Sub-navigation */}
        <div className="flex flex-wrap gap-2 mt-5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setActiveTab(t.id);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[var(--primary)] text-white shadow-sm'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'center' && <JlptLearningCenter />}

      {/* 1. LISTENING CENTER */}
      {activeTab === 'listening' && (
        <div className="space-y-4">
          {LISTENING_EXERCISES.map((ex) => {
            const chosen = listenAnswers[ex.id];
            const isCorrect = chosen === ex.correctIndex;
            const dictation = (dictationInputs[ex.id] || '').trim();
            const dictationOk = dictation.includes(ex.dictationTarget);
            const showScript = Boolean(showListenTranscript[ex.id]);

            return (
              <div
                key={ex.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--primary)] text-xs font-black">
                      {ex.level}
                    </span>
                    <h2 className="text-lg font-black text-[var(--text-primary)]">{ex.title}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakWithRate(ex.speakerText, 0.7)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
                    >
                      <Gauge className="w-3.5 h-3.5 text-[var(--primary)]" />
                      <span>Lambat (0.7x)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakWithRate(ex.speakerText, 1.0)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:bg-[var(--primary-hover)] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Normal (1.0x)</span>
                    </button>
                  </div>
                </div>

                {/* Dictation check */}
                <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 space-y-2">
                  <label className="block text-xs font-bold text-[var(--text-secondary)]">
                    Latihan Dikte (ketik kata kunci hiragana yang terdengar, mis. 「{ex.dictationTarget}」):
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={dictationInputs[ex.id] || ''}
                      onChange={(e) => setDictationInputs((p) => ({ ...p, [ex.id]: e.target.value }))}
                      placeholder="Ketik hiragana di sini..."
                      className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                    />
                    {dictation && (
                      <span className={`text-xs font-bold ${dictationOk ? 'text-emerald-500' : 'text-[var(--text-muted)]'}`}>
                        {dictationOk ? 'Cocok!' : 'Coba dengarkan lagi'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Comprehension question */}
                <div className="space-y-2">
                  <p className="text-sm font-bold text-[var(--text-primary)]">{ex.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ex.options.map((opt, idx) => {
                      const selected = chosen === idx;
                      const correctOpt = idx === ex.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (chosen !== undefined) return;
                            if (correctOpt) sound.playCorrect();
                            else sound.playIncorrect();
                            setListenAnswers((p) => ({ ...p, [ex.id]: idx }));
                          }}
                          className={`p-3 rounded-xl border text-left text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-between ${
                            chosen !== undefined && correctOpt
                              ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500'
                              : selected && !correctOpt
                              ? 'bg-amber-500/15 border-amber-500 text-amber-500'
                              : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--primary)]'
                          }`}
                        >
                          <span>{opt}</span>
                          {chosen !== undefined && correctOpt && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                          {selected && !correctOpt && <XCircle className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {chosen !== undefined && (
                  <div className="rounded-xl bg-[var(--accent-soft)] border border-[var(--border-subtle)] p-3 text-xs text-[var(--text-primary)]">
                    <span className="font-bold">{isCorrect ? 'Benar! ' : 'Pembahasan: '}</span>
                    {ex.explanation}
                  </div>
                )}

                <div>
                  <button
                    type="button"
                    onClick={() => setShowListenTranscript((p) => ({ ...p, [ex.id]: !showScript }))}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] cursor-pointer"
                  >
                    {showScript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showScript ? 'Sembunyikan Transkrip' : 'Tampilkan Transkrip & Terjemahan'}</span>
                  </button>
                  {showScript && (
                    <div className="mt-2 rounded-xl bg-[var(--bg-elevated)] p-3 text-xs space-y-1 border border-[var(--border-subtle)]">
                      <div className="font-bold text-[var(--text-primary)] text-sm">
                        <FuriganaText text={ex.speakerText} />
                      </div>
                      <div className="font-mono text-[var(--primary)]">{ex.romaji}</div>
                      <div className="text-[var(--text-secondary)]">{ex.indonesian}</div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. SPEAKING CENTER */}
      {activeTab === 'speaking' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--accent-soft)] p-4 flex items-start gap-3 text-xs text-[var(--text-primary)]">
            <AlertCircle className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
            <p>
              <strong>Catatan Evaluasi Pelafalan:</strong> Pengenalan suara otomatis browser (Web Speech API) memberikan perkiraan transkrip dan <strong>bukan</strong> penilaian linguistik bersertifikat. Gunakan fitur shadowing untuk melatih kelancaran.
            </p>
          </div>

          {SPEAKING_PROMPTS.map((sp) => (
            <div
              key={sp.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--primary)] text-xs font-black">
                    {sp.level}
                  </span>
                  <h2 className="text-base font-black text-[var(--text-primary)]">{sp.scenario}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakJapanese(sp.japanese)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                    <span>Dengar Contoh</span>
                  </button>
                  {speechSupported && (
                    <button
                      type="button"
                      onClick={() => startVoiceCheck(sp.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        isRecordingId === sp.id
                          ? 'bg-amber-500 text-white'
                          : 'bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)]'
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>{isRecordingId === sp.id ? 'Mendengarkan...' : 'Ucapkan Sekarang'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 space-y-1">
                <div className="text-lg font-bold text-[var(--text-primary)]">
                  <FuriganaText text={sp.japanese} />
                </div>
                <div className="text-xs font-mono text-[var(--primary)]">{sp.romaji}</div>
                <div className="text-xs text-[var(--text-secondary)]">{sp.indonesian}</div>
              </div>

              <p className="text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Tips Intonasi:</strong> {sp.tip}
              </p>

              {recognizedSpeech[sp.id] && (
                <div className="rounded-xl bg-[var(--accent-soft)] p-3 text-xs text-[var(--text-primary)] border border-[var(--border-subtle)]">
                  <strong>Hasil Tangkap Mikrofon (Perkiraan):</strong> {recognizedSpeech[sp.id]}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 3. READING CENTER */}
      {activeTab === 'reading' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowFurigana((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              {showFurigana ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showFurigana ? 'Sembunyikan Bacaan Kana' : 'Tampilkan Bacaan Kana'}</span>
            </button>
          </div>

          {READING_PASSAGES.map((rd) => {
            const chosen = readingAnswers[rd.id];
            const showTrans = Boolean(showTranslation[rd.id]);
            return (
              <div
                key={rd.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--primary)] text-xs font-black">
                      {rd.level}
                    </span>
                    <h2 className="text-lg font-black text-[var(--text-primary)]">{rd.title}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(rd.japanese)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                    <span>Bacakan Teks</span>
                  </button>
                </div>

                <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 space-y-2">
                  <p className="text-base leading-relaxed font-medium text-[var(--text-primary)]">
                    <FuriganaText text={rd.japanese} />
                  </p>
                  {showFurigana && (
                    <p className="text-xs leading-relaxed text-[var(--primary)]">{rd.furiganaReading}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {rd.vocabNotes.map((v) => (
                    <span
                      key={v.word}
                      className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]"
                    >
                      <strong className="text-[var(--text-primary)]">
                        <FuriganaText text={v.word} />
                      </strong> ({v.reading}): {v.meaning}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowTranslation((p) => ({ ...p, [rd.id]: !showTrans }))}
                  className="text-xs font-bold text-[var(--primary)] cursor-pointer"
                >
                  {showTrans ? 'Sembunyikan Terjemahan' : 'Lihat Terjemahan Indonesia'}
                </button>
                {showTrans && (
                  <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-elevated)] p-3 rounded-xl border border-[var(--border-subtle)]">
                    {rd.indonesian}
                  </p>
                )}

                <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                  <p className="text-sm font-bold text-[var(--text-primary)]">{rd.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {rd.options.map((opt, idx) => {
                      const selected = chosen === idx;
                      const correctOpt = idx === rd.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (chosen !== undefined) return;
                            if (correctOpt) sound.playCorrect();
                            else sound.playIncorrect();
                            setReadingAnswers((p) => ({ ...p, [rd.id]: idx }));
                          }}
                          className={`p-3 rounded-xl border text-left text-xs sm:text-sm font-bold cursor-pointer ${
                            chosen !== undefined && correctOpt
                              ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500'
                              : selected && !correctOpt
                              ? 'bg-amber-500/15 border-amber-500 text-amber-500'
                              : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {chosen !== undefined && (
                    <p className="text-xs text-[var(--text-primary)] bg-[var(--accent-soft)] p-3 rounded-xl">
                      {rd.explanation}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. WRITING CENTER */}
      {activeTab === 'writing' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-black text-[var(--text-primary)]">Latihan Menulis & Diary Jepang</h2>
            <div className="flex flex-wrap gap-2">
              {WRITING_PROMPTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedPromptId(p.id);
                    setShowSample(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    selectedPromptId === p.id
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {p.level}: {p.title}
                </button>
              ))}
            </div>

            <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 space-y-2 text-xs">
              <p className="font-bold text-[var(--text-primary)]">{activePrompt.instruction}</p>
              <p className="font-mono text-[var(--primary)]">Pola: {activePrompt.suggestedPattern}</p>
            </div>

            <textarea
              rows={5}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Tulis kalimat bahasa Jepang Anda di sini (Hiragana/Katakana/Kanji)..."
              className="w-full p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary)]"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowSample((s) => !s)}
                className="text-xs font-bold text-[var(--primary)] cursor-pointer"
              >
                {showSample ? 'Sembunyikan Contoh Jawaban' : 'Lihat Contoh Jawaban'}
              </button>
              <button
                type="button"
                onClick={handleSaveDiary}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:bg-[var(--primary-hover)] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan ke Diary Lokal</span>
              </button>
            </div>

            {showSample && (
              <div className="rounded-xl bg-[var(--accent-soft)] p-3 text-xs space-y-1">
                <div className="font-bold text-[var(--text-primary)]">{activePrompt.sampleAnswer}</div>
                <div className="text-[var(--text-secondary)]">{activePrompt.sampleIndonesian}</div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-black text-[var(--text-primary)]">
              Riwayat Tulisan ({diaryEntries.length})
            </h2>
            {diaryEntries.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-8 text-center">
                Belum ada tulisan tersimpan. Tulis kalimat pertama Anda di sebelah kiri.
              </p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {diaryEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--primary)]">{entry.promptTitle}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteDiary(entry.id)}
                        className="text-[var(--text-muted)] hover:text-amber-500 cursor-pointer"
                        title="Hapus catatan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap">{entry.text}</p>
                    <div className="text-[10px] text-[var(--text-muted)]">{entry.savedAt}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. CENTRALIZED JLPT QUESTION BANK */}
      {activeTab === 'bank' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--accent-soft)] p-4 flex items-start gap-3 text-xs text-[var(--text-primary)]">
            <AlertCircle className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
            <p>
              Bank soal ini adalah latihan internal ZENORA lintas level <strong>JLPT N5–N1</strong> untuk mendeteksi area kelemahan belajar, dan <strong>bukan</strong> soal ujian resmi JLPT.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setBankLevel(lvl)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    bankLevel === lvl
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {lvl === 'ALL' ? 'Semua Level' : lvl}
                </button>
              ))}
            </div>

            <select
              value={bankSkill}
              onChange={(e) => setBankSkill(e.target.value as 'ALL' | BankSkill)}
              className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
            >
              <option value="ALL">Semua Keterampilan</option>
              <option value="vocabulary">Kosakata</option>
              <option value="kanji">Kanji</option>
              <option value="grammar">Tata Bahasa</option>
              <option value="reading">Membaca</option>
              <option value="listening">Mendengar</option>
            </select>
          </div>

          {weakestSkill && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs text-[var(--text-secondary)]">
              Rekomendasi fokus latihan saat ini: keterampilan <strong className="text-[var(--primary)] uppercase">{weakestSkill.skill}</strong> (akurasi {weakestSkill.accuracy}%).
            </div>
          )}

          <div className="space-y-4">
            {filteredQuestions.map((q) => {
              const chosen = bankAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--primary)] text-xs font-black">
                        {q.level}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-secondary)] text-xs font-bold capitalize">
                        {q.skill} · {q.difficulty}
                      </span>
                    </div>
                    {q.audioText && (
                      <button
                        type="button"
                        onClick={() => speakJapanese(q.audioText!)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[var(--primary)] text-white text-xs font-bold cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Putar Audio
                      </button>
                    )}
                  </div>

                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    <FuriganaText text={q.question} />
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => {
                      const selected = chosen === idx;
                      const correctOpt = idx === q.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleAnswerBank(q.id, q.skill, idx, q.correctIndex)}
                          className={`p-3 rounded-xl border text-left text-xs sm:text-sm font-bold cursor-pointer ${
                            chosen !== undefined && correctOpt
                              ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500'
                              : selected && !correctOpt
                              ? 'bg-amber-500/15 border-amber-500 text-amber-500'
                              : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--primary)]'
                          }`}
                        >
                          <FuriganaText text={opt} />
                        </button>
                      );
                    })}
                  </div>

                  {chosen !== undefined && (
                    <div className="rounded-xl bg-[var(--accent-soft)] p-3 text-xs text-[var(--text-primary)]">
                      <strong>Pembahasan:</strong> <FuriganaText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
