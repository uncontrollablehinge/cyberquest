# Architecture

## What this page covers

How CyberQuest's one page is put together: the page width, the screens in `index.html` and how only one shows at a time, how `js/app.js` routes by the address hash, which script depends on which and the exact `<script>` tag order that follows from it, why scripts are plain `<script defer>` tags, how framing is refused, and the rule that text goes on the page only with `textContent` (with the Content Security Policy and Trusted Types that enforce it). Read [rules.md](./rules.md) first. Related pages: [quizzes-and-primers.md](./quizzes-and-primers.md) (the screens' content: challenges, the Sentinel Gauntlet, the quiz player, primers), [labs.md](./labs.md) (the lab screen), [summaries.md](./summaries.md) (the summary player), [look-and-motion.md](./look-and-motion.md) (theme, cards, keys, the opening scene, the rain), and the index [README.md](./README.md).

Main files: [`index.html`](../../index.html), [`js/app.js`](../../js/app.js), [`css/style.css`](../../css/style.css).

## Page width

- `main` is 960px wide, and 1200px from 1440px.
- The banner's `.header-inner` follows: 928px, then 1168px.
- Why: on big screens the cards, primer tiles and labs get room instead of sitting in half the screen.
- Reading text keeps its own 36em cap, so lines never get longer.

## Screens

- `index.html` contains every screen (home, start, question, results) as a `<section class="screen">`.
- Only one is shown at a time, using the `hidden` attribute.
- (The primer screen `section#primer-screen` is built by `js/primer.js`, see [quizzes-and-primers.md](./quizzes-and-primers.md); the lab screen `#lab-screen` is described in [labs.md](./labs.md).)

## Routing by the address hash (`js/app.js`)

`js/app.js` draws the front-page cards and **routes by the address hash**:

- `#<challenge-id>` opens that challenge's start screen (always fresh), passing `nextChallengeAfter(challenge)` as its Next:
  - the next card in order;
  - the last challenge leads to the Sentinel Gauntlet;
  - the Gauntlet leads to nothing.
- `#gauntlet` routes to the Sentinel Gauntlet (see [quizzes-and-primers.md](./quizzes-and-primers.md)).
- `#read-<id>` (or `#read-<id>/<key>`) opens that challenge's primer (`findReading`):
  - only a challenge with a `primer`;
  - an unknown key opens it at the top.
- `#lab-<id>` opens that lab on the `#lab-screen` (see [labs.md](./labs.md)).
- Anything else shows the front page.

Cards and "All challenges" are plain `<a href="#...">` links, so the browser Back button and shareable links work with no extra code.

### Coming back to the front page

- `showHome` focuses `#home-heading` on a first load, an unknown hash or any other arrival, which scrolls to the top.
- But when a front-page **challenge card, primer tile or lab card** opened the screen, coming back (browser Back, "← All challenges", "Back to all challenges") focuses that card's link instead, after `scrollIntoView({ block: "center", inline: "nearest" })` on its `li` (the inline part brings a primer tile into its sideways shelf on a phone). Why: on a phone the front page is about 5,000px long, and starting again at the top meant scrolling back past every card.
- How: a `click` listener on `#home-screen` (`setUpReturnLink`; Enter on a link also makes a click) keeps the link in `returnLink`, in memory only (nothing is saved). The welcome panel's own links aren't kept.
- `route()` forgets it when the address moves on to anything that isn't that link's screen (`stillOnReturnScreen`: the same hash, or the same primer with `/<key>`), for example the results screen's Next, or a primer's "Go to the quiz". `showHome` forgets it once used.
- A link inside something `hidden` is skipped (the level filter can't change while the card's screen is open, so this is only a safeguard). The level filter and the opening scene are untouched: Back is a hash change, not a reload.

## Headings

- Every screen's main title is its one `h1`: `#home-heading` (in the welcome panel), `#quiz-title` (start screen), `#question-prompt`, `#results-heading`, `#primer-title` and `#lab-title`. Screen readers list it as the page's heading, and it is what each screen focuses.
- The headings under it are `h2` (the front page's sections, "You'll learn", "Your answers", the recap, "Try it hands-on", "On this page", a primer's sections, the summary's title, a lab's parts) and `h3` under those (cards, primer columns, the summary's chapters and panels, the firewall's results table), so no level is skipped.
- They look as they did one level lower: the `:where(...)` rules after the base heading rule in `style.css` give them the browser's sizes and margins for that level, with no specificity, so each heading's own rules still win.

## Dependencies point one way

- `app.js` → `primer.js`
  - `primer.js` uses `showScreen` and `taughtKeyPoints`, and `playerBox`/`playerStart`/`playerStop` from `summary-player.js`;
  - `summary-player.js` uses `SUMMARIES` from `summaries.js` and the `sound*` functions from `sound.js`;
  - `sound.js` uses nothing;
  - `app.js`, `quiz.js` and the six lab files use `sound.js` too (the banner key; the quiz's answer and results sounds; the labs' result sounds).
- → `quiz.js` → `question-types.js` → `CHALLENGES`.
- `app.js`, `primer.js` and `quiz.js` → `glyphs.js` (which uses nothing).
- `quiz.js` also reads `LABS`, which loads before it, for "Try it hands-on".

### Script tag order

The script tag order in `index.html` must match:

1. `challenges.js`
2. each challenge file (in card order)
3. `gauntlet.js`
4. `sound.js` (before everything that uses it: the labs, the quiz, the summary player, `app.js`)
5. `labs.js` and each lab file (in card order)
6. `glyphs.js`
7. `pretend.js`
8. `question-types.js`
9. `quiz.js`
10. `summaries.js`
11. the 13 summary files in `js/summaries/` (card order)
12. `summary-player.js`
13. `primer.js`
14. `card-scenes.js`
15. `app.js`
16. `background.js` (independent)

## Scripts are plain `<script defer>` tags

- Scripts are plain `<script defer>` tags that share globals.
- Do not use ES modules, `fetch()` or `pushState` URLs:
  - the first two break when `index.html` is opened from disk;
  - `pushState` URLs 404 on GitHub Pages.

## Frames are refused (clickjacking)

- Why it is done in script: a meta CSP can't set `frame-ancestors` and GitHub Pages can't send `X-Frame-Options`.
- `setUpFrameGuard` in `app.js` (called last, after `route()`) checks `window.self !== window.top`. Inside a frame it:
  - adds `framed` to `<html>` (CSS hides the header, `main`, the opening and the rain);
  - shows the static `#framed-notice`: "CyberQuest opens in its own tab", a focused heading, and `#framed-link`, an orange key to `location.href` with `target="_blank" rel="noopener"`.
- This also stops schools embedding the site in their own pages. To allow that, delete the function and its call. (For site owners: [../human/site-owners.md](../human/site-owners.md).)

## Text goes on the page only with `textContent`

- Put text on the page only with `textContent` and `createElement`, never `innerHTML`. A security teaching site should model secure code.
- The Content Security Policy (a meta tag in `index.html`, since GitHub Pages can't send headers) enforces this with Trusted Types: `require-trusted-types-for 'script'; trusted-types 'none'`.
- Browsers that support it throw on `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` and the like, so a new feature that uses one breaks visibly instead of quietly adding a risk.
- Don't loosen the policy or add a Trusted Types policy to get around it.
- The CSP also blocks `style` attributes in markup, so custom properties are set by CSSOM (see [look-and-motion.md](./look-and-motion.md)).
