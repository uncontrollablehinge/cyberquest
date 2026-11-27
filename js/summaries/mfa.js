// Lock It Twice's animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (door, lock, chip, prompt, site window, pill) live inside it, so they don't add names to the
// shared scope. Its own icons are named "mfa-<icon>".

// A phone with a speaker slot and a home bar.
SUMMARY_ICONS["mfa-phone"] = [["rect", { x: 6.5, y: 2.5, width: 11, height: 19, rx: 2.5 }], ["path", { d: "M10.5 5.5h3M11 18.5h2" }]];
// A login box with four dots (only on the "Something you know" card).
SUMMARY_ICONS["mfa-password"] = [["rect", { x: 2.5, y: 7, width: 19, height: 10, rx: 2.5 }], ["path", { d: "M7 12h.01M10.5 12h.01M14 12h.01M17.5 12h.01", "stroke-width": 2.6 }]];
// A SIM card with a clipped corner and a chip.
SUMMARY_ICONS["mfa-sim"] = [["path", { d: "M7 3h7l4 4v14H7z" }], ["rect", { x: 9.5, y: 11, width: 6, height: 7, rx: 1 }], ["path", { d: "M9.5 14.5h6" }]];

// Multi-factor authentication: a password alone can be stolen, so a second, different kind of proof keeps a thief
// out. The kinds of factor, keeping the second lock shut (alerts, prompts you didn't start, codes you never share),
// the strongest locks (an authenticator app, a passkey), and backup codes for a lost phone. It opens with a leaked
// game password being typed in by someone we can't see ("Would your password alone keep them out?"), then pulls back
// to show a stranger, and pauses after the kinds of proof to ask whether a password and a PIN are two kinds
// (spdd/storyboards/mfa-engage.json).
SUMMARIES.mfa = (function () {
  // A door with two lock spots, drawn from its top-left corner (the frame sticks out 14 all round).
  // `inset` adds the door's long panel; `children` are the locks and rings, placed on the door's own grid.
  function door(wideX, wideY, tallX, tallY, inset, children, attributes) {
    const parts = [
      summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: -14, y: -14, width: 248, height: 368, rx: 8, "stroke-width": 2 }),
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 220, height: 340, rx: 4, "stroke-width": 3 })
    ];
    if (inset) {
      parts.push(summaryNode("rect", { class: "summary-stroke-border", x: 24, y: 24, width: 100, height: 292, rx: 4, fill: "none", "stroke-width": 2 }));
    }
    return summaryPlace(wideX, wideY, tallX, tallY, parts.concat(children), attributes);
  }

  // A round lock on the door at height `cy` (120 for the first lock, 220 for the second), popping in at `at`
  // (or there with the door when `at` is null).
  function lock(cy, stroke, icon, iconColour, at, out) {
    const timing = at === null ? {} : { class: "summary-pop", "data-in": at };
    if (out) {
      timing["data-out"] = out;
    }
    return summaryNode("g", timing, [
      summaryNode("circle", { class: "summary-fill-bg " + stroke, cx: 172, cy: cy, r: 30, "stroke-width": 2 }),
      summaryIcon(icon, 154, cy - 18, 36, iconColour)
    ]);
  }

  // A ring around a lock: green when it holds, pink when it's in trouble.
  function ring(cy, stroke, at, out) {
    const attributes = { class: "summary-fade " + stroke, cx: 172, cy: cy, r: 40, fill: "none", "stroke-width": 3, "data-in": at };
    if (out) {
      attributes["data-out"] = out;
    }
    return summaryNode("circle", attributes);
  }

  // One of the three kinds of proof, as a card 450 wide. Its words go in the transcript.
  function factor(wideY, tallY, at, icon, name, example) {
    const words = example
      ? [
        summaryNode("text", { class: "summary-wish summary-bold", x: 98, y: 40 }, name),
        summaryNode("text", { class: "summary-label summary-ink-muted", x: 98, y: 74 }, example)
      ]
      : [summaryNode("text", { class: "summary-wish summary-bold", x: 98, y: 57 }, name)];
    return summaryPlace(60, wideY, 45, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at, "data-transcript": "" }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 450, height: 96, rx: 14, "stroke-width": 2 }),
        summaryNode("circle", { class: "summary-fill-bg summary-stroke-accent", cx: 50, cy: 48, r: 30, "stroke-width": 2 }),
        summaryIcon(icon, 32, 30, 36, "summary-ic-link")
      ].concat(words))
    ]);
  }

  // An orange outline that lights up the factor card being named.
  function highlight(wideY, tallY, at) {
    return summaryPlace(60, wideY, 45, tallY, [
      summaryNode("rect", { class: "summary-fade summary-stroke-accent", width: 450, height: 96, rx: 14, fill: "none", "stroke-width": 3, "data-in": at, "data-out": 26 })
    ]);
  }

  // A proof chip in the comparison: an icon and a word, popping in (and out) on its own.
  function chip(wideX, wideY, tallX, tallY, icon, words, at, out) {
    const timing = { class: "summary-pop", "data-in": at };
    if (out) {
      timing["data-out"] = out;
    }
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", timing, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -135, y: -28, width: 270, height: 56, rx: 12, "stroke-width": 2 }),
        summaryIcon(icon, -123, -16, 32, "summary-ic-link"),
        summaryNode("text", { class: "summary-label", x: -80, y: 8 }, words)
      ])
    ]);
  }

  // One "Was this you?" push prompt on the phone's screen, the nth in a pile (each 16 lower than the one before).
  // Each card is opaque, so the earlier ones show as stacked edges; a card's words fade as the next one covers them.
  function prompt(index, at, coveredAt) {
    const words = { class: "summary-fade" };
    if (coveredAt) {
      words["data-out"] = coveredAt;
    }
    return summaryNode("g", { transform: "translate(0 " + index * 16 + ")" }, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: 27, y: 64, width: 266, height: 150, rx: 12, "stroke-width": 2 }),
        summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: 45, y: 140, width: 105, height: 48, rx: 10, "stroke-width": 2 }),
        summaryNode("rect", { class: "summary-fill-key summary-stroke-accent", x: 166, y: 140, width: 111, height: 48, rx: 10, "stroke-width": 2 }),
        summaryNode("g", words, [
          summaryNode("text", { class: "summary-status", x: 45, y: 104 }, "Was this you?"),
          summaryNode("text", { class: "summary-label summary-middle", x: 97.5, y: 172 }, "Deny"),
          summaryNode("text", { class: "summary-label summary-middle", x: 221.5, y: 172 }, "Approve")
        ])
      ])
    ]);
  }

  // A short line of advice beside (wide) or under (tall) the phone, on row 1 or 2. Its words go in the transcript.
  function advice(row, ink, words, at, out) {
    const attributes = { class: "summary-status summary-fade " + ink, "data-in": at, "data-transcript": "" };
    if (out) {
      attributes["data-out"] = out;
    }
    return summaryPlace(540, row === 1 ? 330 : 380, 30, row === 1 ? 694 : 734, [summaryNode("text", attributes, words)]);
  }

  // A web page window, 246 x 170, with its address in the bar, its name, and what it gets (added later).
  function site(wideX, wideY, tallX, tallY, stroke, ink, address, name, result) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("rect", { class: "summary-fill-card " + stroke, width: 246, height: 170, rx: 12, "stroke-width": 2 }),
      summaryNode("rect", { class: "summary-fill-key", x: 2, y: 2, width: 242, height: 42, rx: 10 }),
      summaryNode("text", { class: "summary-mono summary-middle", x: 123, y: 30 }, address),
      summaryNode("text", { class: "summary-status summary-middle " + ink, x: 123, y: 94 }, name),
      result
    ], { class: "summary-fade", "data-in": 65.2 });
  }

  // A text code on its way, as a pill that slides from the phone company to a phone.
  function textCode(at, out, moveAt, move) {
    const timing = { class: "summary-fade", "data-in": at };
    if (out) {
      timing["data-out"] = out;
    }
    return summaryPlace(640, 235, 270, 330, [
      summaryNode("g", timing, [
        summaryNode("g", { class: "summary-move", "data-at": moveAt, "data-dur": 0.9, "data-move": move }, [
          summaryNode("rect", { class: "summary-fill-code summary-stroke-accent", x: -105, y: -26, width: 210, height: 52, rx: 26, "stroke-width": 2 }),
          summaryNode("text", { class: "summary-mono summary-middle summary-ink-amber", y: 8 }, "Code: 104662")
        ])
      ])
    ]);
  }

  // A passkey chip that slides from your phone to a site's dock.
  function passkey(at, out, moveAt, move) {
    const timing = { class: "summary-fade", "data-in": at };
    if (out) {
      timing["data-out"] = out;
    }
    return summaryPlace(420, 335, 270, 365, [
      summaryNode("g", timing, [
        summaryNode("g", { class: "summary-move", "data-at": moveAt, "data-dur": 0.6, "data-move": move }, [
          summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -100, y: -26, width: 200, height: 52, rx: 26, "stroke-width": 2 }),
          summaryIcon("key", -88, -16, 32, "summary-ic-accent"),
          summaryNode("text", { class: "summary-wish", x: -46, y: 9 }, "Passkey")
        ])
      ])
    ]);
  }

  // A drawn line inside a group (both layouts), drawn from start to end at `at`.
  function stroke(d, colour, width, length, at, dur) {
    return summaryNode("path", {
      class: "summary-draw " + colour, d: d, fill: "none", "stroke-width": width, "stroke-linecap": "round",
      "data-len": length, "data-at": at, "data-dur": dur
    });
  }

  // The opening: a game's login window, the leaked password typed in dot by dot as the camera pushes in, then Log in
  // works, the camera pulls back and shows who was typing: a stranger (a red flash, a shake and a "Not you!" tag).
  // Its times count from 0:00; the player fades it out at 7.1.
  function opening(svg) {
    // Two dots of the password, typed at `at`.
    const dots = function (index, at) {
      return summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("circle", { class: "summary-fill-amber", cx: -168 + index * 40, cy: 38, r: 7 }),
        summaryNode("circle", { class: "summary-fill-amber", cx: -148 + index * 40, cy: 38, r: 7 })
      ]);
    };
    const login = [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -220, y: -140, width: 440, height: 280, rx: 16, "stroke-width": 3 }),
      summaryNode("rect", { class: "summary-fill-key", x: -218, y: -138, width: 436, height: 50, rx: 14 }),
      summaryNode("text", { class: "summary-status summary-fade", x: -196, y: -103, "data-out": 4.0 }, "Novaplay"),
      // The username and the password boxes: their grey hints go as they fill.
      summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: -190, y: -72, width: 380, height: 52, rx: 8, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-label summary-ink-muted summary-fade", x: -174, y: -38, "data-out": 1.2 }, "Username"),
      summaryNode("text", { class: "summary-mono summary-fade", x: -174, y: -38, "data-in": 1.4 }, "sky_runner"),
      summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: -190, y: 12, width: 380, height: 52, rx: 8, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-label summary-ink-muted summary-fade", x: -174, y: 46, "data-out": 1.8 }, "Password"),
      dots(0, 2.0), dots(1, 2.4), dots(2, 2.8), dots(3, 3.2),
      summaryNode("rect", { class: "summary-fill-accent", x: -90, y: 78, width: 180, height: 50, rx: 12 }),
      summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-on-accent", y: 111 }, "Log in"),
      // The press: a ring round Log in.
      summaryNode("g", { class: "summary-pop", "data-in": 3.6 }, [
        summaryNode("rect", { class: "summary-stroke-link", x: -102, y: 66, width: 204, height: 74, rx: 18, fill: "none", "stroke-width": 4 })
      ]),
      // It works: a welcome takes over the window's top bar (its name fades under it).
      summaryNode("g", { class: "summary-pop", "data-in": 4.0 }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-correct", x: -212, y: -134, width: 424, height: 44, rx: 12, "stroke-width": 2 }),
        summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-correct", y: -103 }, "Welcome back, sky_runner!")
      ])
    ];
    // Who was typing, beside the window (under it in the tall layout), with a pink tag.
    const stranger = summaryPlace(960, 330, 270, 650, [
      summaryNode("g", { class: "summary-pop", "data-in": 4.0 }, [summaryIcon("person", -40, -60, 80, "summary-ic-pink")]),
      summaryNode("g", { class: "summary-pop", "data-in": 4.4, "data-transcript": "" }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: -80, y: 54, width: 160, height: 48, rx: 24, "stroke-width": 2 }),
        summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-pink", y: 86 }, "Not you!")
      ])
    ]);
    svg.append(
      summaryHeading("Would your password alone keep them out?", { class: "summary-heading summary-pop", "data-in": 0.9 }),
      summaryShake(4.0, [
        summaryZoom(1.3, 3.2, [520, 330, 1.2], [270, 400, 1.1], [
          summaryPlace(520, 330, 270, 400, [summaryNode("g", { class: "summary-pop", "data-in": 0.2 }, login)])
        ]),
        stranger
      ]),
      summaryFlash("wrong", 4.0)
    );
  }

  return {
    length: 88,
    poster: 17.9, // the end of the opening: the password lock hangs open, the second lock holds, the thief is stuck
    opening: {
      length: 7.5,
      poster: 3.0, // three steps of the password typed, the question asked
      captions: [
        { at: 0.3, until: 4.0, text: "Your game password leaked. Would it alone keep a stranger out?" },
        { at: 4.0, until: 7.8, text: "With a password alone, they're in. A second lock stops that." }
      ],
      // When each sound plays (js/sound.js), in the opening's own seconds.
      sounds: [
        { at: 0.2, sound: "pop" }, // the Novaplay login window pops in
        { at: 2, sound: "typing" }, // first two password dots pop into the box (dots(0, 2.0)), typed by someone unseen
        { at: 2.4, sound: "typing" }, // next two dots (dots(1, 2.4))
        { at: 2.8, sound: "typing" }, // next two dots (dots(2, 2.8))
        { at: 3.2, sound: "typing" }, // last two dots (dots(3, 3.2)): the leaked password is in
        { at: 3.6, sound: "click" }, // press ring pops round the orange Log in key
        { at: 4, sound: "trap" } // it works: 'Welcome back, sky_runner!' pops, the stranger pops in beside the window, summaryShake(4.0) and summaryFlash('wrong', 4.0)
      ],
      draw: opening
    },
    // After the kinds of proof in chapter 2, a new pair (not one from the quiz): a password, then a PIN.
    checkpoint: {
      at: 30.6,
      question: "Is this really two kinds of proof?",
      evidence: "Log in: your password, then a 4-digit PIN",
      options: [{ text: "Yes: two different secrets", right: false }, { text: "No: both are things you know", right: true }],
      why: "A password and a PIN are both something you know, so they can be stolen the same way. " +
        "A real second lock is a different kind, like your phone or your fingerprint."
    },
    effects: {
      attacks: [10.3, 59.4, 67.8], // the thief's copy opens the only lock; the SIM swap; your code passed on
      allClear: 80.8, // "You're back in" with a backup code
      zooms: [{ at: 43.6, dur: 8.2, wide: [300, 82, 1.15], tall: [270, 106, 1.05] }] // the pile of prompts and "Deny it"
    },
    chapters: [
      { title: "Why isn't a password enough?", start: 0 },
      { title: "Two different kinds of proof", start: 18.2 },
      { title: "Keep the second lock shut", start: 35.2 },
      { title: "The strongest locks", start: 56.2 },
      { title: "Plan for a lost phone", start: 73.8 }
    ],
    captions: [
      { at: 0.3, until: 4.3, text: "For years, a password was the only way to prove it's you." },
      { at: 4.3, until: 8.3, text: "But passwords get out: hacked sites, fake login pages, reused passwords." },
      { at: 8.3, until: 11.2, text: "A thief with your password walks straight in." },
      { at: 11.2, until: 15.2, text: "Add a second lock, and the thief is stuck at the door." },
      { at: 15.2, until: 18.2, text: "That's multi-factor authentication, or MFA." },
      { at: 18.2, until: 22.9, text: "Each kind of proof is a factor, and MFA asks for two different kinds." },
      { at: 22.9, until: 26.1, text: "Something you know, something you have, something you are." },
      { at: 26.1, until: 30.8, text: "A second password isn't a second lock: it can be stolen the same way." },
      { at: 30.8, until: 35.2, text: "Turn MFA on, starting with your email: it can reset your other accounts." },
      { at: 35.2, until: 39.2, text: "A sign-in alert you weren't expecting can mean your password has leaked." },
      { at: 39.2, until: 43.6, text: "Change it from the real app, not from a link in the alert." },
      { at: 43.6, until: 47.6, text: "Prompts again and again, hoping you'll tap Approve? That's MFA fatigue." },
      { at: 47.6, until: 52, text: "Deny any prompt you didn't start: it usually means your password is out." },
      { at: 52, until: 56.2, text: "Never share a one-time code, even with someone claiming to be support." },
      { at: 56.2, until: 61, text: "SIM swapping moves your number to a scammer's phone, text codes and all." },
      { at: 61, until: 65, text: "An authenticator app makes its codes on your phone: nothing to redirect." },
      { at: 65, until: 69.4, text: "Codes can be typed into fake sites; a passkey has nothing to type." },
      { at: 69.4, until: 73.8, text: "A passkey only works on the real site, so a look-alike gets nothing." },
      { at: 73.8, until: 78.2, text: "Phones get lost or broken, and your second lock can go with them." },
      { at: 78.2, until: 82.6, text: "Backup codes are one-time codes that can each stand in for your phone." },
      { at: 82.6, text: "Keep them safe like passwords, somewhere you can reach without your phone." }
    ],

    // When each sound plays (js/sound.js), in the summary's own seconds. The player adds the sounds for
    // effects, the "Your turn" pause, the answer and the end card itself.
    sounds: [
      // 1. Why isn't a password enough?
      { at: 1.2, sound: "pop" }, // 'Your password' key chip pops in
      { at: 4.8, sound: "flag" }, // red-edged 'Hacked site' card pops in
      { at: 5.8, sound: "flag" }, // red-edged 'Fake login page' card pops in
      { at: 6.8, sound: "flag" }, // red-edged 'Reused password' card pops in
      { at: 9.2, sound: "swish" }, // the thief's pink key copy slides into the door's only lock
      { at: 11.6, sound: "lock" }, // the green second lock pops onto the door (lock(220, ..., 11.6))
      { at: 13, sound: "good" }, // green ring fades in round the second lock: it holds (ring(220, ..., 13))
      { at: 13.2, sound: "stop" }, // '✗ Stuck' fades in under the thief
      { at: 15.4, sound: "pop" }, // 'Multi-factor authentication (MFA)' name fades in
      // 2. Two different kinds of proof
      { at: 21.6, sound: "good" }, // '✓ Two different kinds' appears under the Password + Your phone chips
      { at: 23, sound: "clue", step: 0 }, // orange outline lights the 'Something you know' card (highlight at 23)
      { at: 24, sound: "clue", step: 1 }, // orange outline lights the 'Something you have' card (highlight at 24)
      { at: 25, sound: "clue", step: 2 }, // orange outline lights the 'Something you are' card (highlight at 25)
      { at: 27, sound: "bad" }, // '✗ Same kind' appears under Password + Second password
      { at: 32, sound: "click" }, // the email settings' 2-step verification switch knob slides across
      { at: 32.5, sound: "good" }, // the switch turns green and 'On' fades in (fill 32.3, 'On' data-in 32.5)
      // 3. Keep the second lock shut
      { at: 35.6, sound: "arrive" }, // the Orbitly sign-in alert appears on the phone
      { at: 36.6, sound: "good" }, // '✓ Act on it' advice fades in (advice data-in 36.6)
      { at: 39.8, sound: "scribble" }, // a red line strikes through 'Tap here to fix' (stroke data-at 39.8, dur 0.4), just after '✗ Not a link in the alert' at 39.6
      { at: 40.6, sound: "good" }, // '✓ Open the real app yourself' fades in (advice data-in 40.6)
      { at: 44.5, sound: "arrive" }, // the second 'Was this you?' prompt pops onto the pile (prompt(1, 44.5)); the first, at 43.9, sits under the automatic zoom whoosh at 43.6
      { at: 45.1, sound: "arrive" }, // the third prompt pops onto the pile (prompt(2, 45.1))
      { at: 45.7, sound: "arrive" }, // the fourth prompt pops onto the pile (prompt(3, 45.7))
      { at: 46.4, sound: "reveal" }, // the trick is named: 'MFA fatigue' fades in in pink (advice data-in 46.4), after '4 prompts in a row' at 46.2
      { at: 48, sound: "click" }, // a green press ring appears round the Deny key (rect data-in 48)
      { at: 48.4, sound: "good" }, // '✓ Didn't start it? Deny it.' fades in (advice data-in 48.4)
      { at: 52.2, sound: "arrive" }, // the 'Orbitly: your code 730 158' message pops onto the phone
      { at: 52.8, sound: "flag" }, // the pink 'Hi, it's support! What's that code?' bubble pops in
      { at: 53.4, sound: "stop" }, // '✗ Never share a code' fades in (advice data-in 53.4)
      { at: 54.4, sound: "good" }, // '✓ Only you should type it' fades in (advice data-in 54.4)
      // 4. The strongest locks
      { at: 57, sound: "swish" }, // the 'Code: 104662' text pill slides from the phone company to your phone (textCode move data-at 57, dur 0.9)
      { at: 58.6, sound: "whoosh" }, // the 'Your number' SIM pill slides across to the scammer's phone (summary-move data-at 58.6, dur 1); the SIM swap attack sounds automatically at 59.4
      { at: 60.1, sound: "swish" }, // the next text code now slides to the scammer's phone (textCode move data-at 60.1)
      { at: 61.2, sound: "pop" }, // the green 'Authenticator app 264 087' card pops in
      { at: 62.2, sound: "good" }, // '✓ Nothing to redirect' fades in
      { at: 65.8, sound: "swish" }, // the typed code '730 158' slides to the fake site orb1tly.example
      { at: 67, sound: "swish" }, // the fake site passes the code on, sliding it to the real site (summary-move data-at 67, dur 0.8); the attack sounds automatically at 67.8
      { at: 69.5, sound: "swish" }, // the passkey chip slides toward the fake site (passkey move data-at 69.5, dur 0.6)
      { at: 70.2, sound: "stop" }, // 'Gets nothing' appears under the fake site
      { at: 71, sound: "swish" }, // a passkey chip slides to the real site (passkey move data-at 71, dur 0.6)
      { at: 71.8, sound: "good" }, // 'Has public half' and '✓ Only works on the real site' fade in
      // 5. Plan for a lost phone
      { at: 74.2, sound: "lock" }, // the phone lock pops onto the door as the second lock (lock(220, ..., 74.2))
      { at: 75.4, sound: "crack" }, // a red crack draws across the phone (stroke data-at 75.4, dur 0.4), then 'Lost or broken' at 75.8
      { at: 76.8, sound: "stop" }, // '✗ Locked out' fades in (data-in 76.8), with the pink ring on the second lock from 76.4
      { at: 78.4, sound: "pop" }, // the 'Backup codes' sheet fades in
      { at: 79.4, sound: "swish" }, // backup code '4821 7730' slides from the sheet to the second lock (summary-move data-at 79.4, dur 1); the lock opens at 80.5 under the automatic all-clear at 80.8
      { at: 82.8, sound: "pop" }, // 'Printed, kept at home' fades in
      { at: 83.4, sound: "good" } // 'Treat it like a password' fades in
    ],

    draw: function (svg) {
      svg.append(
        // The frame: background and name.
        summaryNode("rect", { class: "summary-fill-bg", width: 1280, height: 720, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-bg", width: 540, height: 960, "data-only": "tall" }),
        summaryPlace(40, 52, 24, 48, [summaryNode("text", { class: "summary-brand" }, "CyberQuest")]),

        // 1. The opening: passwords leak, a thief's copy opens the only lock, then a second lock leaves them stuck.
        summaryNode("g", { class: "summary-fade", "data-in": 0, "data-out": 18.2 }, [
          summaryHeading("Why isn't a password enough?", { class: "summary-heading summary-fade", "data-in": 0.2, "data-out": 11 }),
          summaryHeading("Lock it twice", { class: "summary-heading summary-fade", "data-in": 11.2 }),
          summaryPlace(250, 175, 270, 224, [
            summaryNode("g", { class: "summary-pop", "data-in": 1.2 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -150, y: -32, width: 300, height: 64, rx: 14, "stroke-width": 2 }),
              summaryIcon("key", -130, -20, 40, "summary-ic-link"),
              summaryNode("text", { class: "summary-wish", x: -78, y: 9 }, "Your password")
            ])
          ]),
          // How passwords get out.
          summaryNode("g", {}, [[270, 330, 4.8, "Hacked site"], [330, 390, 5.8, "Fake login page"], [390, 450, 6.8, "Reused password"]].map(function ([wideY, tallY, at, words]) {
            return summaryPlace(250, wideY, 140, tallY, [
              summaryNode("g", { class: "summary-pop", "data-in": at, "data-out": 8 }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-wrong", x: -120, y: -25, width: 240, height: 50, rx: 10, "stroke-width": 2 }),
                summaryNode("text", { class: "summary-label summary-middle", y: 8 }, words)
              ])
            ]);
          })),
          // The door: the password lock, then a second lock that holds.
          door(850, 150, 290, 300, true, [
            lock(120, "summary-stroke-accent", "lock", "summary-ic-accent", 1, 10.3),
            lock(120, "summary-stroke-pink", "lock-open", "summary-ic-pink", 10.3),
            lock(220, "summary-stroke-correct", "lock", "summary-ic-correct", 11.6),
            ring(220, "summary-stroke-correct", 13)
          ], { class: "summary-fade", "data-in": 0.4 }),
          // The thief, and their copy of your password sliding into the first lock.
          summaryPlace(560, 330, 140, 400, [
            summaryIcon("person", -40, -60, 80, "summary-ic-pink"),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-pink", y: 58 }, "Thief")
          ], { class: "summary-fade", "data-in": 8.4 }),
          summaryPlace(618, 318, 198, 388, [
            summaryNode("g", { class: "summary-pop", "data-in": 8.8 }, [
              summaryNode("g", { class: "summary-move", "data-at": 9.2, "data-dur": 1, "data-move": "350 -48 210 32" }, [
                summaryIcon("key", -22, -22, 44, "summary-ic-pink")
              ])
            ])
          ]),
          summaryPlace(560, 440, 140, 505, [summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", "data-in": 10.4, "data-out": 11.4 }, "Thief gets in!")]),
          summaryPlace(560, 440, 140, 505, [summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", "data-in": 13.2 }, "✗ Stuck")]),
          summaryPlace(960, 552, 270, 700, [
            summaryNode("text", { class: "summary-node-name summary-middle summary-fade", "data-in": 15.4, "data-wrap": "0 480", "data-transcript": "" }, "Multi-factor authentication (MFA)")
          ])
        ]),

        // 2. The three kinds of proof, a pair that mixes kinds and one that doesn't, then switching MFA on.
        summaryNode("g", { class: "summary-fade", "data-in": 18.2, "data-out": 35.2 }, [
          summaryHeading("Two different kinds of proof"),
          factor(140, 200, 18.6, "mfa-password", "Something you know", "a password or a PIN"),
          factor(252, 312, 19, "mfa-phone", "Something you have", "your phone or a bank card"),
          factor(364, 424, 19.4, "person", "Something you are"),
          highlight(140, 200, 23),
          highlight(252, 312, 24),
          highlight(364, 424, 25),
          summaryNode("g", { class: "summary-fade", "data-in": 20.3, "data-out": 30.6 }, [
            chip(720, 260, 270, 572, "key", "Password", 20.4),
            summaryPlace(900, 272, 270, 634, [summaryNode("text", { class: "summary-status summary-middle summary-fade", "data-in": 20.7 }, "+")]),
            chip(1080, 260, 270, 678, "mfa-phone", "Your phone", 21, 26),
            summaryPlace(900, 350, 270, 750, [
              summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", "data-in": 21.6, "data-out": 26, "data-transcript": "", "data-words": "Password + your phone: ✓ Two different kinds" }, "✓ Two different kinds")
            ]),
            chip(1080, 260, 270, 678, "key", "Second password", 26.3),
            summaryPlace(900, 350, 270, 750, [
              summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", "data-in": 27, "data-transcript": "", "data-words": "Password + second password: ✗ Same kind" }, "✗ Same kind")
            ])
          ]),
          // The email account's security settings, where the switch turns on.
          summaryPlace(670, 200, 40, 560, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 460, height: 130, rx: 14, "stroke-width": 2 }),
            summaryNode("g", { "data-in": 31, "data-transcript": "" }, [
              summaryNode("text", { class: "summary-panel-title", x: 20, y: 44 }, "Email: security settings"),
              summaryNode("text", { class: "summary-label", x: 20, y: 98 }, "2-step verification")
            ]),
            summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: 370, y: 70, width: 68, height: 36, rx: 18, "stroke-width": 2 }),
            summaryNode("rect", { class: "summary-fill-correct summary-fade", x: 370, y: 70, width: 68, height: 36, rx: 18, "data-in": 32.3 }),
            summaryNode("g", { class: "summary-move", "data-at": 32, "data-dur": 0.5, "data-move": "30 0 30 0" }, [
              summaryNode("circle", { class: "summary-fill-card summary-stroke-link", cx: 389, cy: 88, r: 13, "stroke-width": 2 })
            ]),
            summaryNode("text", { class: "summary-label summary-ink-muted summary-fade", x: 326, y: 98, "data-out": 32.3 }, "Off"),
            summaryNode("text", { class: "summary-label summary-ink-correct summary-fade", x: 326, y: 98, "data-in": 32.5 }, "On")
          ], { class: "summary-fade", "data-in": 31 })
        ]),

        // 3. One phone, three screens: an alert, a pile of prompts, and a code someone asks for.
        summaryNode("g", { class: "summary-fade", "data-in": 35.2, "data-out": 56.2 }, [
          summaryHeading("Keep the second lock shut"),
          summaryPlace(140, 135, 110, 195, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 320, height: 440, rx: 32, "stroke-width": 3 }),
            summaryNode("rect", { class: "summary-fill-code", x: 15, y: 44, width: 290, height: 352, rx: 8 }),
            summaryNode("rect", { class: "summary-fill-border", x: 130, y: 18, width: 60, height: 8, rx: 4 }),
            summaryNode("rect", { class: "summary-fill-border", x: 120, y: 414, width: 80, height: 6, rx: 3 }),
            // A sign-in alert, neutral like a real one. Its "fix" pill is a picture, never a link, and gets crossed out.
            summaryNode("g", { class: "summary-fade", "data-in": 35.6, "data-out": 43.4 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-amber", x: 27, y: 64, width: 266, height: 218, rx: 12, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-status", x: 45, y: 104 }, "Orbitly"),
              summaryNode("text", { class: "summary-label", x: 45, y: 144 }, "We blocked a"),
              summaryNode("text", { class: "summary-label", x: 45, y: 176 }, "sign-in from a"),
              summaryNode("text", { class: "summary-label", x: 45, y: 208 }, "new device."),
              summaryNode("rect", { class: "summary-fill-key summary-stroke-link", x: 33, y: 226, width: 254, height: 44, rx: 22, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-file-name summary-middle", x: 160, y: 256 }, "Tap here to fix"),
              stroke("M45 248H275", "summary-stroke-wrong", 3, 230, 39.8, 0.4)
            ]),
            // Prompt after prompt, hoping for a tap on Approve.
            summaryNode("g", { class: "summary-fade", "data-in": 43.6, "data-out": 51.8 }, [
              prompt(0, 43.9, 44.5),
              prompt(1, 44.5, 45.1),
              prompt(2, 45.1, 45.7),
              prompt(3, 45.7),
              summaryNode("text", { class: "summary-label summary-ink-amber summary-fade", x: 45, y: 310, "data-in": 46.2 }, "4 prompts in a row"),
              summaryNode("rect", { class: "summary-fade summary-stroke-correct", x: 41, y: 184, width: 113, height: 56, rx: 12, fill: "none", "stroke-width": 4, "data-in": 48 })
            ]),
            // A one-time code, then "support" asking for it.
            summaryNode("g", { class: "summary-fade", "data-in": 52 }, [
              summaryNode("g", { class: "summary-pop", "data-in": 52.2 }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 27, y: 64, width: 266, height: 100, rx: 12, "stroke-width": 2 }),
                summaryNode("text", { class: "summary-label summary-ink-muted", x: 45, y: 100 }, "Orbitly: your code"),
                summaryNode("text", { class: "summary-fingerprint", x: 160, y: 146 }, "730 158")
              ]),
              summaryNode("g", { class: "summary-pop", "data-in": 52.8 }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: 27, y: 184, width: 266, height: 108, rx: 16, "stroke-width": 2 }),
                summaryNode("text", { class: "summary-label summary-ink-pink", x: 45, y: 226 }, "Hi, it's support!"),
                summaryNode("text", { class: "summary-label", x: 45, y: 262 }, "What's that code?")
              ])
            ])
          ], { class: "summary-fade", "data-in": 35.4 }),
          // What to do, beside the phone (wide) or under it (tall).
          advice(1, "summary-ink-correct", "✓ Act on it", 36.6, 39.2),
          advice(1, "summary-ink-wrong", "✗ Not a link in the alert", 39.6, 43.4),
          advice(2, "summary-ink-correct", "✓ Open the real app yourself", 40.6, 43.4),
          advice(1, "summary-ink-pink", "MFA fatigue", 46.4, 51.8),
          advice(2, "summary-ink-correct", "✓ Didn't start it? Deny it.", 48.4, 51.8),
          advice(1, "summary-ink-wrong", "✗ Never share a code", 53.4),
          advice(2, "summary-ink-correct", "✓ Only you should type it", 54.4)
        ]),

        // 4. The strongest locks. Part A: text codes can be moved by a SIM swap; an app makes its codes on your phone.
        // Part B: a typed code can be passed on by a look-alike site; a passkey only works on the real one.
        summaryNode("g", { class: "summary-fade", "data-in": 56.2, "data-out": 73.8 }, [
          summaryHeading("The strongest locks"),
          summaryNode("g", { class: "summary-fade", "data-out": 64.8 }, [
            summaryPlace(640, 140, 270, 215, [
              summaryNode("text", { class: "summary-wish summary-middle summary-fade", "data-in": 56.4, "data-wrap": "0 480", "data-transcript": "" }, "Any second lock beats a password alone")
            ]),
            summaryPlace(640, 190, 270, 290, [summaryNode("text", { class: "summary-label summary-middle summary-ink-muted summary-fade", "data-in": 56.6 }, "Phone company")]),
            summaryPlace(380, 360, 130, 450, [
              summaryIcon("mfa-phone", -40, -40, 80, "summary-ic-link"),
              summaryNode("text", { class: "summary-label summary-middle", y: 80 }, "Your phone")
            ], { class: "summary-fade", "data-in": 56.6 }),
            summaryPlace(900, 360, 410, 450, [
              summaryIcon("mfa-phone", -40, -40, 80, "summary-ic-pink"),
              summaryNode("text", { class: "summary-label summary-middle summary-ink-pink", y: 80 }, "Scammer's phone")
            ], { class: "summary-fade", "data-in": 56.8 }),
            textCode(56.8, 58.4, 57, "-260 55 -140 42"),
            summaryPlace(380, 500, 130, 585, [
              summaryNode("g", { class: "summary-fade", "data-in": 56.8 }, [
                summaryNode("g", { class: "summary-move", "data-at": 58.6, "data-dur": 1, "data-move": "520 0 280 0" }, [
                  summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -110, y: -25, width: 220, height: 50, rx: 25, "stroke-width": 2 }),
                  summaryIcon("mfa-sim", -100, -15, 30, "summary-ic-accent"),
                  summaryNode("text", { class: "summary-label", x: -62, y: 8 }, "Your number")
                ])
              ])
            ]),
            summaryPlace(640, 370, 270, 470, [summaryNode("text", { class: "summary-status summary-middle summary-ink-pink summary-fade", "data-in": 59.4 }, "SIM swap")]),
            textCode(59.9, 0, 60.1, "260 55 140 42"),
            summaryPlace(160, 360, 150, 610, [
              summaryNode("g", { class: "summary-pop", "data-in": 61.2 }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-correct", x: -135, y: -46, width: 270, height: 92, rx: 12, "stroke-width": 2 }),
                summaryNode("text", { class: "summary-label", x: -115, y: -8 }, "Authenticator app"),
                summaryNode("text", { class: "summary-fingerprint", y: 34 }, "264 087")
              ])
            ]),
            summaryPlace(640, 575, 270, 715, [summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", "data-in": 62.2 }, "✓ Nothing to redirect")])
          ]),
          summaryNode("g", { class: "summary-fade", "data-in": 65 }, [
            summaryPlace(160, 335, 270, 240, [summaryIcon("mfa-phone", -36, -36, 72, "summary-ic-link")], { class: "summary-fade", "data-in": 65.2 }),
            summaryPlace(160, 415, 270, 312, [summaryNode("text", { class: "summary-label summary-middle summary-fade", "data-in": 65.2, "data-out": 71.8 }, "Your phone")]),
            summaryPlace(200, 415, 270, 312, [
              summaryNode("text", { class: "summary-label summary-middle summary-ink-correct summary-fade", "data-in": 72.2, "data-transcript": "", "data-words": "The passkey's private half stays with you" }, "Private half stays with you")
            ]),
            site(700, 140, 15, 470, "summary-stroke-pink", "summary-ink-pink", "orb1tly.example", "Fake site",
              summaryNode("text", { class: "summary-label summary-middle summary-ink-wrong summary-fade", x: 123, y: 140, "data-in": 70.2, "data-transcript": "", "data-words": "The fake site gets nothing" }, "Gets nothing")),
            site(700, 380, 279, 470, "summary-stroke-correct", "summary-ink-correct", "orbitly.example", "Real site",
              summaryNode("text", { class: "summary-label summary-middle summary-fade", x: 123, y: 140, "data-in": 71.8, "data-transcript": "", "data-words": "The real site keeps the passkey's public half" }, "Has public half")),
            // A typed code goes to the look-alike, which passes it on to the real site.
            summaryPlace(420, 335, 270, 365, [
              summaryNode("g", { class: "summary-fade", "data-in": 65.4, "data-out": 69 }, [
                summaryNode("g", { class: "summary-move", "data-at": 65.8, "data-dur": 0.8, "data-move": "140 -110 -130 55" }, [
                  summaryNode("g", { class: "summary-move", "data-at": 67, "data-dur": 0.8, "data-move": "0 240 260 0" }, [
                    summaryNode("rect", { class: "summary-fill-code summary-stroke-accent", x: -85, y: -25, width: 170, height: 50, rx: 25, "stroke-width": 2 }),
                    summaryNode("text", { class: "summary-message summary-ink-amber", y: 9 }, "730 158")
                  ])
                ])
              ])
            ]),
            summaryPlace(970, 330, 270, 700, [
              summaryNode("text", { class: "summary-status summary-anchor-wide-start summary-ink-wrong summary-fade", "data-in": 67.8, "data-out": 69.2, "data-wrap": "270 0" }, "✗ Your code, passed on")
            ]),
            // A passkey gets nothing from the look-alike, and works on the real site.
            passkey(68.6, 70.8, 69.5, "140 -110 -130 55"),
            passkey(70.8, 0, 71, "140 130 130 55"),
            summaryPlace(970, 330, 270, 700, [
              summaryNode("text", { class: "summary-status summary-anchor-wide-start summary-ink-correct summary-fade", "data-in": 71.8, "data-wrap": "270 0", "data-transcript": "" }, "✓ Only works on the real site")
            ])
          ])
        ]),

        // 5. A lost phone takes the second lock with it; a printed backup code gets you back in.
        summaryNode("g", { class: "summary-fade", "data-in": 73.8 }, [
          summaryHeading("Plan for a lost phone"),
          door(850, 150, 290, 230, false, [
            lock(120, "summary-stroke-correct", "lock-open", "summary-ic-correct", null),
            lock(220, "summary-stroke-link", "mfa-phone", "summary-ic-link", 74.2, 80.4),
            ring(220, "summary-stroke-pink", 76.4, 79.4),
            lock(220, "summary-stroke-correct", "lock-open", "summary-ic-correct", 80.5)
          ], { class: "summary-fade", "data-in": 74 }),
          summaryPlace(310, 280, 140, 300, [
            summaryNode("g", { class: "summary-fade", "data-in": 74.3, "data-out": 78 }, [
              summaryIcon("mfa-phone", -48, -48, 96, "summary-ic-link"),
              stroke("M-6 -30L6 -10L-8 6L8 26", "summary-stroke-wrong", 4, 72, 75.4, 0.4),
              summaryNode("text", { class: "summary-label summary-middle summary-ink-pink summary-fade", y: 100, "data-in": 75.8 }, "Lost or broken")
            ])
          ]),
          summaryPlace(960, 552, 270, 630, [summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong summary-fade", "data-in": 76.8, "data-out": 79.4 }, "✗ Locked out")]),
          summaryPlace(200, 160, 30, 240, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 220, height: 250, rx: 6, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-panel-title", x: 20, y: 40 }, "Backup codes"),
            summaryNode("path", { class: "summary-stroke-border", d: "M20 56H200", fill: "none", "stroke-width": 2 }),
            summaryNode("text", { class: "summary-mono", x: 20, y: 90 }, "4821 7730"),
            summaryNode("text", { class: "summary-mono", x: 20, y: 130 }, "1906 2254"),
            summaryNode("text", { class: "summary-mono", x: 20, y: 170 }, "6637 0418"),
            summaryNode("text", { class: "summary-mono", x: 20, y: 210 }, "3172 9945"),
            stroke("M16 81H156", "summary-stroke-pink", 2, 140, 81, 0.4)
          ], { class: "summary-fade", "data-in": 78.4 }),
          // One code goes to the second lock and opens it (and is crossed off the sheet: each works once).
          summaryPlace(285, 242, 115, 322, [
            summaryNode("g", { class: "summary-fade", "data-in": 79.2, "data-out": 80.6 }, [
              summaryNode("g", { class: "summary-move", "data-at": 79.4, "data-dur": 1, "data-move": "610 128 226 128" }, [
                summaryNode("rect", { class: "summary-fill-code summary-stroke-accent", x: -85, y: -22, width: 170, height: 44, rx: 10, "stroke-width": 2 }),
                summaryNode("text", { class: "summary-message summary-ink-amber", y: 9 }, "4821 7730")
              ])
            ])
          ]),
          summaryPlace(960, 552, 270, 630, [summaryNode("text", { class: "summary-status summary-middle summary-ink-correct summary-fade", "data-in": 80.8 }, "✓ You're back in")]),
          summaryPlace(310, 460, 270, 690, [
            summaryNode("text", { class: "summary-label summary-middle summary-bold summary-fade", "data-in": 82.8, "data-transcript": "" }, "Printed, kept at home")
          ]),
          summaryPlace(310, 496, 270, 726, [
            summaryNode("text", { class: "summary-label summary-middle summary-fade", "data-in": 83.4, "data-transcript": "" }, "Treat it like a password")
          ])
        ])
      );
    }
  };
})();
