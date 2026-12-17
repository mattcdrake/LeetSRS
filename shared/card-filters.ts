import { State } from 'ts-fsrs';
import { isDue } from './calendar';
import { getCardDueAt, isCardMastered } from './card-scheduling';
import type { Card } from './learning-document';

export const CARD_FILTERS = ['due', 'new', 'paused'] as const;
export type CardFilter = (typeof CARD_FILTERS)[number];

export function matchesCardFilters(card: Card, filters: readonly CardFilter[], now: number): boolean {
  const matches: Record<CardFilter, boolean> = {
    due: !isCardMastered(card) && isDue(getCardDueAt(card), new Date(now)),
    new: !card.customSchedule && card.fsrs.state === State.New,
    paused: card.paused,
  };
  return filters.every((filter) => matches[filter]);
}
