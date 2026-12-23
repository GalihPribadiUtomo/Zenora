import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Headphones,
  History,
  MessageSquare,
  Play,
  RotateCcw,
  ShieldCheck,
  Volume2,
  Bookmark,
  ArrowLeft,
  ArrowRight,
  Brain,
} from 'lucide-react';
import { JLPT_EXAM_PACKAGES } from '../data/jlptExamData';
import type { ExamPackage, ExamQuestion, ExamSection } from '../types';
import { speakJapanese, sound } from '../utils/audio';
import { showToast } from '../utils/toastService';
import {
  clearExamAutosave,
  enqueueExamWeakItemsToSmartReview,
  ExamHistoryRecord,
  loadExamHistory,
  saveExamHistoryRecord,
} from '../utils/examStorageService';
import { FuriganaText } from './FuriganaText';

interface JftBasicSectionProps {
  onBackToPractice?: () => void;
}

const DOMAIN_ICONS = [BookOpen, MessageSquare, Headphones, Award];

export const JftBasicSection: React.FC<JftBasicSectionProps> = ({ onBackToPractice }) => {
  const jftPackage: ExamPackage = useMemo(
    () => JLPT_EXAM_PACKAGES.find((p) => p.id === 'JFT_BASIC_A2') || JLPT_EXAM_PACKAGES[0],
    []
  );

  const [view, setView] = useState<'home' | 'prep' | 'running' | 'results' | 'review'>('home');
  const [selectedDomainIdx, setSelectedDomainIdx] = useState<number | null>(null); // null = Full CBT
  const [history, setHistory] = useState<ExamHistoryRecord[]>(() =>
    loadExamHistory().filter((h) => h.packageId === 'JFT_BASIC_A2')
  );

  // Active CBT State
  const [secIdx, setSecIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [targetEndMs, setTargetEndMs] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState(0);
  const [remainingSec, setRemainingSec] = useState(0);

  const activeSections: ExamSection[] = useMemo(
    () => (selectedDomainIdx === null ? jftPackage.sections : [jftPackage.sections[selectedDomainIdx]]),
    [jftPackage, selectedDomainIdx]
  );

  const currentSec = activeSections[secIdx] || activeSections[0];
  const currentQ: ExamQuestion | undefined = currentSec?.questions[qIdx];

  useEffect(() => {
    if (view !== 'running' || targetEndMs <= 0) return;
    const timer = window.setInterval(() => {
      const rem = Math.max(0, Math.floor((targetEndMs - Date.now()) / 1000));
      setRemainingSec(rem);
      if (rem <= 0) {
        window.clearInterval(timer);
        finishCbt();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [view, targetEndMs]);

  const openPrep = (domainIdx: number | null) => {
    sound.playClick();
    setSelectedDomainIdx(domainIdx);
    setView('prep');
  };

  const startCbt = () => {
    sound.playClick();
    setSecIdx(0);
    setQIdx(0);
    setAnswers({});
    setFlagged({});
    const mins =
      selectedDomainIdx === null
        ? jftPackage.totalTimeMinutes
        : jftPackage.sections[selectedDomainIdx].timeLimitMinutes;
    const now = Date.now();
    setStartedAtMs(now);
    setTargetEndMs(now + mins * 60_000);
    setRemainingSec(mins * 60);
    setView('running');
  };

  const finishCbt = () => {
    clearExamAutosave();
    let totalQ = 0;
    let totalCorrect = 0;
    let totalAnswered = 0;

    const sectionSummaries = activeSections.map((s) => {
      let c = 0;
      s.questions.forEach((q) => {
        totalQ++;
        if (answers[q.id] !== undefined) totalAnswered++;
        if (answers[q.id] === q.correctAnswerIndex) {
          c++;
          totalCorrect++;
        }
      });
      return {
        id: s.id,
        title: s.title,
        correct: c,
        total: s.questions.length,
        accuracy: s.questions.length > 0 ? Math.round((c / s.questions.length) * 100) : 0,
      };
    });

    const acc = totalQ > 0 ? Math.round((totalCorrect / totalQ) * 100) : 0;
    const duration = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));

    saveExamHistoryRecord({
      id: `jft-${Date.now()}`,
      date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      packageId: 'JFT_BASIC_A2',
      title: selectedDomainIdx === null ? jftPackage.title : `JFT Domain · ${activeSections[0].title}`,
      examSystem: 'JFT-Basic',
      level: 'A2 (Target)',
      totalQuestions: totalQ,
      correct: totalCorrect,
      wrong: Math.max(0, totalAnswered - totalCorrect),
      unanswered: Math.max(0, totalQ - totalAnswered),
      accuracy: acc,
      durationSeconds: duration,
      scaledScore: Math.round((acc / 100) * 250),
      maxScore: 250,
      passed: acc >= 80,
      sections: sectionSummaries,
    });

    setHistory(loadExamHistory().filter((h) => h.packageId === 'JFT_BASIC_A2'));

    const allQs = activeSections.flatMap((s) => s.questions.map((q) => ({ sectionType: s.type, q })));
    enqueueExamWeakItemsToSmartReview(jftPackage, allQs, answers, flagged);

    sound.playCorrect();
    setView('results');
  };

  const fmtTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // ── VIEW: PREP ──
  if (view === 'prep') {
    const totalQ = activeSections.reduce((s, sec) => s + sec.questions.length, 0);
    const mins =
      selectedDomainIdx === null
        ? jftPackage.totalTimeMinutes
        : jftPackage.sections[selectedDomainIdx].timeLimitMinutes;

    return (
      <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-5 text-left animate-fade-in">
        <button
          type="button"
          onClick={() => setView('home')}
          className="text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke JFT-Basic</span>
        </button>

        <div className="space-y-1">
          <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
            JFT-Basic CBT · Acuan Target A2
          </span>
          <h2 className="text-2xl font-black text-[var(--text-primary)]">
            {selectedDomainIdx === null ? 'Full Mock Exam (4 Domain)' : `Domain Practice · ${activeSections[0].title}`}
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Simulasi latihan internal berbasis komputer (bukan sertifikasi resmi Japan Foundation).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
            <span className="text-[var(--text-secondary)]">Jumlah Soal</span>
            <p className="text-lg font-black text-[var(--text-primary)]">{totalQ} Soal</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
            <span className="text-[var(--text-secondary)]">Durasi CBT</span>
            <p className="text-lg font-black text-[var(--accent)]">{mins} Menit</p>
          </div>
        </div>

        <button
          type="button"
          onClick={startCbt}
          className="w-full py-3 rounded-xl bg-[var(--accent)] text-[#10151C] text-sm font-black hover:brightness-110 cursor-pointer flex items-center justify-center gap-2"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Mulai Simulasi JFT-Basic</span>
        </button>
      </div>
    );
  }

  // ── VIEW: RUNNING CBT ──
  if (view === 'running' && currentQ) {
    return (
      <div className="space-y-4 text-left animate-fade-in">
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold text-[var(--accent)]">JFT-BASIC CBT · {currentSec.title}</span>
            <p className="text-xs font-bold text-[var(--text-primary)]">
              Soal {qIdx + 1} / {currentSec.questions.length}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] font-mono text-xs font-black text-[var(--accent)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {fmtTime(remainingSec)}
            </span>
            <button
              type="button"
              onClick={() => finishCbt()}
              className="px-3.5 py-1.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
            >
              Selesai & Nilai
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-secondary)]">{currentQ.mondaiTitle}</span>
              <button
                type="button"
                onClick={() => setFlagged((f) => ({ ...f, [currentQ.id]: !f[currentQ.id] }))}
                className={`px-3 py-1 rounded-lg text-xs font-bold border flex items-center gap-1 cursor-pointer ${
                  flagged[currentQ.id]
                    ? 'bg-[var(--warning-bg)] border-[var(--warning)] text-[var(--warning)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{flagged[currentQ.id] ? 'Ditandai' : 'Tandai'}</span>
              </button>
            </div>

            {currentQ.passageText && (
              <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-sm text-[var(--text-primary)] whitespace-pre-line japanese-text leading-relaxed">
                <FuriganaText text={currentQ.passageText} />
              </div>
            )}

            {currentQ.audioScript && (
              <div className="p-4 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  Audio Listening Comprehension (Web Speech ja-JP)
                </span>
                <button
                  type="button"
                  onClick={() => speakJapanese(currentQ.audioScript!)}
                  className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Putar Audio</span>
                </button>
              </div>
            )}

            <p className="text-base font-bold text-[var(--text-primary)] japanese-text">
              {currentQ.questionText.replace(/<[^>]*>/g, '')}
            </p>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                const selected = answers[currentQ.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }));
                    }}
                    className={`w-full p-4 rounded-xl border text-left text-sm font-bold transition-all cursor-pointer ${
                      selected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)]/50'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}. {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3">
              <button
                type="button"
                disabled={secIdx === 0 && qIdx === 0}
                onClick={() => {
                  if (qIdx > 0) setQIdx(qIdx - 1);
                  else if (secIdx > 0) {
                    const prevS = secIdx - 1;
                    setSecIdx(prevS);
                    setQIdx(activeSections[prevS].questions.length - 1);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Sebelumnya</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (qIdx + 1 < currentSec.questions.length) setQIdx(qIdx + 1);
                  else if (secIdx + 1 < activeSections.length) {
                    setSecIdx(secIdx + 1);
                    setQIdx(0);
                  } else {
                    finishCbt();
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black flex items-center gap-1 cursor-pointer"
              >
                <span>{secIdx + 1 === activeSections.length && qIdx + 1 === currentSec.questions.length ? 'Kumpulkan' : 'Berikutnya'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3 h-fit">
            <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-secondary)]">
              Navigasi Domain & Soal
            </h3>
            {activeSections.map((s, sI) => (
              <div key={s.id} className="space-y-1.5">
                <p className="text-[11px] font-bold text-[var(--text-primary)]">{s.title}</p>
                <div className="flex flex-wrap gap-1.5">
                  {s.questions.map((q, qI) => {
                    const isAns = answers[q.id] !== undefined;
                    const isCur = sI === secIdx && qI === qIdx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setSecIdx(sI);
                          setQIdx(qI);
                        }}
                        className={`w-8 h-8 rounded-lg text-xs font-bold border cursor-pointer ${
                          isCur
                            ? 'bg-[var(--accent)] text-[#10151C] border-[var(--accent)]'
                            : isAns
                            ? 'bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--success)]'
                            : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {qI + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── VIEW: RESULTS & REVIEW ──
  if (view === 'results' || view === 'review') {
    const latest = history[0];
    const prev = history[1];
    const diff = latest && prev ? latest.accuracy - prev.accuracy : null;

    return (
      <div className="space-y-5 text-left animate-fade-in">
        <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase text-[var(--accent)]">
                Hasil Simulasi Internal JFT-Basic (Bukan Sertifikat Resmi)
              </span>
              <h2 className="text-2xl font-black text-[var(--text-primary)]">
                Akurasi {latest?.accuracy ?? 0}% ({latest?.correct ?? 0}/{latest?.totalQuestions ?? 0})
              </h2>
              {diff !== null && (
                <p className="text-xs text-[var(--text-secondary)]">
                  Perbandingan sesi sebelumnya: {diff >= 0 ? `+${diff}%` : `${diff}%`}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setView(view === 'review' ? 'results' : 'review')}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black cursor-pointer"
              >
                {view === 'review' ? 'Lihat Ringkasan' : 'Lihat Pembahasan'}
              </button>
              <button
                type="button"
                onClick={() => setView('home')}
                className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
              >
                Kembali ke JFT-Basic
              </button>
            </div>
          </div>

          {latest && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {latest.sections.map((s) => (
                <div key={s.id} className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs">
                  <p className="font-bold text-[var(--text-primary)]">{s.title}</p>
                  <p className="text-[var(--accent)] font-black text-base mt-0.5">{s.accuracy}% ({s.correct}/{s.total})</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {view === 'review' && (
          <div className="space-y-3">
            {activeSections.flatMap((s) => s.questions).map((q, idx) => {
              const chosen = answers[q.id];
              const ok = chosen === q.correctAnswerIndex;
              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                    ok
                      ? 'bg-[var(--success-bg)] border-[var(--success-border)]'
                      : 'bg-[var(--destructive-bg)] border-[var(--destructive-border)]'
                  }`}
                >
                  <p className="font-bold text-[var(--text-primary)]">
                    #{idx + 1} · {q.questionText.replace(/<[^>]*>/g, '')}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    Kunci: <strong className="text-[var(--accent)]">{q.options[q.correctAnswerIndex]}</strong> · {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ── VIEW: JFT-BASIC HOMEPAGE ──
  return (
    <div className="space-y-6 text-left animate-fade-in">
      <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold">
            Sistem CBT Terpisah · JFT-Basic (Acuan Target A2)
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] font-['Manrope']">
            JFT-Basic CBT Simulator
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">
            Simulasi komunikasi bahasa Jepang sehari-hari & kerja di Jepang berdasarkan 4 domain resmi JFT-Basic (bukan ujian sertifikasi resmi Japan Foundation).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {onBackToPractice && (
            <button
              type="button"
              onClick={onBackToPractice}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] cursor-pointer"
            >
              Kembali
            </button>
          )}
          <button
            type="button"
            onClick={() => openPrep(null)}
            className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 cursor-pointer flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Full Mock Exam ({jftPackage.totalTimeMinutes} mnt)</span>
          </button>
        </div>
      </div>

      {/* 4 Domains */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {jftPackage.sections.map((sec, idx) => {
          const Icon = DOMAIN_ICONS[idx % DOMAIN_ICONS.length];
          return (
            <div
              key={sec.id}
              className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-black text-[var(--text-primary)]">{sec.title}</h3>
                <p className="text-[11px] text-[var(--text-secondary)]">{sec.instructions}</p>
                <p className="text-[11px] font-bold text-[var(--accent)]">
                  {sec.questions.length} Soal · {sec.timeLimitMinutes} Menit
                </p>
              </div>
              <button
                type="button"
                onClick={() => openPrep(idx)}
                className="w-full py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
              >
                Latih Domain Ini
              </button>
            </div>
          );
        })}
      </div>

      {/* JFT History */}
      {history.length > 0 && (
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
            <History className="w-4 h-4" />
            <span>Riwayat Simulasi JFT-Basic ({history.length})</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {history.slice(0, 6).map((h) => (
              <div key={h.id} className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs">
                <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                  <span>{h.title}</span>
                  <span className="text-[var(--accent)]">{h.accuracy}%</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  {h.date} · {h.correct}/{h.totalQuestions} benar
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
