import type { UserStats } from '../types';

export interface DailyMission {
  id: string;
  title: string;
  target: number;
  current: number;
  xpReward: number;
  completed: boolean;
}

export interface GamificationSummary {
  totalXp: number;
  level: number;
  rankTitle: string;
  xpIntoLevel: number;
  xpForNextLevel: number;
  levelProgressPct: number;
  dailyMissions: DailyMission[];
  weeklyActivityTotal: number;
  weeklyTarget: number;
}

const RANKS = [
  'Pelajar Baru',
  'Penjelajah Kana',
  'Kandidat N5',
  'Praktisi N4',
  'Penutur Menengah',
  'Master ZENORA',
];

export function computeGamificationSummary(stats: UserStats, nowDate = new Date()): GamificationSummary {
  const kanaXp = (stats.learnedKanaChars?.length || 0) * 5;
  const kotobaXp = (stats.learnedKotobaIds?.length || 0) * 10;
  const kanjiXp = (stats.learnedKanjiIds?.length || 0) * 20;
  const quizXp = (stats.quizHistory?.length || 0) * 30;
  const streakXp = (stats.streakDays || 0) * 15;

  const totalXp = kanaXp + kotobaXp + kanjiXp + quizXp + streakXp;
  const xpPerLevel = 250;
  const level = Math.floor(totalXp / xpPerLevel) + 1;
  const xpIntoLevel = totalXp % xpPerLevel;
  const levelProgressPct = Math.round((xpIntoLevel / xpPerLevel) * 100);
  const rankTitle = RANKS[Math.min(RANKS.length - 1, Math.floor((level - 1) / 2))];

  const today = nowDate.toISOString().split('T')[0];
  const todayActivity = stats.dailyActivityMap?.[today] || 0;
  const dailyGoal = stats.dailyGoalTarget || 15;

  const quizzesToday = (stats.quizHistory || []).filter((q) => q.date.startsWith(today)).length;

  let weeklyActivityTotal = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(nowDate);
    d.setDate(nowDate.getDate() - i);
    const key = d.toISOString().split('T')[0];
    weeklyActivityTotal += stats.dailyActivityMap?.[key] || 0;
  }

  const dailyMissions: DailyMission[] = [
    {
      id: 'mission-daily-activity',
      title: `Capai target aktivitas harian (${dailyGoal} poin)`,
      target: dailyGoal,
      current: Math.min(dailyGoal, todayActivity),
      xpReward: 50,
      completed: todayActivity >= dailyGoal,
    },
    {
      id: 'mission-daily-quiz',
      title: 'Selesaikan minimal 1 sesi latihan / kuis hari ini',
      target: 1,
      current: Math.min(1, quizzesToday),
      xpReward: 40,
      completed: quizzesToday >= 1,
    },
    {
      id: 'mission-streak-keep',
      title: 'Pertahankan streak belajar aktif',
      target: 1,
      current: stats.streakDays >= 1 ? 1 : 0,
      xpReward: 30,
      completed: stats.streakDays >= 1,
    },
  ];

  return {
    totalXp,
    level,
    rankTitle,
    xpIntoLevel,
    xpForNextLevel: xpPerLevel,
    levelProgressPct,
    dailyMissions,
    weeklyActivityTotal,
    weeklyTarget: dailyGoal * 5,
  };
}
