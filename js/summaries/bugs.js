// Spot the Bug's animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (tag, page, copy, keyInside, logInside, sentRow, chip, tick, generator, hookCard, scoreRow) live
// inside it, so they don't add names to the shared scope.

// A bug, for the slip in the code and the harmful upload.
SUMMARY_ICONS["bugs-bug"] = [
  ["path", { d: "M9 7.5a3 3 0 0 1 6 0" }],
  ["rect", { x: 7, y: 7.5, width: 10, height: 12, rx: 5 }],
  ["path", { d: "M12 9.5v10M7 11H3.5M17 11h3.5M7 15H4M17 15h3M7.8 18.3L5 20.5M16.2 18.3L19 20.5M10 5L8.5 3M14 5l1.5-2" }]
];
// A magnifying glass, for reviewing a change.
SUMMARY_ICONS["bugs-magnifier"] = [
  ["circle", { cx: 10.5, cy: 10.5, r: 6.5 }],
  ["path", { d: "M15.3 15.3L21 21" }]
];
// A server: two stacked boxes with a light each (the lights are zero-length strokes drawn thick).
SUMMARY_ICONS["bugs-server"] = [
  ["rect", { x: 4, y: 3.5, width: 16, height: 7.5, rx: 1.5 }],
  ["rect", { x: 4, y: 13, width: 16, height: 7.5, rx: 1.5 }],
  ["path", { d: "M8 7.25h.01M8 16.75h.01", "stroke-width": 2.6 }]
];
// A die showing five, for random numbers.
SUMMARY_ICONS["bugs-dice"] = [
  ["rect", { x: 4, y: 4, width: 16, height: 16, rx: 3 }],
  ["path", { d: "M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01", "stroke-width": 2.6 }]
];

// Spot the Bug: small slips in code that leave a gap (a vulnerability), then the habits that close them: keep
// secrets (and passwords in logs) out of code, let the server decide, use secure random codes and careful uploads,
// and have every change reviewed by people and tools. It opens with a game score edited on its way to the server's
// leaderboard ("Would your game trust this score?"), and pauses after the secrets part to ask whether deleting a
// key's line makes it safe (spdd/storyboards/bugs-engage.json).
SUMMARIES.bugs = (function () {
  // One of the opening's four tags, naming a chapter to come, popping in at `at` seconds.
  function tag(wideX, wideY, tallX, tallY, at, icon, words) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -250, y: -32, width: 500, height: 64, rx: 14, "stroke-width": 2 }),
        summaryIcon(icon, -234, -18, 36, "summary-ic-link"),
        summaryNode("text", { class: "summary-wish", x: -186, y: 9, "data-transcript": "" }, words)
      ])
    ]);
  }

  // A small page with a folded corner (a copy of the code or the log), centred on (0, 0).
  function page() {
    return [
      summaryNode("path", { class: "summary-fill-card summary-stroke-link", d: "M-40 -50H20L40 -30V50H-40Z", "stroke-width": 2, "stroke-linejoin": "round" }),
      summaryNode("path", { class: "summary-stroke-link", d: "M20 -50V-30H40", fill: "none", "stroke-width": 2, "stroke-linejoin": "round" })
    ];
  }

  // A copy that slides out of the code card or the log panel (by `move`) to where it is placed, with a label.
  // The page fades in on the card before it moves, so it is solid while it crosses the card's words, and its
  // label fades in only once it has landed, so labels never travel across each other.
  function copy(wideX, wideY, tallX, tallY, at, move, inside, label, out) {
    const attributes = { class: "summary-fade", "data-in": Math.round((at - 0.4) * 10) / 10 };
    if (out) {
      attributes["data-out"] = out;
    }
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-move-in", "data-at": at, "data-dur": 0.8, "data-move": move }, page().concat(inside, [
        summaryNode("text", { class: "summary-label summary-middle summary-fade", y: 84, "data-in": Math.round((at + 0.8) * 10) / 10 }, label)
      ]))
    ], attributes);
  }

  // What a copy of the code carries: the key.
  function keyInside() {
    return [summaryIcon("key", -16, -14, 32, "summary-ic-accent")];
  }

  // What a copy of the log carries: three lines of text, drawn as bars.
  function logInside() {
    return [-22, -6, 10].map(function (y) {
      return summaryNode("rect", { class: "summary-fill-border", x: -26, y: y, width: 44, height: 6, rx: 3 });
    });
  }

  // One row of what the browser sends: white at first, then an amber copy over it shows it can be changed.
  function sentRow(y, words, out, at) {
    return [
      summaryNode("text", { class: "summary-file-line summary-fade", x: -110, y: y, "data-out": out }, words),
      summaryNode("text", { class: "summary-file-line summary-ink-amber summary-fade", x: -110, y: y, "data-in": at }, words)
    ];
  }

  // A chip naming what a good secret code needs.
  function chip(wideX, wideY, tallX, tallY, at, words) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -170, y: -26, width: 340, height: 52, rx: 26, "stroke-width": 2 }),
        summaryNode("text", { class: "summary-label summary-middle", y: 8, "data-transcript": "" }, words)
      ])
    ]);
  }

  // A ticked row of the safer-uploads checklist, at baseline `b`.
  function tick(b, at, words) {
    return summaryNode("g", { class: "summary-fade", "data-in": at }, [
      summaryNode("path", { class: "summary-stroke-correct", d: "M24 " + (b - 10) + "l7 7 13-14", fill: "none", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }),
      summaryNode("text", { class: "summary-label", x: 64, y: b, "data-transcript": "" }, words)
    ]);
  }

  // A panel of the random-numbers scene: a generator, how it works, and the numbers it gives.
  function generator(wideX, wideY, tallX, tallY, times, look, words) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": times.pop }, [
        summaryNode("rect", { class: "summary-fill-card " + look.stroke, width: 440, height: 190, rx: 14, "stroke-width": 2 }),
        summaryIcon(look.icon, 20, 16, 36, look.ic),
        summaryNode("g", look.transcript ? { "data-transcript": "" } : {}, [
          summaryNode("text", { class: "summary-panel-title", x: 66, y: 44 }, words.title),
          summaryNode("text", { class: "summary-small summary-ink-muted", x: 20, y: 82 }, words.how)
        ]),
        summaryNode("rect", { class: "summary-fill-code", x: 20, y: 100, width: 400, height: 70, rx: 8 }),
        summaryNode("text", { class: "summary-mono summary-ink-amber summary-fade", x: 40, y: 144, "data-in": times.numbers }, words.numbers),
        summaryNode("text", { class: "summary-status " + look.ink + " summary-fade", x: 224, y: 145, "data-in": times.verdict }, words.verdict)
      ])
    ], { class: "summary-fade", "data-in": times.place, "data-out": 61.3 });
  }

  // A card of the opening, 480 x 300 wide and 460 by `tallHeight` tall, with a title.
  function hookCard(fill, stroke, tallHeight, title) {
    return [
      summaryNode("rect", { class: fill + " " + stroke, width: 480, height: 300, rx: 16, "stroke-width": 3, "data-only": "wide" }),
      summaryNode("rect", { class: fill + " " + stroke, width: 460, height: tallHeight, rx: 16, "stroke-width": 3, "data-only": "tall" }),
      summaryNode("text", { class: "summary-panel-title", x: 24, y: 44 }, title)
    ];
  }

  // One name and score on the opening's leaderboard, at its slot's baseline. The rank numbers stay put, and when
  // the edited score lands (at 4) the row slides down one slot (50 wide, 45 tall); the last one fades as it goes.
  function scoreRow(wideY, tallY, name, score, fades) {
    return summaryPlace(0, wideY, 0, tallY, [
      summaryNode("g", fades ? { class: "summary-fade", "data-out": 4 } : {}, [
        summaryNode("g", { class: "summary-move", "data-at": 4, "data-dur": 0.4, "data-move": "0 50 0 45" }, [
          summaryNode("text", { class: "summary-mono", x: 46 }, name),
          summaryNode("text", { class: "summary-mono", x: 152 }, score)
        ])
      ])
    ]);
  }

  // The opening: your game's browser sends the score to the server's leaderboard. A player edits it on the way
  // (12 becomes 999999), the server believes it and they leap to the top (a red flash and a shake), then the fix:
  // the server keeps score itself. Its times count from 0:00; the player fades it out at 6.6.
  function opening(svg) {
    svg.append(
      summaryHeading("Would your game trust this score?", { class: "summary-heading summary-pop", "data-in": 0.9 }),
      summaryZoom(1.3, 2.4, [480, 400, 1.1], [270, 360, 1.06], [
        // The browser, with the score it sends written on a slip.
        summaryPlace(80, 170, 40, 200, [
          summaryNode("g", { class: "summary-pop", "data-in": 0.2 }, hookCard("summary-fill-code", "summary-stroke-border", 220, "Browser").concat([
            summaryPlace(24, 110, 24, 96, [summaryNode("text", { class: "summary-status" }, "Your score: 12")]),
            summaryPlace(0, 230, 0, 170, [
              summaryNode("text", { class: "summary-label summary-ink-muted", x: 24, y: 8 }, "Sends:"),
              summaryNode("rect", { class: "summary-fill-key", x: 110, y: -24, width: 230, height: 48, rx: 8 }),
              summaryNode("g", { class: "summary-fade", "data-out": 2.3 }, [
                summaryNode("text", { class: "summary-mono", x: 126, y: 8 }, "score=12"),
                summaryNode("path", { class: "summary-draw summary-stroke-wrong", d: "M219 0H251", fill: "none", "stroke-width": 3, "data-at": 1.8, "data-dur": 0.3, "data-len": 32 })
              ]),
              summaryNode("text", { class: "summary-mono summary-ink-amber summary-fade", x: 126, y: 8, "data-in": 2.3, "data-transcript": "" }, "score=999999"),
              summaryNode("g", { class: "summary-pop", "data-in": 1.3 }, [
                summaryNode("rect", { class: "summary-stroke-accent", x: 104, y: -30, width: 242, height: 60, rx: 12, fill: "none", "stroke-width": 3 })
              ])
            ])
          ]))
        ]),
        summaryLine("wide", "M560 320H720", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 0.4 }),
        summaryLine("tall", "M270 420V460", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 0.4 }),
        summaryNode("g", { class: "summary-fade", "data-in": 3.4, "data-out": 3.9 }, [
          summaryPacket(560, 320, 270, 420, "160 0 0 40", { class: "summary-move summary-fill-amber", "data-at": 3.4, "data-dur": 0.5 })
        ]),
        // The server's leaderboard, which believes the score it is sent.
        summaryShake(4, [
          summaryPlace(720, 170, 40, 460, [
            summaryNode("g", { class: "summary-pop", "data-in": 0.2 }, hookCard("summary-fill-card", "summary-stroke-link", 240, "Top scores (server)").concat([
              // The edited score lands on top (drawn under the rank numbers, which stay put).
              summaryPlace(0, 100, 0, 90, [
                summaryNode("g", { class: "summary-pop", "data-in": 4 }, [
                  summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", x: 8, y: -32, width: 300, height: 44, rx: 8, "stroke-width": 2 }),
                  summaryNode("text", { class: "summary-mono summary-ink-wrong", x: 46 }, "zed_x"),
                  summaryNode("text", { class: "summary-mono summary-ink-wrong", x: 152 }, "999999")
                ])
              ]),
              summaryPlace(0, 100, 0, 90, [summaryNode("text", { class: "summary-mono", x: 16 }, "1")]),
              summaryPlace(0, 150, 0, 135, [summaryNode("text", { class: "summary-mono", x: 16 }, "2")]),
              summaryPlace(0, 200, 0, 180, [summaryNode("text", { class: "summary-mono", x: 16 }, "3")]),
              scoreRow(100, 90, "maya_k", "840"),
              scoreRow(150, 135, "leo_p", "610"),
              scoreRow(200, 180, "sam_d", "590", true)
            ]))
          ])
        ])
      ]),
      summaryPlace(960, 520, 270, 740, [
        summaryNode("g", { class: "summary-pop", "data-in": 4.2 }, [
          summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong", "data-only": "wide" }, "Server trusted the browser")
        ]),
        summaryNode("g", { class: "summary-pop", "data-in": 4.2, "data-out": 4.9 }, [
          summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong", "data-only": "tall" }, "Server trusted the browser")
        ])
      ]),
      summaryPlace(320, 520, 270, 740, [
        summaryNode("g", { class: "summary-pop", "data-in": 5, "data-transcript": "" }, [
          summaryNode("rect", { class: "summary-fill-card summary-stroke-correct", x: -200, y: -26, width: 400, height: 52, rx: 26, "stroke-width": 2 }),
          summaryNode("text", { class: "summary-label summary-middle summary-ink-correct", y: 8 }, "Fix: the server keeps score")
        ])
      ]),
      summaryFlash("wrong", 4)
    );
  }

  return {
    length: 89,
    poster: 12.2, // the end of the opening: the code window with its slip and bug, and the four tags
    opening: {
      length: 7,
      poster: 2.8, // the question asked and the score already edited to 999999, before it reaches the server
      captions: [
        { at: 0.3, until: 3.7, text: "Your game's browser sends the score. Would you trust it?" },
        { at: 3.7, until: 7.3, text: "A player edited it first, and leapt to the top." }
      ],
      // When each sound plays (js/sound.js), in the opening's own seconds.
      sounds: [
        { at: 0.2, sound: "pop" }, // the Browser and 'Top scores (server)' cards pop in
        { at: 1.3, sound: "whoosh" }, // the score slip gets its accent outline (summary-pop 1.3) and the camera pushes in (summaryZoom at 1.3)
        { at: 1.8, sound: "scribble" }, // the '12' is struck through in red
        { at: 2.3, sound: "tick" }, // 'score=999999' replaces 'score=12' in amber (data-out/data-in 2.3)
        { at: 3.4, sound: "packet" }, // the amber packet slides along the dashed line to the server (summaryPacket summary-move data-at 3.4)
        { at: 4, sound: "trap" }, // red flash and the leaderboard shakes; 'zed_x 999999' pops in on top and the rows slide down (summaryFlash/summaryShake 4, data-in/data-at 4)
        { at: 5, sound: "good" } // green pill 'Fix: the server keeps score' pops
      ],
      draw: opening
    },
    // After the secrets half of chapter 2, a new deleted key (not one from the quiz): is deleting it enough?
    checkpoint: {
      at: 29.2,
      question: "The key's line was deleted. Is it safe now?",
      evidence: "weatherKey = 'k9-made-up' (deleted today)",
      options: [
        { text: "Yes, the line is gone", right: false },
        { text: "Only if no one copied it", right: false },
        { text: "No, change the key", right: true }
      ],
      why: "Projects keep every old version and copies may already be out there, so a secret that was ever in code " +
        "counts as leaked. Changing the key makes the old one useless."
    },
    effects: {
      attacks: [43.5, 55, 64.8], // report/43 asked for; "13 guessed!"; holiday.png is really a program
      allClear: 85.3, // the closing all-clear: caught before attackers
      zooms: [
        { at: 43.3, dur: 4.5, wide: [600, 82, 1.1], tall: [270, 106, 1.03] }, // the changed number and "Allowed? ✗"
        { at: 53.2, dur: 3.5, wide: [400, 82, 1.25], tall: [270, 106, 1.06] } // the everyday generator's guessable run
      ]
    },
    chapters: [
      { title: "Small slips in code", start: 0 },
      { title: "Keep secrets secret", start: 12.5 },
      { title: "The server decides", start: 34 },
      { title: "Random codes, careful uploads", start: 52.5 },
      { title: "Review every change", start: 71 }
    ],
    captions: [
      { at: 0.3, until: 4, text: "Every app runs on code: instructions people write for computers." },
      { at: 4, until: 8, text: "Some slips leave a gap an attacker could use: a vulnerability." },
      { at: 8, until: 12.5, text: "Most are small slips, and the same ones turn up again and again." },
      { at: 12.5, until: 16.5, text: "A secret unlocks something, like a password or an API key." },
      { at: 16.5, until: 21, text: "Code gets copied to teammates, backups and websites, and every copy carries it." },
      { at: 21, until: 25.2, text: "Treat a secret that was ever in code as leaked: change it." },
      { at: 25.2, until: 29.5, text: "Safer code only names the secret. The value stays in protected settings." },
      { at: 29.5, until: 34, text: "Logs get copied too, so record who did what, never a password." },
      { at: 34, until: 38.5, text: "Everything a browser sends can be changed by the person using it." },
      { at: 38.5, until: 43, text: "So the server checks again and decides the facts for itself." },
      { at: 43, until: 48, text: "Every request needs a check: is this person allowed, not just logged in?" },
      { at: 48, until: 52.5, text: "Logging out must tell the server to cross off your session ticket." },
      { at: 52.5, until: 57, text: "Everyday random numbers follow a formula, so they can sometimes be predicted." },
      { at: 57, until: 61.5, text: "Secret codes need a secure random generator, enough digits and an expiry." },
      { at: 61.5, until: 66.5, text: "Senders name their uploads, so a harmful program can pose as a photo." },
      { at: 66.5, until: 71, text: "So check what's inside, and store it where it can't run." },
      { at: 71, until: 75.5, text: "Reading your own code, you tend to see what you meant to write." },
      { at: 75.5, until: 81, text: "A second reader asks: what could someone do with this?" },
      { at: 81, until: 85, text: "Automatic tools scan every change for secrets and risky patterns." },
      { at: 85, text: "People and tools together catch bugs before attackers do." }
    ],

    // When each sound plays (js/sound.js), in the summary's own seconds. The player adds the sounds for
    // effects, the "Your turn" pause, the answer and the end card itself.
    sounds: [
      // 1. Small slips in code
      { at: 1, sound: "tick" }, // code line 'login(user, password)' appears
      { at: 2.2, sound: "tick" }, // "log('done')" appears
      { at: 4.8, sound: "bad" }, // the red bug pops onto the highlighted saveFile line
      { at: 5.6, sound: "reveal" }, // 'A vulnerability' fades in under the code
      { at: 9, sound: "pop" }, // tag 'Keep secrets secret' pops (tag at 9.0)
      { at: 10.5, sound: "pop" }, // tag 'Review every change' pops (tag at 10.5)
      // 2. Keep secrets secret
      { at: 12.5, sound: "clue", step: 0 }, // first chapter dot lights as chapter 2 begins (dot data-in 12.5)
      { at: 17, sound: "swish" }, // a copy carrying the key slides out to 'Teammate' (copy summary-move-in data-at 17.0)
      { at: 17.6, sound: "swish" }, // a copy slides out to 'Website'
      { at: 18.5, sound: "bad" }, // 'Every copy has the key' fades in red
      { at: 21.4, sound: "scribble" }, // the key is struck out in red (summary-draw data-at 21.4) as 'Leaked: change the key' appears (21.2)
      { at: 25.2, sound: "tick" }, // the code line changes to mapKey=settings.get('MAP_KEY')
      { at: 26.2, sound: "swish" }, // green arrow draws from the code to the settings
      { at: 26.8, sound: "good" }, // the new key pops inside Protected settings
      { at: 30.3, sound: "swish" }, // a copy of the log slides out to 'Backup'
      { at: 30.9, sound: "swish" }, // a copy slides out to 'Support team'
      { at: 31.9, sound: "scribble" }, // the 'pw=Pancake7' log line is struck out
      { at: 32.2, sound: "bad" }, // red ✗ beside the password line
      { at: 32.4, sound: "good" }, // 'Log events, not secrets' fades in green
      // 3. The server decides
      { at: 34, sound: "clue", step: 1 }, // second chapter dot lights (dot data-in 34)
      { at: 35.9, sound: "tick" }, // 'typed text' turns amber: it can be changed (sentRow data-in 35.9)
      { at: 36.8, sound: "tick" }, // 'cookies' turns amber (36.8)
      { at: 39, sound: "packet" }, // the first request packet travels to the server (summaryPacket data-at 39.0)
      { at: 40.3, sound: "good" }, // 'Checked ✓' fades in under the server
      { at: 44, sound: "packet" }, // the second request (report/43) travels to the server
      { at: 45.9, sound: "bad" }, // 'Allowed? ✗' fades in red
      { at: 48.7, sound: "click" }, // the Log out button is pressed: its accent outline shows
      { at: 49, sound: "packet" }, // the log-out request travels to the server
      { at: 50.2, sound: "scribble" }, // 'Ticket 8f3a…' is crossed off in red
      { at: 50.5, sound: "good" }, // 'Crossed off ✓' fades in
      // 4. Random codes, careful uploads
      { at: 52.5, sound: "clue", step: 2 }, // third chapter dot lights (dot data-in 52.5)
      { at: 57, sound: "pop" }, // the 'Cryptographically secure' generator pops (pop 57.0)
      { at: 58.4, sound: "good" }, // 'No pattern ✓' fades in (verdict 58.4)
      { at: 59.2, sound: "pop" }, // chip 'At least 6 digits' pops (chip 59.2)
      { at: 60.4, sound: "pop" }, // chip 'Stops after wrong tries' pops (chip 60.4)
      { at: 61.7, sound: "whoosh" }, // the holiday.png upload slides in
      { at: 62.4, sound: "unsure" }, // 'Name picked by the sender' fades in
      { at: 66.6, sound: "pop" }, // the 'Safer uploads' checklist pops
      { at: 67, sound: "check", step: 0 }, // tick 'Look at what's really inside' (tick 67.0)
      { at: 67.6, sound: "check", step: 1 }, // tick 'Give it a new random name' (tick 67.6)
      { at: 68.2, sound: "check", step: 2 }, // tick 'Limit its size' (tick 68.2)
      { at: 68.8, sound: "check", step: 3 }, // tick 'Store it where it can't run' (tick 68.8)
      // 5. Review every change
      { at: 71, sound: "clue", step: 3 }, // fourth chapter dot lights (dot data-in 71)
      { at: 76, sound: "pop" }, // the magnifier pops onto the change
      { at: 77, sound: "bad" }, // line 1 'getReport(id)' is highlighted red
      { at: 82.1, sound: "whoosh" }, // the scan bar sweeps down the change
      { at: 83.6, sound: "flag" }, // line 3 "key = 'xyz-made-up'" is highlighted red
      { at: 83.8, sound: "bad" } // 'Secret found: line 3' fades in
    ],

    draw: function (svg) {
      svg.append(
        // The frame: background, name, and (from the second scene) four dots, one lit for the idea being explained.
        summaryNode("rect", { class: "summary-fill-bg", width: 1280, height: 720, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-bg", width: 540, height: 960, "data-only": "tall" }),
        summaryPlace(40, 52, 24, 48, [summaryNode("text", { class: "summary-brand" }, "CyberQuest")]),
        summaryPlace(1166, 40, 420, 34, [0, 28, 56, 84].map(function (x) {
          return summaryNode("circle", { class: "summary-fill-bg summary-stroke-accent", cx: x, r: 6, "stroke-width": 2 });
        }).concat([[0, 12.5, 34], [28, 34, 52.5], [56, 52.5, 71], [84, 71]].map(function ([x, from, to]) {
          const attributes = { class: "summary-fade summary-fill-accent", cx: x, r: 6, "data-in": from };
          if (to) {
            attributes["data-out"] = to;
          }
          return summaryNode("circle", attributes);
        })), { class: "summary-fade", "data-in": 12.5 }),

        // 1. The opening: people write code, one small slip in it is a vulnerability, and four tags name the
        // chapters to come.
        summaryNode("g", { class: "summary-fade", "data-in": 0, "data-out": 12.5 }, [
          summaryHeading("How security bugs sneak into code", { class: "summary-heading summary-fade", "data-in": 0.2 }),
          summaryPlace(80, 160, 20, 200, [
            summaryNode("rect", { class: "summary-fill-code summary-stroke-border", width: 500, height: 250, rx: 12, "stroke-width": 2 }),
            summaryNode("rect", { class: "summary-fill-card", x: 2, y: 2, width: 496, height: 40, rx: 10 }),
            summaryNode("circle", { class: "summary-fill-border", cx: 26, cy: 22, r: 6 }),
            summaryNode("circle", { class: "summary-fill-border", cx: 48, cy: 22, r: 6 }),
            summaryNode("circle", { class: "summary-fill-border", cx: 70, cy: 22, r: 6 }),
            summaryNode("rect", { class: "summary-fill-wrong-bg summary-fade", x: 12, y: 146, width: 476, height: 34, rx: 6, "data-in": 4.4 }),
            summaryNode("text", { class: "summary-file-line summary-ink-amber summary-fade", x: 28, y: 86, "data-in": 1.0 }, "login(user, password)"),
            summaryNode("text", { class: "summary-file-line summary-ink-amber summary-fade", x: 28, y: 128, "data-in": 1.4 }, "showPhotos(user)"),
            summaryNode("text", { class: "summary-file-line summary-ink-amber summary-fade", x: 28, y: 170, "data-in": 1.8 }, "saveFile(upload)"),
            summaryNode("text", { class: "summary-file-line summary-ink-amber summary-fade", x: 28, y: 212, "data-in": 2.2 }, "log('done')"),
            summaryNode("g", { class: "summary-pop", "data-in": 4.8 }, [summaryIcon("bugs-bug", 420, 139, 48, "summary-ic-wrong")])
          ], { class: "summary-fade", "data-in": 0.5 }),
          summaryPlace(760, 300, 270, 560, summaryPerson(80, "Written by people"), { class: "summary-fade", "data-in": 0.6, "data-out": 8.6 }),
          summaryPlace(330, 456, 270, 492, [
            summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", "data-in": 5.6, "data-out": 8.5 }, "A vulnerability")
          ]),
          tag(940, 165, 270, 515, 9.0, "key", "Keep secrets secret"),
          tag(940, 245, 270, 587, 9.5, "bugs-server", "The server decides"),
          tag(940, 325, 270, 659, 10.0, "bugs-dice", "Random codes, careful uploads"),
          tag(940, 405, 270, 731, 10.5, "bugs-magnifier", "Review every change")
        ]),

        // 2. Keep secrets secret: a key written in code travels with every copy, so it is changed and kept in
        // protected settings instead. Then the same for logs: a password in a log is copied everywhere too.
        summaryNode("g", { class: "summary-fade", "data-in": 12.5, "data-out": 34 }, [
          summaryHeading("Keep secrets secret"),
          summaryPlace(80, 230, 20, 190, [
            summaryNode("rect", { class: "summary-fill-code summary-stroke-border", width: 500, height: 150, rx: 12, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-file-name", x: 24, y: 40 }, "app.code"),
            summaryNode("text", { class: "summary-file-line summary-ink-muted", x: 24, y: 88 }, "// the map's API key"),
            summaryNode("text", { class: "summary-file-line summary-ink-amber summary-fade", x: 24, y: 128, "data-out": 25.0 }, "mapKey='abc123-made-up'"),
            summaryNode("text", { class: "summary-file-line summary-fade", x: 24, y: 128, "data-in": 25.2 }, "mapKey=settings.get('MAP_KEY')"),
            summaryNode("g", { class: "summary-pop", "data-in": 13.2, "data-out": 24.9 }, [summaryIcon("key", 400, 102, 36, "summary-ic-accent")]),
            summaryNode("g", { class: "summary-fade", "data-in": 21.3, "data-out": 24.9 }, [
              summaryNode("path", { class: "summary-draw summary-stroke-wrong", d: "M402 138L438 102", fill: "none", "stroke-width": 4, "stroke-linecap": "round", "data-at": 21.4, "data-dur": 0.4, "data-len": 51 })
            ])
          ], { class: "summary-fade", "data-in": 12.7, "data-out": 29.3 }),

          // Every copy of the code carries the key.
          copy(720, 305, 100, 440, 17.0, "-390 0 170 -175", keyInside(), "Teammate", 24.8),
          copy(900, 305, 270, 440, 17.3, "-570 0 0 -175", keyInside(), "Backup", 24.8),
          copy(1080, 305, 440, 440, 17.6, "-750 0 -170 -175", keyInside(), "Website", 24.8),
          summaryPlace(900, 432, 270, 574, [
            summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", "data-in": 18.5, "data-out": 21.0 }, "Every copy has the key")
          ]),
          summaryPlace(900, 432, 270, 574, [
            summaryNode("text", { class: "summary-status summary-middle summary-ink-amber summary-fade", "data-in": 21.2, "data-out": 24.8 }, "Leaked: change the key")
          ]),

          // Safer code names the secret; the new key lives in protected settings.
          summaryPlace(900, 305, 270, 470, [
            summaryNode("g", { class: "summary-pop", "data-in": 25.6 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-correct", x: -180, y: -70, width: 360, height: 140, rx: 14, "stroke-width": 3 }),
              summaryIcon("lock", -160, -50, 44, "summary-ic-correct"),
              summaryNode("g", { "data-transcript": "" }, [
                summaryNode("text", { class: "summary-panel-title", x: -100, y: -8 }, "Protected settings"),
                summaryNode("text", { class: "summary-small summary-ink-muted", x: -100, y: 30 }, "Holds the real value")
              ]),
              summaryNode("g", { class: "summary-pop", "data-in": 26.8 }, [summaryIcon("key", -160, 6, 44, "summary-ic-correct")])
            ])
          ], { class: "summary-fade", "data-in": 25.6, "data-out": 29.3 }),
          summaryNode("g", { class: "summary-fade", "data-in": 26.1, "data-out": 29.3 }, [
            summaryLine("wide", "M592 350H650V305H706", { class: "summary-draw summary-stroke-correct", "data-at": 26.2, "data-dur": 0.5, "data-len": 159 }),
            summaryLine("wide", "M696 295L708 305L696 315", { class: "summary-fade summary-stroke-correct", "data-in": 26.6 }),
            summaryLine("tall", "M270 350V390", { class: "summary-draw summary-stroke-correct", "data-at": 26.2, "data-dur": 0.5, "data-len": 40 }),
            summaryLine("tall", "M259 380L270 392L281 380", { class: "summary-fade summary-stroke-correct", "data-in": 26.6 })
          ]),

          // Logs get copied too: the password line is struck out, and the rule is to log events, not secrets.
          summaryPlace(80, 200, 20, 190, [
            summaryNode("rect", { class: "summary-fill-code summary-stroke-border", width: 500, height: 210, rx: 12, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-panel-title", x: 24, y: 40 }, "Login log"),
            summaryNode("text", { class: "summary-file-line summary-ink-amber", x: 24, y: 88 }, "09:14 login failed user=amir.t"),
            summaryNode("text", { class: "summary-file-line summary-ink-amber", x: 24, y: 128 }, "09:15 login ok user=amir.t"),
            summaryNode("text", { class: "summary-file-line summary-ink-amber", x: 24, y: 168 }, "09:16 login pw=Pancake7"),
            summaryNode("path", { class: "summary-draw summary-stroke-wrong", d: "M18 160H382", fill: "none", "stroke-width": 4, "stroke-linecap": "round", "data-at": 31.9, "data-dur": 0.4, "data-len": 364 }),
            summaryNode("text", { class: "summary-status summary-ink-wrong summary-fade", x: 392, y: 170, "data-in": 32.2 }, "✗")
          ], { class: "summary-fade", "data-in": 29.7 }),
          copy(720, 305, 100, 500, 30.3, "-390 0 170 -205", logInside(), "Backup"),
          copy(900, 305, 270, 500, 30.6, "-570 0 0 -205", logInside(), "Monitoring"),
          copy(1080, 305, 440, 500, 30.9, "-750 0 -170 -205", logInside(), "Support team"),
          summaryPlace(900, 432, 270, 634, [
            summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", "data-in": 32.4, "data-transcript": "" }, "Log events, not secrets")
          ])
        ]),

        // 3. The server decides: anything the browser sends can be changed, so the server checks again; it checks
        // that this person is allowed (not just logged in); and logging out crosses off the session ticket there.
        summaryNode("g", { class: "summary-fade", "data-in": 34, "data-out": 52.5 }, [
          summaryHeading("The server decides"),
          summaryPlace(60, 200, 20, 190, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 500, height: 230, rx: 14, "stroke-width": 2 }),
            summaryNode("path", { class: "summary-stroke-border", d: "M0 56H500", fill: "none", "stroke-width": 2 }),
            summaryNode("circle", { class: "summary-fill-border", cx: 24, cy: 28, r: 6 }),
            summaryNode("circle", { class: "summary-fill-border", cx: 44, cy: 28, r: 6 }),
            summaryNode("circle", { class: "summary-fill-border", cx: 64, cy: 28, r: 6 }),
            summaryNode("rect", { class: "summary-fill-code", x: 84, y: 10, width: 400, height: 36, rx: 8 }),
            summaryNode("text", { class: "summary-mono summary-fade", x: 98, y: 36, "data-out": 43.4 }, "school.example/report/42"),
            summaryNode("text", { class: "summary-mono summary-fade", x: 98, y: 36, "data-in": 43.5 }, [
              document.createTextNode("school.example/report/"),
              summaryNode("tspan", { class: "summary-changed" }, "43")
            ])
          ], { class: "summary-fade", "data-in": 34.2 }),
          summaryPlace(460, 315, 420, 305, summaryPerson(64, "You"), { class: "summary-fade", "data-in": 34.8 }),
          summaryPlace(220, 343, 180, 333, [
            summaryNode("rect", { class: "summary-fill-code summary-stroke-accent", x: -130, y: -80, width: 260, height: 160, rx: 12, "stroke-width": 2 })
          ].concat(
            sentRow(-44, "typed text", 35.8, 35.9),
            sentRow(-10, "hidden fields", 36.1, 36.2),
            sentRow(24, "web address", 36.4, 36.5),
            sentRow(58, "cookies", 36.7, 36.8)
          ), { class: "summary-fade", "data-in": 34.6, "data-out": 42.8 }),
          summaryLine("wide", "M570 315H930", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 34.4, "stroke-linecap": "butt" }),
          summaryLine("tall", "M270 430V510", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 34.4, "stroke-linecap": "butt" }),
          summaryPlace(1060, 195, 270, 520, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -120, width: 240, height: 240, rx: 14, "stroke-width": 3 }),
            summaryIcon("bugs-server", -32, 18, 64, "summary-ic-link"),
            summaryNode("text", { class: "summary-panel-title summary-middle", y: 116 }, "Server")
          ], { class: "summary-fade", "data-in": 34.4 }),

          // Three requests travel to the server, one per idea.
          summaryNode("g", { class: "summary-fade", "data-in": 38.9, "data-out": 40.3 }, [
            summaryPacket(585, 315, 270, 440, "330 0 0 60", { class: "summary-move summary-fill-accent", "data-at": 39.0, "data-dur": 1.2 })
          ]),
          summaryNode("g", { class: "summary-fade", "data-in": 43.9, "data-out": 45.1 }, [
            summaryPacket(585, 315, 270, 440, "330 0 0 60", { class: "summary-move summary-fill-accent", "data-at": 44.0, "data-dur": 1.0 })
          ]),
          summaryNode("g", { class: "summary-fade", "data-in": 48.9, "data-out": 50.1 }, [
            summaryPacket(585, 315, 270, 440, "330 0 0 60", { class: "summary-move summary-fill-accent", "data-at": 49.0, "data-dur": 1.0 })
          ]),

          // A: the server checks what was sent.
          summaryPlace(1060, 383, 270, 708, [
            summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", "data-in": 40.3, "data-out": 42.8 }, "Checked ✓")
          ]),

          // B: the report number was changed; logged in isn't the same as allowed.
          summaryPlace(220, 343, 180, 333, [
            summaryNode("text", { class: "summary-label summary-middle summary-ink-amber summary-fade", "data-in": 43.6, "data-out": 47.8 }, "Changed the number")
          ]),
          summaryPlace(1060, 195, 270, 520, [
            summaryNode("text", { class: "summary-status summary-middle summary-ink-correct", y: 168 }, "Logged in ✓"),
            summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", y: 208, "data-in": 45.9 }, "Allowed? ✗")
          ], { class: "summary-fade", "data-in": 45.2, "data-out": 47.8, "data-transcript": "" }),

          // C: logging out crosses off the session ticket on the server.
          summaryPlace(220, 343, 180, 333, [
            summaryNode("g", { class: "summary-pop", "data-in": 48.2 }, [
              summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: -90, y: -28, width: 180, height: 56, rx: 10, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-status summary-middle", y: 10 }, "Log out"),
              summaryNode("rect", { class: "summary-stroke-accent summary-fade", x: -90, y: -28, width: 180, height: 56, rx: 10, fill: "none", "stroke-width": 3, "data-in": 48.7, "data-out": 49.3 })
            ])
          ]),
          summaryPlace(1060, 195, 270, 520, [
            summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: -110, y: 140, width: 220, height: 50, rx: 8, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-mono summary-middle", y: 174 }, "Ticket 8f3a…"),
            summaryNode("path", { class: "summary-draw summary-stroke-wrong", d: "M-104 165H104", fill: "none", "stroke-width": 4, "stroke-linecap": "round", "data-at": 50.2, "data-dur": 0.4, "data-len": 208 }),
            summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", y: 222, "data-in": 50.5 }, "Crossed off ✓")
          ], { class: "summary-fade", "data-in": 48.3 }),
          summaryPlace(750, 480, 400, 462, [
            summaryNode("text", { class: "summary-label summary-middle summary-ink-muted summary-fade", "data-in": 51.0, "data-wrap": "0 220", "data-transcript": "" }, "Sessions also expire")
          ])
        ]),

        // 4. Random codes, careful uploads: an everyday generator follows a formula, so its next number gets
        // guessed; a secure one shows no pattern. Then an upload named holiday.png turns out to be a program.
        summaryNode("g", { class: "summary-fade", "data-in": 52.5, "data-out": 71 }, [
          summaryHeading("Random codes, careful uploads"),
          generator(180, 150, 50, 190, { place: 52.7, pop: 52.8, numbers: 53.4, verdict: 55.0 },
            { stroke: "summary-stroke-border", icon: "bugs-dice", ic: "summary-ic-muted", ink: "summary-ink-pink" },
            { title: "Everyday random", how: "Follows a formula", numbers: "4, 7, 10,", verdict: "13 guessed!" }),
          generator(660, 150, 50, 395, { place: 56.9, pop: 57.0, numbers: 57.6, verdict: 58.4 },
            { stroke: "summary-stroke-correct", icon: "lock", ic: "summary-ic-correct", ink: "summary-ink-correct", transcript: true },
            { title: "Cryptographically secure", how: "Hard-to-predict noise", numbers: "83, 06, 51,", verdict: "No pattern ✓" }),
          summaryNode("g", { class: "summary-fade", "data-out": 61.3 }, [
            chip(280, 420, 270, 622, 59.2, "At least 6 digits"),
            chip(640, 420, 270, 680, 59.8, "Expires in minutes"),
            chip(1000, 420, 270, 738, 60.4, "Stops after wrong tries")
          ]),

          // The upload: its name was picked by the sender, and it is really a program.
          summaryPlace(240, 190, 40, 200, [
            summaryNode("g", { class: "summary-move-in", "data-at": 61.7, "data-dur": 0.8, "data-move": "-120 0 -120 0" }, [
              summaryNode("path", { class: "summary-fill-card summary-stroke-link", d: "M0 0H120L160 40V190H0Z", "stroke-width": 3, "stroke-linejoin": "round" }),
              summaryNode("path", { class: "summary-stroke-link", d: "M120 0V40H160", fill: "none", "stroke-width": 3, "stroke-linejoin": "round" }),
              summaryNode("g", { class: "summary-fade", "data-out": 64.6 }, [
                summaryNode("rect", { class: "summary-fill-key", x: 20, y: 56, width: 120, height: 84, rx: 4 }),
                summaryNode("circle", { class: "summary-fill-amber", cx: 50, cy: 80, r: 10 }),
                summaryNode("path", { class: "summary-fill-edge", d: "M24 136l30-34 20 20 16-14 46 28z" })
              ]),
              summaryNode("path", { class: "summary-stroke-wrong summary-fade", d: "M0 0H120L160 40V190H0Z", fill: "none", "stroke-width": 3, "stroke-linejoin": "round", "data-in": 64.8 }),
              summaryNode("g", { class: "summary-pop", "data-in": 64.8 }, [summaryIcon("bugs-bug", 40, 58, 80, "summary-ic-wrong")]),
              summaryNode("text", { class: "summary-file-name summary-middle", x: 80, y: 228 }, "holiday.png")
            ])
          ], { class: "summary-fade", "data-in": 61.7 }),
          summaryPlace(320, 470, 360, 290, [
            summaryNode("text", { class: "summary-label summary-middle summary-ink-muted summary-fade", "data-in": 62.4, "data-out": 64.5, "data-wrap": "0 280" }, "Name picked by the sender")
          ]),
          summaryPlace(320, 470, 360, 300, [
            summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", "data-in": 64.9 }, "Really a program")
          ]),
          summaryPlace(660, 160, 30, 500, [
            summaryNode("g", { class: "summary-pop", "data-in": 66.6 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-correct", width: 480, height: 260, rx: 14, "stroke-width": 3 }),
              summaryNode("text", { class: "summary-panel-title", x: 24, y: 44 }, "Safer uploads"),
              tick(92, 67.0, "Look at what's really inside"),
              tick(140, 67.6, "Give it a new random name"),
              tick(188, 68.2, "Limit its size"),
              tick(236, 68.8, "Store it where it can't run")
            ])
          ], { class: "summary-fade", "data-in": 66.6 })
        ]),

        // 5. Review every change: your own eyes see what you meant, a second reader asks questions, and an
        // automatic check scans the change. Together they catch the bug before attackers do.
        summaryNode("g", { class: "summary-fade", "data-in": 71 }, [
          summaryHeading("Review every change"),
          summaryPlace(80, 170, 40, 190, [
            summaryNode("rect", { class: "summary-fill-code summary-stroke-border", width: 460, height: 220, rx: 12, "stroke-width": 2 }),
            summaryNode("rect", { class: "summary-fill-wrong-bg summary-fade", x: 12, y: 70, width: 436, height: 32, rx: 6, "data-in": 77.0 }),
            summaryNode("rect", { class: "summary-fill-wrong-bg summary-fade", x: 12, y: 158, width: 436, height: 32, rx: 6, "data-in": 83.6 }),
            summaryNode("text", { class: "summary-panel-title", x: 24, y: 40 }, "New change"),
            summaryNode("text", { class: "summary-file-line summary-ink-amber", x: 24, y: 92 }, "+ report = getReport(id)"),
            summaryNode("text", { class: "summary-file-line summary-ink-amber", x: 24, y: 136 }, "+ show(report)"),
            summaryNode("text", { class: "summary-file-line summary-ink-amber", x: 24, y: 180 }, "+ key = 'xyz-made-up'"),
            summaryNode("g", { class: "summary-fade", "data-in": 82.0, "data-out": 84.2 }, [
              summaryNode("rect", { class: "summary-fill-accent summary-move", x: 10, y: 56, width: 440, height: 4, rx: 2, "data-at": 82.1, "data-dur": 1.8, "data-move": "0 150 0 150" })
            ])
          ], { class: "summary-fade", "data-in": 71.2 }),
          summaryPlace(700, 240, 110, 500, summaryPerson(64, "You"), { class: "summary-fade", "data-in": 71.4 }),
          summaryPlace(760, 248, 180, 508, [
            summaryNode("text", { class: "summary-label summary-ink-muted summary-fade", "data-in": 72.2, "data-out": 75.4 }, "Looks fine!")
          ]),
          summaryPlace(1100, 240, 420, 500, summaryPerson(64, "Second reader"), { class: "summary-fade", "data-in": 75.6 }),
          summaryPlace(506, 252, 466, 272, [
            summaryNode("g", { class: "summary-pop", "data-in": 76.0 }, [summaryIcon("bugs-magnifier", -32, -32, 64, "summary-ic-accent")])
          ], { class: "summary-fade", "data-in": 76.0, "data-out": 81.2 }),

          // The second reader's questions, then the automatic check, in the same spot.
          summaryPlace(700, 340, 20, 572, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 500, height: 190, rx: 14, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-question summary-fade", x: 24, y: 46, "data-in": 76.4, "data-transcript": "" }, "Is there a secret in it?"),
            summaryNode("text", { class: "summary-question summary-fade", x: 24, y: 92, "data-in": 76.9, "data-transcript": "" }, "Who is allowed to do this?"),
            summaryNode("text", { class: "summary-question summary-fade", x: 24, y: 138, "data-in": 77.4, "data-wrap": "460 460", "data-transcript": "" }, "What if the browser sends something odd?")
          ], { class: "summary-fade", "data-in": 76.2, "data-out": 81.4 }),
          summaryPlace(700, 340, 20, 572, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 500, height: 190, rx: 14, "stroke-width": 2 }),
            summaryIcon("shield-check", 24, 20, 40, "summary-ic-link"),
            summaryNode("text", { class: "summary-panel-title", x: 76, y: 50 }, "Automatic check"),
            summaryNode("text", { class: "summary-small summary-ink-muted", x: 24, y: 100 }, "Scans every change for secrets"),
            summaryNode("text", { class: "summary-status summary-ink-wrong summary-fade", x: 24, y: 150, "data-in": 83.8 }, "Secret found: line 3")
          ], { class: "summary-fade", "data-in": 81.8 }),
          summaryPlace(310, 450, 270, 452, [
            summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", "data-in": 85.3, "data-transcript": "" }, "Caught before attackers ✓")
          ])
        ])
      );
    }
  };
})();
