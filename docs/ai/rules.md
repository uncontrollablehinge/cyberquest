# Rules for AI coding assistants

## What this page covers

This page holds the rules that apply to every change in CyberQuest: what the project is for, its guiding principles, how to run it, how it is deployed, how new features are built (SPDD), how a change is verified, and short statements of the cross-cutting rules (security policy, scripts, colours, text size, motion, the generic players). Each cross-cutting rule links to the page with its full detail. Read this page first, then only the page for the area you are changing:

- [README.md](./README.md): how to use these notes, which page covers which files, and what is local only.
- [architecture.md](./architecture.md): screens, routing, scripts and their order, dependencies, page width, frames.
- [quizzes-and-primers.md](./quizzes-and-primers.md): challenges, the Sentinel Gauntlet, question types, the quiz player, primers, pretend addresses, example emails.
- [labs.md](./labs.md): the lab format and the five labs.
- [summaries.md](./summaries.md): animated summaries, the player, openings, pauses, effects, sound, the checker.
- [look-and-motion.md](./look-and-motion.md): theme, fonts, keys, cards, scenes, icons, the welcome panel, banner, opening scene, rain, rows, motion.

For the plain-language versions written for people, see [../human/overview.md](../human/overview.md) and the other pages in [../human/](../human/).

## Project purpose

CyberQuest is a small static website, hosted on GitHub Pages, that teaches young, budding cybersecurity students basic cybersecurity concepts. The goal is education *and* excitement: students should come away understanding a concept and wanting to learn more.

## Guiding principles

### Simple, explainable code

- A student or teacher should be able to open any file and follow what it does.
- Prefer plain HTML, CSS and vanilla JavaScript over frameworks, bundlers or clever abstractions.
- If a feature needs a library or build step, question whether it is worth it.

### Static only

- GitHub Pages serves files as-is: no server-side code, no database, no secrets.
- Everything runs in the browser.

### Explanations matter as much as answers

- Every quiz question should come with a short reason for why the correct answer is right (and, where useful, why a tempting wrong answer is wrong).
- Keep it simple but informative: plain language, define jargon the first time it appears, and use relatable real-world examples (phishing emails, weak passwords, public Wi-Fi, etc.).

### Vary the question types

- When writing or extending a challenge, mix the kinds of question instead of using pick-one-answer every time.
- The types are in [`js/question-types.js`](../../js/question-types.js): pick one answer, select all that apply, put in order, click the red flag, spot the line, sort into groups, flip the settings switches.
- Also vary the clues: example emails, evidence boxes, plain questions.
- A quiz that asks the same kind of question over and over gets boring, so choose the type that best fits what each question teaches. Detail: [quizzes-and-primers.md](./quizzes-and-primers.md).

### Every challenge gets its own card scene (and its own icon)

- When adding a challenge (or a lab), also give its front-page card its own small moving picture that shows what the topic is about, as every existing card has (for example, envelopes swimming past a phishing hook, or a firewall stopping a red packet).
- Don't reuse another card's scene.
- Add:
  1. a drawer to `CARD_SCENES` in [`js/card-scenes.js`](../../js/card-scenes.js);
  2. its CSS block in [`css/style.css`](../../css/style.css) (after the other scene blocks);
  3. the `scene` line in the challenge file;

  following the scene rules in [look-and-motion.md](./look-and-motion.md) ("Cards can show a scene").
- It also gets its own icon: a line drawing added to `GLYPHS` in [`js/glyphs.js`](../../js/glyphs.js) and named by its `icon` field (see "Icons are line drawings" in [look-and-motion.md](./look-and-motion.md)). Don't reuse another item's drawing.

### Tone: encouraging and curious

- Write for beginners. Avoid fear-mongering or talking down; frame security as a fun puzzle and a career worth exploring.
- The site calls its students **Sentinels** (guards who keep watch), always with a capital S.
- Use it only for the reader, and only where the site greets or celebrates them:
  - the welcome card (which explains the word);
  - the results heading "Your results, Sentinel";
  - the Sentinel Gauntlet's name;
  - a few perfect-score messages where it reads naturally (the Gauntlet's included).
- Everywhere else, speak to the reader as "you".
- Never use it for characters in scenarios ("a student" in school stories, the Student role, "Hi student," in a phishing email) or for real job titles (defenders, security analysts, developers).
- Topic-flavoured result roles like "malware detective" or "code reviewer" stay as they are.

### Defensive and ethical framing

- Teach how attacks work at a conceptual level so students can recognise and defend against them.
- Do not include working exploit code, real malicious payloads, or step-by-step instructions for attacking systems the student does not own.

## Cross-cutting rules (in brief)

These apply everywhere. Each links to the page with the full detail.

- **Text goes on the page only with `textContent` and `createElement`, never `innerHTML`.** A security teaching site should model secure code. The Content Security Policy (a meta tag in [`index.html`](../../index.html), since GitHub Pages can't send headers) enforces this with Trusted Types (`require-trusted-types-for 'script'; trusted-types 'none'`): browsers that support it throw on `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` and the like, so a new feature that uses one breaks visibly instead of quietly adding a risk. Don't loosen the policy or add a Trusted Types policy to get around it. The CSP also blocks `style` attributes in markup (set custom properties through the CSSOM) and fonts from other servers. See [architecture.md](./architecture.md) and [look-and-motion.md](./look-and-motion.md).
- **Scripts are plain `<script defer>` tags that share globals.** Do not use ES modules, `fetch()` or `pushState` URLs: the first two break when `index.html` is opened from disk, and `pushState` URLs 404 on GitHub Pages. Script order in `index.html` matters. See [architecture.md](./architecture.md).
- **Colours only as tokens.** Every colour is a CSS token in the single `:root` block at the top of [`css/style.css`](../../css/style.css); never hard-code a colour in a rule. There is no light mode or theme switch, and the site uses no browser storage. See [look-and-motion.md](./look-and-motion.md).
- **Text a student reads is at least 14px (0.875rem).** Only `aria-hidden` decoration in a fixed-size box or a pretend app's frame goes smaller. See [look-and-motion.md](./look-and-motion.md).
- **Motion never hides content.** Animations change only opacity and position, so content is in the page (readable by screen readers, and clickable) from the start; anything that loops for ever joins the Pause motion rule (unless it is inside `.card-scene`); reduced motion switches animations off. See [look-and-motion.md](./look-and-motion.md) ("Motion is CSS-first and never hides anything").
- **Players never name a challenge.** Challenges, labs and summaries are plug-in content. [`js/quiz.js`](../../js/quiz.js), [`js/app.js`](../../js/app.js), [`js/primer.js`](../../js/primer.js) and [`js/summary-player.js`](../../js/summary-player.js) play whatever they are given; adding a challenge means a new file plus one `<script>` tag (and its scene and icon), never an edit to `quiz.js` or `app.js`. See [quizzes-and-primers.md](./quizzes-and-primers.md), [labs.md](./labs.md) and [summaries.md](./summaries.md).
- **Example addresses end in `.example`** and example links are never real links. See [quizzes-and-primers.md](./quizzes-and-primers.md).

## Keep the docs up to date

- When a feature changes, update the matching `docs/ai/` page (see the file-to-page table in [README.md](./README.md)).
- If people would notice the change (a contributor, a teacher, the site owner), also update the matching page in [`docs/human/`](../human/).
- Data formats live in the code's own top comments (for example [`js/challenges.js`](../../js/challenges.js), [`js/labs.js`](../../js/labs.js), [`js/summaries.js`](../../js/summaries.js)); keep those current and link to them rather than copying them.

## Development

- There is no build step.
- To preview locally, serve the repository root with any static file server and open `http://localhost:8000`, for example:

  ```bash
  python -m http.server 8000
  ```

- Opening `index.html` directly from disk may work, but some browsers block `fetch()` of local files, so prefer a local server if quiz content is loaded from separate data files.

## Deployment

### GitHub Pages

- The site is deployed with GitHub Pages from the `main` branch.
- Keep all paths **relative** (e.g. `css/style.css`, not `/css/style.css`) because project sites are served from a sub-path (`https://<user>.github.io/cyberquest/`).

### What is kept off the website

- GitHub Pages runs the repository through Jekyll before publishing it. The root [`_config.yml`](../../_config.yml) `exclude` list keeps `docs`, `README.md`, `AGENTS.md`, `_config.yml` and `.gitignore` off the published site, so students only ever see the site itself.
- Don't add a `.nojekyll` file: it switches Jekyll off, and these files would be published again.
- How to confirm it, and the stronger alternative (a GitHub Actions deploy of only the site's files), are in [../human/site-owners.md](../human/site-owners.md).

### Not indexed

The site asks not to be indexed, in two ways:

- `<meta name="robots" content="noindex, nofollow, noarchive, noimageindex">` in `index.html`'s `<head>` (works on any host).
- [`robots.txt`](../../robots.txt) at the root, which:
  - lets the main search engines in (so they can read that noindex; blocking them would hide it);
  - lets link-preview bots in (the Open Graph tags);
  - disallows every other bot (AI training crawlers, scrapers).

Why this is limited:

- Bots only read `robots.txt` at a domain's root, so it does nothing under `/cyberquest/` and only takes effect on a custom domain.
- Both are requests: GitHub Pages can't block bots that ignore them, so keep nothing on the site that would matter if it were scraped.

## Building features (SPDD)

New features follow Structured Prompt-Driven Development, using the slash commands in `.claude/commands/` (local, not in the repository). `/spdd-feature` runs the whole chain:

`/spdd-story` → `/spdd-analysis` → `/spdd-reasons-canvas` → (user approves canvas) → `/spdd-generate` → verify → `/spdd-sync`

- Each phase writes the next phase's input:
  1. `requirements/` (stories) (local, not in the repository);
  2. then `spdd/analysis/` (local, not in the repository);
  3. then `spdd/prompt/` (the REASONS Canvas, which is the source of truth for the design) (local, not in the repository).
- If the design needs to change, use `/spdd-prompt-update` on the canvas and regenerate.
- If code was changed by hand, run `/spdd-sync` to bring the canvas back in line.
- `/spdd-api-test` only applies to HTTP APIs, so this static site normally skips it.
- In a fresh clone none of these folders or commands exist; work from the request and these notes instead, and keep `docs/ai/` current (see "Keep the docs up to date").

## Verifying a change

There are no automated tests. Verify by playing through the quiz in the browser against the story's acceptance criteria (stories are in `requirements/`, local, not in the repository; in a fresh clone, check against the request instead).
