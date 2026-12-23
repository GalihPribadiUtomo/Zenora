import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  ArrowLeftRight,
  Sparkles,
  ExternalLink,
  Brain,
} from 'lucide-react';
import { enqueueSmartReviewItem } from '../utils/smartReviewService';
import { showToast } from '../utils/toastService';
import { GRAMMAR_DATA, GrammarLevel, GrammarPoint } from '../data/grammarData';
import { FuriganaText } from './FuriganaText';
import { speakJapanese, sound } from '../utils/audio';
import { ZBadge } from './ui/DesignSystem';
import { PageHeader } from './common/PageHeader';

interface GrammarCenterSectionProps {
  onNavigateChapter?: (bab: number) => void;
}

const GRAMMAR_MASTERY_KEY = 'zenora_mastered_grammar_v1';

export const GrammarCenterSection: React.FC<GrammarCenterSectionProps> = ({
  onNavigateChapter,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<GrammarLevel | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(GRAMMAR_MASTERY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const toggleMastered = (id: string) => {
    sound.playClick();
    setMasteredIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(GRAMMAR_MASTERY_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const filteredPoints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GRAMMAR_DATA.filter((item) => {
      if (selectedLevel !== 'ALL' && item.level !== selectedLevel) return false;
      if (!q) return true;
      return (
        item.pattern.toLowerCase().includes(q) ||
        item.reading.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q)
      );
    });
  }, [selectedLevel, searchQuery]);

  const levels: (GrammarLevel | 'ALL')[] = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'];

  return (
    <div className="space-y-6 animate-fade-in text-left max-w-6xl mx-auto pb-16">
      <PageHeader
        sectionLabel="Pembelajaran"
        title="Tata Bahasa (Bunpou)"
        badge="JLPT N5–N1"
        description="Pelajari pola kalimat terstruktur berdasarkan level JLPT lengkap dengan aturan pembentukan, nuansa penggunaan, kesalahan umum, dan audio contoh kalimat."
        rightSlot={
          <div className="px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-center shrink-0">
            <div className="text-lg font-black text-[var(--accent)] font-['Manrope']">
              {masteredIds.length} / {GRAMMAR_DATA.length}
            </div>
            <div className="text-[11px] font-semibold text-[var(--text-secondary)]">Pola Dikuasai</div>
          </div>
        }
      />

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-[var(--card-shadow)]">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari pola tata bahasa, arti, atau kata kunci..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--input)] border border-[var(--border)] text-sm text-[var(--text-primary)] focus:outline-hidden focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {levels.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedLevel(lvl);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedLevel === lvl
                    ? 'bg-[var(--accent)] text-[#10151C] shadow-xs'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)]'
                }`}
              >
                {lvl === 'ALL' ? 'Semua Level' : `JLPT ${lvl}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grammar Cards */}
      <div className="grid grid-cols-1 gap-5">
        {filteredPoints.map((gp: GrammarPoint) => {
          const isMastered = masteredIds.includes(gp.id);
          return (
            <div
              key={gp.id}
              className={`p-5 sm:p-6 rounded-2xl border transition-all space-y-4 shadow-[var(--card-shadow)] ${
                isMastered
                  ? 'bg-[var(--success-bg)] border-[var(--success-border)]'
                  : 'bg-[var(--bg-card)] border-[var(--border)]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <ZBadge variant="primary">JLPT {gp.level}</ZBadge>
                    <ZBadge variant="violet">{gp.register}</ZBadge>
                    {gp.bab && onNavigateChapter && (
                      <button
                        type="button"
                        onClick={() => onNavigateChapter(gp.bab!)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--primary)] hover:underline cursor-pointer"
                      >
                        <span>Minna Bab {gp.bab}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] japanese-text pt-1">
                    {gp.pattern}
                  </h2>
                  <p className="text-sm font-bold text-[var(--primary)]">{gp.meaning}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      const res = enqueueSmartReviewItem({
                        sourceType: 'grammar',
                        sourceId: gp.id,
                        prompt: gp.pattern,
                        reading: gp.reading,
                        meaningId: gp.meaning,
                        meaningEn: gp.meaning,
                        hint: `Struktur: ${gp.structure}`,
                        exampleJp: gp.examples?.[0]?.japanese,
                        exampleId: gp.examples?.[0]?.indonesian,
                        level: gp.level,
                      });
                      showToast(
                        res.added
                          ? `Pola "${gp.pattern}" ditambahkan ke Smart Review`
                          : `Pola "${gp.pattern}" diprioritaskan di Smart Review`,
                        'success'
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border bg-[var(--accent-soft)] border-[var(--accent)]/30 text-[var(--accent)] hover:brightness-110 transition-all cursor-pointer"
                    title="Tambahkan pola tata bahasa ke Smart Review"
                  >
                    <Brain className="w-3.5 h-3.5" />
                    <span>+ Review</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleMastered(gp.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer shrink-0 ${
                      isMastered
                        ? 'bg-[var(--bg-card)] border-[var(--success-border)] text-[var(--success)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--primary)]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isMastered ? 'Sudah Dikuasai' : 'Tandai Dikuasai'}</span>
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs sm:text-sm space-y-1">
                <div>
                  <span className="font-black text-[var(--primary)]">Struktur: </span>
                  <span className="font-semibold text-[var(--text-primary)]">{gp.structure}</span>
                </div>
                <div>
                  <span className="font-black text-[var(--accent-violet)]">Konjugasi: </span>
                  <span className="font-medium text-[var(--text-secondary)]">{gp.conjugationRule}</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {gp.explanation}
              </p>

              {(gp.commonMistake || gp.similarTo) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {gp.commonMistake && (
                    <div className="p-3 rounded-2xl bg-[var(--warning-bg)] border border-[var(--border)] text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-black text-[var(--warning)]">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Kesalahan Umum</span>
                      </div>
                      <p className="text-[var(--text-primary)]">{gp.commonMistake}</p>
                    </div>
                  )}
                  {gp.similarTo && (
                    <div className="p-3 rounded-2xl bg-[var(--accent-soft)] border border-[var(--border)] text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-black text-[var(--primary)]">
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                        <span>Perbandingan: {gp.similarTo.pattern}</span>
                      </div>
                      <p className="text-[var(--text-primary)]">{gp.similarTo.difference}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Examples */}
              <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[var(--text-muted)]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Contoh Kalimat</span>
                </div>
                {gp.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-base font-bold text-[var(--text-primary)] japanese-text">
                        <FuriganaText text={ex.japanese} />
                      </p>
                      <p className="text-xs font-semibold text-[var(--primary)]">{ex.romaji}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{ex.indonesian}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakJapanese(ex.japanese)}
                      className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-[var(--primary)] hover:border-[var(--primary)] cursor-pointer shrink-0"
                      title="Dengarkan pelafalan"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Kasual vs Sopan / Keigo Comparison Guide */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
        <div>
          <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-[var(--accent)]" />
            <span>Perbandingan Kasual (普通形) vs Sopan / Keigo (丁寧語・敬語)</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Bandingkan gaya bicara sehari-hari dengan bentuk sopan dan formal kerja di Jepang.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                <th className="py-2.5 px-3 font-bold">Arti</th>
                <th className="py-2.5 px-3 font-bold">Kasual (Teman)</th>
                <th className="py-2.5 px-3 font-bold">Sopan (Teineigo)</th>
                <th className="py-2.5 px-3 font-bold">Keigo (Kerja / Atasan)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--divider)]">
              {[
                {
                  meaning: 'Makan / Minum',
                  casual: '食べる / 飲む',
                  polite: '食べます / 飲みます',
                  keigo: '召し上がります / いただきます',
                },
                {
                  meaning: 'Pergi / Datang',
                  casual: '行く / 来る',
                  polite: '行きます / 来ます',
                  keigo: 'いらっしゃいます / 参ります',
                },
                {
                  meaning: 'Melakukan',
                  casual: 'する',
                  polite: 'します',
                  keigo: 'なさいます / いたします',
                },
                {
                  meaning: 'Mengerti / Tahu',
                  casual: 'わかる / 知っている',
                  polite: 'わかります / 知っています',
                  keigo: '承知いたしました / 存じております',
                },
                {
                  meaning: 'Mengatakan / Menyebut',
                  casual: '言う',
                  polite: '言います',
                  keigo: 'おっしゃいます / 申します',
                },
              ].map((row) => (
                <tr key={row.meaning} className="hover:bg-[var(--surface-secondary)]/60">
                  <td className="py-2.5 px-3 font-bold text-[var(--text-primary)]">{row.meaning}</td>
                  <td className="py-2.5 px-3 japanese-text text-[var(--text-secondary)]">{row.casual}</td>
                  <td className="py-2.5 px-3 japanese-text text-[var(--text-primary)] font-semibold">{row.polite}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="japanese-text font-bold text-[var(--accent)]">{row.keigo}</span>
                      <button
                        type="button"
                        onClick={() => speakJapanese(row.keigo)}
                        className="p-1 rounded-lg bg-[var(--surface-secondary)] hover:bg-[var(--border)] text-[var(--text-primary)] cursor-pointer shrink-0"
                        aria-label={`Dengarkan ${row.meaning}`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
