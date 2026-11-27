// Web Weak Spots' animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (row, panel, door and a few small ones) live inside it, so they don't add names to the shared scope.

// An alert bell, for the A09 alert card.
SUMMARY_ICONS["owasp-bell"] = [["path", { d: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 2.2H4.2z" }], ["path", { d: "M10 21.2h4" }]];

// The OWASP Top 10: who OWASP is and the ten risks as a board; then the two sides of a web app (logging in, and the
// server checking every request); a fill-in note for injection and an emptied book shelf for insecure design; four
// quick panels behind the scenes; and finally logs and alerts, unusual moments and failing closed, ending on the
// board with a shield on every row. Ten dots at the top right light up as each risk is explained. It opens with a game
// server's factory password ("Would you keep this password?") that a computer soon guesses, and pauses after access
// control to ask who should refuse a request from a hidden button (spdd/storyboards/owasp-engage.json).
SUMMARIES.owasp = (function () {
  const NAMES = [
    ["A01", "Broken Access Control"], ["A02", "Security Misconfiguration"], ["A03", "Supply Chain Failures"],
    ["A04", "Cryptographic Failures"], ["A05", "Injection"], ["A06", "Insecure Design"],
    ["A07", "Authentication Failures"], ["A08", "Integrity Failures"], ["A09", "Logging & Alerting Failures"],
    ["A10", "Exceptional Conditions"]
  ];
  // When each risk's dot lights up (the first time it is explained), in order A01 to A10.
  const LIT = [18.8, 63.8, 50.6, 68, 27.8, 40.8, 14, 59.2, 73, 77.2];
  // The three colours the books take in turn, on the shelf and in the pile.
  const BOOKS = [
    { class: "summary-fill-key summary-stroke-link", "stroke-width": 2 },
    { class: "summary-fill-edge" },
    { class: "summary-fill-amber" }
  ];

  // A text at (x, y) with these classes (and any other attributes).
  function words(classes, x, y, text, attributes) {
    return summaryNode("text", Object.assign({ class: classes, x: x, y: y }, attributes), text);
  }

  // A text placed at (wideX, wideY) in the wide layout and (tallX, tallY) in the tall one. It carries its own
  // placement (fading changes only opacity), so it needs no group around it.
  function placed(wideX, wideY, tallX, tallY, classes, text, attributes) {
    return words(classes, 0, 0, text, Object.assign({
      "data-wide": "translate(" + wideX + " " + wideY + ")",
      "data-tall": "translate(" + tallX + " " + tallY + ")"
    }, attributes));
  }

  // A part that fades in at `at` (and out at `out`, if given).
  function fade(at, out, children) {
    const attributes = { class: "summary-fade", "data-in": at };
    if (out) attributes["data-out"] = out;
    return summaryNode("g", attributes, children);
  }

  // One row of the Top 10 board, popping in at `at`. Row k sits in two columns when wide, one column when tall.
  // On the closing board (`shieldAt` given) the whole board pops in at once, so the row doesn't pop itself, and a
  // shield fades in at its right end. (Fewer pops keep the picture quick to build: each one costs far more than a fade.)
  function row(k, at, transcript, shieldAt) {
    const [code, name] = NAMES[k];
    const parts = [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 480, height: 44, rx: 10, "stroke-width": 2 }),
      words("summary-mono summary-ink-amber", 16, 30, code),
      words("summary-label", 76, 30, name)
    ];
    if (shieldAt) {
      const shield = summaryIcon("shield-check", 442, 7, 30, "summary-ic-correct summary-fade");
      shield.setAttribute("data-in", shieldAt);
      parts.push(shield);
    }
    const attributes = at ? { class: "summary-pop", "data-in": at } : {};
    if (transcript) attributes["data-transcript"] = "";
    const column = k < 5 ? 0 : 1;
    return summaryPlace(145 + column * 510, 170 + 64 * (k % 5), 30, 190 + 52 * k, [summaryNode("g", attributes, parts)]);
  }

  // One of the four panels behind the scenes, 250 x 280: its code, an orange outline while it is being explained
  // (until `litOut`), and its own picture.
  function panel(code, wideX, wideY, tallX, tallY, at, litOut, children) {
    const highlight = { class: "summary-stroke-accent", width: 250, height: 280, rx: 14, fill: "none", "stroke-width": 3 };
    if (litOut) Object.assign(highlight, { class: "summary-fade summary-stroke-accent", "data-in": at, "data-out": litOut });
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 250, height: 280, rx: 14, "stroke-width": 2 }),
        words("summary-mono summary-ink-amber", 16, 34, code),
        summaryNode("rect", highlight)
      ].concat(children))
    ]);
  }

  // A panel's sentence, centred under its picture and wrapped to two lines when it needs them.
  function panelWords(classes, at, text, out) {
    const attributes = { class: classes + " summary-middle summary-fade", "data-in": at, "data-wrap": "220 220" };
    if (out) attributes["data-out"] = out;
    return words(attributes.class, 125, 222, text, attributes);
  }

  // A request card that pops in by the browser, slides to the server, then goes.
  function request(text, stroke, popIn, popOut, moveAt) {
    return summaryPlace(600, 305, 150, 500, [
      summaryNode("g", { class: "summary-move", "data-at": moveAt, "data-dur": 1.2, "data-move": "175 0 0 50" }, [
        summaryNode("g", { class: "summary-pop", "data-in": popIn, "data-out": popOut }, [
          summaryNode("rect", { class: "summary-fill-code " + stroke, x: -110, y: -22, width: 220, height: 44, rx: 10, "stroke-width": 2 }),
          words("summary-mono summary-middle", 0, 8, text)
        ])
      ])
    ]);
  }

  // A door with a card reader that breaks. The fire exit swings open (its door goes and an arrow shows the way out);
  // the security check stays locked. The origin is the top centre of the door frame.
  function door(kind, wideX, wideY, tallX, tallY) {
    const fire = kind === "fire";
    const leaf = [
      summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: -54, y: 6, width: 108, height: 190, "stroke-width": 2 }),
      summaryNode("circle", { class: "summary-fill-border", cx: 36, cy: 104, r: 5 })
    ];
    const parts = [
      summaryNode("rect", { class: "summary-fill-bg summary-stroke-link", x: -60, y: 0, width: 120, height: 200, "stroke-width": 3 }),
      fire ? fade(81.8, 82.9, leaf) : summaryNode("g", {}, leaf),
      summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 70, y: 78, width: 28, height: 44, rx: 4, "stroke-width": 2 }),
      summaryNode("circle", { class: "summary-fill-correct", cx: 84, cy: 92, r: 5 }),
      fade(82.2, 0, [
        summaryNode("circle", { class: "summary-fill-wrong", cx: 84, cy: 92, r: 5 }),
        summaryNode("path", { class: "summary-stroke-wrong", d: "M77 104l7 5-5 4 7 5", fill: "none", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" })
      ])
    ];
    if (fire) {
      parts.push(summaryNode("path", { class: "summary-fade summary-stroke-correct", d: "M-26 100H22M8 86L24 100L8 114", fill: "none", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round", "data-in": 83 }));
    } else {
      const lock = summaryIcon("lock", -24, 76, 48, "summary-ic-accent summary-pop");
      lock.setAttribute("data-in", 83.6);
      parts.push(lock);
    }
    parts.push(summaryNode("g", { "data-transcript": "" }, [ // fades in with the door
      words("summary-label summary-bold summary-middle", 0, 240, fire ? "Fire exit" : "Security check"),
      words("summary-label summary-middle summary-ink-correct summary-fade", 0, 274, fire ? "Swings open" : "Stays locked", { "data-in": fire ? 83.2 : 83.9 })
    ]));
    return summaryPlace(wideX, wideY, tallX, tallY, parts, { class: "summary-fade", "data-in": 81.8 });
  }

  // The pretend browser: a tab bar with its address, and a page that changes from scene to scene.
  function browser() {
    const field = function (y) {
      return summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: 160, y: y, width: 180, height: 40, rx: 8, "stroke-width": 2 });
    };
    return [
      summaryNode("rect", { class: "summary-fill-card", width: 360, height: 230, rx: 12 }),
      summaryNode("rect", { class: "summary-fill-key", width: 360, height: 52, rx: 12 }),
      summaryNode("rect", { class: "summary-fill-key", y: 40, width: 360, height: 12 }),
      summaryNode("path", { class: "summary-stroke-border", d: "M0 52H360", fill: "none", "stroke-width": 2 }),
      summaryNode("rect", { class: "summary-stroke-link", width: 360, height: 230, rx: 12, fill: "none", "stroke-width": 3 }),
      summaryNode("path", { class: "summary-fill-border", d: "M15 26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M33 26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M51 26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0" }),
      summaryNode("rect", { class: "summary-fill-code", x: 72, y: 9, width: 274, height: 34, rx: 8 }),
      words("summary-mono", 84, 34, "homework.example"),
      // The home page, then the login (a password, a phone code, then logged in), then the marks page.
      words("summary-label summary-bold summary-fade", 20, 96, "Homework Hub", { "data-in": 10, "data-out": 13.6 }),
      fade(14.2, 18.4, [words("summary-label", 20, 97, "Password"), field(70), words("summary-mono", 176, 98, "••••••••")]),
      fade(15.8, 18.4, [words("summary-label", 20, 149, "Phone code"), field(122), words("summary-mono summary-ink-amber", 176, 150, "482 917")]),
      words("summary-status summary-ink-correct summary-fade", 20, 204, "✓ Logged in", { "data-in": 17.4, "data-out": 18.4 }),
      fade(18.8, 0, [
        words("summary-label", 20, 97, "Maths test"),
        words("summary-mono summary-ink-amber", 280, 97, "7/10"),
        words("summary-label summary-ink-muted", 20, 204, "Signed in: student")
      ]),
      // The button a student can't see. Hiding it doesn't stop the request.
      fade(23.6, 0, [
        summaryNode("rect", { class: "summary-stroke-border summary-dashed", x: 20, y: 120, width: 200, height: 44, rx: 10, fill: "none", "stroke-width": 2 }),
        words("summary-label summary-middle summary-ink-muted", 120, 150, "Change marks"),
        words("summary-label summary-ink-pink", 236, 150, "Hidden")
      ])
    ];
  }

  // One of the admin panel's two keys in the opening, its left edge at x.
  function key(x, text) {
    return [
      summaryNode("rect", { class: "summary-fill-key", x: x, y: 64, width: 176, height: 56, rx: 10 }),
      words("summary-label summary-bold summary-middle", x + 88, 100, text)
    ];
  }

  // The opening: a game server's admin panel still has its factory password. A ring glows round "Keep it" and the key
  // presses itself in (no pointer), then a computer tries factory passwords one after another until admin / admin
  // works: a red flash, a shake, and a banner drops over the panel. Its times count from 0:00; the player fades it
  // out at 7.1.
  function opening(svg) {
    svg.append(
      summaryHeading("Would you keep this password?", { class: "summary-heading summary-pop", "data-in": 0.9 }),
      summaryShake(3.6, [
        summaryPlace(400, 340, 270, 330, [
          summaryNode("g", { class: "summary-pop", "data-in": 0.2 }, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -210, y: -150, width: 420, height: 300, rx: 16, "stroke-width": 2 }),
            fade(0, 3.7, [words("summary-panel-title", -186, -106, "Game server: admin panel")]),
            words("summary-mono", -186, -50, "Username: admin"),
            words("summary-mono summary-ink-amber", -186, -10, "Password: admin"),
            words("summary-label summary-ink-muted", -186, 30, "Factory setting"),
            fade(0, 2.9, key(-186, "Keep it")),
            summaryNode("g", {}, key(10, "Change it")),
            // A glow pulses once round "Keep it", then the key presses in by itself.
            summaryNode("g", { class: "summary-pop", "data-in": 1.5, "data-out": 2.8 }, [
              summaryNode("rect", { class: "summary-stroke-accent", x: -196, y: 54, width: 196, height: 76, rx: 14, fill: "none", "stroke-width": 3 })
            ]),
            fade(2.9, 0, [
              summaryNode("rect", { class: "summary-fill-accent", x: -186, y: 68, width: 176, height: 56, rx: 10 }),
              words("summary-label summary-bold summary-middle summary-ink-on-accent", -98, 104, "Keep it")
            ])
          ])
        ]),
        // A computer tries factory passwords, one after another.
        summaryPlace(930, 340, 270, 620, [
          summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: -180, y: -110, width: 360, height: 220, rx: 14, "stroke-width": 2 }),
          words("summary-panel-title", -156, -66, "Login attempts"),
          fade(3.1, 0, [words("summary-mono summary-ink-muted", -156, -16, "admin / 1234 ✗")]),
          fade(3.3, 0, [words("summary-mono summary-ink-muted", -156, 30, "admin / password ✗")]),
          fade(3.5, 0, [words("summary-mono summary-bold summary-ink-wrong", -156, 76, "admin / admin ✓")])
        ], { class: "summary-fade", "data-in": 3 })
      ]),
      summaryFlash("wrong", 3.6),
      // The banner drops over the top of the admin panel.
      summaryPlace(400, 226, 270, 216, [
        summaryNode("g", { class: "summary-move-in", "data-at": 3.7, "data-dur": 0.4, "data-move": "0 -24 0 -24" }, [
          summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", x: -200, y: -30, width: 400, height: 60, rx: 12, "stroke-width": 3 }),
          words("summary-status summary-middle summary-ink-wrong", 0, 10, "Someone else got in!")
        ])
      ], { class: "summary-fade", "data-in": 3.7, "data-transcript": "" })
    );
  }

  return {
    length: 90,
    poster: 9.2, // the end of the opening: the Top 10 board with all ten rows
    opening: {
      length: 7.5,
      poster: 2.4, // the question asked and the factory password shown, before "Keep it" presses in
      captions: [
        { at: 0.3, until: 3.7, text: "Your game server came with password 'admin'. Keep it?" },
        { at: 3.7, until: 7.8, text: "Attackers try factory passwords first. Every weak spot has a fix." }
      ],
      // When each sound plays (js/sound.js), in the opening's own seconds.
      sounds: [
        { at: 0.2, sound: "pop" }, // The 'Game server: admin panel' card pops in
        { at: 0.9, sound: "pop" }, // Heading 'Would you keep this password?' pops in (summaryHeading summary-pop data-in 0.9)
        { at: 1.5, sound: "tick" }, // The orange glow ring pops round 'Keep it'
        { at: 2.9, sound: "click" }, // 'Keep it' presses in by itself: the orange pressed key fades in as the plain one goes (fade 2.9)
        { at: 3.1, sound: "tick" }, // Login attempts: 'admin / 1234 ✗' appears (fade 3.1)
        { at: 3.3, sound: "tick" }, // Login attempts: 'admin / password ✗' appears (fade 3.3)
        { at: 3.6, sound: "trap" } // 'admin / admin ✓' has just turned up in red; the red flash and shake (summaryFlash and summaryShake at 3.6), the banner 'Someone else got in!' drops at 3.7
      ],
      draw: opening
    },
    // After the access control half of chapter 2, a new request from a hidden button (not one from the quiz).
    checkpoint: {
      at: 27.4,
      question: "Ravi has no Delete button, but his browser sends this. Who should say no?",
      evidence: "From Ravi: delete post 57 (written by Lena)",
      options: [
        { text: "The server", right: true },
        { text: "Ravi's browser", right: false },
        { text: "Nobody: the button is hidden", right: false }
      ],
      why: "Anything in Ravi's browser can be changed, including the requests it sends, so hiding the button stops nothing. " +
        "The server checks every request and says no, because Ravi has no permission to delete Lena's post."
    },
    effects: {
      // The class hears the injected words, one person empties the book-swap shelf, the shared library turns red.
      attacks: [33, 43.9, 55.2],
      allClear: 85.8, // the Top 10 board returns with a shield on every row
      zooms: [{ at: 31.4, dur: 4.6, wide: [1060, 300, 1.1], tall: [270, 420, 1.05] }] // the note's blank being filled in
    },
    chapters: [
      { title: "What is the OWASP Top 10?", start: 0 },
      { title: "Who are you? What can you do?", start: 9.4 },
      { title: "Typed text and weak plans", start: 27.6 },
      { title: "Parts, settings and secrets", start: 50.2 },
      { title: "When things go wrong", start: 72.6 }
    ],
    captions: [
      { at: 0.3, until: 4.3, text: "OWASP is a non-profit community that wants software to be safer." },
      { at: 4.3, until: 9.4, text: "Every few years, its Top 10 lists the biggest weak spots in web apps." },
      { at: 9.4, until: 14, text: "A web app has two sides: your browser, and the server that decides." },
      { at: 14, until: 18.8, text: "Authentication checks who you are: a password, and maybe a code from your phone." },
      { at: 18.8, until: 23.4, text: "Access control decides what you may do, and the server checks every request." },
      { at: 23.4, until: 27.6, text: "Hiding a button isn't enough: anything in the browser can be changed." },
      { at: 27.6, until: 31.4, text: "Injection: typed text gets treated as part of an instruction." },
      { at: 31.4, until: 36.2, text: "Write more than a name in this blank, and the class hears far more." },
      { at: 36.2, until: 40.8, text: "The fix keeps them apart, so typed text can only fill the blank." },
      { at: 40.8, until: 45.6, text: "Insecure design is a flawed plan, like a book-swap app with no limits." },
      { at: 45.6, until: 50.2, text: "Threat modelling asks ‘What can go wrong?’ while planning, when change is cheapest." },
      { at: 50.2, until: 54.4, text: "Most apps are built on libraries: ready-made code that other people share." },
      { at: 54.4, until: 59.2, text: "A flaw in one library is a flaw in every app that uses it." },
      { at: 59.2, until: 63.8, text: "A digital signature proves who made an update, and that nobody changed it." },
      { at: 63.8, until: 68, text: "Unchanged factory passwords and leftover test settings are security misconfiguration." },
      { at: 68, until: 72.6, text: "Cryptography keeps data secret: HTTPS on the way, slow salted hashes for passwords." },
      { at: 72.6, until: 77.2, text: "Logs record what happens; alerts call a person to look during an attack." },
      { at: 77.2, until: 81.6, text: "Exceptional conditions are unusual moments that code must plan for." },
      { at: 81.6, until: 85.8, text: "If a security check can't finish, stay locked: that's failing closed." },
      { at: 85.8, text: "Ten weak spots, and for every one, defenders know a fix." }
    ],

    // When each sound plays (js/sound.js), in the summary's own seconds. The player adds the sounds for
    // effects, the "Your turn" pause, the answer and the end card itself.
    sounds: [
      // 1. What is the OWASP Top 10?
      { at: 0.5, sound: "pop" }, // The three OWASP community people fade in (summaryPlace data-in 0.5)
      { at: 4.6, sound: "pop" }, // Top 10 board: row A01 pops in (row 0, data-in 4.60)
      { at: 5.1, sound: "pop" }, // Row A03 pops in (row 2, data-in 5.10)
      { at: 5.6, sound: "pop" }, // Row A05 pops in (row 4, data-in 5.60)
      { at: 6.1, sound: "pop" }, // Row A07 pops in (row 6, data-in 6.10)
      { at: 6.6, sound: "pop" }, // Row A09 pops in (row 8, data-in 6.60)
      // 2. Who are you? What can you do?
      { at: 9.8, sound: "pop" }, // The pretend browser and the 'Two sides of a web app' heading fade in (browser() and heading data-in 9.8; 'Homework Hub' follows at 10)
      { at: 14, sound: "clue", step: 0 }, // A07 dot lights (LIT[6] = 14) with the heading 'A07 Authentication Failures'
      { at: 14.2, sound: "typing" }, // The Password field with '••••••••' fades in (fade 14.2)
      { at: 17.4, sound: "good" }, // '✓ Logged in' appears
      { at: 18.8, sound: "clue", step: 1 }, // A01 dot lights (LIT[0] = 18.8); heading 'A01 Broken Access Control' and the marks page
      { at: 20.2, sound: "swish" }, // The 'see my marks' request slides to the server
      { at: 21.5, sound: "good" }, // '✓ Allowed' by the server
      { at: 24.7, sound: "swish" }, // The 'change marks' request (from the hidden button) slides to the server
      { at: 26, sound: "stop" }, // The server refuses: '✗ Teachers only'
      // 3. Typed text and weak plans
      { at: 27.8, sound: "clue", step: 1 }, // A05 dot lights (LIT[4] = 27.8) as the fill-in note fades in (scene 27.6, note 28)
      { at: 31.8, sound: "typing" }, // The blank's typed text becomes 'Kai, and the test is cancelled' with the extra words in pink (text data-in 31.8)
      { at: 36.4, sound: "good" }, // The fix: the blank gets a green outline and holds the whole text as just a name
      { at: 40.8, sound: "clue", step: 2 }, // A06 dot lights (LIT[5] = 40.8) with the heading 'A06 Insecure Design'
      { at: 42.2, sound: "tick" }, // The first book leaves the book-swap shelf (book 0 data-out 42.20)
      { at: 42.92, sound: "tick" }, // The fifth book leaves the shelf (book 4 data-out 42.92)
      { at: 44.4, sound: "good" }, // '✓ Every line of code works'
      { at: 45, sound: "bad" }, // '✗ The plan has no limit'
      { at: 46, sound: "unsure" }, // The 'What can go wrong?' card pops in
      // 4. Parts, settings and secrets
      { at: 50.6, sound: "clue", step: 2 }, // A03 dot lights (LIT[2] = 50.6) and the A03 panel pops in
      { at: 59.2, sound: "clue", step: 3 }, // A08 dot lights (LIT[7] = 59.2) and the A08 panel pops in
      { at: 60.4, sound: "good" }, // The green seal check pops onto the update
      { at: 63.8, sound: "clue", step: 3 }, // A02 dot lights (LIT[1] = 63.8) and the A02 panel pops in
      { at: 64.2, sound: "pop" }, // First device copy with '1234' pops in
      { at: 64.6, sound: "pop" }, // Third device copy with '1234' pops in
      { at: 65, sound: "bad" }, // 'Same on every copy' in red (panelWords data-in 65)
      { at: 68, sound: "clue", step: 4 }, // A04 dot lights (LIT[3] = 68) and the A04 panel pops in
      { at: 68.3, sound: "lock" }, // The HTTPS lock icon and dashed line fade in (fade 68.3)
      { at: 69.8, sound: "scramble" }, // The password 'maple-kite' becomes the hash '9f2c…a5e3' (fade 69.8)
      // 5. When things go wrong
      { at: 73, sound: "clue", step: 4 }, // A09 dot lights (LIT[8] = 73) and the server log fades in
      { at: 74, sound: "bad" }, // The red log line '09:06 ari: 900 downloads' appears (fade 74)
      { at: 74.6, sound: "arrive" }, // The 'Alert: unusual!' bell card pops in
      { at: 77.2, sound: "clue", step: 5 }, // A10 dot lights (LIT[9] = 77.2), the last of the ten
      { at: 77.6, sound: "pop" }, // '? A service stops answering' pops in
      { at: 78.2, sound: "pop" }, // '? A file is missing' pops in
      { at: 78.8, sound: "pop" }, // '? Quantity box: −3' pops in
      { at: 82.2, sound: "crack" }, // Both card readers break: red light and spark on each door (fade 82.2)
      { at: 83, sound: "swish" }, // The fire exit has swung open: its door is gone and the green arrow shows the way out
      { at: 83.6, sound: "lock" }, // The lock pops onto the security check door
      { at: 86.4, sound: "check", step: 0 }, // Closing board: shield on A01 (shieldAt 86.40)
      { at: 86.64, sound: "check", step: 1 }, // Shield on A03 (shieldAt 86.64)
      { at: 86.88, sound: "check", step: 2 }, // Shield on A05 (shieldAt 86.88)
      { at: 87.12, sound: "check", step: 3 }, // Shield on A07 (shieldAt 87.12)
      { at: 87.36, sound: "check", step: 4 }, // Shield on A09 (shieldAt 87.36)
      { at: 87.48, sound: "check", step: 5 } // Shield on A10, the last row (shieldAt 87.48)
    ],

    draw: function (svg) {
      // The ten unlit dots are one path of circles; each lit dot is its own circle, as it has its own moment.
      const rings = LIT.map(function (at, index) { return "M" + (index * 18 - 7) + " 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0"; });
      const dots = [summaryNode("path", { class: "summary-fill-bg summary-stroke-border", d: rings.join(""), "stroke-width": 2 })];
      LIT.forEach(function (at, index) {
        dots.push(summaryNode("circle", { class: "summary-fill-accent summary-fade", cx: index * 18, r: 7, "data-in": at }));
      });
      const shelf = [summaryNode("rect", { class: "summary-fill-border", width: 440, height: 8 })];
      const pile = [];
      [110, 96, 120, 104, 90, 116, 100, 112].forEach(function (height, index) {
        const colour = BOOKS[index % 3];
        shelf.push(summaryNode("rect", Object.assign({ x: 18 + 52 * index, y: -height, width: 40, height: height, rx: 4 }, colour, {
          class: colour.class + " summary-fade", "data-in": 41, "data-out": (42.2 + index * 0.18).toFixed(2)
        })));
        pile.push(summaryNode("rect", Object.assign({ x: index % 2 ? 6 : 0, y: 14 * index, width: 90, height: 12, rx: 3 }, colour)));
      });
      const board = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

      svg.append(
        // The frame: background, name, and the Top 10 tracker (a dot for each risk, lit once it has been explained).
        summaryNode("rect", { class: "summary-fill-bg", width: 1280, height: 720, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-bg", width: 540, height: 960, "data-only": "tall" }),
        summaryPlace(40, 52, 24, 48, [summaryNode("text", { class: "summary-brand" }, "CyberQuest")]),
        summaryPlace(1082, 40, 348, 40, dots, { class: "summary-fade", "data-in": 9.4 }),

        // 1. The opening: OWASP is a community of people, and its Top 10 builds row by row into a board.
        summaryNode("g", { class: "summary-fade", "data-in": 0, "data-out": 9.4 }, [
          summaryHeading("Why web apps have weak spots", { class: "summary-heading summary-fade", "data-in": 0.2, "data-out": 3.9 }),
          summaryHeading("The OWASP Top 10", { class: "summary-heading summary-fade", "data-in": 4.3 }),
          summaryPlace(640, 250, 270, 370, [
            summaryNode("g", { transform: "translate(-100 20)" }, summaryPerson(64)),
            summaryNode("g", {}, summaryPerson(64)),
            summaryNode("g", { transform: "translate(100 20)" }, summaryPerson(64))
          ], { class: "summary-fade", "data-in": 0.5, "data-out": 3.9 }),
          placed(640, 370, 270, 480, "summary-node-name summary-middle summary-fade", "OWASP", { "data-in": 0.8, "data-out": 3.9 }),
          placed(640, 410, 270, 520, "summary-label summary-middle summary-ink-muted summary-fade", "Open Worldwide Application Security Project", { "data-in": 1, "data-out": 3.9, "data-wrap": "0 460" })
        ].concat(board.map(function (k) { return row(k, (4.6 + 0.25 * k).toFixed(2), true); }))),

        // 2. Two sides of a web app: the browser is yours and can be changed; the server decides. Logging in shows
        // authentication; two requests, one allowed and one refused, show access control.
        summaryNode("g", { class: "summary-fade", "data-in": 9.4, "data-out": 27.6 }, [
          summaryHeading("Two sides of a web app", { class: "summary-heading summary-fade", "data-in": 9.8, "data-out": 13.6 }),
          summaryHeading("A07 Authentication Failures", { class: "summary-heading summary-fade", "data-in": 14, "data-out": 18.4, "data-transcript": "" }),
          summaryHeading("A01 Broken Access Control", { class: "summary-heading summary-fade", "data-in": 18.8, "data-transcript": "" }),
          summaryPlace(120, 190, 90, 224, browser(), { class: "summary-fade", "data-in": 9.8 }),
          placed(300, 462, 270, 207, "summary-label summary-middle summary-fade", "Your browser: you control it", { "data-in": 10, "data-transcript": "" }),
          summaryLine("wide", "M500 305H880", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 10.8, "stroke-linecap": "butt" }),
          summaryLine("tall", "M150 466V592", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 10.8, "stroke-linecap": "butt" }),
          summaryPlace(900, 225, 70, 600, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 160, height: 160, rx: 16, "stroke-width": 3 }),
            summaryNode("path", { class: "summary-stroke-border", d: "M24 30H136M24 48H136", fill: "none", "stroke-width": 4, "stroke-linecap": "round" }),
            summaryIcon("shield-check", 48, 72, 64, "summary-ic-accent")
          ], { class: "summary-fade", "data-in": 10.4 }),
          summaryPlace(980, 422, 250, 640, [
            words("summary-label summary-bold summary-anchor-tall-start", 0, 0, "The server"),
            words("summary-label summary-ink-muted summary-anchor-tall-start", 0, 32, "It decides")
          ], { class: "summary-fade", "data-in": 10.6, "data-transcript": "" }),
          request("see my marks", "summary-stroke-correct", 19.8, 21.6, 20.2),
          placed(980, 502, 250, 722, "summary-status summary-ink-correct summary-anchor-tall-start summary-fade", "✓ Allowed", { "data-in": 21.5, "data-out": 23.3 }),
          request("change marks", "summary-stroke-pink", 24.4, 26, 24.7),
          placed(980, 502, 250, 722, "summary-status summary-ink-wrong summary-anchor-tall-start summary-fade", "✗ Teachers only", { "data-in": 26 })
        ]),

        // 3. Injection: the primer's fill-in note, where typed text becomes part of the instruction until the fix
        // keeps it in the blank. Then insecure design: one person empties a book-swap shelf the plan never limited.
        summaryNode("g", { class: "summary-fade", "data-in": 27.6, "data-out": 50.2 }, [
          summaryHeading("A05 Injection", { class: "summary-heading summary-fade", "data-in": 28, "data-out": 40.4, "data-transcript": "" }),
          summaryHeading("A06 Insecure Design", { class: "summary-heading summary-fade", "data-in": 40.8, "data-transcript": "" }),
          summaryNode("g", { class: "summary-fade", "data-in": 27.6, "data-out": 40.4 }, [
            summaryPlace(130, 190, 30, 200, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 480, height: 190, rx: 12, "stroke-width": 3 }),
              words("summary-wish", 24, 44, "Please excuse"),
              summaryNode("rect", { class: "summary-fill-code summary-stroke-border summary-dashed", x: 20, y: 62, width: 440, height: 52, rx: 8, "stroke-width": 2 }),
              words("summary-wish", 24, 160, "from class."),
              words("summary-label summary-ink-amber summary-fade", 36, 96, "Kai", { "data-in": 29, "data-out": 31.3 }),
              summaryNode("text", { class: "summary-label summary-fade", x: 36, y: 96, "data-in": 31.8, "data-out": 35.9 }, [
                summaryNode("tspan", { class: "summary-ink-amber" }, "Kai"),
                summaryNode("tspan", { class: "summary-ink-pink" }, ", and the test is cancelled")
              ]),
              words("summary-label summary-ink-amber summary-fade", 36, 96, "Kai, and the test is cancelled", { "data-in": 36.4 }),
              summaryNode("rect", { class: "summary-fade summary-stroke-correct", x: 20, y: 62, width: 440, height: 52, rx: 8, fill: "none", "stroke-width": 3, "data-in": 36.4 })
            ], { class: "summary-fade", "data-in": 28 }),
            placed(370, 422, 270, 430, "summary-label summary-middle summary-ink-amber summary-fade", "The blank holds typed text", { "data-in": 28.2, "data-out": 36, "data-transcript": "", "data-words": "A supply teacher reads out a note: Please excuse ___ from class. The blank holds typed text" }),
            placed(370, 422, 270, 430, "summary-label summary-middle summary-ink-correct summary-fade", "Kept apart: only ever a name", { "data-in": 36.6, "data-transcript": "" }),
            summaryPlace(880, 260, 270, 530, summaryPerson(80, "Supply teacher"), { class: "summary-fade", "data-in": 28.4 }),
            placed(880, 362, 270, 630, "summary-label summary-middle summary-ink-muted summary-fade", "The class hears:", { "data-in": 29 }),
            placed(880, 404, 270, 672, "summary-status summary-middle summary-ink-correct summary-fade", "✓ Kai is excused", { "data-in": 29.4, "data-out": 31 }),
            placed(880, 404, 270, 672, "summary-status summary-middle summary-ink-wrong summary-fade", "✗ The test is cancelled?!", { "data-in": 33, "data-out": 35.9, "data-transcript": "", "data-words": "Someone writes 'Kai, and the test is cancelled', so the class hears: ✗ The test is cancelled?!" }),
            placed(880, 404, 270, 672, "summary-status summary-middle summary-ink-correct summary-fade", "✓ Just a strange name", { "data-in": 37.4, "data-transcript": "", "data-words": "With the fix, the class hears: ✓ Just a strange name" })
          ]),
          placed(360, 196, 270, 214, "summary-label summary-bold summary-middle summary-fade", "Book-swap app", { "data-in": 41 }),
          summaryPlace(140, 350, 50, 360, shelf, { class: "summary-fade", "data-in": 41 }),
          summaryPlace(820, 270, 150, 470, summaryPerson(80, "One person"), { class: "summary-fade", "data-in": 41.4 }),
          summaryPlace(900, 200, 230, 384, [summaryNode("g", { class: "summary-pop", "data-in": 43.9 }, pile)]),
          placed(820, 400, 270, 590, "summary-status summary-middle summary-ink-correct summary-fade", "✓ Every line of code works", { "data-in": 44.4 }),
          placed(820, 440, 270, 630, "summary-status summary-middle summary-ink-wrong summary-fade", "✗ The plan has no limit", { "data-in": 45 }),
          summaryPlace(140, 400, 60, 660, [
            summaryNode("g", { class: "summary-pop", "data-in": 46, "data-transcript": "" }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", width: 420, height: 100, rx: 12, "stroke-width": 2 }),
              words("summary-wish summary-bold summary-ink-amber", 20, 42, "What can go wrong?"),
              words("summary-label", 20, 80, "Someone could take every book.")
            ])
          ])
        ]),

        // 4. Behind the scenes, four quick panels: shared libraries, a sealed update, the same factory password on
        // every copy, and HTTPS with slow salted hashes. Each lights up with its caption.
        summaryNode("g", { class: "summary-fade", "data-in": 50.2, "data-out": 72.6 }, [
          summaryHeading("A03 Supply Chain Failures", { class: "summary-heading summary-fade", "data-in": 50.6, "data-out": 58.8, "data-transcript": "" }),
          summaryHeading("A08 Integrity Failures", { class: "summary-heading summary-fade", "data-in": 59.2, "data-out": 63.4, "data-transcript": "" }),
          summaryHeading("A02 Security Misconfiguration", { class: "summary-heading summary-fade", "data-in": 63.8, "data-out": 67.6, "data-transcript": "" }),
          summaryHeading("A04 Cryptographic Failures", { class: "summary-heading summary-fade", "data-in": 68, "data-transcript": "" }),

          // Two apps built on one shared library: when the library has a flaw, both apps have it.
          panel("A03", 104, 200, 15, 188, 50.6, 58.8, [
            summaryNode("rect", { class: "summary-fill-key summary-stroke-link", x: 22, y: 52, width: 92, height: 54, rx: 8, "stroke-width": 2 }),
            summaryNode("rect", { class: "summary-fill-key summary-stroke-link", x: 136, y: 52, width: 92, height: 54, rx: 8, "stroke-width": 2 }),
            words("summary-label summary-middle", 68, 87, "App"),
            words("summary-label summary-middle", 182, 87, "App"),
            summaryNode("path", { class: "summary-stroke-border", d: "M68 106V122H182V106M125 122V136", fill: "none", "stroke-width": 3 }),
            summaryNode("rect", { class: "summary-fill-code summary-stroke-accent", x: 55, y: 136, width: 140, height: 48, rx: 8, "stroke-width": 2 }),
            // The plain name goes just before the red one comes, so the two never share the spot.
            words("summary-label summary-middle summary-fade", 125, 168, "Library", { "data-in": 50.6, "data-out": 54.8 }),
            panelWords("summary-label", 51, "Built on shared code", 54.8),
            fade(55.2, 0, [
              summaryNode("path", { class: "summary-stroke-wrong", d: "M68 106V122H182V106M125 122V136", fill: "none", "stroke-width": 3 }),
              summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", x: 55, y: 136, width: 140, height: 48, rx: 8, "stroke-width": 3 }),
              words("summary-label summary-middle summary-ink-wrong", 125, 168, "Library"),
              summaryNode("rect", { class: "summary-stroke-wrong", x: 22, y: 52, width: 92, height: 54, rx: 8, fill: "none", "stroke-width": 3 }),
              summaryNode("rect", { class: "summary-stroke-wrong", x: 136, y: 52, width: 92, height: 54, rx: 8, fill: "none", "stroke-width": 3 })
            ]),
            panelWords("summary-label summary-ink-wrong", 55.4, "One flaw, every app")
          ]),

          // An update drops in, and its seal is checked.
          panel("A08", 378, 200, 275, 188, 59.2, 63.4, [
            summaryNode("g", { class: "summary-move-in", "data-at": 59.4, "data-dur": 0.6, "data-move": "0 -30 0 -30" }, [
              summaryNode("rect", { class: "summary-fill-key summary-stroke-link", x: 65, y: 56, width: 120, height: 96, rx: 8, "stroke-width": 2 }),
              summaryNode("path", { class: "summary-stroke-link", d: "M65 84H185", fill: "none", "stroke-width": 2 }),
              words("summary-label summary-middle", 125, 128, "Update")
            ]),
            summaryNode("g", { transform: "translate(190 160)" }, [
              summaryNode("g", { class: "summary-pop", "data-in": 60.4 }, [
                summaryNode("circle", { class: "summary-fill-bg summary-stroke-correct", r: 24, "stroke-width": 3 }),
                summaryNode("path", { class: "summary-stroke-correct", d: "M-10 1l7 7 12-14", fill: "none", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" })
              ])
            ]),
            panelWords("summary-label summary-ink-correct", 60.8, "Seal checked: nobody changed it")
          ]),

          // Three copies of a device, all with the same factory password.
          panel("A02", 652, 200, 15, 488, 63.8, 67.6, [
            words("summary-label summary-middle summary-fade", 125, 76, "Factory password", { "data-in": 64 })
          ].concat([[8, 45, 64.2], [88, 125, 64.4], [168, 205, 64.6]].map(function ([x, middle, at]) {
            return summaryNode("g", { class: "summary-pop", "data-in": at }, [
              summaryNode("rect", { class: "summary-fill-key summary-stroke-link", x: x, y: 100, width: 74, height: 56, rx: 8, "stroke-width": 2 }),
              words("summary-mono summary-middle summary-ink-amber", middle, 136, "1234")
            ]);
          }), [panelWords("summary-label summary-ink-wrong", 65, "Same on every copy")])),

          // HTTPS on the way, and a password stored as a slow, salted hash.
          panel("A04", 926, 200, 275, 488, 68, 0, [
            fade(68.3, 0, [
              summaryIcon("lock", 16, 48, 32, "summary-ic-accent"),
              words("summary-label summary-bold", 58, 72, "HTTPS"),
              summaryNode("path", { class: "summary-stroke-accent summary-dashed", d: "M148 64H228", fill: "none", "stroke-width": 3 })
            ]),
            fade(68.8, 0, [
              summaryNode("rect", { class: "summary-fill-code", x: 20, y: 96, width: 210, height: 40, rx: 8 }),
              words("summary-mono", 36, 124, "maple-kite")
            ]),
            summaryNode("path", { class: "summary-fade summary-stroke-accent", d: "M125 140V158M117 150L125 159L133 150", fill: "none", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", "data-in": 69.3 }),
            fade(69.8, 0, [
              summaryNode("rect", { class: "summary-fill-code", x: 20, y: 166, width: 210, height: 40, rx: 8 }),
              words("summary-mono summary-ink-amber", 36, 194, "9f2c…a5e3")
            ]),
            words("summary-label summary-middle summary-fade", 125, 240, "Slow, salted hash", { "data-in": 70.4, "data-wrap": "220 220" })
          ])
        ]),

        // 5. When things go wrong: a log with an unusual line raises an alert that calls a person; unusual moments
        // code must plan for, and a broken card reader (the fire exit opens, the security check stays locked).
        // It ends on the Top 10 board with a shield on every row.
        summaryNode("g", { class: "summary-fade", "data-in": 72.6 }, [
          summaryHeading("A09 Logging & Alerting Failures", { class: "summary-heading summary-fade", "data-in": 73, "data-out": 76.8, "data-transcript": "" }),
          summaryHeading("A10 Exceptional Conditions", { class: "summary-heading summary-fade", "data-in": 77.2, "data-out": 85.4, "data-transcript": "" }),
          summaryHeading("The OWASP Top 10", { class: "summary-heading summary-fade", "data-in": 85.8 }),

          summaryNode("g", { class: "summary-fade", "data-in": 72.6, "data-out": 76.8 }, [
            summaryPlace(130, 240, 50, 200, [
              summaryNode("rect", { class: "summary-fill-code summary-stroke-border", width: 440, height: 220, rx: 12, "stroke-width": 2 }),
              words("summary-label summary-ink-muted", 20, 38, "Server log")
            ].concat([
              [80, "09:02", "login ok", 73.2, ""], [118, "09:04", "file saved", 73.4, ""],
              [156, "09:05", "ari: 3 downloads", 73.6, ""], [194, "09:06", "ari: 900 downloads", 74, " summary-ink-wrong"]
            ].map(function ([y, time, event, at, ink]) {
              return fade(at, 0, [words("summary-mono" + ink, 20, y, time), words("summary-mono" + ink, 110, y, event)]);
            })), { class: "summary-fade", "data-in": 73 }),
            summaryPlace(680, 280, 120, 450, [
              summaryNode("g", { class: "summary-pop", "data-in": 74.6 }, [
                summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", width: 300, height: 64, rx: 12, "stroke-width": 2 }),
                summaryIcon("owasp-bell", 14, 14, 36, "summary-ic-accent"),
                words("summary-label summary-bold", 62, 41, "Alert: unusual!")
              ])
            ]),
            summaryLine("wide", "M990 312H1066", { class: "summary-draw summary-stroke-accent", "data-at": 75, "data-dur": 0.4, "data-len": 76 }),
            summaryLine("wide", "M1056 302L1067 312L1056 322", { class: "summary-fade summary-stroke-accent", "data-in": 75.3 }),
            summaryLine("tall", "M270 520V542", { class: "summary-draw summary-stroke-accent", "data-at": 75, "data-dur": 0.4, "data-len": 22 }),
            summaryLine("tall", "M262 534L270 543L278 534", { class: "summary-fade summary-stroke-accent", "data-in": 75.3 }),
            summaryPlace(1110, 310, 270, 580, summaryPerson(64, "A person looks"), { class: "summary-fade", "data-in": 75.3, "data-transcript": "" })
          ]),

          summaryNode("g", { class: "summary-fade", "data-in": 77.2, "data-out": 85.4 }, [
            [77.6, "A service stops answering"], [78.2, "A file is missing"], [78.8, "Quantity box: −3"]
          ].map(function ([at, example], index) {
            return summaryPlace(100, 180 + 66 * index, 70, 196 + 66 * index, [
              summaryNode("g", { class: "summary-pop", "data-in": at }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 400, height: 52, rx: 12, "stroke-width": 2 }),
                words("summary-status summary-ink-amber", 18, 36, "?"),
                words("summary-label", 52, 34, example, { "data-transcript": "" })
              ])
            ]);
          }).concat([
            door("fire", 700, 175, 135, 420),
            door("check", 980, 175, 395, 420)
          ])),

          // The closing board pops in as one, then a shield lights up on every row.
          summaryNode("g", { class: "summary-pop", "data-in": 85.8 }, board.map(function (k) {
            return row(k, 0, false, (86.4 + 0.12 * k).toFixed(2));
          }))
        ])
      );
    }
  };
})();
