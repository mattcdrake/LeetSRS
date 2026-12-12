import { getCurrentDomain, getCurrentProblemSlug, isNeetcode } from '@/content/page-context';
import { background } from '@/shared/background-service';
import type { CatalogProblem } from '@/shared/catalog';
import type { LeetcodeDomain } from '@/shared/leetcode-domain';
import { getNeetcodeFrontendId } from '@/shared/neetcode';

export async function getCurrentProblem(): Promise<CatalogProblem & { domain: LeetcodeDomain }> {
  const slug = getCurrentProblemSlug();
  if (!slug) throw new Error('Expected a problem slug on the current page');
  const domain = getCurrentDomain();
  let key: string | { frontendId: string } = slug;
  if (isNeetcode()) {
    const frontendId = getNeetcodeFrontendId(slug);
    if (!frontendId) throw new Error(`Unknown NeetCode problem: ${slug}`);
    key = { frontendId };
  }
  const problem = await background.getProblem(key, domain);
  return { ...problem, domain };
}
