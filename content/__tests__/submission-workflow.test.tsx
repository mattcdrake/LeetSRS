/** @vitest-environment happy-dom */
import { act, fireEvent, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { ContentScriptContext } from 'wxt/utils/content-script-context';
import backgroundEntry from '@/entrypoints/background/index';
import submissionsEntry from '@/entrypoints/submissions.content';
import { background } from '@/shared/background-service';
import { readLearningDocument } from '@/shared/learning-document';
import { requireDefined } from '@/test/utils/assertions';
import { getRegisteredBackground } from '@/test/utils/background-service';
import { createServiceMock } from '@/test/utils/service-mocks';
import { bootstrapContent } from '../bootstrap';
import { ACCEPTED_SUBMISSION_MESSAGE, observeSubmissions } from '../submission-observer';

vi.mock('@webext-core/proxy-service', () => import('@/test/mocks/proxy-service'));
vi.mock('@/shared/background-service');
vi.mock('../submission-observer', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../submission-observer')>();
  return { ...actual, observeSubmissions: vi.fn(actual.observeSubmissions) };
});

let ctx: ContentScriptContext;
const network = vi.fn<typeof fetch>();
let restorePage: () => void;
beforeEach(async () => {
  fakeBrowser.reset();
  fakeBrowser.runtime.id = 'test';
  backgroundEntry.main();
  createServiceMock(background).reset().use(getRegisteredBackground());
  await background.waitForInitialization();
});

const leetcodeToolbar = '<div id="ide-top-btns"><div id="last-group"></div></div>';
const neetcodeToolbar =
  '<app-console><div class="submit-toolbar"><app-code-actions></app-code-actions></div></app-console>';

async function openProblem(url = 'https://leetcode.com/problems/two-sum/', toolbar = leetcodeToolbar) {
  // Change the simulated page origin before both extension worlds start.
  const { happyDOM } = window as unknown as { happyDOM: { setURL(url: string): void } };
  happyDOM.setURL(url);
  document.body.innerHTML = toolbar;
  ctx = new ContentScriptContext('test');
  await act(() => bootstrapContent(ctx));
  const extensionFetch = globalThis.fetch;
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) =>
    String(input).startsWith('chrome-extension://') ? extensionFetch(input, init) : network(input, init)
  );
  // Happy DOM omits the sender on postMessage; supply the browser's same-window envelope.
  vi.spyOn(window, 'postMessage').mockImplementation((data, origin) => {
    expect(origin).toBe(window.location.origin);
    window.dispatchEvent(new MessageEvent('message', { data, origin: window.location.origin, source: window }));
  });
  submissionsEntry.main(ctx);
  restorePage = requireDefined(vi.mocked(observeSubmissions).mock.results[0]).value;
}
afterEach(() => {
  act(() => ctx.notifyInvalidated());
  restorePage();
  document.body.innerHTML = '';
});

async function request(path: string, body: unknown, method = 'GET') {
  network.mockResolvedValueOnce(Response.json(body));
  await act(async () => {
    await window.fetch(path, { method });
    // The observer reads a cloned response without delaying the page's request.
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}
async function submit(id: number) {
  await request('/problems/two-sum/submit/', { submission_id: id }, 'POST');
  await request(`/submissions/detail/${id}/check/`, { state: 'SUCCESS', status_code: 10 });
}
function controls() {
  const shadow = requireDefined(document.querySelector('leetsrs-control')?.shadowRoot);
  return within(shadow as unknown as HTMLElement);
}

it('opens one panel for an accepted submission, saves a review, and ignores duplicate notifications', async () => {
  await openProblem();
  const ui = controls();
  await submit(1);
  const good = await ui.findByRole('button', { name: 'Good' });
  await waitFor(() => expect(good).toBeEnabled());
  expect(ui.getAllByRole('dialog')).toHaveLength(1);
  fireEvent.click(good);
  expect(await ui.findByRole('status')).toHaveTextContent(/^Saved as GoodReview in 3 days · \w{3}, \w{3} \d+$/);
  expect((await readLearningDocument()).cards['1'].fsrs.reps).toBe(1);
  expect((await readLearningDocument()).reviewActivity?.newCards).toBe(1);
  fireEvent.keyDown(ui.getByRole('dialog'), { key: 'Escape' });
  await request('/submissions/detail/1/check/', { state: 'SUCCESS', status_code: 10 });
  await act(async () =>
    window.postMessage(
      { type: ACCEPTED_SUBMISSION_MESSAGE, slug: 'two-sum', submissionId: '1' },
      window.location.origin
    )
  );
  expect(ui.queryByRole('dialog')).not.toBeInTheDocument();
  expect((await readLearningDocument()).cards['1'].fsrs.reps).toBe(1);
  await submit(2);
  expect(await ui.findByRole('dialog')).toBeInTheDocument();
});

it('persists opt-out after solving while keeping manual rating available', async () => {
  await openProblem();
  const ui = controls();
  await submit(1);
  fireEvent.click(await ui.findByRole('button', { name: 'Turn off auto-open' }));
  await waitFor(async () => expect((await readLearningDocument()).settings.openRatingAfterSolving).toBe(false));
  fireEvent.keyDown(ui.getByRole('dialog'), { key: 'Escape' });
  await submit(2);
  expect(ui.queryByRole('dialog')).not.toBeInTheDocument();
  fireEvent.click(ui.getByRole('button', { name: 'LeetSRS' }));
  const good = await ui.findByRole('button', { name: 'Good' });
  await waitFor(() => expect(good).toBeEnabled());
  fireEvent.click(good);
  await ui.findByRole('status');
  expect((await readLearningDocument()).cards['1'].fsrs.reps).toBe(1);
});

const submitPath = '/api/executeCodeFunctionHttp';
const accepted = { data: { status: { description: 'Accepted' } } };

it('rates the same card after NeetCode replaces its toolbar during a submission', async () => {
  await openProblem('https://neetcode.io/problems/two-integer-sum/question', neetcodeToolbar);
  await background.addCard({ frontendId: '1', domain: 'leetcode.cn' });
  await background.addCard({ frontendId: '2', domain: 'leetcode.com' });
  await request('/api/runCodeFunctionHttp', accepted, 'POST');
  await request(submitPath, { data: { status: { description: 'Wrong Answer' } } }, 'POST');
  await request(`https://example.com${submitPath}`, accepted, 'POST');
  expect(controls().queryByRole('dialog')).not.toBeInTheDocument();

  await act(async () => {
    document.body.innerHTML = '';
  });
  await request(submitPath, accepted, 'POST');
  await act(async () => {
    document.body.innerHTML =
      '<div class="submit-toolbar"><div><button id="run-button">Run</button><button class="submit-btn">Submit</button></div></div>';
  });
  const ui = controls();
  const good = await ui.findByRole('button', { name: 'Good' });
  await waitFor(() => expect(good).toBeEnabled());
  expect(await ui.findByRole('link', { name: /Add Two Numbers/ })).toHaveAttribute(
    'href',
    'https://neetcode.io/problems/add-two-numbers/question'
  );
  expect((await readLearningDocument()).cards['1'].fsrs.reps).toBe(0);
  fireEvent.click(good);
  await ui.findByRole('status');
  expect((await readLearningDocument()).cards).toMatchObject({ '1': { domain: 'leetcode.cn', fsrs: { reps: 1 } } });
  fireEvent.keyDown(ui.getByRole('dialog'), { key: 'Escape' });
  await request(submitPath, accepted, 'POST');
  expect(await ui.findByRole('dialog')).toBeInTheDocument();
});

it('ignores stale NeetCode verdicts and unsupported problems and respects manual-only rating', async () => {
  await openProblem('https://neetcode.io/problems/two-integer-sum/question', neetcodeToolbar);
  const result = Promise.withResolvers<Response>();
  network.mockReturnValueOnce(result.promise);
  const pending = window.fetch(submitPath, { method: 'POST' });
  await act(async () => {
    window.history.pushState({}, '', '/problems/add-two-numbers/question');
    window.history.pushState({}, '', '/problems/two-integer-sum/question');
    result.resolve(Response.json(accepted));
    await pending;
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(controls().queryByRole('dialog')).not.toBeInTheDocument();
  await background.updateSettings({ openRatingAfterSolving: false });
  await request(submitPath, accepted, 'POST');
  expect(controls().queryByRole('dialog')).not.toBeInTheDocument();
  fireEvent.click(controls().getByRole('button', { name: 'LeetSRS' }));
  expect(await controls().findByRole('dialog')).toBeInTheDocument();
  await act(async () => {
    window.history.pushState({}, '', '/problems/unmapped/question');
    document.body.innerHTML = neetcodeToolbar;
  });
  expect(document.querySelector('leetsrs-control')).toBeNull();
});

it('returns to the preferred NeetCode site after reviewing a LeetCode-only problem', async () => {
  await background.updateSettings({ preferredLeetcodeSite: 'neetcode.io' });
  await background.addCard({ frontendId: '1', domain: 'leetcode.cn' });
  await openProblem('https://leetcode.com/problems/first-bad-version/description/');
  const ui = controls();
  fireEvent.click(await ui.findByRole('button', { name: 'LeetSRS' }));
  expect(await ui.findByRole('link', { name: /两数之和/ })).toHaveAttribute(
    'href',
    'https://neetcode.io/problems/two-integer-sum/question'
  );
});
