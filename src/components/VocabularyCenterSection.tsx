import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Volume2,
  Star,
  CheckCircle2,
  Brain,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ArrowLeft,
  BookOpen,
  Languages,
  Play,
  RotateCcw,
  Clock,
  Sparkles,
} from 'lucide-react';
import type { JLPTLevel } from '../types';
import {
  getLastVocabLevel,
  loadRecentVocab,
  loadVocabLevelShard,
  loadVocabManifest,
  loadVocabMasteryMap,
  recordRecentVocab,
  saveLastVocabLevel,
  setVocabMasteryStatus,
  VocabManifest,
  VocabMasteryStatus,
  VocabShardEntry,
} from '../utils/vocabDatabaseService';
import { KOTOBA_DATA } from '../data/kotobaData';
import { speakJapanese, sound } from '../utils/audio';
import { enqueueSmartReviewItem } from '../utils/smartReviewService';
import { showToast } from '../utils/toastService';
import { FuriganaText } from './FuriganaText';
import { PersonalNoteBox } from './common/PersonalNoteBox';

interface VocabularyCenterSectionProps {
  learnedKotobaIds: string[];
  bookmarkedKotobaIds: string[];
  onToggleLearned: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

type VocabView = 'home' | 'list' | 'detail' | 'learn';
type SortMode = 'default' | 'kana' | 'alpha' | 'length';
type LearnMode = 'jp-to-id' | 'id-to-jp' | 'reading' | 'meaning' | 'listening' | 'mixed';

const PAGE_SIZE = 48;
const LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

const LEVEL_INFO: Record<JLPTLevel, { title: string; desc: string; targetCum: number }> = {
  N5: { title: 'JLPT N5 · Pemula', desc: 'Kosakata dasar sehari-hari, angka, waktu, keluarga, dan kata kerja dasar.', targetCum: 800 },
  N4: { title: 'JLPT N4 · Dasar Lanjutan', desc: 'Kosakata percakapan rutin, perjalanan, kesehatan, dan aktivitas kerja.', targetCum: 1500 },
  N3: { title: 'JLPT N3 · Menengah', desc: 'Kosakata artikel pendek, kehidupan sosial, opini, dan situasi kerja.', targetCum: 3750 },
  N2: { title: 'JLPT N2 · Menengah Atas', desc: 'Kosakata berita, bisnis formal, akademik, dan ekspresi abstrak.', targetCum: 6000 },
  N1: { title: 'JLPT N1 · Mahir', desc: 'Kosakata editorial, hukum, sastra, istilah teknis, dan nuansa tingkat tinggi.', targetCum: 10000 },
};

const MASTERY_LABELS: Record<VocabMasteryStatus, string> = {
  unlearned: 'Belum Dipelajari',
  learning: 'Sedang Dipelajari',
  understood: 'Sudah Dipahami',
  mastered: 'Sudah Dikuasai',
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const VocabularyCenterSection: React.FC<VocabularyCenterSectionProps> = ({
  learnedKotobaIds,
  bookmarkedKotobaIds,
  onToggleLearned,
  onToggleBookmark,
}) => {
  const [view, setView] = useState<VocabView>('home');
  const [manifest, setManifest] = useState<VocabManifest | null>(null);
  const [activeLevel, setActiveLevel] = useState<JLPTLevel>(() => getLastVocabLevel());
  const [items, setItems] = useState<VocabShardEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [masteryMap, setMasteryMap] = useState<Record<string, VocabMasteryStatus>>(() =>
    loadVocabMasteryMap()
  );
  const [recentVocab, setRecentVocab] = useState<VocabShardEntry[]>(() => loadRecentVocab());
  const [showQcPanel, setShowQcPanel] = useState(false);

  // List filters
  const [searchQuery, setSearchQuery] = useState('');
  const [posFilter, setPosFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | VocabMasteryStatus | 'favorite'>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [currentPage, setCurrentPage] = useState(1);

  // Detail View
  const [selectedWord, setSelectedWord] = useState<VocabShardEntry | null>(null);

  // Learn Mode
  const [learnMode, setLearnMode] = useState<LearnMode>('mixed');
  const [learnQueue, setLearnQueue] = useState<Array<{ entry: VocabShardEntry; prompt: string; options: string[]; correct: string; modeLabel: string }>>([]);
  const [learnIdx, setLearnIdx] = useState(0);
  const [learnSelected, setLearnSelected] = useState<string | null>(null);
  const [learnScore, setLearnScore] = useState(0);
  const [learnDone, setLearnDone] = useState(false);

  useEffect(() => {
    loadVocabManifest().then((m) => setManifest(m));
  }, []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    saveLastVocabLevel(activeLevel);
    loadVocabLevelShard(activeLevel).then((data) => {
      if (!active) return;
      setItems(data);
      setCurrentPage(1);
      setPosFilter('ALL');
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [activeLevel]);

  const learnedSet = useMemo(() => new Set(learnedKotobaIds), [learnedKotobaIds]);
  const bookmarkSet = useMemo(() => new Set(bookmarkedKotobaIds), [bookmarkedKotobaIds]);

  const getEffectiveStatus = (id: string): VocabMasteryStatus => {
    if (masteryMap[id]) return masteryMap[id];
    if (learnedSet.has(id)) return 'mastered';
    return 'unlearned';
  };

  const handleSetMastery = (entry: VocabShardEntry, nextStatus: VocabMasteryStatus) => {
    sound.playClick();
    const updated = setVocabMasteryStatus(entry.id, nextStatus);
    setMasteryMap({ ...updated });
    const isCurrentlyLearned = learnedSet.has(entry.id);
    if (nextStatus === 'mastered' && !isCurrentlyLearned) {
      onToggleLearned(entry.id);
    } else if (nextStatus !== 'mastered' && isCurrentlyLearned) {
      onToggleLearned(entry.id);
    }
    if (nextStatus === 'learning' || nextStatus === 'understood') {
      enqueueSmartReviewItem({
        sourceType: 'vocabulary',
        sourceId: entry.id,
        prompt: entry.word,
        reading: entry.kana,
        romaji: entry.romaji,
        meaningId: entry.meaningId,
        meaningEn: entry.meaningEn,
        hint: `${entry.level} · ${entry.partOfSpeech}`,
        level: entry.level,
      });
    }
    showToast(`Status "${entry.word}" → ${MASTERY_LABELS[nextStatus]}`, 'success');
  };

  const openDetail = (entry: VocabShardEntry) => {
    sound.playClick();
    setSelectedWord(entry);
    setRecentVocab(recordRecentVocab(entry));
    setView('detail');
  };

  const posOptions = useMemo(() => {
    const s = new Set(items.map((i) => i.partOfSpeech).filter(Boolean));
    return ['ALL', ...Array.from(s).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (posFilter !== 'ALL' && item.partOfSpeech !== posFilter) return false;
      const st = getEffectiveStatus(item.id);
      if (statusFilter === 'favorite' && !bookmarkSet.has(item.id)) return false;
      if (statusFilter !== 'ALL' && statusFilter !== 'favorite' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.kana.toLowerCase().includes(q) ||
        item.romaji.toLowerCase().includes(q) ||
        item.meaningId.toLowerCase().includes(q) ||
        item.meaningEn.toLowerCase().includes(q)
      );
    });
    if (sortMode === 'kana') return [...list].sort((a, b) => a.kana.localeCompare(b.kana, 'ja'));
    if (sortMode === 'alpha') return [...list].sort((a, b) => a.romaji.localeCompare(b.romaji));
    if (sortMode === 'length') return [...list].sort((a, b) => a.word.length - b.word.length);
    return list;
  }, [items, searchQuery, posFilter, statusFilter, sortMode, bookmarkSet, masteryMap, learnedSet]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Summary Stats (separated: Database Completeness vs User Mastery)
  const totalMasteredCount = useMemo(() => {
    const allIds = new Set([...learnedKotobaIds, ...Object.entries(masteryMap).filter(([, s]) => s === 'mastered').map(([id]) => id)]);
    return allIds.size;
  }, [learnedKotobaIds, masteryMap]);

  const learningInProgressCount = useMemo(
    () => Object.values(masteryMap).filter((s) => s === 'learning' || s === 'understood').length,
    [masteryMap]
  );

  const recommendedVocab = useMemo(() => {
    return items.filter((i) => getEffectiveStatus(i.id) !== 'mastered').slice(0, 6);
  }, [items, masteryMap, learnedSet]);

  const kotobaExamplesMap = useMemo(() => {
    const map = new Map<string, Array<{ sentence: string; furigana?: string; romaji?: string; indonesian: string; english?: string }>>();
    for (const k of KOTOBA_DATA) {
      if (k.sentences && k.sentences.length > 0) {
        map.set(k.id, k.sentences);
      }
    }
    return map;
  }, []);

  const startLearnSession = (mode: LearnMode) => {
    if (items.length < 4) return;
    sound.playClick();
    setLearnMode(mode);
    const pool = shuffle(items).slice(0, 10);
    const subModes: Array<Exclude<LearnMode, 'mixed'>> = ['jp-to-id', 'id-to-jp', 'reading', 'meaning', 'listening'];
    const queue = pool.map((entry, idx) => {
      const m = mode === 'mixed' ? subModes[idx % subModes.length] : mode;
      const dist = shuffle(items.filter((x) => x.id !== entry.id)).slice(0, 3);
      if (m === 'id-to-jp') {
        const ans = `${entry.word} (${entry.kana})`;
        return {
          entry,
          modeLabel: 'Indonesia → Jepang',
          prompt: `Pilih kosakata Jepang untuk "${entry.meaningId}":`,
          options: shuffle([ans, ...dist.map((d) => `${d.word} (${d.kana})`)]),
          correct: ans,
        };
      }
      if (m === 'reading') {
        return {
          entry,
          modeLabel: 'Reading Recognition',
          prompt: `Bagaimana cara membaca "${entry.word}"?`,
          options: shuffle([entry.kana, ...dist.map((d) => d.kana)]),
          correct: entry.kana,
        };
      }
      if (m === 'listening') {
        return {
          entry,
          modeLabel: 'Listening Recognition',
          prompt: 'Dengarkan pelafalan audio lalu pilih arti yang sesuai:',
          options: shuffle([entry.meaningId, ...dist.map((d) => d.meaningId)]),
          correct: entry.meaningId,
        };
      }
      return {
        entry,
        modeLabel: m === 'meaning' ? 'Meaning Recognition' : 'Jepang → Indonesia',
        prompt: `Apa arti kosakata "${entry.word}" (${entry.kana})?`,
        options: shuffle([entry.meaningId, ...dist.map((d) => d.meaningId)]),
        correct: entry.meaningId,
      };
    });
    setLearnQueue(queue);
    setLearnIdx(0);
    setLearnSelected(null);
    setLearnScore(0);
    setLearnDone(false);
    setView('learn');
    if (queue[0]?.modeLabel === 'Listening Recognition') {
      speakJapanese(queue[0].entry.kana || queue[0].entry.word);
    }
  };

  // ── VIEW: DETAIL PAGE ──
  if (view === 'detail' && selectedWord) {
    const idxInList = filtered.findIndex((x) => x.id === selectedWord.id);
    const prevWord = idxInList > 0 ? filtered[idxInList - 1] : null;
    const nextWord = idxInList >= 0 && idxInList + 1 < filtered.length ? filtered[idxInList + 1] : null;
    const currentStatus = getEffectiveStatus(selectedWord.id);
    const sentences = kotobaExamplesMap.get(selectedWord.id) || [];
    const relatedWords = items
      .filter(
        (x) =>
          x.id !== selectedWord.id &&
          (x.kana.slice(0, 2) === selectedWord.kana.slice(0, 2) ||
            (selectedWord.kanji && x.kanji.includes(selectedWord.kanji[0])))
      )
      .slice(0, 6);

    return (
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setView('list')}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Kosakata</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!prevWord}
              onClick={() => prevWord && openDetail(prevWord)}
              className="px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              disabled={!nextWord}
              onClick={() => nextWord && openDetail(nextWord)}
              className="px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Vocabulary Header */}
        <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold">
                  JLPT {selectedWord.level} {selectedWord.isEstimatedLevel ? '· Estimasi' : ''}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-semibold text-[var(--text-secondary)]">
                  {selectedWord.partOfSpeech}
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-[var(--text-primary)] japanese-text">
                <FuriganaText text={selectedWord.word} />
              </h2>
              <p className="text-base font-bold text-[var(--accent)]">
                {selectedWord.kana} <span className="text-xs font-mono text-[var(--text-muted)]">({selectedWord.romaji})</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => speakJapanese(selectedWord.kana || selectedWord.word)}
                className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[var(--accent)]" />
                <span>Audio</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleBookmark(selectedWord.id)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  bookmarkSet.has(selectedWord.id)
                    ? 'bg-[var(--warning-bg)] border-[var(--warning)]/40 text-[var(--warning)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)]'
                }`}
              >
                <Star className={`w-4 h-4 ${bookmarkSet.has(selectedWord.id) ? 'fill-current' : ''}`} />
                <span>{bookmarkSet.has(selectedWord.id) ? 'Favorit' : 'Simpan'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  enqueueSmartReviewItem({
                    sourceType: 'vocabulary',
                    sourceId: selectedWord.id,
                    prompt: selectedWord.word,
                    reading: selectedWord.kana,
                    romaji: selectedWord.romaji,
                    meaningId: selectedWord.meaningId,
                    meaningEn: selectedWord.meaningEn,
                    hint: `${selectedWord.level} · ${selectedWord.partOfSpeech}`,
                    level: selectedWord.level,
                  });
                  showToast(`"${selectedWord.word}" masuk Smart Review`, 'success');
                }}
                className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Brain className="w-4 h-4" />
                <span>+ Smart Review</span>
              </button>
            </div>
          </div>

          {/* Mastery Status Selector */}
          <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[var(--text-secondary)] mr-1">Status Penguasaan:</span>
            {(['unlearned', 'learning', 'understood', 'mastered'] as VocabMasteryStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => handleSetMastery(selectedWord, st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  currentStatus === st
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)]'
                }`}
              >
                {MASTERY_LABELS[st]}
              </button>
            ))}
          </div>
        </div>

        {/* Meaning & Context */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">Meaning / Arti</h3>
            <p className="text-base font-bold text-[var(--text-primary)]">{selectedWord.meaningId}</p>
            <p className="text-xs text-[var(--text-secondary)]">English: {selectedWord.meaningEn}</p>
            <p className="text-xs text-[var(--text-muted)]">Kelas kata: {selectedWord.partOfSpeech}</p>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">Usage & Source</h3>
            <p className="text-xs text-[var(--text-primary)]">Tema: {selectedWord.theme}</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Sumber data: <strong>{selectedWord.source}</strong>
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {selectedWord.isEstimatedLevel
                ? `Level ${selectedWord.level} merupakan estimasi pedagogis berdasarkan Kanji pembentuk.`
                : `Bagian dari kurikulum Minna no Nihongo Bab ${selectedWord.bab}.`}
            </p>
          </div>
        </div>

        {/* Example Sentences (if curated) */}
        {sentences.length > 0 && (
          <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">Example Sentences</h3>
            {sentences.map((s, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[var(--text-primary)] japanese-text">
                    <FuriganaText text={s.sentence} />
                  </p>
                  {s.romaji && <p className="text-xs font-mono text-[var(--text-muted)]">{s.romaji}</p>}
                  <p className="text-xs text-[var(--text-secondary)]">{s.indonesian}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(s.sentence)}
                  className="p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[var(--accent)] shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Personal Note */}
        <PersonalNoteBox itemKey={`kotoba:${selectedWord.id}`} label="Catatan Pribadi Kosakata" />

        {/* Related Vocabulary */}
        {relatedWords.length > 0 && (
          <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">
              Related Vocabulary (Bacaan / Kanji Terkait)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {relatedWords.map((rw) => (
                <button
                  key={rw.id}
                  type="button"
                  onClick={() => openDetail(rw)}
                  className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-left cursor-pointer"
                >
                  <p className="text-sm font-bold text-[var(--text-primary)] japanese-text">{rw.word}</p>
                  <p className="text-[11px] text-[var(--accent)]">{rw.kana}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] truncate">{rw.meaningId}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── VIEW: LEARN MODE ──
  if (view === 'learn' && learnQueue.length > 0) {
    const cur = learnQueue[learnIdx];
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold">
              {activeLevel} · {learnDone ? 'Selesai' : cur.modeLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setView('home')}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] cursor-pointer"
          >
            Tutup Learn Mode
          </button>
        </div>

        {learnDone ? (
          <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-center space-y-4">
            <h3 className="text-xl font-black text-[var(--text-primary)]">
              Sesi Belajar Selesai! Skor {learnScore} / {learnQueue.length}
            </h3>
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => startLearnSession(learnMode)}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Latihan Lagi</span>
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                className="px-5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
              >
                Buka Daftar Kosakata
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-secondary)]">
                Soal {learnIdx + 1} / {learnQueue.length}
              </span>
              <button
                type="button"
                onClick={() => speakJapanese(cur.entry.kana || cur.entry.word)}
                className="p-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--accent)] cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-lg font-bold text-[var(--text-primary)]">{cur.prompt}</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {cur.options.map((opt) => {
                const isSel = learnSelected === opt;
                const isRight = opt === cur.correct;
                let cls = 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--accent)]';
                if (learnSelected !== null) {
                  if (isRight) cls = 'bg-[var(--success-bg)] border-[var(--success)] text-[var(--success)]';
                  else if (isSel) cls = 'bg-[var(--destructive-bg)] border-[var(--danger)] text-[var(--danger)]';
                  else cls = 'bg-[var(--bg-elevated)] border-[var(--border)] opacity-60';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={learnSelected !== null}
                    onClick={() => {
                      setLearnSelected(opt);
                      if (opt === cur.correct) {
                        sound.playCorrect();
                        setLearnScore((s) => s + 1);
                      } else {
                        sound.playIncorrect();
                        enqueueSmartReviewItem({
                          sourceType: 'vocabulary',
                          sourceId: cur.entry.id,
                          prompt: cur.entry.word,
                          reading: cur.entry.kana,
                          romaji: cur.entry.romaji,
                          meaningId: cur.entry.meaningId,
                          meaningEn: cur.entry.meaningEn,
                          hint: `${cur.entry.level} · ${cur.entry.partOfSpeech}`,
                          level: cur.entry.level,
                        });
                      }
                    }}
                    className={`p-4 rounded-xl border text-sm font-bold text-left cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {learnSelected !== null && (
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (learnIdx + 1 < learnQueue.length) {
                      const next = learnIdx + 1;
                      setLearnIdx(next);
                      setLearnSelected(null);
                      if (learnQueue[next]?.modeLabel === 'Listening Recognition') {
                        speakJapanese(learnQueue[next].entry.kana || learnQueue[next].entry.word);
                      }
                    } else {
                      setLearnDone(true);
                    }
                  }}
                  className="px-5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
                >
                  {learnIdx + 1 < learnQueue.length ? 'Lanjut' : 'Lihat Hasil'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ── VIEW: VOCABULARY LIST ──
  if (view === 'list') {
    return (
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setView('home')}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Ringkasan</span>
            </button>
            <h2 className="text-lg font-black text-[var(--text-primary)]">
              Daftar Kosakata {activeLevel} ({filtered.length.toLocaleString('id-ID')})
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setActiveLevel(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  activeLevel === lvl
                    ? 'bg-[var(--accent)] text-[#10151C] border-[var(--accent)]'
                    : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Search, Filter & Sort Bar */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={`Cari ${activeLevel} (Kanji, Kana, Romaji, Indonesia, Inggris)...`}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)] focus:outline-hidden focus:border-[var(--accent)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={posFilter}
              onChange={(e) => {
                setPosFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
            >
              {posOptions.map((p) => (
                <option key={p} value={p}>
                  {p === 'ALL' ? 'Semua Kelas Kata' : p}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as typeof statusFilter);
                setCurrentPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
            >
              <option value="ALL">Semua Status</option>
              <option value="unlearned">Belum Dipelajari</option>
              <option value="learning">Sedang Dipelajari</option>
              <option value="understood">Sudah Dipahami</option>
              <option value="mastered">Sudah Dikuasai</option>
              <option value="favorite">Favorit</option>
            </select>
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
            >
              <option value="default">Urutan Kurikulum</option>
              <option value="kana">Urut Kana (あ→ん)</option>
              <option value="alpha">Urut Romaji (A→Z)</option>
              <option value="length">Panjang Kata</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-28 rounded-2xl skeleton-shimmer border border-[var(--border)]" />
            ))}
          </div>
        ) : paged.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-center text-xs text-[var(--text-muted)]">
            Tidak ada kosakata yang sesuai filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {paged.map((item) => {
              const st = getEffectiveStatus(item.id);
              const isFav = bookmarkSet.has(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => openDetail(item)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    st === 'mastered'
                      ? 'bg-[var(--success-bg)] border-[var(--success-border)]'
                      : 'bg-[var(--bg-card)] border-[var(--border)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-lg font-black text-[var(--text-primary)] japanese-text">
                          <FuriganaText text={item.word} />
                        </span>
                        <span className="text-xs font-bold text-[var(--accent)]">{item.kana}</span>
                      </div>
                      <p className="text-[11px] font-mono text-[var(--text-muted)]">{item.romaji}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakJapanese(item.kana || item.word);
                        }}
                        className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--accent)] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmark(item.id);
                        }}
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          isFav
                            ? 'bg-[var(--warning-bg)] border-[var(--warning)]/40 text-[var(--warning)]'
                            : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)]'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-[var(--text-primary)] line-clamp-2">{item.meaningId}</p>
                  <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] pt-1 border-t border-[var(--border)]/60">
                    <span>{item.partOfSpeech}</span>
                    <span>{MASTERY_LABELS[st]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-xs">
            <span className="text-[var(--text-secondary)]">
              Halaman {safePage} / {totalPages} ({filtered.length.toLocaleString('id-ID')} kata)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── VIEW: VOCABULARY HOMEPAGE ──
  const totalDbWords = manifest?.totalUnique || 10000;
  const userMasteryPct = Math.round((totalMasteredCount / Math.max(1, totalDbWords)) * 100);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
            Vocabulary Learning Center · N5–N1
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
            <Languages className="w-6 h-6 text-[var(--accent)]" />
            <span>Pusat Pembelajaran Kosakata</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {totalDbWords.toLocaleString('id-ID')} kosakata unik terverifikasi dari Minna no Nihongo & JMdict/EDRDG.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowQcPanel((v) => !v)}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
            <span>Laporan Kualitas Data</span>
          </button>
          <button
            type="button"
            onClick={() => startLearnSession('mixed')}
            className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Mulai Learn Mode ({activeLevel})</span>
          </button>
        </div>
      </div>

      {/* QC Report */}
      {showQcPanel && manifest && (
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--accent)]/40 space-y-2 text-xs">
          <p className="font-black text-[var(--accent)] uppercase tracking-wider">
            Laporan Data Quality Control (Zero Duplicates)
          </p>
          <p className="text-[var(--text-secondary)]">
            Total Unik Valid: <strong>{manifest.totalUnique.toLocaleString('id-ID')}</strong> · Duplikat dibersihkan:{' '}
            <strong>{manifest.duplicatesSkipped}</strong> · {manifest.note}
          </p>
        </div>
      )}

      {/* Compact User Progress Stats (separated from DB completeness) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
          <span className="text-[11px] text-[var(--text-secondary)]">Total Bank Kosakata</span>
          <p className="text-xl font-black text-[var(--text-primary)]">{totalDbWords.toLocaleString('id-ID')}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
          <span className="text-[11px] text-[var(--text-secondary)]">Sudah Dikuasai (Anda)</span>
          <p className="text-xl font-black text-[var(--accent)]">
            {totalMasteredCount} <span className="text-xs font-bold text-[var(--text-muted)]">({userMasteryPct}%)</span>
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
          <span className="text-[11px] text-[var(--text-secondary)]">Sedang Dipelajari</span>
          <p className="text-xl font-black text-[var(--text-primary)]">{learningInProgressCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
          <span className="text-[11px] text-[var(--text-secondary)]">Favorit Tersimpan</span>
          <p className="text-xl font-black text-[var(--text-primary)]">{bookmarkedKotobaIds.length}</p>
        </div>
      </div>

      {/* Level Selection Cards */}
      <div className="space-y-3">
        <h3 className="text-sm font-black text-[var(--text-primary)]">Pilih Level JLPT (N5–N1)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {LEVELS.map((lvl) => {
            const info = LEVEL_INFO[lvl];
            const mInfo = manifest?.levels[lvl];
            const dbPct = mInfo ? Math.min(100, Math.round((mInfo.cumulative / info.targetCum) * 100)) : 100;
            return (
              <div
                key={lvl}
                className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${
                  activeLevel === lvl
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                    : 'bg-[var(--bg-card)] border-[var(--border)]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-[var(--text-primary)]">{info.title}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-snug">{info.desc}</p>
                  <div className="pt-1 text-[11px] space-y-0.5">
                    <p className="text-[var(--text-primary)] font-bold">
                      +{mInfo?.count.toLocaleString('id-ID') || '—'} kata (Kumulatif {mInfo?.cumulative.toLocaleString('id-ID') || '—'})
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)]">
                      Kelengkapan Database: {dbPct}%
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveLevel(lvl);
                    setView('list');
                  }}
                  className="w-full py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 cursor-pointer"
                >
                  Buka {lvl}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Continue Learning, Recently Studied & Recommended */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Recently Studied & Continue Learning</span>
            </h3>
            <button
              type="button"
              onClick={() => setView('list')}
              className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
            >
              Lihat Daftar {activeLevel} →
            </button>
          </div>
          {recentVocab.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Belum ada kosakata yang dibuka. Pilih level di atas untuk mulai belajar.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {recentVocab.slice(0, 4).map((rv) => (
                <button
                  key={rv.id}
                  type="button"
                  onClick={() => openDetail(rv)}
                  className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-left cursor-pointer"
                >
                  <p className="text-sm font-bold text-[var(--text-primary)] japanese-text">{rv.word}</p>
                  <p className="text-[11px] text-[var(--accent)]">{rv.kana} · {rv.level}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] truncate">{rv.meaningId}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Recommended Vocabulary ({activeLevel})</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {recommendedVocab.slice(0, 4).map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => openDetail(rec)}
                className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-left cursor-pointer"
              >
                <p className="text-sm font-bold text-[var(--text-primary)] japanese-text">{rec.word}</p>
                <p className="text-[11px] text-[var(--accent)]">{rec.kana}</p>
                <p className="text-[11px] text-[var(--text-secondary)] truncate">{rec.meaningId}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
