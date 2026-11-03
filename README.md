# CyberQuest

A small website that teaches teenagers – our Sentinels – the basics of cybersecurity through short quizzes and hands-on mini labs. Every answer comes with a plain-language explanation, so students learn *why*, not just *what*.

**Play it:** once GitHub Pages is turned on, the site is at https://uncontrollablehinge.github.io/cyberquest/

## What's inside

**Challenges** (quizzes with a mix of question types: pick one, select all that apply, put in order, click the red flag in an email, spot the giveaway line in code or a log, sort examples into groups, and flip a settings panel to safe)

| Beginner | Intermediate | Advanced |
|---|---|---|
| Spot the Phish | Just Enough Access | Web Weak Spots: OWASP Top 10 |
| Password Power-Up | Malware Detective | AI Security: Trust, but Verify |
| CIA Triad: The Big Three | Guard the Network | Log Detective |
| Browse Smart | Encryption Explained | Spot the Bug: Secure Code Review |
| Lock It Twice: MFA and Passkeys | | |

**Sentinel Gauntlet**: 10 questions drawn from every challenge, a new mix each play.

**Labs** (interactive tools that run entirely in your browser)

- **Password Strength Lab**: see how long a practice password might take to crack.
- **Web Address Inspector**: take a web address apart and spot tricks like look-alike letters.
- **Secret Code Playground**: try a Caesar shift, crack a mystery message, and see why encoding isn't encryption.
- **What Can the Café Wi-Fi See?**: log in on pretend café Wi-Fi and see what a stranger could read over HTTP, HTTPS and a VPN.
- **Firewall Rule Builder**: set a school server's firewall rules, then test them with made-up traffic to see which rule decides each connection.

Nothing you type is sent anywhere or saved.

## Run it locally

It's plain HTML, CSS and JavaScript with no build step. Serve the folder and open http://localhost:8000:

```bash
python -m http.server 8000
```

## Add your own content

- **A challenge:** add a file in `js/challenges/` plus one `<script>` tag in `index.html`. The format is explained at the top of `js/challenges.js`.
- **A lab:** add a file in `js/labs/` plus one `<script>` tag. The format is explained at the top of `js/labs.js`.

You never need to touch the quiz player (`js/quiz.js`) or the router (`js/app.js`) to add content.

## Project layout

```
index.html            every screen (home, quiz, results, lab)
css/style.css         the dark, terminal-style theme and font choices
fonts/                the site's fonts and their licences
js/challenges/        one file per quiz (data only)
js/gauntlet.js        the Sentinel Gauntlet: a mixed round drawn from every challenge
js/labs/              one file per lab
js/question-types.js  pick one, select all, put in order, click the red flag, spot the line, sort into groups, settings switches
js/quiz.js            plays any challenge
js/app.js             front page and #hash routing
js/card-scenes.js     the small moving pictures on the cards
js/background.js      the digital rain behind the site
```

**Fonts:** [Atkinson Hyperlegible Next and Mono](https://www.brailleinstitute.org/freefont/) (Braille Institute) and [Space Grotesk](https://github.com/floriankarsten/space-grotesk) (Florian Karsten), all under the SIL Open Font License. They are stored in `fonts/` with their licences, so the site never loads anything from another server.

## Deployment

Turn on GitHub Pages (Settings → Pages → deploy from the `main` branch, root folder) and it serves the files as-is. Keep paths relative (`css/style.css`, not `/css/style.css`) so the site works under `/cyberquest/`.

**Search engines and bots:** the site asks not to be listed in search results. A `<meta name="robots" content="noindex, ...">` tag in `index.html` does this wherever the site is hosted; delete it if you want people to find the site by searching. `robots.txt` also asks AI training crawlers and other bots to stay out, while still letting search engines read the noindex tag and chat apps show link previews. Bots only read `robots.txt` at the top of a domain, so it takes effect on a custom domain (or copied into your `<user>.github.io` repository), not under `/cyberquest/`. Both are requests that well-behaved bots follow; GitHub Pages can't block bots that ignore them. That needs a custom domain behind a service such as Cloudflare.

**Frames:** the site refuses to run inside another website's frame (to stop "clickjacking", where a site lays invisible buttons over this one) and shows a link to open it in its own tab instead. This also stops it being embedded in a school's own pages; to allow that, delete `setUpFrameGuard` and its call in `js/app.js`.
