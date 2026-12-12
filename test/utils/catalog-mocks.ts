import type { CatalogProblem } from '@/shared/catalog';

export const testCatalog: CatalogProblem[] = [
  {
    frontendId: '1',
    slug: 'two-sum',
    title: 'Two Sum',
    translatedTitle: '两数之和',
    difficulty: 'easy',
    isPaidOnly: false,
    topics: ['array'],
    sources: ['leetcode.com', 'leetcode.cn'],
  },
  {
    frontendId: '2',
    slug: 'add-two-numbers',
    title: 'Add Two Numbers',
    translatedTitle: null,
    difficulty: 'medium',
    isPaidOnly: false,
    topics: [],
    sources: ['leetcode.com', 'leetcode.cn'],
  },
  {
    frontendId: '3',
    slug: 'longest-substring',
    title: 'Longest Substring',
    translatedTitle: null,
    difficulty: 'medium',
    isPaidOnly: false,
    topics: [],
    sources: ['leetcode.com'],
  },
  {
    frontendId: '278',
    slug: 'first-bad-version',
    title: 'First Bad Version',
    translatedTitle: null,
    difficulty: 'easy',
    isPaidOnly: false,
    topics: ['binary-search'],
    sources: ['leetcode.com', 'leetcode.cn'],
  },
];
