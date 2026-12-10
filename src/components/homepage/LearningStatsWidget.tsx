import React, { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';

interface QuizHistoryItem {
  id?: string;
  date?: string;
  timestamp?: number;
  score: number;
  total?: number;
  category?: string;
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
  totalGrammar = 120,
}) => {
  const [range, setRange] = useState<TimeRange>('30D');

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

  const chartPoints = useMemo(() => {
    const count = 7;
    const recent = filteredHistory.slice(-count);
    const values = Array.from({ length: count }, (_, idx) => {
      const item = recent[idx];
      if (!item) return 0;
      const pct = item.total && item.total > 0 ? Math.round((item.score / item.total) * 100) : item.score;
      return Math.min(100, Math.max(0, pct));
    });
    const width = 380;
    const height = 108;
    const padLeft = 32;
    const padRight = 14;
    const padY = 14;
    const usableW = width - padLeft - padRight;
    const usableH = height - padY * 2;

    const coords = values.map((val, i) => {
      const x = padLeft + (i / (count - 1)) * usableW;
      const y = padY + usableH - (val / 100) * usableH;
      return { x, y, val };
    });

    const linePath = coords
      .map((pt, i, arr) => {
        if (i === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
        const prev = arr[i - 1];
        const midX = ((prev.x + pt.x) / 2).toFixed(1);
        return `C ${midX} ${prev.y.toFixed(1)}, ${midX} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      })
      .join(' ');

    const gridLines = [100, 75, 50, 25, 0].map((pct) => ({
      pct,
      y: padY + usableH - (pct / 100) * usableH,
    }));

    return { coords, linePath, gridLines, width, height, padLeft, padRight };
  }, [filteredHistory]);

  const kotobaPct = totalKotoba > 0 ? Math.min(100, Math.round((learnedKotobaCount / totalKotoba) * 100)) : 0;
  const kanjiPct = totalKanji > 0 ? Math.min(100, Math.round((learnedKanjiCount / totalKanji) * 100)) : 0;
  const grammarPct = totalGrammar > 0 ? Math.min(100, Math.round((learnedGrammarCount / totalGrammar) * 100)) : 0;

  const legends = [
    { label: 'Kosakata', value: `${kotobaPct}%`, dotClass: 'bg-[var(--accent)]' },
    { label: 'Kanji', value: `${kanjiPct}%`, dotClass: 'bg-[var(--primary)]' },
    { label: 'Grammar', value: `${grammarPct}%`, dotClass: 'bg-[var(--success)]' },
    { label: 'Akurasi', value: `${avgAccuracy}%`, dotClass: 'bg-[var(--secondary)]' },
  ];

  const lastPt = chartPoints.coords[chartPoints.coords.length - 1];

  return (
    <div className="h-full bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--card-shadow)] flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[var(--text-primary)]" />
          <h3 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
            Progress Belajar
          </h3>
        </div>

        <div className="flex items-center gap-1 p-0.5 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]">
          {TIME_RANGES.map((item) => {
            const active = range === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRange(item.id)}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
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

      {/* Smooth Minimalist SVG Line Chart */}
      <div className="relative">
        <svg
          viewBox={`0 0 ${chartPoints.width} ${chartPoints.height}`}
          className="w-full h-28 overflow-visible"
          role="img"
          aria-label="Grafik perkembangan belajar"
        >
          {chartPoints.gridLines.map((g) => (
            <g key={g.pct}>
              <line
                x1={chartPoints.padLeft}
                x2={chartPoints.width - chartPoints.padRight}
                y1={g.y}
                y2={g.y}
                stroke="var(--divider)"
                strokeWidth="1"
              />
              <text
                x={chartPoints.padLeft - 6}
                y={g.y + 3}
                textAnchor="end"
                fontSize="9"
                fill="var(--text-secondary)"
              >
                {g.pct}%
              </text>
            </g>
          ))}

          <path
            d={chartPoints.linePath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {chartPoints.coords.map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r={idx === chartPoints.coords.length - 1 ? 3.5 : 2.8}
              fill="var(--accent)"
              stroke="var(--bg-card)"
              strokeWidth="1.5"
            />
          ))}

          {lastPt && (
            <g transform={`translate(${Math.min(chartPoints.width - 36, lastPt.x - 16)}, ${Math.max(2, lastPt.y - 22)})`}>
              <rect width="34" height="16" rx="5" fill="var(--primary)" />
              <text
                x="17"
                y="11"
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="var(--primary-foreground)"
              >
                {avgAccuracy}%
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Inline Legend Row */}
      <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7 pt-2 border-t border-[var(--divider)]">
        {legends.map((item) => (
          <div
            key={item.label}
            title={`${item.label}: ${item.value}`}
            className="flex items-center gap-1.5 text-xs"
          >
            <span className={`w-2 h-2 rounded-full ${item.dotClass}`} />
            <span className="text-[var(--text-secondary)] font-medium">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
