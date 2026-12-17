import { readFileSync } from 'node:fs';
import { State } from 'ts-fsrs';
import { expect, it } from 'vitest';
import { getNeetcodeFrontendId, getNeetcodeProblemUrl } from '@/shared/neetcode';
import neetcodeSlugs from '@/shared/neetcode-slugs.json';
import { ROADMAP_IDS, roadmapProblemIds, roadmapSchema, summarizeRoadmap } from '@/shared/roadmap';
import { createMockCard } from '@/test/utils/card-mocks';
import { buildLearningDocument } from '@/test/utils/learning-document-mocks';

it.each(ROADMAP_IDS)('%s matches the roadmap schema', (id) => {
  const data = JSON.parse(readFileSync(`public/data/roadmaps/${id}.json`, 'utf8'));
  expect(() => roadmapSchema.parse(data)).not.toThrow();
});

it('maps NeetCode slugs to unique, available review cards and covers all NeetCode roadmaps', () => {
  const catalog = JSON.parse(readFileSync('public/data/leetcode-catalog-v1.json', 'utf8'));
  const invalid = Object.entries(neetcodeSlugs).filter(
    ([id, slug]) => !catalog[id]?.sources.includes('leetcode.com') || getNeetcodeFrontendId(slug) !== id
  );
  expect(invalid).toEqual([]);
  for (const id of ['blind-75', 'neetcode-150', 'neetcode-250']) {
    const roadmap = roadmapSchema.parse(JSON.parse(readFileSync(`public/data/roadmaps/${id}.json`, 'utf8')));
    expect(roadmapProblemIds(roadmap).filter((frontendId) => !getNeetcodeProblemUrl(frontendId))).toEqual([]);
  }
});

it('includes unique Striver A2Z problems with LeetCode links', () => {
  const roadmap = roadmapSchema.parse(JSON.parse(readFileSync('public/data/roadmaps/striver-a2z.json', 'utf8')));
  const catalog = JSON.parse(readFileSync('public/data/leetcode-catalog-v1.json', 'utf8'));
  const ids = roadmapProblemIds(roadmap);
  expect(ids).toHaveLength(243);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.every((id) => catalog[id]?.sources.includes('leetcode.com'))).toBe(true);
  expect(roadmap.groups).toHaveLength(17);
});

it('counts each roadmap problem in one progress segment', () => {
  const reviewed = createMockCard(State.Review, { frontendId: '1' });
  const saved = createMockCard(State.New, { frontendId: '2', fsrs: { ...reviewed.fsrs, reps: 0 } });
  const skippedAndSaved = createMockCard(State.New, { frontendId: '3', fsrs: { ...reviewed.fsrs, reps: 0 } });
  const document = buildLearningDocument({
    cards: { 1: reviewed, 2: saved, 3: skippedAndSaved, 99: createMockCard(State.Review, { frontendId: '99' }) },
  });

  // Skips outside the roadmap and cards outside it are ignored.
  expect(summarizeRoadmap(document, ['1', '2', '3', '4', '5'], ['3', '4', '100'])).toEqual({
    total: 5,
    reviewed: 1,
    new: 2,
    skipped: 1,
  });
});
