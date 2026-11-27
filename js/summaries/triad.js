// The CIA Triad's animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (corner, wish, phone, typing) live inside it, so they don't add names to the shared scope.

// The CIA Triad: what security protects. Confidentiality, integrity and availability, each with a picture from the
// primer's own examples, then the three as a checklist. It opens with a secret typed into the wrong group chat
// ("Would you hit Send?") and pauses after integrity to ask whether a download with a different fingerprint can be
// trusted (spdd/storyboards/triad-engage.json).
SUMMARIES.triad = (function () {
  // A lettered corner of the triad (C, I or A), popping in at `at` seconds.
  function corner(letter, wideX, wideY, tallX, tallY, at) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("circle", { class: "summary-fill-card summary-stroke-accent", r: 42, "stroke-width": 3 }),
        summaryNode("text", { class: "summary-node-letter", y: 14 }, letter)
      ])
    ]);
  }

  // One of the three wishes for the photos on your phone, which later slides into its corner of the triad.
  function wish(wideX, wideY, tallX, tallY, at, width, icon, words, move) {
    const half = width / 2;
    const card = summaryNode("g", { class: "summary-pop", "data-in": at, "data-out": 9.1 }, [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -half, y: -34, width: width, height: 68, rx: 14, "stroke-width": 2 }),
      summaryIcon(icon, 16 - half, -18, 36, "summary-ic-link"),
      summaryNode("text", { class: "summary-wish", x: 64 - half, y: 9, "data-transcript": "" }, words)
    ]);
    const slide = move ? summaryNode("g", { class: "summary-move", "data-at": 8.7, "data-dur": 0.6, "data-move": move }, [card]) : card;
    return summaryPlace(wideX, wideY, tallX, tallY, [slide]);
  }

  // The phone full of photos in the opening.
  function phone() {
    const photos = [
      [16, 34, 40, 16, 6, "M4 56l16-22 10 12 8-8 14 18z"],
      [78, 34, 16, 18, 5, "M4 56l20-16 12 8 16-14v22z"],
      [16, 104, 28, 20, 7, "M4 56l14-14 14 10 20-18v22z"],
      [78, 104, 42, 14, 5, "M4 56l18-24 12 14 6-6 12 16z"],
      [16, 174, 14, 16, 5, "M4 56l12-10 14 4 22-20v26z"],
      [78, 174, 36, 20, 6, "M4 56l16-18 8 8 12-12 12 22z"]
    ].map(function ([x, y, sunX, sunY, sunR, hills]) {
      return summaryNode("g", { transform: "translate(" + x + " " + y + ")" }, [
        summaryNode("rect", { class: "summary-fill-key", width: 56, height: 62, rx: 4 }),
        summaryNode("circle", { class: "summary-fill-amber", cx: sunX, cy: sunY, r: sunR }),
        summaryNode("path", { class: "summary-fill-edge", d: hills })
      ]);
    });
    return [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 150, height: 270, rx: 22, "stroke-width": 3 }),
      summaryNode("rect", { class: "summary-fill-code", x: 10, y: 26, width: 130, height: 218, rx: 6 }),
      summaryNode("rect", { class: "summary-fill-border", x: 55, y: 10, width: 40, height: 6, rx: 3 })
    ].concat(photos);
  }

  // The opening's typing: each step is [at, the words so far], shown from its time until the next step's (the last
  // stays, or leaves at `until`).
  function typing(classes, x, y, steps, until) {
    return steps.map(function ([at, words], index) {
      const attributes = { class: classes + " summary-fade", x: x, y: y, "data-in": at };
      if (index + 1 < steps.length) {
        attributes["data-out"] = steps[index + 1][0];
      } else if (until !== undefined) {
        attributes["data-out"] = until;
      }
      return summaryNode("text", attributes, words);
    });
  }

  // The opening: a secret about Jo's surprise party typed into the class group chat, sent, seen by all 30, Jo
  // included (a red flash, a shake, Jo's reply and a ring round "30 people"). The chat card is 440 wide on both
  // grids and taller when tall, so its parts are placed at (0, wide y) / (0, tall y). Its times count from 0:00; the
  // player fades it out at 6.6.
  function opening(svg) {
    const line1 = "Shh! Jo's surprise party";
    const line2 = "is Saturday";
    const chat = [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 440, height: 420, rx: 16, "stroke-width": 3, "data-only": "wide" }),
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 440, height: 570, rx: 16, "stroke-width": 3, "data-only": "tall" }),
      // The header: who is in this chat. "30 people" is the clue.
      summaryNode("rect", { class: "summary-fill-code", x: 2, y: 2, width: 436, height: 82, rx: 14 }),
      summaryIcon("person", 14, 16, 36, "summary-ic-muted"),
      summaryIcon("person", 36, 30, 36, "summary-ic-link"),
      summaryNode("g", { "data-transcript": "" }, [
        summaryNode("text", { class: "summary-panel-title", x: 92, y: 38 }, "Class 8B"),
        summaryNode("text", { class: "summary-label summary-ink-muted", x: 92, y: 70 }, "30 people")
      ]),
      summaryNode("g", { class: "summary-pop", "data-in": 4.4 }, [
        summaryNode("rect", { class: "summary-stroke-wrong", x: 82, y: 46, width: 134, height: 34, rx: 17, fill: "none", "stroke-width": 3 })
      ]),
      summaryNode("g", { class: "summary-pop", "data-in": 4.4 }, [
        summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", x: 14, y: 92, width: 412, height: 44, rx: 10, "stroke-width": 2 }),
        summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-wrong", x: 220, y: 122, "data-transcript": "" }, "Wrong chat: the secret's out")
      ]),

      // The message box with the secret being typed, and the round send key, which is pressed at 3.2.
      summaryPlace(0, 328, 0, 476, [
        summaryNode("rect", { class: "summary-fill-code", x: 16, width: 340, height: 80, rx: 14 })
      ].concat(
        typing("summary-label", 32, 34, [[0.5, "Shh!"], [0.8, "Shh! Jo's"], [1.1, "Shh! Jo's surprise"], [1.4, line1]], 3.3),
        typing("summary-label", 32, 66, [[1.7, "is"], [2, line2]], 3.3),
        [
          summaryNode("circle", { class: "summary-fill-accent", cx: 396, cy: 40, r: 30 }),
          summaryNode("path", { class: "summary-fill-bg", d: "M384 26L412 40L384 54L390 40Z" }),
          summaryNode("g", { class: "summary-pop", "data-in": 3.2, "data-out": 3.7 }, [
            summaryNode("circle", { class: "summary-stroke-accent", cx: 396, cy: 40, r: 38, fill: "none", "stroke-width": 3 })
          ])
        ]
      )),

      // Sent: the message goes up into the chat as an orange bubble, and more and more people see it.
      summaryPlace(0, 328, 0, 476, [
        summaryNode("g", { class: "summary-move", "data-at": 3.3, "data-dur": 0.5, "data-move": "0 -182 0 -320" }, [
          summaryNode("rect", { class: "summary-fill-accent", x: 84, width: 340, height: 80, rx: 18 }),
          summaryNode("g", { "data-transcript": "", "data-words": "You send: " + line1 + " " + line2 }, [
            summaryNode("text", { class: "summary-label summary-ink-on-accent", x: 104, y: 34 }, line1),
            summaryNode("text", { class: "summary-label summary-ink-on-accent", x: 104, y: 66 }, line2)
          ])
        ])
      ], { class: "summary-fade", "data-in": 3.3 }),
      summaryPlace(0, 252, 0, 264, [
        summaryNode("text", { class: "summary-label summary-ink-muted summary-fade", x: 104, "data-in": 3.5, "data-out": 3.7 }, "Seen by 1"),
        summaryNode("text", { class: "summary-label summary-ink-muted summary-fade", x: 104, "data-in": 3.7, "data-out": 3.9 }, "Seen by 12"),
        summaryNode("text", { class: "summary-label summary-ink-muted summary-fade", x: 104, "data-in": 3.9, "data-transcript": "" }, "Seen by 30")
      ]),

      // Jo's reply.
      summaryPlace(0, 264, 0, 280, [
        summaryNode("g", { class: "summary-pop", "data-in": 4.2 }, [
          summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: 16, width: 300, height: 52, rx: 18, "stroke-width": 2 }),
          summaryNode("text", { class: "summary-label summary-ink-pink", x: 34, y: 34, "data-transcript": "", "data-words": "Jo replies: Wait, a party for ME?" }, "Wait, a party for ME?")
        ])
      ])
    ];
    svg.append(
      summaryHeading("Would you hit Send?", { class: "summary-heading summary-pop", "data-in": 0.9 }),
      summaryShake(4.1, [
        summaryZoom(3.3, 1, [640, 340, 1.12], [270, 455, 1.04], [
          summaryPlace(420, 130, 50, 170, [summaryNode("g", { class: "summary-pop", "data-in": 0.2 }, chat)])
        ], true)
      ]),
      summaryFlash("wrong", 4.1)
    );
  }

  return {
    length: 70,
    poster: 12.9, // the end of the opening: the triangle with all three names
    opening: {
      length: 7,
      poster: 2.6, // the typed secret and the "30 people" clue, with the question asked
      captions: [
        { at: 0.3, until: 4.1, text: "A secret plan for Jo's surprise party. Would you send it?" },
        { at: 4.1, until: 7.3, text: "Oops: the whole class saw it, Jo too." }
      ],
      // When each sound plays (js/sound.js), in the opening's own seconds.
      sounds: [
        { at: 0.2, sound: "pop" }, // the Class 8B chat card pops in
        { at: 0.5, sound: "typing" }, // the secret starts typing into the message box: 'Shh!' (0.5), then a word every 0.3 s to 'is Saturday' at 2.0 (typing steps)
        { at: 0.9, sound: "pop" }, // the heading 'Would you hit Send?' pops in (summaryHeading, data-in 0.9)
        { at: 1.1, sound: "typing" }, // 'Shh! Jo's surprise' types in (typing step 1.1)
        { at: 3.2, sound: "click" }, // the round send key is pressed: its ring pops
        { at: 4.1, sound: "trap" }, // the whole class has seen it ('Seen by 30' from 3.9): red flash and shake (summaryFlash / summaryShake at 4.1), Jo's reply pops at 4.2
        { at: 4.4, sound: "reveal" } // a red ring circles '30 people' and the tag 'Wrong chat: the secret's out' pops
      ],
      draw: opening
    },
    // At the end of chapter 3 (integrity): a new download whose fingerprint doesn't match the maker's.
    checkpoint: {
      at: 41.8,
      question: "Can you trust your copy?",
      evidence: "map-pack.zip · maker: 7c3e…a912 · yours: b04d…e6f1",
      options: [{ text: "Yes, the file name matches", right: false }, { text: "No, the fingerprints differ", right: true }],
      why: "Anyone can give a file the same name, but only a matching fingerprint shows it's exactly what the maker " +
        "made. Yours doesn't match, so it was changed, or damaged on the way."
    },
    effects: {
      attacks: [36.3, 46.8], // one letter of notes.pdf changes; the flood of fake traffic jams the game server
      allClear: 59, // "Check all three"
      zooms: [{ at: 36, dur: 5.6, wide: [640, 82, 1.15], tall: [270, 106, 1.03] }] // notes.pdf and its fingerprint
    },
    chapters: [
      { title: "What is the CIA Triad?", start: 0 },
      { title: "Confidentiality (keep it secret)", start: 13 },
      { title: "Integrity (keep it correct)", start: 28 },
      { title: "Availability (keep it ready)", start: 42 },
      { title: "Check all three", start: 59 }
    ],
    captions: [
      { at: 0.3, until: 3.5, text: "Think of the photos on your phone." },
      { at: 3.5, until: 8.5, text: "You want three things for them." },
      { at: 8.5, until: 13, text: "Those three wishes are the CIA Triad: security's big three." },
      { at: 13, until: 17, text: "Confidentiality: only the people meant to see something can see it." },
      { at: 17, until: 21, text: "Encryption scrambles a message you send a friend." },
      { at: 21, until: 24.5, text: "Anyone who grabs a copy sees only gibberish." },
      { at: 24.5, until: 28, text: "Your friend's key turns it back into words." },
      { at: 28, until: 32, text: "Integrity: you can trust that the data is right." },
      { at: 32, until: 36, text: "A checksum is a short fingerprint worked out from a whole file." },
      { at: 36, until: 39, text: "Change one letter, and the fingerprint changes." },
      { at: 39, until: 42, text: "No match? That copy isn't what the maker made." },
      { at: 42, until: 46, text: "Availability: it works when the right people need it." },
      { at: 46, until: 50, text: "A flood of fake traffic can jam a game server," },
      { at: 50, until: 53.5, text: "so real players can't get in." },
      { at: 53.5, until: 59, text: "Accidents count too: if a drive breaks, a backup kept somewhere separate gets you going again." },
      { at: 59, until: 64, text: "Use the big three as a checklist whenever something goes wrong." },
      { at: 64, text: "One problem can hit more than one part, so check all three." }
    ],

    // When each sound plays (js/sound.js), in the summary's own seconds. The player adds the sounds for
    // effects, the "Your turn" pause, the answer and the end card itself.
    sounds: [
      // 1. What is the CIA Triad?
      { at: 0.6, sound: "pop" }, // the phone full of photos pops in
      { at: 4, sound: "pop" }, // wish 1 'Nobody else sees them' pops in
      { at: 5.2, sound: "pop" }, // wish 2 'They stay as you took them' pops in
      { at: 6.4, sound: "pop" }, // wish 3 'They're there when you look' pops in
      { at: 8.7, sound: "whoosh" }, // the wishes slide into the corners (summary-move, data-at 8.7) as the triangle draws
      { at: 9.2, sound: "pop" }, // corner C pops in (corner, 9.2)
      { at: 9.3, sound: "pop" }, // corner I pops in (corner, 9.3)
      { at: 9.4, sound: "pop" }, // corner A pops in (corner, 9.4)
      // 2. Confidentiality (keep it secret)
      { at: 13, sound: "clue", step: 0 }, // the corner marker lights C (summary-fade, data-in 13): Confidentiality begins
      { at: 13.4, sound: "pop" }, // 'Your friend' and the dashed path between you fade in
      { at: 14, sound: "bad" }, // the pink eye 'Someone snooping' appears
      { at: 17.3, sound: "lock" }, // a lock pops onto the message card
      { at: 17.9, sound: "tick" }, // 'meet at the gate' turns into 'Xq7#vL2!pZ9@kW4m'
      { at: 18.6, sound: "packet" }, // the scrambled message travels towards your friend
      { at: 20.3, sound: "good" }, // the snooper's box 'All I see: Xq7#vL2!pZ9@kW4m' appears: the secret stays safe
      { at: 24.6, sound: "pop" }, // the friend's key pops in
      { at: 25.2, sound: "unlock" }, // the lock turns into a green open lock
      { at: 25.4, sound: "good" }, // the message reads 'meet at the gate' again for your friend
      // 3. Integrity (keep it correct)
      { at: 28, sound: "clue", step: 1 }, // the corner marker lights I (summary-fade, data-in 28): Integrity begins
      { at: 28.2, sound: "pop" }, // the file notes.pdf fades in
      { at: 32.3, sound: "scribble" }, // the arrow from the file to the fingerprint panel draws
      { at: 32.9, sound: "pop" }, // the fingerprint a41f…9c07 appears
      { at: 33.8, sound: "tick" }, // 'The maker published: a41f…9c07' appears
      { at: 34.6, sound: "good" }, // '✓ Match' appears
      { at: 37.2, sound: "reveal" }, // the fingerprint changes to a red e8b2…13d5
      { at: 37.6, sound: "bad" }, // '✗ No match: don't trust it' appears
      // 4. Availability (keep it ready)
      { at: 42, sound: "clue", step: 2 }, // the corner marker lights A (summary-fade, data-in 42): Availability begins
      { at: 42.4, sound: "pop" }, // the game server fades in
      { at: 43.1, sound: "packet" }, // three real players' green packets travel to the server
      { at: 44.6, sound: "good" }, // 'Online ✓' appears under the server
      { at: 46, sound: "bad" }, // the red label 'Fake traffic' appears
      { at: 46.2, sound: "swish" }, // the flood of 12 red squares starts rushing at the server
      { at: 50.1, sound: "packet" }, // one real player's packet sets off again
      { at: 51.1, sound: "stop" }, // it is blocked: '✗' and 'Can't get in' appear
      { at: 54, sound: "crack" }, // the server's drive cracks and 'Drive broken' appears
      { at: 55, sound: "whoosh" }, // the Backup 'kept somewhere separate' slides in
      { at: 55.9, sound: "scribble" }, // the green arrow from the backup to the server draws
      { at: 56.7, sound: "good" }, // 'Back online ✓' appears
      { at: 57.1, sound: "packet" }, // the real players' packets reach the server again
      // 5. Check all three
      { at: 59.6, sound: "check", step: 0 }, // checklist corner C pops in (corner, 59.6), its question at 59.7
      { at: 60.8, sound: "check", step: 1 }, // checklist corner I pops in (corner, 60.8), its question at 60.9
      { at: 62, sound: "check", step: 2 }, // checklist corner A pops in (corner, 62), its question at 62.1
      { at: 64.6, sound: "check", step: 3 }, // a ring circles C (summary-fade, data-in 64.6): check all three
      { at: 65, sound: "check", step: 4 }, // a ring circles I
      { at: 65.4, sound: "check", step: 5 } // a ring circles A
    ],

    draw: function (svg) {
      svg.append(
        // The frame: background, name, and (in the middle three scenes) which corner is being explained.
        summaryNode("rect", { class: "summary-fill-bg", width: 1280, height: 720, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-bg", width: 540, height: 960, "data-only": "tall" }),
        summaryPlace(40, 52, 24, 48, [summaryNode("text", { class: "summary-brand" }, "CyberQuest")]),
        summaryPlace(1200, 34, 500, 26, [
          summaryNode("path", { class: "summary-stroke-border", d: "M0 0L-22 38H22Z", fill: "none", "stroke-width": 2 }),
          summaryNode("circle", { class: "summary-fill-bg summary-stroke-accent", r: 6, "stroke-width": 2 }),
          summaryNode("circle", { class: "summary-fill-bg summary-stroke-accent", cx: -22, cy: 38, r: 6, "stroke-width": 2 }),
          summaryNode("circle", { class: "summary-fill-bg summary-stroke-accent", cx: 22, cy: 38, r: 6, "stroke-width": 2 }),
          summaryNode("circle", { class: "summary-fade summary-fill-accent", r: 6, "data-in": 13, "data-out": 28 }),
          summaryNode("circle", { class: "summary-fade summary-fill-accent", cx: -22, cy: 38, r: 6, "data-in": 28, "data-out": 42 }),
          summaryNode("circle", { class: "summary-fade summary-fill-accent", cx: 22, cy: 38, r: 6, "data-in": 42, "data-out": 59 })
        ], { class: "summary-fade", "data-in": 13, "data-out": 59 }),

        // 1. The opening: three wishes for the photos on your phone slide into the corners of the triad.
        summaryNode("g", { class: "summary-fade", "data-in": 0, "data-out": 13 }, [
          summaryHeading("What security protects", { class: "summary-heading summary-fade", "data-in": 0.2, "data-out": 8.6 }),
          summaryHeading("The CIA Triad", { class: "summary-heading summary-fade", "data-in": 8.8 }),
          summaryPlace(565, 250, 195, 320, [summaryNode("g", { class: "summary-pop", "data-in": 0.6, "data-out": 8.6 }, phone())]),
          wish(640, 160, 270, 250, 4, 340, "lock", "Nobody else sees them"),
          wish(330, 300, 270, 650, 5.2, 400, "shield-check", "They stay as you took them", "70 140 -160 -90"),
          wish(950, 300, 270, 735, 6.4, 410, "clock", "They're there when you look", "-70 140 160 -175"),
          summaryLine("wide", "M640 160L400 440H880Z", { class: "summary-draw summary-stroke-accent", "data-at": 8.7, "data-dur": 1, "data-len": 1220 }),
          summaryLine("tall", "M270 290L110 560H430Z", { class: "summary-draw summary-stroke-accent", "data-at": 8.7, "data-dur": 1, "data-len": 950 }),
          corner("C", 640, 160, 270, 290, 9.2),
          corner("I", 400, 440, 110, 560, 9.3),
          corner("A", 880, 440, 430, 560, 9.4),
          summaryPlace(700, 171, 270, 228, [summaryNode("text", { class: "summary-node-name summary-anchor-wide-start summary-fade", "data-in": 9.5 }, "Confidentiality")]),
          summaryPlace(400, 516, 110, 632, [summaryNode("text", { class: "summary-node-name summary-middle summary-fade", "data-in": 9.6 }, "Integrity")]),
          summaryPlace(880, 516, 430, 632, [summaryNode("text", { class: "summary-node-name summary-middle summary-fade", "data-in": 9.7 }, "Availability")])
        ]),

        // 2. Confidentiality: a message is scrambled on its way, so a snooper sees only gibberish.
        summaryNode("g", { class: "summary-fade", "data-in": 13, "data-out": 28 }, [
          summaryHeading("Confidentiality: keep it secret"),
          summaryPlace(150, 330, 165, 250, summaryPerson(80, "You"), { class: "summary-fade", "data-in": 13.2 }),
          summaryPlace(1130, 330, 165, 690, summaryPerson(80, "Your friend"), { class: "summary-fade", "data-in": 13.4 }),
          summaryLine("wide", "M230 330H1050", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 13.4, "stroke-linecap": "butt" }),
          summaryLine("tall", "M165 345V625", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 13.4, "stroke-linecap": "butt" }),
          summaryPlace(640, 170, 420, 470, [
            summaryIcon("eye", -36, -36, 72, "summary-ic-pink"),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-pink", y: 66, "data-wrap": "0 200" }, "Someone snooping")
          ], { class: "summary-fade", "data-in": 14 }),
          summaryLine("wide", "M640 246V292", { class: "summary-fade summary-stroke-pink summary-dashed", "data-in": 19.5, "data-out": 20.9, "stroke-linecap": "butt" }),
          summaryLine("tall", "M384 470H320", { class: "summary-fade summary-stroke-pink summary-dashed", "data-in": 19.5, "data-out": 20.9, "stroke-linecap": "butt" }),
          summaryNode("g", { class: "summary-fade", "data-in": 20.3 }, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: 696, y: 118, width: 444, height: 50, rx: 12, "stroke-width": 2, "data-only": "wide" }),
            summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: 283, y: 282, width: 254, height: 92, rx: 12, "stroke-width": 2, "data-only": "tall" }),
            summaryPlace(712, 152, 298, 316, [summaryNode("text", { class: "summary-mono", "data-wrap": "0 240" }, "All I see: Xq7#vL2!pZ9@kW4m")])
          ]),
          summaryPlace(330, 330, 165, 400, [
            summaryNode("g", { class: "summary-move", "data-at": 18.6, "data-dur": 2.8, "data-move": "580 0 0 200" }, [
              summaryNode("rect", { class: "summary-fill-code summary-stroke-accent", x: -150, y: -34, width: 300, height: 68, rx: 10, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-message summary-fade", y: 9, "data-out": 17.8 }, "meet at the gate"),
              summaryNode("text", { class: "summary-message summary-ink-amber summary-fade", y: 9, "data-in": 17.9, "data-out": 25.3 }, "Xq7#vL2!pZ9@kW4m"),
              summaryNode("text", { class: "summary-message summary-fade", y: 9, "data-in": 25.4 }, "meet at the gate"),
              summaryNode("g", { transform: "translate(150 -34)" }, [
                summaryNode("g", { class: "summary-pop", "data-in": 17.3, "data-out": 25.2 }, [
                  summaryNode("circle", { class: "summary-fill-bg summary-stroke-accent", r: 24, "stroke-width": 2 }),
                  summaryIcon("lock", -16, -16, 32, "summary-ic-accent")
                ]),
                summaryNode("g", { class: "summary-pop", "data-in": 25.2 }, [
                  summaryNode("circle", { class: "summary-fill-bg summary-stroke-correct", r: 24, "stroke-width": 2 }),
                  summaryIcon("lock-open", -16, -16, 32, "summary-ic-correct")
                ])
              ])
            ])
          ], { class: "summary-fade", "data-in": 13.6 }),
          summaryPlace(910, 414, 400, 610, [summaryNode("g", { class: "summary-pop", "data-in": 24.6 }, [summaryIcon("key", -30, -30, 60, "summary-ic-correct")])]),
          summaryPlace(910, 474, 400, 672, [summaryNode("text", { class: "summary-label summary-middle summary-ink-correct summary-fade", "data-in": 24.7 }, "Friend's key")])
        ]),

        // 3. Integrity: a file's fingerprint (checksum) changes when one letter changes.
        summaryNode("g", { class: "summary-fade", "data-in": 28, "data-out": 42 }, [
          summaryHeading("Integrity: keep it correct"),
          summaryPlace(250, 200, 145, 190, [
            summaryNode("path", { class: "summary-fill-card summary-stroke-link", d: "M0 0H200L250 50V250H0Z", "stroke-width": 3, "stroke-linejoin": "round" }),
            summaryNode("path", { class: "summary-stroke-link", d: "M200 0V50H250", fill: "none", "stroke-width": 3, "stroke-linejoin": "round" }),
            summaryNode("text", { class: "summary-file-name", x: 22, y: 40 }, "notes.pdf"),
            summaryNode("text", { class: "summary-file-line", x: 22, y: 100 }, "Science test"),
            summaryNode("text", { class: "summary-file-line summary-fade", x: 22, y: 145, "data-out": 36.2 }, "Room B, Friday"),
            summaryNode("text", { class: "summary-file-line summary-fade", x: 22, y: 145, "data-in": 36.3 }, [
              document.createTextNode("Room "),
              summaryNode("tspan", { class: "summary-changed" }, "D"),
              document.createTextNode(", Friday")
            ]),
            summaryNode("text", { class: "summary-file-line", x: 22, y: 190 }, "Bring a pencil"),
            summaryNode("text", { class: "summary-label summary-ink-wrong summary-fade", x: 22, y: 232, "data-in": 36.4 }, "One letter changed")
          ], { class: "summary-fade", "data-in": 28.2 }),
          summaryLine("wide", "M518 325H640", { class: "summary-draw summary-stroke-accent", "data-at": 32.3, "data-dur": 0.6, "data-len": 122 }),
          summaryLine("wide", "M628 314L642 325L628 336", { class: "summary-fade summary-stroke-accent", "data-in": 32.8 }),
          summaryLine("tall", "M270 448V482", { class: "summary-draw summary-stroke-accent", "data-at": 32.3, "data-dur": 0.6, "data-len": 34 }),
          summaryLine("tall", "M259 472L270 484L281 472", { class: "summary-fade summary-stroke-accent", "data-in": 32.8 }),
          summaryPlace(660, 190, 60, 490, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 420, height: 270, rx: 14, "stroke-width": 2 }),
            summaryIcon("fingerprint", 20, 18, 40, "summary-ic-link"),
            summaryNode("text", { class: "summary-panel-title", x: 72, y: 48 }, "Fingerprint (checksum)"),
            summaryNode("rect", { class: "summary-fill-code", x: 20, y: 76, width: 380, height: 56, rx: 8 }),
            summaryNode("text", { class: "summary-fingerprint summary-ink-amber summary-fade", x: 210, y: 114, "data-in": 32.9, "data-out": 37.1 }, "a41f…9c07"),
            summaryNode("text", { class: "summary-fingerprint summary-ink-wrong summary-fade", x: 210, y: 114, "data-in": 37.2 }, "e8b2…13d5"),
            summaryNode("g", { class: "summary-fade", "data-in": 33.8 }, [
              summaryNode("text", { class: "summary-label summary-ink-muted", x: 20, y: 170 }, "The maker published:"),
              summaryNode("text", { class: "summary-mono summary-ink-amber", x: 20, y: 202 }, "a41f…9c07")
            ]),
            summaryNode("text", { class: "summary-status summary-ink-correct summary-fade", x: 20, y: 248, "data-in": 34.6, "data-out": 36.2 }, "✓ Match"),
            summaryNode("text", { class: "summary-status summary-ink-wrong summary-fade", x: 20, y: 248, "data-in": 37.6 }, "✗ No match: don't trust it")
          ], { class: "summary-fade", "data-in": 28.4 })
        ]),

        // 4. Availability: fake traffic jams a game server, then a backup gets a broken one going again.
        summaryNode("g", { class: "summary-fade", "data-in": 42, "data-out": 59 }, [
          summaryHeading("Availability: keep it ready"),
          summaryNode("g", { class: "summary-fade", "data-in": 42.2 }, [
            summaryPlace(140, 220, 120, 250, summaryPerson(64)),
            summaryPlace(140, 330, 270, 250, summaryPerson(64)),
            summaryPlace(140, 440, 420, 250, summaryPerson(64)),
            summaryPlace(140, 510, 270, 322, [summaryNode("text", { class: "summary-label summary-middle" }, "Real players")])
          ]),
          summaryPlace(740, 200, 170, 430, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 160, height: 240, rx: 14, "stroke-width": 3 }),
            summaryNode("rect", { class: "summary-fill-key", x: 20, y: 24, width: 120, height: 40, rx: 6 }),
            summaryNode("rect", { class: "summary-fill-key", x: 20, y: 80, width: 120, height: 40, rx: 6 }),
            summaryNode("rect", { class: "summary-fill-key", x: 20, y: 136, width: 120, height: 40, rx: 6 }),
            summaryIcon("drive", 28, 140, 32, "summary-ic-muted"),
            summaryNode("circle", { class: "summary-fill-correct", cx: 124, cy: 44, r: 6 }),
            summaryNode("circle", { class: "summary-fill-correct", cx: 124, cy: 100, r: 6 }),
            summaryNode("circle", { class: "summary-fade summary-fill-wrong", cx: 124, cy: 44, r: 6, "data-in": 46.8, "data-out": 53.4 }),
            summaryNode("circle", { class: "summary-fade summary-fill-wrong", cx: 124, cy: 100, r: 6, "data-in": 46.8, "data-out": 53.4 }),
            summaryNode("rect", { class: "summary-fade summary-stroke-wrong", width: 160, height: 240, rx: 14, fill: "none", "stroke-width": 5, "data-in": 46.8, "data-out": 53.4 }),
            summaryNode("g", { class: "summary-fade", "data-in": 54, "data-out": 56.6 }, [
              summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", x: 20, y: 136, width: 120, height: 40, rx: 6, "stroke-width": 2 }),
              summaryNode("path", { class: "summary-stroke-wrong", d: "M64 138l14 12-8 6 18 18", fill: "none", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" })
            ]),
            summaryNode("text", { class: "summary-label summary-middle", x: 80, y: 274 }, "Game server"),
            summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", x: 80, y: 312, "data-in": 44.6, "data-out": 46.8 }, "Online ✓"),
            summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", x: 80, y: 312, "data-in": 46.9, "data-out": 53.4 }, "Too busy!"),
            summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", x: 80, y: 312, "data-in": 54, "data-out": 56.6 }, "Drive broken"),
            summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", x: 80, y: 312, "data-in": 56.7 }, "Back online ✓")
          ], { class: "summary-fade", "data-in": 42.4 }),

          // Real players' requests reach the server.
          summaryNode("g", { class: "summary-fade", "data-in": 43, "data-out": 44.9 }, [
            summaryPacket(180, 220, 120, 290, "545 110 130 135", { class: "summary-move summary-fill-correct", "data-at": 43.1, "data-dur": 1.6 }),
            summaryPacket(180, 330, 270, 290, "545 0 -20 135", { class: "summary-move summary-fill-correct", "data-at": 43.1, "data-dur": 1.6 }),
            summaryPacket(180, 440, 420, 290, "545 -110 -170 135", { class: "summary-move summary-fill-correct", "data-at": 43.1, "data-dur": 1.6 })
          ]),

          // A flood of fake traffic.
          summaryPlace(400, 140, 20, 400, [summaryNode("text", { class: "summary-label summary-ink-wrong summary-bold" }, "Fake traffic")], { class: "summary-fade", "data-in": 46, "data-out": 53.4 }),
          summaryNode("g", {}, [
            [400, 175, 30, 440, "335 75 132 30"], [440, 190, 60, 470, "295 100 102 30"], [480, 170, 90, 450, "255 160 72 80"],
            [520, 185, 40, 500, "215 185 122 60"], [560, 172, 80, 530, "175 238 82 70"], [420, 200, 110, 480, "315 70 52 140"],
            [460, 165, 50, 560, "275 145 112 80"], [500, 195, 100, 560, "235 155 62 -80"], [540, 168, 70, 450, "195 222 92 130"],
            [580, 190, 30, 530, "155 50 132 120"], [430, 182, 110, 520, "305 238 52 0"], [530, 200, 60, 540, "205 100 102 -80"]
          ].map(function ([wideX, wideY, tallX, tallY, move], index) {
            return summaryPlace(wideX, wideY, tallX, tallY, [
              summaryNode("rect", { class: "summary-flood summary-fill-wrong", x: -8, y: -8, width: 16, height: 16, rx: 3, "data-move": move, "data-at": (46.2 + index * 0.08).toFixed(2) })
            ]);
          })),

          // A real player is stuck.
          summaryNode("g", { class: "summary-fade", "data-in": 50, "data-out": 53.4 }, [
            summaryPacket(180, 330, 270, 290, "330 0 0 70", { class: "summary-move summary-fill-correct", "data-at": 50.1, "data-dur": 1 })
          ]),
          summaryNode("g", { class: "summary-fade", "data-in": 51.1, "data-out": 53.4 }, [
            summaryPlace(552, 346, 320, 378, [summaryNode("text", { class: "summary-cross" }, "✗")]),
            summaryPlace(552, 392, 420, 384, [summaryNode("text", { class: "summary-label summary-middle summary-ink-wrong" }, "Can't get in")])
          ]),

          // A backup, kept somewhere separate, gets the server going again.
          summaryPlace(1110, 330, 450, 550, [
            summaryNode("g", { class: "summary-move-in", "data-at": 55, "data-dur": 0.8, "data-move": "140 0 120 0" }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-correct", x: -70, y: -40, width: 140, height: 80, rx: 12, "stroke-width": 3 }),
              summaryIcon("drive", -28, -28, 56, "summary-ic-correct"),
              summaryNode("text", { class: "summary-label summary-middle summary-bold", y: 72 }, "Backup"),
              summaryNode("text", { class: "summary-small summary-middle summary-ink-muted", y: 104, "data-wrap": "0 180" }, "kept somewhere separate")
            ])
          ], { class: "summary-fade", "data-in": 55 }),
          summaryLine("wide", "M1038 330H912", { class: "summary-draw summary-stroke-correct", "data-at": 55.9, "data-dur": 0.6, "data-len": 126 }),
          summaryLine("wide", "M922 320L908 330L922 340", { class: "summary-fade summary-stroke-correct", "data-in": 56.4 }),
          summaryLine("tall", "M376 550H340", { class: "summary-draw summary-stroke-correct", "data-at": 55.9, "data-dur": 0.6, "data-len": 36 }),
          summaryLine("tall", "M350 540L338 550L350 560", { class: "summary-fade summary-stroke-correct", "data-in": 56.4 }),
          summaryNode("g", { class: "summary-fade", "data-in": 57, "data-out": 58.6 }, [
            summaryPacket(180, 220, 120, 290, "545 110 130 135", { class: "summary-move summary-fill-correct", "data-at": 57.1, "data-dur": 1.3 }),
            summaryPacket(180, 330, 270, 290, "545 0 -20 135", { class: "summary-move summary-fill-correct", "data-at": 57.1, "data-dur": 1.3 }),
            summaryPacket(180, 440, 420, 290, "545 -110 -170 135", { class: "summary-move summary-fill-correct", "data-at": 57.1, "data-dur": 1.3 })
          ])
        ]),

        // 5. The triad as a checklist: a triangle when wide, a list when tall.
        summaryNode("g", { class: "summary-fade", "data-in": 59 }, [
          summaryHeading("Check all three"),
          summaryLine("wide", "M640 160L400 440H880Z", { class: "summary-draw summary-stroke-accent", "data-at": 59.3, "data-dur": 1, "data-len": 1220 }),
          summaryLine("tall", "M70 302V538", { class: "summary-draw summary-stroke-accent", "data-at": 59.3, "data-dur": 1, "data-len": 236 }),
          corner("C", 640, 160, 70, 260, 59.6),
          corner("I", 400, 440, 70, 420, 60.8),
          corner("A", 880, 440, 70, 580, 62),
          summaryPlace(700, 156, 130, 250, [
            summaryNode("text", { class: "summary-node-name summary-node-name-small" }, "Confidentiality"),
            summaryNode("text", { class: "summary-question", y: 34, "data-wrap": "0 390" }, "Can the wrong people see it?")
          ], { class: "summary-fade", "data-in": 59.7, "data-transcript": "" }),
          summaryPlace(400, 514, 130, 410, [
            summaryNode("text", { class: "summary-node-name summary-node-name-small summary-anchor-tall-start" }, "Integrity"),
            summaryNode("text", { class: "summary-question summary-anchor-tall-start", y: 34, "data-wrap": "0 390" }, "Has it been changed without permission?")
          ], { class: "summary-fade", "data-in": 60.9, "data-transcript": "" }),
          summaryPlace(880, 514, 130, 570, [
            summaryNode("text", { class: "summary-node-name summary-node-name-small summary-anchor-tall-start" }, "Availability"),
            summaryNode("text", { class: "summary-question summary-anchor-tall-start", y: 34, "data-wrap": "0 390" }, "Can the right people still use it?")
          ], { class: "summary-fade", "data-in": 62.1, "data-transcript": "" }),
          summaryPlace(640, 160, 70, 260, [summaryNode("circle", { class: "summary-fade summary-stroke-accent", r: 52, fill: "none", "stroke-width": 3, "data-in": 64.6 })]),
          summaryPlace(400, 440, 70, 420, [summaryNode("circle", { class: "summary-fade summary-stroke-accent", r: 52, fill: "none", "stroke-width": 3, "data-in": 65 })]),
          summaryPlace(880, 440, 70, 580, [summaryNode("circle", { class: "summary-fade summary-stroke-accent", r: 52, fill: "none", "stroke-width": 3, "data-in": 65.4 })])
        ])
      );
    }
  };
})();
