export interface WeeklyGoals {
  weeklyActivityTarget: number;
  weeklyKanjiTarget: number;
  weeklyQuizTarget: number;
}

const WEEKLY_GOALS_KEY = 'zenora_weekly_goals_v1';
export const WEEKLY_GOALS_CHANGED_EVENT = 'zenora:weekly-goals-changed';

export const DEFAULT_WEEKLY_GOALS: WeeklyGoals = {
  weeklyActivityTarget: 50,
  weeklyKanjiTarget: 15,
  weeklyQuizTarget: 5,
};

export function getStoredWeeklyGoals(): WeeklyGoals {
  if (typeof window === 'undefined') return DEFAULT_WEEKLY_GOALS;
  try {
    const raw = localStorage.getItem(WEEKLY_GOALS_KEY);
    if (!raw) return DEFAULT_WEEKLY_GOALS;
    const parsed = JSON.parse(raw) as Partial<WeeklyGoals>;
    return {
      weeklyActivityTarget: Math.max(10, Math.min(300, Number(parsed.weeklyActivityTarget) || 50)),
      weeklyKanjiTarget: Math.max(5, Math.min(100, Number(parsed.weeklyKanjiTarget) || 15)),
      weeklyQuizTarget: Math.max(1, Math.min(50, Number(parsed.weeklyQuizTarget) || 5)),
    };
  } catch {
    return DEFAULT_WEEKLY_GOALS;
  }
}

export function saveWeeklyGoals(goals: WeeklyGoals): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(WEEKLY_GOALS_KEY, JSON.stringify(goals));
  window.dispatchEvent(new CustomEvent(WEEKLY_GOALS_CHANGED_EVENT, { detail: goals }));
}
