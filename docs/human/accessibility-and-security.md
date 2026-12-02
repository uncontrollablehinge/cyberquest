# Accessibility and security

**Who this is for:** anyone changing CyberQuest. It explains the choices that let every student use the site and keep it safe, why each is there, and what a change must keep.

## Accessibility

*Accessibility* means people can use the site however they browse: with a keyboard, a *screen reader* (software that reads the page aloud), high-contrast colours, or animation switched off.

### Reduced motion

- **What:** many people set their computer to reduce motion, because movement can make them dizzy. CSS calls this setting `prefers-reduced-motion`. When it is on, one block at the end of [`css/style.css`](../../css/style.css) switches off every animation and transition. The opening scene is skipped, the digital rain draws one still picture, the quiz score appears without counting up, and the animated summaries show still pictures you step through by chapter, with no Play button.
- **Why:** animation that can't be stopped shuts some students out.
- **Keep:** animations only change opacity and position, so everything is on the page from the start. A new animation must still show everything when it is switched off.

### Pause motion

- **What:** the **Pause motion** button in the banner freezes everything that loops (the card pictures, the keys' shine, the logo, the banner's lights and the rain) where it is, and pauses a playing summary. It is a toggle: `aria-pressed` tells screen readers whether it is on. See `setUpMotionButton` in [`js/app.js`](../../js/app.js).
- **Why:** students who can't change their computer's setting (say, on a school laptop) still need to stop movement.
- **Keep:** a new animation that repeats for ever must join the Pause motion rule in the CSS (animations inside a card picture already do). Nothing is saved, so motion returns after a reload.

### Readable text, contrast and colour tokens

- **What:** text a student reads is at least 14px. Only decoration that screen readers skip, inside small pretend app frames (such as the pretend mail app's title bar), is smaller. *Contrast* is how much text stands out from what is behind it; text meets at least 4.5 to 1, the usual standard, even over the digital rain (the grey helper text, `--muted`, was chosen for that). Every colour is a *token*, a named CSS variable in the single `:root` block at the top of [`css/style.css`](../../css/style.css).
- **Why:** small or faint text shuts out students with low vision. A token is checked once and used everywhere.
- **Keep:** never write a colour straight into a rule; use or add a token. Don't darken `--muted`, brighten the rain or brighten the card pictures without checking contrast again.

### Keyboard and screen readers

- **What:**
  - Everything works with the keyboard, using real buttons, tick boxes and radio buttons, never dragging.
  - *Focus* (where the keyboard is) is never lost: a new screen focuses its heading (each screen's main heading is its one top-level heading), coming back to the front page puts you on the card you opened instead of at the top, and when a button disappears focus moves to a sensible next control.
  - Changes such as a lab's result are read out through a hidden *live region*, a part of the page that screen readers announce when it changes.
  - Every animated summary has a transcript with every caption and every word that teaches.
  - On a laptop or tablet the summary can be made bigger (Large, or full screen). The sizes only ever enlarge it, and full screen always ends with Esc, the same key, or by leaving the page.
  - Decoration (card pictures, icons, progress dots, the rain) is marked `aria-hidden` so screen readers skip it; where a picture says something useful, a hidden sentence says it in words.
- **Why:** a student who can't see the screen or use a mouse should miss nothing.
- **Keep:** test a change with the keyboard alone (Tab, Enter, Space, the arrow keys). Mark new decoration `aria-hidden`. Add any word that teaches and only appears in a summary's picture to its transcript.

### Forced colours

- **What:** Windows' contrast themes (*forced colours*) replace the site's colours with a few system colours the user picks. The CSS has `forced-colors` blocks that turn cards and keys into plain boxes with system-colour borders, draw icons in the text colour, give tick boxes and switches back to the browser's own, and hide the summaries' decorative flashes.
- **Why:** shadows and gradients vanish in these modes, so cards and drawn tick boxes would too.
- **Keep:** when you draw something with backgrounds, shadows or filters, check it with a contrast theme on, and add a `forced-colors` rule if it disappears.

### Sound

- **What:** the site can play short sound effects (in the animated summaries, the quizzes and the labs' results), made in code with the browser's Web Audio feature (there are no sound files). Sound is **off** until a student turns it on with the "Sound effects" key, the choice is never saved, and sound never plays while Pause motion is on ("still and quiet"). Reduced motion doesn't turn sound off, because sound isn't movement: the key still shows, though the summaries (stills only there) stay silent and their own Sound key is hidden. The site owner can remove sound completely with `SOUND_ENABLED` in [`js/sound.js`](../../js/sound.js) (see [site owners](./site-owners.md)).
- **Why:** sudden sound in a classroom is unwelcome, and deaf students must miss nothing.
- **Keep:** a sound only adds to something already in the picture or the captions. It is never the only way something is told.

## Security

The site teaches security, so its own code should be a good example. It is static: GitHub Pages serves the files as they are, with no server code, database or secrets.

### The Content Security Policy and Trusted Types

- **What:** a *Content Security Policy* (CSP) is a list of rules telling the browser what the page may load and run. Ours is a `<meta>` tag in [`index.html`](../../index.html), because GitHub Pages can't send it as a header. It allows files only from the site itself, and no network connections (`connect-src 'none'`), plugins or form sending. It also turns on *Trusted Types* (`require-trusted-types-for 'script'; trusted-types 'none'`), which makes supporting browsers refuse risky ways of adding HTML or running text as code, such as `innerHTML`, `insertAdjacentHTML`, `document.write` and `eval`.
- **Why:** these are how *cross-site scripting* (XSS) usually happens: an attacker's text gets treated as code. Blocking them means a mistake breaks loudly instead of quietly opening a hole. The policy also blocks `style` attributes in the HTML.
- **Keep:** never loosen the policy or add a Trusted Types policy to get around it. If something you wrote is blocked, change the code.

### `textContent` only

- **What:** all text is put on the page with `textContent` and `createElement`, never `innerHTML`. Lab tools show what a student types as plain text.
- **Why:** `textContent` never turns text into code, and students reading the code learn the safe habit.
- **Keep:** build new parts the same way.

### No storage and no network

- **What:** the site saves nothing in the browser (no cookies, no `localStorage`) and sends nothing anywhere, including what a student types in a lab. Pause motion, Sound and the level filter reset on reload. Fonts are stored with the site.
- **Why:** students use shared school computers, and with nothing collected there is nothing to leak.
- **Keep:** don't add storage, analytics, outside fonts or scripts from other servers. (No `fetch()` also keeps the site working when opened straight from disk.)

### Pretend `.example` addresses

- **What:** every made-up web and email address ends in `.example`, an ending reserved for teaching (by a standard called RFC 2606), so no real website can ever use it. Students are told this where they meet addresses (quizzes, primers, summary transcripts, two labs), using [`js/pretend.js`](../../js/pretend.js).
- **Why:** a made-up name ending in `.com` might belong to someone, or be registered tomorrow, and a list of look-alikes could give scammers ideas.
- **Keep:** use `.example` for every made-up address, and made-up organisation names.

### Example links are never real

- **What:** links and attachments in the example emails are styled text with no web address; they go nowhere. The Web Address Inspector lab only reads an address with the browser's built-in `URL()` and never opens it or shows it as a link.
- **Why:** a phishing lesson should hold nothing a curious student could click through.
- **Keep:** never turn an example link into a real one.

### The frame guard

- **What:** if another website shows CyberQuest inside a frame, `setUpFrameGuard` in [`js/app.js`](../../js/app.js) hides the site and shows a notice with a link that opens it in its own tab.
- **Why:** *clickjacking* is when a site shows another site in a disguised frame to trick people into clicking it. GitHub Pages can't send the usual protecting header, so the site checks for itself. This also stops schools embedding it; [site owners](./site-owners.md) explains how to allow that.

### No referrer

- **What:** `<meta name="referrer" content="no-referrer">` in [`index.html`](../../index.html) tells the browser never to send the *referrer* (the address of the page a visitor came from) with any request.
- **Why:** other sites never learn which page of CyberQuest a student was on.

### Defensive teaching

- **What:** the site explains how attacks work only so students can spot and stop them. It has no working attack code, no real harmful files, and no step-by-step instructions for attacking systems a student doesn't own.
- **Keep:** write new content the same way. If unsure, leave it out.

## Checking a change

Before you call a change done, play it through in a browser and:

- use it with the keyboard only;
- turn on reduced motion and check that nothing is missing;
- press Pause motion;
- look at it at phone width (about 375px);
- open the browser's console and check there are no errors, especially CSP or Trusted Types errors.

There are no automated tests, so this is the check. See also [adding content](./adding-content.md) and the [overview](./overview.md).
