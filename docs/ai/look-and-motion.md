# Look and motion

## What this page covers

How CyberQuest looks and moves: the one dark terminal theme (colour tokens, fonts and the 14px rule), the motion rules (CSS-first, never hiding content, reduced motion and Pause motion), the front page's entrance and the opening scene, buttons drawn as keys, cards (HUD panels, slabs, scenes, compact phone cards and complete rows), the line-drawing icons, the welcome panel, the banner (with Pause motion and the Sound key), the site icon, section titles and the level filter, and the digital rain background. Most of it lives in [`css/style.css`](../../css/style.css), [`js/app.js`](../../js/app.js), [`js/card-scenes.js`](../../js/card-scenes.js), [`js/glyphs.js`](../../js/glyphs.js) and [`js/background.js`](../../js/background.js).

Related pages:
- [README.md](./README.md): how to read these notes and which page covers which files.
- [rules.md](./rules.md): the guiding principles and non-negotiables (colour tokens and 14px text in brief).
- [architecture.md](./architecture.md): screens, routing, script order and dependencies, page width, the frame guard.
- [quizzes-and-primers.md](./quizzes-and-primers.md): the quiz player, question types, primers and the front page's Primers list.
- [labs.md](./labs.md): the six labs.
- [summaries.md](./summaries.md): the animated summaries, their player and their sound effects.

---

## Every challenge (and lab) gets its own card scene and icon

This is a guiding principle (also in [rules.md](./rules.md)); the details are in "Cards can show a scene" and "Icons are line drawings" below.

- When adding a challenge (or a lab), also give its front-page card its own small moving picture that shows what the topic is about, as every existing card has (for example, envelopes swimming past a phishing hook, or a firewall stopping a red packet).
- Don't reuse another card's scene.
- Add:
  - a drawer to `CARD_SCENES` in [`js/card-scenes.js`](../../js/card-scenes.js);
  - its CSS block in [`css/style.css`](../../css/style.css) (after the other scene blocks);
  - the `scene` line in the challenge file;

  following the scene rules in "Cards can show a scene" below.
- It also gets its own icon: a line drawing added to `GLYPHS` in [`js/glyphs.js`](../../js/glyphs.js) and named by its `icon` field (see "Icons are line drawings" below). Don't reuse another item's drawing.

---

## One theme: dark, styled like a terminal

### Colours
- Warm near-black with accents:
  - orange (actions and the digital rain);
  - amber (evidence);
  - peach (links);
  - white (focus);
  - hot pink (advanced);
  - plus a cyan used only for the code terminal's Base64 app (see [labs.md](./labs.md)).
- Taken from a black-and-orange cyberpunk reference: its colours only, never its logo or wording.
- **Every colour is a CSS token** in the single `:root` block at the top of [`css/style.css`](../../css/style.css). Never hard-code a colour in a rule.
- `--accent` is the orange *fill* behind near-black `--on-accent` text, and `--link` is peach link *text*. Keep them separate, because one colour can't be readable as both.
- The header (`--header-*`), front-page welcome panel (`--hero-*`) and evidence text (`--code-text`) have their own tokens.
- There is no light mode or theme switch, and the site uses no browser storage.

### Text size: at least 14px
- **Text a student reads is at least 14px (0.875rem).**
- Only `aria-hidden` decoration in a fixed-size box or a pretend app's frame goes smaller, and each says so in a comment:
  - progress pip numbers;
  - the Pretend Mail title bar, toolbar and "to me" line;
  - the Pretend Browser tab;
  - the code terminal's bar and letter row.
- The labs' own labels and badges (`.address-name`, `.verdict-label`, `.wifi-mark` with `.firewall-goal-result`, `.wifi-stop-site`, `.firewall-badge`, `.firewall-table th`) were 12–13px and are now 14px too, checked with no overlap or sideways scroll at 320px, 375px and 1280px.

### Fonts
- Fonts are tokens too:
  - `--font-body`: Atkinson Hyperlegible Next;
  - `--font-heading`: Space Grotesk, for `h1`–`h3` and `.site-name` (except the summary transcript's chapter headings and the Firewall Rule Builder's "Each test connection", which keep the text's own font);
  - `--font-mono`: Atkinson Hyperlegible Mono, for evidence, attachments and lab text.
- Self-hosted in `fonts/` with their OFL licences, loaded by `@font-face` with `font-display: swap` and system fallbacks.
- Card-scene lettering keeps the system monospace on purpose.
- Never load fonts from another server (the CSP blocks it).

---

## Motion is CSS-first and never hides anything

### The rules
- Any new animation that loops for ever must join the **Pause motion rule** (unless it is inside `.card-scene`). See "Pause motion" under the banner below.
- Animations change only opacity and position, so content is in the page (and readable by screen readers, and clickable) from the start.
- One `@media (prefers-reduced-motion: reduce)` block at the end of `style.css` switches every animation and transition off, except inside `.summary-picture`, whose animations never run under reduced motion: the summary player only freezes them to show still pictures, so they are kept for that (see [summaries.md](./summaries.md)).
- `prefersReducedMotion()` in `quiz.js` skips the score count-up.

### Quiz motion (details in [quizzes-and-primers.md](./quizzes-and-primers.md))
- Evidence lines are separate `.evidence-line` rows that fade in one after another.
- The final score has a `.visually-hidden` copy for screen readers while the on-screen copy counts up.
- The progress pips are decorative (`aria-hidden`).
- The question slide-in and the answered pip's flash are one-off, so they aren't in the Pause motion rule.

### The front page's entrance
Plays only on the first visit, in this order.

1. **The welcome panel** (`hero-enter`, added by `setUpHero` rather than written in the HTML, so without JavaScript nothing waits to appear):
   - its border (the `box-shadow` outline, slab edge and shadow) fades in over 0.5s (`hero-border-in`, from four transparent shadows matching its resting ones; a `box-shadow` can fade without flattening the 3D);
   - its 2px `--accent` top edge `.hero::after` grows out from the middle (`hero-edge-in`, 0.4s) like the opening's seam;
   - its picture fades up to 0.25 (`hero-scene-in`, 0.2–0.8s);
   - its 7 `.hero-content` lines rise in with `card-in` (0.3s) from 0.25s, 60ms apart by their `--line`, set by CSSOM.
2. **The section headings and the level filter** (`sections-enter` on `#home-screen`, also added by `setUpHero`):
   - "Challenges" rises in with `card-in` at 0.55s;
   - its underline grows at 0.6s (`section-line-in`);
   - its intro and the filter row rise at 0.6s;
   - the level keys pop in from 0.65s, 50ms apart by their `--order` (set by CSSOM in `setUpLevelFilter`), with `level-key-in`, which has only a `from` frame so the pressed "All" ends pushed in.
3. **The cards** (`cards-enter`) from 0.85s, 50ms apart.
4. **Primers:**
   - the Primers heading rises in at 0.75s + `--first-primer` × 50ms (the first primer tile's position), and its underline and intro 50ms later;
   - each level column's heading rises in just before its first tile (`.cards-enter .primer-column-head`, `--first`), and its tiles (`.cards-enter .primer-column-list > li`) follow the challenge cards in the same `cards-enter` wave; both join the opening's pause rule.
5. **Labs:** "Labs" rises in at 0.75s + `--first-lab` × 50ms (the first lab card's position, counted past the primers by one running position in `renderHome` and set on `#home-screen`, so 0.1s before that card), and its underline and intro 50ms later.

Rules for the entrance:
- Only the border (`box-shadow`), edge, picture and lines move, and `.hero` itself never fades.
- `stopCardEntrance` removes all three classes (`hero-enter`, `sections-enter`, `cards-enter`), and `cards-enter` from all three lists.

### The opening scene
`div#opening`, static and `aria-hidden` right after the rain canvas, with nothing focusable.

**When it plays:**
- On every full page load, never on hash changes, for 2.6s.
- These skip to the doors: a load whose address already has a hash (such as a shared link to a challenge), and a reload or Back/Forward load (`loadedAgain`: `performance.getEntriesByType("navigation")[0].type` is `reload` or `back_forward`, the browser's read-only record, not storage). `setUpOpening` moves every animation in `#opening` to `--opening-doors`, read from CSS, so it waits about 0.75s.

**Timeline:**
- 0–0.4s: the `--accent` seam (`.opening-seam`) between two `--card` vault doors grows from the middle.
- 0.1–0.8s: a bevelled 3D shield turns in from edge-on (`opening-turn`, `ease-out`, to −12°/12° at 75%; a strong curve finished the turn in 0.15s, because timing applies per keyframe stretch). It rests turned and tipped back (`rotateY(-22deg) rotateX(10deg)`), then one `opening-sway` (0.8–2s, not a loop) eases it to −12°/6°. Facing straight on, the sides would hide behind the face and it looked flat.
- 0.6–1.5s: a scan ring (`.opening-ring`: a `--border` track, an `--accent` sweep arc and a faint trail) turns once.
- 0.8s: the eye opens; 1.2s: the pupil glances.
- 1.6s: unlocked – the light turns from `--wrong` to `--correct`, a `--key-shine` glint crosses the shield, and `--link` pulses run up and down the seam.
- 1.8s: the seal and the seam fade.
- 1.85–2.6s: the doors swing inward on their outer edges (`rotateY(±92deg)` under `perspective: max(600px, 100vw)`) and darken with `brightness(0.3)`.

**The shield:**
- Its thickness is ten `svg.opening-layer` copies stacked 1.2px apart (12px) behind its face in a `preserve-3d` `.opening-badge`.
- Their depths come from `:nth-child` rules, because the CSP forbids `style` attributes.
- Their colour is `--key-edge`, and the back five are mixed towards `--bg` with `color-mix()` (50% → 10%; older browsers keep one colour).
- The face is bevelled by two gradients in its `<defs>`:
  - `#opening-rim` (`--link` → `--accent` → `--key-edge`, lit from the top left) fills the shape;
  - `#opening-face` (half `--accent`/`--key-edge` → `--accent` → `--accent-hover`) fills the same shape scaled to 0.8.
- The stop colours are set by class in CSS (as the Password Lab's vault does, see [labs.md](./labs.md)), and the fills are SVG `fill` attributes.
- `.opening-badge-box` (which holds the perspective) has a drop-shadow and a `--card-glow` glow.
- The shield path is written once (`path#opening-shape` in the face's `<defs>`) and reused with `<use href>` by the layers, the face, its inset and the glint's `clipPath`.
- Its size is `--opening-badge` (`clamp(64px, 14vw, 96px)`), and the ring and the gap follow it.
- The shared moments are custom properties on `.opening` (`--opening-unlock`, `--opening-doors`, `--opening-end`).

**How it starts and ends:**
- CSS draws it from the first paint (a JS-built overlay would let the page flash first), and `opening-gone` hides it at `--opening-end` even without a script.
- `setUpOpening` in `app.js` (called first, and holding no timings) removes it:
  - on that animation's `animationend`;
  - or at once on the first `pointerdown`/`keydown` (the key still does its job);
  - or straight away if the scene has already ended (`visibility: hidden`) before the script ran on a slow connection.
- While its doors are still shut, `body:has(#opening:not(.opening-open))` pauses the front page's entrance (the welcome panel's border, edge, picture and lines, the section headings, underlines, intros and filter keys, and the cards) in its delay, so it plays as the doors start to open. `setUpOpening` adds `opening-open` on the left door's `animationstart` (`opening-swing-left`) and in `skipToDoors`, or the scene's removal releases it.
- It is one-off, so it isn't in the Pause motion rule; the button is under the doors, so pressing it skips them.
- Under reduced motion the reduce block hides it (without that, the global `animation: none` would leave the doors shut) and `setUpOpening` removes it.

---

## Buttons are drawn as keys

### How a key is drawn
- Only `box-shadow` (an edge underneath) and `transform`, never layout, so pressing never moves anything else.
- Orange keys have an orange `--key-edge` edge.
- **Dark keys** rest quiet with `--key-quiet`, a `--key-border` edge of the same height, and get the orange edge when lifted or selected, so the main action stands out. The dark keys are: `button.option`, `.option-check`, `.move-button`, `.example-button`, `.code-tab`, `.motion-button`, `.level-button`, `button.wifi-stop`, `.button-link.secondary`, `.lab-choice label`, `.sort-choice`.
- Key colours and shadow recipes are `--key-*` tokens.

### The keys section of `style.css`
- All states live in one "Buttons that feel like keys" section near the end of `style.css`, in this order:
  1. raised (then quiet at rest for dark keys);
  2. lifted;
  3. selected;
  4. pressed;
  5. settled;
  6. chosen;
  7. email parts (and evidence lines);
  8. settings rows.
- Each is written to win over the ones above it, so keep that order.

### Special cases
- **Settings rows** are `.option` rows but never `.option-check`, so they never take the selected look; they lie flat and only highlight on hover.
- **Quiz answers** (`.options button.option`, `.options .option-check`) rest flat too (no edge, one rule right after "quiet at rest"), and lift into the key under the pointer. The café lab's prediction rows aren't in `.options`, so they keep the quiet edge.
- **Selected** (ticked rows, the chosen radio) uses `:has(input:checked)`; `reveal` marks the student's own answer or email part with `chosen`.
- **Sort questions' group keys** (`.sort-choice`) share the `.lab-choice` radio-key rules, and their selected rule names the box (`.sort-item .sort-choice:has(input:checked)`), so it beats settled and the chosen group stays visible after Check, as a ticked row does.
- **Tick boxes, radio dots and settings switches** are the real inputs drawn with `appearance: none`, with a `forced-colors` fallback to the browser's own.
- Lift effects are only inside `@media (hover: hover)`, and an empty `touchstart` listener in `app.js` lets phones show the pressed look.
- The café lab's address start (`.wifi-scheme`) is a button that never looks like a key.
- The welcome panel's buttons and every other key (apart from card keys, below) stay orange.

### Card keys
- **Challenge cards** (and the Gauntlet's) have a small arrow key: `createCard` puts the facts and the link in `div.card-foot`:
  - from 600px a flex row: facts left, the `→` key right, the facts' pills 8px padded so "Intermediate" fits; never positioned, so the link's card-wide layer still measures from the card;
  - under 600px `display: contents`;
  - the link's name is still "Start <title>".
- **Lab cards** keep their full-width "Open lab" key.
- **Slanted ends:** front-page card keys (`.card .button-link`) have their word in a cut `span.key-face` that holds the orange face and the shine, inside a `span.key-slab` (both made by `cardKey` in `app.js`). The slab carries the edge, a drop-shadow `filter` (`--key-slab-quiet` at rest, `--key-slab`, `-lifted`, `-pressed` when lit) instead of `box-shadow`, and the lift and press.
- **Quiet at rest:** a dark `--key` face with `--link` text and a `--key-border` edge, so the cards' pictures and titles lead. They light up orange (`--accent`, `--accent-hover` under the pointer, `--on-accent` text, the orange edge and the shine) only on:
  - `:hover` (inside the hover query; the whole card is the link);
  - `:focus-visible`;
  - `:active` (so phones flash orange when tapped).
- **The whole card is the link.** The link itself stays uncut, see-through and plain (it keeps its focus outline, and is never positioned, filtered or moved in any state), because its `::after` is an invisible layer stretched over the card's panel (`inset: 1px`, `z-index: 1`, cut to `--hud-shape`, so the cut corners aren't part of it). So clicking, Ctrl-clicking or tapping anywhere on the card opens the challenge or lab, and pointing at or pressing anywhere on it lifts or presses the key through the link's own `:hover`/`:active`.
  - Never put a `filter`, `transform` or `position` on the link: it would trap the layer inside the key.
- Card text can't be selected with the mouse.
- A challenge card's `.card-facts` have `margin-top: auto` (and the key right after them `margin-top: 0`), so the facts sit just above the key and line up across a row when a title or summary wraps. Lab cards have no facts, and the phone grid sets its own margins.
- These card-key rules come last in the keys section, and the forced-colours block resets the filter on `.key-slab`.
- **The shine** is a `z-index: -1` `.key-face::before` gradient (`--key-shine`, in a `position: relative; z-index: 0` face) that sweeps behind the word (`key-sweep`, 4s, delayed by `--i` so cards are out of step). It shows (`opacity: 1`) only while the key is lit, and keeps its animation running while hidden so the speed control and Pause motion are unchanged. It rests off the face, so reduced motion shows a plain key.
- In high-contrast mode, cards and card keys fall back to plain system-colour borders (the card gets a `CanvasText` border and its plate is `display: none`).

---

## Cards can show a scene

A small moving picture of the card's topic.

### Drawing a scene
- A challenge or lab names one with the optional `scene` field.
- [`js/card-scenes.js`](../../js/card-scenes.js) holds the `CARD_SCENES` drawers, which build SVG or HTML with `createElement(NS)` and `textContent`.
- `app.js`'s `addScene` puts a decorative `aria-hidden` band (`.card-scene`) first in the card and never names a scene.
- CSS draws and moves each scene with transform/opacity keyframes.
- An unknown scene name draws nothing. Every card now has a scene.
- Top-level names in `card-scenes.js` start with `scene`/`SCENE_` or are `CARD_SCENES`.
- Use negative animation delays so the paused picture is complete.

### Speed and off-screen pausing
- Scenes run all the time while their card is on screen.
- `addSpeedControl` in `app.js` sets the speed of every CSS animation inside a card (its scene and its Start button's shine, but not the card's own entrance or any transition) with `updatePlaybackRate`:
  - `CARD_SLOW_SPEED` (0.25) at rest;
  - 1 while the pointer is over the card or focus is inside it;
  - updated on `pointerenter`/`pointerleave`/`focusin`/`focusout` (using `event.relatedTarget`, not a frame-delayed `:focus-within` check) and the band's `animationstart`.
- CSS durations are full speed. Never change speed through `animation-duration`, because that makes the picture jump.
- `addSpeedControl` also has `offScreenWatcher`, an `IntersectionObserver`, give a card scrolled out of view the `off-screen` class, and CSS pauses its scene and key shine with `animation-play-state: paused !important`, so a phone doesn't animate the cards it can't show; they carry on from the same spot.

### The band
- Top-right (3px down and 1px in, below the orange top line and inside the outline, with a square corner) and 96px tall, so it never reaches the summary.
- Masked to fade out.
- Opacity 0.3 at rest and 0.4 when active, which keeps the title at least 4.5:1.

### Paint brightness
- Scene paints are never brighter than luminance 0.65 (the brightest today is the peach `--link`, about 0.61; amber `--code-text` is 0.53).
- Light strokes use `--muted`, never `--text`, because the title's 4.5:1 check over the 40% band assumes nothing brighter.

### Scenes outside the cards
- The front page's welcome panel uses one too, `CARD_SCENES.defender` (see "The welcome panel" below).
- The start screen shows its challenge's card scene too: `showStartScene` in `app.js`, called by `route()` right after `openChallenge`, removes the panel's old `.card-scene` and calls `addScene(startPanel, …)`, at the card's size and resting 0.3 opacity (only `top: 0; right: 0` differ, because the panel's borders are real), with no speed control or tilt.

---

## Icons are line drawings

### The style
- Every challenge, the Sentinel Gauntlet and every lab has its own small line drawing in the banner logo's style: peach `--glyph-line` lines, one orange `--glyph-mark` detail that tells the story, round ends, no fills.
- Never an emoji: each operating system drew those differently and they clashed with the theme.
- The labs' own in-tool symbols (the café's stops, the Secret Code tabs, the address sign) are lab data and stay emoji.

### `js/glyphs.js`
- [`js/glyphs.js`](../../js/glyphs.js) is loaded after the lab files and before `question-types.js`; top-level names start with `glyph`/`GLYPH`; no dependencies.
- `GLYPHS`: name → a list of `[part, path]` strokes on a 24×24 grid, where part is `line`, `mark`, `line-dot` or `mark-dot` (a dot is a path of no length, `M x yh0`, drawn 1.8× thicker).
- Paths are literal strings, so a student changes an icon by editing one.
- The `icon` field of a challenge, `GAUNTLET` or a lab holds a drawing's name: `hook`, `password-field`, `triad`, `compass`, `phone-check`, `keycard`, `infected-file`, `guarded-network`, `padlock`, `cracked-page`, `ai-chip`, `log-lines`, `code-bug`, `shuffle-shield` for the Gauntlet (the banner's shield), `vault-dial`, `address-lens`, `cipher-wheel`, `cafe-wifi`, `brick-wall`, `alarm-bell`; plus `open-book` for `index.html`.

### Functions
- `glyphIcon(name)` builds an `aria-hidden`, `focusable="false"` `svg.glyph` with `createElementNS`/`setAttribute` (each stroke's class is `glyph-<part>`). For a name that isn't a drawing (an emoji, say) it returns a `span.glyph-text` showing it as written, so a new challenge shows something while its drawing is made.
- `glyphInline(name)` wraps it in `span.glyph-inline` (about 1.15em, `vertical-align: -0.2em`, a 0.35em gap after it, because a flex box drops a typed space) for icons beside a name: the question header's source line, a mixed round's "Your answers" rows and recap headings, and "Read the primer first".
- `glyphFillSlots()` (called once by `app.js` before the front page is drawn) fills the icons written into `index.html` as empty `data-glyph` slots (today only `#primer-link`).

### Sockets and sizes
- Elsewhere the drawing sits in a socket, `.glyph-socket`: a `--bg` square with a 1px `--accent` outline, 6px corners and a `0 0 10px var(--card-glow)` glow.
- `.glyph-round` makes labs' sockets round, so challenges and labs differ without colour.
- Each place sets `--socket-size`, `--glyph-size` and `--glyph-weight` so lines look about 2px:

  | Place | Socket / glyph / weight |
  |---|---|
  | Card | 48 / 30 / 1.6 (32 / 22 / 1.9 on phones) |
  | Primer tile | 40 / 24 / 1.8 (32 / 20 / 1.9 on phones) |
  | `.big-icon` on the start, primer and lab screens | 64 / 40 / 1.5 (the lab screen's round) |
  | "Try it hands-on" | 36 / 22 / 1.9 (round) |
  | Inline | 1.15em / 2 |

### Lit state
- Lit with focus inside a card (`:focus-within`), on a primer tile's `:focus-visible` or `:active`, and under the pointer (inside the hover query).
- The mark turns `--glyph-mark-lit` and the glow grows to `0 0 14px 2px`.
- Only colours and `box-shadow` change, on the socket, never the card link, so nothing moves and nothing needs the Pause motion rule.
- In forced colours every stroke is `CanvasText` with `!important` (browsers don't recolour SVG strokes).

---

## Cards are HUD panels

Like sci-fi console screens: the top-left and bottom-right corners are cut (`--hud-shape`, `--hud-cut` 18px) and a 2px orange line runs along the top.

### The plate
- All of it is drawn by the card's **plate**, `span.card-plate` (`aria-hidden`, added first in every challenge and lab card by `addPlate` in `app.js`, after the scene so it ends up before it).
- It is an absolutely placed layer the card's size, `z-index: -1` in the `z-index: 0` card, so it sits behind the card's words, and `pointer-events: none`.
- The card itself paints nothing and never moves.
- A `clip-path` would also cut off anything drawn around the plate, so the plate stays uncut.
- It paints the 1px `--border` outline as a background of two half-height 45° gradients that are see-through in the cut corners (the stop is `--hud-cut` × 0.7071, because an angled gradient measures along the diagonal).
- Its panel is `.card-plate::after`, 1px inside (`--card`, `z-index: -1` inside the plate, cut to `--hud-shape`, which uses `--hud-inner-cut`, 0.6px shorter, so the outline stays 1px wide along the cuts too). The pointer light `.card-plate::before` shares it.

### The slab
- The slab is the plate's `filter` of drop-shadows that copy the painted shape:
  - `--card-slab`: a 6px `--card-edge` edge and a soft shadow;
  - `--card-slab-glow`: plus the orange glow;
  - `--card-slab-lifted`: lifted, with the glow.
- Every chain is 3 parts long so transitions blend.
- **Never draw the outline with drop-shadows:** four 1px shadows in every chain made the front page about four times slower (16 instead of 60 frames a second).
- The welcome panel keeps `--card-raised`.

### Cards are slabs: tilt and light
- `addTilt` in `app.js` writes only where the pointer is (`--pointer-x`/`--pointer-y`, -0.5 to 0.5).
- CSS turns that into a lift (`perspective(900px) translateZ(12px)`) and a tilt of at most 6° that brings the pointer's corner forward, applied to the plate only (`.card:hover .card-plate`; the card gets `z-index: 1`).
- Plus a faint `.card-plate::before` light (`--card-light`, at most 5% white, because more would cost the title over the 40% scene its 4.5:1).
- Tilt and light are only inside `@media (hover: hover) and (prefers-reduced-motion: no-preference)`.
- Keyboard focus lifts the plate without tilting.
- Only `transform` and `filter` change.
- **Only the plate tilts, never the words.** A layer with a 3D transform (and a filter) is drawn once as a picture and then stretched and skewed, which made the cards' text soft and slanted. So the title, summary, facts and key stay flat and sharp on top of the moving plate (the scene stays flat too).
- **Never put a `transform` or `filter` back on `.card` for the hover or focus look.**

---

## Compact cards on phones

Under 600px, in one `@media (max-width: 599px)` block after the card rules.

### Layout
- Each card is a named-area grid on plain `.card`: `"icon title" minmax(32px, auto) / "summary summary" / "facts facts"`.
- Padding 14px; cards 12px apart.
- The icon (a 32px socket, exactly the row's least height, so the sum below holds) sits beside the title (line-height 1.25).

### The picture as a watermark
- `.card .card-scene { transform: scale(0.5); transform-origin: top right }`.
- Because a long title runs right under it on a phone, it is only a faint watermark there: opacity 0.2 at rest (0.3 when the card is pointed at or focused) and a left fade across 60% of the band instead of 40px.
- The band keeps its 220x96 box, so pixel-laid scenes, clip and masks shrink together; the start and welcome panels keep full size.
- The layout keeps it above the grey summary: band bottom 3 + 96 x 0.5 = 51 <= summary top 14 + 32 + 6 = 52, so change those numbers together.

### The link and chevron
- The key isn't drawn (`.card .key-slab { display: none }`); a challenge card's `.card-foot` is `display: contents`, so its facts and link are grid items as before.
- The link spans the grid (`grid-area: 1 / 1 / -1 / -1`, `align-self: stretch`, `min-height: 0`, `margin-top: 0`, `border-radius: 0`), so its own `a:focus-visible` outline with `outline-offset: 16px` (padding + 2) rings the whole card.
- Its name ("Start <challenge>" / "Open lab: <lab>", always starting with the key's own words so voice control finds it) and Tab order are unchanged.
- A peach chevron (the link's `::before`, a CSS-drawn ">" placed against the card at its bottom right; a lab card's summary keeps 24px of room for it) lights `--accent-hover` under the pointer and `--accent` on focus or press.
- Touch screens (`hover: none`) get a 5% `--card-light` tint on the link's `::after` while pressed.

### Other rules
- Every part rule is `.card .card-...`, because the start screen's `#quiz-facts` also has `.card-facts`.
- A forced-colours reset (after that block) removes the link's LinkText border on phones.
- Result: at 375x812 this took the page from 6,477 to 4,030px and the Labs heading from 4,922 to 3,148px.

---

## Rows stay complete, and short rows share

### Columns
- `.challenge-grid` has fixed column counts: 1; 2 from 600px; and from 880px six narrow columns where each card takes two (`.challenge-grid > * { grid-column: span 2 }`), so three cards fill a row and each is 260px or wider.
- There are no "coming soon" cards (removed on request). New cards are added only on request (the sixth lab, the Sign-In Log Hunt, was). Instead a short row shares its spare room among its cards rather than stretching one.

### The challenge list (`.challenge-grid:not(.lab-list)`)
- When the last row has two cards, the last card (`:last-child:nth-child(3n + 2 of :not([hidden]))`) and the one before it (`:nth-child(3n + 1 of :not([hidden])):nth-last-child(2 of :not([hidden]))`) take three columns each, so Spot the Bug and the Sentinel Gauntlet share the last row.
- A lone last card (`3n + 1`) takes all six.
- On two columns (600–879px only) a lone last card spans both, having no neighbour.
- `of :not([hidden])` counts only the cards the level filter shows, so the always-shown Gauntlet shares with whichever card is beside it (Intermediate, Advanced) or completes a full row (Beginner). Browsers without `of S` leave the row short.

### The lab list
- Puts its spare room in its first row instead, so the feature card leads (see [labs.md](./labs.md) and [architecture.md](./architecture.md) for the `lab-feature` card):
  - `:first-child:nth-last-child(3n + 2)` and `:nth-child(2):nth-last-child(3n + 1)` take three columns each (with five labs, the Password Strength Lab and Web Address Inspector shared the first row; with six, both rows are full threes and these rules don't apply, so the feature card takes an ordinary third and keeps its larger title and socket);
  - `:first-child:nth-last-child(3n + 1)` takes all six;
  - on two columns an odd count gives the first lab the whole first row.

### Other rules
- The primer columns' lists have their own 2-column rule (see [quizzes-and-primers.md](./quizzes-and-primers.md)).
- `.card[hidden] { display: none }` is scoped because `.card` sets `display`.
- Don't go back to `auto-fill` without replacing these rules.

---

## Section titles and the level filter

### Section titles
- Each `.section-title` ("Challenges", "Labs") has a permanent 56px, 2px `--accent` underline (`::after`, block, `transform-origin: left`).

### The level filter
- Sits under the Challenges heading and its intro line ("Quick quizzes, with an explanation for every answer.").
- `div#level-filter` (`role="group"`, "Show challenges by level", with an `aria-hidden` "Show:") gets its buttons from `setUpLevelFilter` in `app.js`:
  - "All" (`CHALLENGES.length`, like the welcome panel's count);
  - one `button.level-button` per `difficulty` the challenges use, in the order they first appear;
  - each named "<level> <count>" (the count in an outlined `span.level-count`, `currentColor`), so a new challenge or level is counted with no change to `app.js`.
- Exactly one is pressed (`aria-pressed`, the same orange pushed-in look as the Pause motion button, sharing its rule in the keys section).
- `showLevel` sets `hidden` on the challenge cards (`data-level`, set in `renderHome`) of other levels, never rebuilding or moving them.
- The Sentinel Gauntlet has no level and always shows, and primers and labs aren't filtered.
- The state is said on screen by the pressed button only; a visually hidden polite live region (`#level-status`, empty at load) says "Showing all 13 challenges, plus the Sentinel Gauntlet" or "Showing 5 beginner challenges, plus the Sentinel Gauntlet" (the Gauntlet has no level, so it shows under every choice and is named every time).
- Nothing is saved: the filter stays while moving between screens and resets on reload.
- Pressing a level button calls `stopCardEntrance()` first (as opening a challenge or lab does), so cards shown again appear at once instead of replaying the staggered entrance.

---

## The welcome panel

`#welcome.hero`.

### The slab
- A slab like the cards: `--card-raised` under its thin orange edge, a 2px `--accent` top line drawn by `.hero::after` along the straight part of its rounded top, and the same pointer light.
- It tilts at most 3° (`* 6deg`, half the cards' angle because it is about four times wider), only under the pointer and never on focus, because it holds `#home-heading`, which is focused on most visits (coming back from a card focuses that card instead, see [architecture.md](./architecture.md)).
- `transform-style: preserve-3d` lets `.hero-content` float forward (`translateZ(24px)`) on hover, so **nothing on `.hero` itself may set `overflow`, `opacity`, `filter` or a mask**.

### The picture and text
- Its picture is `CARD_SCENES.defender` on its own 320×200 grid, added by `setUpHero` in `app.js` with `addScene`, covering the panel's right side at a fixed opacity 0.25 with no speed control.
- Over its brightest part only peach and white text pass 4.5:1, so the panel has no `--muted` text.
- The challenge and lab counts come from `CHALLENGES.length` and `LABS.length`.

### The buttons
- "Pick a challenge", "Read a primer" and "Try a lab" (in page order; the last two dark keys) are buttons (`addJump`) that scroll to and focus `#challenges-heading` / `#primers-heading` / `#labs-heading` without changing the address, because a `#section` link would go through `route()` (see [architecture.md](./architecture.md)).
- "Read a primer" is hidden while no challenge has a primer (`.button-row .button-link[hidden]`).
- The panel has no primer count, since a small number would undersell it while primers are added one by one.
- The "Not sure where to start?" path is plain links in `index.html`, since `app.js` never names a challenge or lab.

---

## The banner

### Logo and effects
- A shield-and-eye logo inside the `.site-name` link (inline SVG, `aria-hidden`, colours from classes because the CSP blocks inline styles).
- The pupil glances, a `header::after` glint runs along the bottom line, and a cursor after the name blinks five times then stays lit.
- `header` has `overflow: hidden` so the glint can't widen the page.

### Place and status
- `route()` calls `showPlace(title)`, which shows either, never both:
  - "/ <title>" (`#header-place`, shortened with "…") inside a challenge or lab;
  - "Sentinel on watch" (`#header-status`, its words in `#header-status-text`) on the front page.
- Neither sets `display`, because the site has no global `[hidden]` rule. Only the phone query hides the status with `display: none`, and under 360px `.header-place` is hidden too, because only two letters of the name would fit.

### Pause motion
- At the far right is the **Pause motion** button (`#motion-button`), a toggle: its name is always "Pause motion" and `aria-pressed` carries the state.
- On phones under 600px it shows just "Pause", with " motion" in `.motion-more` visually hidden, and the status is hidden.
- `setUpMotionButton` in `app.js` toggles the `motion-paused` class on `<html>` and swaps the status words to "Motion paused". Nothing is saved, so motion is back after a reload.
- **The Pause motion rule:** CSS pauses only the looping groups with `animation-play-state: paused !important`:
  - every `.card-scene` descendant;
  - `.key-face::before`;
  - `.logo-pupil`;
  - `header::after`;
  - `.status-light::after`;
  - `.evidence-line::after`.

  So pictures freeze where they are and carry on when resumed, while one-off motion (card entrance, the cursor's five blinks, answer effects, lab runs and their `animationend` handlers) still finishes.
- The speed control's `updatePlaybackRate` never changes the play state.
- The rain and the summary player watch `motion-paused` themselves (see "The digital rain background" below and [summaries.md](./summaries.md)).
- Its pressed look (pushed in 3px, orange face, ▶ icon drawn with borders) is the keys' selected state.
- Under reduced motion the button is hidden.

### The Sound key
- Just before Pause motion is the **Sound** key for the site's sound effects (summaries, quizzes and labs), off at load and hidden when the site owner sets `SOUND_ENABLED` to `false` (in [`js/sound.js`](../../js/sound.js)). Full details are in "Summaries can play sound effects" in [summaries.md](./summaries.md).
- It is the banner's static `button#sound-button.sound-button` ("Sound" plus a visually hidden " effects", read "Sound effects"; unlike Pause motion it stays under reduced motion), shown by `setUpSoundButton` in `app.js`; under 600px only its speaker shows. It takes the motion button's pressed look; the reduce block hides only Pause motion, never the Sound key.
- Whichever key comes first after a hidden status takes the free space (`.header-status[hidden] + .sound-button`, and Pause motion when the Sound key is hidden); at 320px the banner still fits on one line.
- Under 412px the banner's place is hidden while the Sound key shows (it would be a one-letter stub), and the front page's status gives way with "…" just over 600px so the keys stay inside.

---

## The site icon

- `icon.svg` is the banner's shield, solid, on a 24×24 grid.
- As a standalone file it can't read the CSS, so it writes the `--accent`, `--on-accent` and `--link` values out.
- In its comment, never write a double hyphen: it isn't allowed in an XML comment and breaks the file.
- `icon-32.png` and `apple-touch-icon.png` (180×180 on `--bg`) are that SVG drawn by the browser onto a canvas at those sizes; redraw them if the SVG changes.
- `index.html` links all three with relative paths.
- Its `<head>` also has:
  - a meta description;
  - `theme-color`;
  - the robots `noindex` tag (see Deployment in [rules.md](./rules.md));
  - `<meta name="referrer" content="no-referrer">`;
  - `rel="preload"` links (with `crossorigin`, which fonts need) for the four font files the front page uses;
  - Open Graph/Twitter tags for shared links. Those (`og:url`, `og:image`, the touch icon) are the only full web addresses, because other websites read them.

---

## The digital rain background

### The canvas
- Drawn by the self-contained [`js/background.js`](../../js/background.js) on a fixed, `aria-hidden` `<canvas id="digital-rain">` behind everything (`z-index: -1`, `pointer-events: none`), so panels with their own background hide it.
- Its colour is the `--rain` token.
- The canvas is `100lvh` tall, and the `resize` handler returns early when its size and `devicePixelRatio` (`rainRatio`) haven't changed, because phones send `resize` while their address bar slides away and refitting would wipe the rain.

### Strength and contrast
- It is three-quarter strength except while the front page shows (CSS `body:has(#home-screen:not([hidden]))`).
- No character is drawn brighter than alpha 0.28 (once per spot).
- `--muted` is a warm grey `#b9b4ad`, so even grey helper text keeps 4.5:1 (5.8:1) over it. **Don't darken `--muted` or brighten the rain without re-checking that.**

### Reduced motion and Pause motion
- Under reduced motion it draws one still picture.
- While `<html>` has `motion-paused` (`rainPaused()`) its `requestAnimationFrame` loop stops completely (`rainAnimate` returns without asking for another frame), drawing a still picture after a resize.
- A `MutationObserver` on `<html>`'s class (`rainPauseWatcher`) calls `rainStart()` when the class goes, so `app.js` still never knows the rain exists, and `rainRunning` keeps it to one loop.

### Independence
- Every top-level name in it starts with `rain`/`RAIN_` (classic scripts share one global scope).
- It is loaded last and nothing depends on it; `quiz.js` and `app.js` don't know it exists (see script order in [architecture.md](./architecture.md)).
