# Quizzes and primers

## What this page covers

This page covers the quiz side of CyberQuest: how challenges plug in as data, the Sentinel Gauntlet (the mixed review round), the quiz player in `js/quiz.js` and the question types in `js/question-types.js`, the panel, status bar, feedback card, start screen and results screen, primers (the optional reading pages, including the front page's Primers board) and the rules for example emails and pretend `.example` addresses. Read it before changing any challenge file, `js/challenges.js`, `js/gauntlet.js`, `js/question-types.js`, `js/quiz.js`, `js/primer.js` or `js/pretend.js`.

Related pages:
- [README.md](./README.md): how to read these notes and which page covers which files.
- [rules.md](./rules.md): the project's rules (explanations for every answer, varied question types, tone, defensive framing).
- [architecture.md](./architecture.md): screens, routing by the address hash, script order and dependencies.
- [labs.md](./labs.md): the labs that "Try it hands-on" offers.
- [summaries.md](./summaries.md): the animated summary at the top of each primer.
- [look-and-motion.md](./look-and-motion.md): the theme, keys, cards and their scenes, icons, rows and motion.

## Challenges are plug-in content

- [`js/challenges.js`](../../js/challenges.js) creates the empty `CHALLENGES` list. Its top comment documents the challenge format and how to add one.
- Each `js/challenges/<id>.js` is **data only** and adds itself with `CHALLENGES.push({...})`.
- Adding a challenge means adding a new file plus one `<script>` tag (in card order; see [architecture.md](./architecture.md)), and giving it its own card scene and icon (see "Every challenge gets its own card scene" in [rules.md](./rules.md) and the scene and icon sections of [look-and-motion.md](./look-and-motion.md)).
- **Never edit `quiz.js` or `app.js` to add a challenge.**

## The Sentinel Gauntlet

[`js/gauntlet.js`](../../js/gauntlet.js), loaded after the challenge files, is a mixed review round.

- `GAUNTLET` is shaped like a challenge but is **not** in `CHALLENGES`, so the welcome count stays honest and it never draws from itself.
- It has `questionCount` instead of `questions`, and a `drawQuestions()` that runs at every Start and Try again:
  - challenges take turns giving one random question (10 from 10 different challenges; with fewer challenges they share evenly, never repeating);
  - each is a shallow copy with a `source` field naming its challenge;
  - most questions are pick one, so a round is redrawn (up to `GAUNTLET_TRIES`, 20) until at least `GAUNTLET_MIN_VARIETY` (3) of the 10 are another type (`gauntletVariety`), keeping the most varied draw if none is; without this about 5% of rounds had at most one other type, with it none of 3,000 test draws fell short;
  - the draw is then sorted Beginner → Intermediate → Advanced.
- A question with `gauntlet: false` (Spot the Bug's "in this quiz" one) is never drawn.
- `quiz.js` plays `state.questions`: a fresh draw when the challenge has `drawQuestions`, otherwise its own questions.
- For a question with a `source`, `quiz.js` shows `#question-source` in the question header: "From the challenge:" (visually hidden), then the icon and title. In a normal challenge it shows the challenge itself, without that intro. Don't use "From:", which emails use.
- `quiz.js` looks up each question's key points in its own challenge.
- A mixed round's recap is one `.key-point-group` per challenge, in play order, each headed by a link (`#<id>`, in `--link`) to that challenge, so "Try the challenges in the recap below" is one press away; its "Your answers" rows name each question's challenge; it has no Next link.
- `app.js` names the feature (never any challenge): its card goes last in the challenge list (`ul#challenge-list`), filling the rest of its row (see "Rows stay complete" in [look-and-motion.md](./look-and-motion.md)), with a "Mixed" outlined badge, and `#gauntlet` routes to it.
- Its scene is `CARD_SCENES.gauntlet`; its icon is `shuffle-shield` (the banner's shield).
- It never has a primer, so its start screen never shows "Read the primer first", and it shows no "Try it hands-on" box.

## The quiz player (`js/quiz.js`)

[`js/quiz.js`](../../js/quiz.js) is the **quiz player**. It plays whatever challenge `openChallenge(challenge)` gives it and **must never name a specific challenge**.

### State

- One `state` object (`challenge`, `currentIndex`, `score`, `answered`, `countUpTimer`) holds everything that changes.
- Also on `state`: `state.questions` (see the Gauntlet), `state.results` (reset on every start, used by the pips and "Your answers"), `state.next` (see "Next link") and `state.pretendNoted` (see "Pretend addresses").

### Question fields

- Questions may omit `email`.
- A question may add an optional `evidence` (`{ label, lines }`), shown as plain text between the question and its answer options.
- A question that tells a story first has it in an optional `scenario`, and `prompt` is then just the question (93 of the 104 questions do).
- `renderQuestion` builds `h1#question-prompt` from a `span.question-scenario` (normal text) and a `span.question-ask` (bold, with an orange line on its left), so the focused heading reads both.
- "Your answers" shows the story (`p.answer-scenario`, small and `--muted`) above `prompt`, so a short question like "Is it?" still makes sense there.

### Question types (`js/question-types.js`)

Question types live in [`js/question-types.js`](../../js/question-types.js) as entries of `QUESTION_TYPES`. Use a mix of them (see [rules.md](./rules.md)).

- **`QUESTION_TYPES.choice`** (the default): pick one answer.
- **`.multi`**: tick boxes, then Check. Check is disabled until a box is ticked (and again if all are unticked), as for spot the line, so an early press can't mark it wrong with nothing chosen.
- **`.order`**: steps moved with ↑/↓ buttons, then Check. An order question never starts solved.
  - Under 400px a step is a grid: the text spans two rows on the left and ↑ sits over ↓ in a 44px column (8px apart, room for a switched-off key's 5px drop), so at 320px the text has about 174px instead of 120px.
- **Missed right answers** (select all, and spot the line with several right lines): a right answer the student didn't pick gets `.correct.missed` and a `span.missed-tag` "Missed" chip (14px, outlined in its own colour, `missedTag`) instead of ✓, plus visually hidden words (", a right answer you didn't tick:" / ", a right line you didn't pick"). A missed tick row's border is dashed (a missed line was already dashed). Picked right answers keep ✓. A one-line spot the line question marks its right line ✓ whether picked or not, as pick one does.
- **`.hotspot`**: click the part of an example email that gives it away. Parts are buttons, never real links.
- **`.line`**: click the line of an evidence box that gives it away.
  - `correctLines` with one entry answers on a click; with several, the lines toggle `aria-pressed` and Check marks them all-or-nothing.
  - The first `headerLines` lines and blank lines can't be picked.
  - Lines are never shuffled, and ✓/✗ go at the end of the line so columns stay lined up.
- **Clickable email parts and evidence lines** (hotspot and line) show a dashed `--part-outline` at rest (3:1 contrast), so touch screens with no hover show what can be clicked, and the hint says so instead of repeating the question. After answering, only right and wrong ones keep an outline.
- **`.sort`**: sort items into groups.
  - Each item is a `<fieldset>` whose `<legend>` is the item, with one radio per group drawn as a key. Never dragging.
  - Each item's right `group` is written by index. Items are shuffled unless `keepOrder`; groups never are.
  - Check with an unsorted item marks nothing and says how many are left. Otherwise marking is all-or-nothing, and wrong items show "Right group: …".
  - It is a table at every width:
    - an `aria-hidden` `.sort-heads` row names the groups once: sticky at the top while the items scroll, `--card` behind it, a 1px `--border` line under it, 14px (13px under 360px, so "Confidentiality" doesn't touch "Integrity"). Each heading is a centred flex box, so a long single word is never split but runs evenly into the gap;
    - each fieldset is a grid row with the same columns (`.sort-choices` is `display: contents`, and the floated legend is an ordinary grid item), whose keys' `.sort-choice-name` is visually hidden, with "Right group" spanning the row.
  - Under 600px the columns are `repeat(var(--groups), minmax(0, 1fr))` with an 8px gap, and the legend spans the row above the keys. The heads' 14px side padding is the item's 2px border plus 12px padding, so change them together.
  - From 600px the columns are `minmax(0, 1fr) repeat(var(--groups), 7rem)` (7rem fits "Confidentiality"), with the legend first.
  - `--groups` is set by CSSOM (the CSP only blocks `style` attributes in markup).
  - `.sort-item input` has `scroll-margin-top: 10rem`, so a key focused with Tab never hides under the sticky heads.
  - This took CIA Triad Q1 at 375px from about 2,060 to 1,395px.
  - The group keys (`.sort-choice`) share the `.lab-choice` radio-key rules (see "Buttons are drawn as keys" in [look-and-motion.md](./look-and-motion.md)).
- **`.switches`**: a made-up settings panel.
  - A `<fieldset>` titled by `panelTitle`, with 4–6 `settings` of `{ name, startsOn, safeOn }`.
  - Each setting is a native `<input type="checkbox" role="switch">` in a label row, with the word On/Off beside it, `aria-hidden` because the switch announces on/off.
  - The student flips them, then Check, which is always enabled.
  - All-or-nothing, so a setting that starts safe must be left alone.
  - Reveal marks every row ✓, or ✗ with "should be On/Off".
  - Settings are never shuffled.
  - Under 400px a row wraps: the name takes the whole first line and On/Off with the switch sit under it on the right (`.options .switch-row` only, so the café lab's VPN switch keeps its row).

Evidence lines have a **hanging indent**: `evidenceIndent(row, line)` (in `question-types.js`, used by `quiz.js`, the line type and `primer.js`) sets `--lead` (the line's leading spaces) by CSSOM, and CSS gives `.evidence-line`/`.evidence-row` `padding-left: var(--hang)` with `text-indent: calc(-1 * var(--hang))`, where `--hang` is `lead + 2` characters, at most 8ch. So a line that wraps on a phone carries on further in than its own start and never looks like two lines, and a deeply indented line still has room at 320px. Spot the line rows add `--hang` to their own padding. `evidenceIndent` also turns the leading spaces into non-breaking spaces (in the row's first text node), so `pre-wrap` can't break right after them and show a blank row with the code under it (Spot the Bug's line lined up under a bracket did at 320px).

How the types plug in:
- Each type has `render(question, box, answer)`, `isCorrect`, `reveal` and `rightAnswer`. A type may also set `label` (shown as a chip), `showsAnswer`, `drawsEmail: true` or `drawsEvidence: true`.
- `quiz.js` looks one up with `questionType(question)`, and every type answers through `submitAnswer(response)`, so the player stays generic.
- If a type sets `drawsEmail: true` or `drawsEvidence: true`, the player hides the normal email card or evidence box, so only the type's clickable copy shows. Both share `evidenceLineGap`.
- **To add a type, add one entry to `QUESTION_TYPES`.**

Shuffling and marking:
- Options are shuffled each time a question is shown, unless `keepOrder: true`, or there are only two (like Phishing/Safe), so a habitual click never lands on the wrong one.
- Every option or step carries its written index (`data-index` or a checkbox `value`), and marking uses that, never position on screen.

### Example emails ("Pretend Mail")

Example emails are drawn as a message in a made-up dark-mode mail app, "Pretend Mail".

- `emailParts`, `emailSender`, `emailPartContent` and `emailWindow` in `question-types.js` are shared by `quiz.js`'s `renderEmail` (which fills the empty `#email` article) and the hotspot type (one button per part).
- `emailParts` gives subject, from, body lines, link, attachment, in that order, which is also the reading and Tab order.
- The title bar and the Reply/Forward/Delete toolbar are `aria-hidden` spans.
- The sender row has:
  - an `aria-hidden` avatar letter;
  - the bold name;
  - the full address, always shown, 14px mono with `overflow-wrap: anywhere`, so it wraps on a phone rather than shrinking, because spotting it is the lesson;
  - an `aria-hidden` "to me · Today, 9:41".
- "Subject: " and "From: " are visually hidden.
- The link is a peach pill and the attachment a 📎 chip, both spans that go nowhere.
- The pane is `--email-pane`.
- The title bar, toolbar and "to me" line are `aria-hidden` decoration in a pretend app's frame, so they may be under 14px (each says so in a comment).
- Example emails use made-up organisations and `.example` addresses. **Links in them are styled `<span>`s with no `href`.** See also "Pretend addresses" below.

### The question panel

- Every question sits in a `.question-panel` (cut corners by `clip-path`, an orange top line).
- Its header shows:
  - the owner challenge (`questionOwner`: `question.source || state.challenge`);
  - the type's `label` as a chip;
  - the owner's difficulty badge (the card badge colours, shared with `.question-header .badge`).
- Under 600px `.question-source` takes the header's first line.

### The status bar and pips

- Under the header, `.status-bar` holds:
  - the numbered `aria-hidden` pips (`renderPips`, from `state.results`, reset on every start: ✓/✗ once answered, the current one outlined), spread along one line and joined by a track lit orange up to the current question (`--progress`, 0 to 1, set by CSSOM, as `--groups` is for sort tables; the CSP only blocks `style` attributes in markup);
  - a visually hidden `#progress` ("Question 3 of 8");
  - the `#score` chip (`showScore`: an `aria-hidden` "✓ " and the number, read as "Score: 3").
- Under 600px pips are 22px with 3px gaps, so the Gauntlet's 10 and the chip share a line (the bar wraps rather than overflowing).
- The answered pip gets `.just-answered` and flashes once. This is one-off, so it isn't in the Pause motion rule.
- Pip numbers are `aria-hidden` decoration in a fixed-size box, so they may be under 14px.

### The question body and layout

- The body is `#question-body`:
  - `.question-case`: the heading, then the email, then the evidence, so the question is read before its clue (and the static `p#pretend-note` after `#evidence`);
  - `.question-answer`: options and feedback.
- From 1024px, `#question-screen` (and `#start-screen` and `#results-screen`, so the width never changes between them) uses `main`'s full width.
  - Their prose (`#quiz-intro`, `#learn-body`, `#quiz-disclaimer`, `#result-message`, `.answer-body`, `.key-point-list`, `.hands-on-list`) is capped at 36em, like the labs'.
  - They are two columns (case left, answers right) for every type, **except sort questions**, whose table needs the whole width (one column, as below 1024px).
- Each new question's body slides in (`question-enter`, `question-in`, 0.3s), restarted by removing the class and reading `offsetWidth`. It is one-off, so it isn't in the Pause motion rule.
- Pick-one and select-all answers get an `aria-hidden` A/B/C letter (`letterSpan`); ✓/✗ still prefix the option text.
- Quiz answers (`.options button.option`, `.options .option-check`) rest flat and lift into a key under the pointer (see "Buttons are drawn as keys" in [look-and-motion.md](./look-and-motion.md)).

### The feedback card

- After answering, `#feedback-card` (hidden until then, `data-result` right/wrong, cut corners by `clip-path`) holds the live `#feedback` and the Next button.
- The Next button has `aria-describedby="feedback"`: the feedback appears as focus moves to the button, which can cut the live announcement short, so focusing the button reads it too.
- Focus moves to Next with `preventScroll`, then `showFeedback` scrolls the card: one taller than the window to its top (`scroll-margin-top: 8px`), so the verdict is read first; a shorter one just enough to show it all (`block: "nearest"`). Smooth, instant under reduced motion. Letting the focus scroll used to push the verdict above the screen on small and landscape phones (39 of 104 questions at 320x568).
- The title ("✓ Correct!" / "✗ Not quite") is a band across the card's top in `--correct-bg`/`--wrong-bg`. It is written `.feedback .feedback-title` to beat `.feedback p`.
- The card holds, in order:
  - the title;
  - the right answer (`rightAnswer`), shown only when the type lacks `showsAnswer` (only put in order), but always in a visually hidden span for screen readers;
  - the explanation;
  - one `.key-point-chip` per key point, with the owner's names.

### The start screen

The start screen is `div#start-panel.question-panel.start-panel` (after the back link), read in this order (one order at every width, so Tab and reading order match):

1. The picture: the challenge's card scene, added by `app.js` (`showStartScene`; see "Cards can show a scene" in [look-and-motion.md](./look-and-motion.md)).
2. The `aria-hidden` icon (a 64px socket).
3. The focused title.
4. The intro.
5. `ul#quiz-facts` (`.card-facts`, `role="list"`, labelled "About this challenge"): the level badge and "N questions" from `plannedQuestionCount`, which the cards share. Deliberately no time estimate.
6. Start quiz and, when the challenge has a primer, "Read the primer first" (see "Primers" below), straight after the facts so Start quiz is in view without scrolling on small phones.
7. The small print (`hidden` when empty, kept right under the action it qualifies).
8. "You'll learn" (`showLearnPreview`):
   - the first `LEARN_PREVIEW_SIZE` (3) names from `taughtKeyPoints` (the recap's own rule), as `ul.learn-list` rows with `role="list"`;
   - then "and N more – you'll find them all in your recap at the end." as a `p`;
   - a mixed round says "You'll practise", with a sentence built only from counts ("Questions from 10 of the 13 challenges, a different mix each time.") and a reassurance.

### The results screen

#### "Skip to what's next"

- `addSkipToActions` (run once at load) adds `button.skip-to-actions` "Skip to what's next ↓" (arrow `aria-hidden`) after `#result-message`: a link-style 44px button that focuses the start of what's next with `preventScroll`: the first "Open lab" link when "Try it hands-on" shows (scrolling that box to the top), otherwise the first shown key in the results' `.button-row` (the Next link, else Try again, scrolling the row to the middle). Instant under reduced motion.
- It is a button, not a `#fragment` link, because the address hash picks the screen. On a phone the results are about four screens long.

#### "Your answers"

- Before the recap, "Your answers" (`ol#answer-list`, built by `answerRow` from `state.questions` and `state.results`) has one `li.answer-row` per question, in play order:
  - an `aria-hidden` ✓/✗ with a visually hidden "Right."/"Missed." and a coloured left edge;
  - "Question N" (plus its challenge in a mixed round);
  - the story (`p.answer-scenario`) and the prompt;
  - "Email subject: …" when it has an email (two Spot the Phish prompts are identical);
  - its key point chips;
  - a native `<details>` "Why?" holding the explanation (closed).

#### The recap (key points)

- The results recap uses the challenge's `recapTitle` and lists its `keyPoints` in the order they are written (only those a question teaches; `taughtKeyPoints`).
- `missedKeyPoints` collects `"<owner id>/<key>"` for every missed question.
- `keyPointItem` starts those recap lines with an amber `span.review-tag` "Review this" and, when the owner's primer has a section for that point, ends them with a "Read about it in the primer →" link (see "Primers" below).
- A mixed round's recap is one `.key-point-group` per challenge, in play order, its name a link to the challenge.
- The final score has a `.visually-hidden` copy for screen readers while the on-screen copy counts up; `prefersReducedMotion()` in `quiz.js` skips the count-up.

#### The Next link

- `state.next` (set by `openChallenge(challenge, next)`) fills `a#next-link` ("Next: <title> →", the arrow `aria-hidden`), the orange first key in the results button row. It is hidden when there is no next.
- `quiz.js` never works out which challenge is next: `app.js` passes `nextChallengeAfter(challenge)` (the next card in order; the last challenge leads to the Sentinel Gauntlet and the Gauntlet to nothing). See routing in [architecture.md](./architecture.md).

#### "Try it hands-on"

- After the Next link, **"Try it hands-on"** (`section#hands-on`, static in `index.html`, `hidden` when empty) offers the labs that go with the challenge.
- A challenge's optional `labs` field lists lab ids. `showHandsOn` looks each up in `LABS` (skipping unknown ids). `quiz.js` reads `LABS`, which loads before it.
- It builds one `li.hands-on-item` per lab:
  - an `aria-hidden` icon (in a round 36px socket);
  - the title;
  - the summary;
  - an orange `a.button-link` to `#lab-<id>`, whose text is "Open lab" plus a visually hidden ": <title>", so two links stay apart and the name still starts with the words on screen.
- A challenge without labs, and the Sentinel Gauntlet, show no box.
- Which challenges point to which labs is listed in [labs.md](./labs.md).

### Sound effects in quizzes

Story 96 (in `requirements/`, local, not in the repository). Off until a student turns sound on; the shared rules are in [summaries.md](./summaries.md), "Sound effects".
- **Answers:** `submitAnswer` calls `quizAnswerSound(isCorrect)` right after `type.reveal(...)`: `right` (a ding) or `wrong` (a soft bonk), once per question, for every question type and the Gauntlet. Nothing plays before Check (ticking, ordering, sorting, switches, hotspots) or for Next.
- **Results:** `showFinalScore` calls `quizResultsSound(score, total)` as the count-up lands (inside its timer, so `startQuiz`'s `clearInterval` cancels it on Try again), or at once with no count-up (score 0 or reduced motion). It plays `clear` for a perfect score, `end` for any other score above 0, and nothing at 0 (never a "you lost" sound), and only while `#results-screen` is showing.
- Both read only results, so `quiz.js` still never names a challenge.

## Primers

Challenges can carry a **primer**, an optional reading page about the topic.

### The `primer` field

- Documented in [`js/challenges.js`](../../js/challenges.js): `{ heading, opening: { heading, paragraphs }, points: { <key>: { paragraphs, example? } } }`.
- One section per key point, titled by the key point's `name` (written once), shown in the recap's order (`taughtKeyPoints`). A taught point without a section is skipped.
- The optional `example` (`{ label, lines }`) is drawn as a still `figure.evidence` box, one `span.evidence-row` per line (with the evidence hanging indent, and no fade-in or cursor), whose lines break after every "." and "/" (`primerBreakable`, `<wbr>`, like the café lab's address).
- A primer may also name an animated summary with its `summary` field (see [summaries.md](./summaries.md)).

### The primer screen (`js/primer.js`)

- [`js/primer.js`](../../js/primer.js) is loaded after `quiz.js`; its top-level names start with `primer`. It uses `showScreen` and `taughtKeyPoints`, and `playerBox`/`playerStart`/`playerStop` from `summary-player.js`.
- It builds `section#primer-screen` with `openPrimer(challenge, key)` and **never names a challenge**.
- The screen, in order:
  - the back link "← <challenge>";
  - an `aria-hidden` icon (a 64px `.big-icon` socket);
  - "Primer";
  - the focused `h1#primer-title` (the primer's heading);
  - the static `div#primer-summary` slot for the animated summary (between `#primer-title` and `.primer-layout`; `:empty` takes no room; see [summaries.md](./summaries.md));
  - `.primer-layout`, holding:
    - `nav.primer-contents` "On this page": an `ol` of real links to `#read-<id>` and `#read-<id>/<key>`. The open one has `aria-current="location"` with an orange left bar on `--selected-bg`; the others have a transparent bar so nothing shifts. Forced colours use `Canvas`/`Highlight`;
    - `article.primer-article`: the opening, the sections with focusable `h2#primer-point-<key>`, and "Go to the quiz →", a `button-link` to the start screen, so the quiz always starts under the challenge's own address.
- Both the contents and the article are `.question-panel`s.
- From 880px the contents list sits on the left (`14rem`) and is sticky.
- The screen uses `main`'s full width, and prose is capped at 36em.
- `primerFocus` scrolls a section heading to the top of the window (`scroll-margin-top: 16px`) before focusing it.
- A click on the contents link for the address already shown handles itself, because no `hashchange` would fire.
- Nothing on the screen moves until the student presses Play in an animated summary.
- Back from a primer returns to the challenge's start screen (results aren't kept, as with "Open lab").
- Routing: `#read-<id>` (or `#read-<id>/<key>`) opens that challenge's primer (`findReading`; only a challenge with a `primer`; an unknown key opens it at the top). See [architecture.md](./architecture.md).

### Links into primers

- The start screen shows a dark `a#primer-link.button-link.secondary` ("Read the primer first", after an `aria-hidden` open-book icon, `span.glyph-inline` with `data-glyph="open-book"`, filled by `glyphFillSlots()`) after Start quiz in `div.button-row.start-actions`. It is hidden without a primer, so the Sentinel Gauntlet never has one.
- Recap points marked "Review this" whose owner has a section end with `a.review-link` "Read about it in the primer →". A visually hidden ": <name>" keeps several apart. It works in a mixed round, per owner.

### Primer content

- Every challenge has a primer. The last 11 were drafted, fact-checked, cross-checked for consistency and tightened to the first two's density, about 85–110 words a section.
- Primer text adds to each key point's tip (never repeats it), uses made-up `.example` names and gives away no quiz answer.
- Primers with an address end their opening with `aside.pretend-callout` (see "Pretend addresses" below).

### The front page's Primers board

The front page's Primers list sits between the challenge cards and Labs.

- `div#primers` starts `hidden` and is shown by `renderHome` when at least one challenge has a primer.
- `h2#primers-heading.section-title.primers-title` (tabindex -1, 32px above like Labs).
- The intro: "Short reads that explain a challenge's topic. Read one before you play, or after."
- `div#primer-board.primer-board.cards-enter` is a **level board**:
  - `renderHome` gives each level from `challengeLevels()` that has primers a `div.primer-column` (`data-level`), coloured by `--track`, chosen by `.primer-column[data-level=…]`: Beginner `--badge-text`, Intermediate `--badge-mid-text`, Advanced `--accent-2`, anything else `--link`;
  - each column holds an `h3.primer-column-head` (the level's name in its colour over a 2px line of that colour, a visually hidden ", " and a mono `span.primer-column-count` "5 primers", or "1 primer" for one; `--first` for the entrance) and a `ul.primer-column-list` of its tiles in card order.
- Every challenge has a primer, so the front page shows 13 tiles; the last one stretches over its row's empty columns (see "Rows stay complete" in [look-and-motion.md](./look-and-motion.md)).
- Layout by width:
  - from 880px the board is three columns;
  - below that the columns stack, their tiles two-up at 600–879px (a lone last tile spans both; the primer columns' lists have their own 2-column rule, see "Rows stay complete" in [look-and-motion.md](./look-and-motion.md));
  - under 600px each level's list is a sideways **shelf** (CSS only).
- The shelf (under 600px):
  - one row (`grid-auto-flow: column`), tiles `85%` wide, `scroll-snap-type: x proximity`, `overscroll-behavior-x: contain`, a thin `--border` scrollbar;
  - full-bleed (`margin: 0 -16px`, padding `6px 16px 22px` so the slab shadow and focus glow aren't clipped, `scroll-padding-inline: 16px`), so about 57px of the next tile peeks in at 375px;
  - the board is `minmax(0, 1fr)` there; without it the shelf widens the page;
  - a `focusin` listener in `renderHome` scrolls a focused tile fully into view (the peeking tile is partly visible, so the browser wouldn't);
  - tiles are padded `9px 11px 9px 13px` with a 32px socket, and the count is visually hidden (still read out);
  - this took the Primers block from about 1,720 to 620px at 375x812.
- The level filter doesn't touch primers.

### Primer tiles

- `createPrimerTile` builds one `li > a.primer-tile` per challenge with a `primer` (`CHALLENGES.filter`, card order, so a new primer gets its tile with no code change).
- A tile holds:
  - an `aria-hidden` icon;
  - the primer's heading;
  - a visually hidden ". ";
  - "For the <challenge> challenge";
  - a visually hidden ", " and a `span.primer-tile-count` chip "N sections" (`primerPointKeys(challenge).length + 1`: the opening plus each section, from the helper in `primer.js` that `openPrimer` uses too, so it always matches the page);
  - an `aria-hidden` arrow.
- The link carries `data-level`.
- **Tiles are deliberately not `.card`s**: they have no scene (each picture belongs to its challenge's card, so don't add or reuse one), no tilt and no speed control.
- They are slim HUD panels in the cards' style:
  - the link paints the cards' corner-clear outline (never `clip-path`, so its focus outline stays whole);
  - its `::after` is the panel: 1px in, `--card`, a 2px `--accent` top line, cut to `--hud-shape`, with a 3px left bar in `--primer-bar`, the badge text colour chosen by `data-level` (`--badge-text`, `--badge-mid-text`, `--accent-2`);
  - the cards' `--card-slab` filter is underneath.
- The icon sits in a 40px socket (32px on phones) (`.glyph-socket`; see "Icons are line drawings" in [look-and-motion.md](./look-and-motion.md)). The count is an outlined chip.
- States:
  - under the pointer (`@media (hover: hover)`) a tile glows (`--card-slab-lifted`), its panel tints `--selected-bg` and it lifts 3px (only without reduced motion);
  - keyboard focus glows (`--card-slab-glow`) without lifting;
  - pressing tints.
- The arrow is a small dark key (`--key`, `--link`, a 3px `--key-border` edge) that lights (`--accent`, `--on-accent`, `--key-edge`) under the pointer, on focus and while pressed. Its states are in "Buttons that feel like keys" in `style.css`, after the card keys.
- In forced colours a tile is a plain box with a `LinkText` border, its panel gone and `filter`/`transform` reset with `!important` in every state, like the cards.
- The entrance (the columns' heads and tiles in the `cards-enter` wave, the Primers heading's timing) is described under motion in [look-and-motion.md](./look-and-motion.md).

## Pretend addresses

Pretend addresses are explained where students meet them.

### Why `.example`

- Every web and email address ends in `.example`, which RFC 2606 reserves for teaching, so no real website can ever use it.
- Real endings like `.com` with made-up names were rejected (story 92, in `requirements/`, local, not in the repository): many simple names already belong to real sites, an unused name can be registered tomorrow, and listing look-alikes would point scammers at them.
- Example emails use made-up organisations and `.example` addresses, and links in them are styled `<span>`s with no `href`.

### `js/pretend.js`

[`js/pretend.js`](../../js/pretend.js) (top-level names start with `pretend`/`PRETEND`; uses nothing; loaded after `glyphs.js`) helps the pages say `.example` stands for `.com`.

- **`PRETEND_ENDING`:** `.example` at the very end of a name, followed by nothing or by something that can't continue a name. So `shop.example/sale` counts, but `www.example.com` and "for example" don't.
- **`pretendHas(value)`:** tests a string, or any string in an object or array (as JSON). Pages find their addresses by their text, so new content needs no field, and nothing names a challenge.
- **`pretendMark(pieces, continues)`:** wraps each ending's "example" in `span.pretend-ending` (a 2px dotted `--code-text` underline).
  - It reads the pieces as one text, so **always pass a whole split list**: an address already split with `<wbr>` (email senders, primer examples, the pause's evidence, the café address) is still found, and the words read the same.
  - `continues` (the next evidence line starts with a space) means a final `.example.` is the middle of a name carried on to the next line.
- **`pretendChip()`:** an `aria-hidden` `span.pretend-chip`, "✱ Pretend ending, read it as .com". Used only beside an email sender's address (inside the "click the red flag" sender button, so clicking it picks the sender) and the Web Address Inspector's answer.
- **`pretendNote(className, extra)` / `pretendNoteParts(extra)`:** the explanation in words, `p.pretend-note`: "About the addresses here: the made-up ones end in .example …".
  - The Web Address Inspector adds that its `203.0.113.5` (RFC 5737) and `example.com` examples are real but reserved for teaching.
  - In a lab it is capped at 36rem.

### Where the note appears

- Once per quiz play-through, in the static `p#pretend-note` after `#evidence` in `.question-case`, under the first question whose email, evidence, scenario, prompt or answers have an address (`state.pretendNoted`; the Gauntlet included).
- At the top of a summary's transcript, when any transcript block or picture text has one (9 summaries; see [summaries.md](./summaries.md)).
- First in the Web Address Inspector and the café Wi-Fi lab (see [labs.md](./labs.md)).
- Primers with an address end their opening with `aside.pretend-callout`, "About the web addresses on this page".

### Marked endings and exceptions

- Evidence lines, "spot the line" lines and primer examples mark endings.
- The inspector's sixth example, "A real .com address", is `https://www.example.com/help`: `example.com` is reserved for teaching, it is the one real `.com` address on the site, and its answer adds a footnote saying so.
- The summaries' pictures are left alone; the transcript note and the primer callout cover them.
- It was built from an approved mockup (`samples/tld-note/`, since removed).
