# For site owners

This page is for whoever publishes CyberQuest: a teacher running their own copy, a club leader, or the person who looks after the main site. It covers the few switches you may want to change, and how to publish the site safely. You don't need to know any programming to follow it, although a couple of switches mean editing one line of a file.

New to the project? Start with the [overview](./overview.md).

## Publishing on GitHub Pages

CyberQuest is a **static site**: a folder of ordinary files (HTML, CSS, JavaScript, fonts and icons) that a web server hands out exactly as they are. There is no server program, no database and no build step, so any static host works. The site is made for **GitHub Pages**, GitHub's free hosting for a repository's files.

**Turning it on.** In your copy of the repository on GitHub, go to Settings → Pages and choose "Deploy from a branch", with the `main` branch and the root folder (`/`). After a minute or two the site appears at `https://<your-user-name>.github.io/cyberquest/` (or under your own repository's name).

**Why every path is relative.** That address ends in `/cyberquest/`, so the site lives one folder down, not at the top of the domain. Every file the site loads is written as a relative path, such as `css/style.css`, never `/css/style.css` (which would look at the top of the domain and find nothing). If you edit the site, keep it that way. The only full web addresses are the link-preview tags in the `<head>` of [`index.html`](../../index.html) (`og:url`, `og:image`), because other websites read those; if you publish your own copy, change them to your address.

**What `_config.yml` does.** Before publishing, GitHub Pages runs every repository through **Jekyll**, a tool that turns Markdown pages into web pages. Left alone, it would publish this documentation, the README and the notes for AI assistants as part of your website. The [`_config.yml`](../../_config.yml) file at the top of the repository has an `exclude` list (`docs`, `README.md`, `AGENTS.md`, `_config.yml` and `.gitignore`) that tells Jekyll to leave those out, so students only ever see the site itself. The site's own files don't need Jekyll and pass through unchanged.

**Don't add a `.nojekyll` file.** Some guides suggest adding an empty file called `.nojekyll` to skip Jekyll. Here that would switch off the `exclude` list too, and every documentation page would be published again.

**How to check it worked.** Once Pages is on and has finished publishing (the repository's Actions tab shows a green "pages build and deployment" run), open these three addresses, with your own site address in front:

- `…/cyberquest/docs/`
- `…/cyberquest/README.html`
- `…/cyberquest/AGENTS.html`

Each should show GitHub's "404: File not found" page. If any of them shows text, the `exclude` list isn't working: check that `_config.yml` is in the repository's top folder and that there is no `.nojekyll` file.

**A stronger option.** The `exclude` list works by leaving things out, so a new non-site file added later would be published unless someone adds it to the list. If you want to be certain, switch Settings → Pages to "GitHub Actions" and use a small workflow (a script GitHub runs for you) that uploads only the site's own files: `index.html`, `css/`, `js/`, `fonts/`, the icons (`icon.svg`, `icon-32.png`, `apple-touch-icon.png`) and `robots.txt`. GitHub's Pages documentation has a starter workflow for static sites. This is optional; "Deploy from a branch" with `_config.yml` is enough for most people.

## Sound effects

The site can play short sound effects: in the animated summaries (the one-minute videos at the top of each primer) in the quizzes (a ding or a soft bonk as each answer is marked, and one sound when the score appears) and in the labs (at their results, such as a firewall test or a cracked code; never while typing). Sound is **off by default**: a student has to press a Sound key to turn it on, either the one in the banner (labelled "Sound", read out as "Sound effects", or just a speaker on a phone) or the one beside a summary's Play button. Both share one on/off choice. The choice is never saved, so sound is off again after a reload. The sounds are made in code by the browser, so there are no sound files to download or license.

If your school would rather have no sound at all, open [`js/sound.js`](../../js/sound.js) and change this line near the top:

```js
const SOUND_ENABLED = true;
```

to `false`. Then:

- the Sound key in the banner and the one beside every summary's Play button disappear;
- no sound is ever played;
- everything else is unchanged. The summaries, quizzes and labs work exactly as before, with all their pictures and captions, because sound only ever adds to what is already on screen. A student with sound off misses nothing.

The site also hides the Sound keys by itself in a browser that can't make sound.

## Embedding in a school's pages

Some schools like to show a site inside their own web page, in a box called a **frame**. CyberQuest refuses to run inside a frame. Instead it hides itself and shows a short notice, "CyberQuest opens in its own tab", with a button that opens the site in a new tab.

**Why.** A frame can be misused for **clickjacking**: a sneaky page shows a site inside an invisible frame and lays its own buttons over it, so people click things they can't see. Websites usually forbid frames with a setting the server sends, but GitHub Pages can't send that setting. So the site checks for itself: the function `setUpFrameGuard` in [`js/app.js`](../../js/app.js) notices when it is inside a frame and shows the notice instead.

**To allow embedding**, delete the `setUpFrameGuard` function and its call (the line starting `setUpFrameGuard();`, the last line of `js/app.js`). Only do this if you need it: linking to the site, so it opens in its own tab, is safer and works just as well for students.

## Search engines and bots

The site asks **not** to appear in search results. Two things do this:

- **The `noindex` tag.** A line in the `<head>` of [`index.html`](../../index.html), `<meta name="robots" content="noindex, nofollow, noarchive, noimageindex">`, asks search engines not to list the page, follow its links, keep a copy or list its pictures. It works wherever the site is hosted. If you *want* people to find your copy by searching, delete that line.
- **`robots.txt`.** The [`robots.txt`](../../robots.txt) file asks bots which parts of a site they may visit. CyberQuest's lets the main search engines in (so they can read the `noindex` tag; blocking them would hide it from them), lets chat apps and classroom tools in (so a shared link shows a preview card), and asks every other bot, such as AI training crawlers and scrapers, to stay out. But bots only read `robots.txt` at the very top of a domain (`example.com/robots.txt`). Under `/cyberquest/` it sits one folder down, so it does nothing there. It only takes effect on a custom domain, or if you copy it into your `<your-user-name>.github.io` repository.

Both are **requests, not locks**. Well-behaved bots follow them, but GitHub Pages can't stop bots that ignore them; that would need a custom domain behind a service that filters traffic.

## Nothing to keep secret

Everything in the repository is published or public, and the site is built so that this doesn't matter:

- there are no passwords, keys or accounts anywhere, because the site has no server or database to protect;
- nothing a student types is sent anywhere or saved. The site's security rules (in `index.html`) even forbid it from connecting to other servers, and it uses no browser storage, so a reload starts fresh;
- the example emails and web addresses are made up and end in `.example`, a name reserved for teaching that no real website can use.

So keep it that way: never add anything to the repository that would matter if someone copied it. If you change the site, read [Accessibility and security](./accessibility-and-security.md) first, which explains these choices and what a change must keep.

## Fonts and licences

The site uses three free fonts, stored in the [`fonts/`](../../fonts/) folder with their licence files, so it never loads anything from another server:

- **Atkinson Hyperlegible Next** (for body text) and **Atkinson Hyperlegible Mono** (for evidence boxes and lab text), by the Braille Institute, designed to be easy to read;
- **Space Grotesk** (for headings), by Florian Karsten.

All three are under the **SIL Open Font License**, which lets you use, copy and share them freely, including on your own copy of the site, as long as the licence files stay with the fonts. Keep the `LICENSE-*.txt` files in `fonts/` if you copy the site.

Everything else was made for the site itself: the site icon (`icon.svg` and the two PNG copies drawn from it), the line-drawing icons and moving pictures (drawn in code) and the sound effects (made in code). There are no other images, sound files or code libraries to license.
