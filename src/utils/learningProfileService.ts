export type SelfSelectedLevel = 'beginner' | 'n5' | 'n4' | 'n3' | 'n2' | 'n1';
export type LearningGoalType =
  | 'general_fluency'
  | 'jlpt_preparation'
  | 'jft_ssw_work'
  | 'kanji_mastery'
  | 'daily_conversation';

export type PreferredCategory =
  | 'foundation'
  | 'kanji'
  | 'vocabulary'
  | 'grammar'
  | 'reading'
  | 'listening'
  | 'conversation';

export interface AssessmentCategorySummary {
  category: string;
  label: string;
  attempted: number;
  correct: number;
  accuracy: number;
}

export interface StoredAssessmentResult {
  sessionId: string;
  completedAt: string;
  mode: 'full' | 'category';
  totalQuestions: number;
  correctAnswers: number;
  overallAccuracy: number;
  suggestedStageId: 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4';
  suggestedStartingPoint: string;
  categoryResults: AssessmentCategorySummary[];
  untestedCategories: string[];
}

export interface LearningProfile {
  userId: string;
  learningGoal: LearningGoalType;
  startingLevel: SelfSelectedLevel;
  preferredCategories: PreferredCategory[];
  dailyTargetMinutes: number;
  currentStageId: 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4';
  currentUnitId: string;
  tutorialCompleted: boolean;
  assessmentSkipped: boolean;
  latestAssessment: StoredAssessmentResult | null;
  updatedAt: string;
}

export const LEARNING_PROFILE_CHANGED_EVENT = 'zenora-learning-profile-changed';
const STORAGE_PREFIX = 'zenora_learning_profile_v1';

const DEFAULT_PROFILE: LearningProfile = {
  userId: 'guest',
  learningGoal: 'general_fluency',
  startingLevel: 'beginner',
  preferredCategories: ['foundation', 'kanji', 'vocabulary'],
  dailyTargetMinutes: 20,
  currentStageId: 'stage-1',
  currentUnitId: 'unit-1-1',
  tutorialCompleted: false,
  assessmentSkipped: false,
  latestAssessment: null,
  updatedAt: new Date().toISOString(),
};

function getKey(userId = 'guest'): string {
  return `${STORAGE_PREFIX}:${userId || 'guest'}`;
}

export function loadLearningProfile(userId = 'guest'): LearningProfile {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_PROFILE, userId };
  }
  try {
    const raw = localStorage.getItem(getKey(userId));
    if (!raw) return { ...DEFAULT_PROFILE, userId };
    const parsed = JSON.parse(raw) as Partial<LearningProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      userId,
      preferredCategories: Array.isArray(parsed.preferredCategories) && parsed.preferredCategories.length > 0
        ? parsed.preferredCategories
        : DEFAULT_PROFILE.preferredCategories,
    };
  } catch {
    return { ...DEFAULT_PROFILE, userId };
  }
}

export function saveLearningProfile(
  partial: Partial<LearningProfile>,
  userId = 'guest'
): LearningProfile {
  const current = loadLearningProfile(userId);
  const next: LearningProfile = {
    ...current,
    ...partial,
    userId,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(getKey(userId), JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(LEARNING_PROFILE_CHANGED_EVENT, { detail: next }));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}
