<p align="center">
  <img src="assets/promo/readme-banner.png" width="800" alt="LeetSRS — Spaced repetition for LeetCode. Know what to practice. And when to review." />
</p>

LeetSRS helps you remember what you learn on LeetCode through spaced repetition. Available for Chrome and Firefox. Solve a problem, rate your recall, and review it when it's due. LeetSRS adjusts your review schedule based on your ratings. Follow a roadmap such as Blind 75 or NeetCode 150 for help choosing what to solve next. Your data stays local by default, with optional GitHub sync across devices. It's free and open source, and no LeetSRS account is required to get started.

<p align="center">
  <a href="https://chromewebstore.google.com/detail/odgfcigkohoimpeeooifjdglncggkgko"><img src="assets/promo/add-to-chrome.png" width="212" height="58" alt="Add LeetSRS to Chrome" /></a>
  &nbsp;
  <a href="https://addons.mozilla.org/en-US/firefox/addon/leetsrs/"><img src="assets/promo/add-to-firefox.png" width="206" height="58" alt="Add LeetSRS to Firefox" /></a>
</p>

<p align="center">
  <img src="assets/promo/02-loop.png" width="800" alt="Solve on LeetCode, rate your recall in the LeetSRS panel, and review when it's due: rating Alien Dictionary Good schedules it for Saturday, October 17." />
</p>

## Get started

1. **Install LeetSRS** from the [Chrome Web Store](https://chromewebstore.google.com/detail/odgfcigkohoimpeeooifjdglncggkgko) or [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/leetsrs/) (Firefox 140 or newer).
2. **Solve a problem.** Choose your own on LeetCode or follow a roadmap for suggestions.
3. **Rate your recall.** When your submission is accepted, the LeetSRS panel opens on the problem page. Choose **Again**, **Hard**, **Good**, or **Easy**, or press 1–4, to schedule your next review. Each rating shows when the problem will come back.
4. **Return for review.** Open LeetSRS: **Home** shows problems that are due, one at a time, and you can rate them right there. **Calendar** shows the next four weeks of reviews.

LeetSRS uses your ratings and review history with the [FSRS spaced repetition algorithm](https://github.com/open-spaced-repetition/ts-fsrs) to adjust your review schedule.

## Roadmaps

Choose **Blind 75**, **NeetCode 150**, **NeetCode 250**, **Grind 75**, or **LeetCode 热题 100**. Track your progress and see your next suggested problem while previously rated problems stay in your review schedule. You can also add problems outside a roadmap.

To open problems on NeetCode, choose **Settings → General → Preferred practice site → neetcode.io**. The popup opens matching questions on NeetCode and uses LeetCode for the rest. You can search **Cards** and **Roadmaps** by NeetCode question URL or slug. Allow LeetSRS to run on `https://neetcode.io` in your browser and reload any open NeetCode tabs.

On supported NeetCode problems, an accepted submission opens the same rating panel as LeetCode. Running test cases does not trigger it. You can turn off **Open rating panel after solving** and still use the LeetSRS button next to **Submit**. Ratings on both sites count toward the same review history.

If a button is missing, open **Home** in the extension on that question. LeetSRS checks the current tab for site access, a stale page, or an unmatched question. After a LeetCode fallback, **Up next** returns to NeetCode when your next problem is available there and NeetCode is your preferred site.

**Settings → Reviews → Reset code when due** applies to both LeetCode and NeetCode. It is off by default. Turning it on replaces saved code with starter code when you open a due question. Back up drafts you want to keep. Opening a NeetCode submission history or solution directly does not trigger a reset.

Set a daily limit for new problems, pause individual problems, and track your streaks.

## Your data

Your practice data stays local by default. No LeetSRS account is required. Export a backup or import your data from Settings.

For optional sync across devices, connect GitHub and select a Gist in your own GitHub account. Signing in alone does not enable sync. New backups are secret Gists: anyone with the link can read them. See the [privacy policy](https://github.com/mattcdrake/LeetSRS/blob/main/PRIVACY.md) for details about storage and GitHub sign-in.

<details>
<summary>Set up GitHub sync</summary>

1. In Settings, under **GitHub Gist sync**, select **Sign in with GitHub**.
2. Choose an existing backup or **Create New Gist**, then select **Connect and sync**.
3. Repeat on each browser, selecting the same backup. Credentials and the selected backup stay local to each installation.

Turn off **Sync automatically** to pause syncing. **Sign out** removes the local connection and credentials while keeping your practice data and GitHub backups.

Sync uses the entire dataset from the browser with the newest edit; it does not merge individual problems. Concurrent changes on another computer can be lost. Sync runs after local edits, when the extension starts, and at least once per minute for retry while enabled.

</details>

## Development

Use Node.js 24 or newer. Clone the repository and install dependencies:

```sh
git clone https://github.com/mattcdrake/LeetSRS.git
cd LeetSRS
npm install
npm run dev
```

| Command                  | Purpose                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`            | Start Chrome with a fresh temporary profile.                                                                                                     |
| `npm run dev:persistent` | Reuse a Chrome profile, including logins and extension data.                                                                                     |
| `npm run dev:reset`      | Delete the persistent development profile, including its logins and extension data. Stop the dev server and close the development browser first. |
| `npm run dev:firefox`    | Start Firefox with a fresh temporary profile.                                                                                                    |
| `npm run build:firefox`  | Build the Firefox MV3 extension.                                                                                                                 |
| `npm run zip:firefox`    | Package the Firefox extension and source archive.                                                                                                |
| `npm run lint:firefox`   | Validate the built Firefox extension with Mozilla’s linter.                                                                                      |
| `npm run build`          | Build the production Chrome extension.                                                                                                           |
| `npm run zip`            | Package the Chrome extension for distribution.                                                                                                   |
| `npm run check`          | Run lint, formatting, type, and test checks.                                                                                                     |

The persistent profile lives in `.wxt/chrome-data`, which Git ignores. Fresh runs leave it untouched.

### Store releases

The release workflow attaches Chrome, Firefox, and source ZIPs to [GitHub releases](https://github.com/mattcdrake/LeetSRS/releases). Publishing a GitHub release does not publish to either browser store: upload the Chrome ZIP to the Chrome Web Store and the Firefox ZIP, with its source archive, to [Mozilla’s Developer Hub](https://addons.mozilla.org/en-US/developers/addon/leetsrs/versions). Store versions may differ while updates await review.

## Contributing

Bug reports, feedback, and contributions are welcome. [Open an issue](https://github.com/mattcdrake/LeetSRS/issues) or read the [contribution guidelines](https://github.com/mattcdrake/LeetSRS/blob/main/CONTRIBUTING.md) before opening a pull request.

## License

[MIT](https://github.com/mattcdrake/LeetSRS/blob/main/LICENSE.md)
