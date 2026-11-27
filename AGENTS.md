# AGENTS.md

Notes for AI coding assistants working on CyberQuest.

CyberQuest is a small static website, served by GitHub Pages, that teaches beginners basic cybersecurity through quizzes ("challenges"), short readings with animated summaries ("primers") and hands-on labs. The goal is understanding *and* excitement, so every answer is explained in plain language.

## Read this first

Before changing anything, read [docs/ai/README.md](docs/ai/README.md): it says which page covers which files. Then read [docs/ai/rules.md](docs/ai/rules.md) and the page for the area you are changing. The pages for people are in [docs/human/](docs/human/) if you want the overview first.

## Rules you must not break

- **Static only, no build step.** Plain HTML, CSS and vanilla JavaScript; no frameworks, bundlers, server code, database or secrets.
- **Plain `<script defer>` tags that share globals**, in the order `index.html` sets. No ES modules, no `fetch()`, no `pushState` URLs. Keep every path relative (the site is served from `/cyberquest/`).
- **Text on the page only through `textContent` and `createElement`.** Never `innerHTML` and friends: the content security policy uses Trusted Types and will throw. Never loosen the policy or add a Trusted Types policy. No `style` attributes in markup.
- **Colours only as tokens** from the `:root` block in `css/style.css`. Text a student reads is at least 14px.
- **Every quiz answer has a plain-language explanation**, and challenges mix the question types in `js/question-types.js`.
- **Every challenge and lab gets its own card scene and its own line-drawn icon.**
- **Defensive framing:** teach how attacks work conceptually so students can defend; no working exploit code or attack steps. Example addresses end in `.example`.
- **Content is plug-in data.** The quiz, primer and summary players, `app.js` and `sound.js` never name a challenge, lab or summary.
- **Motion never hides content**, everything works under reduced motion, and looping animation joins the Pause motion rule.
- **Nothing is saved or sent.** No browser storage, no network requests.

## Run and verify

Serve the repository root and open `http://localhost:8000`:

```bash
python -m http.server 8000
```

There are no automated tests. Verify by using the changed screens in the browser (a phone width and a desktop width), with no console errors, against the story's acceptance criteria.

## Keep the notes up to date

When you change a feature, update the matching page in `docs/ai/`, and the page in `docs/human/` if people would notice. `docs/`, `README.md` and this file are kept off the published website by `_config.yml`.
