import { ExamPackage, ExamQuestion } from '../types';
import { enqueueSmartReviewItem } from './smartReviewService';

const EXAM_AUTOSAVE_KEY = 'zenora_exam_autosave_v1';
const EXAM_HISTORY_KEY = 'zenora_exam_history_v1';

export interface ExamAutosaveState {
  packageId: string;
  examMode: 'full' | 'section';
  selectedSectionIdx: number;
  currentSectionIdx: number;
  currentQuestionIdx: number;
  userAnswers: Record<string, number>;
  flaggedQuestions: Record<string, boolean>;
  starArrangements: Record<string, string[]>;
  targetEndMs: number;
  startedAtMs: number;
}

export interface ExamSectionSummary {
  id: string;
  title: string;
  correct: number;
  total: number;
  accuracy: number;
}

export interface ExamHistoryRecord {
  id: string;
  date: string;
  packageId: string;
  title: string;
  examSystem: 'JLPT' | 'JFT-Basic';
  level: string;
  totalQuestions: number;
  correct: number;
  wrong: number;
  unanswered: number;
  accuracy: number;
  durationSeconds: number;
  scaledScore: number;
  maxScore: number;
  passed: boolean;
  sections: ExamSectionSummary[];
}

export function saveExamAutosave(state: ExamAutosaveState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(EXAM_AUTOSAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadExamAutosave(): ExamAutosaveState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(EXAM_AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExamAutosaveState;
    if (!parsed?.packageId || !Number.isFinite(parsed.targetEndMs)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearExamAutosave(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(EXAM_AUTOSAVE_KEY);
  } catch {
    // Ignore
  }
}

export function loadExamHistory(): ExamHistoryRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(EXAM_HISTORY_KEY);
    return raw ? (JSON.parse(raw) as ExamHistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveExamHistoryRecord(record: ExamHistoryRecord): ExamHistoryRecord[] {
  if (typeof window === 'undefined') return [record];
  const prev = loadExamHistory();
  const next = [record, ...prev].slice(0, 40);
  try {
    localStorage.setItem(EXAM_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

export function enqueueExamWeakItemsToSmartReview(
  pkg: ExamPackage,
  questions: Array<{ sectionType: string; q: ExamQuestion }>,
  userAnswers: Record<string, number>,
  flaggedQuestions: Record<string, boolean>
): number {
  let count = 0;
  for (const { sectionType, q } of questions) {
    const chosen = userAnswers[q.id];
    const isWrong = chosen === undefined || chosen !== q.correctAnswerIndex;
    const isFlagged = Boolean(flaggedQuestions[q.id]);
    if (!isWrong && !isFlagged) continue;

    const cleanQ = stripTags(q.questionText);
    const correctText = q.options[q.correctAnswerIndex] || '';
    const sourceType =
      sectionType === 'bunpou_dokkai' ? 'grammar' : 'vocabulary';

    enqueueSmartReviewItem({
      sourceType,
      sourceId: `exam-${q.id}`,
      prompt: cleanQ.slice(0, 120),
      reading: correctText,
      meaningId: q.indonesianTranslation || q.explanation.slice(0, 120),
      meaningEn: q.indonesianTranslation || correctText,
      hint: `${pkg.level} · Jawaban benar: ${correctText}`,
      exampleJp: cleanQ,
      exampleId: q.explanation,
      level: pkg.level,
    });
    count++;
  }
  return count;
}
