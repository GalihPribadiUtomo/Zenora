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

  const svgChart = useMemo(() => {
    const width = 460;
    const height = 136;
    const padLeft = 36;
    const padRight = 18;
    const padTop = 20;
    const padBottom = 22;
    const usableW = width - padLeft - padRight;
    const usableH = height - padTop - padBottom;

    const count = realPoints.length;
    const coords = realPoints.map((pt, i) => {
      const x = count === 1 ? padLeft + usableW / 2 : padLeft + (i / (count - 1)) * usableW;
      const y = padTop + usableH - (pt.accuracy / 100) * usableH;
      return { ...pt, x, y };
    });

    const linePath =
      coords.length >= 2
        ? coords
            .map((pt, i, arr) => {
              if (i === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
              const prev = arr[i - 1];
              const midX = ((prev.x + pt.x) / 2).toFixed(1);
              return `C ${midX} ${prev.y.toFixed(1)}, ${midX} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
            })
            .join(' ')
        : '';

    const baselineY = (padTop + usableH).toFixed(1);
    const areaPath =
      coords.length >= 2
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY} L ${coords[0].x.toFixed(1)} ${baselineY} Z`
        : '';

    const gridLines = [100, 75, 50, 25, 0].map((pct) => ({
      pct,
      y: padTop + usableH - (pct / 100) * usableH,
    }));

    return { coords, linePath, areaPath, gridLines, width, height, padLeft, padRight, padTop, usableH };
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

  const activePoint = hoverIdx !== null ? svgChart.coords[hoverIdx] : svgChart.coords[svgChart.coords.length - 1];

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
        <div className="relative">
          <svg
            viewBox={`0 0 ${svgChart.width} ${svgChart.height}`}
            className="w-full h-36 overflow-visible"
            role="img"
            aria-label="Grafik perkembangan belajar"
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="zenoraDashboardStatsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.18" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {svgChart.gridLines.map((g) => (
              <g key={g.pct}>
                <line
                  x1={svgChart.padLeft}
                  x2={svgChart.width - svgChart.padRight}
                  y1={g.y}
                  y2={g.y}
                  stroke="var(--divider)"
                  strokeWidth="1"
                />
                <text
                  x={svgChart.padLeft - 8}
                  y={g.y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--text-secondary)"
                >
                  {g.pct}%
                </text>
              </g>
            ))}

            {svgChart.areaPath && <path d={svgChart.areaPath} fill="url(#zenoraDashboardStatsFill)" />}
            {svgChart.linePath && (
              <path
                d={svgChart.linePath}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {svgChart.coords.map((pt, idx) => (
              <g key={`${pt.label}-${idx}`} onMouseEnter={() => setHoverIdx(idx)} className="cursor-pointer">
                <rect
                  x={pt.x - 18}
                  y={svgChart.padTop}
                  width="36"
                  height={svgChart.usableH}
                  fill="transparent"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={hoverIdx === idx || idx === svgChart.coords.length - 1 ? 4.5 : 3.2}
                  fill="var(--accent)"
                  stroke="var(--bg-card)"
                  strokeWidth="2"
                />
                <text
                  x={pt.x}
                  y={svgChart.height - 4}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="var(--text-secondary)"
                >
                  {pt.label}
                </text>
              </g>
            ))}

            {activePoint && (
              <g
                transform={`translate(${Math.min(
                  svgChart.width - 78,
                  Math.max(svgChart.padLeft, activePoint.x - 24)
                )}, ${Math.max(0, activePoint.y - 24)})`}
              >
                <rect width="48" height="18" rx="6" fill="var(--primary)" />
                <text
                  x="24"
                  y="12"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="var(--primary-foreground)"
                >
                  {activePoint.accuracy}%
                </text>
              </g>
            )}
          </svg>

          {realPoints.length === 1 && (
            <p className="text-[11px] text-[var(--text-secondary)] text-center -mt-1">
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
