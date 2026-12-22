import React, { Suspense, lazy, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Headphones,
  Layers,
  PenTool,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import {
  JLPT_ADVANCED_KANJI,
  JLPT_ADVANCED_VOCAB,
  JLPT_LEVEL_META,
  JlptCurriculumLevel,
} from '../data/jlptN3toN1Data';
import { EXPANDED_KANJI_N3_N1 } from '../data/kanjiExpandedN3toN1';
import { KANJI_DATA } from '../data/kanjiData';
import { KOTOBA_DATA } from '../data/kotobaData';
import { GRAMMAR_DATA } from '../data/grammarData';
import { JUKUGO_DATA, RADICAL_DATA } from '../data/jukugoAndRadicalsData';
import { EXPANDED_JUKUGO_DATA } from '../data/jukugoExpandedData';
import { LISTENING_EXERCISES, READING_PASSAGES } from '../data/skillCentersData';
import { QUESTION_BANK_DATA } from '../data/questionBankData';
import { speakJapanese, sound } from '../utils/audio';
import { FuriganaText } from './FuriganaText';

const KanjiStrokeViewer = lazy(() =>
  import('./KanjiStrokeViewer').then((m) => ({ default: m.KanjiStrokeViewer }))
);

type LevelCategoryTab =
  | 'overview'
  | 'kanji'
  | 'jukugo'
  | 'vocab'
  | 'grammar'
  | 'reading'
  | 'listening'
  | 'practice';

const JLPT_COMPLETED_KEY = 'zenora_jlpt_completed_v1';

function loadCompletedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(JLPT_COMPLETED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const JlptLearningCenter: React.FC = () => {
  const [selectedLevel, setSelectedLevel] = useState<JlptCurriculumLevel | null>(null);
  const [categoryTab, setCategoryTab] = useState<LevelCategoryTab>('overview');
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCompletedIds());
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [showReadingTranslation, setShowReadingTranslation] = useState<Record<string, boolean>>({});
  const [showListeningTranscript, setShowListeningTranscript] = useState<Record<string, boolean>>({});
  const [activeStrokeKanji, setActiveStrokeKanji] = useState<{
    kanji: string;
    strokeCount: number;
    meaningId: string;
    strokeOrderGuide: string[];
  } | null>(null);

  const toggleCompleted = (itemId: string) => {
    sound.playClick();
    setCompletedIds((prev) => {
      const next = prev.includes(itemId) ? prev.filter((x) => x !== itemId) : [...prev, itemId];
      if (typeof window !== 'undefined') {
        localStorage.setItem(JLPT_COMPLETED_KEY, JSON.stringify(next));
      }
      return next;
    });
  };

  // Compute real counts per level from actual datasets
  const allJukugo = useMemo(() => [...JUKUGO_DATA, ...EXPANDED_JUKUGO_DATA], []);

  const levelSummaries = useMemo(() => {
    return JLPT_LEVEL_META.map((meta) => {
      const lvl = meta.level;
      const kanjiCount =
        lvl === 'N5' || lvl === 'N4'
          ? KANJI_DATA.filter((k) => k.jlpt === lvl).length
          : JLPT_ADVANCED_KANJI.filter((k) => k.level === lvl).length +
            EXPANDED_KANJI_N3_N1.filter((k) => k.jlpt === lvl).length;

      const vocabCount =
        lvl === 'N5'
          ? KOTOBA_DATA.filter((w) => w.bab <= 25).length
          : lvl === 'N4'
          ? KOTOBA_DATA.filter((w) => w.bab > 25).length
          : JLPT_ADVANCED_VOCAB.filter((v) => v.level === lvl).length;

      const grammarCount = GRAMMAR_DATA.filter((g) => g.level === lvl).length;
      const readingCount = READING_PASSAGES.filter((r) => r.level === lvl).length;
      const listeningCount = LISTENING_EXERCISES.filter((l) => l.level === lvl).length;
      const bankCount = QUESTION_BANK_DATA.filter((q) => q.level === lvl).length;

      const totalItems = kanjiCount + vocabCount + grammarCount + readingCount + listeningCount + bankCount;
      const completedForLevel = completedIds.filter((id) => id.startsWith(`${lvl}:`)).length;
      const pct = totalItems > 0 ? Math.min(100, Math.round((completedForLevel / totalItems) * 100)) : 0;

      return {
        ...meta,
        kanjiCount,
        vocabCount,
        grammarCount,
        readingCount,
        listeningCount,
        bankCount,
        totalItems,
        completedForLevel,
        pct,
      };
    });
  }, [completedIds, allJukugo]);

  // =========================================================================
  // LEVEL OVERVIEW HUB (N5 – N1)
  // =========================================================================
  if (!selectedLevel) {
    return (
      <div className="space-y-6 text-left animate-fade-in">
        <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Kurikulum Terstruktur N5 – N1</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-['Manrope']">
            JLPT Learning Center
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-3xl leading-relaxed">
            Pilih tingkat JLPT (N5 sampai N1) untuk mempelajari Kanji, Kosakata, Tata Bahasa, Membaca,
            Mendengarkan, dan Latihan terpadu. Klasifikasi level menggunakan estimasi kurikulum pembelajaran
            ZENORA sebagai panduan belajar terstruktur.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {levelSummaries.map((lvl) => (
            <div
              key={lvl.level}
              className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between gap-4 hover:border-[var(--accent)]/60 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-black">
                    {lvl.level}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--accent)]">
                    {lvl.completedForLevel} / {lvl.totalItems} selesai ({lvl.pct}%)
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-[var(--text-primary)] font-['Manrope']">
                    {lvl.title}
                  </h3>
                  <p className="text-xs font-semibold text-[var(--accent)] mt-0.5">{lvl.subtitle}</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
                    {lvl.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {lvl.focusAreas.map((f) => (
                    <span
                      key={f}
                      className="px-2 py-0.5 rounded-md bg-[var(--surface-secondary)] border border-[var(--border)] text-[10px] font-semibold text-[var(--text-secondary)]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-[var(--divider)]">
                <div className="grid grid-cols-3 gap-1.5 text-[10px] text-[var(--text-secondary)]">
                  <span>Kanji: <strong className="text-[var(--text-primary)]">{lvl.kanjiCount}</strong></span>
                  <span>Kosakata: <strong className="text-[var(--text-primary)]">{lvl.vocabCount}</strong></span>
                  <span>Grammar: <strong className="text-[var(--text-primary)]">{lvl.grammarCount}</strong></span>
                  <span>Reading: <strong className="text-[var(--text-primary)]">{lvl.readingCount}</strong></span>
                  <span>Listening: <strong className="text-[var(--text-primary)]">{lvl.listeningCount}</strong></span>
                  <span>Soal: <strong className="text-[var(--text-primary)]">{lvl.bankCount}</strong></span>
                </div>

                <div className="h-1.5 w-full rounded-full bg-[var(--surface-secondary)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                    style={{ width: `${lvl.pct === 0 ? 0 : Math.max(4, lvl.pct)}%` }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSelectedLevel(lvl.level);
                    setCategoryTab('overview');
                  }}
                  className="w-full py-2.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{lvl.completedForLevel > 0 ? 'Lanjutkan Belajar' : 'Mulai Belajar'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // LEVEL CURRICULUM DETAIL VIEW
  // =========================================================================
  const activeMeta = levelSummaries.find((l) => l.level === selectedLevel)!;

  const levelKanji =
    selectedLevel === 'N5' || selectedLevel === 'N4'
      ? KANJI_DATA.filter((k) => k.jlpt === selectedLevel).slice(0, 24).map((k) => ({
          id: `${selectedLevel}:kanji:${k.id}`,
          kanji: k.kanji,
          theme: k.category,
          strokeCount: k.strokeCount,
          strokeOrderGuide: k.strokeOrderGuide || [k.strokeRules],
          onyomi: k.onyomi,
          kunyomi: k.kunyomi,
          meaningId: k.meaning,
          contextWord: k.examples?.[0]?.word || k.kanji,
          contextReading: k.examples?.[0]?.reading || k.reading,
          contextMeaningId: k.examples?.[0]?.meaning || k.meaning,
          exampleJp: k.sentences?.[0]?.sentence || `${k.kanji}（${k.reading}）`,
          exampleReadingJp: k.sentences?.[0]?.furigana || k.reading,
          exampleId: k.sentences?.[0]?.indonesian || k.meaning,
          usageNote: k.strokeRules || `Kanji kurikulum ${selectedLevel} (${k.strokeCount} goresan).`,
        }))
      : [
          ...JLPT_ADVANCED_KANJI.filter((k) => k.level === selectedLevel).map((k) => ({
            ...k,
            id: `${selectedLevel}:kanji:${k.id}`,
          })),
          ...EXPANDED_KANJI_N3_N1.filter((k) => k.jlpt === selectedLevel)
            .slice(0, 48)
            .map((k) => ({
              id: `${selectedLevel}:kanji:${k.id}`,
              kanji: k.kanji,
              theme: k.category,
              strokeCount: k.strokeCount,
              strokeOrderGuide: [k.strokeRules],
              onyomi: k.onyomi,
              kunyomi: k.kunyomi,
              meaningId: k.meaning,
              contextWord: k.examples?.[0]?.word || k.kanji,
              contextReading: k.examples?.[0]?.reading || k.reading,
              contextMeaningId: k.examples?.[0]?.meaning || k.meaning,
              exampleJp: k.examples?.[0]
                ? `${k.examples[0].word}（${k.examples[0].reading}）`
                : `${k.kanji}（${k.reading}）`,
              exampleReadingJp: k.examples?.[0]?.reading || k.reading,
              exampleId: k.examples?.[0]?.meaning || k.meaning,
              usageNote: k.strokeRules,
            })),
        ];

  const levelVocab =
    selectedLevel === 'N5' || selectedLevel === 'N4'
      ? KOTOBA_DATA.filter((w) => (selectedLevel === 'N5' ? w.bab <= 25 : w.bab > 25))
          .slice(0, 24)
          .map((w) => ({
            id: `${selectedLevel}:vocab:${w.id}`,
            word: w.kanji || w.kana,
            kanji: w.kanji,
            hiragana: w.kana,
            romaji: w.romaji,
            partOfSpeech: w.kategori,
            theme: `Bab ${w.bab}`,
            register: 'Sehari-hari' as const,
            meaningId: w.arti,
            exampleJp: w.sentences?.[0]?.sentence || w.kana,
            exampleId: w.sentences?.[0]?.indonesian || w.arti,
            usageNote: `Kosakata Minna no Nihongo Bab ${w.bab}.`,
          }))
      : JLPT_ADVANCED_VOCAB.filter((v) => v.level === selectedLevel).map((v) => ({
          ...v,
          id: `${selectedLevel}:vocab:${v.id}`,
        }));

  const levelGrammar = GRAMMAR_DATA.filter((g) => g.level === selectedLevel);
  const levelJukugo = allJukugo.filter((j) => j.level === selectedLevel).slice(0, 40);
  const levelReading = READING_PASSAGES.filter((r) => r.level === selectedLevel);
  const levelListening = LISTENING_EXERCISES.filter((l) => l.level === selectedLevel);
  const levelPractice = QUESTION_BANK_DATA.filter((q) => q.level === selectedLevel);

  const tabs: Array<{ id: LevelCategoryTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Ringkasan', icon: Layers },
    { id: 'kanji', label: 'Kanji', icon: PenTool },
    { id: 'jukugo', label: 'Jukugo & Radikal', icon: Layers },
    { id: 'vocab', label: 'Kosakata', icon: BookOpen },
    { id: 'grammar', label: 'Tata Bahasa', icon: Sparkles },
    { id: 'reading', label: 'Membaca', icon: BookOpen },
    { id: 'listening', label: 'Mendengarkan', icon: Headphones },
    { id: 'practice', label: 'Latihan', icon: Award },
  ];

  return (
    <div className="space-y-5 text-left animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSelectedLevel(null)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Semua Level JLPT (N5–N1)</span>
        </button>

        <span className="px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold">
          {activeMeta.completedForLevel} / {activeMeta.totalItems} materi ditandai selesai
        </span>
      </div>

      {/* Header */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-['Manrope']">
              {activeMeta.title}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{activeMeta.scopeNote}</p>
          </div>
          <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-black">
            {activeMeta.pct}% Progres
          </span>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1.5 pt-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = categoryTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setCategoryTab(t.id);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. RINGKASAN */}
      {categoryTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { tab: 'kanji' as const, title: 'Kanji', count: `${activeMeta.kanjiCount} Kanji`, desc: 'Onyomi, Kunyomi, konteks kata & contoh kalimat.' },
            { tab: 'vocab' as const, title: 'Kosakata', count: `${activeMeta.vocabCount} Kata`, desc: 'Kosakata tematik lengkap dengan pelafalan & catatan.' },
            { tab: 'grammar' as const, title: 'Tata Bahasa', count: `${activeMeta.grammarCount} Pola`, desc: 'Rumus, situasi pemakaian, kesalahan umum & perbandingan.' },
            { tab: 'reading' as const, title: 'Membaca', count: `${activeMeta.readingCount} Bacaan`, desc: 'Teks bertingkat dengan toggle Furigana & terjemahan.' },
            { tab: 'listening' as const, title: 'Mendengarkan', count: `${activeMeta.listeningCount} Audio`, desc: 'Latihan menyimak audio Jepang dengan transkrip.' },
            { tab: 'practice' as const, title: 'Latihan & Evaluasi', count: `${activeMeta.bankCount} Soal`, desc: 'Uji pemahaman level ini dengan pembahasan.' },
          ].map((card) => (
            <button
              key={card.tab}
              type="button"
              onClick={() => setCategoryTab(card.tab)}
              className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--accent)] text-left space-y-1.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-black text-[var(--text-primary)]">{card.title}</p>
                <span className="text-xs font-bold text-[var(--accent)]">{card.count}</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{card.desc}</p>
            </button>
          ))}
        </div>
      )}

      {/* 2. KANJI */}
      {categoryTab === 'kanji' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {levelKanji.map((k) => {
            const done = completedIds.includes(k.id);
            return (
              <div
                key={k.id}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-center kanji-font text-3xl font-black text-[var(--text-primary)] shrink-0">
                      {k.kanji}
                    </div>
                    <div>
                      <p className="text-sm font-black text-[var(--text-primary)]">{k.meaningId}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {k.theme} · {k.strokeCount} Goresan
                      </p>
                      <p className="text-[11px] text-[var(--accent)] font-semibold mt-0.5">
                        On: {k.onyomi} · Kun: {k.kunyomi}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCompleted(k.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                      done
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                        : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {done ? 'Selesai' : 'Tandai'}
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-xs space-y-1">
                  <p className="font-bold text-[var(--text-primary)]">
                    Contoh kata: {k.contextWord} ({k.contextReading}) — {k.contextMeaningId}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <p className="japanese-text text-[var(--text-primary)]">{k.exampleJp}</p>
                    <button
                      type="button"
                      onClick={() => speakJapanese(k.exampleJp)}
                      className="p-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-primary)] cursor-pointer shrink-0"
                      aria-label="Putar audio contoh"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-[var(--accent)]">Bacaan: {k.exampleReadingJp}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">{k.exampleId}</p>
                  {k.strokeOrderGuide && k.strokeOrderGuide.length > 0 && (
                    <div className="pt-1.5 mt-1.5 border-t border-[var(--divider)] space-y-0.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
                        Panduan Urutan Goresan ({k.strokeCount} goresan)
                      </p>
                      {k.strokeOrderGuide.slice(0, 3).map((step, sIdx) => (
                        <p key={sIdx} className="text-[11px] text-[var(--text-secondary)]">
                          • {step}
                        </p>
                      ))}
                    </div>
                  )}
                  <p className="text-[11px] text-[var(--text-muted)] pt-1">{k.usageNote}</p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setActiveStrokeKanji({
                        kanji: k.kanji,
                        strokeCount: k.strokeCount,
                        meaningId: k.meaningId,
                        strokeOrderGuide: (k.strokeOrderGuide ?? [])
                          .map((s) => s ?? '')
                          .filter((s) => s.length > 0),
                      });
                    }}
                    className="px-3 py-1.5 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] text-[11px] font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <PenTool className="w-3 h-3 text-[var(--accent)]" />
                    <span>Cara Nulis &amp; Goresan</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2B. JUKUGO & RADIKAL */}
      {categoryTab === 'jukugo' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {levelJukugo.map((jk) => (
              <div
                key={jk.id}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-black text-[var(--text-primary)] japanese-text">{jk.word}</span>
                      <span className="text-xs font-semibold text-[var(--accent)]">({jk.furigana})</span>
                    </div>
                    <p className="text-xs font-bold text-[var(--text-primary)] mt-0.5">
                      {jk.meaningId} · <span className="font-normal text-[var(--text-secondary)]">{jk.meaningEn}</span>
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {jk.type} · {jk.partOfSpeech} · Sumber: {jk.source}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(jk.hiragana)}
                    className="p-1.5 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-primary)] cursor-pointer shrink-0"
                    aria-label={`Putar audio ${jk.word}`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-xs space-y-1">
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    <strong>Komponen Kanji ({jk.constituentKanji.join(' + ')}):</strong> {jk.constituentNote}
                  </p>
                  <p className="japanese-text font-semibold text-[var(--text-primary)] pt-1">{jk.exampleJp}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">{jk.exampleId}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">{jk.usageNote}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
            <h3 className="text-sm font-black text-[var(--text-primary)] font-['Manrope']">
              Panduan Radikal Inti (部首 · Bushu)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {RADICAL_DATA.map((rad) => (
                <div
                  key={rad.id}
                  className="p-3.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black text-[var(--text-primary)]">
                      {rad.radical}{' '}
                      <span className="text-xs font-normal text-[var(--accent)]">
                        ({rad.variants.join(', ')})
                      </span>
                    </span>
                    <span className="text-[10px] font-bold text-[var(--text-secondary)]">
                      {rad.strokeCount} goresan
                    </span>
                  </div>
                  <p className="font-bold text-[var(--text-primary)]">{rad.nameId} · {rad.nameJp}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">{rad.meaningId} ({rad.position})</p>
                  <p className="text-[11px] text-[var(--accent)] font-semibold">
                    Contoh Kanji: {rad.exampleKanji.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. KOSAKATA */}
      {categoryTab === 'vocab' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {levelVocab.map((v) => {
            const done = completedIds.includes(v.id);
            return (
              <div
                key={v.id}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black text-[var(--text-primary)] japanese-text">{v.word}</span>
                      <span className="text-xs text-[var(--accent)] font-semibold">({v.hiragana})</span>
                    </div>
                    <p className="text-xs font-bold text-[var(--text-primary)] mt-0.5">{v.meaningId}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {v.partOfSpeech} · {v.theme} · {v.register}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakJapanese(v.hiragana)}
                      className="p-1.5 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-primary)] cursor-pointer"
                      aria-label="Putar pelafalan kata"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompleted(v.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                        done
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                          : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {done ? 'Selesai' : 'Tandai'}
                    </button>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-xs space-y-0.5">
                  <p className="japanese-text text-[var(--text-primary)] font-semibold">{v.exampleJp}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">{v.exampleId}</p>
                  <p className="text-[11px] text-[var(--text-muted)] pt-1">{v.usageNote}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. TATA BAHASA */}
      {categoryTab === 'grammar' && (
        <div className="space-y-4">
          {levelGrammar.map((gp) => (
            <div
              key={gp.id}
              className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-black text-[var(--text-primary)]">{gp.pattern}</h3>
                  <p className="text-xs font-bold text-[var(--accent)]">{gp.meaning}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-secondary)]">
                  {gp.register}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{gp.explanation}</p>
              <p className="text-xs text-[var(--text-primary)]">
                <strong>Struktur:</strong> {gp.structure}
              </p>
              {gp.similarTo && (
                <p className="text-xs text-[var(--text-secondary)] p-2.5 rounded-xl bg-[var(--accent-soft)]">
                  <strong>Perbandingan ({gp.similarTo.pattern}):</strong> {gp.similarTo.difference}
                </p>
              )}
              {gp.examples.map((ex, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="japanese-text font-bold text-[var(--text-primary)]">
                      <FuriganaText text={ex.japanese} />
                    </p>
                    <p className="text-[var(--text-secondary)]">{ex.indonesian}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(ex.japanese)}
                    className="p-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-primary)] cursor-pointer shrink-0"
                    aria-label="Dengarkan contoh grammar"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* 5. MEMBACA */}
      {categoryTab === 'reading' && (
        <div className="space-y-4">
          {levelReading.map((r) => {
            const picked = quizAnswers[r.id];
            const showTrans = !!showReadingTranslation[r.id];
            return (
              <div key={r.id} className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-black text-[var(--text-primary)]">{r.title}</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setShowReadingTranslation((prev) => ({ ...prev, [r.id]: !prev[r.id] }))
                    }
                    className="px-3 py-1 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] text-[11px] font-bold text-[var(--text-primary)] cursor-pointer"
                  >
                    {showTrans ? 'Sembunyikan Terjemahan' : 'Tampilkan Terjemahan'}
                  </button>
                </div>
                <p className="text-sm sm:text-base japanese-text leading-loose text-[var(--text-primary)] p-4 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
                  {r.japanese}
                </p>
                {showTrans && (
                  <p className="text-xs text-[var(--text-secondary)] italic">{r.indonesian}</p>
                )}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[var(--text-primary)]">{r.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {r.options.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [r.id]: idx }))}
                        className={`p-2.5 rounded-xl border text-xs font-semibold text-left cursor-pointer ${
                          picked === idx
                            ? idx === r.correctIndex
                              ? 'bg-[var(--success-bg)] border-[var(--success)] text-[var(--success)]'
                              : 'bg-[var(--destructive-bg)] border-[var(--destructive-border)] text-[var(--destructive)]'
                            : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-primary)]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {picked !== undefined && (
                    <p className="text-xs text-[var(--text-secondary)] pt-1">{r.explanation}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. MENDENGARKAN */}
      {categoryTab === 'listening' && (
        <div className="space-y-4">
          {levelListening.map((l) => {
            const picked = quizAnswers[l.id];
            const showTr = !!showListeningTranscript[l.id];
            return (
              <div key={l.id} className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-black text-[var(--text-primary)]">{l.title}</h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakJapanese(l.speakerText)}
                      className="px-3.5 py-1.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Putar Audio</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setShowListeningTranscript((prev) => ({ ...prev, [l.id]: !prev[l.id] }))
                      }
                      className="px-3 py-1.5 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] text-[11px] font-bold text-[var(--text-primary)] cursor-pointer"
                    >
                      {showTr ? 'Sembunyikan Transkrip' : 'Lihat Transkrip'}
                    </button>
                  </div>
                </div>
                {showTr && (
                  <div className="p-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-xs space-y-1">
                    <p className="japanese-text font-bold text-[var(--text-primary)]">{l.speakerText}</p>
                    <p className="text-[var(--text-secondary)]">{l.indonesian}</p>
                  </div>
                )}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[var(--text-primary)]">{l.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {l.options.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [l.id]: idx }))}
                        className={`p-2.5 rounded-xl border text-xs font-semibold text-left cursor-pointer ${
                          picked === idx
                            ? idx === l.correctIndex
                              ? 'bg-[var(--success-bg)] border-[var(--success)] text-[var(--success)]'
                              : 'bg-[var(--destructive-bg)] border-[var(--destructive-border)] text-[var(--destructive)]'
                            : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-primary)]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {picked !== undefined && (
                    <p className="text-xs text-[var(--text-secondary)] pt-1">{l.explanation}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 7. LATIHAN & EVALUASI */}
      {categoryTab === 'practice' && (
        <div className="space-y-4">
          <p className="text-[11px] text-[var(--text-secondary)]">
            Latihan berikut menampilkan estimasi performa latihan pada level {selectedLevel} (bukan skor resmi JLPT).
          </p>
          {levelPractice.map((q) => {
            const picked = quizAnswers[q.id];
            return (
              <div key={q.id} className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase text-[var(--accent)]">
                    {q.skill} · {q.difficulty}
                  </span>
                  {q.audioText && (
                    <button
                      type="button"
                      onClick={() => speakJapanese(q.audioText!)}
                      className="p-1.5 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-primary)] cursor-pointer"
                      aria-label="Putar audio soal"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-sm font-bold text-[var(--text-primary)]">{q.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }));
                        if (idx === q.correctIndex) sound.playCorrect();
                        else sound.playIncorrect();
                      }}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-left flex items-center justify-between gap-2 cursor-pointer ${
                        picked === idx
                          ? idx === q.correctIndex
                            ? 'bg-[var(--success-bg)] border-[var(--success)] text-[var(--success)]'
                            : 'bg-[var(--destructive-bg)] border-[var(--destructive-border)] text-[var(--destructive)]'
                          : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-primary)]'
                      }`}
                    >
                      <span>{opt}</span>
                      {picked === idx &&
                        (idx === q.correctIndex ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0" />
                        ))}
                    </button>
                  ))}
                </div>
                {picked !== undefined && (
                  <p className="text-xs text-[var(--text-secondary)] pt-1">{q.explanation}</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Stroke Order & Cara Nulis Modal */}
      {activeStrokeKanji && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={`Cara Nulis Kanji ${activeStrokeKanji.kanji}`}
          onClick={() => setActiveStrokeKanji(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-hover-shadow)] p-5 sm:p-6 space-y-4 text-left animate-modal-pop max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-[var(--text-primary)] font-['Manrope']">
                  Cara Nulis Kanji 「{activeStrokeKanji.kanji}」 ({activeStrokeKanji.strokeCount} Goresan)
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">{activeStrokeKanji.meaningId}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveStrokeKanji(null)}
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <Suspense
              fallback={
                <div className="p-6 text-center text-xs text-[var(--text-secondary)]">
                  Memuat animasi urutan goresan...
                </div>
              }
            >
              <KanjiStrokeViewer
                kanji={activeStrokeKanji.kanji}
                strokeCount={activeStrokeKanji.strokeCount}
              />
            </Suspense>

            {activeStrokeKanji.strokeOrderGuide.length > 0 && (
              <div className="p-3.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] space-y-1 text-xs">
                <p className="font-bold text-[var(--text-primary)]">Langkah Penulisan:</p>
                {activeStrokeKanji.strokeOrderGuide.map((step, i) => (
                  <p key={i} className="text-[var(--text-secondary)]">
                    • {step}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
