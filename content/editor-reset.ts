import { getCurrentProblem } from '@/content/current-problem';
import { getCurrentProblemSlug } from '@/content/page-context';
import { isDue } from '@/shared/calendar';
import { findCard, readLearningDocument } from '@/shared/learning-document';
import { resolveLearningDocumentSettings } from '@/shared/settings';

const CONTROL_POLL_MS = 50;
const CONTROL_TIMEOUT_MS = 10_000;
const CONFIRM_TIMEOUT_MS = 2000;
// LeetCode shows the reset control before it has finished loading the saved
// code and preferred language into the editor. A reset then is undone a moment
// later and the solution shows, so reset once the editor stops changing, and
// reset again if LeetCode still restores saved code shortly afterwards.
const EDITOR_SETTLE_MS = 1000;
const EDITOR_SETTLE_TIMEOUT_MS = 5000;
const RESET_APPLY_MS = 200;
const RESTORE_WATCH_MS = 5000;
const MAX_RESETS = 2;
const RESET_ICON_SELECTOR = 'svg.fa-arrow-rotate-left, svg[data-icon="arrow-rotate-left"]';
const CLICKABLE_SELECTOR = 'button, [role="button"]';
const MODAL_SELECTOR = '[role="dialog"][aria-modal="true"], [role="alertdialog"]';
const EDITOR_SELECTOR = '.monaco-editor';
const EDITOR_LINES_SELECTOR = `${EDITOR_SELECTOR} .view-lines`;
const CONFIRM_LABELS = ['confirm', '确认', '确定'];
const USER_INPUT_EVENTS = ['keydown', 'pointerdown', 'paste', 'drop', 'wheel'] as const;
const USER_EDIT_EVENTS = new Set(['keydown', 'paste', 'drop']);

export function setupLeetcodeEditorReset(onResetConfirmed: () => void): () => void {
  const problemSlug = getCurrentProblemSlug();
  if (!problemSlug) return () => {};

  const origin = window.location.origin;

  let active = true;
  let timerId: number | undefined;
  let userInput = false;
  let editedBeforeReset = false;
  const onUserInput = (event: Event) => {
    userInput = true;
    if (USER_EDIT_EVENTS.has(event.type) && event.target instanceof Element && event.target.closest(EDITOR_SELECTOR))
      editedBeforeReset = true;
  };
  for (const type of USER_INPUT_EVENTS) document.addEventListener(type, onUserInput, true);

  const isActive = () => active && window.location.origin === origin && getCurrentProblemSlug() === problemSlug;
  const finish = () => {
    active = false;
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      timerId = undefined;
    }
    for (const type of USER_INPUT_EVENTS) document.removeEventListener(type, onUserInput, true);
  };
  // After finish clears the timer, the pending wait never resolves and the
  // abandoned reset simply stops.
  const wait = (ms = CONTROL_POLL_MS) =>
    new Promise<void>((resolve) => {
      timerId = window.setTimeout(() => {
        timerId = undefined;
        resolve();
      }, ms);
    });

  // Polls until find returns a value, the timeout passes or the visit ends.
  async function waitFor<T>(find: () => T | null, timeoutMs: number): Promise<T | null> {
    const startedAt = Date.now();
    for (;;) {
      if (!isActive()) return null;
      const found = find();
      if (found) return found;
      if (Date.now() - startedAt >= timeoutMs) return null;
      await wait();
    }
  }

  // Waits until the editor's code has stopped changing. A page without a
  // recognizable editor resets straight away, as before.
  async function waitForSettledEditor() {
    const startedAt = Date.now();
    let code = readEditorCode();
    let changedAt = startedAt;
    while (
      isActive() &&
      code !== null &&
      Date.now() - changedAt < EDITOR_SETTLE_MS &&
      Date.now() - startedAt < EDITOR_SETTLE_TIMEOUT_MS
    ) {
      await wait();
      const next = readEditorCode();
      if (next !== code) {
        code = next;
        changedAt = Date.now();
      }
    }
  }

  async function resetEditor(): Promise<boolean> {
    const resetButton = await waitFor(findResetButton, CONTROL_TIMEOUT_MS);
    if (!resetButton || !isActive()) return false;

    const openDialogs = new Set(findModals());
    resetButton.click();
    const confirmButton = await waitFor(() => findConfirmButton(openDialogs), CONFIRM_TIMEOUT_MS);
    if (!confirmButton || !isActive()) return false;
    confirmButton.click();
    return true;
  }

  // Resolves true when the editor's code changes by itself after a reset, and
  // false once the user edits, the watch ends or there is no editor to watch.
  async function waitForRestoredCode(): Promise<boolean> {
    if (readEditorCode() === null) return false;
    userInput = false;
    await wait(RESET_APPLY_MS);
    const resetCode = readEditorCode();
    if (resetCode === null || !isActive()) return false;
    const changed = await waitFor(() => userInput || readEditorCode() !== resetCode || null, RESTORE_WATCH_MS);
    return changed === true && !userInput;
  }

  async function resetIfDue() {
    const document = await readLearningDocument();
    if (!isActive() || !resolveLearningDocumentSettings(document).resetEditorOnReviewQueue) return;

    const problem = await getCurrentProblem();
    const card = findCard(document, problem.frontendId);
    if (!isActive() || !card || card.paused || !isDue(card.fsrs.due, new Date())) return;

    if (!(await waitFor(findResetButton, CONTROL_TIMEOUT_MS))) return;
    for (let resets = 0; resets < MAX_RESETS; resets++) {
      await waitForSettledEditor();
      // Keep code the user has started writing before the first reset.
      if (resets === 0 && editedBeforeReset) return;
      if (!(await resetEditor())) return;
      if (resets === 0) onResetConfirmed();
      if (!(await waitForRestoredCode())) return;
    }
  }

  resetIfDue()
    .catch((error: unknown) => console.error('Could not reset editor:', error))
    .finally(finish);
  return finish;
}

function readEditorCode(): string | null {
  return document.querySelector(EDITOR_LINES_SELECTOR)?.textContent ?? null;
}

function findResetButton(): HTMLElement | null {
  for (const icon of document.querySelectorAll(RESET_ICON_SELECTOR)) {
    const button = icon.closest(CLICKABLE_SELECTOR);
    if (button instanceof HTMLElement) return button;
  }
  return null;
}

function findConfirmButton(openDialogs: Set<Element>): HTMLElement | null {
  for (const modal of findModals()) {
    if (openDialogs.has(modal)) continue;

    const button = Array.from(modal.querySelectorAll('button')).find((candidate) =>
      CONFIRM_LABELS.includes(candidate.textContent?.trim().toLowerCase() ?? '')
    );
    if (button) return button;
  }
  return null;
}

function findModals(): NodeListOf<Element> {
  return document.querySelectorAll(MODAL_SELECTOR);
}
