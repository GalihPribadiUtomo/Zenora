import React, { useMemo, useState } from 'react';
import { BarChart3, BookOpen, Languages, Sparkles, Target } from 'lucide-react';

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
    const width = 320;
    const height = 96;
    const padX = 14;
    const padY = 14;
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;

    const coords = values.map((val, i) => {
      const x = padX + (i / (count - 1)) * usableW;
      const y = padY + usableH - (val / 100) * usableH;
      return { x, y, val };
    });

    const linePath = coords
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');

    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;

    return { coords, linePath, areaPath, width, height };
  }, [filteredHistory]);

  const kotobaPct = totalKotoba > 0 ? Math.min(100, Math.round((learnedKotobaCount / totalKotoba) * 100)) : 0;
  const kanjiPct = totalKanji > 0 ? Math.min(100, Math.round((learnedKanjiCount / totalKanji) * 100)) : 0;
  const grammarPct = totalGrammar > 0 ? Math.min(100, Math.round((learnedGrammarCount / totalGrammar) * 100)) : 0;

  const categoryPills = [
    {
      label: 'Kosakata',
      value: `${kotobaPct}%`,
      sub: `${learnedKotobaCount}/${totalKotoba}`,
      icon: BookOpen,
      toneClass: 'text-[var(--primary)] bg-[var(--primary-soft)]',
    },
    {
      label: 'Kanji',
      value: `${kanjiPct}%`,
      sub: `${learnedKanjiCount}/${totalKanji}`,
      icon: Languages,
      toneClass: 'text-[var(--primary)] bg-[var(--surface-secondary)]',
    },
    {
      label: 'Grammar',
      value: `${grammarPct}%`,
      sub: `${learnedGrammarCount}/${totalGrammar}`,
      icon: Sparkles,
      toneClass: 'text-[var(--warning)] bg-[var(--warning)]/12',
    },
    {
      label: 'Akurasi',
      value: `${avgAccuracy}%`,
      sub: `${filteredHistory.length} kuis`,
      icon: Target,
      toneClass: 'text-[var(--success)] bg-[var(--success)]/12',
    },
  ];

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 shadow-[var(--card-shadow)] flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center">
            <BarChart3 className="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)] leading-tight">
              Progress Belajar
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Statistik kuis &amp; penguasaan materi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border)]">
          {TIME_RANGES.map((item) => {
            const active = range === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRange(item.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SVG Line Chart */}
      <div className="relative rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-subtle)] px-3 py-2">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--text-muted)] mb-1">
          <span>Tren Akurasi ({range})</span>
          <span className="text-[var(--primary)] font-bold">{avgAccuracy}% rata-rata</span>
        </div>
        <svg
          viewBox={`0 0 ${chartPoints.width} ${chartPoints.height}`}
          className="w-full h-24 overflow-visible"
          role="img"
          aria-label="Grafik tren akurasi belajar"
        >
          <defs>
            <linearGradient id="zenoraStatsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.24" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path d={chartPoints.areaPath} fill="url(#zenoraStatsFill)" />
          <path
            d={chartPoints.linePath}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {chartPoints.coords.map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r={idx === chartPoints.coords.length - 1 ? 4 : 3}
              fill="var(--bg-card)"
              stroke="var(--primary)"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>

      {/* 4 Real Category Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {categoryPills.map((pill) => {
          const Icon = pill.icon;
          return (
            <div
              key={pill.label}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface-secondary)]/70 p-2.5 flex items-center gap-2.5"
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${pill.toneClass}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[var(--text-secondary)] truncate">
                  {pill.label}
                </p>
                <p className="text-sm font-extrabold text-[var(--text-primary)] leading-tight">
                  {pill.value}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] truncate">{pill.sub}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
