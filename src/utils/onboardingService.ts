import { supabase } from '../lib/supabase';

export type OnboardingStatus = 'not_started' | 'in_progress' | 'completed' | 'skipped';

export const ONBOARDING_REPLAY_EVENT = 'zenora-onboarding-replay';

const STORAGE_PREFIX = 'zenora_onboarding_status_v1';

function getStorageKey(userId?: string | null): string {
  return `${STORAGE_PREFIX}:${userId || 'guest'}`;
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

export function triggerOnboardingReplay(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(ONBOARDING_REPLAY_EVENT));
}
