import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  INTERVIEW_DURATION_META,
  INTERVIEW_QUESTION_BANK,
  INTERVIEW_TYPE_OPTIONS,
  InterviewDifficulty,
  InterviewDuration,
  InterviewLevel,
  InterviewMode,
  InterviewQuestionItem,
  InterviewType,
} from '../data/interviewData';

export interface InterviewConfig {
  interviewType: InterviewType;
  level: InterviewLevel;
  difficulty: InterviewDifficulty;
  mode: InterviewMode;
  duration: InterviewDuration;
  realisticMode: boolean;
}

export interface InterviewTurn {
  questionIdRef: string;
  questionJp: string;
  questionId: string;
  followUpNote?: string;
  answerText: string;
  samplePoliteJp?: string;
  vocabTip?: { word: string; meaningId: string };
}

export interface AspectEvaluation {
  key: 'grammar' | 'vocabulary' | 'politeness' | 'relevance' | 'structure' | 'clarity';
  label: string;
  score: number;
  feedbackId: string;
}

export interface AnswerMistakeItem {
  originalAnswer: string;
  issueId: string;
  correctedJp: string;
  naturalVersionJp: string;
}

export interface InterviewEvaluationReport {
  overallScore: number;
  criteriaNote: string;
  summaryId: string;
  aspects: AspectEvaluation[];
  mistakes: AnswerMistakeItem[];
  vocabularyAlternatives: Array<{ word: string; meaningId: string }>;
  professionalExampleJp: string;
  recommendations: string[];
}

export interface InterviewSessionRecord {
  id: string;
  createdAt: string;
  config: InterviewConfig;
  engineSource: 'ai-backend' | 'local-curriculum';
  totalQuestions: number;
  answeredQuestions: number;
  turns: InterviewTurn[];
  report: InterviewEvaluationReport;
}

const HISTORY_KEY_PREFIX = 'zenora_interview_history_v1';

function getHistoryStorageKey(user?: { id?: string } | null): string {
  const uid = user?.id ? String(user.id) : 'guest';
  return `${HISTORY_KEY_PREFIX}:${uid}`;
}

export function getInterviewHistory(user?: { id?: string } | null): InterviewSessionRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(getHistoryStorageKey(user));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function syncHistoryToCloud(records: InterviewSessionRecord[], user?: { id?: string } | null): void {
  if (!supabase || !isSupabaseConfigured || !user?.id) return;
  void supabase.auth
    .updateUser({
      data: {
        zenora_interview_history: records.slice(0, 12),
      },
    })
    .catch(() => {});
}

export async function pullInterviewHistoryFromCloud(
  user?: { id?: string; user_metadata?: Record<string, unknown> } | null
): Promise<InterviewSessionRecord[]> {
  const local = getInterviewHistory(user);
  if (!supabase || !isSupabaseConfigured || !user?.id) return local;

  try {
    const cloudRaw = user.user_metadata?.zenora_interview_history;
    const cloud = Array.isArray(cloudRaw) ? (cloudRaw as InterviewSessionRecord[]) : [];
    if (cloud.length === 0) return local;

    const mergedMap = new Map<string, InterviewSessionRecord>();
    for (const item of [...local, ...cloud]) {
      if (item?.id && !mergedMap.has(item.id)) {
        mergedMap.set(item.id, item);
      }
    }
    const merged = Array.from(mergedMap.values())
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      .slice(0, 30);

    if (typeof window !== 'undefined') {
      localStorage.setItem(getHistoryStorageKey(user), JSON.stringify(merged));
    }
    return merged;
  } catch {
    return local;
  }
}

export function saveInterviewSession(
  record: InterviewSessionRecord,
  user?: { id?: string } | null
): InterviewSessionRecord[] {
  const existing = getInterviewHistory(user);
  const next = [record, ...existing].slice(0, 30);
  if (typeof window !== 'undefined') {
    localStorage.setItem(getHistoryStorageKey(user), JSON.stringify(next));
  }
  syncHistoryToCloud(next, user);
  return next;
}

export function deleteInterviewSession(
  sessionId: string,
  user?: { id?: string } | null
): InterviewSessionRecord[] {
  const existing = getInterviewHistory(user);
  const next = existing.filter((s) => s.id !== sessionId);
  if (typeof window !== 'undefined') {
    localStorage.setItem(getHistoryStorageKey(user), JSON.stringify(next));
  }
  syncHistoryToCloud(next, user);
  return next;
}

export function clearInterviewHistory(user?: { id?: string } | null): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(getHistoryStorageKey(user));
  }
  syncHistoryToCloud([], user);
}

function getEndpointUrl(): string {
  const envUrl = import.meta.env.VITE_AI_INTERVIEW_ENDPOINT as string | undefined;
  return envUrl && envUrl.trim() ? envUrl.trim() : '/api/interview';
}

export function pickCurriculumQuestions(config: InterviewConfig): InterviewQuestionItem[] {
  const targetCount = INTERVIEW_DURATION_META[config.duration].count;
  const primary = INTERVIEW_QUESTION_BANK.filter((q) => q.type === config.interviewType);
  const secondary = INTERVIEW_QUESTION_BANK.filter((q) => q.type !== config.interviewType);
  const combined = [...primary, ...secondary];
  const seen = new Set<string>();
  const picked: InterviewQuestionItem[] = [];
  for (const item of combined) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    picked.push(item);
    if (picked.length >= targetCount) break;
  }
  return picked;
}

export interface NextTurnResult {
  source: 'ai-backend' | 'local-curriculum';
  questionJp: string;
  questionId: string;
  followUpNote?: string;
  samplePoliteJp?: string;
  vocabTip?: { word: string; meaningId: string };
  backendMessage?: string;
}

export async function requestNextInterviewTurn(
  config: InterviewConfig,
  history: InterviewTurn[],
  userAnswer: string,
  plannedQuestion: InterviewQuestionItem
): Promise<NextTurnResult> {
  const endpoint = getEndpointUrl();
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        action: 'next_turn',
        config: {
          interviewType: config.interviewType,
          level: config.level,
          difficulty: config.difficulty,
          durationCount: INTERVIEW_DURATION_META[config.duration].count,
        },
        history: history.map((h) => ({ questionJp: h.questionJp, answerText: h.answerText })),
        userAnswer,
      }),
    });
    window.clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as {
        source?: string;
        data?: { questionJp?: string; questionId?: string; followUpNote?: string };
      };
      if (json.data?.questionJp && json.data?.questionId) {
        return {
          source: 'ai-backend',
          questionJp: json.data.questionJp,
          questionId: json.data.questionId,
          followUpNote: json.data.followUpNote,
          samplePoliteJp: plannedQuestion.samplePoliteJp,
          vocabTip: plannedQuestion.vocabTip,
        };
      }
    }
  } catch {
    // Fall through cleanly to honest local curriculum mode
  }

  return {
    source: 'local-curriculum',
    questionJp: plannedQuestion.questionJp,
    questionId: plannedQuestion.questionId,
    followUpNote: userAnswer.trim()
      ? 'Pertanyaan lanjutan dari bank kurikulum wawancara ZENORA (Mode Kurikulum Lokal).'
      : undefined,
    samplePoliteJp: plannedQuestion.samplePoliteJp,
    vocabTip: plannedQuestion.vocabTip,
    backendMessage: 'Backend AI belum aktif di environment ini; menggunakan Mode Kurikulum Lokal.',
  };
}

export function evaluateAnswersLocally(
  config: InterviewConfig,
  turns: InterviewTurn[]
): InterviewEvaluationReport {
  const answered = turns.filter((t) => t.answerText.trim().length > 0);
  if (answered.length === 0) {
    return {
      overallScore: 0,
      criteriaNote:
        'Skor dihitung dari kesesuaian kosakata, bentuk sopan (です/ます/ございます), struktur kalimat, dan panjang jawaban aktual. Ini adalah indikator latihan, bukan jaminan kelulusan wawancara kerja.',
      summaryId: 'Belum ada jawaban yang dikirim pada sesi ini sehingga evaluasi belum dapat dihitung.',
      aspects: [
        { key: 'grammar', label: 'Grammar Accuracy', score: 0, feedbackId: 'Belum ada jawaban untuk dianalisis.' },
        { key: 'vocabulary', label: 'Vocabulary Usage', score: 0, feedbackId: 'Belum ada jawaban untuk dianalisis.' },
        { key: 'politeness', label: 'Japanese Politeness', score: 0, feedbackId: 'Belum ada jawaban untuk dianalisis.' },
        { key: 'relevance', label: 'Answer Relevance', score: 0, feedbackId: 'Belum ada jawaban untuk dianalisis.' },
        { key: 'structure', label: 'Answer Structure', score: 0, feedbackId: 'Belum ada jawaban untuk dianalisis.' },
        { key: 'clarity', label: 'Communication Clarity', score: 0, feedbackId: 'Belum ada jawaban untuk dianalisis.' },
      ],
      mistakes: [],
      vocabularyAlternatives: [],
      professionalExampleJp: turns[0]?.samplePoliteJp || '',
      recommendations: ['Jawab minimal satu pertanyaan wawancara menggunakan bentuk sopan (です・ます) untuk mendapatkan evaluasi lengkap.'],
    };
  }

  let politeHits = 0;
  let japaneseCharHits = 0;
  let multiSentenceHits = 0;
  let keywordHits = 0;
  const mistakes: AnswerMistakeItem[] = [];
  const vocabAlternatives: Array<{ word: string; meaningId: string }> = [];

  for (const t of answered) {
    const ans = t.answerText.trim();
    const hasJapanese = /[\u3040-\u30FF\u4E00-\u9FAF]/.test(ans);
    const hasPolite = /(です|ます|ました|ません|ございます|いたし|申し)/.test(ans);
    const hasSentenceEnding = ans.split(/[。！？.!?]/).filter((s) => s.trim().length > 2).length >= 2;
    const bankItem = INTERVIEW_QUESTION_BANK.find((b) => b.id === t.questionIdRef);
    const matchedKeywords = bankItem
      ? bankItem.keywords.filter((kw) => ans.toLowerCase().includes(kw.toLowerCase())).length
      : 0;

    if (hasPolite) politeHits += 1;
    if (hasJapanese) japaneseCharHits += 1;
    if (hasSentenceEnding) multiSentenceHits += 1;
    if (matchedKeywords > 0) keywordHits += 1;

    if (t.vocabTip) {
      vocabAlternatives.push(t.vocabTip);
    }

    if (!hasPolite || !hasJapanese || ans.length < 12) {
      const issueParts: string[] = [];
      if (!hasJapanese) issueParts.push('Jawaban belum menggunakan aksara Jepang (Hiragana/Katakana/Kanji).');
      if (!hasPolite) issueParts.push('Belum terlihat bentuk sopan standar wawancara (です・ます・ございます).');
      if (ans.length < 12) issueParts.push('Jawaban masih terlalu singkat untuk menjelaskan alasan atau contoh.');

      mistakes.push({
        originalAnswer: ans,
        issueId: issueParts.join(' '),
        correctedJp: t.samplePoliteJp || 'はい、これまでの経験を活かして丁寧に取り組みます。',
        naturalVersionJp: t.samplePoliteJp || 'はい、これまでの経験を活かして丁寧に取り組みます。',
      });
    }
  }

  const ratio = (hits: number) => Math.round((hits / answered.length) * 100);
  const grammarScore = Math.min(95, Math.max(35, Math.round(ratio(japaneseCharHits) * 0.55 + ratio(politeHits) * 0.45)));
  const vocabScore = Math.min(95, Math.max(30, Math.round(ratio(keywordHits) * 0.6 + ratio(japaneseCharHits) * 0.4)));
  const politenessScore = Math.min(98, Math.max(25, ratio(politeHits)));
  const relevanceScore = Math.min(95, Math.max(35, Math.round(ratio(keywordHits) * 0.7 + 25)));
  const structureScore = Math.min(95, Math.max(35, Math.round(ratio(multiSentenceHits) * 0.65 + 30)));
  const clarityScore = Math.min(
    95,
    Math.max(35, Math.round((grammarScore + politenessScore + structureScore) / 3))
  );

  const overallScore = Math.round(
    (grammarScore + vocabScore + politenessScore + relevanceScore + structureScore + clarityScore) / 6
  );

  const aspects: AspectEvaluation[] = [
    {
      key: 'grammar',
      label: 'Grammar Accuracy',
      score: grammarScore,
      feedbackId:
        grammarScore >= 75
          ? 'Struktur dasar kalimat bahasa Jepang sudah cukup rapi.'
          : 'Perbanyak latihan pola kalimat dasar (N5–N4) dan akhiran verba/kata benda yang tepat.',
    },
    {
      key: 'vocabulary',
      label: 'Vocabulary Usage',
      score: vocabScore,
      feedbackId:
        vocabScore >= 75
          ? 'Pemilihan kosakata relevan dengan konteks pertanyaan wawancara.'
          : 'Gunakan kosakata kerja formal seperti 経験, 確認, 努力, atau 貢献.',
    },
    {
      key: 'politeness',
      label: 'Japanese Politeness',
      score: politenessScore,
      feedbackId:
        politenessScore >= 80
          ? 'Penggunaan bentuk sopan (Teineigo / Keigo dasar) sudah konsisten.'
          : 'Pastikan setiap akhir kalimat menggunakan bentuk sopan (です・ます・いたします) dalam wawancara.',
    },
    {
      key: 'relevance',
      label: 'Answer Relevance',
      score: relevanceScore,
      feedbackId:
        relevanceScore >= 75
          ? 'Jawaban selaras dengan topik yang ditanyakan pewawancara.'
          : 'Fokuskan jawaban langsung pada inti pertanyaan sebelum menambahkan detail pendukung.',
    },
    {
      key: 'structure',
      label: 'Answer Structure',
      score: structureScore,
      feedbackId:
        structureScore >= 75
          ? 'Alur jawaban memiliki penjelasan dan penutup yang baik.'
          : 'Coba susun jawaban minimal 2 kalimat: kesimpulan utama diikuti alasan atau contoh singkat.',
    },
    {
      key: 'clarity',
      label: 'Communication Clarity',
      score: clarityScore,
      feedbackId:
        clarityScore >= 75
          ? 'Pesan mudah dipahami secara tertulis maupun lisan.'
          : 'Gunakan kalimat singkat yang jelas agar maksudmu langsung tersampaikan.',
    },
  ];

  const recommendations: string[] = [];
  if (politenessScore < 80) {
    recommendations.push('Latih penggunaan bentuk sopan 敬語 dasar (申します, いたします, ございます) pada bagian perkenalan dan penutup.');
  }
  if (structureScore < 75) {
    recommendations.push('Gunakan pola 2–3 kalimat: pernyataan utama + alasan konkret + komitmen kerja.');
  }
  if (vocabScore < 75) {
    recommendations.push('Tinjau ulang kosakata kerja di Minna no Nihongo dan modul SSW sebelum mencoba ulang.');
  }
  if (recommendations.length === 0) {
    recommendations.push(
      `Pertahankan konsistensi di level ${config.level} dan coba tingkatkan kesulitan ke ${
        config.difficulty === 'Professional' ? 'sesi Extended' : 'level berikutnya'
      }.`
    );
  }

  return {
    overallScore,
    criteriaNote:
      'Skor dihitung dari analisis aktual jawaban Anda (penggunaan bentuk sopan です/ます/ございます, kecocokan kata kunci topik, struktur 2+ kalimat, dan penggunaan aksara Jepang). Skor ini adalah indikator latihan, bukan jaminan kelulusan wawancara kerja.',
    summaryId: `Anda menjawab ${answered.length} dari ${turns.length} pertanyaan pada simulasi ${
      INTERVIEW_TYPE_OPTIONS.find((t) => t.id === config.interviewType)?.label || config.interviewType
    } (${config.level}).`,
    aspects,
    mistakes,
    vocabularyAlternatives: vocabAlternatives.slice(0, 4),
    professionalExampleJp:
      answered[0]?.samplePoliteJp ||
      'はじめまして。私はこれまで培った経験を活かし、御社に貢献できるよう誠実に努力いたします。よろしくお願いいたします。',
    recommendations,
  };
}

export async function evaluateInterviewSession(
  config: InterviewConfig,
  turns: InterviewTurn[]
): Promise<{ source: 'ai-backend' | 'local-curriculum'; report: InterviewEvaluationReport }> {
  const endpoint = getEndpointUrl();
  const answered = turns.filter((t) => t.answerText.trim().length > 0);
  if (answered.length > 0) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 12000);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          action: 'evaluate',
          config: {
            interviewType: config.interviewType,
            level: config.level,
            difficulty: config.difficulty,
            durationCount: turns.length,
          },
          history: answered.map((t) => ({ questionJp: t.questionJp, answerText: t.answerText })),
        }),
      });
      window.clearTimeout(timer);

      if (res.ok) {
        const json = (await res.json()) as {
          source?: string;
          data?: Partial<InterviewEvaluationReport>;
        };
        if (json.data?.aspects && typeof json.data.overallScore === 'number') {
          return {
            source: 'ai-backend',
            report: {
              overallScore: json.data.overallScore,
              criteriaNote:
                'Evaluasi dihasilkan oleh AI berdasarkan jawaban aktual Anda pada 6 aspek komunikasi wawancara. Ini adalah alat latihan, bukan jaminan kelulusan wawancara kerja.',
              summaryId: json.data.summaryId || 'Evaluasi selesai.',
              aspects: json.data.aspects,
              mistakes: json.data.mistakes || [],
              vocabularyAlternatives: json.data.vocabularyAlternatives || [],
              professionalExampleJp: json.data.professionalExampleJp || '',
              recommendations: json.data.recommendations || [],
            },
          };
        }
      }
    } catch {
      // Fallback to honest local curriculum evaluation
    }
  }

  return {
    source: 'local-curriculum',
    report: evaluateAnswersLocally(config, turns),
  };
}

export function getPersonalizedRecommendation(history: InterviewSessionRecord[]): {
  weakestAspect: string;
  recommendedType: InterviewType;
  message: string;
} {
  if (history.length === 0) {
    return {
      weakestAspect: 'Belum ada data',
      recommendedType: 'self_intro',
      message:
        'Mulai dengan Self Introduction (自己紹介) level N5–N4 untuk membiasakan diri menjawab dengan bentuk sopan です・ます.',
    };
  }

  const totals: Record<string, { sum: number; count: number; label: string }> = {};
  for (const session of history.slice(0, 10)) {
    for (const asp of session.report.aspects || []) {
      if (!totals[asp.key]) totals[asp.key] = { sum: 0, count: 0, label: asp.label };
      totals[asp.key].sum += asp.score;
      totals[asp.key].count += 1;
    }
  }

  let weakestLabel = 'Japanese Politeness';
  let weakestAvg = 101;
  for (const entry of Object.values(totals)) {
    const avg = entry.count > 0 ? entry.sum / entry.count : 100;
    if (avg < weakestAvg) {
      weakestAvg = avg;
      weakestLabel = entry.label;
    }
  }

  const recommendedType: InterviewType =
    weakestLabel === 'Japanese Politeness'
      ? 'japanese_company'
      : weakestLabel === 'Answer Structure'
      ? 'motivation'
      : 'general';

  return {
    weakestAspect: weakestLabel,
    recommendedType,
    message: `Berdasarkan ${history.length} sesi terakhirmu, aspek yang paling perlu ditingkatkan adalah ${weakestLabel} (rata-rata ${Math.round(
      weakestAvg
    )}/100). Disarankan berlatih ${
      INTERVIEW_TYPE_OPTIONS.find((t) => t.id === recommendedType)?.label || recommendedType
    }.`,
  };
}
