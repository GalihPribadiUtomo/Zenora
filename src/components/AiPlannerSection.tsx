import React, { useState, useMemo, useEffect } from 'react';
import {
  Bot,
  Send,
  Compass,
  MessageSquare,
  Calendar,
  Volume2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Timer,
  Play,
  Pause,
  RotateCcw,
} from 'lucide-react';
import type { UserStats } from '../types';
import { getSrsDeck, getSrsRetentionStats } from '../utils/srsService';
import { buildAdaptiveRecommendations, LEARNING_PATHS } from '../utils/adaptiveEngine';
import { askAiTutor, CONVERSATION_SCENARIOS, TutorResponse } from '../services/aiTutorService';
import { speakJapanese, sound } from '../utils/audio';
import { FuriganaText } from './FuriganaText';

interface AiPlannerSectionProps {
  stats: UserStats;
  onNavigateTab: (tab: 'kana' | 'kotoba' | 'kanji' | 'grammar' | 'skills' | 'ssw' | 'latihan') => void;
  onRecordActivity?: (count: number) => void;
}

interface StudyPlanPrefs {
  targetJlpt: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  dailyMinutes: number;
  selectedPathId: string;
}

const PLAN_STORAGE_KEY = 'zenora_study_plan_v1';

function loadPlanPrefs(): StudyPlanPrefs {
  try {
    const raw = localStorage.getItem(PLAN_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { targetJlpt: 'N5', dailyMinutes: 20, selectedPathId: LEARNING_PATHS[0].id };
}

export const AiPlannerSection: React.FC<AiPlannerSectionProps> = ({ stats, onNavigateTab, onRecordActivity }) => {
  const [activeTab, setActiveTab] = useState<'tutor' | 'roleplay' | 'planner'>('tutor');

  // Focus Timer (Pomodoro 15m / 25m)
  const [focusMinutes, setFocusMinutes] = useState<15 | 25>(15);
  const [secondsLeft, setSecondsLeft] = useState<number>(15 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          sound.playCorrect();
          onRecordActivity?.(5);
          return focusMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, focusMinutes, onRecordActivity]);

  const handleSelectFocusDuration = (mins: 15 | 25) => {
    sound.playClick();
    setTimerRunning(false);
    setFocusMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  // Tutor state
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<TutorResponse | null>(null);

  // Roleplay state
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [chosenChoiceIdx, setChosenChoiceIdx] = useState<number | null>(null);

  // Planner state
  const [planPrefs, setPlanPrefs] = useState<StudyPlanPrefs>(() => loadPlanPrefs());

  const srsDueCount = useMemo(() => getSrsRetentionStats(getSrsDeck()).dueNow, []);
  const qbankStats = useMemo(() => {
    try {
      const raw = localStorage.getItem('zenora_qbank_stats_v1');
      return raw ? JSON.parse(raw) : undefined;
    } catch {
      return undefined;
    }
  }, []);

  const recommendations = useMemo(
    () => buildAdaptiveRecommendations(stats, srsDueCount, qbankStats),
    [stats, srsDueCount, qbankStats]
  );

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || loading) return;
    sound.playClick();
    setLoading(true);
    const res = await askAiTutor(query);
    setResponse(res);
    setLoading(false);
  };

  const updatePlan = (patch: Partial<StudyPlanPrefs>) => {
    const next = { ...planPrefs, ...patch };
    setPlanPrefs(next);
    localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(next));
  };

  const scenario = CONVERSATION_SCENARIOS[scenarioIdx] || CONVERSATION_SCENARIOS[0];
  const turn = scenario.turns[0];

  return (
    <div className="space-y-6 pb-16 max-w-6xl mx-auto text-left">
      {/* Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-sm">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--primary)] text-xs font-bold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Asisten Belajar & Personalisasi</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)]">
          Tutor Kurikulum, Simulasi Percakapan & Rencana Belajar
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">
          Cari penjelasan kosakata, kanji, dan tata bahasa secara instan, latih percakapan situasi nyata, serta ikuti rekomendasi belajar adaptif sesuai progres Anda.
        </p>

        <div className="flex flex-wrap gap-2 mt-5">
          {[
            { id: 'tutor' as const, label: 'Tutor Bahasa Jepang', icon: <Bot className="w-4 h-4" /> },
            { id: 'roleplay' as const, label: 'Simulasi Percakapan', icon: <MessageSquare className="w-4 h-4" /> },
            { id: 'planner' as const, label: 'Rencana Belajar Adaptif', icon: <Calendar className="w-4 h-4" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setActiveTab(t.id);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 1. TUTOR TAB */}
      {activeTab === 'tutor' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5 shadow-sm">
          <form onSubmit={handleAsk} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tanya kata, Kanji, atau pola kalimat (mis. 'ます', '海', '図書館', 'ように')..."
              className="flex-1 px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary)]"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Mencari...' : 'Tanya Tutor'}</span>
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {['ます', 'ように', '図書館', '海', 'belajar'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQuery(sample)}
                className="px-3 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--primary)] cursor-pointer"
              >
                Contoh: {sample}
              </button>
            ))}
          </div>

          {response && (
            <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--primary)]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {response.source === 'ai-backend'
                    ? 'Respons AI Backend'
                    : 'Basis Kurikulum Terverifikasi ZENORA'}
                </span>
              </div>
              <p className="text-sm text-[var(--text-primary)] leading-relaxed">{response.answer}</p>

              {response.relatedItems.length > 0 && (
                <div className="space-y-2.5">
                  {response.relatedItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 space-y-1"
                    >
                      <div className="text-xs font-black text-[var(--primary)]">
                        <FuriganaText text={item.label} />
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        <FuriganaText text={item.detail} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. ROLEPLAY SIMULATOR TAB */}
      {activeTab === 'roleplay' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {CONVERSATION_SCENARIOS.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setScenarioIdx(idx);
                  setChosenChoiceIdx(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  scenarioIdx === idx
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {sc.level} · {sc.title}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5 shadow-sm">
            <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase text-[var(--text-muted)]">Lawan Bicara</span>
                <button
                  type="button"
                  onClick={() => speakJapanese(turn.partnerJp)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Dengarkan
                </button>
              </div>
              <div className="text-lg font-bold text-[var(--text-primary)]">
                <FuriganaText text={turn.partnerJp} />
              </div>
              <div className="text-xs font-mono text-[var(--primary)]">{turn.partnerRomaji}</div>
              <div className="text-xs text-[var(--text-secondary)]">{turn.partnerId}</div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[var(--text-secondary)]">Pilih respons terbaik Anda:</div>
              {turn.choices.map((ch, idx) => {
                const selected = chosenChoiceIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setChosenChoiceIdx(idx);
                      speakJapanese(ch.jp);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer space-y-1 ${
                      selected
                        ? 'bg-[var(--accent-soft)] border-[var(--primary)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--primary)]'
                    }`}
                  >
                    <div className="text-sm font-bold text-[var(--text-primary)]">
                      <FuriganaText text={ch.jp} />
                    </div>
                    <div className="text-xs font-mono text-[var(--primary)]">{ch.romaji}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{ch.id}</div>
                    {selected && (
                      <div className="pt-2 text-xs font-bold text-emerald-500 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {ch.feedback}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. ADAPTIVE PLANNER TAB */}
      {activeTab === 'planner' && (
        <div className="space-y-6">
          {/* Adaptive Recommendations */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-black text-[var(--text-primary)] flex items-center gap-2">
              <Compass className="w-5 h-5 text-[var(--primary)]" />
              <span>Rekomendasi Prioritas Hari Ini</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <span className="inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--primary)]">
                      Prioritas {rec.priority}
                    </span>
                    <h3 className="text-sm font-black text-[var(--text-primary)]">{rec.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">{rec.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onNavigateTab(rec.actionTab);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer"
                  >
                    <span>{rec.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Target Settings & Learning Paths */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-black text-[var(--text-primary)]">Target Pribadi</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-[var(--text-secondary)] mb-1">Target Level JLPT</label>
                  <select
                    value={planPrefs.targetJlpt}
                    onChange={(e) => updatePlan({ targetJlpt: e.target.value as StudyPlanPrefs['targetJlpt'] })}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-bold"
                  >
                    {(['N5', 'N4', 'N3', 'N2', 'N1'] as const).map((lvl) => (
                      <option key={lvl} value={lvl}>JLPT {lvl}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[var(--text-secondary)] mb-1">
                    Durasi Belajar Harian ({planPrefs.dailyMinutes} menit)
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={90}
                    step={5}
                    value={planPrefs.dailyMinutes}
                    onChange={(e) => updatePlan({ dailyMinutes: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div className="rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  Streak saat ini: <strong className="text-[var(--primary)]">{stats.streakDays} hari</strong>
                </div>

                {/* Mode Fokus Belajar (Pomodoro 15 / 25 Menit) */}
                <div className="rounded-xl bg-[var(--bg-elevated)] p-3.5 border border-[var(--border-subtle)] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                      <Timer className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>Mode Fokus</span>
                    </span>
                    <div className="flex items-center gap-1">
                      {([15, 25] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => handleSelectFocusDuration(m)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer ${
                            focusMinutes === m
                              ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                              : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {m}m
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="text-2xl font-black font-mono text-[var(--text-primary)] tracking-wider text-center py-1">
                    {formattedTimer}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setTimerRunning((r) => !r);
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] font-bold text-[11px] inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      <span>{timerRunning ? 'Jeda' : 'Mulai'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectFocusDuration(focusMinutes)}
                      className="p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      title="Reset Timer"
                      aria-label="Reset Timer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-black text-[var(--text-primary)]">Jalur Belajar Terstruktur</h3>
              <div className="space-y-3">
                {LEARNING_PATHS.map((path) => {
                  const isSelected = planPrefs.selectedPathId === path.id;
                  return (
                    <div
                      key={path.id}
                      onClick={() => updatePlan({ selectedPathId: path.id })}
                      className={`rounded-xl border p-4 cursor-pointer transition-all space-y-2 ${
                        isSelected
                          ? 'bg-[var(--accent-soft)] border-[var(--primary)]'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black text-[var(--text-primary)]">{path.title}</span>
                        <span className="text-[11px] font-bold text-[var(--primary)]">{path.estimatedDuration}</span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">{path.audience}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {path.steps.map((s) => (
                          <button
                            key={s.label}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateTab(s.tab);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] font-bold text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
