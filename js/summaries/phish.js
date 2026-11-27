// Spot the Phish's animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (envelope, chip, field, cell) live inside it, so they don't add names to the shared scope.

// An envelope: the bait messages, and the copies of the email.
SUMMARY_ICONS["phish-mail"] = [
  ["rect", { x: 3, y: 5.5, width: 18, height: 13, rx: 2 }],
  ["path", { d: "M3.8 7.2l8.2 6.3 8.2-6.3" }]
];
// A paperclip: the attachment.
SUMMARY_ICONS["phish-clip"] = [
  ["path", { d: "M15.5 6.5l-6.8 6.8a1.9 1.9 0 0 0 2.7 2.7l7-7a3.6 3.6 0 0 0-5.1-5.1l-7.2 7.2a5.3 5.3 0 0 0 7.5 7.5l6.2-6.2" }]
];
// A magnifier: check for clues.
SUMMARY_ICONS["phish-search"] = [
  ["circle", { cx: 10.5, cy: 10.5, r: 6.5 }],
  ["path", { d: "M15.3 15.3L20.5 20.5" }]
];
// A red flag: a clue, used on the form's fields and the closing checklist.
SUMMARY_ICONS["phish-flag"] = [
  ["path", { d: "M6 21V3.5" }],
  ["path", { d: "M6 4.5h11.5l-2.6 4.2 2.6 4.2H6" }]
];

// Spot the Phish: what phishing is (bait dressed up as someone you trust), then the six clues the primer teaches
// (who it's really from and the greeting, the rush and the request for secrets, links and attachments), and the six
// as a checklist. It opens with a scary email and a pointer heading for its button ("Would you click this?"), and
// pauses after the links part to ask where a new link really goes (spdd/storyboards/phish-engage.json).
SUMMARIES.phish = (function () {
  // One bait envelope. They all start on one spot, so they look like a single envelope, then fan out to the crowd.
  function envelope(at, move) {
    return summaryPlace(270, 330, 270, 360, [
      summaryNode("g", { class: "summary-move", "data-at": at, "data-dur": 1.2, "data-move": move }, [
        summaryIcon("phish-mail", -22, -22, 44, "summary-ic-accent")
      ])
    ]);
  }

  // A rounded chip with an icon and a calm way to check (chapter 3).
  function chip(wideX, wideY, tallX, tallY, at, icon, colour, words) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-correct", x: -180, y: -30, width: 360, height: 60, rx: 30, "stroke-width": 2 }),
      summaryIcon(icon, -160, -16, 32, colour),
      summaryNode("text", { class: "summary-label", x: -116, y: 9 }, words)
    ], { class: "summary-fade", "data-in": at, "data-transcript": "" });
  }

  // One field of the pretend form, i = 0..4, with a red flag that pops in just after it.
  function field(index, at, words) {
    const top = 70 + 60 * index;
    return summaryNode("g", { class: "summary-fade", "data-in": at }, [
      summaryNode("rect", { class: "summary-fill-code", x: 24, y: top, width: 452, height: 46, rx: 8 }),
      summaryNode("text", { class: "summary-label summary-ink-muted", x: 40, y: top + 31 }, words),
      summaryNode("g", { class: "summary-pop", "data-in": Number((at + 0.3).toFixed(1)) }, [
        summaryIcon("phish-flag", 436, top + 9, 28, "summary-ic-pink")
      ])
    ]);
  }

  // One cell of the closing checklist: a flag badge, the clue's name and a short check.
  function cell(wideX, wideY, tallY, at, name, check) {
    return summaryPlace(wideX, wideY, 40, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at, "data-transcript": "" }, [
        summaryNode("circle", { class: "summary-fill-card summary-stroke-accent", cy: -8, r: 22, "stroke-width": 2 }),
        summaryIcon("phish-flag", -13, -21, 26, "summary-ic-accent"),
        summaryNode("text", { class: "summary-node-name summary-node-name-small", x: 40 }, name),
        summaryNode("text", { class: "summary-question", x: 40, y: 32 }, check)
      ])
    ]);
  }

  // The opening: a "your account is locked" email, a pointer drifting onto its button as the camera pushes in, then
  // the trap springs (a red flash, a shake and a stamp). Its times count from 0:00; the player fades it out at 6.1.
  function opening(svg) {
    const card = [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: -240, y: -150, width: 480, height: 300, rx: 16, "stroke-width": 3 }),
      summaryIcon("phish-mail", -216, -132, 48, "summary-ic-accent"),
      summaryNode("text", { class: "summary-status", x: -156, y: -98 }, "Brightmart Security"),
      summaryNode("text", { class: "summary-status summary-ink-wrong", x: -216, y: -36 }, "Your account is locked!"),
      summaryNode("text", { class: "summary-label summary-ink-muted", x: -216, y: 2 }, "Unlock it in the next 10 minutes,"),
      summaryNode("text", { class: "summary-label summary-ink-muted", x: -216, y: 32 }, "or it will be deleted."),
      summaryNode("rect", { class: "summary-fill-accent", x: -110, y: 64, width: 220, height: 60, rx: 12 }),
      summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-on-accent", y: 103 }, "Unlock now"),
      // The click: a ring round the button.
      summaryNode("g", { class: "summary-pop", "data-in": 3.1 }, [
        summaryNode("rect", { class: "summary-stroke-pink", x: -122, y: 52, width: 244, height: 84, rx: 18, fill: "none", "stroke-width": 4 })
      ]),
      summaryStamp("TRAP! Phishing", 3.4)
    ];
    svg.append(
      summaryHeading("Would you click this?", { class: "summary-heading summary-pop", "data-in": 0.9 }),
      summaryShake(3.3, [
        summaryZoom(1.3, 1.8, [640, 424, 1.18], [270, 514, 1.1], [
          summaryPlace(640, 330, 270, 420, [summaryNode("g", { class: "summary-pop", "data-in": 0.2 }, card)]),
          // From below right of the button onto it.
          summaryPointer(880, 554, 440, 694, 1.3, 1.7, "-240 -130 -170 -180")
        ], true)
      ]),
      summaryFlash("wrong", 3.3)
    );
  }

  return {
    length: 89,
    poster: 88, // the closing checklist, fully built: all six clues (the still shown first with reduced motion)
    opening: {
      length: 6.5,
      poster: 2.9, // the pointer nearly on the button, the question asked
      captions: [
        { at: 0.3, until: 3.4, text: "Locked out? Would you click to unlock it?" },
        { at: 3.4, until: 6.8, text: "Don't! It's a trap called phishing." }
      ],
      // When each sound plays (js/sound.js), in the opening's own seconds.
      sounds: [
        { at: 0.2, sound: "arrive" }, // the locked-account email card pops in
        { at: 0.9, sound: "pop" }, // heading 'Would you click this?' pops
        { at: 1.3, sound: "whoosh" }, // the opening's own camera push starts (summaryZoom at 1.3, 1.8 s) as the pointer drifts to the button
        { at: 3.1, sound: "click" }, // the ring round 'Unlock now' pops: the click
        { at: 3.3, sound: "trap" }, // the trap springs: red flash and shake (summaryFlash / summaryShake at 3.3)
        { at: 3.4, sound: "stamp" } // stamp 'TRAP! Phishing' pops (summaryStamp at 3.4)
      ],
      draw: opening
    },
    // After the link half of chapter 4, a new address (not one from the quiz) to read from the right.
    checkpoint: {
      at: 67.4,
      question: "Where does this link really go?",
      evidence: "https://brightmart.example.order-help.example/track",
      options: [{ text: "brightmart.example", right: false }, { text: "order-help.example", right: true }],
      why: "Read the name from the right: the last two parts, order-help.example, are the real site. " +
        "brightmart.example at the front is just words anyone can type."
    },
    effects: {
      attacks: [50.2], // the details make a "Pretend you"
      allClear: 81.5, // the six clues as a checklist
      zooms: [{ at: 58.6, dur: 7, wide: [520, 120, 1.25], tall: [270, 410, 1.04] }] // the address, read from the right
    },
    chapters: [
      { title: "What is phishing?", start: 0 },
      { title: "Who is it really from?", start: 13.8 },
      { title: "Rushed, then asked for secrets", start: 31.4 },
      { title: "Links and attachments", start: 54.2 },
      { title: "Six clues to check", start: 81.5 }
    ],
    captions: [
      { at: 0.3, until: 4.5, text: "Phishing is named after fishing: lots of messages sent out as bait." },
      { at: 4.5, until: 9.3, text: "Each is dressed up as someone you trust, like a shop, bank or school." },
      { at: 9.3, until: 13.8, text: "It tricks you rather than breaking in. Slow down and check for clues." },
      { at: 13.8, until: 18.6, text: "The From name can say anything. The address after the @ tells you more." },
      { at: 18.6, until: 22.5, text: "Look-alikes swap a letter for a number, or add extra words." },
      { at: 22.5, until: 27.2, text: "But the whole From line can be faked, so look for other clues too." },
      { at: 27.2, until: 31.4, text: "'Dear Customer'? It may have gone to thousands. One clue, not proof." },
      { at: 31.4, until: 36.2, text: "'Reply within 1 hour or lose your account!' is written to make you panic." },
      { at: 36.2, until: 40.7, text: "Real companies rarely give you minutes. Feeling rushed? Stop and check another way." },
      { at: 40.7, until: 45.2, text: "A real company has no reason to ask for your password by email." },
      { at: 45.2, until: 49.7, text: "Phishing also asks for your birth date, address, card number or phone code." },
      { at: 49.7, until: 54.2, text: "Each helps someone pretend to be you. Don't reply: check the app yourself." },
      { at: 54.2, until: 58.4, text: "A link's words can say anything. The web address is what counts." },
      { at: 58.4, until: 63.1, text: "Read the name between // and the next / from the right." },
      { at: 63.1, until: 67.8, text: "The last two parts are usually the real site. The rest can say anything." },
      { at: 67.8, until: 72, text: "An unexpected attachment can carry malware: a program that harms your device." },
      { at: 72, until: 76.8, text: "Read the very end of its name: class-photos.jpg.exe is a program, not a photo." },
      { at: 76.8, until: 81.5, text: "A file you didn't expect, even from a friend? Check with them another way." },
      { at: 81.5, until: 85.3, text: "Six clues to check: sender, rush, secrets, links, attachments and greeting." },
      { at: 85.3, text: "When something feels off, slow down and check another way." }
    ],

    // When each sound plays (js/sound.js), in the summary's own seconds. The player adds the sounds for
    // effects, the "Your turn" pause, the answer and the end card itself.
    sounds: [
      // 1. What is phishing?
      { at: 1.8, sound: "swish" }, // bait envelope 1 of 6 flies from the scammer to a person (envelope summary-move data-at 1.8)
      { at: 2.6, sound: "swish" }, // bait envelope 5 of 6 flies from the scammer to a person (envelope summary-move data-at 2.6)
      { at: 4.8, sound: "arrive" }, // one email card pops in, dressed up as someone you trust
      { at: 6.4, sound: "tick" }, // From: changes to 'Your bank'
      { at: 7.5, sound: "tick" }, // From: changes to 'Your game'
      { at: 8.6, sound: "tick" }, // From: changes to 'Your school'
      { at: 9.6, sound: "pop" }, // 'No break-in / It tricks you' lock badge fades in
      { at: 11.6, sound: "swish" }, // the magnifier slides in
      // 2. Who is it really from?
      { at: 13.8, sound: "clue", step: 0 }, // the six clue rings appear and dot 1 lights (dots data-in 13.8)
      { at: 14.6, sound: "scribble" }, // pink underline draws under the sender name
      { at: 16, sound: "scribble" }, // orange underline draws under the address after the @
      { at: 18.8, sound: "good" }, // ✓ orders@brightmart.example, the real shop
      { at: 19.8, sound: "bad" }, // ✗ look-alike with a number for a letter
      { at: 20.8, sound: "bad" }, // ✗ look-alike with extra words added
      { at: 22.9, sound: "unsure" }, // the real shop's ✓ becomes an amber ?
      { at: 27.2, sound: "clue", step: 1 }, // clue dot 2 lights: generic greeting (dots data-in 27.2)
      { at: 27.8, sound: "scribble" }, // pink underline draws under 'Dear Customer,'
      { at: 28, sound: "pop" }, // copy 1 of 5 of the same email pops
      { at: 28.48, sound: "pop" }, // copy 5 of 5 of the same email pops
      // 3. Rushed, then asked for secrets
      { at: 31.4, sound: "clue", step: 2 }, // clue dot 3 lights: urgency (dots data-in 31.4)
      { at: 31.6, sound: "arrive" }, // threat banner 'Reply within 1 hour or lose your account!' fades in
      { at: 32.2, sound: "clock" }, // countdown shows 59:59
      { at: 33.3, sound: "clock" }, // countdown 59:58
      { at: 34.4, sound: "clock" }, // countdown 59:57
      { at: 35.5, sound: "clock" }, // countdown 59:56
      { at: 36.4, sound: "stop" }, // STOP sign pops
      { at: 37.6, sound: "good" }, // chip 'Open the app yourself'
      { at: 38.2, sound: "good" }, // chip 'Ask someone you trust'
      { at: 40.7, sound: "clue", step: 3 }, // clue dot 4 lights: asks for secrets (dots data-in 40.7)
      { at: 41.6, sound: "flag" }, // flag pops beside the Password field
      { at: 45.7, sound: "flag" }, // flag beside Date of birth
      { at: 46.2, sound: "flag" }, // flag beside Home address
      { at: 46.7, sound: "flag" }, // flag beside Card number
      { at: 47.2, sound: "flag" }, // flag beside Code sent to your phone
      { at: 51.9, sound: "click" }, // Send button turns into 'Don't send'
      // 4. Links and attachments
      { at: 54.2, sound: "clue", step: 4 }, // clue dot 5 lights: suspicious link (dots data-in 54.2)
      { at: 54.5, sound: "pop" }, // 'Track my order' link pops
      { at: 63.5, sound: "pop" }, // the last two parts, deals.example (the scam site), are boxed
      { at: 65, sound: "reveal" }, // 'really goes to deals.example' verdict fades in
      { at: 67.8, sound: "clue", step: 5 }, // clue dot 6 lights: unexpected attachment (dots data-in 67.8)
      { at: 68, sound: "pop" }, // the attachment card appears, class-photos.jpg
      { at: 70.3, sound: "attack" }, // a red '!' pops on 'Your device' (data-in 70.3); not in effects.attacks, so cued here
      { at: 73.4, sound: "reveal" }, // the file name's hidden ending shows: .exe
      { at: 77, sound: "pop" }, // Friend asks 'Did you send this?'
      // 5. Six clues to check
      { at: 82, sound: "check", step: 0 }, // checklist cell 'Lookalike sender' pops (cell data-in 82)
      { at: 82.5, sound: "check", step: 1 }, // checklist cell 'Urgency or threats' pops (cell data-in 82.5)
      { at: 83, sound: "check", step: 2 }, // checklist cell 'Asks for secrets' pops (cell data-in 83)
      { at: 83.5, sound: "check", step: 3 }, // checklist cell 'Suspicious link' pops (cell data-in 83.5)
      { at: 84, sound: "check", step: 4 }, // checklist cell 'Unexpected attachment' pops (cell data-in 84)
      { at: 84.5, sound: "check", step: 5 } // checklist cell 'Generic greeting' pops (cell data-in 84.5)
    ],

    draw: function (svg) {
      // The six clue dots: each lights as its clue is explained, and stays lit.
      const dots = [13.8, 27.2, 31.4, 40.7, 54.2, 67.8].map(function (at, index) {
        return summaryNode("circle", { class: "summary-fade summary-fill-accent", cx: 24 * index, r: 7, "data-in": at });
      });
      const rings = [0, 1, 2, 3, 4, 5].map(function (index) {
        return summaryNode("circle", { class: "summary-fill-bg summary-stroke-border", cx: 24 * index, r: 7, "stroke-width": 2 });
      });

      svg.append(
        // The frame: background, name, and (from chapter 2) the six clue dots.
        summaryNode("rect", { class: "summary-fill-bg", width: 1280, height: 720, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-bg", width: 540, height: 960, "data-only": "tall" }),
        summaryPlace(40, 52, 24, 48, [summaryNode("text", { class: "summary-brand" }, "CyberQuest")]),
        summaryPlace(1110, 44, 384, 34, rings.concat(dots), { class: "summary-fade", "data-in": 13.8 }),

        // 1. What is phishing? One scammer sends lots of bait. One message is dressed up as someone you trust.
        // Nothing is broken into (it tricks you), so check for clues.
        summaryNode("g", { class: "summary-fade", "data-in": 0, "data-out": 13.8 }, [
          summaryHeading("What is phishing?"),
          summaryPlace(170, 330, 270, 250, [
            summaryIcon("person", -40, -60, 80, "summary-ic-pink"),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-pink", y: 58 }, "Scammer")
          ], { class: "summary-fade", "data-in": 0.6, "data-out": 4.5 }),
          summaryNode("g", { class: "summary-fade", "data-in": 1, "data-out": 4.5 }, [
            summaryPlace(1000, 150, 70, 620, summaryPerson(64)),
            summaryPlace(1000, 230, 150, 620, summaryPerson(64)),
            summaryPlace(1000, 310, 230, 620, summaryPerson(64)),
            summaryPlace(1000, 390, 310, 620, summaryPerson(64)),
            summaryPlace(1000, 470, 390, 620, summaryPerson(64)),
            summaryPlace(1000, 550, 470, 620, summaryPerson(64))
          ]),
          summaryNode("g", { class: "summary-fade", "data-in": 1.4, "data-out": 4.5 }, [
            envelope(1.8, "662 -180 -200 196"),
            envelope(2, "662 -100 -120 196"),
            envelope(2.2, "662 -20 -40 196"),
            envelope(2.4, "662 60 40 196"),
            envelope(2.6, "662 140 120 196"),
            envelope(2.8, "662 220 200 196")
          ]),

          // The bait: its From name changes from shop to bank to game to school.
          summaryPlace(640, 320, 270, 350, [
            summaryNode("g", { class: "summary-pop", "data-in": 4.8 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -220, y: -100, width: 440, height: 200, rx: 16, "stroke-width": 2 }),
              summaryIcon("phish-mail", -196, -86, 72, "summary-ic-accent"),
              summaryNode("text", { class: "summary-label summary-ink-muted", x: -100, y: -52 }, "From:"),
              summaryNode("text", { class: "summary-status summary-fade", x: -100, y: -14, "data-in": 5.3, "data-out": 6.3 }, "Your favourite shop"),
              summaryNode("text", { class: "summary-status summary-fade", x: -100, y: -14, "data-in": 6.4, "data-out": 7.4 }, "Your bank"),
              summaryNode("text", { class: "summary-status summary-fade", x: -100, y: -14, "data-in": 7.5, "data-out": 8.5 }, "Your game"),
              summaryNode("text", { class: "summary-status summary-fade", x: -100, y: -14, "data-in": 8.6 }, "Your school"),
              summaryNode("rect", { class: "summary-fill-border", x: -196, y: 20, width: 392, height: 10 }),
              summaryNode("rect", { class: "summary-fill-border", x: -196, y: 44, width: 296, height: 10 }),
              summaryNode("g", { class: "summary-fade", "data-in": 5.6 }, [
                summaryIcon("shield-check", -196, 60, 36, "summary-ic-correct"),
                summaryNode("text", { class: "summary-label summary-ink-muted", x: -150, y: 88 }, "Looks trusted")
              ])
            ])
          ]),

          // It tricks you: nothing is broken into.
          summaryPlace(250, 320, 130, 560, [
            summaryNode("circle", { class: "summary-fill-card summary-stroke-correct", r: 44, "stroke-width": 2 }),
            summaryIcon("lock", -24, -24, 48, "summary-ic-correct"),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-correct", y: 78 }, "No break-in"),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-pink", y: 108 }, "It tricks you")
          ], { class: "summary-fade", "data-in": 9.6, "data-transcript": "" }),

          // So check for clues: a magnifier slides in.
          summaryPlace(1010, 300, 400, 560, [
            summaryNode("g", { class: "summary-move-in", "data-at": 11.6, "data-dur": 0.8, "data-move": "200 0 0 60" }, [
              summaryIcon("phish-search", -48, -48, 96, "summary-ic-accent")
            ]),
            summaryNode("text", { class: "summary-label summary-middle summary-fade", y: 90, "data-in": 12.2 }, "Check for clues")
          ], { class: "summary-fade", "data-in": 11.6 })
        ]),

        // 2. Who is it really from? The name, then the address after the @. One real shop and two look-alikes, and
        // even the real one is only a '?', because the whole From line can be faked. Then the greeting.
        summaryNode("g", { class: "summary-fade", "data-in": 13.8, "data-out": 31.4 }, [
          summaryHeading("Who is it really from?"),
          summaryPlace(80, 150, 20, 200, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 500, height: 130, rx: 14, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-label summary-ink-muted", x: 20, y: 44 }, "From:"),
            summaryNode("text", { class: "summary-status", x: 96, y: 44 }, "Brightmart Orders"),
            summaryNode("text", { class: "summary-mono", x: 20, y: 96 }, "orders@br1ghtmart.example"),
            summaryNode("path", { class: "summary-draw summary-stroke-pink", d: "M96 56H335", fill: "none", "stroke-width": 3, "stroke-linecap": "round", "data-at": 14.6, "data-dur": 0.6, "data-len": 239 }),
            summaryNode("path", { class: "summary-draw summary-stroke-accent", d: "M111 108H399", fill: "none", "stroke-width": 3, "stroke-linecap": "round", "data-at": 16, "data-dur": 0.6, "data-len": 288 })
          ], { class: "summary-fade", "data-in": 14 }),
          summaryPlace(620, 194, 20, 372, [
            summaryNode("circle", { class: "summary-stroke-pink", cx: 6, cy: -8, r: 6, fill: "none", "stroke-width": 3 }),
            summaryNode("text", { class: "summary-label summary-ink-pink", x: 20 }, "The name: anyone can type it")
          ], { class: "summary-fade", "data-in": 14.6, "data-out": 18.4, "data-transcript": "" }),
          summaryPlace(620, 246, 20, 408, [
            summaryNode("circle", { class: "summary-stroke-accent", cx: 6, cy: -8, r: 6, fill: "none", "stroke-width": 3 }),
            summaryNode("text", { class: "summary-label", x: 20 }, "After the @: this tells you more")
          ], { class: "summary-fade", "data-in": 16.4, "data-out": 18.4, "data-transcript": "" }),

          // The primer's own example: one real shop, two look-alikes.
          summaryPlace(80, 340, 20, 380, [
            summaryNode("text", { class: "summary-panel-title", "data-transcript": "" }, "One real shop, two look-alikes"),
            summaryNode("g", { class: "summary-fade", "data-in": 18.8 }, [
              summaryNode("text", { class: "summary-status summary-ink-correct summary-fade", y: 46, "data-out": 22.8 }, "✓"),
              summaryNode("text", { class: "summary-status summary-ink-amber summary-fade", y: 46, "data-in": 22.9 }, "?"),
              summaryNode("text", { class: "summary-mono", x: 36, y: 46, "data-transcript": "" }, "orders@brightmart.example")
            ]),
            summaryNode("g", { class: "summary-fade", "data-in": 19.8 }, [
              summaryNode("text", { class: "summary-status summary-ink-wrong", y: 92 }, "✗"),
              summaryNode("g", { "data-transcript": "" }, [
                summaryNode("text", { class: "summary-mono", x: 36, y: 92 }, [
                  document.createTextNode("orders@br"),
                  summaryNode("tspan", { class: "summary-changed" }, "1"),
                  document.createTextNode("ghtmart.example")
                ]),
                summaryNode("text", { class: "summary-label summary-ink-muted", x: 36, y: 124 }, "a number for a letter")
              ])
            ]),
            summaryNode("g", { class: "summary-fade", "data-in": 20.8 }, [
              summaryNode("text", { class: "summary-status summary-ink-wrong", y: 170 }, "✗"),
              summaryNode("g", { "data-transcript": "" }, [
                summaryNode("text", { class: "summary-mono", x: 36, y: 170 }, [
                  document.createTextNode("orders@brightmart"),
                  summaryNode("tspan", { class: "summary-changed" }, "-help"),
                  document.createTextNode(".example")
                ]),
                summaryNode("text", { class: "summary-label summary-ink-muted", x: 36, y: 202 }, "extra words added")
              ])
            ])
          ], { class: "summary-fade", "data-in": 18.8, "data-out": 27 }),
          summaryPlace(560, 386, 20, 630, [
            summaryNode("text", { class: "summary-label summary-ink-amber" }, "Real-looking isn't proof")
          ], { class: "summary-fade", "data-in": 23, "data-out": 27 }),

          // The greeting: 'Dear Customer,' and the same email sent to thousands.
          summaryPlace(80, 340, 20, 380, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 500, height: 110, rx: 14, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-status", x: 24, y: 48 }, "Dear Customer,"),
            summaryNode("path", { class: "summary-draw summary-stroke-pink", d: "M24 60H225", fill: "none", "stroke-width": 3, "stroke-linecap": "round", "data-at": 27.8, "data-dur": 0.6, "data-len": 201 }),
            summaryNode("rect", { class: "summary-fill-border", x: 24, y: 74, width: 400, height: 10 }),
            summaryNode("rect", { class: "summary-fill-border", x: 24, y: 92, width: 300, height: 10 })
          ], { class: "summary-fade", "data-in": 27.3 }),
          summaryPlace(620, 340, 20, 520, [0, 1, 2, 3, 4].map(function (index) {
            return summaryNode("g", { class: "summary-pop", "data-in": Number((28 + 0.12 * index).toFixed(2)) }, [
              summaryIcon("phish-mail", 60 * index, 0, 48, "summary-ic-muted")
            ]);
          }).concat([
            summaryNode("text", { class: "summary-label summary-fade", y: 86, "data-in": 28.6 }, "Same email, thousands of people"),
            summaryNode("text", { class: "summary-label summary-ink-amber summary-fade", y: 122, "data-in": 29.6 }, "One clue, not proof")
          ]))
        ]),

        // 3. Rushed, then asked for secrets. A threat with a ticking countdown, then STOP and two calm ways to check.
        // Then a pretend form asks for a password and more, which together make a 'Pretend you'.
        summaryNode("g", { class: "summary-fade", "data-in": 31.4, "data-out": 54.2 }, [
          summaryHeading("Rushed, then asked for secrets"),
          summaryNode("g", { class: "summary-fade", "data-in": 31.4, "data-out": 40.5 }, [
            summaryPlace(640, 190, 270, 240, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: -390, y: -42, width: 780, height: 72, rx: 14, "stroke-width": 2, "data-only": "wide" }),
              summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: -250, y: -42, width: 500, height: 106, rx: 14, "stroke-width": 2, "data-only": "tall" }),
              summaryNode("text", { class: "summary-status summary-middle", y: 4, "data-wrap": "0 440" }, "Reply within 1 hour or lose your account!")
            ], { class: "summary-fade", "data-in": 31.6 }),
            summaryPlace(640, 320, 270, 380, [
              summaryIcon("clock", -100, -36, 72, "summary-ic-pink"),
              summaryNode("text", { class: "summary-fingerprint summary-ink-wrong summary-fade", x: 50, y: 11, "data-in": 32.2, "data-out": 33.2 }, "59:59"),
              summaryNode("text", { class: "summary-fingerprint summary-ink-wrong summary-fade", x: 50, y: 11, "data-in": 33.3, "data-out": 34.3 }, "59:58"),
              summaryNode("text", { class: "summary-fingerprint summary-ink-wrong summary-fade", x: 50, y: 11, "data-in": 34.4, "data-out": 35.4 }, "59:57"),
              summaryNode("text", { class: "summary-fingerprint summary-ink-wrong summary-fade", x: 50, y: 11, "data-in": 35.5 }, "59:56")
            ], { class: "summary-fade", "data-in": 32 }),
            summaryPlace(640, 470, 270, 490, [
              summaryNode("g", { class: "summary-pop", "data-in": 36.4 }, [
                summaryNode("path", { class: "summary-fill-wrong-bg summary-stroke-wrong", d: "M-17 -41H17L41 -17V17L17 41H-17L-41 17V-17Z", "stroke-width": 3, "stroke-linejoin": "round" }),
                summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-wrong", y: 9 }, "STOP")
              ])
            ]),
            chip(300, 470, 270, 600, 37.6, "shield-check", "summary-ic-correct", "Open the app yourself"),
            chip(980, 470, 270, 680, 38.2, "person", "summary-ic-link", "Ask someone you trust")
          ]),

          // The pretend form: a password, then four more details, each flagged.
          summaryPlace(100, 130, 20, 188, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 500, height: 448, rx: 14, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-panel-title", x: 24, y: 44 }, "Confirm your account"),
            field(0, 41.3, "Password"),
            field(1, 45.4, "Date of birth"),
            field(2, 45.9, "Home address"),
            field(3, 46.4, "Card number"),
            field(4, 46.9, "Code sent to your phone"),
            summaryNode("g", { class: "summary-fade", "data-out": 51.8 }, [
              summaryNode("rect", { class: "summary-fill-key", x: 24, y: 376, width: 200, height: 48, rx: 10 }),
              summaryNode("text", { class: "summary-label summary-bold summary-middle", x: 124, y: 408 }, "Send")
            ]),
            summaryNode("g", { class: "summary-fade", "data-in": 51.9 }, [
              summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", x: 24, y: 376, width: 200, height: 48, rx: 10, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-wrong", x: 124, y: 408 }, "Don't send")
            ])
          ], { class: "summary-fade", "data-in": 40.9 }),

          // The details make a pretend you, beside the real you.
          summaryLine("wide", "M616 354H700", { class: "summary-draw summary-stroke-pink", "data-at": 50, "data-dur": 0.4, "data-len": 84 }),
          summaryLine("wide", "M688 344L702 354L688 364", { class: "summary-fade summary-stroke-pink", "data-in": 50.4 }),
          summaryPlace(790, 354, 150, 700, [
            summaryNode("g", { class: "summary-pop", "data-in": 50.2 }, [
              summaryIcon("person", -32, -32, 64, "summary-ic-pink"),
              summaryNode("text", { class: "summary-label summary-middle summary-ink-pink", y: 58 }, "Pretend you")
            ])
          ]),
          summaryPlace(1040, 354, 390, 700, summaryPerson(64, "You"), { class: "summary-fade", "data-in": 49.9 })
        ]),

        // 4. Links and attachments. A friendly link opens to show its real address, read from the right. Then an
        // attachment whose name hides a program's ending, and a check with the friend another way.
        summaryNode("g", { class: "summary-fade", "data-in": 54.2, "data-out": 81.5 }, [
          summaryHeading("Check links and attachments"),
          // Moved down 40 when wide, so the link half fills the picture rather than its top.
          summaryPlace(0, 40, 0, 0, [
            summaryPlace(300, 190, 270, 256, [
              summaryNode("g", { class: "summary-pop", "data-in": 54.5 }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -160, y: -28, width: 320, height: 56, rx: 28, "stroke-width": 2 }),
                summaryNode("text", { class: "summary-label summary-middle", y: 8 }, "Track my order")
              ])
            ]),
            summaryPlace(140, 252, 20, 316, [
              summaryNode("text", { class: "summary-label summary-ink-muted" }, "Where it really goes:")
            ], { class: "summary-fade", "data-in": 56 }),
            summaryNode("g", { class: "summary-fade", "data-in": 56 }, [
              summaryNode("rect", { class: "summary-fill-code", x: 140, y: 266, width: 737, height: 50, rx: 8, "data-only": "wide" }),
              summaryNode("rect", { class: "summary-fill-code", x: 16, y: 330, width: 508, height: 150, rx: 8, "data-only": "tall" })
            ]),

            // The address, in parts placed by hand: one line when wide, three when tall. Only https:// goes in
            // the transcript, with the whole address as its words.
            summaryNode("g", { class: "summary-fade", "data-in": 56.2 }, [
              summaryPlace(160, 300, 30, 368, [
                summaryNode("text", { class: "summary-mono summary-ink-muted", "data-transcript": "", "data-words": "https://brightmart.example.deals.example/login" }, "https://")
              ]),
              summaryPlace(281, 300, 30, 414, [
                summaryNode("text", { class: "summary-mono summary-fade", "data-out": 63.3 }, "brightmart.example."),
                summaryNode("text", { class: "summary-mono summary-ink-muted summary-fade", "data-in": 63.4 }, "brightmart.example.")
              ]),
              summaryPlace(569, 300, 318, 414, [summaryNode("text", { class: "summary-mono" }, "deals.example")]),
              summaryPlace(774, 300, 30, 462, [summaryNode("text", { class: "summary-mono summary-ink-muted" }, "/login")])
            ]),

            // The name between // and /, read from the right.
            summaryLine("wide", "M281 326v8H766v-8", { class: "summary-draw summary-stroke-accent", "data-at": 58.8, "data-dur": 0.6, "data-len": 501 }),
            summaryLine("tall", "M30 428v8H515v-8", { class: "summary-draw summary-stroke-accent", "data-at": 58.8, "data-dur": 0.6, "data-len": 501 }),
            summaryPlace(524, 370, 270, 524, [
              summaryNode("text", { class: "summary-label summary-middle summary-fade", "data-in": 59.4, "data-out": 63.2, "data-transcript": "", "data-words": "Read it from the right" }, "← Read it from the right")
            ]),

            // The last two parts are boxed: that's where it really goes.
            summaryNode("g", { class: "summary-fade", "data-in": 63.5 }, [
              summaryNode("rect", { class: "summary-stroke-accent", x: 566, y: 276, width: 204, height: 34, rx: 6, fill: "none", "stroke-width": 2, "data-only": "wide" }),
              summaryNode("rect", { class: "summary-stroke-accent", x: 315, y: 394, width: 203, height: 30, rx: 6, fill: "none", "stroke-width": 2, "data-only": "tall" })
            ]),
            summaryPlace(140, 390, 20, 524, [
              summaryNode("text", { class: "summary-label summary-ink-muted", "data-words": "The front part can say anything" }, "Front part: can say anything"),
              summaryNode("text", { class: "summary-label", y: 36, "data-words": "the last two parts are usually the real site" }, "Last two: usually the real site")
            ], { class: "summary-fade", "data-in": 63.6, "data-transcript": "" }),
            summaryPlace(640, 490, 270, 630, [
              summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong" }, "Really goes to deals.example")
            ], { class: "summary-fade", "data-in": 65, "data-transcript": "" })
          ], { class: "summary-fade", "data-in": 54.2, "data-out": 67.6 }),

          // The attachment half, moved down 60 when wide so it fills the picture rather than its top. The group has
          // no timing of its own: each part keeps its own.
          summaryPlace(0, 60, 0, 0, [
            // The attachment: a program's icon, a photo's name.
            summaryPlace(140, 200, 20, 232, [
              summaryIcon("phish-clip", 0, -40, 28, "summary-ic-link"),
              summaryNode("text", { class: "summary-label summary-ink-muted", x: 36, y: -18 }, "Attachment"),
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 420, height: 80, rx: 12, "stroke-width": 2 }),
              summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: 14, y: 12, width: 56, height: 56, rx: 8, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-label summary-bold summary-middle", x: 42, y: 48 }, "EXE"),
              summaryNode("text", { class: "summary-mono summary-fade", x: 88, y: 50, "data-in": 68.2, "data-out": 73.3 }, "class-photos.jpg"),
              summaryNode("text", { class: "summary-mono summary-fade", x: 88, y: 50, "data-in": 73.4 }, [
                document.createTextNode("class-photos.jpg"),
                summaryNode("tspan", { class: "summary-changed" }, ".exe")
              ])
            ], { class: "summary-fade", "data-in": 68, "data-out": 81.5 }),
            summaryPlace(140, 320, 20, 352, [
              summaryNode("text", { class: "summary-label summary-ink-muted summary-fade", "data-in": 72.2, "data-out": 74.6 }, "Many computers hide the ending"),
              summaryNode("text", { class: "summary-label summary-ink-wrong summary-fade", "data-in": 74.7, "data-transcript": "" }, "Ends in .exe: a program, not a photo")
            ]),

            // Opening it can harm your device.
            summaryLine("wide", "M574 240H712", { class: "summary-draw summary-stroke-pink", "data-at": 69.6, "data-dur": 0.5, "data-len": 138 }),
            summaryLine("wide", "M700 230L714 240L700 250", { class: "summary-fade summary-stroke-pink", "data-in": 70 }),
            summaryLine("tall", "M270 372V408", { class: "summary-draw summary-stroke-pink", "data-at": 69.6, "data-dur": 0.5, "data-len": 36 }),
            summaryLine("tall", "M260 398L270 412L280 398", { class: "summary-fade summary-stroke-pink", "data-in": 70 }),
            summaryPlace(830, 240, 270, 480, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -80, y: -60, width: 160, height: 100, rx: 8, "stroke-width": 3 }),
              summaryNode("rect", { class: "summary-fill-border", x: -100, y: 46, width: 200, height: 10, rx: 4 }),
              summaryNode("g", { class: "summary-pop", "data-in": 70.3 }, [summaryNode("text", { class: "summary-cross", y: 8 }, "!")]),
              summaryNode("text", { class: "summary-label summary-middle", y: 94 }, "Your device")
            ], { class: "summary-fade", "data-in": 69.4 }),

            // A file you didn't expect, even from a friend: ask them another way. "You" at the chip's far end shows
            // who is asking, so the question doesn't read as the friend speaking.
            summaryPlace(200, 470, 60, 672, [
              summaryIcon("person", -32, -32, 64, "summary-ic-link"),
              summaryNode("text", { class: "summary-label summary-middle", y: 58 }, "Friend"),
              summaryNode("rect", { class: "summary-fill-card summary-stroke-correct", x: 60, y: -28, width: 320, height: 56, rx: 28, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-label", x: 80, y: 8, "data-transcript": "" }, "Did you send this?"),
              summaryPlace(430, 0, 420, 0, summaryPerson(64, "You"))
            ], { class: "summary-fade", "data-in": 77 })
          ])
        ]),

        // 5. The six clues as a checklist: two columns when wide, a list when tall, in the primer's order.
        summaryNode("g", { class: "summary-fade", "data-in": 81.5 }, [
          summaryHeading("Six clues to spot phishing"),
          cell(160, 200, 225, 82, "Lookalike sender", "Check the address after the @"),
          cell(740, 200, 313, 82.5, "Urgency or threats", "Rushed or scared? Stop and check"),
          cell(160, 320, 401, 83, "Asks for secrets", "Passwords and codes stay yours"),
          cell(740, 320, 489, 83.5, "Suspicious link", "Read the real site from the right"),
          cell(160, 440, 577, 84, "Unexpected attachment", "Check the very end of its name"),
          cell(740, 440, 665, 84.5, "Generic greeting", "One clue, not proof")
        ])
      );
    }
  };
})();
