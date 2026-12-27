import { supabase } from '../lib/supabase';

export type OnboardingStatus = 'not_started' | 'in_progress' | 'completed' | 'skipped';
export type TutorialGoalPreference = 'beginner' | 'kanji' | 'vocabulary' | 'jlpt' | 'jft';

export const TUTORIAL_VERSION = '2.0';
export const ONBOARDING_REPLAY_EVENT = 'zenora-onboarding-replay';

const STORAGE_PREFIX = 'zenora_onboarding_status_v1';
const STATE_PREFIX = 'zenora_tutorial_state_v2';

export interface TutorialState {
  tutorial_started: boolean;
  tutorial_completed: boolean;
  tutorial_skipped: boolean;
  current_tutorial_step: number;
  completed_tutorial_steps: string[];
  first_learning_session_completed: boolean;
  tutorial_version: string;
  tutorial_completed_at: string | null;
  goal_preference: TutorialGoalPreference;
}

const DEFAULT_TUTORIAL_STATE: TutorialState = {
  tutorial_started: false,
  tutorial_completed: false,
  tutorial_skipped: false,
  current_tutorial_step: 0,
  completed_tutorial_steps: [],
  first_learning_session_completed: false,
  tutorial_version: TUTORIAL_VERSION,
  tutorial_completed_at: null,
  goal_preference: 'beginner',
};

function getStorageKey(userId?: string | null): string {
  return `${STORAGE_PREFIX}:${userId || 'guest'}`;
}

function getStateKey(userId?: string | null): string {
  return `${STATE_PREFIX}:${userId || 'guest'}`;
}

export function loadTutorialState(user?: any): TutorialState {
  if (typeof window === 'undefined') return { ...DEFAULT_TUTORIAL_STATE };
  try {
    const raw = localStorage.getItem(getStateKey(user?.id));
    if (!raw) {
      const legacy = getOnboardingStatus(user);
      return {
        ...DEFAULT_TUTORIAL_STATE,
        tutorial_started: legacy !== 'not_started',
        tutorial_completed: legacy === 'completed',
        tutorial_skipped: legacy === 'skipped',
      };
    }
    const parsed = JSON.parse(raw) as Partial<TutorialState>;
    return { ...DEFAULT_TUTORIAL_STATE, ...parsed };
  } catch {
    return { ...DEFAULT_TUTORIAL_STATE };
  }
}

export function saveTutorialState(
  partial: Partial<TutorialState>,
  user?: any
): TutorialState {
  const next: TutorialState = {
    ...loadTutorialState(user),
    ...partial,
    tutorial_version: TUTORIAL_VERSION,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(getStateKey(user?.id), JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

export function getOnboardingStatus(user?: any): OnboardingStatus {
  const remoteStatus = user?.user_metadata?.onboarding_status as OnboardingStatus | undefined;
  if (
    remoteStatus === 'completed' ||
    remoteStatus === 'skipped' ||
    remoteStatus === 'in_progress' ||
    remoteStatus === 'not_started'
  ) {
    return remoteStatus;
  }

  if (typeof window !== 'undefined') {
    const local = localStorage.getItem(getStorageKey(user?.id)) as OnboardingStatus | null;
    if (
      local === 'completed' ||
      local === 'skipped' ||
      local === 'in_progress' ||
      local === 'not_started'
    ) {
      return local;
    }
  }

  return 'not_started';
}

export async function saveOnboardingStatus(
  status: OnboardingStatus,
  user?: any
): Promise<void> {
  if (typeof window !== 'undefined') {
    localStorage.setItem(getStorageKey(user?.id), status);
    saveTutorialState(
      {
        tutorial_started: status !== 'not_started',
        tutorial_completed: status === 'completed',
        tutorial_skipped: status === 'skipped',
        tutorial_completed_at: status === 'completed' ? new Date().toISOString() : null,
      },
      user
    );
  }

  if (user?.id && supabase) {
    try {
      await supabase.auth.updateUser({
        data: { onboarding_status: status },
      });
    } catch (err) {
      console.warn('Failed to persist onboarding status to Supabase:', err);
    }
  }
}

export function triggerOnboardingReplay(stepId?: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{ stepId?: string }>(ONBOARDING_REPLAY_EVENT, { detail: { stepId } })
  );
}
