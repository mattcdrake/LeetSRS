// @vitest-environment happy-dom

import { State } from 'ts-fsrs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { background } from '@/shared/background-service';
import { replaceLearningDocument } from '@/shared/learning-document';
import { requireDefined } from '@/test/utils/assertions';
import { buildCatalogProblem, createMockCard } from '@/test/utils/card-mocks';
import { buildLearningDocument } from '@/test/utils/learning-document-mocks';
import { createServiceMock } from '@/test/utils/service-mocks';
import { setupEditorReset } from '../editor-reset';

vi.mock('@/shared/background-service');

function renderResetButton(markup = '<button><svg class="fa-arrow-rotate-left"></svg></button>'): HTMLElement {
  const container = document.createElement('div');
  container.innerHTML = markup;
  document.body.appendChild(container);
  return requireDefined(container.querySelector<HTMLElement>('button, [role="button"]'));
}

function createDialog(labels = ['Cancel', 'Confirm'], attributes = 'role="dialog" aria-modal="true"') {
  const container = document.createElement('div');
  container.innerHTML = `<div ${attributes}>${labels.map((label) => `<button>${label}</button>`).join('')}</div>`;
  const dialog = requireDefined(container.firstElementChild);
  const clicks = Array.from(dialog.querySelectorAll('button'), (button) => vi.spyOn(button, 'click'));
  return { dialog, clicks };
}

function attachDialog(resetButton: HTMLElement, dialog: Element, delayMs = 0): void {
  resetButton.addEventListener('click', () => {
    window.setTimeout(() => document.body.appendChild(dialog), delayMs);
  });
}

describe('setupEditorReset', () => {
  let dispose: (() => void) | undefined;
  const onResetConfirmed = vi.fn();

  beforeEach(async () => {
    fakeBrowser.reset();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-09-20T12:00:00Z'));
    history.replaceState({}, '', '/problems/two-sum/');
    createServiceMock(background).resolve('getProblem', buildCatalogProblem());
    await replaceLearningDocument(
      buildLearningDocument({
        cards: { '1': createMockCard(State.Review) },
        settings: { resetEditorOnReviewQueue: true },
      })
    );
  });

  afterEach(() => {
    dispose?.();
    dispose = undefined;
    document.body.innerHTML = '';
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it.each(['2026-09-19T12:00:00', '2026-09-20T23:59:59.999'])(
    'resets a problem due at %s once without changing the URL',
    async (due) => {
      const card = createMockCard(State.Review);
      card.fsrs.due = new Date(due).getTime();
      await replaceLearningDocument(
        buildLearningDocument({
          cards: { '1': card },
          settings: { resetEditorOnReviewQueue: true },
        })
      );
      history.replaceState({}, '', '/problems/two-sum/?envType=study-plan#description');
      const resetButton = renderResetButton();
      const resetClick = vi.spyOn(resetButton, 'click');
      const dialog = createDialog();
      attachDialog(resetButton, dialog.dialog);

      dispose = setupEditorReset(onResetConfirmed);
      await vi.advanceTimersByTimeAsync(100);
      expect(resetClick).toHaveBeenCalledTimes(1);
      expect(dialog.clicks[1]).toHaveBeenCalledTimes(1);
      expect(onResetConfirmed).toHaveBeenCalledTimes(1);
      expect(location.search).toBe('?envType=study-plan');
      expect(location.hash).toBe('#description');

      dialog.dialog.remove();
      await vi.advanceTimersByTimeAsync(10_000);
      expect(resetClick).toHaveBeenCalledTimes(1);
      expect(vi.getTimerCount()).toBe(0);
    }
  );

  it.each([
    ['disabled', buildLearningDocument({ cards: { '1': createMockCard(State.Review) } })],
    ['unsaved', buildLearningDocument({ settings: { resetEditorOnReviewQueue: true } })],
    [
      'paused',
      buildLearningDocument({
        cards: { '1': createMockCard(State.Review, { paused: true }) },
        settings: { resetEditorOnReviewQueue: true },
      }),
    ],
    [
      'not due',
      buildLearningDocument({
        cards: {
          '1': {
            ...createMockCard(State.Review),
            fsrs: { ...createMockCard(State.Review).fsrs, due: Date.parse('2026-09-21T12:00:00Z') },
          },
        },
        settings: { resetEditorOnReviewQueue: true },
      }),
    ],
  ] as const)('preserves code when %s', async (_reason, document) => {
    await replaceLearningDocument(document);
    const resetClick = vi.spyOn(renderResetButton(), 'click');
    dispose = setupEditorReset(onResetConfirmed);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(resetClick).not.toHaveBeenCalled();
    expect(onResetConfirmed).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each([
    '<button><svg class="fa-arrow-rotate-left"></svg></button>',
    '<button><svg data-icon="arrow-rotate-left"></svg></button>',
    '<div role="button"><span><svg class="fa-arrow-rotate-left"></svg></span></div>',
  ])('waits for a supported reset control and confirms it once: %s', async (markup) => {
    dispose = setupEditorReset(onResetConfirmed);
    await vi.advanceTimersByTimeAsync(500);

    const resetButton = renderResetButton(markup);
    const resetClick = vi.spyOn(resetButton, 'click');
    const dialog = createDialog(['确定', 'Cancel'], 'role="alertdialog"');
    await vi.waitFor(() => expect(resetClick).toHaveBeenCalledOnce());
    expect(dialog.clicks[0]).not.toHaveBeenCalled();
    expect(onResetConfirmed).not.toHaveBeenCalled();
    document.body.appendChild(dialog.dialog);
    await vi.waitFor(() => expect(onResetConfirmed).toHaveBeenCalledOnce());

    expect(resetClick).toHaveBeenCalledTimes(1);
    expect(dialog.clicks[0]).toHaveBeenCalledTimes(1);
    expect(dialog.clicks[1]).not.toHaveBeenCalled();
    expect(onResetConfirmed).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('ignores dialogs open before reset and confirms only a recognized control in a new modal', async () => {
    const resetButton = renderResetButton();
    const existing = createDialog();
    document.body.appendChild(existing.dialog);
    const opened = createDialog(['Unknown', '  CoNfIrM  ']);
    attachDialog(resetButton, opened.dialog);

    dispose = setupEditorReset(onResetConfirmed);
    await vi.advanceTimersByTimeAsync(100);

    for (const click of existing.clicks) expect(click).not.toHaveBeenCalled();
    expect(opened.clicks[0]).not.toHaveBeenCalled();
    expect(opened.clicks[1]).toHaveBeenCalledTimes(1);
    expect(onResetConfirmed).toHaveBeenCalledTimes(1);
  });

  it('does not confirm after navigation makes a clicked reset stale', async () => {
    const resetButton = renderResetButton();
    const dialog = createDialog();
    attachDialog(resetButton, dialog.dialog, 200);
    dispose = setupEditorReset(onResetConfirmed);
    await vi.advanceTimersByTimeAsync(100);

    history.pushState({}, '', '/problemset/');
    await vi.advanceTimersByTimeAsync(200);

    expect(dialog.clicks[1]).not.toHaveBeenCalled();
    expect(onResetConfirmed).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  describe('NeetCode', () => {
    const { happyDOM } = window as unknown as { happyDOM: { setURL(url: string): void } };
    const url = 'https://neetcode.io/problems/two-integer-sum/question?list=neetcode150';
    let previousUrl: string;
    beforeEach(() => {
      previousUrl = location.href;
      happyDOM.setURL(url);
      document.body.innerHTML = `
        <a href="/problems/two-integer-sum/question">Question</a><h1 class="problem-title">Two Sum</h1>
        <div class="editor-toolbar" inert><button data-tooltip="Reset Code"></button></div>
        <app-modal confirmtext="Reset"><div class="dialog-closed"><div role="dialog" aria-modal="true">
          <h1>Reset Code</h1><strong>Two Sum</strong><footer><button>Reset</button></footer>
        </div></div></app-modal>`;
    });
    afterEach(() => happyDOM.setURL(previousUrl));

    const toolbar = () => requireDefined(document.querySelector('.editor-toolbar'));
    const reset = () => requireDefined(toolbar().querySelector('button'));
    const open = () => {
      requireDefined(document.querySelector('.dialog-closed')).className = 'dialog-open';
    };
    const confirm = () => vi.spyOn(requireDefined(document.querySelector<HTMLButtonElement>('footer button')), 'click');

    it('waits for the question editor and confirms its previously hidden reset dialog once', async () => {
      const click = confirm();
      reset().addEventListener('click', open);
      dispose = setupEditorReset(onResetConfirmed);
      await vi.advanceTimersByTimeAsync(150);
      expect(click).not.toHaveBeenCalled();
      toolbar().removeAttribute('inert');
      await vi.advanceTimersByTimeAsync(300);
      expect(click).toHaveBeenCalledOnce();
      expect(onResetConfirmed).toHaveBeenCalledOnce();
    });

    it('resets code from a practice list using the current NeetCode toolbar and dialog', async () => {
      document.body.innerHTML = `
        <a href="/problems/two-integer-sum/question?list=neetcode150">Question</a>
        <h1 class="problem-title">Two Sum</h1>
        <div class="editor-toolbar">
          <button aria-label="Reset Layout"></button>
          <button aria-label="Reset Code"></button>
        </div>`;
      const layout = vi.spyOn(reset(), 'click');
      const dialog = document.createElement('cdk-dialog-container');
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.innerHTML = `
        <header><h2>Reset Code</h2></header><strong>Two Sum</strong>
        <footer><button>Cancel</button><button>Reset</button></footer>`;
      const click = vi.spyOn(
        requireDefined(dialog.querySelector<HTMLButtonElement>('footer button:last-child')),
        'click'
      );
      attachDialog(requireDefined(toolbar().querySelector('button[aria-label="Reset Code"]')), dialog, 100);

      dispose = setupEditorReset(onResetConfirmed);
      await vi.advanceTimersByTimeAsync(500);
      expect(layout).not.toHaveBeenCalled();
      expect(click).toHaveBeenCalledOnce();
      expect(onResetConfirmed).toHaveBeenCalledOnce();
    });

    it('leaves an existing NeetCode dialog alone', async () => {
      toolbar().removeAttribute('inert');
      document.body.insertAdjacentHTML(
        'beforeend',
        '<cdk-dialog-container role="dialog" aria-modal="true"></cdk-dialog-container>'
      );
      const click = vi.spyOn(reset(), 'click');
      dispose = setupEditorReset(onResetConfirmed);
      await vi.advanceTimersByTimeAsync(10500);
      expect(click).not.toHaveBeenCalled();
      expect(onResetConfirmed).not.toHaveBeenCalled();
    });

    it.each(['disabled', 'history', 'edited while loading', 'previous question'])(
      'leaves code alone for %s',
      async (reason) => {
        if (reason === 'disabled')
          await replaceLearningDocument(buildLearningDocument({ cards: { '1': createMockCard(State.Review) } }));
        if (reason === 'history') happyDOM.setURL(url.replace('question', 'history'));
        if (reason === 'previous question')
          requireDefined(document.querySelector('a')).href = '/problems/add-two-numbers/question';
        const click = vi.spyOn(reset(), 'click');
        dispose = setupEditorReset(onResetConfirmed);
        if (reason === 'edited while loading') document.dispatchEvent(new Event('beforeinput'));
        toolbar().removeAttribute('inert');
        await vi.advanceTimersByTimeAsync(10500);
        expect(click).not.toHaveBeenCalled();
        expect(onResetConfirmed).not.toHaveBeenCalled();
      }
    );

    it('ignores a reset confirmation for another question', async () => {
      toolbar().removeAttribute('inert');
      requireDefined(document.querySelector('strong')).textContent = 'Add Two Numbers';
      const click = confirm();
      reset().addEventListener('click', open);
      dispose = setupEditorReset(onResetConfirmed);
      await vi.advanceTimersByTimeAsync(2100);
      expect(click).not.toHaveBeenCalled();
      expect(onResetConfirmed).not.toHaveBeenCalled();
    });
  });

  it('times out without retrying reset or clicking a later or unrecognized dialog', async () => {
    const resetButton = renderResetButton();
    const resetClick = vi.spyOn(resetButton, 'click');
    const dialog = createDialog(['Abbrechen', 'Bestätigen']);
    attachDialog(resetButton, dialog.dialog);
    dispose = setupEditorReset(onResetConfirmed);

    await vi.advanceTimersByTimeAsync(2000);
    expect(resetClick).toHaveBeenCalledTimes(1);
    for (const click of dialog.clicks) expect(click).not.toHaveBeenCalled();
    expect(onResetConfirmed).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    const late = createDialog();
    document.body.appendChild(late.dialog);
    await vi.advanceTimersByTimeAsync(3000);
    expect(resetClick).toHaveBeenCalledTimes(1);
    for (const click of late.clicks) expect(click).not.toHaveBeenCalled();
  });
});
