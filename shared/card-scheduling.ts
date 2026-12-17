import type { Card } from '@/shared/learning-document';

export const MASTERY_LEVELS = [1, 2, 3, 4] as const;
export type MasteryLevel = (typeof MASTERY_LEVELS)[number];

export const MASTERY_INTERVALS: Record<MasteryLevel, readonly number[]> = {
  1: [7],
  2: [2, 5],
  3: [1, 4, 7],
  4: [1, 3, 5, 7],
};

export interface CustomSchedule {
  level: MasteryLevel;
  completedRevisions: number;
  nextDueAt: number;
  status: 'active' | 'mastered';
}

export function createCustomSchedule(level: MasteryLevel, now: Date): CustomSchedule {
  return {
    level,
    completedRevisions: 0,
    nextDueAt: addDays(now.getTime(), MASTERY_INTERVALS[level][0]),
    status: 'active',
  };
}

export function completeCustomRevision(schedule: CustomSchedule, now: Date): CustomSchedule {
  if (schedule.status === 'mastered') return schedule;
  const completedRevisions = schedule.completedRevisions + 1;
  const intervals = MASTERY_INTERVALS[schedule.level];
  if (completedRevisions >= intervals.length) {
    return { ...schedule, completedRevisions, status: 'mastered', nextDueAt: now.getTime() };
  }
  const gap = intervals[completedRevisions] - intervals[completedRevisions - 1];
  return { ...schedule, completedRevisions, nextDueAt: addDays(now.getTime(), gap) };
}

function addDays(timestamp: number, days: number): number {
  const date = new Date(timestamp);
  date.setDate(date.getDate() + days);
  return date.getTime();
}

export function getCardDueAt(card: Card): number {
  return card.customSchedule?.nextDueAt ?? card.fsrs.due;
}

export function isCardMastered(card: Card): boolean {
  return card.customSchedule?.status === 'mastered';
}

export function isCustomRevisionDue(card: Card, now: Date): boolean {
  if (!card.customSchedule || card.customSchedule.status !== 'active') return false;
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return card.customSchedule.nextDueAt < tomorrow.getTime();
}
