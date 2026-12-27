import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Search, 
  X, 
  BookOpen, 
  PenTool, 
  Languages, 
  ArrowRight, 
  Volume2, 
  Sparkles, 
  Clock,
  Compass,
  Brain,
} from 'lucide-react';
import { enqueueSmartReviewItem } from '../utils/smartReviewService';
import { showToast } from '../utils/toastService';
import { KANJI_DATA } from '../data/kanjiData';
import { ADVANCED_KANJI_ITEMS } from '../data/jlptN3toN1Data';
import { KOTOBA_DATA } from '../data/kotobaData';
import { ALL_KANA_DATA } from '../data/kanaData';
import { GRAMMAR_DATA } from '../data/grammarData';
import { JUKUGO_DATA, JukugoItem } from '../data/jukugoAndRadicalsData';
import { applyCustomKotoba } from '../utils/kotobaStorage';
import { loadVocabLevelShard, VocabShardEntry } from '../utils/vocabDatabaseService';
import { KanjiItem, KotobaItem } from '../types';
import { speakJapanese, sound } from '../utils/audio';
import { kanaToRomaji } from '../utils/kanaToRomaji';
import { FuriganaText } from './FuriganaText';

export type CommandNavTab =
  | 'beranda'
  | 'kana'
  | 'kotoba'
  | 'kanji'
  | 'grammar'
  | 'skills'
  | 'ai-planner'
  | 'interview'
  | 'ssw'
  | 'latihan'
  | 'analitik'
  | 'profil'
  | 'pengaturan';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectKanji: (kanji: KanjiItem) => void;
  onSelectBab: (bab: number) => void;
  onNavigate?: (tab: CommandNavTab) => void;
  recentTabs?: CommandNavTab[];
}

const COMMAND_PAGES: Array<{ tab: CommandNavTab; label: string; category: string; keywords: string }> = [
  { tab: 'beranda', label: 'Beranda', category: 'Utama', keywords: 'home dashboard ringkasan' },
  { tab: 'kotoba', label: 'Minna & Bank Kosakata N5–N1 (10.000 Kata)', category: 'Pembelajaran', keywords: 'minna no nihongo bab kosakata kotoba materi 10000 bank vocab' },
  { tab: 'kana', label: 'Hiragana & Katakana', category: 'Pembelajaran', keywords: 'kana huruf aksara hiragana katakana' },
  { tab: 'kanji', label: 'Kanji N5–N1 (6.351+ Karakter)', category: 'Pembelajaran', keywords: 'kanji huruf n5 n4 n3 n2 n1 goresan stroke order' },
  { tab: 'grammar', label: 'Tata Bahasa N5–N1', category: 'Pembelajaran', keywords: 'bunpou grammar tata bahasa jlpt keigo' },
  { tab: 'skills', label: 'Skill & Bank JLPT', category: 'JLPT & Karier', keywords: 'listening speaking reading writing bank soal jlpt' },
  { tab: 'ssw', label: 'SSW (Tokutei Ginou)', category: 'JLPT & Karier', keywords: 'ssw tokutei ginou kerja jepang jft' },
  { tab: 'latihan', label: 'Practice Center (Kanji 10 Mode, Kosakata, JLPT & JFT-Basic)', category: 'Aktivitas', keywords: 'kuis quiz latihan ujian simulasi jlpt jft-basic cbt smart review foundation' },
  { tab: 'ai-planner', label: 'Tutor & Rencana Belajar', category: 'Aktivitas', keywords: 'ai tutor rencana jadwal' },
  { tab: 'interview', label: 'AI Interview Simulator (Wawancara AI)', category: 'Aktivitas', keywords: 'wawancara interview kerja jepang keigo suara' },
  { tab: 'analitik', label: 'Analitik & Kalender Aktivitas', category: 'Utama', keywords: 'statistik progress kalender xp streak simulasi' },
  { tab: 'profil', label: 'Profil Pengguna', category: 'Akun', keywords: 'profil akun user' },
  { tab: 'pengaturan', label: 'Pengaturan', category: 'Akun', keywords: 'pengaturan tema furigana notifikasi target ukuran teks' },
];

type SearchCategoryTab = 'semua' | 'kanji' | 'kotoba' | 'kana';

const POPULAR_TAGS = [
  { label: 'JLPT N5', query: 'N5' },
  { label: 'JLPT N4', query: 'N4' },
  { label: 'Kata Kerja', query: 'Kata Kerja' },
  { label: 'Makanan & Minuman', query: 'Makanan' },
  { label: 'Waktu & Angka', query: 'Waktu' },
  { label: 'Salam & Ungkapan', query: 'Salam' },
  { label: 'Bab 1', query: 'Bab 1' },
  { label: 'Hiragana Dasar', query: 'a i u e o' },
  { label: 'Katakana', query: 'Katakana' },
];

const RECENT_SEARCHES_KEY = 'zenora_recent_searches_v1';

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectKanji,
  onSelectBab,
  onNavigate,
  recentTabs = [],
}) => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchCategoryTab>('semua');
  const [jlptFilter, setJlptFilter] = useState<'ALL' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1'>('ALL');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    if (isOpen) {
      try {
        const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
        if (raw) setRecentSearches(JSON.parse(raw));
      } catch (e) {
        console.error('Failed to load recent searches', e);
      }
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const saveRecentSearch = (term: string) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    try {
      const updated = [cleaned, ...recentSearches.filter((s) => s.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6);
      setRecentSearches(updated);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save recent search', e);
    }
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  };

  // Handle Ctrl+K and Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Combine Kotoba with custom stored words
  const allKotoba = useMemo(() => {
    return applyCustomKotoba(KOTOBA_DATA);
  }, []);

  // Filtered queries across datasets (lazy-load N3-N1 Kanji & Jukugo on search)
  const q = query.trim().toLowerCase();
  const qRomaji = q.replace(/ou/g, 'o').replace(/uu/g, 'u').replace(/[-'\s]+/g, '');
  const [expandedKanji, setExpandedKanji] = useState<KanjiItem[]>([]);
  const [expandedJukugo, setExpandedJukugo] = useState<JukugoItem[]>([]);
  const [shardVocab, setShardVocab] = useState<VocabShardEntry[]>([]);

  useEffect(() => {
    if (!isOpen || (!q && expandedKanji.length > 0)) return;
    let active = true;
    if (expandedKanji.length === 0) {
      import('../data/kanjiExpandedN3toN1').then((m) => {
        if (active) setExpandedKanji(m.EXPANDED_KANJI_N3_N1);
      });
    }
    if (expandedJukugo.length === 0) {
      import('../data/jukugoExpandedData').then((m) => {
        if (active) setExpandedJukugo(m.EXPANDED_JUKUGO_DATA);
      });
    }
    if (shardVocab.length === 0 && q.length >= 2) {
      Promise.all([
        loadVocabLevelShard('N3'),
        loadVocabLevelShard('N2'),
        loadVocabLevelShard('N1'),
      ]).then(([n3, n2, n1]) => {
        if (active) setShardVocab([...n3, ...n2, ...n1]);
      });
    }
    return () => {
      active = false;
    };
  }, [isOpen, q, expandedKanji.length, expandedJukugo.length, shardVocab.length]);

  const allKanji = useMemo(() => [...KANJI_DATA, ...ADVANCED_KANJI_ITEMS, ...expandedKanji], [expandedKanji]);
  const allJukugo = useMemo(() => [...JUKUGO_DATA, ...expandedJukugo], [expandedJukugo]);

  const kanjiMatches = useMemo(() => {
    if (!q) return [];
    return allKanji.filter((k) => {
      if (jlptFilter !== 'ALL' && k.jlpt !== jlptFilter) return false;
      const romOn = kanaToRomaji(k.onyomi || '').replace(/ou/g, 'o').replace(/uu/g, 'u').replace(/\s+/g, '');
      const romKun = kanaToRomaji(k.kunyomi || '').replace(/ou/g, 'o').replace(/uu/g, 'u').replace(/\s+/g, '');
      return (
        k.kanji.toLowerCase().includes(q) ||
        k.reading.toLowerCase().includes(q) ||
        k.onyomi.toLowerCase().includes(q) ||
        k.kunyomi.toLowerCase().includes(q) ||
        k.meaning.toLowerCase().includes(q) ||
        k.meaningEn.toLowerCase().includes(q) ||
        k.category.toLowerCase().includes(q) ||
        (qRomaji.length >= 2 && (romOn.includes(qRomaji) || romKun.includes(qRomaji))) ||
        k.jlpt.toLowerCase() === q ||
        (q === 'n5' && k.jlpt === 'N5') ||
        (q === 'n4' && k.jlpt === 'N4') ||
        (q === 'n3' && k.jlpt === 'N3') ||
        (q === 'n2' && k.jlpt === 'N2') ||
        (q === 'n1' && k.jlpt === 'N1')
      );
    });
  }, [q, qRomaji, jlptFilter, allKanji]);

  const kotobaMatches = useMemo(() => {
    if (!q) return [];
    const baseMatches = allKotoba.filter((w) => {
      if (jlptFilter === 'N5' && w.bab > 25) return false;
      if (jlptFilter === 'N4' && w.bab <= 25) return false;
      if (jlptFilter === 'N3' || jlptFilter === 'N2' || jlptFilter === 'N1') return false;
      const matchesBab = q.startsWith('bab ') ? String(w.bab) === q.replace('bab ', '').trim() : false;
      return (
        matchesBab ||
        w.kanji.toLowerCase().includes(q) ||
        w.kana.toLowerCase().includes(q) ||
        w.romaji.toLowerCase().includes(q) ||
        w.arti.toLowerCase().includes(q) ||
        w.kategori.toLowerCase().includes(q) ||
        String(w.bab) === q
      );
    });

    const shardMatches: KotobaItem[] = shardVocab
      .filter((s) => {
        if (jlptFilter !== 'ALL' && s.level !== jlptFilter) return false;
        return (
          s.word.toLowerCase().includes(q) ||
          s.kana.toLowerCase().includes(q) ||
          s.romaji.toLowerCase().includes(q) ||
          s.meaningId.toLowerCase().includes(q) ||
          s.meaningEn.toLowerCase().includes(q)
        );
      })
      .slice(0, 30)
      .map((s) => ({
        id: s.id,
        no: 0,
        bab: s.bab || (s.level === 'N3' ? 51 : s.level === 'N2' ? 52 : 53),
        kanji: s.kanji || s.word,
        kana: s.kana,
        romaji: s.romaji,
        arti: s.meaningId,
        kategori: `${s.level} · ${s.partOfSpeech}` as KotobaItem['kategori'],
        sentences: undefined,
      }));

    return [...baseMatches, ...shardMatches];
  }, [q, allKotoba, shardVocab, jlptFilter]);

  const kanaMatches = useMemo(() => {
    if (!q) return [];
    return ALL_KANA_DATA.filter((item) => {
      return (
        item.char.toLowerCase().includes(q) ||
        item.romaji.toLowerCase() === q ||
        item.romaji.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        (item.example && item.example.word.toLowerCase().includes(q)) ||
        (item.example && item.example.meaningId.toLowerCase().includes(q))
      );
    });
  }, [q]);

  const pageMatches = useMemo(() => {
    if (!q || !onNavigate) return [];
    return COMMAND_PAGES.filter(
      (p) =>
        p.label.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.keywords.toLowerCase().includes(q)
    );
  }, [q, onNavigate]);

  const grammarMatches = useMemo(() => {
    if (!q) return [];
    return GRAMMAR_DATA.filter(
      (g) =>
        g.pattern.toLowerCase().includes(q) ||
        g.reading.toLowerCase().includes(q) ||
        g.meaning.toLowerCase().includes(q) ||
        g.level.toLowerCase() === q
    );
  }, [q]);

  const jukugoMatches = useMemo(() => {
    if (!q) return [];
    const matched = allJukugo.filter((j) => {
      const jkRom = kanaToRomaji(j.hiragana || j.furigana || '')
        .replace(/ou/g, 'o')
        .replace(/uu/g, 'u')
        .replace(/\s+/g, '');
      return (
        j.word.toLowerCase().includes(q) ||
        j.hiragana.toLowerCase().includes(q) ||
        j.romaji.toLowerCase().includes(q) ||
        (qRomaji.length >= 2 && jkRom.includes(qRomaji)) ||
        j.meaningId.toLowerCase().includes(q) ||
        j.meaningEn.toLowerCase().includes(q) ||
        j.level.toLowerCase() === q
      );
    });
    const scoreJukugo = (j: JukugoItem): number => {
      const rom = j.romaji.toLowerCase().replace(/\s+/g, '');
      const jkRom = kanaToRomaji(j.hiragana || j.furigana || '')
        .replace(/ou/g, 'o')
        .replace(/uu/g, 'u')
        .replace(/\s+/g, '');
      if (j.word.toLowerCase() === q || j.hiragana.toLowerCase() === q || rom === q || (qRomaji && jkRom === qRomaji)) {
        return 0;
      }
      if (
        j.word.toLowerCase().startsWith(q) ||
        j.hiragana.toLowerCase().startsWith(q) ||
        rom.startsWith(q) ||
        (qRomaji && jkRom.startsWith(qRomaji))
      ) {
        return 1;
      }
      return 2 + j.word.length * 0.01;
    };
    return matched.sort((a, b) => scoreJukugo(a) - scoreJukugo(b));
  }, [q, qRomaji, allJukugo]);

  const totalResults =
    pageMatches.length +
    kanjiMatches.length +
    kotobaMatches.length +
    kanaMatches.length +
    grammarMatches.length +
    jukugoMatches.length;

  const handlePlayAudio = (e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    speakJapanese(text);
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 sm:pt-20 bg-[var(--bg-sidebar)]/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Modal Dialog */}
      <div 
        className="relative w-full max-w-3xl rounded-2xl bg-[var(--bg-surface)] shadow-[var(--card-shadow)] border border-[var(--border)] text-[var(--text-primary)] overflow-hidden flex flex-col max-h-[85vh] text-left animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Top Gradient Header Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)]"></div>

        {/* Search Bar Input Row */}
        <div className="flex items-center gap-3 px-5 sm:px-6 py-4 border-b border-[var(--border)] bg-[var(--bg-surface)]/90">
          <Search className="w-5 h-5 text-[var(--primary)] shrink-0" />
          
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                saveRecentSearch(query.trim());
              }
            }}
            placeholder="Cari kata, kanji, kana, romaji, arti, bab (contoh: tabemasu, 日, あ, Bab 3)..."
            className="w-full text-sm sm:text-base font-semibold focus:outline-hidden text-[var(--text-primary)] placeholder-[var(--text-muted)] font-['Manrope'] bg-transparent"
            autoFocus
          />

          {query ? (
            <button
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-sidebar)] rounded-xl transition-colors cursor-pointer"
              title="Bersihkan input pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center text-[10px] font-mono bg-[var(--bg-sidebar)] text-[var(--text-muted)] px-2 py-1 rounded-lg border border-[var(--border)] shadow-2xs">
              ESC
            </kbd>
          )}
        </div>

        {/* Filter Category Tabs (Active only when searching) */}
        {q && (
          <div className="flex items-center gap-1.5 px-4 sm:px-6 py-2.5 bg-[var(--bg-sidebar)]/60 border-b border-[var(--border)] overflow-x-auto text-xs font-bold">
            <button
              onClick={() => setActiveTab('semua')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'semua'
                  ? 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>Semua</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                activeTab === 'semua' ? 'bg-[var(--bg-sidebar)]/70 text-[var(--soft-sky)]' : 'bg-[var(--bg-sidebar)] text-[var(--text-muted)]'
              }`}>
                {totalResults}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('kanji')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'kanji'
                  ? 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Kanji</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                activeTab === 'kanji' ? 'bg-[var(--bg-sidebar)]/70 text-[var(--soft-sky)]' : 'bg-[var(--bg-sidebar)] text-[var(--text-muted)]'
              }`}>
                {kanjiMatches.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('kotoba')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'kotoba'
                  ? 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Kosakata</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                activeTab === 'kotoba' ? 'bg-[var(--bg-sidebar)]/70 text-[var(--soft-sky)]' : 'bg-[var(--bg-sidebar)] text-[var(--text-muted)]'
              }`}>
                {kotobaMatches.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('kana')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'kana'
                  ? 'bg-gradient-to-r from-[var(--primary-deep)] to-[var(--primary)] text-[var(--text-primary)] border border-[var(--primary)]/40 shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>Kana (Aksara)</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                activeTab === 'kana' ? 'bg-[var(--bg-sidebar)]/70 text-[var(--soft-sky)]' : 'bg-[var(--bg-sidebar)] text-[var(--text-muted)]'
              }`}>
                {kanaMatches.length}
              </span>
            </button>

            <div className="ml-auto flex items-center gap-1 shrink-0 pl-2">
              {(['ALL', 'N5', 'N4'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setJlptFilter(lvl)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    jlptFilter === lvl
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                      : 'bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {lvl === 'ALL' ? 'Semua Level' : lvl}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results & Suggestions Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* EMPTY QUERY: SUGGESTIONS & RECENT SEARCHES */}
          {!q && (
            <div className="space-y-6">
              {/* Recently Visited Pages */}
              {recentTabs.length > 0 && onNavigate && (
                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>Terakhir Dikunjungi</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {recentTabs.map((t) => {
                      const meta = COMMAND_PAGES.find((p) => p.tab === t);
                      if (!meta) return null;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onNavigate(t);
                            onClose();
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)] border border-[var(--accent)]/30 hover:brightness-95 transition-all cursor-pointer"
                        >
                          <span>{meta.label}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[var(--primary)]" />
                      <span>Pencarian Terakhir</span>
                    </span>
                    <button
                      onClick={clearRecentSearches}
                      className="text-[var(--text-muted)] hover:text-red-400 font-semibold lowercase transition-colors text-[11px]"
                    >
                      hapus riwayat
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setQuery(term);
                          saveRecentSearch(term);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-sidebar)] hover:bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)] border border-[var(--primary)]/25 transition-colors"
                      >
                        <Clock className="w-3 h-3 text-[var(--primary)]" />
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Tags / Quick Suggestions */}
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>Kategori & Pencarian Populer</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_TAGS.map((tag, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setQuery(tag.query);
                        saveRecentSearch(tag.query);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-[var(--bg-sidebar)] hover:bg-[var(--bg-elevated)] text-xs font-bold text-[var(--text-primary)] border border-[var(--primary)]/25 hover:border-[var(--primary)] shadow-2xs transition-all active:scale-95"
                    >
                      {tag.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Database Overview Information */}
              <div className="p-4 rounded-2xl bg-[var(--bg-sidebar)]/60 border border-[var(--primary)]/25 flex items-center justify-between text-xs text-[var(--text-muted)]">
                <div>
                  <span className="font-bold text-[var(--text-primary)] block">Cakupan Database Pencarian ZENORA:</span>
                  <span>{allKotoba.length} Kosakata · {KANJI_DATA.length} Kanji N5 & N4 · {ALL_KANA_DATA.length} Aksara Kana</span>
                </div>
                <kbd className="hidden sm:inline font-mono bg-[var(--bg-sidebar)] px-2 py-1 rounded border border-[var(--primary)]/25 text-[10px] text-[var(--text-primary)]">
                  Ketik apa saja untuk mulai
                </kbd>
              </div>
            </div>
          )}

          {/* SECTION 0: HALAMAN & FITUR (Quick Command Center) */}
          {activeTab === 'semua' && pageMatches.length > 0 && onNavigate && (
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Halaman &amp; Fitur ({pageMatches.length})</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {pageMatches.slice(0, 6).map((p) => (
                  <button
                    key={p.tab}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      saveRecentSearch(query);
                      onNavigate(p.tab);
                      onClose();
                    }}
                    className="p-3 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] bg-[var(--bg-sidebar)]/70 hover:bg-[var(--bg-elevated)] text-left flex items-center justify-between gap-2 transition-all cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">{p.label}</p>
                      <p className="text-[10px] text-[var(--text-secondary)]">{p.category}</p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 1: KANJI RESULTS */}
          {(activeTab === 'semua' || activeTab === 'kanji') && kanjiMatches.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                  <PenTool className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>Kanji Terkait ({kanjiMatches.length})</span>
                </span>
                {kanjiMatches.length > 6 && activeTab === 'semua' && (
                  <button
                    onClick={() => setActiveTab('kanji')}
                    className="text-xs font-bold text-[var(--primary)] hover:underline"
                  >
                    Lihat semua kanji ({kanjiMatches.length})
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {(activeTab === 'kanji' ? kanjiMatches : kanjiMatches.slice(0, 6)).map((k) => (
                  <div
                    key={k.id}
                    onClick={() => {
                      saveRecentSearch(query);
                      onSelectKanji(k);
                      onClose();
                    }}
                    className="p-3.5 rounded-2xl border border-[var(--primary)]/20 hover:border-[var(--primary)]/50 bg-[var(--bg-sidebar)]/70 hover:bg-[var(--bg-elevated)] cursor-pointer flex items-center justify-between gap-3 transition-all group shadow-2xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--primary-deep)] to-[var(--primary)] border border-[var(--primary)]/30 text-[var(--text-primary)] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                        <span className="kanji-font text-2xl font-black">{k.kanji}</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-[var(--text-primary)] font-['Manrope'] truncate">
                            {k.reading}
                          </span>
                          <span className="text-[9px] bg-[var(--bg-sidebar)] text-[var(--primary)] font-black px-1.5 py-0.5 rounded border border-[var(--primary)]/30 shrink-0">
                            {k.jlpt}
                          </span>
                        </div>
                        <span className="text-xs text-[var(--text-muted)] block truncate font-medium">
                          {k.meaning}
                        </span>
                        <span className="text-[10px] text-[var(--primary)] font-mono block truncate">
                          {k.onyomi?.split('・')[0]} · {k.kunyomi?.split('・')[0]}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={(e) => handlePlayAudio(e, k.reading)}
                      className="p-2 rounded-xl hover:bg-[var(--bg-sidebar)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors border border-transparent hover:border-[var(--primary)]/25"
                      title="Dengarkan pengucapan"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 2: KOTOBA (VOCABULARY) RESULTS */}
          {(activeTab === 'semua' || activeTab === 'kotoba') && kotobaMatches.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>Kosakata Minna no Nihongo ({kotobaMatches.length})</span>
                </span>
                {kotobaMatches.length > 8 && activeTab === 'semua' && (
                  <button
                    onClick={() => setActiveTab('kotoba')}
                    className="text-xs font-bold text-[var(--primary)] hover:underline"
                  >
                    Lihat semua ({kotobaMatches.length})
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {(activeTab === 'kotoba' ? kotobaMatches : kotobaMatches.slice(0, 8)).map((w) => (
                  <div
                    key={w.id}
                    onClick={() => {
                      saveRecentSearch(query);
                      onSelectBab(w.bab);
                      onClose();
                    }}
                    className="p-3.5 rounded-2xl border border-[var(--primary)]/20 hover:border-[var(--primary)]/50 bg-[var(--bg-sidebar)]/70 hover:bg-[var(--bg-elevated)] cursor-pointer flex items-center justify-between gap-3 transition-all group shadow-2xs"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <button
                        onClick={(e) => handlePlayAudio(e, w.kana || w.kanji)}
                        className="p-2 rounded-xl bg-[var(--bg-sidebar)] hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors border border-[var(--primary)]/25 shrink-0"
                        title="Dengarkan audio"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="kanji-font text-lg sm:text-xl font-black text-[var(--text-primary)]">
                            <FuriganaText text={w.kanji || w.kana} />
                          </span>
                          <span className="text-xs font-bold text-[var(--primary)]">
                            {w.kana}
                          </span>
                          <span className="text-[11px] font-mono text-[var(--text-muted)] hidden sm:inline">
                            ({w.romaji})
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                          {w.arti}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playClick();
                          const res = enqueueSmartReviewItem({
                            sourceType: 'vocabulary',
                            sourceId: String(w.id),
                            prompt: w.kanji || w.kana,
                            reading: w.kana,
                            romaji: w.romaji,
                            meaningId: w.arti,
                            meaningEn: w.arti,
                            hint: `Bab ${w.bab} · ${w.kategori}`,
                            exampleJp: w.sentences?.[0]?.sentence,
                            exampleId: w.sentences?.[0]?.indonesian,
                            level: w.bab <= 25 ? 'N5' : 'N4',
                          });
                          showToast(
                            res.added
                              ? `"${w.kanji || w.kana}" ditambahkan ke Smart Review`
                              : `"${w.kanji || w.kana}" diprioritaskan di Smart Review`,
                            'success'
                          );
                        }}
                        className="px-2 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30 text-[10px] font-bold hover:brightness-110 transition-all flex items-center gap-1 cursor-pointer"
                        title="Tambahkan ke Smart Review"
                      >
                        <Brain className="w-3 h-3" />
                        <span className="hidden sm:inline">+ Review</span>
                      </button>
                      <span className="text-[10px] font-bold bg-[var(--bg-sidebar)] text-[var(--text-primary)] border border-[var(--primary)]/30 px-2 py-0.5 rounded-lg">
                        Bab {w.bab}
                      </span>
                      <span className="text-[10px] font-medium text-[var(--text-muted)] hidden md:inline">
                        {w.kategori}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 3: KANA (HIRAGANA & KATAKANA) RESULTS */}
          {(activeTab === 'semua' || activeTab === 'kana') && kanaMatches.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>Aksara Kana (Hiragana & Katakana) ({kanaMatches.length})</span>
                </span>
                {kanaMatches.length > 6 && activeTab === 'semua' && (
                  <button
                    onClick={() => setActiveTab('kana')}
                    className="text-xs font-bold text-[var(--primary)] hover:underline"
                  >
                    Lihat semua kana ({kanaMatches.length})
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {(activeTab === 'kana' ? kanaMatches : kanaMatches.slice(0, 6)).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      saveRecentSearch(query);
                      onNavigate?.('kana');
                      onClose();
                    }}
                    className="p-3.5 rounded-2xl border border-[var(--primary)]/20 hover:border-[var(--primary)]/50 bg-[var(--bg-sidebar)]/70 hover:bg-[var(--bg-elevated)] cursor-pointer flex items-center justify-between gap-3 transition-all group shadow-2xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--primary-deep)] to-[var(--primary)] border border-[var(--primary)]/30 text-[var(--text-primary)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <span className="kanji-font text-2xl font-black">{item.char}</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-mono font-bold text-[var(--text-primary)] uppercase">
                            /{item.romaji}/
                          </span>
                          <span className="text-[9px] bg-[var(--bg-sidebar)] text-[var(--primary)] font-bold px-1.5 py-0.5 rounded border border-[var(--primary)]/30 uppercase">
                            {item.type}
                          </span>
                        </div>
                        {item.example && (
                          <span className="text-[11px] text-[var(--text-muted)] block truncate">
                            {item.example.word} ({item.example.meaningId})
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={(e) => handlePlayAudio(e, item.char)}
                      className="p-2 rounded-xl hover:bg-[var(--bg-sidebar)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors border border-transparent hover:border-[var(--primary)]/25"
                      title="Dengarkan pengucapan"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 4: GRAMMAR RESULTS */}
          {activeTab === 'semua' && grammarMatches.length > 0 && onNavigate && (
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Tata Bahasa JLPT ({grammarMatches.length})</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {grammarMatches.slice(0, 4).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      saveRecentSearch(query);
                      onNavigate('grammar');
                      onClose();
                    }}
                    className="p-3 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] bg-[var(--bg-sidebar)]/70 hover:bg-[var(--bg-elevated)] text-left flex items-center justify-between gap-2 transition-all cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                        {g.pattern} <span className="text-[var(--accent)]">· {g.level}</span>
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">{g.meaning}</p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 5: JUKUGO RESULTS */}
          {activeTab === 'semua' && jukugoMatches.length > 0 && onNavigate && (
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Jukugo (Gabungan Kanji) ({jukugoMatches.length})</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {jukugoMatches.slice(0, 4).map((jk) => (
                  <button
                    key={jk.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      saveRecentSearch(query);
                      onNavigate('skills');
                      onClose();
                    }}
                    className="p-3 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] bg-[var(--bg-sidebar)]/70 hover:bg-[var(--bg-elevated)] text-left flex items-center justify-between gap-2 transition-all cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                        {jk.word} ({jk.hiragana}) <span className="text-[var(--accent)]">· {jk.level}</span>
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">
                        {jk.meaningId} · {jk.meaningEn}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* NO RESULTS FOUND */}
          {q && totalResults === 0 && (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[var(--bg-sidebar)] text-[var(--primary)] mx-auto flex items-center justify-center border border-[var(--primary)]/25">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="font-black text-base text-[var(--text-primary)] font-['Manrope']">
                Tidak Ditemukan Hasil
              </h4>
              <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
                Tidak ada Kanji, Kosakata, atau Kana yang cocok dengan kata pencarian <strong>"{query}"</strong>. Coba periksa ejaan romaji atau gunakan kata kunci umum lainnya.
              </p>
            </div>
          )}

        </div>

        {/* Modal Footer Bar with Keyboard Hints */}
        <div className="px-6 py-3 border-t border-[var(--primary)]/20 bg-[var(--bg-sidebar)]/60 flex items-center justify-between text-[11px] text-[var(--text-muted)] font-medium">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="font-mono bg-[var(--bg-sidebar)] px-1.5 py-0.5 rounded border border-[var(--primary)]/25 text-[10px] text-[var(--text-primary)]">↵</kbd>
              <span>Simpan Riwayat</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="font-mono bg-[var(--bg-sidebar)] px-1.5 py-0.5 rounded border border-[var(--primary)]/25 text-[10px] text-[var(--text-primary)]">ESC</kbd>
              <span>Tutup</span>
            </span>
          </div>

          <span className="font-bold text-[var(--primary)]">
            ZENORA Global Search
          </span>
        </div>

      </div>
    </div>
  );
};
