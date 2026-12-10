# Animated summaries

## What this page covers

Every primer opens with an animated summary: a one-minute recap played like a short video at the top of the primer page. This page holds the detailed notes for everything about them: the summary files and their format, the two picture layouts, the player box (`js/summary-player.js`) and its parts, the compact card on phones, the seek slider, the transcript, how timing works, reduced motion and Pause motion, the opening, the "Your turn" pause, the effects, the end card, the sound effects (`js/sound.js`) and the checker script. Read it before changing anything in `js/summaries.js`, `js/summaries/`, `js/summary-player.js` or `js/sound.js`, or the summary rules in `css/style.css`.

Related pages:
- [README.md](./README.md): which page covers which files, and the local-only items.
- [rules.md](./rules.md): the project's rules (CSP, `textContent`, 14px text, colour tokens, verification).
- [quizzes-and-primers.md](./quizzes-and-primers.md): primers (`js/primer.js`), which host the summary box.
- [look-and-motion.md](./look-and-motion.md): keys, the reduced-motion block, the Pause motion button, the banner (with the Sound key) and the digital rain.
- [architecture.md](./architecture.md): script order and dependencies.

Code: [`js/summaries.js`](../../js/summaries.js), [`js/summaries/`](../../js/summaries/), [`js/summary-player.js`](../../js/summary-player.js), [`js/sound.js`](../../js/sound.js), [`js/primer.js`](../../js/primer.js), [`css/style.css`](../../css/style.css).

## What a summary is

- A one-minute recap played like a short video (silent unless a student turns sound on) at the top of the primer page.
- Every primer has one: 86–90 s, 5 chapters; the CIA Triad's is 70 s.
- A challenge names its summary with its `summary` field (documented in [`js/challenges.js`](../../js/challenges.js)). The 13 names: `phish`, `passwords`, `triad`, `browse`, `mfa`, `access`, `malware`, `network`, `encryption`, `owasp`, `ai`, `logs`, `bugs`.
- **Nothing moves until the student presses Play.**

## Files

### `js/summaries.js` (the shared part)

- Top-level names start with `SUMMARY`/`summary`; it uses nothing.
- It holds:
  - the format comment;
  - the helpers: `summaryNode`, `summaryPlace`, `summaryIcons`/`summaryIcon`, `summaryHeading`, `summaryLine`, `summaryPacket`, `summaryPerson` (and `summaryStamp`, used by openings);
  - the nine shared icons in `SUMMARY_ICONS`;
  - `const SUMMARIES = {}`.

### `js/summaries/<name>.js` (one file per summary)

- **Each summary is its own file** (like challenges, so they could be built side by side), loaded after `summaries.js` in card order.
- A file's only top-level statements are:
  - its own icons, added to `SUMMARY_ICONS` as `"<name>-<icon>"`, so no summary can overwrite another's;
  - `SUMMARIES.<name> = (function () { …helpers…; return { … }; })();`, so its helpers stay private.
- A summary that throws while drawing shows no box (`playerBox` catches it and logs one console error), so its primer still reads.

### `js/summary-player.js` (the player)

- Names start with `PLAYER`/`player`.
- Uses only `SUMMARIES` and the `sound*` functions from `sound.js`.
- Builds the box with `playerBox(name, quizHref)` (null for an unknown name). `primer.js` passes `"#" + challenge.id` for the end card, so the player still never names a challenge.

## The summary format

- Each summary is `{ length, poster, chapters: [{ title, start }], captions: [{ at, until, text }], draw(svg) }`.
- `draw` builds the picture with `createElementNS`/`setAttribute`/`textContent` (helpers `summaryNode`, `summaryPlace`, and `summaryIcons`/`summaryIcon` for line icons as `<symbol>`s `summary-i-*`).
- Optional fields: `opening`, `checkpoint`, `effects` (see [Opening, pause and effects](#opening-pause-and-effects)) and `sounds` (see [Sound effects](#sound-effects)), all documented in `js/summaries.js`.

### Two layouts

- Every summary has **two layouts** of the same parts at the same size:
  - wide, on a 1280×720 grid;
  - tall, on a 540×960 grid (9:16).
- So no picture text is under 24 units (14px or more where students read it).

### Data attributes on parts

Parts carry their placement and timing as data attributes:
- `data-wide`/`data-tall`: an SVG transform per layout, set as the `transform` attribute (which the CSP allows).
- `data-only="wide|tall"`: CSS hides the part in the other layout.
- `data-move="dx dy tallDx tallDy"`.
- `data-wrap="wideWidth tallWidth"` (0 = one line).
- `data-in`/`data-out`/`data-at`/`data-dur`/`data-len`/`data-n`.
- `data-transcript`: these on-screen words also go in the transcript.
- `data-words`: used with `data-transcript` when the on-screen text needs its subject (for example a whole address).

**Rule:** words that teach and only appear in the picture must be `data-transcript`-marked (with `data-words` when needed), so the transcript reads on its own.

## The player box

The box is a **compact** `section.summary.question-panel`, laid out as a CSS grid with areas, so one set of parts gives three looks. The player only sets `summary-collapsed` and `summary-start-shown` on the box.

### Its parts

- **`div.summary-head`**, holding `h2#summary-title` "Watch the summary · 1 min 10 s". The length and " · Watched ✓" are written with non-breaking spaces (`" · "`, and between the words), so a wrapping heading (at 320px) never splits "1" from "min 10 s".
- **`button.summary-transcript-toggle`**: a link-style button (reset from the key look in the keys section) with `aria-expanded`/`aria-controls`, "Read the transcript"/"Hide the transcript". The reset keeps `min-height: 24px`, so it (and "Skip this", which shares the class) is a 24px-tall target even where its padding is taken off (phones, the card).
- **The picture**: the `aria-hidden` `svg.summary-picture` in `div.summary-frame` (1px `--part-outline` edge). It holds the drawing, then the **subtitle strip** the player draws for every summary:
  - a `--code-bg` band along the bottom (wide y 600–720, tall 786–960);
  - its top edge is a 6-unit `--border` track with the `summary-progress` line;
  - each caption is a timed `g.summary-fade.summary-subtitle` holding a `rect.summary-caption-box` (`--key`, rx 10, sized from the wrapped text's `getBBox()` plus 12 across and 8 down, after every caption is read) and a bold `text.summary-caption`;
  - summary files don't draw their own bar or progress line; they keep their parts above y 590 wide and 770 tall;
  - captions wrap at 1180 (wide) and 490 (tall), so a box always fits the 540 grid.
  - The wide picture is capped at `--pic-wide` (754px at Standard with the frame's border; 752px of picture), centred (`:has(> .summary-wide)`), the smallest that keeps its words at 14px; see "Sizes and full screen".
- **The start key** (the centre Play), `button.button-link.summary-start`, centred on the picture whenever it is stopped: before the first Play ("Play · 1:35") and when paused ("Play", carrying on from there). It hides while playing, while the pause asks, while a playing summary's seek slider is dragged, and with reduced motion (except as the card's key); after the end, the end card takes its place (see [The end card](#the-end-card)). Pressing it moves focus to Pause, since it goes. Except as the card's key it has `tabindex="-1"` and `aria-hidden="true"`: it only repeats Play/Pause, and two "Play" keys in a row confused keyboard and screen-reader users, so it is a mouse and touch target there.
  - Before, Play/Pause appeared only once playing started, so the one Play key seemed to jump from the middle to the controls; now both are there from the start, like a video player's.
- **Clicking or tapping the picture** plays or pauses it (a `click` listener on the frame), only as a shortcut: the picture is `aria-hidden` and the keys do the same from the keyboard. Not on the seek slider, the card's thumbnail, with reduced motion, or while the pause asks or the end card shows (their keys are the way on). `state.pictureClicks`, set in `playerUpdate`, decides, and `.summary-clickable` gives the frame the pointer and the picture `user-select: none` (a quick double click selected its words). A click with `detail > 1` is ignored, so double-clicking a key that hides as playing starts (the centre Play, Carry on, Watch again) doesn't pause again on its second click. `mousedown` on the frame is prevented (not on the slider), so focus stays on Play/Pause instead of falling to the page.
  - It and Play/Pause are built by `playerKey`: an `aria-hidden` `span.summary-icon` and a `span.summary-label`, set by `playerSetKey`.
  - `span.summary-icon` has `data-icon` `play`, `pause` or `none`, drawn in CSS: a `clip-path` triangle, two `linear-gradient` bars, and on the start key a triangle in an `--on-accent` circle. Hidden in forced colours.
- **`div.summary-controls`**:
  - `button.summary-play` (Play/Pause, always at the start of the row; hidden only on the card and with reduced motion). Before the first Play and after the end it plays from the start (`playerPlay` sees to both). When playing reaches the end with focus on it, focus moves to the end card's first key;
  - `button.summary-sound` (see [Sound effects](#sound-effects));
  - an `aria-hidden` clock;
  - `nav.summary-chapters`: one sideways-scrolling row of dark keys `N. Title`. It is positioned so the player can scroll the current one (`aria-current="true"`, the pressed-toggle look, outlined in forced colours) into view without moving the page. It has 6px padding pulled back by a negative margin so focus rings aren't clipped, and no scroll snapping (it fought the player's scrolling).
  - Under 600px the chapters take their own line, and the transcript button goes under the heading.
- **The seek slider**, `input.summary-seek` (see [The seek slider](#the-seek-slider)).
- **The transcript**, `div#summary-transcript.summary-transcript-text` (see [The transcript](#the-transcript)).

### The compact card (tall layout, before the first Play)

- Applies while `summary-collapsed`: tall, `fresh` and not `opened`.
- The box is a **card** of about 136px: the picture as a 60px decorative thumbnail beside the heading, the transcript button and the start key ("Play", or "Show the summary" with reduced motion, which opens a still with focus on chapter 1).
- The start key has an 8px top margin, so a slightly low tap on "Read the transcript" just above it doesn't start playing.
- Opening sets `opened`, so turning the phone doesn't bring the card back. The full picture then opens where the card stood, so the page scrolls to show its subtitles and Pause (see [Scrolling to the subtitles](#scrolling-to-the-subtitles)).
- On Spot the Phish this took the reading's start from 1,081 to 855px on a laptop and from about 1,750 to 412px on a phone.

### Focus is never lost

- Focus never falls to the page: `playerUpdate` notes the focused control before changing anything, and when the control it was on goes moves focus to the end card's first key if it shows, otherwise the card's start key, otherwise Play/Pause, otherwise (reduced motion) the current chapter.
- That covers the centre Play going as playing starts, reduced motion switched on, and the card returning.
- Words are written only when they change (`playerSetText`), because `playerUpdate` runs every frame.

### Scrolling to the subtitles

- `playerReveal(state, key)` scrolls the page when playing starts (the start key, Play, a chapter key, Carry on or Skip this, Watch again) and when the card opens with reduced motion (`key` is then chapter 1). Focus moves with `preventScroll`, so the browser doesn't fight it.
- The captions matter more than the top of the picture, so:
  1. the picture and the key (Pause, or the chapter) fit on the screen: all of it shows, scrolling as little as needed (on a laptop, a few pixels at most);
  2. only the picture fits (an upright phone or tablet, where the card opens into a picture over 500px tall): the key's bottom goes to the screen's bottom, so the subtitles show just above it and the picture's top may be cut;
  3. the picture is taller than the screen (a phone turned sideways: at 812 × 375 the wide picture is 754 × 425): its bottom edge, the subtitle strip, goes to the screen's bottom, and the top and the controls are off screen.
- In cases 2 and 3 a page already scrolled so the subtitle strip (and the key) are on screen is left alone, so pressing Play after scrolling down to Pause doesn't jump.
- **The trade-off on a sideways phone:** the wide picture can't be smaller than `--pic-wide` (754px) without its words going under 14px, and the screen is shorter than it, so something is always cut. The subtitles win over the picture's top; a student scrolls (or uses Space on the focused Pause key) to reach the controls.
- Smooth, and instant with reduced motion; never in full screen (the box scrolls by itself there) or when the box isn't shown.

### The seek slider

- `input.summary-seek` is a range input in the (positioned) frame, laid over the picture's progress line (`top` 83.75% wide, 82.19% tall, inset to the tall picture's `--pic-tall`, 480px at Standard).
- Its track is clear and its thumb is an orange dot. It has `aria-label` "Seek" and `aria-valuetext` "0:42 of 1:35".
- It shows once playing has started, paused too; never before the first Play, on the card, while the pause asks, or with reduced motion.
- Dragging shows that moment still, and letting go plays on if it was playing (`playerSeekTo`, `seekResume`). `pointerup` and `pointercancel` also end a drag, since one let go where it started fires no `change` (and a touch turned into a scroll is cancelled); otherwise `seekResume` stayed set and the centre Play never showed again.
- Keys: arrows ±5 s, Page Up/Down ±15 s, Home and End.
- Seeking past the pause skips it.

### The transcript

- `div#summary-transcript.summary-transcript-text` is `hidden` until toggled.
- It has an `h3` per chapter (in the text's own font), its captions as a paragraph and the `data-transcript` words as a list, built from the same words.
- The pause appears in it as a "Your turn:" paragraph (see [The pause](#checkpoint-the-your-turn-pause)).
- When any transcript block or picture text has a pretend `.example` address, the transcript starts with the pretend-ending note (see "Pretend addresses" in [quizzes-and-primers.md](./quizzes-and-primers.md)).

## Where the box lives

- `openPrimer` puts the box in the static `div#primer-summary` slot (between `#primer-title` and `.primer-layout`; `:empty` takes no room).
- It keeps the box when the same challenge's primer opens again while the screen is showing (an "On this page" link), so it carries on playing.
- Anything else stops the old box (`playerStop`, which also removes its observer and media-query listeners) and builds a fresh one.

## Timing and playback

- `playerStart(box)`, called by `primer.js` after the screen is shown:
  - copies the timings to custom properties (CSSOM);
  - picks the layout;
  - freezes the **poster** (`poster`, the triad) with the clock at 0:00 and the progress line hidden (`fresh`). Play always starts at 0:00.
- Every move is a CSS keyframe (`summary-fade`, `-pop`, `-move`, `-move-in`, `-draw`, `-flood`, `-progress`, in one commented section after the primer rules in `style.css`).
- **The player never animates anything itself:**
  - `playerShow` freezes every animation (`pause()`, `currentTime`);
  - `playerPlay` gives them all one `startTime`;
  - one rAF loop moves the clock and chapter mark and stops at the end ("Play again") or when the box is no longer shown;
  - `playerSetLayout` re-collects the animations (`svg.getAnimations({ subtree: true })`) after applying a layout, then re-applies the same moment, so turning a phone keeps the time and play state.

### Choosing the layout

- The layout is tall when `PLAYER_TALL_QUERY` (`(max-width: 599px), (max-width: 849px) and (min-height: 501px)`) matches: phones held upright and tablets held upright (at most 480px wide).
- A phone turned sideways keeps the wide picture, which fills the panel's padding there.
- Under 600px the panel reaches the screen's edges (`margin: 0 -16px`) and the picture fills it, so the tall picture is 316px wide at 320px.

### Wrapping text

Long texts and captions are wrapped into `tspan` lines in three passes, because measuring word by word took about a second:
1. `playerWrapPrepare`: one tspan per word.
2. `playerWrapMeasure`: every word measured in one layout.
3. `playerWrapLines`/`playerWrapWrite`: as few lines as fit, kept about even.

## Reduced motion and Pause motion

- With reduced motion there is no Play (`.summary-play[hidden]` needs its own rule, since `.button-link` sets display), and the chapter buttons show each chapter's last moment, still.
- The player follows the setting live (a `change` listener, as the rain does).
- The reduced-motion block at the end of `style.css` switches off every animation except inside `.summary-picture`: those never run under reduced motion, and the player only freezes them to show still pictures, so they are kept for that (see [look-and-motion.md](./look-and-motion.md)).
- The site's Pause motion button pauses the summary through a `MutationObserver` on `<html>`'s class (it doesn't resume when motion comes back); `app.js` doesn't know about it.

## Opening, pause and effects

**Every summary also has an opening, one pause and effects**: three optional fields, documented in `js/summaries.js`. Each summary's design is `spdd/storyboards/<name>-engage.json` (local, not in the repository); the first came from an approved mockup (`samples/phish-v2/`, since removed).

### `opening`: the scene before the summary

- Shape: `{ length, poster, captions, draw }` (plus optional `sounds`, see [Cues](#cues)).
- A 6.5–7.5 s scene before the summary's own first moment that asks "Would you…?" within 2 s and shows what happens (a red flash, a shake, and often a stamp from `summaryStamp`).
- Its times count from 0:00.
- `playerTimeline` moves everything else later by its length, so the summary's own times (parts, captions, chapters, `checkpoint`, `effects`) never change. Chapter 1 starts at 0:00 and includes the opening.
- `playerDraw` draws, in order:
  - the summary's parts into `g.summary-body` (shifted, faded in at `length − 0.4`);
  - the opening on top in `g.summary-opening` (faded out then);
  - then the flashes.
- The opening's `poster` is the picture shown before Play. With reduced motion the first still is the summary's own `poster` (`still`), its complete picture.

### `checkpoint`: the "Your turn" pause

- Shape: `{ at, question, evidence, options, why }`.
- One "Your turn" pause on a new example (never a question, example or answer from the quiz), with 2–3 answers (one right, in written order) and a why.
- When it stops: `playerTick` stops exactly on `at` only when playing reaches it from before (`lastNow`). So:
  - Carry on (which plays on from `at`) never asks twice;
  - a chapter jump past it skips it;
  - Watch again asks again;
  - stills never open it.
- The pause is HTML over the picture: `div.summary-panel.summary-checkpoint` inside `div.summary-overlay`, which covers the picture's grid area at the picture's own width with `contain: size`, so a panel taller than a short picture scrolls inside it instead of growing the row.
- The picture is dimmed by `summary-dimmed`.
- While the pause is open, the picture's words and the subtitle hide (`summary-asking` on the frame; `visibility: hidden` on the picture's `text` and on `.summary-subtitle`), leaving the dimmed shapes. Every summary's pause comes 0.1–0.7 s before the caption teaching its answer ends, and that caption, and picture labels like "Not listed yet: no warning", were still readable through the dimming.
- The panel shows, in order:
  - "Your turn";
  - the question (focused only if focus was in the summary, so a student reading on keeps their place);
  - the evidence in a code box (with `<wbr>` after "." and "/");
  - the answer keys;
  - a polite live why ("✓ Spot on!" / "✗ Not quite");
  - then Carry on (focused with scrolling allowed, so it comes into view, and described by the why) or, before answering, Skip this.
- Play and the chapter keys close it too; reduced motion switched on closes it.
- The transcript has it as a "Your turn:" paragraph with its answers, the right one and the why.

### `effects`: attacks, all-clear and zooms

- Shape: `{ attacks, allClear, zooms }`.
- The player wraps the body in a `summaryShake` per attack and a `summaryZoom` per zoom, and adds a red `summaryFlash` per attack and a green one at the all-clear.
- Flashes are one pulse, at most 0.3 opacity, for 0.8 s (photosensitivity-safe).
- Shakes are 0.5 s of position only.
- Zooms use `transform-box: view-box` around `--zx`/`--zy` by `--zs` (from `data-zoom`, set per layout in `playerSetLayout`).
- Forced colours hide the flashes.

### The end card

- `div.summary-panel.summary-end`, a group labelled by its `h3#summary-end-title`.
- It shows "You've watched the summary", "Ready to test yourself?", **Start the quiz** (to `quizHref`, its arrow an `aria-hidden` `span.next-arrow`) and **Watch again**.
- Focus moves to the quiz link when the control it was on goes.
- It never shows under reduced motion, and Watch again there shows the still.
- Reduced motion switched on before the first Play re-shows `still` (or, switched off, the opening's poster).

### "Watched ✓"

- The heading's `span.summary-watched` " · Watched ✓" shows once a summary has played to its end.
- It comes from `PLAYER_WATCHED`, a `Set` kept in memory only (until reload).
- Only playing marks it: `playerTick` adds the summary when playing reaches the end. Jumping there (dragging the seek slider, its End key) shows the end card but doesn't mark it watched.

## Sizes and full screen

Story 95 (in `requirements/`, local, not in the repository); it was built from an approved mockup (`samples/summary-size/`, since removed).

- **The caps are custom properties.** `.summary` sets `--pic-wide: 754px` and `--pic-tall: 480px` (Standard: the smallest widths that keep the smallest words at 14px). The rules that cap the wide frame (`.summary-frame:has(> .summary-wide)`), the tall picture (`.summary-picture.summary-tall`), both overlays and the tall seek slider (`left`/`right: max(0px, calc((100% - var(--pic-tall)) / 2))`) read them, so a size only changes the two properties.
- **Large:** `.summary.summary-large { --pic-wide: 100% }` fills the column (about 886px at 1280, about 1,170px from 1440px).
- **Full screen:** `.summary:fullscreen` (the browser's own) and `.summary.summary-fill` (the fallback: `position: fixed; inset: 0; z-index: 100`, with `summary-no-scroll` on `<html>` stopping the page behind it scrolling) set the caps from the viewport (`min(100%, calc((100dvh - 170px) * 16 / 9))` and `* 9 / 16`), centre the box on `--bg`, reset its `clip-path` and let it scroll. The size group hides in full screen, but the Full screen key always shows there (`.summary:fullscreen .summary-view`, `.summary.summary-fill .summary-view`), even if the picture turns tall (a tablet turned upright), so there is always a way out. `playerIsShown` tests `getClientRects().length`, not `offsetParent`, because a full-screen box is `position: fixed` (whose `offsetParent` is null) and would otherwise stop playing. In forced colours the expand/shrink icons hide (gradients) and pressed view keys get a `Highlight` outline.
- **The keys:** `playerViewKeys(state)` puts `div.summary-view` in `div.summary-head` after the title (the head is a wrapping flex row; the keys take `margin-left: auto`): a `div.summary-sizes` group (`role="group"`, "Picture size") of `button.summary-size` Standard and Large (exactly one `aria-pressed`) and the `button.summary-full` toggle (name always "Full screen", `aria-pressed`). Each has an `aria-hidden` `span.summary-view-icon` (`data-icon` `standard`, `large`, `expand`, `shrink`), drawn with borders and gradients in `currentColor`. They are small dark keys (36px, 0.875rem) with the site's pressed look (in "Buttons that feel like keys").
- **Only where a bigger picture fits, by CSS alone:** hidden with the tall picture (`.summary:has(.summary-tall) .summary-view`), in the collapsed card, and under `@media (max-width: 599px), (max-height: 500px)`. So phones (upright or sideways) and tablets held upright never get them. If a focused key hides (the screen turns), `playerUpdate`'s `lost` rule moves focus on.
- **The size carries over, never saved:** `PLAYER_SIZE` (`"standard"` or `"large"`, from `PLAYER_SIZES`) is a page-wide value like `PLAYER_WATCHED`. `playerSetSize(size)` updates every box on the page through `playerShowSize`; a new box applies it; a reload goes back to Standard.
- **Full screen** (`playerFullScreen(state, on)`, `playerIsFull(state)`): keeps `state.wantFull` (what the student last asked for) and `state.fullTimer`; asks for the browser's own full screen when `document.fullscreenEnabled` (an answer after the student changed their mind is undone: a late success exits); a refusal, or no answer within 1.5 s (some embedded browsers never answer), falls back to `summary-fill`; if the real full screen arrives after the fallback took over, `fullscreenchange` removes the fallback. It ends with the key, Esc (the browser's own, or a `keydown` listener for the fallback), any `hashchange` (leaving the primer: the primer screen is only hidden, so a full-screen box would show a blank screen) and `state.stop`. Focus goes back to the Full screen key when the box is shown. The three listeners are removed in `state.stop`.
- `check-summary.py` (local, not in the repository) also measures the pause and end card at Large on the laptop size.

## Sound effects

**Summaries can play sound effects** (story 93, in `requirements/`, local, not in the repository). It was built from an approved mockup (`samples/phish-sound/`, since removed); the cue lists' designs are `spdd/storyboards/<name>-sound.json` and `sound-palette.json` (local, not in the repository).

**Sound is site-wide** (story 96): the same switch now covers the quizzes (see [quizzes-and-primers.md](./quizzes-and-primers.md), "Sound effects in quizzes") and the labs (story 97; see [labs.md](./labs.md), "Sound effects in labs"). This section is the home of the shared rules:
- off until a student turns it on, one choice, never saved;
- turning it on plays a short `pop` (from `soundSetOn`, after `soundContext.resume()`, so it isn't skipped while the audio wakes);
- sounds only copy what is already on screen, at most one sound per student action, and nothing before Check that differs between right and wrong;
- **Pause motion makes the site still and quiet** (`soundPlay` is silent while `motion-paused` is on);
- **reduced motion doesn't silence sound**: the banner key shows under it; what doesn't play under it (the summaries) never sounds, and the summary's own key stays hidden there;
- keep silent: before Check, every keystroke, hover, scroll and navigation, loops and things that run on load, reading moments (the recap, "Review this", primer sections), Base64, the padlock sign.

**Site owner switch:** `SOUND_ENABLED` at the top of [`js/sound.js`](../../js/sound.js) set to `false` removes every Sound key and every sound (no audio context is made). A browser without `AudioContext` behaves the same. See also [../human/site-owners.md](../human/site-owners.md).

### `js/sound.js`

- Top-level names start with `sound`/`SOUND`; it uses nothing; loaded right after `gauntlet.js` (before `labs.js`), before every file that uses it.
- Makes every sound in code with Web Audio: tones and filtered noise (one shared noise buffer) shaped by a volume envelope, through a gain (`SOUND_VOLUME` 0.35) and a limiter.
- No sound files, so nothing is downloaded and the CSP is unchanged.
- `SOUND_EFFECTS` holds 30 named sounds, each at most about 1.5 s: `arrive`, `pop`, `tick`, `click`, `trap`, `stamp`, `swish`, `whoosh`, `scribble`, `clue`, `good`, `bad`, `unsure`, `clock`, `stop`, `flag`, `attack`, `reveal`, `turn`, `right`, `wrong`, `clear`, `check`, `end`, `lock`, `unlock`, `typing`, `packet`, `scramble`, `crack`.
- `clue` and `check` climb with `step`.
- A wrong answer is a soft bonk, never a buzzer.

### One choice, off at load and never saved

- `soundSetOn` (from a click, which is when browsers allow sound) makes or wakes the context, sets the volume, and plays `pop` once `resume()` has finished (unless Pause motion is on). Off drops the volume to 0 at once, cutting a sound mid-way, and plays nothing.
- `soundListen` keeps every key in step.
- `soundWire(button)` makes a button a toggle: a speaker `svg.sound-icon` showing `.sound-waves` when pressed and `.sound-cross` when not, `aria-pressed`, and a name that never changes.
- `soundPlay(name, step)` does nothing unless sound is available, on, and the context is running.
- `SOUND_TYPING_PAUSE` (700 ms): how long typing must pause before a lab sounds what the typed text has become, so nothing sounds per key.
- `soundShown(element)`: is the element connected and not inside anything `hidden`? A sound that waits (a typing pause, a flag sequence, a run) checks it, because leaving a lab only hides its screen.

### Two kinds of key

- **The banner key:** the static `button#sound-button.sound-button` ("Sound" plus a visually hidden " effects", read "Sound effects"; shown under reduced motion too), before Pause motion, shown by `setUpSoundButton` in `app.js`. Under 600px only its speaker shows. See the banner in [look-and-motion.md](./look-and-motion.md).
- **The summary key:** `button.summary-sound` ("Sound") after Play in each summary's controls row, made by `playerBox`, hidden under reduced motion; its unlisten runs in `state.stop`.
- Both take the motion button's pressed look.
- Whichever key comes first after a hidden status takes the free space (`.header-status[hidden] + .sound-button`, and Pause motion when the Sound key is hidden). At 320px the banner still fits on one line.
- Under 412px the banner's place is hidden while the Sound key shows (it would be a one-letter stub), and the front page's status gives way with "…" just over 600px so the keys stay inside.

### Cues

- A summary's `sounds` and `opening.sounds` (documented in `js/summaries.js`) are `{ at, sound, step }` in their own seconds, grouped by chapter with a comment on what each marks (45–50 per summary, 6–7 per opening).
- `playerTimeline` builds `sounds` with `playerSoundCues`: the opening's cues, the summary's moved later, plus the automatic ones (`attack` at each `effects.attacks`, `clear` at `effects.allClear`, `whoosh` at each zoom), sorted.
- **Rule:** cues only mark something visibly happening; nothing is told by sound alone.

### Sound timing

- `playerSounds(state, upTo)` plays the cues in `(soundLast, upTo]` and remembers `upTo`.
- `playerPlay` sets `soundLast` just before its start (so a cue on a chapter's first moment plays); `playerShow` sets it to null.
- A step over 1.5 s plays nothing, so seeking, chapters and Watch again never burst.
- `playerTick` plays up to the pause or the end before stopping there.
- The player also plays `turn` when the pause opens, `right`/`wrong` on an answer, and `end` at the end card.
- Every summary sound (cues, `turn`, `right`/`wrong`, `end`) goes through `playerSound(state, name, step)`, which plays only while `state.inView` is true. `state.viewWatcher`, an `IntersectionObserver` on the box, keeps that flag, so a summary scrolled off screen plays on silently and its sounds carry on from the current moment when it is back (`playerSounds` still moves `soundLast` on); `state.stop` disconnects it. Never call `soundPlay` directly from the player.
- Reduced motion means no playing, so no sound.
- `soundPlay` stays silent while Pause motion is on (it reads `motion-paused` itself, as the rain does).
- If a phone puts sound to sleep (a call, another app's audio), `soundPlay` skips that sound and wakes it, and every tap or key press while sound is on wakes it too.

## Where they came from

- The player came from an approved sample, with a recorder that rendered it to MP4 (`samples/cia-triad/`, since removed).
- The other 12 summaries were built from reviewed storyboards, `spdd/storyboards/<name>.json` (local, not in the repository), with the build, review and cross-review reports beside them.

## Checking a summary: `check-summary.py`

`spdd/tools/check-summary.py` (local, not in the repository): if you have it, run it after changing a summary:

```bash
python spdd/tools/check-summary.py <challenge-id>
```

- Needs Chrome and the `websockets` package.
- Opens the primer in headless Chrome at six sizes: 1280×800, 375×812, 812×375, 375×667, 360×740, 768×1024.
- `--out` saves chapter-end screenshots.

### What it checks

At every chapter end and middle, the poster and every caption's middle, it reports:
- text under 14px;
- overlapping words;
- text outside the picture;
- console errors;
- caption pacing: on screen at least max(2.5 s, words ÷ 3), at most 3 lines tall;
- a build over 50 ms (run it alone: other work on the machine slows that timing).

For openings, the pause and effects it also checks:
- the opening's captions, and the middle and held end of every zoom;
- the pause's data: 2–3 answers, exactly one right, answers of 30 characters or fewer, evidence of 60 or fewer, a why;
- that the pause (before and after answering) and the end card fit the picture with 14px text and no sideways scroll;
- that no reduced-motion still lands inside a flash or shake;
- it also probes that first still and the openings' own camera pushes, measures the panels against the picture itself, and checks the last caption's pacing.
- It lets a stamp (`.summary-stamp`) cover words, and the brand leave the picture during a zoom.

For sound it also checks the cues:
- known names, inside the summary;
- 20–65 listed;
- at most 3 within 0.3 s;
- `trap`/`stamp`/`attack`/`stop` never twice within 1 s;
- none within 0.3 s of an automatic one.

Without the script (a fresh clone), check a summary by hand in the browser at the sizes above, with and without reduced motion, and watch the console.
