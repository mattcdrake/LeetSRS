import neetcodeSlugs from './neetcode-slugs.json';

export const NEETCODE_STATUS_REQUEST = 'leetsrs:neetcode-status';
export const NEETCODE_ORIGIN = 'https://neetcode.io/*';

// LeetCode frontend ID → question slug from https://neetcode.io/sitemap.xml.
// Keep this separate from the catalog, which can be replaced by a remote download.
const slugs: Readonly<Record<string, string>> = neetcodeSlugs;
const ids = new Map(Object.entries(slugs).map(([id, slug]) => [slug, id]));

export function getNeetcodeFrontendId(slug: string) {
  return ids.get(slug);
}

export function neetcodeSlugFromUrl(url: string) {
  return url.match(/^https:\/\/neetcode\.io\/problems\/([^/?#]+)/)?.[1];
}

// NeetCode sometimes names a question differently from the saved LeetCode card.
export function matchesNeetcodeSearch(frontendId: string, query: string) {
  if (!Object.hasOwn(slugs, frontendId)) return false;
  const slug = slugs[frontendId];
  const pasted = neetcodeSlugFromUrl(query);
  return pasted ? slug === pasted : slug.includes(query.replace(/\s+/g, '-'));
}

export function getNeetcodeProblemUrl(frontendId: string) {
  if (!Object.hasOwn(slugs, frontendId)) return undefined;
  return `https://neetcode.io/problems/${slugs[frontendId]}/question`;
}
