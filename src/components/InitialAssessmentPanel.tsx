import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Play,
  RotateCcw,
  SkipForward,
  Sliders,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  ASSESSMENT_CATEGORIES,
  AssessmentAttemptRecord,
  AssessmentCategoryId,
  buildAssessmentQuestions,
  evaluateAssessmentSession,
} from '../utils/assessmentEngine';
import {
  LearningGoalType,
  loadLearningProfile,
  saveLearningProfile,
  SelfSelectedLevel,
  StoredAssessmentResult,
} from '../utils/learningProfileService';
import { speakJapanese, sound } from '../utils/audio';

interface InitialAssessmentPanelProps {
  userId?: string;
  onStartLearningPath?: (stageId: 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4') => void;
  onClose?: () => void;
}

export const InitialAssessmentPanel: React.FC<InitialAssessmentPanelProps> = ({
  userId = 'guest',
  onStartLearningPath,
  onClose,
}) => {
  const [profile, setProfile] = useState(() => loadLearningProfile(userId));
  const [step, setStep] = useState<'setup' | 'running' | 'result'>(() =>
    profile.latestAssessment ? 'result' : 'setup'
  );
  const [selectedGoal, setSelectedGoal] = useState<LearningGoalType>(profile.learningGoal);
  const [selectedLevel, setSelectedLevel] = useState<SelfSelectedLevel>(profile.startingLevel);
  const [dailyTarget, setDailyTarget] = useState<number>(profile.dailyTargetMinutes);
  const [mode, setMode] = useState<'full' | 'category'>('full');
  const [selectedCategories, setSelectedCategories] = useState<AssessmentCategoryId[]>([
    'hiragana_recognition',
    'vocabulary_meaning',
    'kanji_recognition',
    'grammar_understanding',
  ]);

  const [sessionId, setSessionId] = useState<string>('');
  const [questions, setQuestions] = useState<ReturnType<typeof buildAssessmentQuestions>>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [attempts, setAttempts] = useState<AssessmentAttemptRecord[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<StoredAssessmentResult | null>(profile.latestAssessment);

  const toggleCategory = (catId: AssessmentCategoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const handleStartAssessment = () => {
    const qList = buildAssessmentQuestions(mode === 'full' ? undefined : selectedCategories);
    if (qList.length === 0) return;
    sound.playClick();
    const sid = `assess-${Date.now()}`;
    saveLearningProfile(
      {
        learningGoal: selectedGoal,
        startingLevel: selectedLevel,
        dailyTargetMinutes: dailyTarget,
        assessmentSkipped: false,
      },
      userId
    );
    setSessionId(sid);
    setQuestions(qList);
    setCurrentIdx(0);
    setAttempts([]);
    setSelectedOption(null);
    setIsSubmitted(false);
    setStep('running');
  };

  const handleSkipAssessment = () => {
    sound.playClick();
    const stageMap: Record<SelfSelectedLevel, 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4'> = {
      beginner: 'stage-1',
      n5: 'stage-1',
      n4: 'stage-2',
      n3: 'stage-3',
      n2: 'stage-4',
      n1: 'stage-4',
    };
    const nextStage = stageMap[selectedLevel] || 'stage-1';
    const nextProfile = saveLearningProfile(
      {
        learningGoal: selectedGoal,
        startingLevel: selectedLevel,
        dailyTargetMinutes: dailyTarget,
        currentStageId: nextStage,
        assessmentSkipped: true,
      },
      userId
    );
    setProfile(nextProfile);
    if (onStartLearningPath) onStartLearningPath(nextStage);
    else if (onClose) onClose();
  };

  const currentQ = questions[currentIdx];

  const handleAnswer = (opt: string) => {
    if (isSubmitted || !currentQ) return;
    const isCorrect = opt === currentQ.correctAnswer;
    if (isCorrect) sound.playCorrect();
    else sound.playIncorrect();

    const record: AssessmentAttemptRecord = {
      questionId: currentQ.id,
      category: currentQ.category,
      materialId: currentQ.materialId,
      selectedAnswer: opt,
      isCorrect,
      timestamp: new Date().toISOString(),
      sessionId,
    };
    setSelectedOption(opt);
    setIsSubmitted(true);
    setAttempts((prev) => [...prev, record]);
  };

  const handleNext = () => {
    sound.playClick();
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    } else {
      const evaluated = evaluateAssessmentSession(sessionId, mode, questions, attempts);
      const nextProfile = saveLearningProfile(
        {
          learningGoal: selectedGoal,
          startingLevel: selectedLevel,
          dailyTargetMinutes: dailyTarget,
          currentStageId: evaluated.suggestedStageId,
          assessmentSkipped: false,
          latestAssessment: evaluated,
        },
        userId
      );
      setProfile(nextProfile);
      setResult(evaluated);
      setStep('result');
      sound.playFanfare();
    }
  };

  const strengths = useMemo(
    () => (result ? result.categoryResults.filter((c) => c.accuracy >= 70) : []),
    [result]
  );

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
            Learning Profile &amp; Initial Assessment
          </span>
          <h2 className="text-lg font-black text-[var(--text-primary)]">
            {step === 'setup'
              ? 'Atur Target & Evaluasi Kemampuan Awal'
              : step === 'running'
              ? `Assessment · Soal ${currentIdx + 1} dari ${questions.length}`
              : 'Hasil Evaluasi Kemampuan Awal'}
          </h2>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Tutup
          </button>
        )}
      </div>

      {step === 'setup' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="space-y-1.5 text-xs">
              <span className="font-bold text-[var(--text-primary)] block">Tujuan Belajar</span>
              <select
                value={selectedGoal}
                onChange={(e) => setSelectedGoal(e.target.value as LearningGoalType)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] font-semibold"
              >
                <option value="general_fluency">Pemahaman Menyeluruh</option>
                <option value="jlpt_preparation">Persiapan JLPT (N5–N1)</option>
                <option value="jft_ssw_work">Kerja di Jepang (JFT-Basic / SSW)</option>
                <option value="kanji_mastery">Fokus Penguasaan Kanji</option>
                <option value="daily_conversation">Percakapan Sehari-hari</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="font-bold text-[var(--text-primary)] block">Level Awal (Manual)</span>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value as SelfSelectedLevel)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] font-semibold"
              >
                <option value="beginner">Pemula (Belum Mengenal Kana)</option>
                <option value="n5">Dasar (Setara N5 Awal)</option>
                <option value="n4">Dasar Lanjutan (Setara N4)</option>
                <option value="n3">Menengah (Setara N3)</option>
                <option value="n2">Menengah Lanjut (Setara N2)</option>
                <option value="n1">Mahir (Setara N1)</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="font-bold text-[var(--text-primary)] block">Target Harian</span>
              <select
                value={dailyTarget}
                onChange={(e) => setDailyTarget(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] font-semibold"
              >
                <option value={15}>15 Menit / Hari</option>
                <option value={20}>20 Menit / Hari</option>
                <option value={30}>30 Menit / Hari</option>
                <option value={45}>45 Menit / Hari</option>
                <option value={60}>60 Menit / Hari</option>
              </select>
            </label>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Mode Assessment Awal (Opsional)</span>
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode('full')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    mode === 'full' ? 'bg-[var(--accent)] text-[#10151C]' : 'bg-[var(--bg-card)] text-[var(--text-secondary)]'
                  }`}
                >
                  Full Assessment (10 Kategori)
                </button>
                <button
                  type="button"
                  onClick={() => setMode('category')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    mode === 'category' ? 'bg-[var(--accent)] text-[#10151C]' : 'bg-[var(--bg-card)] text-[var(--text-secondary)]'
                  }`}
                >
                  Pilih Kategori Tertentu
                </button>
              </div>
            </div>

            {mode === 'category' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
                {ASSESSMENT_CATEGORIES.map((cat) => {
                  const checked = selectedCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        checked
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)] font-bold'
                          : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleSkipAssessment}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Lewati Assessment &amp; Simpan Preferensi</span>
            </button>

            <button
              type="button"
              disabled={mode === 'category' && selectedCategories.length === 0}
              onClick={handleStartAssessment}
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black hover:brightness-110 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Mulai Initial Assessment</span>
            </button>
          </div>
        </div>
      )}

      {step === 'running' && currentQ && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-bold">
              {currentQ.categoryLabel}
            </span>
            <span className="font-mono text-[var(--text-muted)]">
              {currentIdx + 1} / {questions.length}
            </span>
          </div>

          {currentQ.passage && (
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-sm text-[var(--text-primary)] leading-relaxed">
              {currentQ.passage}
            </div>
          )}

          {currentQ.audioText && (
            <button
              type="button"
              onClick={() => speakJapanese(currentQ.audioText!)}
              className="px-4 py-2 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/40 text-xs font-bold text-[var(--accent)] inline-flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Putar Audio Soal</span>
            </button>
          )}

          <p className="text-base font-black text-[var(--text-primary)]">{currentQ.prompt}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQ.options.map((opt) => {
              let cls = 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--accent)]';
              if (isSubmitted) {
                if (opt === currentQ.correctAnswer) cls = 'bg-[var(--success)]/15 border-[var(--success)] text-[var(--success)]';
                else if (opt === selectedOption) cls = 'bg-[var(--destructive)]/15 border-[var(--destructive)] text-[var(--destructive)]';
                else cls = 'opacity-45 bg-[var(--bg-elevated)] border-transparent';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => handleAnswer(opt)}
                  className={`p-3.5 rounded-xl border text-sm font-bold text-left transition-all cursor-pointer ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {isSubmitted && (
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs space-y-1">
                <div className={`font-bold flex items-center gap-1.5 ${selectedOption === currentQ.correctAnswer ? 'text-[var(--success)]' : 'text-[var(--destructive)]'}`}>
                  {selectedOption === currentQ.correctAnswer ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  <span>{selectedOption === currentQ.correctAnswer ? 'Benar!' : `Jawaban benar: ${currentQ.correctAnswer}`}</span>
                </div>
                <p className="text-[var(--text-secondary)]">{currentQ.explanation}</p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black shrink-0 cursor-pointer"
              >
                {currentIdx + 1 === questions.length ? 'Lihat Hasil' : 'Lanjut'}
              </button>
            </div>
          )}
        </div>
      )}

      {step === 'result' && result && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[11px] text-[var(--text-muted)] block">Skor Evaluasi</span>
              <strong className="text-xl font-black text-[var(--accent)]">
                {result.correctAnswers} / {result.totalQuestions} ({result.overallAccuracy}%)
              </strong>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[11px] text-[var(--text-muted)] block">Rekomendasi Titik Mulai</span>
              <strong className="text-xs font-black text-[var(--text-primary)] block mt-1">
                {result.suggestedStartingPoint}
              </strong>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className="text-[11px] text-[var(--text-muted)] block">Kategori Teruji / Belum Diuji</span>
              <strong className="text-xs font-black text-[var(--text-primary)] block mt-1">
                {result.categoryResults.length} Diuji · {result.untestedCategories.length} Belum Diuji
              </strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2">
              <h3 className="text-xs font-black text-[var(--text-primary)]">Performa per Kategori Teruji</h3>
              <div className="space-y-1.5">
                {result.categoryResults.map((c) => (
                  <div key={c.category} className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">{c.label}</span>
                    <span className={`font-bold ${c.accuracy >= 70 ? 'text-[var(--success)]' : 'text-[var(--warning)]'}`}>
                      {c.correct}/{c.attempted} ({c.accuracy}%)
                    </span>
                  </div>
                ))}
              </div>
              {strengths.length > 0 && (
                <p className="text-[11px] text-[var(--success)] pt-1">
                  Kekuatan terdemonstrasi: {strengths.map((s) => s.label).join(', ')}
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2">
              <h3 className="text-xs font-black text-[var(--text-primary)]">Kategori yang Belum Diuji</h3>
              {result.untestedCategories.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">Seluruh 10 kategori telah diuji.</p>
              ) : (
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {result.untestedCategories.join(', ')}
                </p>
              )}
              <p className="text-[11px] text-[var(--text-muted)] pt-1">
                Catatan: Hasil ini merupakan estimasi awal internal ZENORA, bukan sertifikasi resmi JLPT.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('setup')}
              className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi / Ubah Pengaturan</span>
            </button>

            {onStartLearningPath && (
              <button
                type="button"
                onClick={() => onStartLearningPath(result.suggestedStageId)}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[#10151C] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Mulai Jalur Belajar yang Disarankan</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
