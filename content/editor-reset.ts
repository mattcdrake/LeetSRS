import { getCurrentProblem } from '@/content/current-problem';
import { getCurrentProblemSlug, isNeetcode } from '@/content/page-context';
import { isDue } from '@/shared/calendar';
import { findCard, readLearningDocument } from '@/shared/learning-document';
import { getNeetcodeFrontendId } from '@/shared/neetcode';
import { resolveLearningDocumentSettings } from '@/shared/settings';

const CONTROL_POLL_MS = 50;
const CONTROL_TIMEOUT_MS = 10_000;
const CONFIRM_TIMEOUT_MS = 2000;
const RESET_ICON_SELECTOR = 'svg.fa-arrow-rotate-left, svg[data-icon="arrow-rotate-left"]';
const CLICKABLE_SELECTOR = 'button, [role="button"]';
const MODAL_SELECTOR = '[role="dialog"][aria-modal="true"], [role="alertdialog"]';
const NEETCODE_DIALOG = 'cdk-dialog-container[role="dialog"][aria-modal="true"]';
const CONFIRM_LABELS = ['confirm', '确认', '确定'];

export function setupEditorReset(onResetConfirmed: () => void): () => void {
  const problemSlug = getCurrentProblemSlug();
  const neetcode = isNeetcode();
  const onQuestion = () =>
    window.location.pathname === `/problems/${problemSlug}/question` ||
    window.location.pathname === `/problems/${problemSlug}/question/`;
  if (!problemSlug || (neetcode && (!getNeetcodeFrontendId(problemSlug) || !onQuestion()))) return () => {};

  const origin = window.location.origin;

  let active = true;
  let timerId: number | undefined;
  let controlStartedAt = 0;

  const isActive = () =>
    active &&
    window.location.origin === origin &&
    getCurrentProblemSlug() === problemSlug &&
    (!neetcode || onQuestion());
  const finish = () => {
    active = false;
    if (neetcode) document.removeEventListener('beforeinput', finish, true);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      timerId = undefined;
    }
  };
  const schedule = (callback: () => void) => {
    timerId = window.setTimeout(callback, CONTROL_POLL_MS);
  };

  const waitForResetControl = () => {
    if (!isActive()) {
      finish();
      return;
    }

    const resetButton = neetcode ? findNeetcodeResetButton(problemSlug) : findResetButton();
    if (!resetButton) {
      if (Date.now() - controlStartedAt >= CONTROL_TIMEOUT_MS) {
        finish();
        return;
      }
      schedule(waitForResetControl);
      return;
    }

    const openDialogs = new Set(findModals(neetcode));
    if (!isActive()) {
      finish();
      return;
    }

    resetButton.click();
    const confirmationStartedAt = Date.now();

    const waitForConfirmation = () => {
      if (!isActive()) {
        finish();
        return;
      }

      const confirmButton = findConfirmButton(openDialogs, neetcode);
      if (confirmButton) {
        if (!isActive()) {
          finish();
          return;
        }
        confirmButton.click();
        finish();
        onResetConfirmed();
        return;
      }

      if (Date.now() - confirmationStartedAt >= CONFIRM_TIMEOUT_MS) {
        finish();
        return;
      }

      schedule(waitForConfirmation);
    };

    waitForConfirmation();
  };

  async function resetIfDue() {
    const document = await readLearningDocument();
    const settings = resolveLearningDocumentSettings(document);
    if (!isActive() || !settings.resetEditorOnReviewQueue) return finish();

    const problem = await getCurrentProblem();
    const card = findCard(document, problem.frontendId);
    if (!isActive() || !card || card.paused || !isDue(card.fsrs.due, new Date())) return finish();

    controlStartedAt = Date.now();
    waitForResetControl();
  }

  // Never replace a draft started while the editor or the card was loading.
  if (neetcode) document.addEventListener('beforeinput', finish, true);
  void resetIfDue().catch((error: unknown) => {
    finish();
    console.error('Could not reset editor:', error);
  });
  return finish;
}

function findNeetcodeResetButton(slug: string): HTMLElement | null {
  // NeetCode updates the URL before replacing the previous problem's editor.
  const path = `/problems/${slug}/question`;
  if (!document.querySelector(`a[href="${path}"], a[href^="${path}?"]`)) return null;
  const button = document.querySelector<HTMLButtonElement>(
    '.editor-toolbar button:is([aria-label="Reset Code"], [data-tooltip="Reset Code"]):not(:disabled)'
  );
  if (!button || button.closest('[inert]') || document.querySelector(`${NEETCODE_DIALOG}, app-modal .dialog-open`))
    return null;
  return button;
}

function findResetButton(): HTMLElement | null {
  for (const icon of document.querySelectorAll(RESET_ICON_SELECTOR)) {
    const button = icon.closest(CLICKABLE_SELECTOR);
    if (button instanceof HTMLElement) return button;
  }
  return null;
}

function findConfirmButton(openDialogs: Set<Element>, neetcode: boolean): HTMLElement | null {
  for (const modal of findModals(neetcode)) {
    if (openDialogs.has(modal)) continue;

    if (neetcode) {
      const title = document.querySelector('h1.problem-title')?.textContent?.trim();
      if (
        !title ||
        modal.querySelector('h1, h2')?.textContent?.trim() !== 'Reset Code' ||
        modal.querySelector('strong')?.textContent?.trim() !== title
      )
        continue;
      return (
        Array.from(modal.querySelectorAll<HTMLButtonElement>('footer button:not(:disabled)')).find(
          (button) => button.textContent?.trim() === 'Reset'
        ) ?? null
      );
    }
    const button = Array.from(modal.querySelectorAll('button')).find((candidate) =>
      CONFIRM_LABELS.includes(candidate.textContent?.trim().toLowerCase() ?? '')
    );
    if (button) return button;
  }
  return null;
}

function findModals(neetcode: boolean): NodeListOf<Element> {
  // The older NeetCode layout keeps closed dialogs in the DOM.
  return document.querySelectorAll(
    neetcode ? `${NEETCODE_DIALOG}, app-modal[confirmtext="Reset"] .dialog-open [role="dialog"]` : MODAL_SELECTOR
  );
}
