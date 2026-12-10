# CyberQuest: an overview

**Who this is for:** anyone new to CyberQuest: a teacher deciding whether to use it, a contributor about to add something, or the person who looks after the site. It explains what the site is and how its pieces fit together, without assuming you know the code.

For the next steps, see [Adding content](./adding-content.md), [For site owners](./site-owners.md) and [Accessibility and security](./accessibility-and-security.md).

## What CyberQuest is

CyberQuest is a small website that teaches beginners the basics of cybersecurity. The site calls its students **Sentinels** (guards who keep watch). The aim is that they understand a concept *and* want to learn more, so every answer comes with a short, plain-language explanation of why it is right.

It has four kinds of content:

- **Challenges.** Short quizzes on one topic each, such as spotting phishing emails, strong passwords or reading logs. There are 13, sorted into three levels: 5 Beginner, 4 Intermediate and 4 Advanced. There are 7 kinds of question, and each challenge mixes several of them: pick one answer, select all that apply, put in order, click the red flag (in an example email), spot the line (in a piece of evidence such as code or a log), sort into groups, and flip the switches (on a made-up settings panel).
- **The Sentinel Gauntlet.** A mixed review round of 10 questions, each from a different challenge, drawn fresh every time it is played and ordered from Beginner to Advanced. Each round has at least 3 questions that aren't pick one, and its recap links to every challenge it drew from.
- **Primers.** Every challenge has a primer: a short reading page about its topic, with one section per lesson the quiz teaches. Each primer opens with an **animated summary**, a silent recap with captions that plays like a short video, with Play/Pause at the bottom left, a big Play in the middle whenever it is stopped, and a click on the picture to play or pause (most run a little over a minute and a half, 93 to 103 seconds; the shortest, the CIA Triad's, is 77 seconds). It has chapters, a transcript to read instead, one "Your turn" question part-way through, and optional sound effects that are off until a student turns them on. On a laptop or tablet the summary can also be shown Large or full screen.
- **Labs.** 6 hands-on tools: the Password Strength Lab, the Web Address Inspector, the Secret Code Playground, What Can the Café Wi-Fi See?, the Firewall Rule Builder and the Sign-In Log Hunt. Six challenges point to the labs that go with them on their results screen.

## How it runs

CyberQuest is a **static site**: a set of plain HTML, CSS and JavaScript files that the browser runs as they are. There is:

- **no build step** (nothing has to be compiled or bundled before the files work);
- **no server-side code** and no database;
- **nothing saved or sent.** Answers, scores and anything typed into a lab stay in the browser tab and are gone after a reload. The site uses no cookies or browser storage.

It is published with GitHub Pages, which simply serves the files. To try it on your own computer, open a terminal in the project folder and start Python's built-in web server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in a browser. Opening `index.html` straight from disk may work too, but a local server is the reliable way.

## One page, many screens

The whole site is one page, [`index.html`](../../index.html). It contains every screen (the front page, a challenge's start screen, the question screen, the results, a primer and a lab) and shows only one at a time.

Which screen you see depends on the part of the address after the `#` (called the *hash*):

| Address ends in | Shows |
|---|---|
| nothing, or anything unknown | the front page |
| `#spot-the-phish` (any challenge's id) | that challenge's start screen |
| `#gauntlet` | the Sentinel Gauntlet |
| `#read-spot-the-phish` | that challenge's primer (add `/<key point>` to jump to a section) |
| `#lab-password-strength` (any lab's id) | that lab |

Because these are ordinary links, the browser's Back button works and any screen can be shared as a link. The code that reads the hash is `route()` in [`js/app.js`](../../js/app.js).

## The pieces

| Folder or file | What it holds |
|---|---|
| [`index.html`](../../index.html) | every screen, the security settings and the list of scripts |
| [`css/style.css`](../../css/style.css) | the whole look: colours, layout and animations |
| [`fonts/`](../../fonts/) | the site's own fonts and their licences |
| [`js/challenges.js`](../../js/challenges.js) and [`js/challenges/`](../../js/challenges/) | the empty challenge list (with the challenge format explained at the top), then one file per challenge |
| [`js/gauntlet.js`](../../js/gauntlet.js) | the Sentinel Gauntlet's mixed round |
| [`js/labs.js`](../../js/labs.js) and [`js/labs/`](../../js/labs/) | the empty lab list (with the lab format), then one file per lab |
| [`js/question-types.js`](../../js/question-types.js) | how each of the 7 question types is drawn and marked |
| [`js/quiz.js`](../../js/quiz.js) | the quiz player: plays any challenge and shows the results |
| [`js/primer.js`](../../js/primer.js) | builds a primer page |
| [`js/summaries.js`](../../js/summaries.js) and [`js/summaries/`](../../js/summaries/) | the animated summary format and shared drawing helpers, then one file per summary (13) |
| [`js/summary-player.js`](../../js/summary-player.js) | plays any animated summary |
| [`js/sound.js`](../../js/sound.js) | the site's optional sound effects (summaries, quizzes and labs), made in code (no sound files) |
| [`js/glyphs.js`](../../js/glyphs.js) | the line-drawing icons |
| [`js/card-scenes.js`](../../js/card-scenes.js) | the small moving pictures on the front-page cards |
| [`js/pretend.js`](../../js/pretend.js) | explains the made-up `.example` web addresses where students meet them |
| [`js/app.js`](../../js/app.js) | the front page and the `#` routing |
| [`js/background.js`](../../js/background.js) | the "digital rain" drawn behind the site |
| `robots.txt`, `icon.svg` and the two PNG icons | the request to bots, and the site's icon |
| [`docs/`](../README.md) | this documentation (kept off the published website) |

## Plug-in content

Content is kept apart from the code that shows it:

- **Each challenge file is data only.** It describes the challenge (title, level, questions, explanations, key points, primer) and adds itself to the list with `CHALLENGES.push({ ... })`. It contains no logic.
- **The players never name a challenge.** The quiz player, primer page and summary player play whatever they are given. The front page builds a card for every challenge in the list.

So adding a challenge means adding one file and one line in `index.html` (plus its own card picture and icon), and nothing in `quiz.js` or `app.js` changes. Labs work the same way, except that a lab carries its own small piece of logic, a `setup` function that builds the tool. The formats are explained in comments at the top of [`js/challenges.js`](../../js/challenges.js), [`js/labs.js`](../../js/labs.js) and [`js/summaries.js`](../../js/summaries.js); [Adding content](./adding-content.md) walks through it.

## Script order matters

The scripts are plain `<script defer>` tags at the bottom of `index.html`. They don't import each other; instead they share names (such as the `CHALLENGES` list) in one space, so a file can only use what an earlier file has already set up. That is why the order is fixed:

1. `challenges.js`, then each challenge file (their order is the order of the cards)
2. `gauntlet.js`, then `sound.js` (the labs, quiz and summaries all use it)
3. `labs.js`, then each lab file (in card order)
4. `glyphs.js`, `pretend.js`, `question-types.js`, `quiz.js`
5. `summaries.js`, then the 13 summary files (in card order)
6. `summary-player.js`, `primer.js`, `card-scenes.js`, `app.js`
7. `background.js` last (nothing depends on it)

The site deliberately avoids JavaScript modules and loading files with `fetch()`, because both break when `index.html` is opened straight from disk.

## Look and feel in brief

- **One dark theme, styled like a computer terminal:** a warm near-black background with orange for actions, peach for links, amber for evidence and hot pink for Advanced. Every colour is a named setting (a *token*) at the top of `css/style.css`. There is no light mode.
- **Readable fonts**, stored in `fonts/`: Atkinson Hyperlegible Next for text, Space Grotesk for headings and Atkinson Hyperlegible Mono for evidence and lab text. Text students read is at least 14px.
- **Cards like sci-fi console panels**, with cut corners and an orange top line. Each challenge and lab card has its own small moving picture (a *scene*), such as envelopes swimming past a phishing hook, and its own line-drawn icon.
- **Buttons drawn as keys** that press in when clicked.
- **Gentle motion:** a short opening animation, the digital rain behind everything and the moving card pictures. A **Pause motion** button in the banner stops the looping animations, and students whose device asks for reduced motion get still pictures throughout. See [Accessibility and security](./accessibility-and-security.md) for why.
