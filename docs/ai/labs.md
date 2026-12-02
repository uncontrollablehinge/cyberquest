# Labs

## What this page covers

This page holds the detailed notes on CyberQuest's labs: the lab format and how a lab is added, how lab cards (with their "Goes with" line) are drawn on the front page, the lab screen and its panel, and then one section for each of the six labs (the Password Strength Lab, the Web Address Inspector, the Secret Code Playground, What Can the Café Wi-Fi See?, the Firewall Rule Builder and the Sign-In Log Hunt). Read [rules.md](./rules.md) first. Related pages: [architecture.md](./architecture.md) (screens, routing, script order), [quizzes-and-primers.md](./quizzes-and-primers.md) (challenges, the `labs` field and the results screen's "Try it hands-on"), [look-and-motion.md](./look-and-motion.md) (cards, scenes, icons, keys, "Rows stay complete", motion) and [summaries.md](./summaries.md). The index of all pages is [README.md](./README.md).

Files: [`js/labs.js`](../../js/labs.js), [`js/labs/`](../../js/labs/) ([`password-strength.js`](../../js/labs/password-strength.js), [`web-address-inspector.js`](../../js/labs/web-address-inspector.js), [`secret-code-playground.js`](../../js/labs/secret-code-playground.js), [`cafe-wifi.js`](../../js/labs/cafe-wifi.js), [`firewall-rule-builder.js`](../../js/labs/firewall-rule-builder.js), [`sign-in-log-hunt.js`](../../js/labs/sign-in-log-hunt.js)), the lab parts of [`js/app.js`](../../js/app.js) and the lab rules in [`css/style.css`](../../css/style.css).

## Labs are plug-in tools

### The lab format

- [`js/labs.js`](../../js/labs.js) creates the empty `LABS` list and documents the lab format (its top comment is the source for the format).
- Each `js/labs/<id>.js` pushes `{ id, icon, title, summary, intro, setup(container) }`.
- Unlike data-only challenges, a lab carries its own small logic in `setup`.
- `setup` builds the tool **only inside the container it is given** and **never sends, fetches or saves anything the student types**.

### Adding a lab

- Adding a lab means a new file plus one `<script>` tag after `labs.js` (lab files load in card order; see the script order in [architecture.md](./architecture.md)).
- A new lab also needs its own card scene and its own icon, never reused from another item (see "Every challenge gets its own card scene" in [rules.md](./rules.md), and the scene and icon rules in [look-and-motion.md](./look-and-motion.md)).
- `app.js` never names a lab.

### How challenges point to labs

Challenges point to their labs with the `labs` field (shown on their results screen as "Try it hands-on", see [quizzes-and-primers.md](./quizzes-and-primers.md)):

- Password Power-Up → Password Strength Lab
- Spot the Phish and Browse Smart → Web Address Inspector
- Encryption Explained → Secret Code Playground
- Guard the Network → Firewall Rule Builder and the café Wi-Fi lab
- Log Detective → Sign-In Log Hunt

## Lab cards on the front page

### The Labs section (a bento)

- `app.js` draws a card per lab in the front page's Labs section: `ul#lab-list.challenge-grid.lab-list`, a bento.
- The first lab in `LABS` gets `lab-feature` and leads the first row (sharing it with the next lab when two are left over; see "Rows stay complete" in [look-and-motion.md](./look-and-motion.md)).
- From 600px the feature card has:
  - a 64px socket;
  - a 1.625rem title;
  - a 1.0625rem summary capped at 30em;
  - its scene at `scale(1.6)` with the cards' usual 0.3/0.4 opacity;
  - a 14rem key.
- A lab card opens `#lab-<id>` on the `#lab-screen`.

### The "Goes with" line

- Each lab card shows a "Goes with" line: `p.lab-goes-with`, built by `createGoesWith` from `labPartners(lab)`.
- `labPartners(lab)` returns the challenges whose `labs` include it, in card order; there is no line when no challenge offers it.
- The line is:
  - a mono `--muted` "Goes with";
  - a visually hidden ": ";
  - one `span.lab-goes-chip` per challenge (its `glyphInline` icon and title), with a visually hidden ", " between them and a 14px gap on screen,
  - so screen readers hear "Goes with: Spot the Phish, Browse Smart".
- The chips are plain text, **never links** (the whole card is the lab's link), so they look like a label too: the whole line is `--muted` 14px text with no pill, background or key shape. (They were once `--link` pills on `--bg`, which looked like separate buttons, but tapping one opened the lab.)
- On phones the line takes the card's `facts` grid area with 24px right padding for the chevron.
- `visuallyHiddenText(text)` in `app.js` makes those hidden spans.

## The lab screen and its panel

- The lab screen uses `main`'s full width: `#lab-screen` has no `screen-narrow` (the quiz screens keep it).
- Everything after its back link is inside `div.lab-panel`:
  - the question panel's HUD shape (same `clip-path`), 1px `--border` outline and 2px `--accent` top line;
  - but filled with `--bg`, not `--card`, so the digital rain never shows behind the lab's words while the labs' own boxes (mostly `--card`) still stand out on it;
  - padding 18px 20px 22px, and 14px 10px 18px under 600px so the tools keep their room. Every lab fits at 320px.
- Lab prose is capped at `max-width: 36em` from 672px, never boxes, so their edges line up. The prose is:
  - `#lab-intro`, `.lab-note`, `.lab-tip`, `.lab-why p`;
  - `.lab-part > p` except boxes;
  - the café's `.lab-body > .lab-summary`;
  - Secret Code captions;
  - the firewall table's `.small`.
- From 880px the vault is 300px with a 28px gap, the code letters are 1rem in one line of 26 and the café stops 2rem.
- The labs, in card order, are the Password Strength Lab, the Web Address Inspector, the Secret Code Playground, What Can the Café Wi-Fi See?, the Firewall Rule Builder and the Sign-In Log Hunt.

## Password Strength Lab

File: [`js/labs/password-strength.js`](../../js/labs/password-strength.js).

### The strength bar and the live summary

- The bar has 5 levels (`PASSWORD_LEVELS`), from the lab's own time estimate: under a day, a day, a year, 1,000 years, a million years.
- A common or look-alike password is always Very weak, and an easy pattern (a word then numbers, or a year) at most Weak, through `passwordWarningKind`.
- Repeats and runs (`passwordPattern`) get their own warnings, `repeat` and `run`, and their own estimate instead of a cap:
  - a repeat is one character or a chunk copied (`aaaa`, `abcabc`, `passwordpassword`, nearly twice or more, so `tiger tiger` counts); guessing it costs the chunk's guesses (a common chunk is cheap) times the length;
  - a run is the whole password made of up to 3 stretches of at least 3 characters, each the same as or next to the one before in `PASSWORD_ORDERS` (the alphabet, the numbers with 0 at both ends, the keyboard rows and columns), like `1234`, `dcba`, `qwerty` or `abcd1234`; about 100 guesses per character per stretch. It gets the `run` warning when at least half its joins are steps; mostly the same character again (`aaaaaaab`) gets the `repeat` warning;
  - when that is fewer than trying everything, the time and the bar come from it, the headline says "a computer that tries patterns like this first could find it in …", and the workings line gives both counts. So `aaaaaaaaaaaaaaaaaaaa` and `12345678901234567890` are Very weak, while a random 8-character chunk typed twice is only Fair.
- Characters are counted as people see them (`passwordLength`: `Intl.Segmenter` graphemes, or code points in older browsers), so an emoji is one character in the checklist, the estimate and the handle's turn. Accented letters count as lowercase or capitals (`\p{Ll}`, `\p{Lu}`).
- The levels are shown by filled steps.
- The level's name starts the live summary ("Strong: a computer could try …").
- When a warning applies, `PASSWORD_HEADLINES` gives the realistic outcome instead, such as "Weak: attackers try easy patterns like this early …", and the time to try everything moves to the workings line, so a huge number never sits next to "Weak".

### The checklist, and saying each thing once

- The "Ways to make it stronger" checklist (`passwordSuggestions`: 12 or more characters, showing the count, and the four kinds from `passwordKinds`) is always shown and is **not** a live region.
- Each thing is said once: the lab has no facts box, and the possible-passwords count is in the small workings line under the tip.

### Passphrases

- Passphrases are also judged by words: `passwordWordCount` counts a password made only of words (any letters, accented ones included, `\p{L}`) split by spaces, hyphens, underscores or dots.
- The lab uses the smaller of `pool ^ length` and `WORD_LIST_SIZE ^ words` (`WORD_LIST_SIZE` is 7,776, a dice-roll word list), so:
  - 4 words are Weak (about 42 days);
  - 5 words are Fair;
  - 6 words are Very strong.
- The workings line says when the words decided it, and the tip asks for six or more random words.
- The famous `correct horse battery staple` and `troubador` (from `Tr0ub4dor&3`) are in `COMMON_PASSWORDS`.

### The vault picture

The practice password is a vault's combination. `vaultPicture()` builds an `aria-hidden` SVG door beside the box (above it under 600px):

- Shaded like steel with gradients and a drop-shadow filter in its `<defs>`, whose colours come from CSS (`stop-color`, `flood-color`, `--vault-*` tokens).
- A frame with hinges, rivets and a dark recess.
- One bolt per checklist idea, beside its lock, that slides out of the door into the recess only when that idea is met (green like the lit lock). Bolts are drawn before the door so drawn-back ones hide under it.
- A rim clipped to the door so it thickens inwards (`stroke-width` per `.vault[data-level]`, set instantly), sharing `--strength-fill` with the bar.
- 5 locks (`12+`, `a`, `A`, `1`, `#`) lit exactly for the checklist's 5 rows (`passwordSuggestions`).
- A handle that turns by `--turn` (24° per character) inside an unturned group that carries its shadow.

The summary is the vault's plaque (`vault-plaque`), still the one place the level (and, without a warning, the time) is said.

### Examples

`PASSWORD_EXAMPLES` fill the box like the Web Address Inspector's examples:

- `qwerty123`
- `Summer2024!`
- `P@ssw0rd!`
- `purple tiger eats tacos`
- `orbit velvet pancake lantern mossy tuba`

## Web Address Inspector

File: [`js/labs/web-address-inspector.js`](../../js/labs/web-address-inspector.js).

### Reading addresses safely

- It reads addresses **only** with the browser's built-in `URL()` and **never** opens them or shows them as links.
- Its real site name is the last two parts of the name, or the last three when the name ends in a shared ending from its short `COUNTRY_ENDINGS` or `FREE_HOSTING` lists.
- A site on free hosting gets a warning that it belongs to whoever made it.
- Some text gets a plain answer instead of a map and verdict:
  - an email address (`friend@mail.example`, or `mailto:`; found by `emailDomain`: an @ with no start like https:// and no / after the name) is "not a web link", with the part after the @ to check, so it isn't mistaken for an "@ trick";
  - a name with an empty part (`shop..example`, `.shop.example`) "isn't a real web address".
  - With these messages (and "doesn't look like a web address") the address map is hidden; `.address-map[hidden]` needs its own `display: none`, because `.address-map` sets `display: flex` and the site has no global `[hidden]` rule (without it the last address's map stayed under the new message).
- One dot at the end of the name (`shop.example.`) is the same site: `withoutEndDot` drops it before the name is read, and the map still draws it after the real site name.

### The Pretend Browser

It is drawn as a Pretend Browser (the `.browser` classes, which the café Wi-Fi lab reuses):

- A decorative tab bar. The tab shows the real site. Under 360px the bar's three lights are hidden and the tab loses its 60% cap, so a title isn't cut short.
- An address bar around the real box: a visually hidden "Web address" label, a 🔒/🔓/🌐 sign, and the focus ring on the bar. Under 400px the decorative ← → arrows are hidden, so the box keeps room for the address.
- The examples under it. Choosing one leaves focus on its button (focusing the box would open a phone's keyboard over the answer) and, when the verdict's headline isn't fully on screen, scrolls the page part (map first) to the top (`showResults`; smooth, instant under reduced motion).

### The map of parts

The address is drawn once as an `aria-hidden` map of parts, each with a bracket and a label:

- start (or "start, added for you");
- ignored (before an @, from `typedIgnoredPart`);
- pretending (when `pretendingNames`, the same check as the "in front" warning) or extra names;
- real site name;
- page.

A lens slides from the page part onto the real site name **only when the real site changes** (`--lens-dx`/`--lens-dy` measured once; it rests in place, so reduced motion and resizing leave it there).

### The verdict card

- The headline is the live summary ("This link really goes to …", with a visually hidden full stop, and "Not <imitated site>" for look-alikes).
- It has a green/red `aria-hidden` light, the warnings and one footnote that includes the padlock point.
- The look-alike comparison and its explanation come after it.
- The host line, facts list and endings note are gone (the rule line under the map covers shared endings).

### Pretend endings

How the inspector explains `.example` addresses (its note first in the lab, the `pretendChip()` beside its answer, the reserved `203.0.113.5` and `example.com` examples, and the sixth example "A real .com address", `https://www.example.com/help`) is described under pretend addresses in [quizzes-and-primers.md](./quizzes-and-primers.md).

## Secret Code Playground

File: [`js/labs/secret-code-playground.js`](../../js/labs/secret-code-playground.js).

### The terminal and its three apps

- It is one terminal window (`div.code-terminal`) with three apps, Shift, Crack and Base64 (`CODE_APPS`).
- The apps are picked with tabs that follow the ARIA tabs pattern (← → Home End, roving `tabindex`).
- `openApp` only hides panels (never rebuilds them, so switching keeps what was typed; `.code-app[hidden]` has its own rule) and sets the window's `data-app`.
- From `data-app`, CSS takes the app's colour (`--app-*` tokens: orange, hot pink, cyan) for its tab, the window's border, edge and glow, the slider and the outputs. Cyan is used only here, for Base64.

### The apps

- Shift and Crack share `dial()`: a real range slider with − and + keys and the number shown. The keys wrap round, as a Caesar shift is a circle: + from 25 goes to 1 and − from 1 goes to 25 (the slider itself stays a line from 1 to 25).
- Shift has a letter row (the alphabet over the shifted alphabet, `aria-hidden`, with a visually hidden sentence) that highlights the letters being looked up.
  - The letters are given in two halves (a–m plain, a–m coded, n–z plain, n–z coded). Below 880px they wrap into two blocks of 13 columns at 14px, the n–z block 6px lower; from 880px `grid-row` puts every plain letter in row 1 and every coded one in row 2 (26 columns, 1rem).
- Crack's **Try all 25** lists every shift **without marking the readable one**.
- Crack's mystery uses a random shift from **2 to 25** (`newMystery`): never 0, which is already readable, and never 1, because the dial starts at 1 and the puzzle would open already cracked.
- Base64 has its own message box.

### Look and motion

- The window is a box-shadow slab that **never tilts**: the pointer tilt was removed on request; only its glow brightens on hover. So it has no `pointermove` listener or `preserve-3d`.
- It swings in once, and each app fades up when opened; reduced motion shows everything still.

### Framing

The playground presents the Caesar shift as a puzzle, not security, and Base64 as encoding, not encryption.

## What Can the Café Wi-Fi See?

File: [`js/labs/cafe-wifi.js`](../../js/labs/cafe-wifi.js).

### The mission

It is a mission (`WIFI_GOALS`):

- someone else on the café Wi-Fi can't read your password;
- they can't read your username;
- they can't even tell which site you're on.

### Who can read what: one rule

Who can read what is one rule, `wifiReadable(stop, secure, vpn)`, for the stops `"wifi"`, `"middle"` (the internet, or the VPN server with the VPN on) and `"site"`:

- a VPN hides everything from the café;
- the internet sees what the café does, and the VPN server takes off the VPN's layer, so it sees what the café would without one;
- HTTPS leaves only the site's name, and HTTP leaves everything;
- the website reads all.

### Helpers

- `wifiStop` gives each stop's icon, name, who is there, and the one sentence (`note`) explaining it. That sentence is the **only** place the explanation is said.
- `wifiReadSentence` turns a stop into a sentence for screen readers.
- `wifiBreakable` builds the address after the scheme with a `<wbr>` after every "." and "/", so on a 320px phone it breaks as "homework-" / "hub." / "example/" / "login". The address and the site's stop use `overflow-wrap: break-word` and `hyphens: none` (never `anywhere`), so they break only there and never inside a word; under 600px the bar's gap and padding are trimmed so "homework-" fits even with `https://`.
- `wifiScramble` scrambles unreadable rows: a labelled picture, not real encryption.

### "1. Get ready"

`.wifi-setup`: browser and VPN beside the prediction and Log in from 880px, stacked below. The page order (and so the tab order, and top to bottom when stacked) is the order the instructions give: the address, the login boxes, the VPN switch, the prediction, then Log in. It has:

- A Pretend Browser (the Web Address Inspector's `.browser` classes), whose address start is `button.wifi-scheme`:
  - it switches between `http://` 🔓 and `https://` 🔒;
  - its name is the scheme plus a visually hidden ", switch to https://", and the whole bar shows the focus ring;
  - under 600px the browser's arrows are hidden and the address is smaller, so it breaks once;
  - it is a button that never looks like a key (see the keys section in [look-and-motion.md](./look-and-motion.md)).
- The login page (its title and the two boxes).
- The laptop's VPN switch (the quiz's `label.option.switch-row`).
- `.wifi-decide`: the prediction (`fieldset.switch-panel.wifi-predict` with 4 `label.option.option-check` rows), then Log in. Log in is outside the Pretend Browser so a student never meets it before the VPN switch and the prediction.

### Log in: marking and the result line

- Log in marks each goal and each prediction row with a `.wifi-mark` chip: an `aria-hidden` ✓/✗ plus "Done"/"Not yet" or "Right/Wrong – they can read it/it's hidden". The firewall's goal styles are shared through grouped selectors.
- It writes "N of 3 goals met · Your prediction: M of 4 right." and, at 3 of 3, a success line pointing to the VPN server (with `http://` it also warns that the VPN company can read the password).
- Then it opens the café stop.
- If the journey isn't fully on screen (on a phone it is far below Log in, and the score far above), it scrolls "2. Follow your packet" to the top: smoothly, or at once under reduced motion. Focus stays on Log in; the next Tab reaches the café stop.

### "2. Follow your packet"

- It has the journey, now **not** `aria-hidden`: only the laptop, lane and stranger are.
- Its three stops after the laptop are `button.wifi-stop`s with `aria-pressed` and a visually hidden "Open the packet at ".
- The site's stop holds two names: `.wifi-stop-long` (`homework-hub.example`, breaking after its dots) and `.wifi-stop-short` ("The website"). Under 540px a stop is too narrow even for "homework-", so CSS shows the short one (a `display: none` name isn't read either). Under 360px the journey takes 8px of its section's padding on each side (`margin-inline: -8px`) and it and its stop keys drop their side padding, so "internet" and "website" fit their stops (about 53px) without splitting.
- `.wifi-inspector` shows the opened stop: "Packet N, opened at …: what … can read", the rows (readable, or scrambled by `wifiScramble`) and the note.

### The announcer

One hidden announcer speaks:

- the new address;
- the send result;
- each opened stop;
- "Nothing sent yet" before a send.

Any change (the address, the VPN, a login box, a tick) clears the results; typing never announces.

### Motion

- The packet looks open, locked or double-locked.
- The trip is CSS keyframes timed by the `--wifi-*` properties in `:root`, restarted by building a new runner each send.
- The tunnel shows by `data-vpn="on"`.
- The results (`.wifi-after`) fade in at `--wifi-at-wifi`, and every animated part rests at its end state, so reduced motion shows the result at once.

### Pretend endings

The pretend-address note (`pretendNote`) comes first in this lab, as in the Web Address Inspector; see pretend addresses in [quizzes-and-primers.md](./quizzes-and-primers.md).

## Firewall Rule Builder

File: [`js/labs/firewall-rule-builder.js`](../../js/labs/firewall-rule-builder.js). Its scene is `CARD_SCENES.rules` (see [look-and-motion.md](./look-and-motion.md)).

### The setting and layout

- It guards Northfield School's web server (Guard the Network's made-up server).
- Test my rules and Reset come straight after the mission (before the run's card and the map) at every width, so they are in view without scrolling.
- From 880px:
  - the map's columns are 128/64/1fr/64/140;
  - each rule is three rows (number with buttons; action beside service; place), using the `firewall-field-<action|service|from>` classes its lists get;
  - the action column is at least 5.5rem.

### Editing rules

- Students edit up to 6 rules with native `<select>`s (action, service, place; nothing is typed), move them with ↑/↓ and remove them with ✕.
- They start from one risky rule: "Allow · any service · from anywhere". The mission's tip says "The firewall starts with just one rule …", so it stays true after rules are added or removed.
- "Test my rules" runs the 6 `FIREWALL_CONNECTIONS`.

### How rules are judged

- There is **no hard-coded last rule**: a connection no rule matches is let through (the mission says so), so students add their own "Block · any service · from anywhere" at the bottom, and its reason names it as deny by default (`firewallBlocksEverything`).
- `FIREWALL_PLACES` nest (anywhere ⊃ school network ⊃ IT room, via `covers`).
- The first matching rule decides (`firewallDecidingRule`).
- The mission is judged by outcomes, **never rule wording**.
- `firewallVerdict` builds each reason (with a first-match note when a lower rule would have been right).

### Changes, focus and the announcer

- Every change clears old results.
- Focus is put back after redraws.
- Screen readers hear changes through one hidden announcer: moves, adds, removes, and the score after a test.

### The network map

The lab is a network map (`div.firewall-lab`):

- **The mission box:** its `FIREWALL_GOALS` (each connection has a `goal`) tick "✓ Done"/"✗ Not yet" after a test, with "N of 3 goals met · M of 6 …".
  - At 3 of 3 it says "Server locked down!" only when a Block · any service · from anywhere rule exists (`firewallBlocksEverything`).
  - Otherwise it says "All 3 goals met for these six tests!" plus a nudge to add that rule (deny by default).
- **Then a grid** of:
  - `aria-hidden` sources |
  - in-lane |
  - the Firewall box ("first match wins" said once, the rules, Add, and a fixed dashed "No rule matched → let through" line) |
  - out-lane |
  - the server's port doors (services carry `port`, shown in the choices too).
- Sources, lanes and doors share fixed rows (`--map-head`, then three `--map-row` rows of 112px), keep their own size evenly spaced, and sit level with the middle of the firewall (`align-items: center`).
- Packets are one row tall, placed and moved by percentages of the lane and of their own height, so they line up.
- Under 600px the map stacks and the lanes (and packets) are hidden.
- On a short screen (600px wide or more, at most 500px tall: a phone on its side) `--map-row` is 88px and the places and doors have 6px margins, so the card and all three rows of the lanes fit on screen together.

### Running a test

- "Test my rules" builds everything at once (the score read out through the announcer) and plays the 6 connections one at a time: a card, Skip and the outcome line above the map.
- On the map (`drawPackets`):
  1. the source glows;
  2. a packet slides in to the firewall (boxes as wide as the lane, moved by their own width) and waits while each rule checked gets a glow and a "no match"/"match" mark;
  3. then a packet slides on to its door (moved by whole rows, `--rows`), which glows, or stops with a 🚫.
- Timing is by `firewallTimeline` (`FIREWALL_STEP`, `FIREWALL_ON`, `FIREWALL_PAUSE`, all shortened together so a run takes at most `FIREWALL_MAX_RUN`, 15 seconds) through `--at`/`--for`.
- Keeping the run in view:
  - From 600px, while `.firewall-running`, the run's slot (`.firewall-run-slot`: card, Skip, outcome line) is `position: sticky` at the top on `--bg`, so Skip stays in reach while the map is below it.
  - When a run starts, if the lanes aren't fully on screen below the slot, the page scrolls (smoothly) to put them in the middle of the space under it; if they are taller than that space, their bottom lines up with the screen's bottom, so only the "From" heading hides under the card.
  - Under 600px (no lanes) the slot stays in place and the card is scrolled to the top if it is off screen, as before.

### What shows when

- Passing moments rest hidden (`.firewall-moment`), and the table rows rest shown (`.firewall-reveal`).
- Whole-test results carry `.firewall-after`: the goal marks, the mission summary, each rule's badge from `firewallRuleReport` and the no-match badge on the default line.
  - `.firewall-after` is `display: none` while `.firewall-running` (so nothing jumps apart), and is shown with a short fade when the run ends or on Skip.
- Skip (`.firewall-skip` on the root) and reduced motion (no run) leave the end.
- Reduced motion switched on **during** a run would stop every animation, so the `finished` card's `animationend` (which ends the run) would never fire and the results would stay hidden. A `matchMedia("(prefers-reduced-motion: reduce)")` `change` listener (`endRunIfStill`) ends the run as Skip does (`endRun()`: `firewall-skip` on, `firewall-running` off, Skip hidden, focus to Test only if it was on Skip, `playMission()`). It removes itself once the lab has been rebuilt (`lab.isConnected` is false).
- Glows and marks never take the pointer, and `clearResults()` removes everything.

### The output table

The output (`.firewall-output`) is a table of the six connections: who and the reason, should be, what happened.

- Under 600px three columns left the reason about 13 letters a line, so each row is laid out as a small card (`tr` as a two-column grid): the connection and its reason across the full width, then "Should be" and "What happened" side by side, each under its column's name.
- Those names come from the cells' `data-label` through `content: attr(data-label) / ""` (the empty alt text stops screen readers saying the name twice). The heading row is visually hidden there, not removed.
- The table, row groups, rows, headers and cells carry explicit ARIA roles (`table`, `rowgroup`, `row`, `columnheader`, `cell`), because some browsers drop a table's meaning once its parts are no longer `display: table…`.

## Sign-In Log Hunt

File: [`js/labs/sign-in-log-hunt.js`](../../js/labs/sign-in-log-hunt.js) (story 98). Its scene is `CARD_SCENES.alarm` and its icon `alarm-bell`. It goes with Log Detective. Every top-level name starts with `LOGHUNT_` or `logHunt`.

### The setting and the data

- The student is on the night shift for Northfield School's homework portal (`homework-hub.example`), with one evening's made-up sign-in log: `LOGHUNT_LOG`, 35 fixed lines (22 failed, 13 signed in), oldest first, each `{ time, account, from, ok }`.
- `LOGHUNT_ADDRESSES` (7, all from the ranges kept for examples) and `LOGHUNT_ACCOUNTS` (9, invented initials with a role) give the labels and the lists' order, plus the reason shown for each wrong pick (`why`) and each false alarm (`alarmWhy`).
- What the log holds:
  - **the attack**: `203.0.113.77` (a hosting company abroad) fails 8 times on t.okafor in under 3 minutes, gets in on the 9th try (21:16:57, `LOGHUNT_BREAK_IN`, computed), then fails 3 times on h.moreau, so 11 failures within 5 minutes;
  - **noise**:
    - the school's own address `192.0.2.10` (labelled "Northfield School, shared", never with brackets inside the lists' brackets), shared by everyone at school: 4 students in homework club each mistype once within 5 minutes;
    - d.brennan (teacher) fails 4 times over 10 minutes from their usual home address, at most 3 within 5 minutes;
    - j.osei mistypes twice in a minute; m.ruiz once.
- **The data is the lesson.** Don't change a line without checking the threshold table below for every value from 1 to 12 (in the console: `logHuntAlerts(n)`).

### The three parts

- **The mission** lists the three alarm goals (`LOGHUNT_GOALS`), in the firewall's goal look (grouped selectors), marked after each alarm test.
- **1. Read the log.**
  - Three labelled `<select>`s (result, account, address) and Clear filters.
  - "N of 35 lines".
  - The log is a real `<table>` (with a hidden caption and `th scope="col"`) in `.loghunt-log`, a focusable, labelled region that scrolls inside itself (`max-height: 22rem`, sticky heading, `border-collapse: separate` so scrolled rows never show above the heading).
  - Columns are Time, Result, Account, From. Result is second, as in a real log line, so on a phone only the long address scrolls out of view; under 600px each label drops under its address and the alert badge under the result, and the cells (6px 3px, 5px on the left for the alert edge) and the Failed/Signed in badges (5px sides) are trimmed so Time, Result and Account fit whole in the log's 230px at 320px.
  - The table is built once. `logHuntMatches` sets each row's `hidden`, and an empty-state row shows when none match.
- **2. What happened?**
  - Two selects (starting on "Choose…") and Check.
  - `logHuntAnswerVerdict` gives `right`/`wrong`/`empty` and a reason. Each tempting wrong pick has its own reason: the teacher's home, the school address, h.moreau (tried but never got in).
  - An empty pick says "pick an answer first", with no mark.
  - With both right, a `.lab-success` line says the case is solved.
- **3. Set the alarm.**
  - One rule: "Alert when one address has N or more failed sign-ins within 5 minutes".
  - N is set by a 1–12 slider with − and + (the Secret Code dial's `code-dial-*` classes, coloured orange by `--app` on `.loghunt-lab`). It starts at 3 (`LOGHUNT_START_THRESHOLD`), which catches the attack with false alarms, so the first test teaches straight away.
  - `logHuntAlerts(n)`: each address alerts once, at the failure that first brings its failures in the last 5 minutes (`LOGHUNT_WINDOW`, 300 s) to N. Successes never count.
  - Test the alarm lists each alert (time, address, mark, and a false alarm's reason on its own line). It puts an "Alert" badge on that log row (with an `--accent` edge), marks the goals (`logHuntGoals`) and writes "N of 3 goals met · M alerts" plus `logHuntAlarmMessage`.

| Threshold | Alerts | Goals |
|---|---|---|
| 1 | m.ruiz's home, the school, d.brennan's home, j.osei's home, the attack | 2 of 3 |
| 2 | the school, d.brennan's home, j.osei's home, the attack | 2 of 3 |
| 3 | the school, d.brennan's home, the attack | 2 of 3 |
| 4 | the school, the attack | 2 of 3 |
| 5–8 | the attack only, before 21:16:57 | 3 of 3 |
| 9–11 | the attack only, after it got in | 2 of 3 |
| 12 | none | 1 of 3 |

### Changes, Reset and the announcer

- Results never outlive their inputs:
  - changing an answer clears the check;
  - changing N (slider, − or +) clears the alarm's list, badges and goal marks;
  - filters only change what is listed, never results.
- Reset clears the filters, both answers and the results, and puts N back to 3.
- One hidden polite announcer says the line count after a filter change, the check ("Address: right. Account: not quite."), the alarm's score and message, and "Lab reset to the start."

### Motion

- The lab has no motion of its own; results just appear.
- The card scene (`alarm`): 8 red bars appear one by one past a dashed alarm line, and the bell swings and rings as the sixth appears (`transform-box: fill-box` so it swings from its top). Every part shares one 6s timeline started at `-3s` (each bar has its own `scene-alarm-bar-N` keyframes for when it appears; they all fade together), so a paused or off-screen picture is complete. At rest (reduced motion) every bar shows and the bell's rings are drawn.
- −/+ at 1 or 12 change nothing, so they don't clear a result.

### Pretend endings

`pretendNote` comes first, with an extra sentence saying the number addresses come from ranges kept for examples too.

## Sound effects in labs

Story 97 (in `requirements/`, local, not in the repository). Off until a student turns sound on; the shared rules are in [summaries.md](./summaries.md), "Sound effects". Each lab sounds only at its **result moments**, at most one sound per action, never per keystroke or slider step, and every sound copies something on screen. Waiting sounds check `soundShown` (leaving a lab only hides its screen) and are cancelled when results are cleared.

- **Firewall Rule Builder** (timed by the run's own CSS, so Skip, `clearResults` and a hidden screen cancel it with no timers): one `animationstart` listener on the lab element, for `firewall-moment` only. A rule checked and not matching (`.firewall-mark-miss` in `.firewall-run-marks`) plays `tick`, only when that turn's `step` is 0.2 s or more; an outcome line at `arrive` (`.firewall-run-outcomes`) plays `good` (let in) or `stop` (kept out). The mission sound (`missionSound`: `clear` for "Server locked down!", `unsure` for "All 3 goals met" without a block-everything rule, nothing otherwise) plays once through `playMission()`: at the run's end (`finished`'s `animationend`), on Skip, or straight away under reduced motion (no run, so no run sounds). `clearResults()` resets it.
- **Secret Code Playground:** a `wasCracked` latch in `updateCrack()` plays `unlock` each time the message becomes readable; never between wrong shifts or on a new mystery.
- **What Can the Café Wi-Fi See?:** `packet` on each Log in; with 3 of 3 goals, the success line's own `animationstart` (`wifi-appear`, at `--wifi-at-wifi`) plays `clear` with `https://` or `unsure` with `http://` (its line warns the VPN company can read the password), at once under reduced motion. Any change removes the line, cancelling it.
- **Password Strength Lab:** typing waits `SOUND_TYPING_PAUSE`, then plays only if the level rose since the last pause (`heardLevel`, always updated): `check` with the level as `step`, or `clear` at Very strong. Example buttons always play one sound at once. Nothing when the level falls or at setup.
- **Web Address Inspector:** typing waits `SOUND_TYPING_PAUSE`, then `playVerdict()` sounds only if the verdict (`verdictKey`: real site and warnings) changed since `lastHeard`: `good` for a clear verdict, or one `flag` per warning (at most 4, 200 ms apart). Example buttons sound at once. Empty or invalid input is silent; a pause that settles on it resets `lastHeard` (in `playVerdict`), so the next real verdict sounds again, while passing through it mid-typing doesn't.
- **Sign-In Log Hunt:** Check plays `good` when both answers are right, otherwise `flag`; Test the alarm plays `clear` at 3 of 3 goals, otherwise `unsure`. Both play at once, one per press.
- **Keep silent:** the log's filters, Clear filters, the alarm's slider and − / + steps, Reset, the Shift app, Base64, "Try all 25", tab switches, the café's settings and prediction ticks, the inspector's lens, every keystroke and slider step.
