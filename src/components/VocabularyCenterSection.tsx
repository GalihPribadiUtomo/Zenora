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
  X,
  BookOpen,
  Languages,
} from 'lucide-react';
import type { JLPTLevel } from '../types';
import {
  loadVocabLevelShard,
  loadVocabManifest,
  VocabManifest,
  VocabShardEntry,
} from '../utils/vocabDatabaseService';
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

const PAGE_SIZE = 60;
const LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

export const VocabularyCenterSection: React.FC<VocabularyCenterSectionProps> = ({
  learnedKotobaIds,
  bookmarkedKotobaIds,
  onToggleLearned,
  onToggleBookmark,
}) => {
  const [manifest, setManifest] = useState<VocabManifest | null>(null);
  const [activeLevel, setActiveLevel] = useState<JLPTLevel>('N5');
  const [items, setItems] = useState<VocabShardEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [posFilter, setPosFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'learned' | 'unlearned' | 'favorite'>('ALL');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedWord, setSelectedWord] = useState<VocabShardEntry | null>(null);
  const [showQcModal, setShowQcModal] = useState<boolean>(false);

  useEffect(() => {
    loadVocabManifest().then((m) => setManifest(m));
  }, []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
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

  const posOptions = useMemo(() => {
    const s = new Set(items.map((i) => i.partOfSpeech).filter(Boolean));
    return ['ALL', ...Array.from(s).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (posFilter !== 'ALL' && item.partOfSpeech !== posFilter) return false;
      if (statusFilter === 'learned' && !learnedSet.has(item.id)) return false;
      if (statusFilter === 'unlearned' && learnedSet.has(item.id)) return false;
      if (statusFilter === 'favorite' && !bookmarkSet.has(item.id)) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.kana.toLowerCase().includes(q) ||
        item.romaji.toLowerCase().includes(q) ||
        item.meaningId.toLowerCase().includes(q) ||
        item.meaningEn.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, posFilter, statusFilter, learnedSet, bookmarkSet]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const learnedInLevel = useMemo(
    () => items.filter((i) => learnedSet.has(i.id)).length,
    [items, learnedSet]
  );

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header & QC Summary */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
              Vocabulary Learning Center · N5–N1
            </span>
            <span className="text-xs text-[var(--text-secondary)]">
              {(manifest?.totalUnique || 10000).toLocaleString('id-ID')} Kosakata Unik Terverifikasi
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
            <Languages className="w-5 h-5 text-[var(--accent)]" />
            <span>Bank Kosakata Terstruktur JLPT N5–N1</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {manifest?.note || 'Klasifikasi N5–N1 bersifat estimasi pedagogis berdasarkan Minna no Nihongo & JMdict/EDRDG.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowQcModal((v) => !v)}
          className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 self-start md:self-center cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
          <span>Laporan Kualitas Data</span>
        </button>
      </div>

      {/* Data Quality Control Panel */}
      {showQcModal && manifest && (
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--accent)]/40 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">
              Data Quality Control & Target Kumulatif (10.000 Kosakata)
            </h3>
            <button
              type="button"
              onClick={() => setShowQcModal(false)}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Tutup
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {LEVELS.map((lvl) => {
              const info = manifest.levels[lvl];
              return (
                <div key={lvl} className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs">
                  <p className="font-black text-[var(--text-primary)]">{lvl}</p>
                  <p className="text-[var(--accent)] font-bold">+{info.count.toLocaleString('id-ID')}</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">
                    Kumulatif: {info.cumulative.toLocaleString('id-ID')}
                  </p>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Duplikat lintas level dibersihkan otomatis: <strong>{manifest.duplicatesSkipped}</strong> entri · Sumber:{' '}
            {manifest.sources.map((s) => `${s.name} (${s.count.toLocaleString('id-ID')})`).join(' · ')}.
          </p>
        </div>
      )}

      {/* Level Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {LEVELS.map((lvl) => {
          const info = manifest?.levels[lvl];
          const isSelected = activeLevel === lvl;
          return (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                sound.playClick();
                setActiveLevel(lvl);
              }}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] shadow-xs'
                  : 'bg-[var(--bg-card)] border-[var(--border)] hover:border-[var(--accent)]/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-[var(--text-primary)]">{lvl}</span>
                <span className="text-[11px] font-bold text-[var(--accent)]">
                  {info ? `${info.count.toLocaleString('id-ID')} kata` : '...'}
                </span>
              </div>
              <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                {info ? `Kumulatif ${info.cumulative.toLocaleString('id-ID')}` : 'Memuat...'}
              </p>
            </button>
          );
        })}
      </div>

      {/* Search & Filters */}
      <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={`Cari kosakata ${activeLevel} (Kanji, Kana, Romaji, Indonesia, Inggris)...`}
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
            <option value="learned">Sudah Dikuasai ({learnedInLevel})</option>
            <option value="unlearned">Belum Dikuasai</option>
            <option value="favorite">Favorit</option>
          </select>
        </div>
      </div>

      {/* Vocabulary Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl skeleton-shimmer border border-[var(--border)]" />
          ))}
        </div>
      ) : paged.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-center text-xs text-[var(--text-muted)]">
          Tidak ada kosakata yang cocok dengan pencarian/filter Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {paged.map((item) => {
            const isLearned = learnedSet.has(item.id);
            const isFav = bookmarkSet.has(item.id);
            return (
              <div
                key={item.id}
                onClick={() => {
                  sound.playClick();
                  setSelectedWord(item);
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  isLearned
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
                      title="Dengarkan audio"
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
                      title="Favorit"
                    >
                      <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                <p className="text-xs font-semibold text-[var(--text-primary)] line-clamp-2">
                  {item.meaningId}
                </p>

                <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] pt-1 border-t border-[var(--border)]/60">
                  <span>{item.partOfSpeech}</span>
                  <span>{item.isEstimatedLevel ? `Estimasi ${item.level}` : `Minna Bab ${item.bab}`}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-xs">
          <span className="text-[var(--text-secondary)]">
            Halaman {safePage} dari {totalPages} ({filtered.length.toLocaleString('id-ID')} kata)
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

      {/* Detail Modal */}
      {selectedWord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
          onClick={() => setSelectedWord(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-2xl p-6 space-y-4 animate-modal-pop text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] font-bold">
                    {selectedWord.level} {selectedWord.isEstimatedLevel ? '(Estimasi)' : ''}
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)]">{selectedWord.partOfSpeech}</span>
                </div>
                <h3 className="text-2xl font-black text-[var(--text-primary)] japanese-text mt-1">
                  <FuriganaText text={selectedWord.word} />
                </h3>
                <p className="text-sm font-bold text-[var(--accent)]">
                  {selectedWord.kana} ({selectedWord.romaji})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWord(null)}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1.5 text-xs">
              <p className="font-bold text-[var(--text-primary)]">Arti / Makna:</p>
              <p className="text-sm text-[var(--text-primary)]">{selectedWord.meaningId}</p>
              {selectedWord.meaningEn !== selectedWord.meaningId && (
                <p className="text-[var(--text-secondary)]">English: {selectedWord.meaningEn}</p>
              )}
              <p className="text-[10px] text-[var(--text-muted)] pt-1">
                Sumber: {selectedWord.source} · Tema: {selectedWord.theme}
              </p>
            </div>

            <PersonalNoteBox itemKey={`kotoba:${selectedWord.id}`} label="Catatan Pribadi Kosakata" />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakJapanese(selectedWord.kana || selectedWord.word)}
                  className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>Audio</span>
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
                  className="px-3.5 py-2 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 text-xs font-bold text-[var(--accent)] flex items-center gap-1.5 cursor-pointer"
                >
                  <Brain className="w-3.5 h-3.5" />
                  <span>+ Smart Review</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => onToggleLearned(selectedWord.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                  learnedSet.has(selectedWord.id)
                    ? 'bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--success)]'
                    : 'bg-[var(--accent)] text-[#10151C] border-[var(--accent)]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{learnedSet.has(selectedWord.id) ? 'Sudah Dikuasai' : 'Tandai Dikuasai'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
