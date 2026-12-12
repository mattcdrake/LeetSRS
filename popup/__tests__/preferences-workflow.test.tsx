/** @vitest-environment happy-dom */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import backgroundEntry from '@/entrypoints/background/index';
import { background } from '@/shared/background-service';
import { learningDocumentItem, readLearningDocument } from '@/shared/learning-document';
import { writePopupDialogAcknowledgments } from '@/shared/popup-dialogs';
import { getRegisteredBackground } from '@/test/utils/background-service';
import { buildProblem } from '@/test/utils/card-mocks';
import { createServiceMock } from '@/test/utils/service-mocks';
import { PopupRoot } from '../PopupRoot';
import { createPopupQueryClient } from '../query-client';

vi.hoisted(() => {
  vi.stubGlobal('__APP_VERSION__', 'test');
});

vi.mock('@webext-core/proxy-service', () => import('@/test/mocks/proxy-service'));
vi.mock('@/shared/background-service');

beforeEach(async () => {
  fakeBrowser.reset();
  fakeBrowser.runtime.id = 'test';
  vi.spyOn(fakeBrowser.permissions.onRemoved, 'addListener').mockImplementation(() => {});
  for (const event of [fakeBrowser.permissions.onAdded, fakeBrowser.permissions.onRemoved]) {
    vi.spyOn(event, 'removeListener').mockImplementation(() => {});
  }
  backgroundEntry.main();
  createServiceMock(background).reset().use(getRegisteredBackground());
  await background.addCard(buildProblem());
  await writePopupDialogAcknowledgments({ 'release-1.0': true });
});

const openPopup = () => render(<PopupRoot queryClient={createPopupQueryClient()} />);
async function select(label: string, option: string) {
  fireEvent.click(screen.getByRole('button', { name: new RegExp(label) }));
  fireEvent.click(await screen.findByRole('option', { name: option }));
}

it('follows OS theme changes, saves explicit preferences, and restores them when reopened', async () => {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  vi.spyOn(window, 'matchMedia').mockReturnValue(media);
  const setDark = (matches: boolean) =>
    act(() => {
      Object.defineProperty(media, 'matches', { configurable: true, value: matches });
      media.dispatchEvent(new MediaQueryListEvent('change', { matches }));
    });
  setDark(false);
  const view = openPopup();
  fireEvent.click(await screen.findByLabelText('Settings'));
  await waitFor(() => expect(document.documentElement).toHaveClass('light'));
  setDark(true);
  await waitFor(() => expect(document.documentElement).toHaveClass('dark'));
  await select('Theme', 'Light');
  await waitFor(() => expect(document.documentElement).toHaveClass('light'));
  setDark(false);
  setDark(true);
  expect(document.documentElement).toHaveClass('light');
  await select('Theme', 'Dark');
  await waitFor(() => expect(document.documentElement).toHaveClass('dark'));
  setDark(false);
  expect(document.documentElement).toHaveClass('dark');
  view.unmount();
  const reopened = openPopup();
  await screen.findByLabelText('Settings');
  await waitFor(() => expect(document.documentElement).toHaveClass('dark'));
  fireEvent.click(screen.getByLabelText('Settings'));
  await select('Theme', 'System');
  await waitFor(() => expect(document.documentElement).toHaveClass('light'));
  setDark(true);
  await waitFor(() => expect(document.documentElement).toHaveClass('dark'));
  expect((await readLearningDocument()).settings.theme).toBe('system');
  reopened.unmount();
});

it('changes rendered navigation and Settings labels and restores the language on reopen', async () => {
  await background.updateSettings({ theme: 'dark' });
  const view = openPopup();
  fireEvent.click(await screen.findByLabelText('Settings'));
  await select('Display language', '简体中文');
  await screen.findByLabelText('设置');
  expect((await readLearningDocument()).settings).toMatchObject({ theme: 'dark', language: 'zh-CN' });
  view.unmount();
  openPopup();
  await screen.findByLabelText('设置');
  fireEvent.click(await screen.findByLabelText('设置'));
  expect(await screen.findByRole('button', { name: /简体中文/ })).toBeInTheDocument();
});

it('opens saved reviews on NeetCode after reopening and preserves their original site', async () => {
  const view = openPopup();
  fireEvent.click(await screen.findByLabelText('Settings'));
  await select('Preferred practice site', 'neetcode.io');
  await waitFor(async () => expect((await readLearningDocument()).settings.preferredLeetcodeSite).toBe('neetcode.io'));
  view.unmount();

  openPopup();
  fireEvent.click(await screen.findByLabelText('Home'));
  expect(await screen.findByRole('link', { name: 'Two Sum' })).toHaveAttribute(
    'href',
    'https://neetcode.io/problems/two-integer-sum/question'
  );
  fireEvent.click(screen.getByLabelText('Settings'));
  await select('Preferred practice site', 'leetcode.com');
  fireEvent.click(screen.getByLabelText('Home'));
  await waitFor(() =>
    expect(screen.getByRole('link', { name: 'Two Sum' })).toHaveAttribute(
      'href',
      'https://leetcode.com/problems/two-sum/description/'
    )
  );
});

it('uses one persistent reset switch for both practice sites', async () => {
  const view = openPopup();
  fireEvent.click(await screen.findByLabelText('Settings'));
  const toggle = await screen.findByRole('switch', { name: 'Reset code when due' });
  expect(toggle).toHaveAccessibleDescription(/LeetCode and NeetCode/);
  expect(toggle).toHaveAttribute('aria-checked', 'false');
  fireEvent.click(toggle);
  await waitFor(async () => expect((await readLearningDocument()).settings.resetEditorWhenDue).toBe(true));
  view.unmount();

  openPopup();
  fireEvent.click(await screen.findByLabelText('Settings'));
  await select('Preferred practice site', 'neetcode.io');
  const shared = screen.getByRole('switch', { name: 'Reset code when due' });
  await waitFor(() => expect(shared).toBeEnabled());
  expect(shared).toHaveAttribute('aria-checked', 'true');
  fireEvent.click(shared);
  await waitFor(async () => expect((await readLearningDocument()).settings.resetEditorWhenDue).toBe(false));
});

it('can turn resets off while the previous two-switch worker is still running', async () => {
  const document = await readLearningDocument();
  const settings = { resetEditorOnReviewQueue: true, resetNeetcodeEditorOnReviewQueue: true };
  await learningDocumentItem.setValue({ ...document, settings });
  vi.mocked(background.updateSettings).mockImplementationOnce(async (changes) => {
    // The old worker discards unrecognized settings.
    for (const key of Object.keys(settings) as (keyof typeof settings)[]) {
      const value = Reflect.get(changes, key);
      if (typeof value === 'boolean') settings[key] = value;
    }
    await learningDocumentItem.setValue({ ...document, settings });
  });

  const view = openPopup();
  fireEvent.click(await screen.findByLabelText('Settings'));
  const toggle = await screen.findByRole('switch', { name: 'Reset code when due', checked: true });
  fireEvent.click(toggle);
  await waitFor(() => expect(toggle).toHaveAttribute('aria-checked', 'false'));
  expect(settings).toEqual({ resetEditorOnReviewQueue: false, resetNeetcodeEditorOnReviewQueue: false });
  view.unmount();
  openPopup();
  fireEvent.click(await screen.findByLabelText('Settings'));
  expect(await screen.findByRole('switch', { name: 'Reset code when due', checked: false })).toBeInTheDocument();
});

it.each([
  [false, 'Allow LeetSRS to run on neetcode.io'],
  [true, 'Reload this NeetCode tab'],
] as const)('explains a missing NeetCode button with site access %s', async (granted, message) => {
  vi.spyOn(fakeBrowser.tabs, 'query').mockImplementation(async () => [
    { id: 4, url: 'https://neetcode.io/problems/two-integer-sum/question' },
  ]);
  vi.spyOn(fakeBrowser.permissions, 'contains').mockImplementation(async () => granted);
  vi.spyOn(fakeBrowser.tabs, 'sendMessage').mockRejectedValue(new Error('No receiving end'));
  openPopup();
  expect(await screen.findByText(new RegExp(message))).toBeInTheDocument();
});
