import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Layers,
  ShieldAlert,
  Volume2,
  XCircle,
} from 'lucide-react';
import { speakJapanese, sound } from '../utils/audio';
import type { SswLessonChapter, SswSectorData } from '../types/ssw';

interface SswVisualLearningProps {
  sector: SswSectorData;
  chapter?: SswLessonChapter;
}

const WORKPLACE_SAFETY_SIGNS = [
  {
    id: 'sign-no-entry',
    jp: '立入禁止',
    kana: 'たちいりきんし',
    meaning: 'Dilarang Masuk (Area Terbatas)',
    desc: 'Menandakan zona berisiko tinggi seperti bawah lintasan crane, area mesin aktif, atau ruang bertegangan tinggi.',
    svgColor: '#D66C72',
  },
  {
    id: 'sign-ppe',
    jp: '保護具着用',
    kana: 'ほごぐちゃくよう',
    meaning: 'Wajib Memakai APD',
    desc: 'Wajib mengenakan helm, kacamata pelindung, masker, atau sarung tangan sesuai standar area kerja.',
    svgColor: '#38A6C8',
  },
  {
    id: 'sign-no-fire',
    jp: '火気厳禁',
    kana: 'かきげんきん',
    meaning: 'Dilarang Keras Api / Percikan',
    desc: 'Area mengandung bahan mudah terbakar seperti pelarut cat, gas, atau baterai lithium.',
    svgColor: '#D6A044',
  },
  {
    id: 'sign-caution-entangle',
    jp: '回転物注意',
    kana: 'かいてんぶつちゅうい',
    meaning: 'Awas Benda Berputar',
    desc: 'Mesin dengan poros/roll berputar: dilarang memakai pakaian longgar atau sarung tangan kain.',
    svgColor: '#299B78',
  },
];

export const SswVisualLearning: React.FC<SswVisualLearningProps> = ({ sector, chapter }) => {
  const activeDiagram =
    chapter?.visualDiagram ||
    sector.chapters.find((c) => Boolean(c.visualDiagram))?.visualDiagram;

  const [selectedStepIdx, setSelectedStepIdx] = useState(0);
  const [selectedSignId, setSelectedSignId] = useState(WORKPLACE_SAFETY_SIGNS[0].id);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [matchedTerms, setMatchedTerms] = useState<Record<string, boolean>>({});
  const [pickedTermJp, setPickedTermJp] = useState<string | null>(null);

  const visualTerms = (chapter?.keyTerms || sector.chapters.flatMap((c) => c.keyTerms)).slice(0, 4);

  const activeSign =
    WORKPLACE_SAFETY_SIGNS.find((s) => s.id === selectedSignId) || WORKPLACE_SAFETY_SIGNS[0];

  return (
    <div className="space-y-4">
      {/* 1. Interactive Diagram / Process Flow Explorer */}
      {activeDiagram && activeDiagram.items.length > 0 && (
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                Interactive Diagram Explorer
              </span>
              <h4 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[var(--accent)]" />
                <span>{activeDiagram.title}</span>
              </h4>
            </div>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Klik tahap untuk detail
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {activeDiagram.items.map((item, idx) => {
              const active = idx === selectedStepIdx;
              return (
                <button
                  key={`${item.label}-${idx}`}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSelectedStepIdx(idx);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)]/50'
                  }`}
                >
                  <span className="text-[10px] font-mono font-bold text-[var(--accent)] block">
                    Langkah {idx + 1}
                  </span>
                  <span className="text-xs font-black block mt-0.5">{item.label}</span>
                </button>
              );
            })}
          </div>

          {activeDiagram.items[selectedStepIdx] && (
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-black text-[var(--accent)]">
                  {activeDiagram.items[selectedStepIdx].label}
                </p>
                <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                  {activeDiagram.items[selectedStepIdx].description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakJapanese(activeDiagram.items[selectedStepIdx].label)}
                className="px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-xs font-bold text-[var(--accent)] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Audio</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 2. Interactive Safety Sign Recognition (JIS Workplace Visuals) */}
      <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
              Safety Recognition · {sector.name}
            </span>
            <h4 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[var(--accent)]" />
              <span>Pengenalan Rambu Keselamatan Kerja Jepang (K3)</span>
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {WORKPLACE_SAFETY_SIGNS.map((sign) => {
            const active = sign.id === selectedSignId;
            return (
              <button
                key={sign.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedSignId(sign.id);
                  setQuizAnswer(null);
                }}
                className={`p-3 rounded-xl border text-center transition-all cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border)] hover:border-[var(--accent)]/50'
                }`}
              >
                <svg
                  viewBox="0 0 64 40"
                  className="w-14 h-9 mx-auto"
                  aria-label={sign.meaning}
                >
                  <rect
                    x="2"
                    y="2"
                    width="60"
                    height="36"
                    rx="6"
                    fill="none"
                    stroke={sign.svgColor}
                    strokeWidth="2.5"
                  />
                  <text
                    x="32"
                    y="25"
                    textAnchor="middle"
                    fill={sign.svgColor}
                    fontSize="11"
                    fontWeight="bold"
                  >
                    {sign.jp}
                  </text>
                </svg>
                <p className="text-[11px] font-bold text-[var(--text-primary)] truncate">
                  {sign.meaning}
                </p>
              </button>
            );
          })}
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-black text-[var(--text-primary)]">
                {activeSign.jp} <span className="text-xs font-semibold text-[var(--accent)]">({activeSign.kana})</span>
              </p>
              <p className="text-xs font-bold text-[var(--text-secondary)] mt-0.5">{activeSign.meaning}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{activeSign.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => speakJapanese(activeSign.kana)}
              className="p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[var(--accent)] cursor-pointer shrink-0"
              title="Putar audio rambu"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="pt-2 border-t border-[var(--border)] space-y-2">
            <span className="text-[11px] font-bold text-[var(--text-muted)] flex items-center gap-1">
              <Eye className="w-3 h-3 text-[var(--accent)]" />
              <span>Cek Cepat Visual: Rambu di atas melarang/mewajibkan apa?</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {WORKPLACE_SAFETY_SIGNS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setQuizAnswer(opt.id);
                    if (opt.id === activeSign.id) sound.playCorrect();
                    else sound.playIncorrect();
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                    quizAnswer === opt.id
                      ? opt.id === activeSign.id
                        ? 'bg-[var(--success)]/15 border-[var(--success)] text-[var(--success)]'
                        : 'bg-[var(--destructive)]/15 border-[var(--destructive)] text-[var(--destructive)]'
                      : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'
                  }`}
                >
                  {quizAnswer === opt.id &&
                    (opt.id === activeSign.id ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <XCircle className="w-3 h-3" />
                    ))}
                  <span>{opt.meaning}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Interactive Visual Vocabulary Matching */}
      {visualTerms.length >= 2 && (
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                Visual Vocabulary · Latihan Cocokkan Istilah
              </span>
              <h4 className="text-sm font-black text-[var(--text-primary)]">
                Cocokkan Istilah Kerja Jepang dengan Artinya
              </h4>
            </div>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              {Object.keys(matchedTerms).length}/{visualTerms.length} cocok
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              {visualTerms.map((term) => {
                const isDone = Boolean(matchedTerms[term.japanese]);
                const isPicked = pickedTermJp === term.japanese;
                return (
                  <button
                    key={term.japanese}
                    type="button"
                    disabled={isDone}
                    onClick={() => {
                      sound.playClick();
                      setPickedTermJp(term.japanese);
                      speakJapanese(term.kana);
                    }}
                    className={`w-full p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                      isDone
                        ? 'bg-[var(--success)]/15 border-[var(--success)]/40 text-[var(--success)] opacity-75'
                        : isPicked
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)]'
                    }`}
                  >
                    <span>
                      {term.japanese}{' '}
                      <span className="text-[11px] font-normal text-[var(--text-secondary)]">
                        ({term.kana})
                      </span>
                    </span>
                    <Volume2 className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              {[...visualTerms]
                .sort((a, b) => a.indonesian.localeCompare(b.indonesian))
                .map((term) => {
                  const isDone = Boolean(matchedTerms[term.japanese]);
                  return (
                    <button
                      key={`id-${term.japanese}`}
                      type="button"
                      disabled={isDone || !pickedTermJp}
                      onClick={() => {
                        if (!pickedTermJp) return;
                        if (pickedTermJp === term.japanese) {
                          sound.playCorrect();
                          setMatchedTerms((prev) => ({ ...prev, [term.japanese]: true }));
                          setPickedTermJp(null);
                        } else {
                          sound.playIncorrect();
                        }
                      }}
                      className={`w-full p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                        isDone
                          ? 'bg-[var(--success)]/15 border-[var(--success)]/40 text-[var(--success)]'
                          : pickedTermJp
                          ? 'bg-[var(--bg-elevated)] border-[var(--border)] hover:border-[var(--accent)] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-elevated)]/60 border-[var(--border)] text-[var(--text-muted)]'
                      }`}
                    >
                      {term.indonesian}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Asset Provenance Note */}
      <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)] px-1">
        <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
        <span>
          Aset diagram dan rambu keselamatan dibuat secara vektor internal oleh ZENORA mengacu pada standar JIS Z 9103 &amp; kementerian terkait (bebas hak cipta pihak ketiga).
        </span>
      </div>
    </div>
  );
};
