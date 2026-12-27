import { getSmartReviewStats, loadSmartReviewStore } from './smartReviewService';
import { getSavedMistakes } from './exerciseGenerator';
import { loadLearningProfile } from './learningProfileService';
import { LEARNING_UNITS, PracticeCategoryId } from './practicePathEngine';

export type PlannerTaskStatus = 'pending' | 'completed' | 'postponed' | 'removed';

export interface DailyPlannerTask {
  id: string;
  source: 'overdue_review' | 'due_review' | 'learning_path' | 'remedial_mistake' | 'daily_goal';
  title: string;
  description: string;
  activityType: 'review' | 'practice' | 'lesson';
  targetTab: PracticeCategoryId;
  estimatedMinutes: number;
  status: PlannerTaskStatus;
  optional: boolean;
}

interface StoredPlannerState {
  dateKey: string;
  overrides: Record<string, PlannerTaskStatus>;
}

const PLANNER_PREFIX = 'zenora_daily_planner_v1';

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadPlannerOverrides(userId = 'guest'): StoredPlannerState {
  const today = getTodayKey();
  if (typeof window === 'undefined') return { dateKey: today, overrides: {} };
  try {
    const raw = localStorage.getItem(`${PLANNER_PREFIX}:${userId}`);
    if (!raw) return { dateKey: today, overrides: {} };
    const parsed = JSON.parse(raw) as StoredPlannerState;
    if (parsed.dateKey !== today) return { dateKey: today, overrides: {} };
    return parsed;
  } catch {
    return { dateKey: today, overrides: {} };
  }
}

function savePlannerOverrides(state: StoredPlannerState, userId = 'guest'): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${PLANNER_PREFIX}:${userId}`, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function generateDailyPlannerTasks(userId = 'guest'): DailyPlannerTask[] {
  const store = loadSmartReviewStore(userId);
  const srStats = getSmartReviewStats(store);
  const mistakes = getSavedMistakes();
  const profile = loadLearningProfile(userId);
  const overrides = loadPlannerOverrides(userId).overrides;

  const tasks: DailyPlannerTask[] = [];
  const seenIds = new Set<string>();

  const pushTask = (task: Omit<DailyPlannerTask, 'status'>) => {
    if (seenIds.has(task.id)) return;
    seenIds.add(task.id);
    const status = overrides[task.id] || 'pending';
    if (status === 'removed') return;
    tasks.push({ ...task, status });
  };

  if (srStats.overdueCount > 0) {
    pushTask({
      id: 'task-overdue-review',
      source: 'overdue_review',
      title: `Selesaikan ${srStats.overdueCount} Review Terlambat`,
      description: 'Materi terjadwal melewati tanggal ulang agar tidak lupa.',
      activityType: 'review',
      targetTab: 'smart-review',
      estimatedMinutes: 10,
      optional: false,
    });
  }

  if (srStats.dueTodayTotal > 0) {
    pushTask({
      id: 'task-due-review',
      source: 'due_review',
      title: `Review Hari Ini (${srStats.dueTodayTotal} Materi)`,
      description: 'Sesi pengulangan SM-2 sesuai jadwal harian.',
      activityType: 'review',
      targetTab: 'smart-review',
      estimatedMinutes: 10,
      optional: false,
    });
  }

  const currentUnit =
    LEARNING_UNITS.find((u) => u.id === profile.currentUnitId) || LEARNING_UNITS[0];
  pushTask({
    id: `task-unit-${currentUnit.id}`,
    source: 'learning_path',
    title: `Lanjutkan Unit: ${currentUnit.title}`,
    description: currentUnit.description,
    activityType: 'lesson',
    targetTab: currentUnit.targetTab,
    estimatedMinutes: currentUnit.estimatedMinutes,
    optional: false,
  });

  if (mistakes.length > 0) {
    pushTask({
      id: 'task-remedial-mistakes',
      source: 'remedial_mistake',
      title: `Latih Ulang ${mistakes.length} Jawaban Salah`,
      description: 'Perbaiki soal yang sebelumnya dijawab kurang tepat.',
      activityType: 'practice',
      targetTab: 'smart-review',
      estimatedMinutes: 10,
      optional: true,
    });
  }

  return tasks;
}

export function updateDailyTaskStatus(
  taskId: string,
  status: PlannerTaskStatus,
  userId = 'guest'
): DailyPlannerTask[] {
  const current = loadPlannerOverrides(userId);
  current.overrides[taskId] = status;
  savePlannerOverrides(current, userId);
  return generateDailyPlannerTasks(userId);
}
