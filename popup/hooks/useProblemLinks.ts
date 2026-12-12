import { useSettingsQuery } from '@/popup/queries/settings';
import type { CatalogProblem } from '@/shared/catalog';
import type { LeetcodeDomain } from '@/shared/leetcode-domain';
import { getLeetcodeProblemUrl } from '@/shared/leetcode-links';
import { getNeetcodeProblemUrl } from '@/shared/neetcode';

export interface ProblemDestination {
  href: string;
  site: 'NeetCode' | 'LeetCode';
}

export function useProblemLinks() {
  const { data: settings } = useSettingsQuery();
  const site = settings.preferredLeetcodeSite;
  // Roadmaps still use LeetCode for metadata and card identity. Saved cards keep their own domain.
  const domain: LeetcodeDomain = site === 'neetcode.io' ? 'leetcode.com' : site;

  function getLink(
    { frontendId, slug }: Pick<CatalogProblem, 'frontendId' | 'slug'>,
    cardDomain = domain
  ): ProblemDestination {
    const href = site === 'neetcode.io' && getNeetcodeProblemUrl(frontendId);
    if (href) return { href, site: 'NeetCode' };
    return { href: getLeetcodeProblemUrl({ domain: cardDomain, slug }), site: 'LeetCode' };
  }

  return { domain, getLink, site };
}
