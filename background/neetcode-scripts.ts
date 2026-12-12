import { browser } from 'wxt/browser';
import { NEETCODE_ORIGIN } from '@/shared/neetcode';

// NeetCode access is optional, so its content scripts run only after the user grants it.
// They reuse the LeetCode builds, which detect the site at runtime.
const scripts = [
  { id: 'neetcode-content', js: ['content-scripts/content.js'], runAt: 'document_idle' },
  { id: 'neetcode-submissions', js: ['content-scripts/submissions.js'], runAt: 'document_start', world: 'MAIN' },
] as const;
const ids = scripts.map(({ id }) => id);

let pending = Promise.resolve();

// Startup and permission events can overlap; run one sync at a time to avoid duplicate IDs.
export function syncNeetcodeScripts() {
  pending = pending.then(apply).catch((error: unknown) => console.error('Could not update NeetCode scripts:', error));
  return pending;
}

async function apply() {
  const granted = await browser.permissions.contains({ origins: [NEETCODE_ORIGIN] });
  const registered = await browser.scripting.getRegisteredContentScripts({ ids });
  // Re-register on every startup so an extension update never keeps stale script options.
  if (registered.length > 0) await browser.scripting.unregisterContentScripts({ ids: registered.map(({ id }) => id) });
  if (!granted) return;
  await browser.scripting.registerContentScripts(
    scripts.map((script) => ({ ...script, js: [...script.js], matches: [NEETCODE_ORIGIN] }))
  );
}
