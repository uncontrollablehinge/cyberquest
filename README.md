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
- **Sign-In Log Hunt**: find a break-in hidden among a night of ordinary sign-in mistakes, then set an alarm that catches it without crying wolf.

**Primers**: a short reading for every challenge, each opening with an animated summary of about a minute and a half (sound effects are off until you turn them on).

Nothing you type is sent anywhere or saved.

## Run it locally

It's plain HTML, CSS and JavaScript with no build step. Serve the folder and open http://localhost:8000:

```bash
python -m http.server 8000
```

Publishing it on GitHub Pages, and the switches a site owner may want (sound, embedding, search engines), are in [For site owners](docs/human/site-owners.md).

## Documentation

- [Overview](docs/human/overview.md): what's in the site and how it fits together
- [Adding content](docs/human/adding-content.md): a challenge, a lab, a primer or an animated summary
- [For site owners](docs/human/site-owners.md): publishing, sound, embedding, search engines
- [Accessibility and security](docs/human/accessibility-and-security.md): the choices the site makes, and why

Using an AI coding assistant? Point it at [AGENTS.md](AGENTS.md); the detailed notes are in [docs/ai/](docs/ai/README.md).

## Fonts

[Atkinson Hyperlegible Next and Mono](https://www.brailleinstitute.org/freefont/) (Braille Institute) and [Space Grotesk](https://github.com/floriankarsten/space-grotesk) (Florian Karsten), all under the SIL Open Font License. They are stored in `fonts/` with their licences, so the site never loads anything from another server.
