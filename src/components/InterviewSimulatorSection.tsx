import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BriefcaseBusiness,
  Play,
  History,
  Sparkles,
  Mic,
  MicOff,
  Volume2,
  Send,
  StopCircle,
  RotateCcw,
  Trash2,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  SlidersHorizontal,
  Award,
  RefreshCw,
} from 'lucide-react';
import {
  INTERVIEW_DURATION_META,
  INTERVIEW_TYPE_OPTIONS,
  InterviewDifficulty,
  InterviewDuration,
  InterviewLevel,
  InterviewMode,
  InterviewQuestionItem,
  InterviewType,
} from '../data/interviewData';
import {
  clearInterviewHistory,
  deleteInterviewSession,
  evaluateInterviewSession,
  getInterviewHistory,
  getPersonalizedRecommendation,
  InterviewConfig,
  InterviewSessionRecord,
  InterviewTurn,
  pickCurriculumQuestions,
  pullInterviewHistoryFromCloud,
  requestNextInterviewTurn,
  saveInterviewSession,
} from '../services/interviewService';
import { FuriganaText } from './FuriganaText';
import { selectBestJapaneseVoice, sound } from '../utils/audio';

interface InterviewSimulatorSectionProps {
  user?: { id?: string } | null;
  onRecordActivity?: (count: number) => void;
}

type SimulatorView = 'dashboard' | 'config' | 'session' | 'report';

function speakWithRate(text: string, rate: number, onStart?: () => void, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const clean = text.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1');
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(clean);
  utt.lang = 'ja-JP';
  utt.rate = rate;
  const voice = selectBestJapaneseVoice();
  if (voice) utt.voice = voice;
  utt.onstart = () => onStart?.();
  utt.onend = () => onEnd?.();
  utt.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utt);
}

export const InterviewSimulatorSection: React.FC<InterviewSimulatorSectionProps> = ({
  user,
  onRecordActivity,
}) => {
  const [view, setView] = useState<SimulatorView>('dashboard');
  const [history, setHistory] = useState<InterviewSessionRecord[]>(() => getInterviewHistory(user));

  // Config state
  const [config, setConfig] = useState<InterviewConfig>({
    interviewType: 'general',
    level: 'N4',
    difficulty: 'Intermediate',
    mode: 'text',
    duration: 'standard',
    realisticMode: true,
  });

  // Active session state
  const [plannedQuestions, setPlannedQuestions] = useState<InterviewQuestionItem[]>([]);
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [currentTurnIdx, setCurrentTurnIdx] = useState(0);
  const [answerDraft, setAnswerDraft] = useState('');
  const [isLoadingTurn, setIsLoadingTurn] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [engineSource, setEngineSource] = useState<'ai-backend' | 'local-curriculum'>('local-curriculum');
  const [engineNotice, setEngineNotice] = useState<string | null>(null);

  // Voice controls
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [micConsentGranted, setMicConsentGranted] = useState(false);
  const [micConsentOpen, setMicConsentOpen] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Active report
  const [activeReportSession, setActiveReportSession] = useState<InterviewSessionRecord | null>(null);

  useEffect(() => {
    setHistory(getInterviewHistory(user));
    let active = true;
    void pullInterviewHistoryFromCloud(user).then((merged) => {
      if (active) setHistory(merged);
    });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop?.();
    };
  }, []);

  const speechRecognitionAvailable = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }, []);

  const recommendation = useMemo(() => getPersonalizedRecommendation(history), [history]);

  const statsSummary = useMemo(() => {
    const totalSessions = history.length;
    const totalAnswered = history.reduce((acc, s) => acc + s.answeredQuestions, 0);
    const avgScore =
      totalSessions > 0
        ? Math.round(history.reduce((acc, s) => acc + (s.report.overallScore || 0), 0) / totalSessions)
        : 0;
    const skillLabel =
      totalSessions === 0
        ? 'Pemula (Belum Teruji)'
        : avgScore >= 85
        ? 'Siap Wawancara (Lanjutan)'
        : avgScore >= 70
        ? 'Menengah Baik'
        : 'Perlu Latihan Rutin';
    return { totalSessions, totalAnswered, avgScore, skillLabel };
  }, [history]);

  const startInterviewSession = async (overrideConfig?: InterviewConfig) => {
    const cfg = overrideConfig || config;
    if (overrideConfig) setConfig(overrideConfig);

    sound.playClick();
    setSessionError(null);
    setEngineNotice(null);
    setVoiceError(null);

    const picked = pickCurriculumQuestions(cfg);
    setPlannedQuestions(picked);
    setTurns([]);
    setCurrentTurnIdx(0);
    setAnswerDraft('');
    setView('session');
    setIsLoadingTurn(true);

    const first = await requestNextInterviewTurn(cfg, [], '', picked[0]);
    setEngineSource(first.source);
    if (first.backendMessage) setEngineNotice(first.backendMessage);

    const initialTurn: InterviewTurn = {
      questionIdRef: picked[0].id,
      questionJp: first.questionJp,
      questionId: first.questionId,
      followUpNote: first.followUpNote,
      answerText: '',
      samplePoliteJp: first.samplePoliteJp,
      vocabTip: first.vocabTip,
    };

    setTurns([initialTurn]);
    setIsLoadingTurn(false);

    if (cfg.mode === 'voice') {
      speakWithRate(
        first.questionJp,
        speechRate,
        () => setIsAiSpeaking(true),
        () => setIsAiSpeaking(false)
      );
    }
  };

  const finishInterview = async (finalTurns: InterviewTurn[]) => {
    setIsEvaluating(true);
    setSessionError(null);
    recognitionRef.current?.stop?.();
    setIsRecording(false);

    try {
      const { source, report } = await evaluateInterviewSession(config, finalTurns);
      const answeredCount = finalTurns.filter((t) => t.answerText.trim().length > 0).length;
      const record: InterviewSessionRecord = {
        id: `int-${Date.now()}`,
        createdAt: new Date().toISOString(),
        config,
        engineSource: source,
        totalQuestions: finalTurns.length,
        answeredQuestions: answeredCount,
        turns: finalTurns,
        report,
      };
      const updated = saveInterviewSession(record, user);
      setHistory(updated);
      setActiveReportSession(record);
      setView('report');
      if (answeredCount > 0) {
        onRecordActivity?.(answeredCount);
      }
    } catch {
      setSessionError('Gagal menyelesaikan evaluasi wawancara. Silakan coba lagi.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleSubmitAnswer = async () => {
    const cleaned = answerDraft.trim();
    if (!cleaned || isLoadingTurn || isEvaluating) return;

    sound.playClick();
    recognitionRef.current?.stop?.();
    setIsRecording(false);
    setSessionError(null);

    const updatedTurns = turns.map((t, idx) =>
      idx === currentTurnIdx ? { ...t, answerText: cleaned } : t
    );
    setTurns(updatedTurns);
    setAnswerDraft('');

    const nextIdx = currentTurnIdx + 1;
    if (nextIdx >= plannedQuestions.length) {
      await finishInterview(updatedTurns);
      return;
    }

    setIsLoadingTurn(true);
    const nextPlan = plannedQuestions[nextIdx];
    const nextRes = await requestNextInterviewTurn(config, updatedTurns, cleaned, nextPlan);
    setEngineSource(nextRes.source);
    if (nextRes.backendMessage) setEngineNotice(nextRes.backendMessage);

    const nextTurn: InterviewTurn = {
      questionIdRef: nextPlan.id,
      questionJp: nextRes.questionJp,
      questionId: nextRes.questionId,
      followUpNote: nextRes.followUpNote,
      answerText: '',
      samplePoliteJp: nextRes.samplePoliteJp,
      vocabTip: nextRes.vocabTip,
    };

    setTurns([...updatedTurns, nextTurn]);
    setCurrentTurnIdx(nextIdx);
    setIsLoadingTurn(false);

    if (config.mode === 'voice') {
      speakWithRate(
        nextRes.questionJp,
        speechRate,
        () => setIsAiSpeaking(true),
        () => setIsAiSpeaking(false)
      );
    }
  };

  const startVoiceRecording = () => {
    if (!speechRecognitionAvailable) {
      setVoiceError('Browser ini belum mendukung Speech-to-Text. Silakan gunakan input teks.');
      return;
    }
    if (!micConsentGranted) {
      setMicConsentOpen(true);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => any;
      webkitSpeechRecognition?: new () => any;
    };
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) return;

    try {
      const rec = new Recognition();
      rec.lang = 'ja-JP';
      rec.interimResults = true;
      rec.continuous = false;
      rec.onstart = () => {
        setVoiceError(null);
        setIsRecording(true);
      };
      rec.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setAnswerDraft(transcript);
      };
      rec.onerror = () => {
        setVoiceError('Akses mikrofon ditolak atau tidak tersedia. Gunakan input teks sebagai alternatif.');
        setIsRecording(false);
      };
      rec.onend = () => {
        setIsRecording(false);
      };
      recognitionRef.current = rec;
      rec.start();
    } catch {
      setVoiceError('Gagal memulai mikrofon. Silakan ketik jawabanmu.');
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop?.();
      setIsRecording(false);
    } else {
      startVoiceRecording();
    }
  };

  // ===========================================================================
  // VIEW 1: DASHBOARD
  // ===========================================================================
  if (view === 'dashboard') {
    return (
      <div className="space-y-6 text-left animate-fade-in pb-12">
        {/* Header Card */}
        <section className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold">
              <BriefcaseBusiness className="w-3.5 h-3.5" />
              <span>Simulasi Wawancara Kerja Jepang</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] font-['Manrope'] tracking-tight">
              AI Interview Simulator
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Latih komunikasi wawancara kerja berbahasa Jepang bersama pewawancara interaktif untuk meningkatkan
              tata bahasa, kosakata, kesopanan (Keigo), dan kesiapan kerja di Jepang.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setView('config');
            }}
            className="self-start md:self-center px-5 py-3 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Mulai Wawancara</span>
          </button>
        </section>

        {/* Stats Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Sesi', value: String(statsSummary.totalSessions), sub: 'Riwayat simulasi' },
            { label: 'Pertanyaan Dijawab', value: String(statsSummary.totalAnswered), sub: 'Akumulasi latihan' },
            { label: 'Rata-rata Skor Latihan', value: `${statsSummary.avgScore}/100`, sub: 'Indikator progres' },
            { label: 'Tingkat Kemampuan', value: statsSummary.skillLabel, sub: `Target ${config.level}` },
          ].map((c) => (
            <div
              key={c.label}
              className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-1"
            >
              <p className="text-[11px] font-semibold text-[var(--text-secondary)]">{c.label}</p>
              <p className="text-lg sm:text-xl font-black text-[var(--text-primary)] font-['Manrope'] truncate">
                {c.value}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">{c.sub}</p>
            </div>
          ))}
        </section>

        {/* Personalization & History */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Personalized Recommendation */}
          <section className="lg:col-span-5 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" />
              <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
                Rekomendasi Latihan
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{recommendation.message}</p>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setConfig((prev) => ({ ...prev, interviewType: recommendation.recommendedType }));
                setView('config');
              }}
              className="px-4 py-2 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Atur Latihan Disarankan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </section>

          {/* Interview History */}
          <section className="lg:col-span-7 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
                <History className="w-4 h-4 text-[var(--accent)]" />
                <span>Riwayat Latihan Sebelumnya</span>
              </h2>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearInterviewHistory(user);
                    setHistory([]);
                  }}
                  className="text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--destructive)] cursor-pointer"
                >
                  Hapus Semua
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="py-8 px-4 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-center space-y-1.5">
                <p className="text-xs font-bold text-[var(--text-primary)]">Belum ada riwayat wawancara</p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Klik &quot;Mulai Wawancara&quot; untuk menjalankan simulasi pertamamu dan menyimpan hasil evaluasi.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {history.map((item) => {
                  const typeLabel =
                    INTERVIEW_TYPE_OPTIONS.find((t) => t.id === item.config.interviewType)?.label ||
                    item.config.interviewType;
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-[var(--text-primary)] truncate">{typeLabel}</p>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--accent-soft)] text-[var(--accent)]">
                            {item.config.level}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {new Date(item.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}{' '}
                          · {item.answeredQuestions}/{item.totalQuestions} dijawab · Skor {item.report.overallScore}/100
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveReportSession(item);
                            setView('report');
                          }}
                          className="px-3 py-1.5 rounded-full bg-[var(--bg-card)] hover:bg-[var(--border)] border border-[var(--border)] text-[11px] font-bold text-[var(--text-primary)] cursor-pointer"
                        >
                          Lihat Hasil
                        </button>
                        <button
                          type="button"
                          onClick={() => startInterviewSession(item.config)}
                          className="px-3 py-1.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-[11px] font-bold cursor-pointer"
                        >
                          Ulangi
                        </button>
                        <button
                          type="button"
                          onClick={() => setHistory(deleteInterviewSession(item.id, user))}
                          className="p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--destructive)] cursor-pointer"
                          aria-label="Hapus riwayat sesi"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 2: INTERVIEW CONFIGURATION
  // ===========================================================================
  if (view === 'config') {
    return (
      <div className="max-w-3xl mx-auto space-y-5 text-left animate-fade-in pb-12">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setView('dashboard')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Dashboard</span>
          </button>
        </div>

        <section className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-6">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-5 h-5 text-[var(--accent)]" />
            <div>
              <h1 className="text-lg sm:text-xl font-black text-[var(--text-primary)] font-['Manrope']">
                Konfigurasi Simulasi Wawancara
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Sesuaikan jenis wawancara, level bahasa Jepang, tingkat kesulitan, mode, dan durasi sesi.
              </p>
            </div>
          </div>

          {/* A. Interview Type */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[var(--text-primary)]">A. Jenis Wawancara</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {INTERVIEW_TYPE_OPTIONS.map((opt) => {
                const active = config.interviewType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, interviewType: opt.id as InterviewType }))}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                        : 'bg-[var(--surface-secondary)] border-[var(--border)] hover:border-[var(--accent)]/60'
                    }`}
                  >
                    <p className="text-xs font-bold text-[var(--text-primary)]">
                      {opt.label} <span className="text-[var(--accent)]">· {opt.jpLabel}</span>
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-1">{opt.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* B. Japanese Language Level & C. Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-[var(--text-primary)]">B. Level Bahasa Jepang</label>
              <div className="flex flex-wrap gap-1.5">
                {(['N5', 'N4', 'N3', 'N2', 'N1'] as InterviewLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, level: lvl }))}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                      config.level === lvl
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[var(--text-primary)]">C. Tingkat Kesulitan</label>
              <div className="flex flex-wrap gap-1.5">
                {(['Beginner', 'Intermediate', 'Advanced', 'Professional'] as InterviewDifficulty[]).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, difficulty: diff }))}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                      config.difficulty === diff
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* D. Mode & E. Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-[var(--text-primary)]">D. Mode Wawancara</label>
              <div className="flex gap-2">
                {(
                  [
                    { id: 'text', label: 'Text Interview' },
                    { id: 'voice', label: 'Voice Interview' },
                  ] as Array<{ id: InterviewMode; label: string }>
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, mode: m.id }))}
                    className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      config.mode === m.id
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[var(--text-primary)]">E. Durasi Sesi</label>
              <div className="flex flex-wrap gap-1.5">
                {(['short', 'standard', 'extended'] as InterviewDuration[]).map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, duration: dur }))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      config.duration === dur
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {INTERVIEW_DURATION_META[dur].label} ({INTERVIEW_DURATION_META[dur].count})
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)]">Mode Simulasi Realistis</p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Evaluasi lengkap baru ditampilkan setelah sesi wawancara selesai.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfig((prev) => ({ ...prev, realisticMode: !prev.realisticMode }))}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                config.realisticMode
                  ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'
              }`}
            >
              {config.realisticMode ? 'Aktif' : 'Nonaktif'}
            </button>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => startInterviewSession()}
              className="px-6 py-2.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Mulai Sesi Sekarang</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 3: REAL-TIME INTERVIEW INTERFACE
  // ===========================================================================
  if (view === 'session') {
    const activeTurn = turns[currentTurnIdx];
    const totalCount = plannedQuestions.length || INTERVIEW_DURATION_META[config.duration].count;

    return (
      <div className="max-w-3xl mx-auto space-y-4 text-left animate-fade-in pb-12">
        {/* Top Session Header */}
        <section className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center font-black text-base shrink-0">
              佐
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-black text-[var(--text-primary)] font-['Manrope'] truncate">
                  佐藤 健太 (Sato Kenta)
                </p>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--accent-soft)] text-[var(--accent)]">
                  {isAiSpeaking
                    ? 'Sedang Berbicara...'
                    : isLoadingTurn
                    ? 'Menyiapkan Pertanyaan...'
                    : isRecording
                    ? 'Mendengarkan Suara...'
                    : 'Pewawancara HR'}
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Pertanyaan {Math.min(currentTurnIdx + 1, totalCount)} dari {totalCount} · {config.level} ({config.difficulty})
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isEvaluating}
            onClick={() => finishInterview(turns)}
            className="px-3.5 py-1.5 rounded-full bg-[var(--destructive-bg)] border border-[var(--destructive-border)] text-[var(--destructive)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <StopCircle className="w-3.5 h-3.5" />
            <span>{isEvaluating ? 'Mengevaluasi...' : 'Akhiri Wawancara'}</span>
          </button>
        </section>

        {/* Honest Engine Status Banner */}
        <div className="px-4 py-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
          <span>
            Status Mesin:{' '}
            <strong className="text-[var(--text-primary)]">
              {engineSource === 'ai-backend'
                ? 'AI Backend Terhubung'
                : 'Mode Kurikulum Lokal (Backend AI belum dikonfigurasi)'}
            </strong>
            {engineNotice ? ` — ${engineNotice}` : ''}
          </span>
          {engineSource === 'local-curriculum' && activeTurn && (
            <button
              type="button"
              onClick={() => startInterviewSession()}
              className="inline-flex items-center gap-1 font-bold text-[var(--accent)] hover:underline cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Coba Sambungkan AI</span>
            </button>
          )}
        </div>

        {/* Conversation Area */}
        <section className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
          {turns.map((t, idx) => (
            <div key={idx} className="space-y-3">
              {/* Interviewer Bubble */}
              <div className="p-4 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--border)] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[var(--accent)]">
                    Pertanyaan {idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {config.mode === 'voice' && (
                      <select
                        value={speechRate}
                        onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                        aria-label="Kecepatan suara pewawancara"
                        className="px-2 py-0.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[10px] font-bold text-[var(--text-primary)]"
                      >
                        <option value={0.75}>0.75x</option>
                        <option value={1.0}>1.0x</option>
                        <option value={1.15}>1.15x</option>
                      </select>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        speakWithRate(
                          t.questionJp,
                          speechRate,
                          () => setIsAiSpeaking(true),
                          () => setIsAiSpeaking(false)
                        )
                      }
                      className="p-1.5 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-primary)] cursor-pointer"
                      aria-label="Dengarkan pertanyaan"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="text-base sm:text-lg font-bold text-[var(--text-primary)] leading-relaxed">
                  <FuriganaText text={t.questionJp} />
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{t.questionId}</p>
              </div>

              {/* Candidate Answer Bubble */}
              {t.answerText && (
                <div className="ml-6 sm:ml-12 p-3.5 rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm leading-relaxed">
                  <p className="text-[10px] opacity-80 font-bold mb-1">Jawaban Anda</p>
                  <p>{t.answerText}</p>
                </div>
              )}
            </div>
          ))}

          {isLoadingTurn && (
            <div className="p-3 rounded-xl bg-[var(--surface-secondary)] text-xs text-[var(--text-secondary)]">
              Pewawancara sedang menyiapkan pertanyaan...
            </div>
          )}

          {sessionError && (
            <div className="p-3 rounded-xl bg-[var(--destructive-bg)] border border-[var(--destructive-border)] text-xs text-[var(--destructive)] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{sessionError}</span>
            </div>
          )}
        </section>

        {/* Answer Input Bar */}
        <section className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-3">
          {voiceError && (
            <p className="text-[11px] text-[var(--warning)] font-semibold">{voiceError}</p>
          )}
          {config.mode === 'voice' && (
            <p className="text-[11px] text-[var(--text-secondary)]">
              Mode Suara menggunakan transkripsi browser (Speech-to-Text) ke teks; sistem mengevaluasi teks jawaban Anda, bukan analisis fonetik suara.
            </p>
          )}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <textarea
              rows={2}
              value={answerDraft}
              onChange={(e) => setAnswerDraft(e.target.value)}
              placeholder="Ketik jawabanmu dalam bahasa Jepang (mis. はい、アリと申します。よろしくお願いいたします。)"
              className="flex-1 p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border)] text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] resize-none"
            />
            <div className="flex sm:flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleRecording}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  isRecording
                    ? 'bg-[var(--destructive-bg)] border-[var(--destructive-border)] text-[var(--destructive)]'
                    : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-primary)]'
                }`}
                title="Jawab dengan Mikrofon"
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isRecording ? 'Berhenti' : 'Mikrofon'}</span>
              </button>
              <button
                type="button"
                disabled={!answerDraft.trim() || isLoadingTurn || isEvaluating}
                onClick={handleSubmitAnswer}
                className="flex-1 px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim</span>
              </button>
            </div>
          </div>
        </section>

        {/* Explicit Microphone Permission Modal */}
        {micConsentOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop" role="dialog" aria-modal="true">
            <div className="w-full max-w-sm rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] p-5 space-y-3 text-left shadow-[var(--card-hover-shadow)]">
              <h3 className="text-sm font-black text-[var(--text-primary)] font-['Manrope']">
                Izin Penggunaan Mikrofon
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Fitur suara memerlukan izin mikrofon browser untuk mengubah ucapan bahasa Jepang menjadi teks jawaban. Audio tidak disimpan di server.
              </p>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setMicConsentOpen(false)}
                  className="px-3.5 py-1.5 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMicConsentGranted(true);
                    setMicConsentOpen(false);
                    window.setTimeout(() => startVoiceRecording(), 50);
                  }}
                  className="px-4 py-1.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer"
                >
                  Izinkan &amp; Rekam
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===========================================================================
  // VIEW 4: INTERVIEW RESULT REPORT
  // ===========================================================================
  const session = activeReportSession;
  if (!session) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-left animate-fade-in pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setView('dashboard')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => startInterviewSession(session.config)}
          className="px-4 py-2 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Latihan Ulang</span>
        </button>
      </div>

      {/* Report Summary */}
      <section className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
              <Award className="w-4 h-4" />
              <span>Laporan Hasil Wawancara</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-['Manrope']">
              Skor Latihan: {session.report.overallScore}/100
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">{session.report.summaryId}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-center">
              <p className="text-[10px] text-[var(--text-secondary)]">Total Pertanyaan</p>
              <p className="text-base font-black text-[var(--text-primary)]">{session.totalQuestions}</p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] text-center">
              <p className="text-[10px] text-[var(--text-secondary)]">Dijawab</p>
              <p className="text-base font-black text-[var(--text-primary)]">{session.answeredQuestions}</p>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-[var(--text-secondary)] p-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
          <strong>Kriteria Penilaian:</strong> {session.report.criteriaNote}
        </p>
      </section>

      {/* 6 Aspects Evaluation */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {session.report.aspects.map((asp) => (
          <div
            key={asp.key}
            className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-2"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[var(--text-primary)]">{asp.label}</p>
              <span className="text-xs font-black text-[var(--accent)]">{asp.score}/100</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--surface-secondary)] overflow-hidden">
              <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${asp.score}%` }} />
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{asp.feedbackId}</p>
          </div>
        ))}
      </section>

      {/* Mistakes & Corrections + Professional Example */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-3">
          <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
            Koreksi &amp; Versi Lebih Natural
          </h2>
          {session.report.mistakes.length === 0 ? (
            <div className="p-4 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center gap-2 text-xs text-[var(--text-primary)]">
              <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
              <span>Jawabanmu sudah menggunakan bahasa Jepang sopan yang baik pada sesi ini.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {session.report.mistakes.map((m, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] space-y-1.5 text-xs">
                  <p className="text-[var(--text-secondary)]">
                    <strong>Jawaban Anda:</strong> {m.originalAnswer}
                  </p>
                  <p className="text-[var(--warning)]">
                    <strong>Catatan:</strong> {m.issueId}
                  </p>
                  <p className="text-[var(--text-primary)]">
                    <strong>Contoh Lebih Natural:</strong> {m.naturalVersionJp}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Manrope']">
              Contoh Jawaban Profesional
            </h2>
            <p className="text-xs text-[var(--text-primary)] p-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] leading-relaxed">
              {session.report.professionalExampleJp}
            </p>
          </div>

          {session.report.vocabularyAlternatives.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold text-[var(--text-primary)]">Alternatif Kosakata</h3>
              <ul className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                {session.report.vocabularyAlternatives.map((v, i) => (
                  <li key={i}>
                    <strong className="text-[var(--text-primary)]">{v.word}</strong>: {v.meaningId}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-[var(--text-primary)]">Rekomendasi Peningkatan</h3>
            <ul className="space-y-1 text-[11px] text-[var(--text-secondary)]">
              {session.report.recommendations.map((r, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-1.5 shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};
