# Adding content

**Who this is for:** teachers and contributors who want to add a challenge, a lab, a primer or an animated summary. You don't need to know a framework: everything is plain HTML, CSS and JavaScript, and there is no build step. New to the site? Read the [overview](./overview.md) first.

Each kind of content has a **format**: the list of fields a file must fill in. The formats are written as a comment at the top of the code file named in each section. This page tells you what to do and why; the code comment is the exact, up-to-date reference.

## House rules

These apply to everything you add.

- **An explanation for every answer.** Every question needs a short `explanation` (1–3 plain sentences) saying why the right answer is right. Where it helps, say why a tempting wrong answer is wrong. Explain any jargon (a specialist word) the first time it appears.
- **Mix the question types.** There are seven: pick one, select all that apply, put in order, click the red flag, spot the line, sort into groups, and flip the switches (see [`js/question-types.js`](../../js/question-types.js)). Choose the one that fits what each question teaches, so a quiz doesn't ask the same kind of question over and over.
- **Its own scene and icon.** Every challenge and lab has its own small moving picture on its front-page card and its own line-drawing icon. Never reuse another's.
- **Made-up examples with `.example` addresses.** Every name, email and web address is invented and ends in `.example`, an ending reserved for teaching that no real website can ever use. The pages explain this ending by themselves (see [`js/pretend.js`](../../js/pretend.js)), so you don't need to add anything. Links in example emails never go anywhere.
- **Defensive framing.** Explain how an attack works well enough to recognise and stop it. Never include working attack code, real malicious content or step-by-step instructions for attacking a system.
- **Tone.** Encouraging and curious, never scary or talking down. The site calls its students **Sentinels** (with a capital S), but only where it greets or celebrates them, such as some perfect-score messages. Everywhere else, write "you". Never call characters in a story "Sentinels".
- **Readable, safe code.** Text a student reads is at least 14px. Put text on the page only with `textContent` and `createElement`, never `innerHTML`: the site's security policy blocks it, and a security site should model secure code.

## A challenge

A challenge is a quiz with a front-page card. The site has 13, in [`js/challenges/`](../../js/challenges/).

1. **Copy an existing file.** Copy [`js/challenges/spot-the-phish.js`](../../js/challenges/spot-the-phish.js) to `js/challenges/<your-id>.js` (the id is lowercase letters and hyphens) and change it. The file is data only: it adds one entry to the `CHALLENGES` list. The full format is at the top of [`js/challenges.js`](../../js/challenges.js).
2. **Add its script tag.** In [`index.html`](../../index.html), add `<script src="js/challenges/<your-id>.js" defer></script>` with the other challenge scripts, before `js/gauntlet.js`. The order of these tags is the order of the cards.
3. **Write the content.** A title, a one-line summary, a level (Beginner, Intermediate or Advanced), an intro, and:
   - **key points**: the lessons it teaches, each with a name and a tip, listed in the recap at the end;
   - **questions**: each with its type (pick one unless you say otherwise), its answer, the key points it teaches and its explanation. A question can start with a short story (`scenario`), an example email or an evidence box (a clue shown as plain text);
   - **result messages** for different scores.
4. **Give it a card scene.** Add a drawing function to `CARD_SCENES` in [`js/card-scenes.js`](../../js/card-scenes.js), its animation in [`css/style.css`](../../css/style.css) (after the other scene blocks), and name it in your file's `scene` field. Copy an existing scene's pattern.
5. **Give it an icon.** Add a line drawing to `GLYPHS` in [`js/glyphs.js`](../../js/glyphs.js) (strokes on a 24 x 24 grid; the format is at the top of the file) and name it in the `icon` field.
6. **Optional extras:** `labs` (the labs that go with it, offered on its results screen as "Try it hands-on"), a `primer` and, inside the primer, a `summary`. See below.

You never edit `js/quiz.js` or `js/app.js` for a new challenge. The front page, the level filter's counts and the Sentinel Gauntlet (a mixed round of 10 questions drawn from different challenges) pick it up by themselves. If a question only makes sense inside its own quiz, mark it `gauntlet: false` so the Gauntlet never draws it.

## A lab

A lab is a hands-on tool, such as the Password Strength Lab. The site has 5, in [`js/labs/`](../../js/labs/). Unlike a challenge, a lab carries its own small piece of code.

1. Copy [`js/labs/password-strength.js`](../../js/labs/password-strength.js) to `js/labs/<your-id>.js`. The format is at the top of [`js/labs.js`](../../js/labs.js).
2. In [`index.html`](../../index.html), add its script tag after `js/labs.js` and the other lab scripts, before `js/glyphs.js`. Tag order is card order.
3. Write `setup(container)`, a function that builds the tool inside the box it is given and nowhere else. It must **never send, fetch or save** anything a student types: everything stays in their browser.
4. Give it its own card scene and icon, as for a challenge.
5. Link it from challenges by adding its id to their `labs` field. Its card then shows "Goes with" and the names of those challenges, and their results screens offer it. The lab opens at `index.html#lab-<your-id>`.

## A primer

A primer is a short reading page about a challenge's topic. Every challenge has one today. It lives in the challenge's `primer` field (the format is in [`js/challenges.js`](../../js/challenges.js)):

- a heading and an opening section;
- one section per key point, titled by the key point's name, with an optional example box.

The primer opens at `index.html#read-<challenge-id>`, from the start screen's "Read the primer first" and from a tile in the front page's Primers list, which appears by itself. When a student misses a question, the results screen links to that point's section.

Writing tips:

- **Add to each key point's tip; don't repeat it.**
- **Never give away a quiz answer.** Use new made-up examples.
- **Keep it short:** the current primers use about 85–110 words a section, in 1–3 paragraphs.

## An animated summary

An animated summary is a short silent "video" at the top of a primer: a moving picture with captions, chapters and a transcript (the words written out). Every primer has one. Each runs 70–95 seconds, plus a 6.5–7.5-second opening scene. Nothing moves until a student presses Play.

This is the hardest content to add. The picture is built in code, and every part needs a place in two layouts: wide (for laptops) and tall (for phones held upright). Budget time for it, and **copy an existing summary as your model**: [`js/summaries/triad.js`](../../js/summaries/triad.js) is the shortest.

1. Create `js/summaries/<name>.js`. The format, the drawing helpers and the shared icons are at the top of [`js/summaries.js`](../../js/summaries.js); [`js/summary-player.js`](../../js/summary-player.js) plays it.
2. In [`index.html`](../../index.html), add its script tag after `js/summaries.js` with the other summaries (in card order), before `js/summary-player.js`.
3. Name it in the primer's `summary` field.
4. Optional extras, which every current summary uses:
   - an **opening**: a few seconds that ask "Would you…?" and show what happens;
   - one **"Your turn" pause**: a question about a new example (never one from the quiz), with 2–3 answers and a why;
   - **effects**: a flash and a shake when an attack lands, a green flash at the all-clear, and zooms onto the detail being read.
5. **Sound cues (optional).** A summary can list `sounds`: when to play each one, named from `SOUND_EFFECTS` in [`js/sound.js`](../../js/sound.js). Sound is off until a student turns it on, so a cue may only mark something the picture already shows at that moment (a part popping in, a line being drawn). A sound must never tell anything the picture and captions don't. The player adds the shared sounds (attacks, the all-clear, zooms, the pause and the end) for you.

If a summary has a mistake that stops it drawing, it is left out and the primer still reads.

## Check your work

There are no automated tests, so check by hand:

1. **Serve the site locally:** run `python -m http.server 8000` in the repository's folder and open `http://localhost:8000`.
2. **Play it through.** Answer every question, both right and wrong. Read each explanation. Check the results screen, its recap and any "Try it hands-on" labs. Try your card, your primer and your summary from start to end.
3. **Check a phone width.** Use your browser's device view at about 375 pixels wide: nothing should spill sideways and every text should be readable.
4. **Check reduced motion.** Turn on your system's "reduce motion" setting (or emulate it in the browser's developer tools). Everything should still show, just without moving; summaries show still pictures by chapter.
5. **Check the console.** Open the browser's developer tools (F12) and look for red errors.

The maintainer also has a summary checker and design notes that are kept on their own computer (local, not in the repository), so a fresh copy won't have them.
