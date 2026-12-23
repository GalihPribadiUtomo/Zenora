import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Volume2,
  Star,
  Bookmark,
  BookOpen,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  History,
  Trash2,
  FolderPlus,
  Languages,
  Sparkles,
  ExternalLink,
  X,
} from 'lucide-react';
import { PageHeader } from './common/PageHeader';
import { FuriganaText } from './FuriganaText';
import { speakJapanese, sound } from '../utils/audio';
import {
  applyFuriganaPreference,
  FURIGANA_CHANGED_EVENT,
  getStoredFuriganaPreference,
} from '../utils/furiganaService';
import {
  DictionaryCategory,
  DictionaryEntry,
  DictionaryLearningStatus,
  getDictionaryIndex,
  getKanjiLookupMap,
  getRelatedDictionaryEntries,
  loadUserDictionaryState,
  saveUserDictionaryState,
  searchDictionary,
  UserDictionaryState,
} from '../utils/dictionaryService';
import type { KanjiItem } from '../types';

interface DictionarySectionProps {
  userId?: string;
  onSelectKanji?: (kanji: KanjiItem) => void;
  onNavigateHome?: () => void;
  onNavigateTab?: (tab: 'kanji' | 'kotoba' | 'latihan') => void;
}

const EXAMPLE_CHIPS = ['日本語', '勉強', 'こうか', 'kouka', 'belajar', 'study'];
const LEARNING_STATUSES: DictionaryLearningStatus[] = ['New', 'Learning', 'Reviewing', 'Mastered'];

export const DictionarySection: React.FC<DictionarySectionProps> = ({
  userId = 'guest',
  onSelectKanji,
  onNavigateHome,
  onNavigateTab,
}) => {
  const [rawQuery, setRawQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [category, setCategory] = useState<DictionaryCategory>('all');
  const [level, setLevel] = useState<'ALL' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | 'General'>('ALL');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | DictionaryLearningStatus>('ALL');
  const [page, setPage] = useState(1);

  const [selectedEntry, setSelectedEntry] = useState<DictionaryEntry | null>(null);
  const [userState, setUserState] = useState<UserDictionaryState>(() => loadUserDictionaryState(userId));
  const [showFurigana, setShowFurigana] = useState<boolean>(() => getStoredFuriganaPreference());
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [activeCollection, setActiveCollection] = useState<string | null>(null);

  useEffect(() => {
    setUserState(loadUserDictionaryState(userId));
  }, [userId]);

  useEffect(() => {
    const sync = () => setShowFurigana(getStoredFuriganaPreference());
    window.addEventListener(FURIGANA_CHANGED_EVENT, sync);
    return () => window.removeEventListener(FURIGANA_CHANGED_EVENT, sync);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(rawQuery);
      setPage(1);
    }, 180);
    return () => clearTimeout(t);
  }, [rawQuery]);

  const updateUserState = (updater: (prev: UserDictionaryState) => UserDictionaryState) => {
    setUserState((prev) => {
      const next = updater(prev);
      saveUserDictionaryState(userId, next);
      return next;
    });
  };

  const handleSearchSubmit = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    updateUserState((prev) => ({
      ...prev,
      history: [trimmed, ...prev.history.filter((h) => h !== trimmed)].slice(0, 12),
    }));
  };

  const totalEntriesCount = useMemo(() => getDictionaryIndex().length, []);
  const kanjiLookup = useMemo(() => getKanjiLookupMap(), []);

  const searchResult = useMemo(() => {
    const res = searchDictionary({
      query: debouncedQuery,
      category,
      level,
      onlyFavorites,
      onlySaved,
      statusFilter,
      userState,
      page,
      pageSize: 24,
    });
    if (activeCollection && userState.collections[activeCollection]) {
      const colIds = new Set(userState.collections[activeCollection]);
      const colItems = getDictionaryIndex().filter((item) => colIds.has(item.id));
      return {
        items: colItems.slice((page - 1) * 24, page * 24),
        total: colItems.length,
        page,
        totalPages: Math.max(1, Math.ceil(colItems.length / 24)),
      };
    }
    return res;
  }, [debouncedQuery, category, level, onlyFavorites, onlySaved, statusFilter, userState, page, activeCollection]);

  const relatedEntries = useMemo(
    () => (selectedEntry ? getRelatedDictionaryEntries(selectedEntry, 8) : []),
    [selectedEntry]
  );

  const toggleFavorite = (entryId: string) => {
    sound.playClick();
    updateUserState((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(entryId)
        ? prev.favorites.filter((id) => id !== entryId)
        : [...prev.favorites, entryId],
    }));
  };

  const toggleSaved = (entryId: string) => {
    sound.playClick();
    updateUserState((prev) => ({
      ...prev,
      saved: prev.saved.includes(entryId)
        ? prev.saved.filter((id) => id !== entryId)
        : [...prev.saved, entryId],
    }));
  };

  const setLearningStatus = (entryId: string, status: DictionaryLearningStatus) => {
    sound.playClick();
    updateUserState((prev) => ({
      ...prev,
      statuses: { ...prev.statuses, [entryId]: status },
    }));
  };

  const setPersonalNote = (entryId: string, note: string) => {
    updateUserState((prev) => ({
      ...prev,
      notes: { ...prev.notes, [entryId]: note },
    }));
  };

  const toggleCollectionItem = (collectionName: string, entryId: string) => {
    sound.playClick();
    updateUserState((prev) => {
      const list = prev.collections[collectionName] || [];
      const nextList = list.includes(entryId) ? list.filter((id) => id !== entryId) : [...list, entryId];
      return {
        ...prev,
        collections: { ...prev.collections, [collectionName]: nextList },
      };
    });
  };

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCollectionName.trim();
    if (!name || userState.collections[name]) return;
    sound.playClick();
    updateUserState((prev) => ({
      ...prev,
      collections: { ...prev.collections, [name]: [] },
    }));
    setNewCollectionName('');
  };

  const handleCopy = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
      setCopiedText(text);
      setTimeout(() => setCopiedText(null), 1600);
    }
  };

  const masteredCount = Object.values(userState.statuses).filter((s) => s === 'Mastered').length;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // WORD DETAIL VIEW
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  if (selectedEntry) {
    const isFav = userState.favorites.includes(selectedEntry.id);
    const isSaved = userState.saved.includes(selectedEntry.id);
    const currentStatus = userState.statuses[selectedEntry.id] || 'New';
    const currentNote = userState.notes[selectedEntry.id] || '';

    return (
      <div className="space-y-6 pb-16 max-w-5xl mx-auto text-left animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setSelectedEntry(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Pencarian Kamus</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              const next = !showFurigana;
              setShowFurigana(next);
              applyFuriganaPreference(next);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              showFurigana
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border)]'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>Furigana {showFurigana ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Main Word Header */}
        <section className="p-6 sm:p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/35">
                  Estimasi {selectedEntry.jlptEstimate}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border)]">
                  {selectedEntry.partOfSpeech}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
                  {selectedEntry.verificationStatus}
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-black text-[var(--text-primary)] leading-tight pt-1">
                <FuriganaText text={selectedEntry.word} reading={selectedEntry.kana} />
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-sm">
                {selectedEntry.kana && (
                  <span className="font-japanese font-semibold text-[var(--accent)]">{selectedEntry.kana}</span>
                )}
                {selectedEntry.romaji && (
                  <span className="font-mono text-[var(--text-secondary)]">· {selectedEntry.romaji}</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => speakJapanese(selectedEntry.kana || selectedEntry.word)}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:brightness-110 text-[#10151C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Putar Audio</span>
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(selectedEntry.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                  isFav
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border)]'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                <span>{isFav ? 'Favorit' : 'Favoritkan'}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleSaved(selectedEntry.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                  isSaved
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border)]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
              </button>
            </div>
          </div>

          {/* Meanings (Indonesian & English) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[var(--border)]">
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)] block">
                Arti Bahasa Indonesia
              </span>
              <p className="text-base font-bold text-[var(--text-primary)] leading-relaxed">
                {selectedEntry.meaningId}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                English Meaning
              </span>
              <p className="text-base font-semibold text-[var(--text-secondary)] leading-relaxed">
                {selectedEntry.meaningEn}
              </p>
            </div>
          </div>

          {/* Readings (Onyomi / Kunyomi if present) */}
          {(selectedEntry.onyomi || selectedEntry.kunyomi) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedEntry.onyomi && selectedEntry.onyomi !== '-' && (
                <div className="p-3.5 rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border)]">
                  <span className="text-[11px] font-bold text-[var(--accent)]">Onyomi (音読み)</span>
                  <p className="font-mono text-sm font-bold text-[var(--text-primary)] mt-0.5">{selectedEntry.onyomi}</p>
                </div>
              )}
              {selectedEntry.kunyomi && selectedEntry.kunyomi !== '-' && (
                <div className="p-3.5 rounded-xl bg-[var(--bg-sidebar)] border border-[var(--border)]">
                  <span className="text-[11px] font-bold text-[var(--text-secondary)]">Kunyomi (訓読み)</span>
                  <p className="font-mono text-sm font-bold text-[var(--text-primary)] mt-0.5">{selectedEntry.kunyomi}</p>
                </div>
              )}
            </div>
          )}

          {/* Learning Status & Collection */}
          <div className="pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[var(--text-secondary)] mr-1">Status Belajar:</span>
              {LEARNING_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setLearningStatus(selectedEntry.id, st)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                    currentStatus === st
                      ? 'bg-[var(--accent)] text-[#10151C]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Sumber: {selectedEntry.sourceReference}
            </span>
          </div>
        </section>

        {/* Kanji Breakdown (Integrated with ZENORA Kanji System) */}
        {selectedEntry.constituentKanji.length > 0 && (
          <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" />
              <span>Komponen Kanji Penyusun ({selectedEntry.constituentKanji.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {selectedEntry.constituentKanji.map((ch) => {
                const kItem = kanjiLookup.get(ch);
                return (
                  <div
                    key={ch}
                    className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-3xl font-black kanji-font text-[var(--text-primary)] shrink-0">
                        {ch}
                      </span>
                      <div className="min-w-0 text-xs">
                        <p className="font-bold text-[var(--text-primary)] truncate">
                          {kItem ? kItem.meaning : 'Karakter Kanji'}
                        </p>
                        {kItem && (
                          <p className="text-[var(--text-secondary)] truncate mt-0.5">
                            {kItem.jlpt} · {kItem.strokeCount} goresan
                          </p>
                        )}
                      </div>
                    </div>
                    {kItem && onSelectKanji && (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onSelectKanji(kItem);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <span>Detail</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Example Sentences */}
        {selectedEntry.examples.length > 0 && (
          <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--accent)]" />
              <span>Contoh Kalimat &amp; Penggunaan ({selectedEntry.examples.length})</span>
            </h2>
            <div className="space-y-3">
              {selectedEntry.examples.map((ex, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-base sm:text-lg font-bold text-[var(--text-primary)] leading-relaxed">
                      <FuriganaText text={ex.japanese} reading={ex.furigana} />
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(ex.japanese)}
                        className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                        title="Salin kalimat"
                      >
                        {copiedText === ex.japanese ? (
                          <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => speakJapanese(ex.japanese)}
                        className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--accent)] cursor-pointer"
                        title="Dengarkan kalimat"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {ex.romaji && (
                    <p className="text-xs font-mono text-[var(--text-muted)]">{ex.romaji}</p>
                  )}
                  <div className="pt-2 border-t border-[var(--border-subtle)] text-xs space-y-1">
                    <p className="text-[var(--text-primary)]">
                      <strong className="text-[var(--accent)] mr-1.5">ID:</strong>
                      {ex.indonesian}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-muted)] mr-1.5">EN:</strong>
                      {ex.english}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Personal Note & Custom Collections */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-3">
            <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
              Catatan Pribadi
            </h3>
            <textarea
              rows={3}
              value={currentNote}
              onChange={(e) => setPersonalNote(selectedEntry.id, e.target.value)}
              placeholder="Tulis catatan hafalan atau konteks penggunaan kata ini..."
              className="w-full p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)] focus:outline-hidden focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>

          <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-3">
            <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
              Simpan ke Koleksi Kosakata
            </h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(userState.collections).map(([colName, ids]) => {
                const inCol = ids.includes(selectedEntry.id);
                return (
                  <button
                    key={colName}
                    type="button"
                    onClick={() => toggleCollectionItem(colName, selectedEntry.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                      inCol
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border)]'
                    }`}
                  >
                    {inCol ? '✓ ' : '+ '}
                    {colName} ({ids.length})
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Related Words */}
        {relatedEntries.length > 0 && (
          <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-3">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider">
              Kata Terkait &amp; Jukugo Serupa
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {relatedEntries.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSelectedEntry(rel);
                  }}
                  className="p-3.5 rounded-xl bg-[var(--bg-elevated)] hover:border-[var(--accent)]/50 border border-[var(--border)] text-left transition-colors cursor-pointer"
                >
                  <p className="text-base font-bold text-[var(--text-primary)] truncate">{rel.word}</p>
                  <p className="text-[11px] text-[var(--accent)] truncate">{rel.kana}</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate mt-1">{rel.meaningId}</p>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // DICTIONARY HOMEPAGE + COMPACT SEARCH RESULTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  return (
    <div className="space-y-6 pb-16 max-w-6xl mx-auto text-left">
      <PageHeader
        sectionLabel="Pembelajaran"
        title="Japanese Dictionary Center"
        badge={`${totalEntriesCount.toLocaleString('id-ID')} Entri`}
        description="Explore Japanese Kanji, Vocabulary, Readings, and Meanings in Japanese, Indonesian, and English."
        onNavigateHome={onNavigateHome}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              const next = !showFurigana;
              setShowFurigana(next);
              applyFuriganaPreference(next);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
              showFurigana
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border)]'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>Furigana {showFurigana ? 'ON' : 'OFF'}</span>
          </button>
        }
      />

      {/* Hero Search Section */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearchSubmit(rawQuery);
          }}
          className="relative"
        >
          <Search className="w-5 h-5 text-[var(--accent)] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={rawQuery}
            onChange={(e) => {
              setActiveCollection(null);
              setRawQuery(e.target.value);
            }}
            placeholder="Cari Kanji, kosakata, arti, atau bacaan Jepang..."
            className="w-full pl-12 pr-24 py-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] text-sm sm:text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-hidden focus:ring-2 focus:ring-[var(--ring)]"
          />
          {rawQuery && (
            <button
              type="button"
              onClick={() => setRawQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-20 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold cursor-pointer"
          >
            Cari
          </button>
        </form>

        {/* Example Search Chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--text-muted)] font-semibold">Contoh:</span>
          {EXAMPLE_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                sound.playClick();
                setActiveCollection(null);
                setRawQuery(chip);
                handleSearchSubmit(chip);
              }}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] hover:border-[var(--accent)]/50 border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Search Category Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'kanji', label: 'Kanji' },
                { id: 'kosakata', label: 'Kosakata' },
                { id: 'jukugo', label: 'Jukugo' },
                { id: 'grammar', label: 'Grammar' },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setActiveCollection(null);
                  setCategory(c.id);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  category === c.id && !activeCollection
                    ? 'bg-[var(--accent)] text-[#10151C]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter Level JLPT"
              value={level}
              onChange={(e) => {
                setLevel(e.target.value as any);
                setPage(1);
              }}
              className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)]"
            >
              <option value="ALL">Semua Level</option>
              <option value="N5">Estimasi N5</option>
              <option value="N4">Estimasi N4</option>
              <option value="N3">Estimasi N3</option>
              <option value="N2">Estimasi N2</option>
              <option value="N1">Estimasi N1</option>
              <option value="General">General</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setOnlyFavorites((v) => !v);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                onlyFavorites
                  ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border)]'
              }`}
            >
              ★ Favorit ({userState.favorites.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setOnlySaved((v) => !v);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                onlySaved
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border)]'
              }`}
            >
              Tersimpan ({userState.saved.length})
            </button>
          </div>
        </div>
      </section>

      {/* Quick Access & Real Personal Statistics */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Kata Tersimpan</span>
          <p className="text-xl font-black text-[var(--text-primary)] mt-0.5">{userState.saved.length}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Kata Favorit</span>
          <p className="text-xl font-black text-amber-400 mt-0.5">{userState.favorites.length}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Sudah Dikuasai</span>
          <p className="text-xl font-black text-[var(--success)] mt-0.5">{masteredCount}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Akses Cepat</span>
            <div className="flex items-center gap-2 mt-1">
              {onNavigateTab && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('kanji')}
                    className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    Kanji Hub
                  </button>
                  <span className="text-[var(--text-muted)]">·</span>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('latihan')}
                    className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    Latihan
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Search History & Custom Collections */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Riwayat Pencarian</span>
            </h3>
            {userState.history.length > 0 && (
              <button
                type="button"
                onClick={() => updateUserState((prev) => ({ ...prev, history: [] }))}
                className="text-[11px] text-[var(--text-muted)] hover:text-[var(--destructive)] inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Hapus</span>
              </button>
            )}
          </div>
          {userState.history.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">Belum ada riwayat pencarian.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {userState.history.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setRawQuery(h)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {h}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
              Koleksi Kosakata Pribadi
            </h3>
            <form onSubmit={handleCreateCollection} className="flex items-center gap-1.5">
              <input
                type="text"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                placeholder="Nama koleksi baru..."
                className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-xs text-[var(--text-primary)] w-36"
              />
              <button
                type="submit"
                className="p-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer"
                title="Tambah koleksi"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(userState.collections).map(([colName, ids]) => (
              <button
                key={colName}
                type="button"
                onClick={() => setActiveCollection(activeCollection === colName ? null : colName)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                  activeCollection === colName
                    ? 'bg-[var(--accent)] text-[#10151C] border-[var(--accent)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border)]'
                }`}
              >
                {colName} ({ids.length})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Compact Search Results List */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <span>
            Menampilkan <strong className="text-[var(--text-primary)]">{searchResult.total.toLocaleString('id-ID')}</strong> entri
            {activeCollection ? ` dalam koleksi "${activeCollection}"` : ''}
          </span>
          <select
            aria-label="Filter Status Belajar"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as any);
              setPage(1);
            }}
            className="px-3 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
          >
            <option value="ALL">Semua Status Belajar</option>
            {LEARNING_STATUSES.map((st) => (
              <option key={st} value={st}>
                Status: {st}
              </option>
            ))}
          </select>
        </div>

        {searchResult.items.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] text-center space-y-2">
            <p className="text-sm font-bold text-[var(--text-primary)]">Entri tidak ditemukan</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Coba ubah kata kunci (Kanji, Hiragana, Katakana, Romaji, Indonesia, atau English) atau reset filter.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {searchResult.items.map((entry) => {
              const isFav = userState.favorites.includes(entry.id);
              return (
                <div
                  key={entry.id}
                  className="p-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]/70 border border-[var(--border)] hover:border-[var(--accent)]/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSelectedEntry(entry);
                        }}
                        className="text-xl font-black text-[var(--text-primary)] hover:text-[var(--accent)] text-left cursor-pointer"
                      >
                        <FuriganaText text={entry.word} reading={entry.kana} />
                      </button>
                      {entry.romaji && (
                        <span className="text-xs font-mono text-[var(--text-muted)]">{entry.romaji}</span>
                      )}
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono bg-[var(--accent-soft)] text-[var(--accent)]">
                        {entry.jlptEstimate}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">{entry.partOfSpeech}</span>
                    </div>

                    <div className="text-xs space-y-0.5">
                      <p className="text-[var(--text-primary)]">
                        <strong className="text-[var(--accent)] mr-1">ID:</strong>
                        {entry.meaningId}
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        <strong className="text-[var(--text-muted)] mr-1">EN:</strong>
                        {entry.meaningEn}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakJapanese(entry.kana || entry.word)}
                      className="p-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--accent)] cursor-pointer"
                      title="Putar Audio"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(entry.id)}
                      className={`p-2 rounded-xl border cursor-pointer ${
                        isFav
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border)]'
                      }`}
                      title="Favorit"
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSelectedEntry(entry);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-bold cursor-pointer"
                    >
                      Detail
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {searchResult.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 text-xs text-[var(--text-secondary)]">
            <span>
              Halaman <strong className="text-[var(--text-primary)]">{searchResult.page}</strong> dari{' '}
              <strong className="text-[var(--text-primary)]">{searchResult.totalPages}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={searchResult.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-primary)] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Sebelumnya</span>
              </button>
              <button
                type="button"
                disabled={searchResult.page >= searchResult.totalPages}
                onClick={() => setPage((p) => Math.min(searchResult.totalPages, p + 1))}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-primary)] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Credits & Sources */}
      <footer className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] p-4 text-xs text-[var(--text-secondary)]">
        <strong className="text-[var(--text-primary)]">Sumber &amp; Lisensi Kamus:</strong> Data kamus menggabungkan{' '}
        <strong>KANJIDIC2</strong> &amp; <strong>JMdict</strong> (EDRDG, CC BY-SA 4.0), <strong>KanjiVG</strong> (CC BY-SA 3.0), serta kurikulum internal Minna no Nihongo &amp; Tata Bahasa ZENORA. Klasifikasi level JLPT bersifat estimasi pedagogis.
      </footer>
    </div>
  );
};
