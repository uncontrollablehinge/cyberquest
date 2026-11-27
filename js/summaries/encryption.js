// Encryption Explained's animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (fade, words, arrow, stop, badge, toolCard, panel, chip, saltRow, phone) live inside it, so they
// don't add names to the shared scope.

// Wi-Fi waves, for the router and the café Wi-Fi. The dot is a zero-length stroke drawn thick.
SUMMARY_ICONS["encryption-wifi"] = [
  ["path", { d: "M2.5 9.5a13.5 13.5 0 0 1 19 0M5.8 13a8.8 8.8 0 0 1 12.4 0M9.1 16.4a4.2 4.2 0 0 1 5.8 0" }],
  ["path", { d: "M12 20h.01", "stroke-width": 2.6 }]
];
// A phone mast sending out waves.
SUMMARY_ICONS["encryption-mast"] = [
  ["path", { d: "M12 11v10M8.5 21L12 11l3.5 10M9.8 17.5h4.4" }],
  ["path", { d: "M8 5.5a5.5 5.5 0 0 0 0 8M16 5.5a5.5 5.5 0 0 1 0 8M5 3a9 9 0 0 0 0 13M19 3a9 9 0 0 1 0 13" }],
  ["path", { d: "M12 9.5h.01", "stroke-width": 2.6 }]
];
// A server: two stacked boxes with a light each, for other computers, websites and an app's server.
SUMMARY_ICONS["encryption-server"] = [
  ["rect", { x: 4, y: 3.5, width: 16, height: 7, rx: 1.5 }],
  ["rect", { x: 4, y: 13.5, width: 16, height: 7, rx: 1.5 }],
  ["path", { d: "M11 7h5.5M11 17h5.5" }],
  ["path", { d: "M7.5 7h.01M7.5 17h.01", "stroke-width": 2.6 }]
];
// A pillar box, a delivery van and a house: the stops a postcard passes in the opening.
SUMMARY_ICONS["encryption-postbox"] = [["path", { d: "M7 20.5V9a5 5 0 0 1 10 0v11.5zM9.5 11h5M5 20.5h14" }]];
SUMMARY_ICONS["encryption-van"] = [
  ["path", { d: "M2.5 6.5h11v10h-11zM13.5 9.5h4l3 3.5v3.5h-7" }],
  ["circle", { cx: 6.5, cy: 17.5, r: 1.8 }],
  ["circle", { cx: 17, cy: 17.5, r: 1.8 }]
];
SUMMARY_ICONS["encryption-house"] = [["path", { d: "M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5" }]];
// A phone, for where your data starts and ends.
SUMMARY_ICONS["encryption-phone"] = [
  ["rect", { x: 6.5, y: 2.5, width: 11, height: 19, rx: 2.2 }],
  ["path", { d: "M10.5 5.5h3M11 18.5h2" }]
];

// Encryption Explained: what keeps secrets on the way. Encryption needs a key (and a Caesar shift has too few),
// encoding isn't encryption, hashes are one-way and need salt, the padlock protects the journey, public keys lock
// while private keys unlock, only the keys are secret, and end-to-end means only you two. It opens with a locker code
// on a postcard, read at every stop on its way ("Would you send this postcard?"), and pauses after the Caesar shift to
// ask whether a stranger could read a new shifted message (spdd/storyboards/encryption-engage.json).
SUMMARIES.encryption = (function () {
  // A group that fades in at `at` (and out at `out`, if given).
  function fade(at, out, children) {
    const attributes = { class: "summary-fade", "data-in": at };
    if (out !== undefined) attributes["data-out"] = out;
    return summaryNode("g", attributes, children);
  }

  // One text, with its classes and any other attributes.
  function words(classes, text, attributes) {
    return summaryNode("text", Object.assign({ class: classes }, attributes), text);
  }

  // "input → output" in three columns (each its own <tspan> at its own x, so no spaces collapse), the output amber.
  function columns(input, output, inputX, arrowX, outputX) {
    return [
      summaryNode("tspan", { x: inputX }, input),
      summaryNode("tspan", { x: arrowX }, "→"),
      summaryNode("tspan", { x: outputX, class: "summary-ink-amber" }, output)
    ];
  }

  // A line in one layout that draws from `at` for `dur` seconds, then (if given) an arrowhead that fades in at
  // `headAt` (at the line's end, unless said otherwise).
  function arrow(only, d, len, head, at, dur, colour, headAt) {
    const parts = [summaryLine(only, d, { class: "summary-draw summary-stroke-" + colour, "data-at": at, "data-dur": dur, "data-len": len })];
    if (head) {
      parts.push(summaryLine(only, head, { class: "summary-fade summary-stroke-" + colour, "data-in": headAt || Number((at + dur).toFixed(2)) }));
    }
    return parts;
  }

  // A stop on a route: a round badge with an icon in it.
  function stop(icon, radius, iconSize) {
    return [
      summaryNode("circle", { class: "summary-fill-card summary-stroke-border", r: radius, "stroke-width": 2 }),
      summaryIcon(icon, -iconSize / 2, -iconSize / 2, iconSize, "summary-ic-link")
    ];
  }

  // A small lock badge (locked in orange, or open in green), popping in at `at`.
  function badge(open, at) {
    const colour = open ? "correct" : "accent";
    return summaryNode("g", { class: "summary-pop", "data-in": at }, [
      summaryNode("circle", { class: "summary-fill-bg summary-stroke-" + colour, r: 24, "stroke-width": 2 }),
      summaryIcon(open ? "lock-open" : "lock", -16, -16, 32, "summary-ic-" + colour)
    ]);
  }

  // One of the opening's three tools: its name and job (read in the transcript) and a tiny example.
  function toolCard(wideX, wideY, tallX, tallY, at, icon, iconColour, name, job, example) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: -170, y: -85, width: 340, height: 170, rx: 14, "stroke-width": 2 }),
        summaryIcon(icon, -148, -66, 48, iconColour),
        summaryNode("g", { "data-transcript": "" }, [
          words("summary-node-name", name, { x: -88, y: -32 }),
          words("summary-wish", job, { x: -148, y: 18 })
        ]),
        words("summary-mono summary-ink-amber", example, { x: -148, y: 60 })
      ])
    ]);
  }

  // The plaintext or ciphertext panel of the encryption machine.
  function panel(title, message, messageClass) {
    return [
      summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: -150, y: -55, width: 300, height: 110, rx: 10, "stroke-width": 2 }),
      words("summary-panel-title summary-middle summary-ink-muted", title, { y: -16 }),
      words(messageClass, message, { y: 32 })
    ];
  }

  // A chip (150 wide, or `width`) holding a password or its hash. `text` may be a string or a list of parts (to mark
  // a change).
  function chip(textClass, text, width) {
    const size = width || 150;
    return [
      summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: -size / 2, y: -26, width: size, height: 52, rx: 8, "stroke-width": 2 }),
      summaryNode("text", { class: textClass, y: 8 }, text)
    ];
  }

  // One salted row: a random salt + the password "pancake" → its hash. `times` are when the salt, the password, the
  // arrow, its head and the hash come in.
  function saltRow(wideX, wideY, tallX, tallY, salt, hash, times) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": times[0] }, [
        summaryNode("rect", { class: "summary-fill-code summary-stroke-pink", x: 0, y: -26, width: 100, height: 52, rx: 8, "stroke-width": 2 }),
        words("summary-mono summary-middle summary-ink-pink", salt, { x: 50, y: 8 })
      ]),
      fade(times[1], undefined, [
        words("summary-status summary-middle", "+", { x: 120, y: 10 }),
        summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: 140, y: -26, width: 140, height: 52, rx: 8, "stroke-width": 2 }),
        words("summary-mono summary-middle", "pancake", { x: 210, y: 8 })
      ]),
      summaryNode("path", { class: "summary-draw summary-stroke-accent", d: "M286 0H322", fill: "none", "stroke-width": 3, "stroke-linecap": "round", "data-at": times[2], "data-dur": 0.3, "data-len": 36 }),
      summaryNode("path", { class: "summary-fade summary-stroke-accent", d: "M312 -9L324 0L312 9", fill: "none", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", "data-in": times[3] }),
      summaryNode("g", { class: "summary-pop", "data-in": times[4] }, [
        summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: 330, y: -26, width: 170, height: 52, rx: 8, "stroke-width": 2 }),
        words("summary-mono summary-middle summary-ink-amber", hash, { x: 415, y: 8 })
      ])
    ]);
  }

  // A chat phone. Its "Hi!" bubble can come in later (bubbleAt).
  function phone(bubbleAt) {
    const bubble = [
      summaryNode("rect", { class: "summary-fill-key", x: -38, y: -56, width: 76, height: 36, rx: 10 }),
      words("summary-message", "Hi!", { y: -30 })
    ];
    return [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -55, y: -90, width: 110, height: 180, rx: 16, "stroke-width": 3 }),
      summaryNode("rect", { class: "summary-fill-code", x: -45, y: -72, width: 90, height: 144 })
    ].concat(bubbleAt ? [fade(bubbleAt, undefined, bubble)] : bubble);
  }

  // One stop the postcard passes in the opening: a badge with its icon, which a pink eye replaces at `eyeAt` (with a
  // short dashed look line to the postcard going by, drawn in each layout), and its name.
  function lookout(wideX, tallY, icon, name, at, eyeAt) {
    const done = Number((eyeAt + 0.7).toFixed(1));
    return [
      summaryPlace(wideX, 470, 420, tallY, [
        summaryNode("g", { class: "summary-pop", "data-in": at }, [
          summaryNode("circle", { class: "summary-fill-card summary-stroke-border", r: 38, "stroke-width": 2 }),
          fade(0, eyeAt, [summaryIcon(icon, -22, -22, 44, "summary-ic-link")]),
          summaryNode("g", { class: "summary-pop", "data-in": eyeAt }, [summaryIcon("eye", -24, -24, 48, "summary-ic-pink")]),
          words("summary-label summary-middle", name, { y: 70, "data-transcript": "" })
        ])
      ]),
      summaryLine("wide", "M" + wideX + " 430V384", { class: "summary-fade summary-stroke-pink summary-dashed", "data-in": eyeAt, "data-out": done, "stroke-linecap": "butt" }),
      summaryLine("tall", "M380 " + tallY + "H324", { class: "summary-fade summary-stroke-pink summary-dashed", "data-in": eyeAt, "data-out": done, "stroke-linecap": "butt" })
    ];
  }

  // The opening: a postcard with a locker code travels along a route, and at each stop someone reads it (a pink eye).
  // Then a red flash and a shake, and a banner says it was read three times. No pointer and no stamp: the secret is
  // simply read by everyone it passes. Its times count from 0:00; the player fades it out at 6.6.
  function opening(svg) {
    svg.append(
      summaryHeading("Would you send this postcard?", { class: "summary-heading summary-pop", "data-in": 0.9 }),
      summaryShake(3.8, [
        fade(0.2, undefined, [
          summaryLine("wide", "M200 300H1080", { class: "summary-stroke-border summary-dashed", "stroke-linecap": "butt" }),
          summaryLine("tall", "M170 290V600", { class: "summary-stroke-border summary-dashed", "stroke-linecap": "butt" })
        ]),
        summaryNode("g", {}, lookout(420, 330, "encryption-postbox", "Post office", 0.5, 1.9)
          .concat(lookout(640, 450, "encryption-van", "Delivery van", 0.7, 2.5))
          .concat(lookout(860, 570, "encryption-house", "Next door", 0.9, 3))),
        // The postcard, sliding along the route.
        summaryPlace(200, 300, 170, 290, [
          summaryNode("g", { class: "summary-move", "data-at": 1.4, "data-dur": 2.2, "data-move": "880 0 0 310" }, [
            summaryNode("g", { class: "summary-pop", "data-in": 0.2 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -150, y: -80, width: 300, height: 160, rx: 12, "stroke-width": 3 }),
              summaryNode("rect", { class: "summary-stroke-accent", x: 96, y: -64, width: 40, height: 48, rx: 4, fill: "none", "stroke-width": 2 }),
              words("summary-label", "To: Maya", { x: -126, y: -34 }),
              words("summary-mono summary-ink-amber", "Locker code: 4721", { x: -126, y: 40, "data-transcript": "" })
            ])
          ])
        ])
      ]),
      summaryFlash("wrong", 3.8),
      summaryPlace(640, 170, 270, 725, [
        summaryNode("g", { class: "summary-move-in", "data-at": 3.9, "data-dur": 0.5, "data-move": "0 -30 0 20" }, [
          summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: -230, y: -30, width: 460, height: 60, rx: 14, "stroke-width": 2 }),
          words("summary-status summary-middle summary-ink-pink", "Read 3 times on the way", { y: 10 })
        ])
      ], { class: "summary-fade", "data-in": 3.9, "data-transcript": "" })
    );
  }

  return {
    length: 89,
    poster: 12.4, // the end of the opening: encryption, encoding and hashing side by side
    opening: {
      length: 7,
      poster: 2.8, // the postcard halfway along its route, read at two stops
      captions: [
        { at: 0.3, until: 3.8, text: "Your locker code, on a postcard. Would you send it?" },
        { at: 3.8, until: 7.3, text: "Everyone on the way can read it. Encryption scrambles it." }
      ],
      // When each sound plays (js/sound.js), in the opening's own seconds.
      sounds: [
        { at: 0.2, sound: "pop" }, // the postcard 'To: Maya / Locker code: 4721' pops in at the route's start
        { at: 0.5, sound: "pop" }, // the first stop, 'Post office', pops in beside the route (lookout at 0.5)
        { at: 1.4, sound: "whoosh" }, // the postcard starts sliding along the route
        { at: 1.9, sound: "bad" }, // a pink eye replaces the post office icon and a dashed look line reaches the card (eyeAt 1.9)
        { at: 2.5, sound: "bad" }, // a pink eye pops on the delivery van as the card passes (eyeAt 2.5)
        { at: 3, sound: "bad" }, // a pink eye pops on 'Next door' as the card passes (eyeAt 3)
        { at: 3.8, sound: "trap" } // the red flash and shake (summaryFlash and summaryShake at 3.8); the 'Read 3 times on the way' banner follows at 3.9
      ],
      draw: opening
    },
    // After the "How many keys?" half of chapter 2, a new shifted message (not one from the quiz) to judge.
    checkpoint: {
      at: 27.9,
      question: "This message uses a Caesar shift. Could a stranger read it?",
      evidence: "phhw ph dw wkh oleudub",
      options: [{ text: "Yes, in minutes", right: true }, { text: "No, not without the key", right: false }],
      why: "A Caesar shift has only 25 possible keys, so anyone can try them all in minutes: this one is a shift of 3 " +
        "and says 'meet me at the library'. Modern keys have far too many possibilities to try."
    },
    effects: {
      // The Caesar shift is cracked, a look-alike shop with a padlock too, a fake "Support" asks for your code.
      attacks: [22.5, 62.8, 77.6],
      allClear: 84.2, // the friend's phone unlocks the end-to-end message, with nothing red after it
      zooms: [{ at: 37.1, dur: 4, wide: [640, 300, 1.15], tall: [270, 390, 1.03] }] // pancake, Pancake and pancakes hashed
    },
    chapters: [
      { title: "What is encryption?", start: 0 },
      { title: "Encryption or encoding?", start: 12.6 },
      { title: "Hashes and salt", start: 33 },
      { title: "The padlock and key pairs", start: 57.5 },
      { title: "Secret keys and end-to-end", start: 72.3 }
    ],
    captions: [
      { at: 0.3, until: 3.8, text: "Everything you send online passes through places you don't control." },
      { at: 3.8, until: 8.2, text: "Cryptography, the science of secret codes, keeps your data private on the way." },
      { at: 8.2, until: 12.6, text: "Several tools make data look like nonsense, but they do very different jobs." },
      { at: 12.6, until: 16.7, text: "Encryption scrambles plaintext into ciphertext using a method and a secret key." },
      { at: 16.7, until: 19.5, text: "The right key turns it back: that's decryption." },
      { at: 19.5, until: 24.2, text: "A Caesar shift has only 25 keys, so anyone can crack it in minutes." },
      { at: 24.2, until: 28.6, text: "Trying every modern key would take longer than the age of the universe." },
      { at: 28.6, until: 33, text: "Encoding, like Base64, only changes the format: a free tool undoes it instantly." },
      { at: 33, until: 37.1, text: "A hash turns any input into a short fingerprint of fixed length." },
      { at: 37.1, until: 40.9, text: "Same input, same hash. One small change, and it's completely different." },
      { at: 40.9, until: 45.1, text: "It's one-way: you can't un-bake a cake to get the eggs back." },
      { at: 45.1, until: 48.9, text: "Attackers can still hash common passwords and look for a match." },
      { at: 48.9, until: 53.3, text: "A salt is a random value added to each account's password before hashing." },
      { at: 53.3, until: 57.5, text: "A ready-made table of hashes becomes useless: each account is guessed separately." },
      { at: 57.5, until: 60.9, text: "HTTPS encrypts everything between your browser and a website." },
      { at: 60.9, until: 65, text: "But the website reads it all, and scam sites get padlocks too." },
      { at: 65, until: 69.4, text: "Public-key encryption works like a post box: anyone can drop a letter in." },
      { at: 69.4, until: 72.3, text: "But only your private key opens the door." },
      { at: 72.3, until: 76.7, text: "Good methods, like AES, are public: experts spent years trying to break them." },
      { at: 76.7, until: 80.5, text: "Only the keys are secret. Real support staff never need yours." },
      { at: 80.5, until: 84.6, text: "End-to-end encryption locks a message on your phone; only theirs unlocks it." },
      { at: 84.6, text: "It protects what you say, not who you talk to or when." }
    ],

    // When each sound plays (js/sound.js), in the summary's own seconds. The player adds the sounds for
    // effects, the "Your turn" pause, the answer and the end card itself.
    sounds: [
      // 1. What is encryption?
      { at: 1.6, sound: "packet" }, // the amber (unprotected) packet starts its trip past the router, mast and other computers
      { at: 4, sound: "scribble" }, // the orange cryptography bracket draws over the whole trip
      { at: 4.8, sound: "lock" }, // the orange lock badge pops onto the bracket (badge(false, 4.8))
      { at: 5.4, sound: "packet" }, // the orange (protected) packet makes the same trip
      { at: 8.6, sound: "pop" }, // tool card 'Encryption: Keeps secrets' pops (toolCard at 8.6)
      { at: 9.4, sound: "pop" }, // tool card 'Encoding: Changes the format' pops (toolCard at 9.4)
      { at: 10.2, sound: "pop" }, // tool card 'Hashing: One-way fingerprint' pops (toolCard at 10.2)
      // 2. Encryption or encoding?
      { at: 14, sound: "pop" }, // the secret key pops above the Method box
      { at: 15.9, sound: "scramble" }, // the Ciphertext panel 'Lw9#c!Tq2' pops out of the machine
      { at: 16.9, sound: "whoosh" }, // the green decryption arrow draws back from ciphertext to plaintext
      { at: 17.8, sound: "unlock" }, // the decryption arrowhead lands on the plaintext (headAt 17.8), with 'Decryption' shown from 17.6
      { at: 20.1, sound: "tick" }, // Caesar key 1 of 25 lights red (rect data-in 20.10)
      { at: 20.58, sound: "tick" }, // Caesar key 7 lights
      { at: 21.06, sound: "tick" }, // Caesar key 13 lights
      { at: 21.54, sound: "tick" }, // Caesar key 19 lights
      { at: 22.02, sound: "tick" }, // Caesar key 25, the last, lights (data-in 22.02); the automatic attack follows at 22.5
      { at: 24.6, sound: "whoosh" }, // the modern key's very long track draws across the picture
      { at: 26.1, sound: "clock" }, // the tiny orange sliver tried so far and the still-running clock appear (fade 26.1)
      { at: 26.6, sound: "good" }, // '✓ Too many to try them all' fades in
      { at: 29, sound: "tick" }, // Base64 row 'Hi → SGk=' fades in
      { at: 29.5, sound: "tick" }, // Base64 row 'Hi! → SGkh' fades in
      { at: 30, sound: "tick" }, // Base64 row 'Hey → SGV5' fades in
      { at: 30.6, sound: "unlock" }, // the open lock pops on the Base64 box
      { at: 31, sound: "bad" }, // 'No key needed to undo' fades in, in red
      // 3. Hashes and salt
      { at: 33.8, sound: "pop" }, // the 'pancake' chip fades in beside the hash function (times[0] 33.8)
      { at: 34.8, sound: "scramble" }, // its hash 'a9c1…7da0' pops out (times[3] 34.8)
      { at: 38.3, sound: "scramble" }, // 'Pancake' comes out as a completely different hash '9071…e1cf' (times[3] 38.3, during the automatic zoom from 37.1)
      { at: 39.7, sound: "scramble" }, // 'pancakes' comes out as 'd040…4f99' (times[3] 39.7)
      { at: 41.1, sound: "scribble" }, // the red 'no way back' arrow draws from the hashes to the inputs
      { at: 42.1, sound: "bad" }, // the ✗ pops on the arrow (summary-pop data-in 42.1), 'No key turns it back' from 42.3
      { at: 45.3, sound: "flag" }, // 'Common passwords still get matched: use a long, unusual one' fades in
      { at: 50.8, sound: "scramble" }, // salt 7Qx2 + pancake gives hash 'f116…0f5f' (times[4] 50.8)
      { at: 52.4, sound: "scramble" }, // salt Lm9F + pancake gives a different hash 'bff3…6a06' (times[4] 52.4)
      { at: 52.8, sound: "good" }, // 'Same password, different hashes' fades in, green
      { at: 55, sound: "good" }, // '✓ No match in the table' fades in under the ready-made table
      // 4. The padlock and key pairs
      { at: 59.1, sound: "packet" }, // the first amber packet crosses the encrypted journey
      { at: 61.1, sound: "unlock" }, // the green open lock badge pops at the website (badge(true, 61.1))
      { at: 61.4, sound: "reveal" }, // 'Reads it all' fades in under the website
      { at: 65.8, sound: "swish" }, // the first letter slides into the post box's slot
      { at: 70, sound: "swish" }, // the owner's private key flies to the post box door
      { at: 71.2, sound: "unlock" }, // the door swings open showing the letters inside (fade 71.2)
      // 5. Secret keys and end-to-end
      { at: 74.8, sound: "good" }, // '✓ Tested in the open for years' fades in under AES
      { at: 77, sound: "lock" }, // the lock and 'Share with nobody' appear on 'Your keys: secret' (fade 77.0)
      { at: 78.4, sound: "bad" }, // the ✗ pops on the fake '“Support”: send your code' request
      { at: 78.8, sound: "good" }, // 'Real support never needs it' fades in, green
      { at: 81, sound: "lock" }, // the orange lock badge pops under your phone: the message is locked there (badge(false, 81.0))
      { at: 81.4, sound: "packet" }, // the packet's first leg starts towards the café Wi-Fi
      { at: 82.3, sound: "scramble" }, // the café Wi-Fi sees only 'k#9Qz!'
      { at: 83.4, sound: "scramble" }, // the app's server sees only 'k#9Qz!' too (data-in 83.4); the automatic all-clear at 84.2 marks the friend's phone unlocking
      { at: 85, sound: "unsure" } // 'May know who and when' fades in, muted, under the app's server
    ],

    draw: function (svg) {
      svg.append(
        // The frame: background and name (no chapter marker, so the top right stays clear).
        summaryNode("rect", { class: "summary-fill-bg", width: 1280, height: 720, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-bg", width: 540, height: 960, "data-only": "tall" }),
        summaryPlace(40, 52, 24, 48, [summaryNode("text", { class: "summary-brand" }, "CyberQuest")]),

        // 1. The opening: your data passes through places you don't control, and cryptography keeps it private on the
        // way. Then three tools that all make data look like nonsense, each with a different job.
        fade(0, 12.6, [
          summaryHeading("How encryption keeps secrets", { class: "summary-heading summary-fade", "data-in": 0.2 }),
          fade(0.4, 8.0, [
            summaryLine("wide", "M180 330H1100", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 0.6, "stroke-linecap": "butt" }),
            summaryLine("tall", "M200 274V676", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 0.6, "stroke-linecap": "butt" }),
            // The packets are drawn before the stops, so they slip behind them as they pass.
            fade(1.5, 3.7, [
              summaryPacket(180, 330, 200, 274, "920 0 0 402", { class: "summary-move summary-fill-amber", "data-at": 1.6, "data-dur": 2.0 })
            ]),
            fade(5.3, 7.6, [
              summaryPacket(180, 330, 200, 274, "920 0 0 402", { class: "summary-move summary-fill-accent", "data-at": 5.4, "data-dur": 2.0 })
            ]),
            summaryPlace(130, 330, 200, 230, [summaryIcon("encryption-phone", -40, -40, 80, "summary-ic-link")]),
            summaryPlace(1150, 330, 200, 720, [summaryIcon("encryption-phone", -40, -40, 80, "summary-ic-link")]),
            summaryPlace(420, 330, 200, 355, [summaryNode("g", { class: "summary-pop", "data-in": 0.8 }, stop("encryption-wifi", 50, 56))]),
            summaryPlace(640, 330, 200, 475, [summaryNode("g", { class: "summary-pop", "data-in": 1.1 }, stop("encryption-mast", 50, 56))]),
            summaryPlace(860, 330, 200, 595, [summaryNode("g", { class: "summary-pop", "data-in": 1.4 }, stop("encryption-server", 50, 56))]),
            summaryPlace(420, 416, 270, 364, [words("summary-label summary-anchor-tall-start summary-fade", "Wi-Fi router", { "data-in": 0.9 })]),
            summaryPlace(640, 416, 270, 484, [words("summary-label summary-anchor-tall-start summary-fade", "Phone mast", { "data-in": 1.2 })]),
            summaryPlace(860, 416, 270, 604, [words("summary-label summary-anchor-tall-start summary-fade", "Other computers", { "data-in": 1.5 })]),
            // Cryptography wraps the whole trip: a bracket with a lock on it.
            summaryLine("wide", "M180 262V232H1100V262", { class: "summary-draw summary-stroke-accent", "data-at": 4.0, "data-dur": 1.0, "data-len": 980 }),
            summaryLine("tall", "M140 274H110V676H140", { class: "summary-draw summary-stroke-accent", "data-at": 4.0, "data-dur": 1.0, "data-len": 462 }),
            summaryPlace(640, 232, 110, 475, [badge(false, 4.8)])
          ]),
          toolCard(250, 350, 270, 300, 8.6, "lock", "summary-ic-accent", "Encryption", "Keeps secrets", "Hi → q8#Zr"),
          toolCard(640, 350, 270, 480, 9.4, "lock-open", "summary-ic-muted", "Encoding", "Changes the format", "Hi → SGk="),
          toolCard(1030, 350, 270, 660, 10.2, "fingerprint", "summary-ic-link", "Hashing", "One-way fingerprint", "Hi → 3639…26b8")
        ]),

        // 2. Encryption needs a key: plaintext goes through a method with a secret key and comes out as ciphertext,
        // and the right key turns it back. A Caesar shift's 25 keys are cracked in minutes; a modern key's are too
        // many to try. Then encoding: Base64 only changes the format, with no key needed to undo it.
        fade(12.6, 33, [
          summaryHeading("Encryption needs a key", { class: "summary-heading summary-fade", "data-in": 12.8, "data-out": 28.2, "data-transcript": "" }),
          summaryHeading("Encoding isn't encryption", { class: "summary-heading summary-fade", "data-in": 28.6, "data-transcript": "" }),

          // The encryption machine.
          fade(12.8, 19.2, [
            summaryPlace(200, 300, 270, 250, panel("Plaintext", "meet at 4", "summary-message"), { class: "summary-fade", "data-in": 13.0 }),
            summaryPlace(640, 300, 270, 425, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -110, y: -75, width: 220, height: 150, rx: 16, "stroke-width": 3 }),
              words("summary-panel-title summary-middle", "Method", { y: -8 }),
              words("summary-small summary-middle summary-ink-muted", "(the recipe)", { y: 26 })
            ], { class: "summary-fade", "data-in": 13.4 }),
            summaryPlace(640, 160, 455, 425, [summaryNode("g", { class: "summary-pop", "data-in": 14.0 }, [summaryIcon("key", -28, -28, 56, "summary-ic-accent")])]),
            ...arrow("wide", "M640 176V221", 45, null, 14.3, 0.3, "accent"),
            ...arrow("tall", "M425 425H384", 41, null, 14.3, 0.3, "accent"),
            summaryPlace(684, 169, 455, 485, [words("summary-label summary-anchor-wide-start summary-fade", "Secret key", { "data-in": 14.2 })]),
            ...arrow("wide", "M354 300H526", 172, "M514 289L528 300L514 311", 14.7, 0.4, "accent"),
            ...arrow("tall", "M270 309V344", 35, "M259 334L270 346L281 334", 14.7, 0.4, "accent"),
            ...arrow("wide", "M754 300H926", 172, "M914 289L928 300L914 311", 15.3, 0.4, "accent"),
            ...arrow("tall", "M270 504V539", 35, "M259 529L270 541L281 529", 15.3, 0.4, "accent"),
            summaryPlace(1080, 300, 270, 600, [summaryNode("g", { class: "summary-pop", "data-in": 15.9 }, panel("Ciphertext", "Lw9#c!Tq2", "summary-message summary-ink-amber"))]),
            // Decryption: the right key turns it back.
            ...arrow("wide", "M1080 359V440H200V361", 1040, "M189 372L200 359L211 372", 16.9, 1.0, "correct", 17.8),
            ...arrow("tall", "M270 659V690H60V250H116", 737, "M104 239L118 250L104 261", 16.9, 1.0, "correct", 17.8),
            summaryPlace(640, 478, 270, 725, [words("summary-label summary-bold summary-ink-correct summary-middle summary-fade", "Decryption", { "data-in": 17.6 })])
          ]),

          // How many keys? A Caesar shift's 25 light up fast; a modern key's track is far too long to try.
          fade(19.6, 28.2, [
            summaryPlace(120, 210, 30, 315, [words("summary-node-name summary-fade", "Caesar shift: 25 keys", { "data-in": 19.7 })]),
            // The 25 keys light up one by one: one row when wide, two rows (13 and 12) when tall.
            ...[[0, 13], [13, 25]].map(function ([first, end], row) {
              const squares = [];
              for (let index = first; index < end; index++) {
                squares.push(summaryNode("rect", { class: "summary-fade summary-fill-wrong", x: 24 * (index - first) - 9, y: -9, width: 18, height: 18, rx: 3, "data-in": (20.1 + index * 0.08).toFixed(2) }));
              }
              return summaryPlace(129 + 24 * first, 250, 39, 352 + 24 * row, squares);
            }),
            summaryPlace(760, 260, 30, 435, [words("summary-status summary-ink-wrong summary-fade", "✗ Cracked in minutes", { "data-in": 22.5 })]),
            summaryPlace(120, 380, 30, 520, [words("summary-node-name summary-fade", "Modern key", { "data-in": 24.3 })]),
            summaryLine("wide", "M120 420H1140", { class: "summary-draw summary-stroke-border", "stroke-width": 18, "stroke-linecap": "butt", "data-at": 24.6, "data-dur": 1.4, "data-len": 1020 }),
            summaryLine("tall", "M30 560H460", { class: "summary-draw summary-stroke-border", "stroke-width": 18, "stroke-linecap": "butt", "data-at": 24.6, "data-dur": 1.4, "data-len": 430 }),
            // The sliver tried so far, and the clock still running.
            fade(26.1, undefined, [
              summaryPlace(120, 420, 30, 560, [summaryNode("rect", { class: "summary-fill-accent", x: 0, y: -9, width: 6, height: 18 })]),
              summaryPlace(1180, 420, 490, 560, [summaryIcon("clock", -20, -20, 40, "summary-ic-muted")])
            ]),
            summaryPlace(120, 490, 30, 620, [words("summary-status summary-ink-correct summary-fade", "✓ Too many to try them all", { "data-in": 26.6 })])
          ]),

          // Encoding: Base64 only rewrites the format (the primer's examples), and no key is needed to undo it.
          fade(28.6, undefined, [
            summaryPlace(640, 320, 270, 450, [
              summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: -180, y: -110, width: 360, height: 220, rx: 12, "stroke-width": 2 }),
              words("summary-panel-title summary-ink-muted", "Base64", { x: -150, y: -66 }),
              ...[[-18, "Hi", "SGk=", 29.0], [26, "Hi!", "SGkh", 29.5], [70, "Hey", "SGV5", 30.0]].map(function ([y, input, output, at]) {
                return words("summary-mono summary-fade", columns(input, output, -150, -70, -30), { y: y, "data-in": at });
              }),
              summaryNode("g", { class: "summary-pop", "data-in": 30.6 }, [summaryIcon("lock-open", 70, -32, 64, "summary-ic-muted")])
            ]),
            summaryPlace(640, 490, 270, 620, [words("summary-status summary-middle summary-ink-wrong summary-fade", "No key needed to undo", { "data-in": 31.0, "data-transcript": "" })])
          ])
        ]),

        // 3. Hashes are one-way: pancake, Pancake and pancakes (the primer's examples) give completely different
        // fixed-length hashes, and there is no way back. Then salt: the same password with two random salts gives two
        // different hashes, so a ready-made table of hashes finds no match.
        fade(33, 57.5, [
          summaryHeading("Hashes are one-way", { class: "summary-heading summary-fade", "data-in": 33.2, "data-out": 48.5, "data-transcript": "" }),
          summaryHeading("Salt every hash", { class: "summary-heading summary-fade", "data-in": 48.9, "data-transcript": "" }),

          fade(33.2, 48.5, [
            fade(33.4, undefined, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: 520, y: 200, width: 240, height: 260, rx: 16, "stroke-width": 3, "data-only": "wide" }),
              summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: 195, y: 260, width: 150, height: 260, rx: 16, "stroke-width": 3, "data-only": "tall" }),
              summaryPlace(640, 338, 270, 376, [words("summary-panel-title summary-middle", "Hash function", { "data-wrap": "0 140" })])
            ]),
            ...[
              [250, "summary-mono summary-middle", "pancake", "a9c1…7da0", [33.8, 34.2, 34.5, 34.8]],
              [330, "summary-mono summary-middle", [summaryNode("tspan", { class: "summary-changed" }, "P"), document.createTextNode("ancake")], "9071…e1cf", [37.4, 37.8, 38.1, 38.3]],
              [410, "summary-mono summary-middle", [document.createTextNode("pancake"), summaryNode("tspan", { class: "summary-changed" }, "s")], "d040…4f99", [38.8, 39.2, 39.5, 39.7]]
            ].flatMap(function ([y, textClass, input, hash, times]) {
              return [
                summaryPlace(200, y, 90, y + 60, chip(textClass, input), { class: "summary-fade", "data-in": times[0] }),
                ...arrow("wide", "M279 " + y + "H516", 237, "M504 " + (y - 11) + "L518 " + y + "L504 " + (y + 11), times[1], 0.3, "accent"),
                ...arrow("wide", "M764 " + y + "H950", 186, "M938 " + (y - 11) + "L952 " + y + "L938 " + (y + 11), times[2], 0.3, "accent"),
                ...arrow("tall", "M169 " + (y + 60) + "H191", 22, null, times[1], 0.3, "accent"),
                ...arrow("tall", "M349 " + (y + 60) + "H371", 22, null, times[2], 0.3, "accent"),
                summaryPlace(1037, y, 451, y + 60, [summaryNode("g", { class: "summary-pop", "data-in": times[3] }, chip("summary-mono summary-middle summary-ink-amber", hash, 160))])
              ];
            }),
            // There is no way back.
            ...arrow("wide", "M1030 440V505H200V440", 960, "M189 451L200 438L211 451", 41.1, 0.9, "wrong", 41.9),
            ...arrow("tall", "M450 500V560H90V500", 480, "M79 511L90 498L101 511", 41.1, 0.9, "wrong", 41.9),
            summaryPlace(640, 505, 270, 560, [summaryNode("g", { class: "summary-pop", "data-in": 42.1 }, [
              summaryNode("circle", { class: "summary-fill-bg", r: 26 }),
              words("summary-cross", "✗", { y: 17 })
            ])]),
            summaryPlace(640, 568, 270, 622, [words("summary-label summary-middle summary-ink-wrong summary-fade", "No key turns it back", { "data-in": 42.3, "data-out": 44.8 })]),
            summaryPlace(640, 568, 270, 622, [words("summary-label summary-middle summary-fade", "Common passwords still get matched: use a long, unusual one", { "data-in": 45.3, "data-wrap": "0 480", "data-transcript": "" })])
          ]),

          // Salt every hash.
          fade(48.9, undefined, [
            summaryPlace(200, 205, 20, 205, [words("summary-label summary-bold summary-ink-pink summary-anchor-tall-start summary-fade", "Random salt", { "data-in": 49.2 })]),
            saltRow(150, 260, 20, 255, "7Qx2", "f116…0f5f", [49.4, 50.0, 50.4, 50.7, 50.8]),
            saltRow(150, 370, 20, 335, "Lm9F", "bff3…6a06", [51.3, 51.7, 52.0, 52.3, 52.4]),
            summaryPlace(400, 440, 270, 410, [words("summary-label summary-middle summary-ink-correct summary-fade", "Same password, different hashes", { "data-in": 52.8, "data-transcript": "" })]),
            summaryPlace(1000, 320, 270, 575, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: -220, y: -120, width: 440, height: 240, rx: 14, "stroke-width": 2 }),
              words("summary-panel-title", "Ready-made table", { x: -196, y: -80 }),
              ...[[-30, "pancake", "a9c1…7da0"], [14, "Pancake", "9071…e1cf"], [58, "pancakes", "d040…4f99"]].map(function ([y, input, hash]) {
                return words("summary-mono", columns(input, hash, -196, -60, -30), { y: y });
              })
            ], { class: "summary-fade", "data-in": 53.5 }),
            summaryPlace(1000, 500, 270, 740, [words("summary-status summary-middle summary-ink-correct summary-fade", "✓ No match in the table", { "data-in": 55.0 })])
          ])
        ]),

        // 4. The padlock protects the journey: packets cross an encrypted tunnel, the café Wi-Fi sees only which site,
        // and the website reads it all (and a look-alike scam site has a padlock too). Then the post box: anyone can
        // post a letter through the slot, but only the owner's key opens the door.
        fade(57.5, 72.3, [
          summaryHeading("The padlock protects the journey", { class: "summary-heading summary-fade", "data-in": 57.7, "data-out": 64.6, "data-transcript": "" }),
          summaryHeading("Public locks, private unlocks", { class: "summary-heading summary-fade", "data-in": 65.0, "data-transcript": "" }),

          fade(57.7, 64.6, [
            summaryPlace(170, 300, 270, 280, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -130, y: -90, width: 260, height: 180, rx: 12, "stroke-width": 3 }),
              summaryNode("rect", { class: "summary-fill-code", x: -114, y: -76, width: 228, height: 40, rx: 8 }),
              summaryIcon("lock", -106, -70, 28, "summary-ic-correct"),
              summaryNode("rect", { class: "summary-fill-key", x: -114, y: -20, width: 228, height: 22 }),
              summaryNode("rect", { class: "summary-fill-key", x: -114, y: 14, width: 180, height: 22 }),
              summaryNode("rect", { class: "summary-fill-key", x: -114, y: 48, width: 200, height: 22 }),
              words("summary-mono summary-fade", "shop.example", { x: -72, y: -48, "data-out": 62.7 }),
              words("summary-mono summary-ink-pink summary-fade", "sh0p.example", { x: -72, y: -48, "data-in": 62.8 })
            ], { class: "summary-fade", "data-in": 57.8 }),
            summaryPlace(1090, 300, 270, 590, stop("encryption-server", 70, 72), { class: "summary-fade", "data-in": 58.0 }),
            summaryPlace(1090, 405, 270, 695, [words("summary-label summary-middle summary-fade", "The website", { "data-in": 58.2 })]),
            ...arrow("wide", "M304 280H1018", 714, null, 58.2, 1.0, "accent"),
            ...arrow("wide", "M304 320H1018", 714, null, 58.2, 1.0, "accent"),
            ...arrow("tall", "M250 374V518", 144, null, 58.2, 1.0, "accent"),
            ...arrow("tall", "M290 374V518", 144, null, 58.2, 1.0, "accent"),
            summaryPlace(660, 262, 310, 440, [words("summary-label summary-bold summary-anchor-tall-start summary-fade", "Encrypted journey", { "data-in": 59.0, "data-wrap": "0 200" })]),
            ...[[59.0, 60.8], [59.5, 61.3], [60.0, 61.8]].map(function ([at, out]) {
              return fade(at, out, [
                summaryPacket(330, 300, 270, 398, "660 0 0 100", { class: "summary-move summary-fill-amber", "data-at": Number((at + 0.1).toFixed(1)), "data-dur": 1.6 })
              ]);
            }),
            // The café Wi-Fi looks in, but sees only which site.
            fade(59.4, undefined, [
              summaryPlace(660, 450, 110, 450, stop("encryption-wifi", 44, 48)),
              summaryPlace(660, 526, 110, 522, [words("summary-label summary-middle", "Café Wi-Fi")])
            ]),
            summaryLine("wide", "M660 404V326", { class: "summary-fade summary-stroke-pink summary-dashed", "data-in": 60.0, "stroke-linecap": "butt" }),
            summaryLine("tall", "M156 450H246", { class: "summary-fade summary-stroke-pink summary-dashed", "data-in": 60.0, "stroke-linecap": "butt" }),
            summaryPlace(660, 562, 105, 556, [words("summary-label summary-ink-amber summary-middle summary-fade", "Sees only which site", { "data-in": 60.4, "data-wrap": "0 150" })]),
            // At the website it is unlocked and read in full.
            summaryPlace(1140, 250, 330, 535, [badge(true, 61.1)]),
            summaryPlace(1090, 445, 270, 735, [words("summary-status summary-middle summary-ink-amber summary-fade", "Reads it all", { "data-in": 61.4 })])
          ]),

          // The post box.
          fade(65.0, undefined, [
            summaryPlace(640, 345, 270, 480, [
              summaryNode("path", { class: "summary-fill-card summary-stroke-accent", d: "M-100 130V-70A100 100 0 0 1 100 -70V130Z", "stroke-width": 3, "stroke-linejoin": "round" }),
              summaryNode("rect", { class: "summary-fill-code", x: -60, y: -86, width: 120, height: 14, rx: 7 }),
              fade(0, 71.1, [
                summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: -70, y: -30, width: 140, height: 130, rx: 8, "stroke-width": 2 }),
                summaryNode("circle", { class: "summary-fill-bg summary-stroke-border", cx: 40, cy: 32, r: 7, "stroke-width": 2 })
              ]),
              // Opened: the door swings open and the letters are inside.
              fade(71.2, undefined, [
                summaryNode("rect", { class: "summary-fill-bg summary-stroke-border", x: -70, y: -30, width: 140, height: 130, "stroke-width": 2 }),
                summaryNode("path", { class: "summary-fill-key summary-stroke-border", d: "M-70 -30L-96 -18V112L-70 100Z", "stroke-width": 2, "stroke-linejoin": "round" }),
                summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -50, y: 10, width: 40, height: 28, rx: 3, "stroke-width": 2 }),
                summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: 0, y: 50, width: 40, height: 28, rx: 3, "stroke-width": 2 })
              ])
            ], { class: "summary-fade", "data-in": 65.1 }),
            fade(65.4, undefined, [
              summaryPlace(220, 250, 70, 280, summaryPerson(64)),
              summaryPlace(220, 370, 70, 390, summaryPerson(64))
            ]),
            summaryPlace(220, 470, 270, 225, [words("summary-label summary-bold summary-middle summary-fade", "Public key: anyone can post", { "data-in": 65.6, "data-transcript": "" })]),
            // Anyone's letters slide in through the slot.
            ...[[250, 280, 65.6, 67.2, "360 16 140 121"], [370, 390, 66.4, 68.0, "360 -104 140 11"]].map(function ([wideY, tallY, at, out, move]) {
              return summaryPlace(280, wideY, 130, tallY, [fade(at, out, [
                summaryNode("g", { class: "summary-move", "data-at": Number((at + 0.2).toFixed(1)), "data-dur": 1.4, "data-move": move }, [
                  summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -22, y: -15, width: 44, height: 30, rx: 3, "stroke-width": 2 }),
                  summaryNode("path", { class: "summary-stroke-link", d: "M-22 -15L0 3L22 -15", fill: "none", "stroke-width": 2, "stroke-linejoin": "round" })
                ])
              ])]);
            }),
            // Only the owner's private key opens the door.
            summaryPlace(1040, 300, 450, 300, summaryPerson(80), { class: "summary-fade", "data-in": 68.4 }),
            summaryPlace(1040, 390, 450, 380, [summaryNode("g", { class: "summary-pop", "data-in": 69.5, "data-out": 71.2 }, [
              summaryNode("g", { class: "summary-move", "data-at": 70.0, "data-dur": 1.0, "data-move": "-381 -13 -161 132" }, [
                summaryIcon("key", -28, -28, 56, "summary-ic-accent")
              ])
            ])]),
            summaryPlace(1040, 470, 270, 660, [words("summary-label summary-bold summary-middle summary-fade", "Private key: only you open it", { "data-in": 69.6, "data-transcript": "" })])
          ])
        ]),

        // 5. Only the keys are secret: the method (AES) is public and tested in the open, but your keys are shared with
        // nobody, and a "Support" request for your code is fake. Then end-to-end: a message is locked on your phone,
        // stays nonsense on the café Wi-Fi and the app's server, and is unlocked only on theirs.
        fade(72.3, undefined, [
          summaryHeading("Only the keys are secret", { class: "summary-heading summary-fade", "data-in": 72.5, "data-out": 80.1, "data-transcript": "" }),
          summaryHeading("End-to-end means only you two", { class: "summary-heading summary-fade", "data-in": 80.5, "data-transcript": "" }),

          fade(72.5, 80.1, [
            // The method is public. Only the title and the tested line go in the transcript.
            summaryPlace(360, 330, 270, 325, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: -220, y: -130, width: 440, height: 260, rx: 14, "stroke-width": 2 }),
              words("summary-panel-title", "How it works: public", { x: -196, y: -90, "data-transcript": "" }),
              words("summary-node-letter", "AES", { y: -34 }),
              ...[[-110, 73.4], [-22, 73.6], [66, 73.8]].map(function ([x, at]) {
                return summaryNode("g", { class: "summary-pop", "data-in": at }, [summaryIcon("eye", x, -14, 44, "summary-ic-link")]);
              }),
              words("summary-label summary-ink-correct summary-fade", "✓ Tested in the open for years", { x: -196, y: 90, "data-in": 74.8, "data-transcript": "" })
            ], { class: "summary-fade", "data-in": 72.6 }),
            // Your keys are secret. The fake "Support" request is never read as teaching, so it isn't in the transcript.
            summaryPlace(920, 330, 270, 605, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: -220, y: -130, width: 440, height: 260, rx: 14, "stroke-width": 2 }),
              summaryNode("g", { "data-transcript": "" }, [
                words("summary-panel-title", "Your keys: secret", { x: -196, y: -90 }),
                fade(77.0, undefined, [
                  summaryIcon("lock", -196, -62, 56, "summary-ic-accent"),
                  words("summary-wish", "Share with nobody", { x: -124, y: -24 })
                ])
              ]),
              summaryNode("g", { class: "summary-pop", "data-in": 77.6 }, [
                summaryNode("rect", { class: "summary-fill-code summary-stroke-pink", x: -196, y: 10, width: 392, height: 56, rx: 12, "stroke-width": 2 }),
                words("summary-label summary-ink-pink", "“Support”: send your code", { x: -180, y: 46 })
              ]),
              summaryNode("g", { class: "summary-pop", "data-in": 78.4 }, [words("summary-cross", "✗", { x: 172, y: 56 })]),
              words("summary-label summary-ink-correct summary-fade", "Real support never needs it", { x: -196, y: 108, "data-in": 78.8, "data-transcript": "" })
            ], { class: "summary-fade", "data-in": 76.8 })
          ]),

          // End-to-end: the chat route.
          fade(80.5, undefined, [
            fade(80.8, undefined, [
              summaryLine("wide", "M205 330H1075", { class: "summary-stroke-border summary-dashed", "stroke-linecap": "butt" }),
              summaryLine("tall", "M135 290H270V650H405", { class: "summary-stroke-border summary-dashed", "stroke-linecap": "butt" })
            ]),
            // The packet runs in three legs and is drawn before the stops, so it passes behind them.
            fade(81.3, 84.3, [
              summaryPlace(215, 330, 145, 290, [
                summaryNode("g", { class: "summary-move", "data-at": 81.4, "data-dur": 0.9, "data-move": "265 0 125 0" }, [
                  summaryNode("g", { class: "summary-move", "data-at": 82.4, "data-dur": 1.0, "data-move": "320 0 0 360" }, [
                    summaryNode("g", { class: "summary-move", "data-at": 83.5, "data-dur": 0.7, "data-move": "265 0 125 0" }, [
                      summaryNode("rect", { class: "summary-fill-amber", x: -10, y: -10, width: 20, height: 20, rx: 4 })
                    ])
                  ])
                ])
              ])
            ]),
            fade(80.6, undefined, [
              summaryPlace(150, 330, 80, 290, phone()),
              summaryPlace(1130, 330, 460, 650, phone(84.4))
            ]),
            fade(80.8, undefined, [
              summaryPlace(480, 330, 270, 290, stop("encryption-wifi", 50, 56)),
              summaryPlace(800, 330, 270, 650, stop("encryption-server", 50, 56))
            ]),
            fade(80.9, undefined, [
              summaryPlace(480, 416, 335, 298, [words("summary-label summary-anchor-tall-start", "Café Wi-Fi")]),
              summaryPlace(800, 416, 115, 640, [words("summary-label summary-middle", "App's server")])
            ]),
            summaryPlace(150, 452, 80, 410, [badge(false, 81.0)]),
            summaryPlace(480, 262, 335, 334, [words("summary-mono summary-ink-amber summary-anchor-tall-start summary-fade", "k#9Qz!", { "data-in": 82.3 })]),
            summaryPlace(800, 262, 115, 600, [words("summary-mono summary-ink-amber summary-middle summary-fade", "k#9Qz!", { "data-in": 83.4 })]),
            summaryPlace(1130, 452, 460, 530, [badge(true, 84.2)]),
            summaryPlace(800, 452, 115, 672, [words("summary-label summary-middle summary-ink-muted summary-fade", "May know who and when", { "data-in": 85.0, "data-wrap": "0 190" })])
          ])
        ])
      );
    }
  };
})();
