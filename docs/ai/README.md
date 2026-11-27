# Notes for AI assistants: start here

These pages are the project's detailed working notes for AI coding assistants: every rule, convention and design decision, and the reasons for them. Reasons matter: most rules exist because something went wrong without them.

## How to read them

1. Read [rules.md](rules.md) first, every time.
2. Before changing a file, read the page for its area (table below). Pages are long because they are complete; you don't need the others.
3. The pages for people ([../human/](../human/)) are shorter overviews of the same site.

## Which page covers which files

| Files | Page |
|---|---|
| `index.html` (screens, script order, CSP, head tags), `js/app.js` (routing, front page, banner keys, frame guard) | [architecture.md](architecture.md), with the front page's look in [look-and-motion.md](look-and-motion.md) |
| `js/challenges.js`, `js/challenges/*.js`, `js/gauntlet.js`, `js/question-types.js`, `js/quiz.js`, `js/primer.js`, `js/pretend.js` | [quizzes-and-primers.md](quizzes-and-primers.md) |
| `js/labs.js`, `js/labs/*.js` | [labs.md](labs.md) |
| `js/summaries.js`, `js/summaries/*.js`, `js/summary-player.js`, `js/sound.js` | [summaries.md](summaries.md) |
| `css/style.css` (theme, keys, cards, motion), `js/card-scenes.js`, `js/glyphs.js`, `js/background.js`, `icon.svg` and the PNG icons, `fonts/` | [look-and-motion.md](look-and-motion.md) |
| `robots.txt`, `_config.yml`, deployment, the SPDD workflow, verification | [rules.md](rules.md) |

## Local only, not in the repository

The maintainer's computer has more than a clone does. If you work in a clone, these don't exist:

- `requirements/` (user stories) and `spdd/` (analyses, REASONS canvases, summary storyboards, and `spdd/tools/check-summary.py`, the summary checker);
- `samples/` (approved mockups, made before a feature is built and removed once it is; it may not exist at all);
- `.claude/` (slash commands for the SPDD workflow, preview server config);
- `CLAUDE.md` (a short pointer that loads `AGENTS.md`, this page and `rules.md`).

## Keep them up to date

When a feature changes, update its page here in the same change, and the matching page in `docs/human/` if people would notice. Never leave a rule only in a local file.
