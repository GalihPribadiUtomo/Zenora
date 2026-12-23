import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Database, BookOpen, Download } from 'lucide-react';
import { KANJI_DATA } from '../../data/kanjiData';
import { KOTOBA_DATA } from '../../data/kotobaData';
import { GRAMMAR_DATA } from '../../data/grammarData';
import { LISTENING_EXERCISES, READING_PASSAGES } from '../../data/skillCentersData';
import { QUESTION_BANK_DATA } from '../../data/questionBankData';
import {
  ADVANCED_KANJI_ITEMS,
  JLPT_ADVANCED_VOCAB,
  JlptCurriculumLevel,
} from '../../data/jlptN3toN1Data';
import { EXPANDED_KANJI_N3_N1 } from '../../data/kanjiExpandedN3toN1';
import { JUKUGO_DATA, RADICAL_DATA, SOURCE_ATTRIBUTIONS } from '../../data/jukugoAndRadicalsData';
import { EXPANDED_JUKUGO_DATA } from '../../data/jukugoExpandedData';
import { getDictionaryQualityMetrics } from '../../utils/dictionaryService';

export const AdminContentAuditPanel: React.FC = () => {
  const audit = useMemo(() => {
    const allKanji = [...KANJI_DATA, ...ADVANCED_KANJI_ITEMS, ...EXPANDED_KANJI_N3_N1];
    const allJukugo = [...JUKUGO_DATA, ...EXPANDED_JUKUGO_DATA];
    const levels: JlptCurriculumLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

    const byLevel = levels.map((lvl) => {
      const kanji = allKanji.filter((k) => k.jlpt === lvl).length;
      const jukugo = allJukugo.filter((j) => j.level === lvl).length;
      const vocab =
        lvl === 'N5'
          ? KOTOBA_DATA.filter((w) => w.bab <= 25).length
          : lvl === 'N4'
          ? KOTOBA_DATA.filter((w) => w.bab > 25).length
          : JLPT_ADVANCED_VOCAB.filter((v) => v.level === lvl).length;
      const grammar = GRAMMAR_DATA.filter((g) => g.level === lvl).length;
      const reading = READING_PASSAGES.filter((r) => r.level === lvl).length;
      const listening = LISTENING_EXERCISES.filter((l) => l.level === lvl).length;
      const bank = QUESTION_BANK_DATA.filter((q) => q.level === lvl).length;

      const checks = [kanji > 0, jukugo > 0, vocab > 0, grammar > 0, reading > 0, listening > 0, bank > 0];
      const pct = Math.round((checks.filter(Boolean).length / checks.length) * 100);
      return { lvl, kanji, jukugo, vocab, grammar, reading, listening, bank, pct };
    });

    const missingStrokeCount = allKanji.filter((k) => !k.strokeCount || k.strokeCount <= 0).length;
    const missingOnyomi = allKanji.filter((k) => !k.onyomi || k.onyomi === '-' || k.onyomi === '—');
    const missingKunyomi = allKanji.filter((k) => !k.kunyomi || k.kunyomi === '-' || k.kunyomi === '—');
    const missingExamples = allKanji.filter((k) => !k.examples || k.examples.length === 0);
    const missingRadicals = allKanji.filter((k) => !k.radicals);
    const completeReadings = allKanji.filter(
      (k) => k.onyomi && k.onyomi !== '-' && k.kunyomi && k.kunyomi !== '-'
    ).length;
    const missingJukugoFurigana = allJukugo.filter((j) => !j.furigana || !j.hiragana).length;
    const dupKanji = allKanji.length - new Set(allKanji.map((k) => k.kanji)).size;
    const dupJukugo = allJukugo.length - new Set(allJukugo.map((j) => j.word)).size;

    return {
      byLevel,
      totals: {
        kanji: allKanji.length,
        jukugo: allJukugo.length,
        radicals: RADICAL_DATA.length,
        vocab: KOTOBA_DATA.length + JLPT_ADVANCED_VOCAB.length,
        grammar: GRAMMAR_DATA.length,
        reading: READING_PASSAGES.length,
        listening: LISTENING_EXERCISES.length,
        bank: QUESTION_BANK_DATA.length,
      },
      kanjiAudit: {
        completeReadings,
        missingOnyomiCount: missingOnyomi.length,
        missingKunyomiCount: missingKunyomi.length,
        missingExamplesCount: missingExamples.length,
        missingRadicalsCount: missingRadicals.length,
        sampleMissingExamples: missingExamples.slice(0, 24).map((k) => ({ kanji: k.kanji, jlpt: k.jlpt, meaning: k.meaning })),
        sampleMissingOnyomi: missingOnyomi.slice(0, 24).map((k) => ({ kanji: k.kanji, jlpt: k.jlpt, meaning: k.meaning })),
      },
      integrity: {
        missingStrokeCount,
        missingJukugoFurigana,
        dupKanji,
        dupJukugo,
        allVerified:
          missingStrokeCount === 0 &&
          missingJukugoFurigana === 0 &&
          dupKanji === 0 &&
          dupJukugo === 0,
      },
    };
  }, []);

  const dictMetrics = useMemo(() => getDictionaryQualityMetrics(), []);
  const [auditFilter, setAuditFilter] = useState<'none' | 'missing-examples' | 'missing-onyomi'>('none');

  const handleExportAuditJson = () => {
    const blob = new Blob([JSON.stringify(audit, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zenora-kanji-audit-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <section className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
              <Database className="w-5 h-5 text-[var(--accent)]" />
              <span>Automated Content Audit (N5–N1)</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Perhitungan langsung dari dataset produksi aktual ZENORA tanpa angka simulasi.
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${
              audit.integrity.allVerified
                ? 'bg-[var(--success-bg)] text-[var(--success)]'
                : 'bg-[var(--warning-bg)] text-[var(--warning)]'
            }`}
          >
            {audit.integrity.allVerified ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5" />
            )}
            <span>{audit.integrity.allVerified ? 'VERIFIED' : 'NEEDS REVIEW'}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Kanji (N5–N1)', value: audit.totals.kanji },
            { label: 'Total Jukugo', value: audit.totals.jukugo },
            { label: 'Total Kosakata', value: audit.totals.vocab },
            { label: 'Tata Bahasa / Soal', value: `${audit.totals.grammar} / ${audit.totals.bank}` },
          ].map((c) => (
            <div key={c.label} className="p-3.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
              <p className="text-[11px] text-[var(--text-secondary)]">{c.label}</p>
              <p className="text-xl font-black text-[var(--text-primary)] mt-0.5">{c.value}</p>
            </div>
          ))}
        </div>

        {/* Detailed Kanji Audit Diagnostics */}
        <div className="pt-3 border-t border-[var(--border)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
              Diagnostik Kelengkapan Database Kanji
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAuditFilter(auditFilter === 'missing-examples' ? 'none' : 'missing-examples')}
                className="px-3 py-1 rounded-lg text-[11px] font-semibold bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Tanpa Jukugo ({audit.kanjiAudit.missingExamplesCount})
              </button>
              <button
                type="button"
                onClick={() => setAuditFilter(auditFilter === 'missing-onyomi' ? 'none' : 'missing-onyomi')}
                className="px-3 py-1 rounded-lg text-[11px] font-semibold bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Tanpa Onyomi ({audit.kanjiAudit.missingOnyomiCount})
              </button>
              <button
                type="button"
                onClick={handleExportAuditJson}
                className="px-3 py-1 rounded-lg text-[11px] font-bold bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40 inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>Export Audit JSON</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
              <span className="text-[10px] text-[var(--text-secondary)] block">Bacaan Lengkap</span>
              <strong className="text-sm text-[var(--success)]">{audit.kanjiAudit.completeReadings}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
              <span className="text-[10px] text-[var(--text-secondary)] block">Tanpa Onyomi</span>
              <strong className="text-sm text-[var(--text-primary)]">{audit.kanjiAudit.missingOnyomiCount}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
              <span className="text-[10px] text-[var(--text-secondary)] block">Tanpa Kunyomi</span>
              <strong className="text-sm text-[var(--text-primary)]">{audit.kanjiAudit.missingKunyomiCount}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
              <span className="text-[10px] text-[var(--text-secondary)] block">Tanpa Jukugo</span>
              <strong className="text-sm text-[var(--warning)]">{audit.kanjiAudit.missingExamplesCount}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
              <span className="text-[10px] text-[var(--text-secondary)] block">Duplikat Kanji</span>
              <strong className="text-sm text-[var(--success)]">{audit.integrity.dupKanji}</strong>
            </div>
          </div>

          {auditFilter !== 'none' && (
            <div className="p-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
              <p className="text-[11px] font-bold text-[var(--text-secondary)] mb-2">
                Sampel Karakter ({auditFilter === 'missing-examples' ? 'Tanpa Contoh Jukugo' : 'Tanpa Onyomi'}):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(auditFilter === 'missing-examples'
                  ? audit.kanjiAudit.sampleMissingExamples
                  : audit.kanjiAudit.sampleMissingOnyomi
                ).map((item) => (
                  <span
                    key={item.kanji}
                    className="px-2 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
                    title={`${item.jlpt}: ${item.meaning}`}
                  >
                    <span className="kanji-font font-bold">{item.kanji}</span> ({item.jlpt})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Dictionary Quality Metrics */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
            Kualitas Database Japanese Dictionary Center
          </h3>
          <span className="text-xs font-mono text-[var(--accent)]">
            {dictMetrics.totalEntries.toLocaleString('id-ID')} Total Entri
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
          <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
            <span className="text-[10px] text-[var(--text-secondary)] block">Arti Indonesia</span>
            <strong className="text-sm text-[var(--success)]">{dictMetrics.withIndonesian.toLocaleString('id-ID')}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
            <span className="text-[10px] text-[var(--text-secondary)] block">Arti English</span>
            <strong className="text-sm text-[var(--success)]">{dictMetrics.withEnglish.toLocaleString('id-ID')}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
            <span className="text-[10px] text-[var(--text-secondary)] block">Furigana / Kana</span>
            <strong className="text-sm text-[var(--text-primary)]">{dictMetrics.withFurigana.toLocaleString('id-ID')}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
            <span className="text-[10px] text-[var(--text-secondary)] block">Contoh Kalimat</span>
            <strong className="text-sm text-[var(--text-primary)]">{dictMetrics.withExamples.toLocaleString('id-ID')}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
            <span className="text-[10px] text-[var(--text-secondary)] block">Perlu Diperiksa</span>
            <strong className="text-sm text-[var(--warning)]">{dictMetrics.needsReview.toLocaleString('id-ID')}</strong>
          </div>
        </div>
      </section>

      {/* Matrix Table per Level */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-3">
        <h3 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
          Cakupan Materi per Level JLPT
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                <th className="py-2 px-3">Level</th>
                <th className="py-2 px-3">Kanji</th>
                <th className="py-2 px-3">Jukugo</th>
                <th className="py-2 px-3">Kosakata</th>
                <th className="py-2 px-3">Grammar</th>
                <th className="py-2 px-3">Reading</th>
                <th className="py-2 px-3">Listening</th>
                <th className="py-2 px-3">Soal</th>
                <th className="py-2 px-3">Cakupan Kategori</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--divider)]">
              {audit.byLevel.map((row) => (
                <tr key={row.lvl}>
                  <td className="py-2.5 px-3 font-black text-[var(--text-primary)]">{row.lvl}</td>
                  <td className="py-2.5 px-3">{row.kanji}</td>
                  <td className="py-2.5 px-3">{row.jukugo}</td>
                  <td className="py-2.5 px-3">{row.vocab}</td>
                  <td className="py-2.5 px-3">{row.grammar}</td>
                  <td className="py-2.5 px-3">{row.reading}</td>
                  <td className="py-2.5 px-3">{row.listening}</td>
                  <td className="py-2.5 px-3">{row.bank}</td>
                  <td className="py-2.5 px-3 font-bold text-[var(--accent)]">{row.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quality & Source Attribution */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-2.5 text-xs">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Pemeriksaan Integritas Data</h3>
          <p className="text-[var(--text-secondary)]">Kanji tanpa strokeCount: <strong>{audit.integrity.missingStrokeCount}</strong></p>
          <p className="text-[var(--text-secondary)]">Jukugo tanpa furigana: <strong>{audit.integrity.missingJukugoFurigana}</strong></p>
          <p className="text-[var(--text-secondary)]">Duplikat karakter Kanji: <strong>{audit.integrity.dupKanji}</strong></p>
          <p className="text-[var(--text-secondary)]">Duplikat Jukugo: <strong>{audit.integrity.dupJukugo}</strong></p>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-2.5 text-xs">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[var(--accent)]" />
            <span>Referensi &amp; Lisensi Sumber</span>
          </h3>
          {SOURCE_ATTRIBUTIONS.map((src) => (
            <div key={src.name} className="p-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
              <p className="font-bold text-[var(--text-primary)]">
                {src.name} <span className="text-[var(--accent)]">({src.license})</span>
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">{src.role}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
