import { describe, expect, it } from 'vitest';
import { completeCustomRevision, createCustomSchedule, MASTERY_INTERVALS } from '@/shared/card-scheduling';

describe('custom mastery schedules', () => {
  const start = new Date('2026-12-17T10:00:00');

  it.each([
    [1, [7]],
    [2, [2, 5]],
    [3, [1, 4, 7]],
    [4, [1, 3, 5, 7]],
  ] as const)('creates level %i with its agreed revision days', (level, days) => {
    expect(MASTERY_INTERVALS[level]).toEqual(days);
    const schedule = createCustomSchedule(level, start);
    expect(schedule.completedRevisions).toBe(0);
    expect(schedule.status).toBe('active');
    expect(schedule.nextDueAt).toBe(new Date('2026-12-' + String(17 + days[0]).padStart(2, '0') + 'T10:00:00').getTime());
  });

  it('schedules each subsequent revision relative to actual completion', () => {
    let schedule = createCustomSchedule(4, start);
    const first = new Date('2026-12-20T15:00:00');
    schedule = completeCustomRevision(schedule, first);
    expect(schedule.completedRevisions).toBe(1);
    expect(schedule.nextDueAt).toBe(new Date('2026-12-22T15:00:00').getTime());
    const second = new Date(schedule.nextDueAt);
    schedule = completeCustomRevision(schedule, second);
    expect(schedule.nextDueAt).toBe(new Date('2026-12-24T15:00:00').getTime());
  });

  it('marks the card mastered only after the final scheduled revision', () => {
    let schedule = createCustomSchedule(2, start);
    schedule = completeCustomRevision(schedule, new Date('2026-12-19T10:00:00'));
    expect(schedule.status).toBe('active');
    schedule = completeCustomRevision(schedule, new Date('2026-12-22T10:00:00'));
    expect(schedule.status).toBe('mastered');
    expect(schedule.completedRevisions).toBe(2);
    expect(completeCustomRevision(schedule, new Date('2026-12-23T10:00:00'))).toEqual(schedule);
  });
});
