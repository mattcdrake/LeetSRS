import { useEffect, useState } from 'react';
import { browser } from 'wxt/browser';
import { compactGhostButton, compactOutlineButton } from '@/popup/styles';
import { isLeetcodeCnUrl } from '@/shared/leetcode-links';
import {
  getNeetcodeFrontendId,
  NEETCODE_ORIGIN,
  NEETCODE_STATUS_REQUEST,
  neetcodeSlugFromUrl,
} from '@/shared/neetcode';
import { useI18n } from '../contexts/I18nContext';
import { useLeetcodeCnCapability } from '../queries/leetcode-cn';
import { Notice } from './Notice';

export const DISMISS_KEY = 'leetsrs:leetcodeCnBannerDismissed';

async function neetcodeNotice(tabId: number, slug: string) {
  if (!getNeetcodeFrontendId(slug)) return 'neetcodeUnmapped';
  if (!(await browser.permissions.contains({ origins: [NEETCODE_ORIGIN] }))) return 'neetcodeAccess';
  // Tabs left open across extension updates may still need a page reload.
  const mounted = await browser.tabs.sendMessage(tabId, NEETCODE_STATUS_REQUEST).catch(() => false);
  return mounted ? null : 'neetcodeReload';
}

export function SiteAccessBanner() {
  const t = useI18n();
  const { granted, enable, isEnabling } = useLeetcodeCnCapability();
  const [dismissed, setDismissed] = useState(() => Boolean(localStorage.getItem(DISMISS_KEY)));
  const [showCn, setShowCn] = useState(false);
  const [notice, setNotice] = useState<Awaited<ReturnType<typeof neetcodeNotice>>>(null);

  useEffect(() => {
    const loadActiveTabUrl = async () => {
      const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
      const url = activeTab?.url ?? null;
      setShowCn(isLeetcodeCnUrl(url));
      const slug = url && neetcodeSlugFromUrl(url);
      if (slug && activeTab?.id !== undefined) setNotice(await neetcodeNotice(activeTab.id, slug));
    };

    void loadActiveTabUrl().catch(() => {});
  }, []);

  const allowNeetcode = () => {
    void browser.permissions
      .request({ origins: [NEETCODE_ORIGIN] })
      .then((allowed) => allowed && setNotice('neetcodeReload'))
      .catch(() => {});
  };

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, '1');
    setDismissed(true);
  };

  if (notice)
    return (
      <div className="mb-3">
        <Notice
          tone="info"
          title={t.home[notice]}
          action={
            notice === 'neetcodeAccess' && (
              <button type="button" onClick={allowNeetcode} className={compactOutlineButton}>
                {t.home.leetcodeCnBanner.enable}
              </button>
            )
          }
        />
      </div>
    );
  if (granted !== false || dismissed || !showCn) return null;

  return (
    <div className="mb-3">
      <Notice
        tone="info"
        title={t.home.leetcodeCnBanner.message}
        action={
          <div className="flex gap-1.5">
            <button type="button" onClick={enable} disabled={isEnabling} className={compactOutlineButton}>
              {t.home.leetcodeCnBanner.enable}
            </button>
            <button type="button" onClick={dismiss} className={compactGhostButton}>
              {t.home.leetcodeCnBanner.dismiss}
            </button>
          </div>
        }
      />
    </div>
  );
}
