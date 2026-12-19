import React, { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';

interface QuizHistoryItem {
  id?: string;
  date?: string;
  timestamp?: number;
  score: number;
  total?: number;
  subject?: string;
  mode?: string;
}

interface LearningStatsWidgetProps {
  quizHistory: QuizHistoryItem[];
  learnedKotobaCount: number;
  learnedKanjiCount: number;
  learnedGrammarCount?: number;
  totalKotoba?: number;
  totalKanji?: number;
  totalGrammar?: number;
}

type TimeRange = '7D' | '30D' | '90D';

const TIME_RANGES: Array<{ id: TimeRange; label: string; days: number }> = [
  { id: '7D', label: '7D', days: 7 },
  { id: '30D', label: '30D', days: 30 },
  { id: '90D', label: '90D', days: 90 },
];

export const LearningStatsWidget: React.FC<LearningStatsWidgetProps> = ({
  quizHistory,
  learnedKotobaCount,
  learnedKanjiCount,
  learnedGrammarCount = 0,
  totalKotoba = 2910,
  totalKanji = 424,
  totalGrammar = 10,
}) => {
  const [range, setRange] = useState<TimeRange>('30D');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const filteredHistory = useMemo(() => {
    const days = TIME_RANGES.find((r) => r.id === range)?.days ?? 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return (quizHistory || []).filter((item) => {
      const ts = item.timestamp
        ? item.timestamp
        : item.date
        ? Date.parse(item.date)
        : 0;
      if (!ts || Number.isNaN(ts)) return true;
      return ts >= cutoff;
    });
  }, [quizHistory, range]);

  const avgAccuracy = useMemo(() => {
    if (!filteredHistory.length) return 0;
    const sum = filteredHistory.reduce((acc, q) => {
      const pct = q.total && q.total > 0 ? Math.round((q.score / q.total) * 100) : q.score;
      return acc + Math.min(100, Math.max(0, pct));
    }, 0);
    return Math.round(sum / filteredHistory.length);
  }, [filteredHistory]);

  // Build real points only from actual recorded quiz sessions (never pad missing slots with 0%)
  const realPoints = useMemo(() => {
    const recent = filteredHistory.slice(-8);
    return recent.map((item, idx) => {
      const pct = item.total && item.total > 0 ? Math.round((item.score / item.total) * 100) : item.score;
      const clamped = Math.min(100, Math.max(0, pct));
      const dateStr = item.date
        ? new Date(item.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })
        : `Sesi ${idx + 1}`;
      return {
        label: dateStr,
        subject: item.subject || 'Latihan',
        accuracy: clamped,
      };
    });
  }, [filteredHistory]);

  const chartModel = useMemo(() => {
    const count = realPoints.length;
    const coords = realPoints.map((pt, i) => {
      const xPct = count === 1 ? 50 : (i / (count - 1)) * 100;
      const yPct = 100 - pt.accuracy;
      return { ...pt, xPct, yPct };
    });

    const linePath =
      coords.length >= 2
        ? coords
            .map((pt, i, arr) => {
              if (i === 0) return `M ${pt.xPct.toFixed(2)} ${pt.yPct.toFixed(2)}`;
              const prev = arr[i - 1];
              const midX = ((prev.xPct + pt.xPct) / 2).toFixed(2);
              return `C ${midX} ${prev.yPct.toFixed(2)}, ${midX} ${pt.yPct.toFixed(2)}, ${pt.xPct.toFixed(2)} ${pt.yPct.toFixed(2)}`;
            })
            .join(' ')
        : '';

    const areaPath =
      coords.length >= 2
        ? `${linePath} L ${coords[coords.length - 1].xPct.toFixed(2)} 100 L ${coords[0].xPct.toFixed(2)} 100 Z`
        : '';

    return { coords, linePath, areaPath };
  }, [realPoints]);

  const kotobaPct = totalKotoba > 0 ? Math.min(100, Math.round((learnedKotobaCount / totalKotoba) * 100)) : 0;
  const kanjiPct = totalKanji > 0 ? Math.min(100, Math.round((learnedKanjiCount / totalKanji) * 100)) : 0;
  const grammarPct = totalGrammar > 0 ? Math.min(100, Math.round((learnedGrammarCount / totalGrammar) * 100)) : 0;

  const legends = [
    { label: 'Kosakata', value: `${kotobaPct}%`, dotClass: 'bg-[var(--accent)]' },
    { label: 'Kanji', value: `${kanjiPct}%`, dotClass: 'bg-[var(--primary)]' },
    { label: 'Grammar', value: `${grammarPct}%`, dotClass: 'bg-[var(--success)]' },
    { label: 'Akurasi', value: `${avgAccuracy}%`, dotClass: 'bg-[var(--secondary)]' },
  ];

  const activePoint = hoverIdx !== null ? chartModel.coords[hoverIdx] : chartModel.coords[chartModel.coords.length - 1];

  return (
    <div className="h-full bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--card-shadow)] flex flex-col justify-between gap-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
              Progress Belajar
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-1 p-0.5 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]">
          {TIME_RANGES.map((item) => {
            const active = range === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRange(item.id);
                  setHoverIdx(null);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart or Empty State */}
      {realPoints.length === 0 ? (
        <div className="flex-1 min-h-[136px] flex flex-col items-center justify-center text-center px-4 py-5 rounded-xl bg-[var(--surface-secondary)]/60 border border-[var(--border)]">
          <p className="text-xs font-bold text-[var(--text-primary)]">
            Belum ada riwayat kuis pada periode {range}
          </p>
          <p className="text-[11px] text-[var(--text-secondary)] mt-1 max-w-xs">
            Selesaikan latihan Kosakata, Kanji, atau Grammar untuk melihat tren perkembangan akurasimu.
          </p>
        </div>
      ) : (
        <div className="space-y-2 pt-3">
          {/* Edge-to-edge Chart Row aligned with Progress Belajar & 7D/30D/90D */}
          <div className="flex items-stretch gap-2">
            {/* Y-Axis Labels aligned flush left under Progress Belajar icon */}
            <div className="w-8 shrink-0 h-28 flex flex-col justify-between text-[11px] font-medium text-[var(--text-secondary)] text-left select-none leading-none">
              {[100, 75, 50, 25, 0].map((pct) => (
                <span key={pct}>{pct}%</span>
              ))}
            </div>

            {/* Plot Area spanning full remaining width */}
            <div
              className="relative flex-1 h-28"
              onMouseLeave={() => setHoverIdx(null)}
            >
              {/* Horizontal Grid Lines */}
              {[0, 25, 50, 75, 100].map((topPct) => (
                <div
                  key={topPct}
                  className="absolute left-0 right-0 border-t border-[var(--divider)]"
                  style={{ top: `${topPct}%` }}
                />
              ))}

              {/* Responsive SVG Line + Area Fill */}
              {chartModel.linePath && (
                <svg
                  key={range}
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full overflow-visible"
                  role="img"
                  aria-label="Grafik perkembangan belajar"
                >
                  <defs>
                    <linearGradient id="zenoraDashboardStatsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {chartModel.areaPath && (
                    <path d={chartModel.areaPath} fill="url(#zenoraDashboardStatsFill)" />
                  )}
                  <path
                    d={chartModel.linePath}
                    pathLength={1}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.4"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-chart-draw"
                  />
                </svg>
              )}

              {/* Undistorted HTML Dots + Active Value Pill */}
              {chartModel.coords.map((pt, idx) => {
                const isActive =
                  hoverIdx === idx || (hoverIdx === null && idx === chartModel.coords.length - 1);
                return (
                  <button
                    key={`${pt.label}-${idx}`}
                    type="button"
                    onMouseEnter={() => setHoverIdx(idx)}
                    onFocus={() => setHoverIdx(idx)}
                    aria-label={`${pt.label}: ${pt.accuracy}%`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center cursor-pointer group focus:outline-none"
                    style={{ left: `${pt.xPct}%`, top: `${pt.yPct}%` }}
                  >
                    <span
                      className={`rounded-full bg-[var(--accent)] border-2 border-[var(--bg-card)] transition-transform ${
                        isActive ? 'w-3 h-3 scale-110' : 'w-2.5 h-2.5'
                      }`}
                    />
                  </button>
                );
              })}

              {activePoint && (
                <div
                  className="absolute -translate-x-1/2 -translate-y-full pointer-events-none px-2 py-0.5 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] text-[10px] font-bold shadow-xs whitespace-nowrap"
                  style={{
                    left: `${Math.min(92, Math.max(8, activePoint.xPct))}%`,
                    top: `calc(${activePoint.yPct}% - 8px)`,
                  }}
                >
                  {activePoint.accuracy}%
                </div>
              )}
            </div>
          </div>

          {/* X-Axis Date Labels */}
          <div className="flex items-center pl-10">
            {chartModel.coords.length === 1 ? (
              <span className="w-full text-center text-[10px] font-medium text-[var(--text-secondary)]">
                {chartModel.coords[0].label}
              </span>
            ) : (
              <div className="w-full flex items-center justify-between text-[10px] font-medium text-[var(--text-secondary)]">
                {chartModel.coords.map((pt, idx) => (
                  <span key={`${pt.label}-${idx}`}>{pt.label}</span>
                ))}
              </div>
            )}
          </div>

          {realPoints.length === 1 && (
            <p className="text-[11px] text-[var(--text-secondary)] text-center">
              1 sesi tercatat ({realPoints[0].subject}: {realPoints[0].accuracy}%) — tambah sesi lagi untuk melihat garis tren.
            </p>
          )}
        </div>
      )}

      {/* Legend with Real Percentages */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[var(--divider)]">
        {legends.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between sm:justify-start gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--surface-secondary)]/60 text-xs"
          >
            <span className="flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
              <span className={`w-2 h-2 rounded-full ${item.dotClass}`} />
              {item.label}
            </span>
            <span className="font-bold text-[var(--text-primary)]">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
