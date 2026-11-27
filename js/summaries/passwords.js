// Password Power-Up's animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (idea, site, row, dressUp, step, tried, loginBox) live inside it, so they don't add names to the shared scope.

// A die showing five, for picking passphrase words at random. The dots are zero-length strokes drawn thick.
SUMMARY_ICONS["passwords-dice"] = [
  ["rect", { x: 3.5, y: 3.5, width: 17, height: 17, rx: 3.5 }],
  ["path", { d: "M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01", "stroke-width": 2.6 }]
];
// A notification bell, for the login alert.
SUMMARY_ICONS["passwords-bell"] = [
  ["path", { d: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" }],
  ["path", { d: "M10 20.5a2 2 0 0 0 4 0" }]
];
// A phone, for "something you have".
SUMMARY_ICONS["passwords-phone"] = [
  ["rect", { x: 7, y: 2.5, width: 10, height: 19, rx: 2.2 }],
  ["path", { d: "M10.5 18.5h3" }]
];

// Password Power-Up: how passwords get guessed, then the four habits that beat the guessing (go long with a
// passphrase, skip predictable patterns, one password per account kept by a manager) and what to do when one leaks
// anyway (act on alerts, add a second proof). It opens with a sign-up meter that calls a patterned password strong
// ("Would you pick this password?") and pauses after the passphrase half to ask which of two phrases is better
// (spdd/storyboards/passwords-engage.json).
SUMMARIES.passwords = (function () {
  // One of the opening's two goals for a good password: a card with an icon, popping in at `at` seconds.
  function idea(wideX, wideY, tallX, tallY, at, icon, words) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -190, y: -34, width: 380, height: 68, rx: 14, "stroke-width": 2 }),
        summaryIcon(icon, -174, -18, 36, "summary-ic-link"),
        summaryNode("text", { class: "summary-wish", x: -126, y: 9, "data-transcript": "" }, words)
      ])
    ]);
  }

  // A site that shares (or doesn't share) your password. Its lock stays shut, is opened by the leaked pair
  // (same password everywhere), then is shut again in green (a different password each).
  function site(wideX, wideY, tallX, tallY, at, name) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 156, height: 110, rx: 12, "stroke-width": 2 }),
        summaryNode("text", { class: "summary-label summary-middle", x: 78, y: 92 }, name),
        summaryNode("g", { class: "summary-fade", "data-out": 51.8 }, [summaryIcon("lock", 58, 14, 40, "summary-ic-link")]),
        summaryNode("g", { class: "summary-fade", "data-in": 51.9, "data-out": 54.1 }, [summaryIcon("lock-open", 58, 14, 40, "summary-ic-wrong")]),
        summaryNode("g", { class: "summary-fade", "data-in": 54.3 }, [summaryIcon("lock", 58, 14, 40, "summary-ic-correct")]),
        summaryNode("rect", { class: "summary-fade summary-stroke-wrong", width: 156, height: 110, rx: 12, fill: "none", "stroke-width": 4, "data-in": 51.9, "data-out": 54.1 })
      ])
    ]);
  }

  // One rung of the length ladder: "N letters", N letter squares, then how long a computer takes to try them all.
  function row(wideY, tallY, letters, time, ink, rowIn, timeIn) {
    const squares = [];
    for (let k = 0; k < letters; k += 1) {
      squares.push(summaryNode("rect", { class: "summary-fill-amber", x: 140 + 25 * k, y: -10, width: 20, height: 20, rx: 4 }));
    }
    return summaryPlace(230, wideY, 20, tallY, [
      summaryNode("text", { class: "summary-label", y: 8 }, letters + " letters")
    ].concat(squares, [
      summaryPlace(515, 8, 140, 44, [
        summaryNode("text", { class: "summary-label summary-bold summary-fade " + ink, "data-in": timeIn }, time)
      ])
    ]), { class: "summary-fade", "data-in": rowIn, "data-transcript": "" });
  }

  // One step of dressing up "falcon": the word (pieces at odd places are the change, highlighted) and its tag.
  function dressUp(y, pieces, tag, at) {
    const word = summaryNode("text", { class: "summary-mono", y: y }, pieces.map(function (piece, index) {
      return index % 2 ? summaryNode("tspan", { class: "summary-changed" }, piece) : document.createTextNode(piece);
    }));
    return summaryNode("g", { class: "summary-fade", "data-in": at, "data-transcript": "" }, [
      word,
      summaryNode("text", { class: "summary-label summary-ink-muted", x: 200, y: y }, tag)
    ]);
  }

  // A numbered step in "What to do" after a login alert.
  function step(y, number, words, at) {
    return summaryNode("g", { class: "summary-fade", "data-in": at }, [
      summaryNode("circle", { class: "summary-fill-bg summary-stroke-accent", cx: 18, cy: y - 8, r: 18, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-label summary-bold summary-middle", x: 18, y: y }, number),
      summaryNode("text", { class: "summary-label", x: 50, y: y, "data-transcript": "" }, words)
    ]);
  }

  // A line of the "Tried first" list, with a dot.
  function tried(y, words, at) {
    return summaryNode("g", { class: "summary-fade", "data-in": at }, [
      summaryNode("circle", { class: "summary-fill-accent", cx: 28, cy: y - 8, r: 4 }),
      summaryNode("text", { class: "summary-label", x: 44, y: y }, words)
    ]);
  }

  // A login box on a real or look-alike site, and whether the manager filled it.
  function loginBox(wideX, wideY, tallX, tallY, at, stroke, address, filled) {
    const parts = [
      summaryNode("rect", { class: "summary-fill-card " + stroke, width: 480, height: 96, rx: 12, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-file-name", x: 20, y: 38 }, address),
      summaryNode("rect", { class: "summary-fill-code", x: 20, y: 52, width: 260, height: 34, rx: 6 })
    ];
    if (filled) {
      parts.push(
        summaryNode("text", { class: "summary-mono summary-ink-amber summary-fade", x: 34, y: 78, "data-in": at + 0.5 }, "••••••••"),
        summaryNode("text", { class: "summary-label summary-bold summary-ink-correct summary-fade", x: 300, y: 78, "data-in": at + 0.5 }, "✓ Filled")
      );
    } else {
      parts.push(summaryNode("text", { class: "summary-label summary-bold summary-ink-wrong summary-fade", x: 300, y: 78, "data-in": at + 0.4 }, "✗ Left empty"));
    }
    return summaryPlace(wideX, wideY, tallX, tallY, [summaryNode("g", { class: "summary-pop", "data-in": at }, parts)]);
  }

  // The opening's typing: each step is [at, the words so far], shown from its time until the next step's (the last
  // stays, or leaves at `until`). Only the last step goes in the transcript, with `spoken` as its words.
  function typing(classes, x, y, steps, spoken, until) {
    return steps.map(function ([at, words], index) {
      const attributes = { class: classes + " summary-fade", x: x, y: y, "data-in": at };
      if (index + 1 < steps.length) {
        attributes["data-out"] = steps[index + 1][0];
      } else {
        if (until !== undefined) attributes["data-out"] = until;
        if (spoken) Object.assign(attributes, { "data-transcript": "", "data-words": spoken });
      }
      return summaryNode("text", attributes, words);
    });
  }

  // The opening: a sign-up form whose meter calls "Tigers2025!" strong, then a guessing computer finds it in seconds
  // (a red flash, a shake, the meter struck through). Its times count from 0:00; the player fades it out at 6.6.
  function opening(svg) {
    const password = "Tigers2025!";
    const steps = [];
    for (let k = 1; k <= password.length; k += 1) {
      steps.push([Number((0.5 + 0.14 * (k - 1)).toFixed(2)), password.slice(0, k)]);
    }
    const card = [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", width: 480, height: 240, rx: 16, "stroke-width": 3 }),
      summaryNode("text", { class: "summary-panel-title", x: 24, y: 42 }, "Create a password"),
      summaryNode("rect", { class: "summary-fill-code", x: 24, y: 60, width: 432, height: 52, rx: 8 })
    ].concat(
      typing("summary-mono summary-ink-amber", 40, 94, steps, "Password: Tigers2025!"),
      // The meter: four empty segments that fill green, then "Strong!" and three ticked chips.
      [0, 1, 2, 3].map(function (k) {
        return summaryNode("rect", { class: "summary-fill-border", x: 24 + 110 * k, y: 128, width: 102, height: 14, rx: 4 });
      }),
      [0, 1, 2, 3].map(function (k) {
        return summaryNode("rect", { class: "summary-fade summary-fill-correct", x: 24 + 110 * k, y: 128, width: 102, height: 14, rx: 4, "data-in": Number((2 + 0.1 * k).toFixed(1)) });
      }),
      [
        summaryNode("text", { class: "summary-status summary-ink-correct summary-fade", x: 24, y: 196, "data-in": 2.1, "data-transcript": "", "data-words": "The meter says: Strong!" }, "Strong!")
      ],
      ["A", "1", "!"].map(function (letter, k) {
        return summaryNode("g", { class: "summary-fade", "data-in": Number((2.1 + 0.05 * k).toFixed(2)) }, [
          summaryNode("rect", { class: "summary-fill-code summary-stroke-correct", x: 250 + 70 * k, y: 170, width: 62, height: 40, rx: 10, "stroke-width": 2 }),
          summaryNode("text", { class: "summary-label summary-middle summary-ink-correct", x: 281 + 70 * k, y: 198 }, "✓" + letter)
        ]);
      }),
      [
        // Guessed: "Strong!" is struck through and a red tag covers the meter.
        summaryNode("path", { class: "summary-draw summary-stroke-wrong", d: "M18 186H142", fill: "none", "stroke-width": 4, "stroke-linecap": "round", "data-at": 4.5, "data-dur": 0.3, "data-len": 124 }),
        summaryNode("g", { class: "summary-pop", "data-in": 4.5 }, [
          summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", x: 60, y: 112, width: 360, height: 50, rx: 10, "stroke-width": 3 }),
          summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong", x: 240, y: 146, "data-transcript": "" }, "Guessed in seconds")
        ])
      ]
    );
    // The guessing computer slides up under the form and tries the usual dress-ups of "tigers".
    const guesser = summaryNode("g", { class: "summary-move-in", "data-at": 3, "data-dur": 0.4, "data-move": "0 40 0 40" }, [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 480, height: 110, rx: 14, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-panel-title summary-ink-muted", x: 20, y: 38 }, "Guessing computer")
    ].concat(
      typing("summary-mono summary-ink-amber", 20, 82, [[3, "tigers"], [3.3, "Tigers"], [3.6, "Tigers2025"], [3.9, "Tigers2025!"]]),
      [summaryNode("text", { class: "summary-label summary-bold summary-ink-wrong summary-fade", x: 250, y: 82, "data-in": 4.3, "data-transcript": "", "data-words": "Guessing computer: Match found" }, "✗ Match found")]
    ));
    svg.append(
      summaryHeading("Would you pick this password?", { class: "summary-heading summary-pop", "data-in": 0.9 }),
      summaryShake(4.4, [
        summaryZoom(1, 1.6, [640, 300, 1.12], [270, 420, 1.06], [
          summaryPlace(400, 175, 30, 205, [summaryNode("g", { class: "summary-pop", "data-in": 0.2 }, card)]),
          summaryPlace(400, 430, 30, 470, [guesser], { class: "summary-fade", "data-in": 3 })
        ], true)
      ]),
      summaryFlash("wrong", 4.4)
    );
  }

  return {
    length: 86,
    poster: 12.9, // the end of the opening: the guessing computer and the two goals of a good password
    opening: {
      length: 7,
      poster: 2.6, // the typed password and the green "Strong!", with the question asked
      captions: [
        { at: 0.3, until: 4.4, text: "The meter says Strong! Would you pick it?" },
        { at: 4.4, until: 7.3, text: "Guessed in seconds: it follows a pattern." }
      ],
      // When each sound plays (js/sound.js), in the opening's own seconds.
      sounds: [
        { at: 0.2, sound: "pop" }, // the 'Create a password' sign-up card pops in
        { at: 0.5, sound: "typing" }, // 'Tigers2025!' starts typing into the field, one character every 0.14 s (typing steps 0.5-1.06)
        { at: 1.2, sound: "typing" }, // the second half of 'Tigers2025!' types in (typing steps 1.2-1.9)
        { at: 2.1, sound: "good" }, // the meter has filled green (segments 2.0-2.3) and 'Strong!' appears with the ticked A, 1, ! chips
        { at: 3, sound: "whoosh" }, // the 'Guessing computer' panel slides up under the form (summary-move-in data-at 3, 0.4 s) and starts on 'tigers'
        { at: 4.4, sound: "trap" }, // the trap springs: summaryShake(4.4) and summaryFlash('wrong', 4.4), right after 'Match found' (4.3)
        { at: 4.5, sound: "scribble" } // a red line strikes through 'Strong!' (summary-draw data-at 4.5, 0.3 s) as the 'Guessed in seconds' tag pops
      ],
      draw: opening
    },
    // At the end of chapter 2 (the passphrase half): two six-word phrases, only one of them random.
    checkpoint: {
      at: 30.6,
      question: "Which is the better passphrase?",
      options: [{ text: "to be or not to be", right: false }, { text: "fig owl rust bean cog jam", right: true }],
      why: "Both have six words, but attackers' computers try famous lines, lyrics and quotes early. " +
        "Six words picked at random, by dice or a password manager, follow no pattern to guess."
    },
    effects: {
      attacks: [42.4, 51.9], // the dressed-up falcons are guessed early; the leaked pair opens all three sites
      allClear: 83.3, // "Turn on MFA, starting with your email" (this summary has no checklist chapter)
      zooms: [
        { at: 16.6, dur: 5.4, wide: [640, 82, 1.15], tall: [270, 106, 1.05] }, // the length ladder and its times
        { at: 63.2, dur: 4, wide: [640, 82, 1.15], tall: [270, 106, 1.04] } // the real and look-alike login boxes
      ]
    },
    chapters: [
      { title: "How passwords get guessed", start: 0 },
      { title: "Go long with a passphrase", start: 13 },
      { title: "Skip predictable patterns", start: 30.7 },
      { title: "One account, one password", start: 46.1 },
      { title: "Alerts and a second proof", start: 67.4 }
    ],
    captions: [
      { at: 0.3, until: 4.3, text: "Attackers use computers that can try billions of passwords a second." },
      { at: 4.3, until: 8.3, text: "Especially against a stolen copy of a hacked site's scrambled passwords." },
      { at: 8.3, until: 13, text: "A good password takes far too long to reach, and isn't used anywhere else." },
      { at: 13, until: 16.8, text: "Each extra character multiplies the passwords a computer has to try." },
      { at: 16.8, until: 21.6, text: "Six lowercase letters fall in under a second; fourteen take about 2,000 years." },
      { at: 21.6, until: 26.3, text: "The easy way to go long: a passphrase of six or more random words." },
      { at: 26.3, until: 30.7, text: "Let dice or a password manager pick them: attackers guess well-known phrases too." },
      { at: 30.7, until: 35.1, text: "Attackers start with what people choose: common passwords, words, names and dates." },
      { at: 35.1, until: 39.1, text: "Then the usual dress-ups: a capital first, a year or ! last," },
      { at: 39.1, until: 42.1, text: "and look-alike swaps like @ for a." },
      { at: 42.1, until: 46.1, text: "A computer tries all of those automatically, so they add almost nothing." },
      { at: 46.1, until: 50.1, text: "Websites get hacked, and lists of emails and passwords get shared." },
      { at: 50.1, until: 54.1, text: "Attackers try each pair on lots of other sites: credential stuffing." },
      { at: 54.1, until: 58.8, text: "Give every account its own password, and one leak stays one site's problem." },
      { at: 58.8, until: 63, text: "A password manager creates strong, different passwords and remembers them for you." },
      { at: 63, until: 67.4, text: "On a look-alike site, most managers leave the box empty: a useful warning." },
      { at: 67.4, until: 72.1, text: "Locked out, or alerted about a login you don't recognise? Someone may be trying." },
      { at: 72.1, until: 76.1, text: "Skip the alert's link: open the site yourself and change the password." },
      { at: 76.1, until: 80.8, text: "Multi-factor authentication (MFA) adds a second kind of proof, like a phone code." },
      { at: 80.8, text: "Never share a code, even with someone who says they're from the company." }
    ],

    // When each sound plays (js/sound.js), in the summary's own seconds. The player adds the sounds for
    // effects, the "Your turn" pause, the answer and the end card itself.
    sounds: [
      // 1. How passwords get guessed
      { at: 2.2, sound: "tick" }, // the guess counter changes from 0 to '1,000'
      { at: 3.2, sound: "tick" }, // the counter changes to '1,000,000'
      { at: 4.2, sound: "tick" }, // the counter reaches '1,000,000,000+'
      { at: 4.6, sound: "bad" }, // the red 'Stolen copy' list of scrambled passwords pops in
      { at: 9.2, sound: "good" }, // the first goal card 'Far too long to reach' pops in (idea at 9.2)
      { at: 11, sound: "good" }, // the second goal card 'Used nowhere else' pops in (idea at 11.0)
      // 2. Go long with a passphrase
      { at: 13, sound: "clue", step: 0 }, // chapter 2: the power bar appears and its first segment lights orange
      { at: 17, sound: "bad" }, // 'under a second' appears in red beside 6 letters (row timeIn 17.0)
      { at: 17.8, sound: "bad" }, // 'about a day and a half' appears in red beside 10 letters (row timeIn 17.8)
      { at: 19.4, sound: "good" }, // 'about 2,000 years' appears in green beside 14 letters (row timeIn 19.4)
      { at: 22.7, sound: "pop" }, // the die pops in
      { at: 23, sound: "pop" }, // random word 'kettle' pops in
      { at: 23.4, sound: "pop" }, // random word 'zebra' pops in
      { at: 23.8, sound: "pop" }, // random word 'plum' pops in
      { at: 24.2, sound: "pop" }, // random word 'anchor' pops in
      { at: 24.6, sound: "pop" }, // random word 'fog' pops in
      { at: 25, sound: "pop" }, // random word 'violin' pops in
      { at: 25.9, sound: "good" }, // green 'Six or more random words' fades in
      // 3. Skip predictable patterns
      { at: 30.7, sound: "clue", step: 1 }, // chapter 3: the power bar's second segment lights
      { at: 31.6, sound: "tick" }, // 'Tried first' list: 'Common passwords' (tried at 31.6)
      { at: 32.2, sound: "tick" }, // 'Dictionary words' (tried at 32.2)
      { at: 32.8, sound: "tick" }, // 'Names and teams' (tried at 32.8)
      { at: 33.4, sound: "tick" }, // 'Years and dates' (tried at 33.4)
      { at: 34, sound: "tick" }, // 'Keyboard runs: qwerty' (tried at 34.0)
      { at: 34.6, sound: "typing" }, // 'falcon' appears, tagged 'a dictionary word' (dressUp at 34.6)
      { at: 35.6, sound: "typing" }, // 'Falcon', capital first (dressUp at 35.6)
      { at: 36.8, sound: "typing" }, // 'Falcon2025', year at the end (dressUp at 36.8)
      { at: 38, sound: "typing" }, // 'Falcon2025!', ! at the end (dressUp at 38.0)
      { at: 39.4, sound: "typing" }, // 'F@lc0n2025!', look-alike swaps (dressUp at 39.4)
      // 4. One account, one password
      { at: 46.1, sound: "clue", step: 2 }, // chapter 4: the power bar's third segment lights
      { at: 46.5, sound: "bad" }, // the red 'Hacked site's leaked list' pops in
      { at: 47.2, sound: "pop" }, // site card 'Your email' pops in, locked (site at 47.2)
      { at: 47.5, sound: "pop" }, // site card 'Photo app' pops in (site at 47.5)
      { at: 47.8, sound: "pop" }, // site card 'Online shop' pops in (site at 47.8)
      { at: 50.6, sound: "packet" }, // three copies of the leaked pair fly to the three sites (summaryPacket summary-move data-at 50.6, 1.2 s)
      { at: 54.3, sound: "lock" }, // all three sites' locks shut again in green (data-in 54.3), just before 'A different password each' (54.4)
      { at: 59.7, sound: "tick" }, // the manager's 'Your email' row and its own password appear
      { at: 60.3, sound: "tick" }, // the 'Photo app' row appears with a different password
      { at: 60.9, sound: "tick" }, // the 'Online shop' row appears with a different password
      { at: 63.9, sound: "good" }, // '✓ Filled' and the dots appear in the real mail.example box (loginBox 63.4 + 0.5)
      { at: 65, sound: "bad" }, // '✗ Left empty' appears in the look-alike rnail.example box (loginBox 64.6 + 0.4)
      // 5. Alerts and a second proof
      { at: 67.4, sound: "clue", step: 3 }, // chapter 5: the power bar's fourth and last segment lights
      { at: 67.8, sound: "arrive" }, // the 'Login alert' notification card with its bell pops in
      { at: 72.6, sound: "check", step: 0 }, // step 1 'Open the site yourself' appears (step at 72.6)
      { at: 73.5, sound: "check", step: 1 }, // step 2 'Change the password' appears (step at 73.5)
      { at: 74.4, sound: "check", step: 2 }, // step 3 'Check recent logins' appears (step at 74.4)
      { at: 77.4, sound: "swish" }, // the stolen key flies from 'Someone with your password' into the login box
      { at: 78.5, sound: "click" }, // the password row takes the key: its green ✓ appears
      { at: 79.3, sound: "stop" }, // the 'Something you have' row gets a red ✗ and outline: no second proof
      { at: 81.9, sound: "stop" } // red 'Never share a code' appears under 'Tell me your code?'
    ],

    draw: function (svg) {
      svg.append(
        // The frame: background, name, and a power bar that fills one segment per habit chapter.
        summaryNode("rect", { class: "summary-fill-bg", width: 1280, height: 720, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-bg", width: 540, height: 960, "data-only": "tall" }),
        summaryPlace(40, 52, 24, 48, [summaryNode("text", { class: "summary-brand" }, "CyberQuest")]),
        summaryPlace(1140, 28, 402, 22, [0, 1, 2, 3].map(function (k) {
          return summaryNode("rect", { class: "summary-fill-bg summary-stroke-border", x: 30 * k, width: 24, height: 12, rx: 3, "stroke-width": 2 });
        }).concat([13, 30.7, 46.1, 67.4].map(function (at, k) {
          return summaryNode("rect", { class: "summary-fade summary-fill-accent", x: 30 * k, width: 24, height: 12, rx: 3, "data-in": at });
        })), { class: "summary-fade", "data-in": 13 }),

        // 1. The opening: a computer counts past a billion guesses a second, helped by a stolen copy of a hacked
        // site's scrambled passwords. So a good password is far too long to reach, and used nowhere else.
        summaryNode("g", { class: "summary-fade", "data-in": 0, "data-out": 13 }, [
          summaryHeading("How passwords get guessed", { class: "summary-heading summary-fade", "data-in": 0.2 }),
          summaryPlace(490, 140, 120, 200, [
            summaryNode("g", { class: "summary-pop", "data-in": 0.6 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 300, height: 180, rx: 14, "stroke-width": 3 }),
              summaryNode("rect", { class: "summary-fill-code", x: 14, y: 14, width: 272, height: 132, rx: 6 }),
              summaryNode("text", { class: "summary-label summary-middle summary-ink-muted", x: 150, y: 56 }, "In one second:"),
              summaryNode("text", { class: "summary-message summary-ink-amber summary-fade", x: 150, y: 112, "data-in": 1.2, "data-out": 2.1 }, "0"),
              summaryNode("text", { class: "summary-message summary-ink-amber summary-fade", x: 150, y: 112, "data-in": 2.2, "data-out": 3.1 }, "1,000"),
              summaryNode("text", { class: "summary-message summary-ink-amber summary-fade", x: 150, y: 112, "data-in": 3.2, "data-out": 4.1 }, "1,000,000"),
              summaryNode("text", { class: "summary-message summary-ink-amber summary-fade", x: 150, y: 112, "data-in": 4.2 }, "1,000,000,000+"),
              summaryNode("rect", { class: "summary-fill-border", x: 130, y: 180, width: 40, height: 24 }),
              summaryNode("rect", { class: "summary-fill-border", x: 80, y: 204, width: 140, height: 10, rx: 5 })
            ]),
            summaryNode("text", { class: "summary-label summary-middle summary-fade", x: 150, y: 254, "data-in": 0.9 }, "A computer guessing")
          ]),
          summaryPlace(80, 150, 160, 494, [
            summaryNode("g", { class: "summary-pop", "data-in": 4.6, "data-out": 8.4 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-wrong", width: 220, height: 220, rx: 12, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-label summary-bold summary-ink-wrong", x: 20, y: 40 }, "Stolen copy"),
              summaryNode("text", { class: "summary-mono summary-ink-amber", x: 20, y: 86 }, "x9Fq2w…"),
              summaryNode("text", { class: "summary-mono summary-ink-amber", x: 20, y: 124 }, "Lm4!rT…"),
              summaryNode("text", { class: "summary-mono summary-ink-amber", x: 20, y: 162 }, "8zPe0k…"),
              summaryNode("text", { class: "summary-mono summary-ink-amber", x: 20, y: 200 }, "cV7&yB…")
            ])
          ]),
          summaryNode("g", { class: "summary-fade", "data-in": 4.6, "data-out": 8.4 }, [
            summaryLine("wide", "M312 260H474", { class: "summary-draw summary-stroke-wrong", "data-at": 5.0, "data-dur": 0.5, "data-len": 162 }),
            summaryLine("wide", "M462 250L476 260L462 270", { class: "summary-fade summary-stroke-wrong", "data-in": 5.4 })
          ]),
          idea(440, 490, 270, 540, 9.2, "clock", "Far too long to reach"),
          idea(840, 490, 270, 624, 11.0, "key", "Used nowhere else")
        ]),

        // 2. Go long: the primer's own ladder of lowercase lengths and their times, then a die picks six random words.
        summaryNode("g", { class: "summary-fade", "data-in": 13, "data-out": 30.7 }, [
          summaryHeading("Go long with a passphrase"),
          summaryNode("g", { class: "summary-fade", "data-in": 13.4, "data-out": 22.2 }, [
            summaryPlace(640, 160, 270, 214, [
              summaryNode("text", { class: "summary-label summary-middle summary-ink-muted", "data-wrap": "0 440", "data-transcript": "" }, "Lowercase letters, a billion guesses a second")
            ]),
            row(222, 296, 6, "under a second", "summary-ink-wrong", 13.6, 17.0),
            row(290, 384, 10, "about a day and a half", "summary-ink-wrong", 14.3, 17.8),
            row(358, 472, 12, "about 3 years", "summary-ink-amber", 15.0, 18.6),
            row(426, 560, 14, "about 2,000 years", "summary-ink-correct", 15.7, 19.4),
            summaryPlace(640, 500, 270, 668, [
              summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", "data-in": 19.8, "data-transcript": "" }, "Length beats symbols")
            ])
          ]),
          summaryPlace(355, 256, 270, 300, [
            summaryNode("g", { class: "summary-pop", "data-in": 22.7 }, [summaryIcon("passwords-dice", -56, -56, 112, "summary-ic-accent")])
          ]),
          summaryLine("wide", "M421 256H479", { class: "summary-draw summary-stroke-accent", "data-at": 22.9, "data-dur": 0.4, "data-len": 58 }),
          summaryLine("wide", "M469 246L481 256L469 266", { class: "summary-fade summary-stroke-accent", "data-in": 23.2 }),
          summaryLine("tall", "M270 364V390", { class: "summary-draw summary-stroke-accent", "data-at": 22.9, "data-dur": 0.4, "data-len": 26 }),
          summaryLine("tall", "M260 380L270 392L280 380", { class: "summary-fade summary-stroke-accent", "data-in": 23.2 }),
          summaryPlace(491, 190, 25, 400, ["kettle", "zebra", "plum", "anchor", "fog", "violin"].map(function (word, index) {
            const c = index % 3;
            const r = Math.floor(index / 3);
            return summaryNode("g", { class: "summary-pop", "data-in": (23.0 + index * 0.4).toFixed(1) }, [
              summaryNode("rect", { class: "summary-fill-code summary-stroke-accent", x: 170 * c, y: 76 * r, width: 150, height: 56, rx: 10, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-message summary-ink-amber", x: 75 + 170 * c, y: 37 + 76 * r }, word)
            ]);
          })),
          summaryPlace(640, 400, 270, 600, [
            summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", "data-in": 25.9, "data-transcript": "" }, "Six or more random words")
          ]),
          summaryPlace(640, 446, 270, 650, [
            summaryNode("text", { class: "summary-label summary-middle summary-ink-muted summary-fade", "data-in": 26.6, "data-transcript": "" }, "Let the dice pick, not you")
          ])
        ]),

        // 3. Skip patterns: what attackers try first, and how "falcon" gets dressed up in ways they guess early.
        summaryNode("g", { class: "summary-fade", "data-in": 30.7, "data-out": 46.1 }, [
          summaryHeading("Skip predictable patterns"),
          summaryPlace(150, 190, 90, 186, [
            summaryNode("g", { class: "summary-pop", "data-in": 31.1, "data-transcript": "" }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", width: 360, height: 264, rx: 12, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-label summary-bold summary-ink-pink", x: 20, y: 40 }, "Tried first"),
              tried(84, "Common passwords", 31.6),
              tried(124, "Dictionary words", 32.2),
              tried(164, "Names and teams", 32.8),
              tried(204, "Years and dates", 33.4),
              tried(244, "Keyboard runs: qwerty", 34.0)
            ])
          ]),
          summaryPlace(660, 250, 64, 506, [
            dressUp(0, ["falcon"], "a dictionary word", 34.6),
            dressUp(42, ["", "F", "alcon"], "capital first", 35.6),
            dressUp(84, ["Falcon", "2025"], "year at the end", 36.8),
            dressUp(126, ["Falcon2025", "!"], "! at the end", 38.0),
            dressUp(168, ["F", "@", "lc", "0", "n2025!"], "look-alike swaps", 39.4),
            summaryNode("g", { class: "summary-pop", "data-in": 42.4 }, [
              summaryNode("rect", { class: "summary-stroke-wrong", x: -22, y: -38, width: 470, height: 236, rx: 12, fill: "none", "stroke-width": 3 })
            ]),
            summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", x: 213, y: 234, "data-in": 42.7, "data-transcript": "" }, "Guessed early")
          ])
        ]),

        // 4. One account, one password: a leaked pair is tried on other sites (credential stuffing), then a
        // password manager makes a different password for each and won't fill a look-alike site.
        summaryNode("g", { class: "summary-fade", "data-in": 46.1, "data-out": 67.4 }, [
          summaryHeading("One account, one password"),
          summaryNode("g", { class: "summary-fade", "data-in": 46.1, "data-out": 58.6 }, [
            summaryPlace(120, 150, 20, 196, [
              summaryNode("g", { class: "summary-pop", "data-in": 46.5 }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-wrong", width: 420, height: 190, rx: 12, "stroke-width": 2 }),
                summaryNode("text", { class: "summary-label summary-bold summary-ink-wrong", x: 20, y: 40 }, "Hacked site's leaked list"),
                summaryNode("text", { class: "summary-mono", x: 20, y: 88 }, "ana@mail.example ••••••"),
                summaryNode("text", { class: "summary-mono", x: 20, y: 128 }, "leo@post.example ••••••"),
                summaryNode("text", { class: "summary-mono summary-ink-amber", x: 20, y: 168 }, "you@mail.example ••••••")
              ])
            ]),
            site(900, 140, 21, 470, 47.2, "Your email"),
            site(900, 266, 192, 470, 47.5, "Photo app"),
            site(900, 392, 363, 470, 47.8, "Online shop"),
            summaryNode("g", { class: "summary-fade", "data-in": 50.4, "data-out": 53.9 }, [
              summaryPacket(560, 310, 230, 404, "320 -115 -131 46", { class: "summary-move summary-fill-amber", "data-at": 50.6, "data-dur": 1.2 }),
              summaryPacket(560, 310, 230, 404, "320 11 40 46", { class: "summary-move summary-fill-amber", "data-at": 50.6, "data-dur": 1.2 }),
              summaryPacket(560, 310, 230, 404, "320 137 211 46", { class: "summary-move summary-fill-amber", "data-at": 50.6, "data-dur": 1.2 })
            ]),
            summaryNode("g", { class: "summary-fade", "data-in": 54.5, "data-out": 56.0 }, [
              summaryPacket(560, 310, 230, 404, "320 -115 -131 46", { class: "summary-move summary-fill-amber", "data-at": 54.7, "data-dur": 1.2 }),
              summaryPacket(560, 310, 230, 404, "320 11 40 46", { class: "summary-move summary-fill-amber", "data-at": 54.7, "data-dur": 1.2 }),
              summaryPacket(560, 310, 230, 404, "320 137 211 46", { class: "summary-move summary-fill-amber", "data-at": 54.7, "data-dur": 1.2 })
            ]),
            summaryPlace(330, 400, 270, 630, [
              summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-wrong summary-fade", "data-in": 50.3, "data-out": 54.0, "data-transcript": "" }, "Same password everywhere")
            ]),
            summaryPlace(330, 400, 270, 630, [
              summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-correct summary-fade", "data-in": 54.4, "data-transcript": "" }, "A different password each")
            ])
          ]),
          summaryNode("g", { class: "summary-fade", "data-in": 58.8 }, [
            summaryPlace(120, 190, 30, 196, [
              summaryNode("g", { class: "summary-pop", "data-in": 59.0 }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", width: 480, height: 300, rx: 16, "stroke-width": 3 }),
                summaryIcon("lock", 20, 16, 40, "summary-ic-accent"),
                summaryNode("text", { class: "summary-panel-title", x: 72, y: 46 }, "Password manager"),
                summaryNode("text", { class: "summary-label summary-ink-muted", x: 20, y: 92, "data-transcript": "" }, "Locked by one main passphrase")
              ].concat([
                ["Your email", "w7Qz!pL4xR9e", 59.7],
                ["Photo app", "Hb3$kN8vYe2t", 60.3],
                ["Online shop", "pX2&mT6sJq9w", 60.9]
              ].map(function ([name, password, at], k) {
                return summaryNode("g", { class: "summary-fade", "data-in": at }, [
                  summaryNode("rect", { class: "summary-fill-code", x: 20, y: 116 + 58 * k, width: 440, height: 46, rx: 8 }),
                  summaryNode("text", { class: "summary-label", x: 36, y: 147 + 58 * k }, name),
                  summaryNode("text", { class: "summary-mono summary-ink-amber", x: 200, y: 147 + 58 * k }, password)
                ]);
              })))
            ]),
            summaryLine("wide", "M610 248H670", { class: "summary-draw summary-stroke-correct", "data-at": 63.3, "data-dur": 0.4, "data-len": 60 }),
            summaryLine("wide", "M660 238L672 248L660 258", { class: "summary-fade summary-stroke-correct", "data-in": 63.7 }),
            summaryLine("tall", "M270 502V524", { class: "summary-draw summary-stroke-correct", "data-at": 63.3, "data-dur": 0.4, "data-len": 22 }),
            summaryLine("tall", "M260 514L270 526L280 514", { class: "summary-fade summary-stroke-correct", "data-in": 63.7 }),
            loginBox(680, 200, 30, 532, 63.4, "summary-stroke-correct", "mail.example", true),
            loginBox(680, 330, 30, 644, 64.6, "summary-stroke-wrong", "rnail.example", false)
          ])
        ]),

        // 5. Alerts and a second proof: act on a login alert without its link, then see a stolen password stopped
        // by a second kind of proof (and never share the code).
        summaryNode("g", { class: "summary-fade", "data-in": 67.4 }, [
          summaryHeading("Alerts and a second proof"),
          summaryNode("g", { class: "summary-fade", "data-in": 67.4, "data-out": 75.9 }, [
            summaryPlace(160, 250, 30, 196, [
              summaryNode("g", { class: "summary-pop", "data-in": 67.8 }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", width: 480, height: 210, rx: 16, "stroke-width": 2 }),
                summaryIcon("passwords-bell", 20, 18, 40, "summary-ic-accent"),
                summaryNode("text", { class: "summary-panel-title", x: 72, y: 47 }, "Login alert"),
                summaryNode("text", { class: "summary-label", x: 20, y: 98, "data-wrap": "440 440", "data-transcript": "" }, "New login from a device you don't recognise"),
                summaryNode("rect", { class: "summary-fill-key summary-stroke-link", x: 20, y: 148, width: 170, height: 44, rx: 22, "stroke-width": 2 }),
                summaryNode("text", { class: "summary-label summary-middle", x: 105, y: 178 }, "Check now"),
                summaryNode("path", { class: "summary-fade summary-stroke-wrong", d: "M28 170H182", fill: "none", "stroke-width": 3, "stroke-linecap": "round", "data-in": 72.4 }),
                summaryNode("text", { class: "summary-label summary-ink-wrong summary-fade", x: 206, y: 178, "data-in": 72.4, "data-transcript": "" }, "Don't use this link")
              ])
            ]),
            summaryPlace(740, 272, 50, 450, [
              summaryNode("text", { class: "summary-panel-title summary-fade", "data-in": 72.3 }, "What to do"),
              step(50, "1", "Open the site yourself", 72.6),
              step(110, "2", "Change the password", 73.5),
              step(170, "3", "Check recent logins", 74.4)
            ])
          ]),
          summaryNode("g", { class: "summary-fade", "data-in": 76.0 }, [
            summaryPlace(150, 250, 80, 228, [
              summaryIcon("person", -32, -32, 64, "summary-ic-pink"),
              summaryNode("text", { class: "summary-label summary-ink-pink", x: 50, y: -6, "data-wrap": "200 200", "data-transcript": "" }, "Someone with your password")
            ], { class: "summary-fade", "data-in": 76.4 }),
            summaryPlace(560, 150, 100, 276, [
              summaryNode("g", { class: "summary-pop", "data-in": 76.6 }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 420, height: 240, rx: 16, "stroke-width": 3 }),
                summaryNode("text", { class: "summary-panel-title", x: 20, y: 40 }, "Log in to your email"),
                summaryNode("g", {}, [
                  summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: 20, y: 58, width: 380, height: 76, rx: 12, "stroke-width": 2 }),
                  summaryNode("g", { class: "summary-fade", "data-out": 78.2 }, [summaryIcon("key", 36, 76, 40, "summary-ic-muted")]),
                  summaryNode("g", { "data-transcript": "" }, [
                    summaryNode("text", { class: "summary-label", x: 92, y: 88 }, "Something you know"),
                    summaryNode("text", { class: "summary-label summary-ink-muted", x: 92, y: 120 }, "your password")
                  ]),
                  summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", x: 370, y: 106, "data-in": 78.5 }, "✓")
                ]),
                summaryNode("g", {}, [
                  summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: 20, y: 148, width: 380, height: 76, rx: 12, "stroke-width": 2 }),
                  summaryIcon("passwords-phone", 36, 166, 40, "summary-ic-muted"),
                  summaryNode("g", { "data-transcript": "" }, [
                    summaryNode("text", { class: "summary-label", x: 92, y: 178 }, "Something you have"),
                    summaryNode("text", { class: "summary-label summary-ink-muted", x: 92, y: 210 }, "like your phone")
                  ]),
                  summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", x: 370, y: 196, "data-in": 79.3 }, "✗"),
                  summaryNode("rect", { class: "summary-fade summary-stroke-wrong", x: 20, y: 148, width: 380, height: 76, rx: 12, fill: "none", "stroke-width": 3, "data-in": 79.3 })
                ])
              ])
            ]),
            summaryPlace(150, 360, 50, 340, [
              summaryNode("g", { class: "summary-move", "data-at": 77.4, "data-dur": 1, "data-move": "466 -114 106 32" }, [
                summaryIcon("key", -20, -20, 40, "summary-ic-pink")
              ])
            ], { class: "summary-fade", "data-in": 76.4 }),
            summaryPlace(770, 440, 270, 552, [
              summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", "data-in": 79.7, "data-transcript": "" }, "Blocked: no second proof")
            ]),
            summaryPlace(80, 330, 120, 576, [
              summaryNode("g", { class: "summary-pop", "data-in": 80.9 }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", width: 300, height: 60, rx: 14, "stroke-width": 2 }),
                summaryNode("text", { class: "summary-label summary-middle summary-ink-pink", x: 150, y: 39 }, "Tell me your code?")
              ]),
              summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", x: 150, y: 100, "data-in": 81.9, "data-transcript": "" }, "Never share a code")
            ]),
            summaryPlace(770, 500, 270, 716, [
              summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-correct summary-fade", "data-in": 83.3, "data-wrap": "0 460", "data-transcript": "" }, "Turn on MFA, starting with your email")
            ])
          ])
        ])
      );
    }
  };
})();
