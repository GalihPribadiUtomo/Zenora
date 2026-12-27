import React, { useMemo, useState } from 'react';
import {
  Flame,
  BookOpen,
  Award,
  Target,
  BarChart3,
  Clock,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  CalendarDays,
} from 'lucide-react';
import { sound } from '../utils/audio';
import { TOTAL_KANJI_COUNT, TOTAL_KOTOBA_COUNT } from '../constants/curriculumStats';
import { GRAMMAR_DATA } from '../data/grammarData';
import { computeGamificationSummary } from '../utils/gamificationEngine';
import { getStoredWeeklyGoals } from '../utils/weeklyGoalService';
import { loadExamHistory } from '../utils/examStorageService';
import { loadPracticeSessionHistory } from '../utils/kanjiPracticeEngine';
import type { UserStats } from '../types';
import { PageHeader } from './common/PageHeader';

interface QuizRecord {
  date: string;
  score: number;
  total: number;
  mode: string;
  subject: string;
}

interface AnalyticsSectionProps {
  stats: UserStats & {
    learnedKanaChars?: string[];
    dailyActivityMap?: Record<string, number>;
    quizHistory?: QuizRecord[];
  };
  onNavigate: (tab: 'beranda' | 'kana' | 'kotoba' | 'kanji' | 'grammar' | 'ssw' | 'latihan') => void;
}

type Timeframe = '7d' | '30d' | '90d';

const TOTAL_HIRAGANA = 155;
const TOTAL_KATAKANA = 157;
const TOTAL_GRAMMAR = GRAMMAR_DATA.length;

function normalizeSubjectBucket(subject: string): 'kosakata' | 'kanji' | 'grammar' | 'jlpt' {
  const s = (subject || '').toLowerCase();
  if (s.includes('kanji')) return 'kanji';
  if (s.includes('grammar') || s.includes('bunpou') || s.includes('tata')) return 'grammar';
  if (s.includes('jlpt') || s.includes('jft')) return 'jlpt';
  return 'kosakata';
}

export const AnalyticsSection: React.FC<AnalyticsSectionProps> = ({ stats, onNavigate }) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('30d');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const gamification = useMemo(() => computeGamificationSummary(stats), [stats]);

  const learnedKotoba = new Set(stats.learnedKotobaIds || []).size;
  const learnedKanji = new Set(stats.learnedKanjiIds || []).size;
  const learnedKanaList = Array.from(new Set(stats.learnedKanaChars || []));
  const learnedHiragana = learnedKanaList.filter((c) => /[\u3040-\u309F]/.test(c)).length;
  const learnedKatakana = learnedKanaList.filter((c) => /[\u30A0-\u30FF]/.test(c)).length;
  const totalMastered = learnedKotoba + learnedKanji + learnedKanaList.length;

  const history = stats.quizHistory || [];
  const totalQuizzes = history.length;
  const avgAccuracy =
    totalQuizzes > 0
      ? Math.round(history.reduce((acc, q) => acc + (q.score / (q.total || 1)) * 100, 0) / totalQuizzes)
      : 0;

  const activityMap = stats.dailyActivityMap || {};

  // 7-day trend delta for streak card
  const weeklyDeltaPct = useMemo(() => {
    let last7 = 0;
    let prev7 = 0;
    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const count = activityMap[key] || 0;
      if (i < 7) last7 += count;
      else prev7 += count;
    }
    return prev7 > 0 ? Math.round(((last7 - prev7) / prev7) * 100) : null;
  }, [activityMap]);

  // Build real time-series data for the selected timeframe (7d, 30d, 90d)
  const chartSeries = useMemo(() => {
    const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;
    const bucketSize = timeframe === '7d' ? 1 : timeframe === '30d' ? 5 : 15;
    const bucketCount = Math.ceil(days / bucketSize);

    const quizBuckets = new Map<
      number,
      { kosakata: number[]; kanji: number[]; grammar: number[]; jlpt: number[]; activity: number }
    >();

    for (let b = 0; b < bucketCount; b++) {
      quizBuckets.set(b, { kosakata: [], kanji: [], grammar: [], jlpt: [], activity: 0 });
    }

    const now = new Date();
    now.setHours(23, 59, 59, 999);
    const msPerDay = 24 * 60 * 60 * 1000;

    Object.entries(activityMap).forEach(([dateKey, count]) => {
      const ts = Date.parse(dateKey);
      if (Number.isNaN(ts)) return;
      const diffDays = Math.floor((now.getTime() - ts) / msPerDay);
      if (diffDays >= 0 && diffDays < days) {
        const bIdx = Math.min(bucketCount - 1, Math.floor((days - 1 - diffDays) / bucketSize));
        const bucket = quizBuckets.get(bIdx);
        if (bucket) bucket.activity += count;
      }
    });

    history.forEach((q) => {
      const ts = Date.parse(q.date);
      if (Number.isNaN(ts)) return;
      const diffDays = Math.floor((now.getTime() - ts) / msPerDay);
      if (diffDays >= 0 && diffDays < days) {
        const bIdx = Math.min(bucketCount - 1, Math.floor((days - 1 - diffDays) / bucketSize));
        const bucket = quizBuckets.get(bIdx);
        if (!bucket) return;
        const pct = Math.min(100, Math.max(0, Math.round((q.score / (q.total || 1)) * 100)));
        const cat = normalizeSubjectBucket(q.subject);
        bucket[cat].push(pct);
      }
    });

    const points = Array.from({ length: bucketCount }, (_, bIdx) => {
      const startDayOffset = days - 1 - bIdx * bucketSize;
      const d = new Date();
      d.setDate(d.getDate() - Math.max(0, startDayOffset));
      const label = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
      const b = quizBuckets.get(bIdx)!;
      const avg = (arr: number[]) => (arr.length ? Math.round(arr.reduce((a, c) => a + c, 0) / arr.length) : 0);

      return {
        label,
        kosakata: b.kosakata.length ? avg(b.kosakata) : Math.min(100, b.activity * 5),
        kanji: avg(b.kanji),
        grammar: avg(b.grammar),
        jlpt: avg(b.jlpt),
        hasRealData:
          b.activity > 0 ||
          b.kosakata.length > 0 ||
          b.kanji.length > 0 ||
          b.grammar.length > 0 ||
          b.jlpt.length > 0,
      };
    });

    const hasAnyData = points.some((p) => p.hasRealData);
    return { points, hasAnyData };
  }, [timeframe, activityMap, history]);

  const svgChart = useMemo(() => {
    const width = 640;
    const height = 190;
    const padLeft = 38;
    const padRight = 16;
    const padTop = 16;
    const padBottom = 28;
    const usableW = width - padLeft - padRight;
    const usableH = height - padTop - padBottom;
    const pts = chartSeries.points;
    const count = Math.max(2, pts.length);

    const buildPath = (key: 'kosakata' | 'kanji' | 'grammar' | 'jlpt') => {
      const coords = pts.map((p, idx) => {
        const x = padLeft + (idx / (count - 1)) * usableW;
        const y = padTop + usableH - (p[key] / 100) * usableH;
        return { x, y, val: p[key] };
      });
      const d = coords
        .map((c, i, arr) => {
          if (i === 0) return `M ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
          const prev = arr[i - 1];
          const midX = ((prev.x + c.x) / 2).toFixed(1);
          return `C ${midX} ${prev.y.toFixed(1)}, ${midX} ${c.y.toFixed(1)}, ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
        })
        .join(' ');
      return { coords, d };
    };

    const gridLines = [100, 75, 50, 25, 0].map((pct) => ({
      pct,
      y: padTop + usableH - (pct / 100) * usableH,
    }));

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      usableH,
      gridLines,
      kosakata: buildPath('kosakata'),
      kanji: buildPath('kanji'),
      grammar: buildPath('grammar'),
      jlpt: buildPath('jlpt'),
    };
  }, [chartSeries]);

  const grammarQuizzesCount = history.filter((q) => normalizeSubjectBucket(q.subject) === 'grammar').length;

  const masteryCategories = [
    {
      label: 'Hiragana',
      mastered: learnedHiragana,
      total: TOTAL_HIRAGANA,
      pct: Math.min(100, Math.round((learnedHiragana / TOTAL_HIRAGANA) * 100)),
      tab: 'kana' as const,
      barColor: 'bg-[var(--accent)]',
    },
    {
      label: 'Katakana',
      mastered: learnedKatakana,
      total: TOTAL_KATAKANA,
      pct: Math.min(100, Math.round((learnedKatakana / TOTAL_KATAKANA) * 100)),
      tab: 'kana' as const,
      barColor: 'bg-[var(--primary)]',
    },
    {
      label: 'Kanji',
      mastered: learnedKanji,
      total: TOTAL_KANJI_COUNT,
      pct: Math.min(100, Math.round((learnedKanji / TOTAL_KANJI_COUNT) * 100)),
      tab: 'kanji' as const,
      barColor: 'bg-[var(--secondary)]',
    },
    {
      label: 'Kosakata',
      mastered: learnedKotoba,
      total: TOTAL_KOTOBA_COUNT,
      pct: Math.min(100, Math.round((learnedKotoba / TOTAL_KOTOBA_COUNT) * 100)),
      tab: 'kotoba' as const,
      barColor: 'bg-[var(--accent)]',
    },
    {
      label: 'Tata Bahasa',
      mastered: Math.min(TOTAL_GRAMMAR, grammarQuizzesCount),
      total: TOTAL_GRAMMAR,
      pct: Math.min(100, Math.round((Math.min(TOTAL_GRAMMAR, grammarQuizzesCount) / TOTAL_GRAMMAR) * 100)),
      tab: 'grammar' as const,
      barColor: 'bg-[var(--success)]',
    },
  ];

  const recentActivities = useMemo(() => history.slice(-5).reverse(), [history]);

  // 12-week (84-day) Learning Activity Calendar powered by actual dailyActivityMap
  const activityCalendar = useMemo(() => {
    const weeks: Array<Array<{ key: string; label: string; count: number }>> = [];
    const today = new Date();
    const totalDays = 84;
    let activeDays = 0;
    let totalCount = 0;
    let bestDayCount = 0;

    const cells: Array<{ key: string; label: string; count: number }> = [];
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const count = activityMap[key] || 0;
      if (count > 0) activeDays += 1;
      totalCount += count;
      if (count > bestDayCount) bestDayCount = count;
      cells.push({
        key,
        label: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        count,
      });
    }

    for (let w = 0; w < cells.length; w += 7) {
      weeks.push(cells.slice(w, w + 7));
    }

    return { weeks, activeDays, totalCount, bestDayCount };
  }, [activityMap]);

  const summaryCards = [
    {
      label: 'Total XP',
      value: gamification.totalXp.toLocaleString('id-ID'),
      sub: `Lv.${gamification.level} · ${gamification.rankTitle}`,
      icon: Sparkles,
      tone: 'text-[var(--accent)] bg-[var(--accent-soft)]',
    },
    {
      label: 'Total Hari Belajar',
      value: `${stats.streakDays || 0} Hari`,
      sub:
        weeklyDeltaPct !== null
          ? `${weeklyDeltaPct >= 0 ? '+' : ''}${weeklyDeltaPct}% dibanding 7 hari lalu`
          : 'Streak harian aktif',
      icon: Flame,
      tone: 'text-[var(--warning)] bg-[var(--warning-bg)]',
    },
    {
      label: 'Materi Diselesaikan',
      value: totalMastered.toLocaleString('id-ID'),
      sub: `${learnedKotoba} kata · ${learnedKanji} kanji · ${learnedKanaList.length} kana`,
      icon: BookOpen,
      tone: 'text-[var(--primary)] bg-[var(--surface-secondary)]',
    },
    {
      label: 'Rata-rata Akurasi',
      value: `${avgAccuracy}%`,
      sub: totalQuizzes > 0 ? `Dari ${totalQuizzes} sesi latihan` : 'Belum ada sesi latihan',
      icon: Target,
      tone: 'text-[var(--success)] bg-[var(--success-bg)]',
    },
  ];

  const weakestArea = useMemo(() => {
    const sorted = [...masteryCategories].sort((a, b) => a.pct - b.pct);
    return sorted[0] || masteryCategories[0];
  }, [masteryCategories]);

  return (
    <div className="space-y-6 text-left animate-fade-in pb-10 max-w-6xl mx-auto">
      <PageHeader
        sectionLabel="Analitik"
        title="Learning Intelligence & Progress"
        badge={gamification.rankTitle}
        description="Analisis perkembangan penguasaan materi, akurasi latihan, tren mingguan, serta fokus pembelajaran yang direkomendasikan."
        onNavigateHome={() => onNavigate('beranda')}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onNavigate('latihan');
            }}
            className="px-4 py-2.5 rounded-full bg-[var(--accent)] hover:brightness-110 text-[#10151C] text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <span>Mulai Latihan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        }
      />

      {/* Learning Intelligence Insight Banner */}
      {weakestArea && (
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[var(--card-shadow)]">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)]">
                Rekomendasi Fokus Berikutnya: <span className="text-[var(--accent)]">{weakestArea.label}</span>
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Penguasaan {weakestArea.label} saat ini {weakestArea.pct}% ({weakestArea.mastered} / {weakestArea.total}). Tingkatkan konsistensi di area ini untuk menaikkan kesiapan JLPT.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onNavigate(weakestArea.tab);
            }}
            className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--accent-soft)] text-xs font-bold text-[var(--text-primary)] hover:text-[var(--accent)] border border-[var(--border)] transition-colors shrink-0 cursor-pointer"
          >
            Buka {weakestArea.label}
          </button>
        </div>
      )}

      {/* 4 Compact Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex items-start gap-3.5"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text-secondary)]">{card.label}</p>
                <p className="text-xl font-black text-[var(--text-primary)] font-['Manrope'] mt-0.5">
                  {card.value}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">{card.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Chart Card */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-['Manrope']">
                Grafik Perkembangan Belajar
              </h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Data historis aktivitas &amp; akurasi latihan berdasarkan kategori
              </p>
            </div>
          </div>

          {/* 7 Hari / 30 Hari / 90 Hari Filter */}
          <div className="flex items-center gap-1 self-start sm:self-auto">
            {(
              [
                { id: '7d', label: '7 Hari' },
                { id: '30d', label: '30 Hari' },
                { id: '90d', label: '90 Hari' },
              ] as const
            ).map((opt) => {
              const active = timeframe === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setTimeframe(opt.id);
                    setHoverIdx(null);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {!chartSeries.hasAnyData ? (
          <div className="py-10 px-4 rounded-xl bg-[var(--surface-secondary)]/70 border border-[var(--border)] text-center space-y-2.5">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              Belum ada data historis pada rentang waktu ini
            </p>
            <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
              Selesaikan sesi latihan Kosakata, Kanji, Tata Bahasa, atau JLPT untuk melihat grafik perkembangan aslimu di sini.
            </p>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onNavigate('latihan');
              }}
              className="mt-1 px-4 py-2 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Mulai Kuis Pertama</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="relative">
            <svg
              key={timeframe}
              viewBox={`0 0 ${svgChart.width} ${svgChart.height}`}
              className="w-full h-52 overflow-visible"
              role="img"
              aria-label="Grafik perkembangan belajar"
              onMouseLeave={() => setHoverIdx(null)}
            >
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

              {/* 4 Series Paths: Graphite, Silver, Cyan, Emerald */}
              <path d={svgChart.kanji.d} pathLength={1} fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" className="animate-chart-draw" />
              <path d={svgChart.grammar.d} pathLength={1} fill="none" stroke="var(--secondary)" strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" className="animate-chart-draw" />
              <path d={svgChart.jlpt.d} pathLength={1} fill="none" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" className="animate-chart-draw" />
              <path d={svgChart.kosakata.d} pathLength={1} fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" className="animate-chart-draw" />

              {/* Date Labels & Hover Hit Targets */}
              {chartSeries.points.map((pt, idx) => {
                const coord = svgChart.kosakata.coords[idx];
                if (!coord) return null;
                return (
                  <g key={pt.label + idx} onMouseEnter={() => setHoverIdx(idx)} className="cursor-pointer">
                    <rect
                      x={coord.x - 18}
                      y={svgChart.padTop}
                      width="36"
                      height={svgChart.usableH}
                      fill="transparent"
                    />
                    {hoverIdx === idx && (
                      <line
                        x1={coord.x}
                        x2={coord.x}
                        y1={svgChart.padTop}
                        y2={svgChart.padTop + svgChart.usableH}
                        stroke="var(--border)"
                        strokeWidth="1.5"
                      />
                    )}
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r={hoverIdx === idx ? 4.5 : 3}
                      fill="var(--accent)"
                      stroke="var(--bg-card)"
                      strokeWidth="1.5"
                    />
                    <text
                      x={coord.x}
                      y={svgChart.height - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fill="var(--text-secondary)"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Hover Tooltip */}
            {hoverIdx !== null && chartSeries.points[hoverIdx] && (
              <div className="mt-2 px-3 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="font-bold text-[var(--text-primary)]">
                  {chartSeries.points[hoverIdx].label}
                </span>
                <div className="flex flex-wrap items-center gap-4 text-[11px]">
                  <span className="text-[var(--text-secondary)]">
                    Kosakata: <strong className="text-[var(--accent)]">{chartSeries.points[hoverIdx].kosakata}%</strong>
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    Kanji: <strong className="text-[var(--text-primary)]">{chartSeries.points[hoverIdx].kanji}%</strong>
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    Tata Bahasa: <strong className="text-[var(--text-primary)]">{chartSeries.points[hoverIdx].grammar}%</strong>
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    JLPT: <strong className="text-[var(--success)]">{chartSeries.points[hoverIdx].jlpt}%</strong>
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8 pt-2 border-t border-[var(--divider)]">
          {[
            { label: 'Kosakata', dot: 'bg-[var(--accent)]' },
            { label: 'Kanji', dot: 'bg-[var(--primary)]' },
            { label: 'Tata Bahasa', dot: 'bg-[var(--secondary)]' },
            { label: 'Latihan JLPT', dot: 'bg-[var(--success)]' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-1.5 text-xs">
              <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
              <span className="text-[var(--text-secondary)] font-medium">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Grid: Penguasaan Materi (7 cols) + Aktivitas Belajar (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Penguasaan Materi (Compact Unified Card) */}
        <section className="lg:col-span-7 p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
              <Award className="w-4 h-4 text-[var(--accent)]" />
              <span>Penguasaan Materi</span>
            </h2>
            <span className="text-xs text-[var(--text-secondary)]">Klik kategori untuk belajar</span>
          </div>

          <div className="space-y-3.5">
            {masteryCategories.map((cat) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onNavigate(cat.tab);
                }}
                className="w-full text-left group cursor-pointer space-y-1.5 p-2 -mx-2 rounded-xl hover:bg-[var(--surface-secondary)]/70 transition-colors"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                    {cat.label}
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">{cat.mastered.toLocaleString('id-ID')}</strong> / {cat.total.toLocaleString('id-ID')}{' '}
                    <span className="ml-1 font-bold text-[var(--accent)]">({cat.pct}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--surface-secondary)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${cat.barColor}`}
                    style={{ width: `${cat.pct === 0 ? 0 : Math.max(2, cat.pct)}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Aktivitas Belajar (Timeline Sederhana) */}
        <section className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--text-primary)]" />
              <span>Aktivitas Belajar</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onNavigate('latihan');
              }}
              className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Latihan</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {recentActivities.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 rounded-xl bg-[var(--surface-secondary)]/70 border border-[var(--border)] space-y-2">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Belum ada riwayat aktivitas
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Aktivitas kuis dan latihan terbarumu akan muncul di timeline ini.
              </p>
            </div>
          ) : (
            <div className="relative pl-5 space-y-4 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-[var(--border)]">
              {recentActivities.map((q, idx) => {
                const pct = Math.round((q.score / (q.total || 1)) * 100);
                return (
                  <div key={`${q.date}-${idx}`} className="relative flex items-start justify-between gap-3">
                    <CheckCircle2
                      className={`w-3.5 h-3.5 absolute -left-5 top-0.5 bg-[var(--bg-card)] ${
                        pct >= 75 ? 'text-[var(--success)]' : 'text-[var(--accent)]'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] capitalize truncate">
                        {q.subject} · {q.mode}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {new Date(q.date).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border)] shrink-0">
                      {q.score}/{q.total} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Learning Activity Calendar (Actual dailyActivityMap, 12 Weeks) */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[var(--accent)]" />
              <span>Kalender Aktivitas Belajar (12 Minggu)</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Konsistensi belajar harian berdasarkan aktivitas aktualmu.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="px-2.5 py-1 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-primary)]">
              {activityCalendar.activeDays} hari aktif
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-primary)]">
              {activityCalendar.totalCount} aktivitas
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              Rekor: {activityCalendar.bestDayCount}/hari
            </span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex gap-1.5 min-w-full sm:min-w-0">
            {activityCalendar.weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                {week.map((day) => {
                  const toneClass =
                    day.count === 0
                      ? 'bg-[var(--surface-secondary)] border-[var(--border)]'
                      : day.count < 5
                      ? 'bg-[var(--accent)]/35 border-[var(--accent)]/40'
                      : day.count < 15
                      ? 'bg-[var(--accent)]/70 border-[var(--accent)]/70'
                      : 'bg-[var(--accent)] border-[var(--accent)]';
                  return (
                    <div
                      key={day.key}
                      title={`${day.label}: ${day.count} aktivitas`}
                      aria-label={`${day.label}: ${day.count} aktivitas`}
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-[4px] border transition-colors ${toneClass}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-1.5 text-[11px] text-[var(--text-secondary)]">
          <span>Sedikit</span>
          <span className="w-3 h-3 rounded-[3px] bg-[var(--surface-secondary)] border border-[var(--border)]" />
          <span className="w-3 h-3 rounded-[3px] bg-[var(--accent)]/35" />
          <span className="w-3 h-3 rounded-[3px] bg-[var(--accent)]/70" />
          <span className="w-3 h-3 rounded-[3px] bg-[var(--accent)]" />
          <span>Banyak</span>
        </div>
      </section>

      {/* Target Mingguan Kustom & Ringkasan Pencapaian */}
      {(() => {
        const weeklyGoals = getStoredWeeklyGoals();
        let last7Activity = 0;
        for (let i = 0; i < 7; i++) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          last7Activity += activityMap[d.toISOString().split('T')[0]] || 0;
        }
        const weeklyPct = Math.min(100, Math.round((last7Activity / Math.max(1, weeklyGoals.weeklyActivityTarget)) * 100));
        const unlockedMilestones = [
          { title: 'Langkah Pertama', achieved: totalMastered >= 1 },
          { title: 'Kolektor 25 Kosakata', achieved: learnedKotoba >= 25 },
          { title: 'Penjelajah 10 Kanji', achieved: learnedKanji >= 10 },
          { title: 'Konsisten 7 Hari', achieved: (stats.streakDays || 0) >= 7 },
        ];
        return (
          <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-['Manrope']">
                  Target Mingguan &amp; Ringkasan Pencapaian
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Target mingguanmu saat ini: {weeklyGoals.weeklyActivityTarget} poin aktivitas (ubah di Pengaturan).
                </p>
              </div>
              <span className="text-xs font-black text-[var(--accent)]">
                {last7Activity} / {weeklyGoals.weeklyActivityTarget} poin ({weeklyPct}%)
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-[var(--surface-secondary)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                style={{ width: `${weeklyPct === 0 ? 0 : Math.max(3, weeklyPct)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {unlockedMilestones.map((m) => (
                <div
                  key={m.title}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                    m.achieved
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40 text-[var(--text-primary)]'
                      : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      m.achieved ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }`}
                  />
                  <span className="truncate">{m.title}</span>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* Riwayat Simulasi JLPT/JFT & Latihan Kanji */}
      {(() => {
        const examHist = loadExamHistory();
        const kanjiHist = loadPracticeSessionHistory();
        return (
          <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-['Manrope']">
                  Simulasi JLPT / JFT-Basic &amp; Latihan Kanji Terakhir
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Ringkasan hasil simulasi ujian dan sesi Latihan Kanji (10 Mode) yang tersimpan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onNavigate('latihan');
                }}
                className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer self-start sm:self-center"
              >
                Buka Practice Center →
              </button>
            </div>

            {examHist.length === 0 && kanjiHist.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Belum ada riwayat simulasi JLPT/JFT atau Latihan Kanji. Mulai sesi pertamamu di menu Latihan.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {examHist.slice(0, 4).map((e) => (
                  <div key={e.id} className="p-3.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                      <span>{e.examSystem} {e.level}</span>
                      <span className="text-[var(--accent)]">{e.accuracy}% ({e.correct}/{e.totalQuestions})</span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">{e.title} · {e.date}</p>
                  </div>
                ))}
                {kanjiHist.slice(0, 4).map((k) => (
                  <div key={k.id} className="p-3.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                      <span className="capitalize">Kanji · {k.mode} ({k.level})</span>
                      <span className="text-[var(--accent)]">{k.accuracy}% ({k.score}/{k.total})</span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">{k.date}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })()}
    </div>
  );
};
