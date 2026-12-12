import { browser } from 'wxt/browser';
import type { ContentScriptContext } from 'wxt/utils/content-script-context';
import { createShadowRootUi } from 'wxt/utils/content-script-ui/shadow-root';
import { z } from 'zod';
import type { Translations } from '@/shared/i18n/index';
import { readLearningDocument } from '@/shared/learning-document';
import { getNeetcodeFrontendId, NEETCODE_STATUS_REQUEST } from '@/shared/neetcode';
import { resolveLearningDocumentSettings } from '@/shared/settings';
import { setupEditorReset } from './editor-reset';
import { getCurrentProblemSlug, isNeetcode } from './page-context';
import { ACCEPTED_SUBMISSION_MESSAGE } from './submission-observer';
import { LeetSrsControl } from './ui/LeetSrsControl';
import { createContentRoot } from './ui/shadow-root';
import { LocalizedToast } from './ui/Toast';
import './ui/shadow.css';

export async function bootstrapContent(ctx: ContentScriptContext) {
  let disposeReset = () => {};
  ctx.onInvalidated(() => disposeReset());
  await setupLeetSrsControl(ctx, () => {
    disposeReset();
    disposeReset = setupEditorReset(() => {
      void showToast(ctx, (t) => t.contentScript.codeReset);
    });
  });
}

// The signed-in editor can put the action buttons directly in the console
// toolbar. Follow Submit instead of depending on a particular Angular wrapper.
function findNeetcodeToolbar() {
  const submit = document.querySelector('app-code-actions .submit-btn, .submit-toolbar .submit-btn');
  if (submit) return submit.parentElement;
  const actions = document.querySelector('app-code-actions');
  if (actions) return actions;
  const run = document.querySelector('#run-button');
  return run?.parentElement ?? null;
}

// Calls onProblemChange at startup and whenever navigation changes the problem.
async function setupLeetSrsControl(ctx: ContentScriptContext, onProblemChange: () => void) {
  const neetcode = isNeetcode();
  const anchor = neetcode ? findNeetcodeToolbar : () => document.querySelector('#ide-top-btns');
  let root: ReturnType<typeof createContentRoot> | undefined;
  let slug: string | null | undefined;
  let request = 0;
  let pendingOpen = false;
  let navigation = 0;
  const seen = new Set<string>();
  const acceptedSchema = z.object({
    type: z.literal(ACCEPTED_SUBMISSION_MESSAGE),
    slug: z.string(),
    submissionId: z.string().regex(/^\d+$/),
  });
  function renderControl(openRequest = 0) {
    root?.render(<LeetSrsControl key={slug} openRequest={openRequest} />);
  }
  const ui = await createShadowRootUi(ctx, {
    name: 'leetsrs-control',
    position: 'inline',
    anchor,
    append: neetcode ? 'last' : (toolbar, host) => toolbar.insertBefore(host, toolbar.lastElementChild),
    onMount(container) {
      root = createContentRoot(container);
      renderControl(pendingOpen ? ++request : 0);
      pendingOpen = false;
      return root;
    },
    onRemove: (mountedRoot) => {
      mountedRoot?.unmount();
      root = undefined;
    },
  });
  ui.shadowHost.id = 'leetsrs-control';
  if (ctx.isInvalid) return;

  function currentSlug() {
    const slug = getCurrentProblemSlug();
    return neetcode && slug && !getNeetcodeFrontendId(slug) ? null : slug;
  }

  function mountControl() {
    const nextSlug = currentSlug();
    if (nextSlug !== slug) {
      slug = nextSlug;
      navigation++;
      pendingOpen = false;
      renderControl();
      onProblemChange();
    }
    const toolbar = neetcode && !slug ? null : anchor();
    if (toolbar && ui.mounted && ui.shadowHost.parentElement === toolbar) return;
    if (ui.mounted) ui.remove();
    if (toolbar) ui.mount();
  }

  ctx.addEventListener(window, 'message', (event) => {
    if (event.source !== window || event.origin !== window.location.origin) return;
    const submission = acceptedSchema.safeParse(event.data);
    if (!submission.success || submission.data.slug !== currentSlug() || seen.has(submission.data.submissionId)) return;
    seen.add(submission.data.submissionId);
    mountControl();
    const startedNavigation = navigation;
    void readLearningDocument()
      .then((document) => {
        if (ctx.isInvalid || startedNavigation !== navigation || submission.data.slug !== currentSlug()) return;
        if (!resolveLearningDocumentSettings(document).openRatingAfterSolving) return;
        if (root) renderControl(++request);
        else pendingOpen = true;
      })
      .catch((error: unknown) => console.error('Could not open rating panel:', error));
  });
  if (neetcode) {
    const status = (message: unknown, _sender: unknown, respond: (mounted: boolean) => void) => {
      if (message === NEETCODE_STATUS_REQUEST) respond(ui.shadowHost.isConnected);
    };
    browser.runtime.onMessage.addListener(status);
    ctx.onInvalidated(() => browser.runtime.onMessage.removeListener(status));
  }
  ctx.addEventListener(window, 'wxt:locationchange', mountControl);
  mountControl();
  const observer = new MutationObserver(mountControl);
  observer.observe(document.body, { childList: true, subtree: true });
  ctx.onInvalidated(() => observer.disconnect());
}

async function showToast(ctx: ContentScriptContext, message: (t: Translations) => string) {
  if (ctx.isInvalid) return;
  const ui = await createShadowRootUi(ctx, {
    name: 'leetsrs-toast',
    position: 'inline',
    anchor: 'body',
    onMount(container) {
      const root = createContentRoot(container);
      root.render(<LocalizedToast message={message} onDismiss={() => ui.remove()} />);
      return root;
    },
    onRemove: (root) => root?.unmount(),
  });
  if (ctx.isValid) ui.mount();
}
