// Log Detective's animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (words, node, chip, field, tag, slot, rowCard, login, step, hour, signIn, banner) live inside
// it, so they don't add names to the shared scope.

// Its own icons: a magnifying glass, an open door and an alert bell.
SUMMARY_ICONS["logs-magnifier"] = [["circle", { cx: 10.5, cy: 10.5, r: 6.5 }], ["path", { d: "M15.3 15.3L21 21" }]];
SUMMARY_ICONS["logs-door"] = [
  ["path", { d: "M4 21h16M7 21V3h10v18" }],
  ["path", { d: "M7 3l7 2.5V21" }],
  ["path", { d: "M11.5 13h.01", "stroke-width": 2.6 }]
];
SUMMARY_ICONS["logs-bell"] = [["path", { d: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" }], ["path", { d: "M10 20.5a2 2 0 0 0 4 0" }]];

// Log Detective: reading logs for patterns. What one log line holds, then password guessing (brute force and
// spraying), logins and data that don't fit (impossible travel, data leaving, a new admin), an analyst's habits
// (baseline, triage, good rules), and responding in order. It opens with your game's sign-in list, where forty
// failed guesses then an OK give a stranger away ("Would you spot the stranger?"), and pauses after impossible
// travel to ask whether a new pair of logins could be a real trip (spdd/storyboards/logs-engage.json).
SUMMARIES.logs = (function () {
  // A text that fades in at `at` (and out at `out`, if given), placed in both layouts.
  function words(wideX, wideY, tallX, tallY, classes, text, at, out, extra) {
    const attributes = Object.assign({ class: classes + " summary-fade", "data-in": at }, extra);
    if (out !== undefined) {
      attributes["data-out"] = out;
    }
    return summaryPlace(wideX, wideY, tallX, tallY, [summaryNode("text", attributes, text)]);
  }

  // A box with a few words in it (an address, an account or a place), fading in at `at`.
  function node(wideX, wideY, tallX, tallY, width, height, stroke, textClass, text, at, extra) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("rect", { class: "summary-fill-code " + stroke, x: -width / 2, y: -height / 2, width: width, height: height, rx: 10, "stroke-width": 2 }),
      summaryNode("text", { class: textClass + " summary-middle", y: 8 }, text)
    ].concat(extra || []), { class: "summary-fade", "data-in": at });
  }

  // A chip that pops in at `at`: an outlined box with optional icon and words.
  function chip(wideX, wideY, tallX, tallY, at, stroke, icon, text, transcript) {
    const parts = [summaryNode("rect", { class: "summary-fill-card " + stroke, x: -120, y: -28, width: 240, height: 56, rx: 12, "stroke-width": 2 })];
    if (icon) {
      parts.push(summaryIcon(icon, -104, -16, 32, "summary-ic-correct"));
      parts.push(summaryNode("text", Object.assign({ class: "summary-label", x: -60, y: 8 }, transcript ? { "data-transcript": "" } : {}), text));
    } else {
      parts.push(summaryNode("text", { class: "summary-label summary-middle", y: 8 }, text));
    }
    return summaryPlace(wideX, wideY, tallX, tallY, [summaryNode("g", { class: "summary-pop", "data-in": at }, parts)]);
  }

  // One part of the log line, underlined, with its name under it.
  function field(fromX, toX, label, at) {
    return summaryNode("g", { class: "summary-fade", "data-in": at }, [
      summaryNode("path", { class: "summary-stroke-accent", d: "M" + fromX + " 20H" + toX, fill: "none", "stroke-width": 3 }),
      summaryNode("text", { class: "summary-label summary-middle summary-ink-amber", x: (fromX + toX) / 2, y: 66 }, label)
    ]);
  }

  // A pattern to look for, as a rounded tag that pops in.
  function tag(wideX, wideY, tallX, tallY, at, text) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -120, y: -32, width: 240, height: 64, rx: 32, "stroke-width": 2 }),
        summaryNode("text", { class: "summary-wish summary-middle", y: 9, "data-transcript": "" }, text)
      ])
    ]);
  }

  // A small dark slot at the right of a row, with a word in it.
  function slot(text, classes, at, out) {
    const attributes = { class: "summary-label summary-middle summary-fade " + classes, x: 155, y: 8, "data-in": at };
    if (out !== undefined) {
      attributes["data-out"] = out;
    }
    return summaryNode("text", attributes, text);
  }

  // A wide row card (480 across) with words at its left.
  function rowCard(height, text) {
    return [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: -240, y: -height / 2, width: 480, height: height, rx: height === 64 ? 12 : 10, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-label", x: -220, y: 8 }, text)
    ];
  }

  // A successful login card: the time and the city it came from.
  function login(wideX, tallX, at, time, city) {
    return summaryPlace(wideX, 230, tallX, 255, [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -120, y: -50, width: 240, height: 100, rx: 14, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-mono", x: -105, y: -10 }, [
        document.createTextNode(time + " login "),
        summaryNode("tspan", { class: "summary-ink-correct" }, "OK")
      ]),
      summaryNode("text", { class: "summary-status", x: -105, y: 30 }, city)
    ], { class: "summary-fade", "data-in": at, "data-transcript": "" });
  }

  // One step of the response: a numbered card with the security word and what it means for a leak.
  function step(wideX, wideY, tallX, tallY, at, number, name, meaning) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: -120, y: -65, width: 240, height: 130, rx: 14, "stroke-width": 2 }),
        summaryNode("circle", { class: "summary-fill-bg summary-stroke-accent", cx: -90, cy: -35, r: 20, "stroke-width": 2 }),
        summaryNode("text", { class: "summary-status summary-middle", x: -90, y: -25 }, number),
        summaryNode("g", { "data-transcript": "" }, [
          summaryNode("text", { class: "summary-status", x: -58, y: -26 }, name),
          summaryNode("text", { class: "summary-label", x: -100, y: 22, "data-wrap": "200 200" }, meaning)
        ])
      ])
    ]);
  }

  // One hour's bar pair: the usual amount (dashed) beside today's (drawn), with a verdict above.
  function hour(wideX, wideY, tallX, tallY, usual, stroke, ink, label, status, drawAt, statusAt) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("path", { class: "summary-stroke-border", d: "M-110 0H110", fill: "none", "stroke-width": 2 }),
      summaryNode("rect", { class: "summary-fade summary-stroke-border summary-dashed", x: -80, y: -usual, width: 70, height: usual, fill: "none", "stroke-width": 2, "data-in": 64.4 }),
      summaryNode("path", { class: "summary-draw " + stroke, d: "M45 0V-220", fill: "none", "stroke-width": 70, "stroke-linecap": "butt", "data-at": drawAt, "data-dur": 0.8, "data-len": 220 }),
      summaryNode("text", { class: "summary-label summary-middle", y: 36 }, label),
      summaryNode("text", { class: "summary-status summary-middle summary-fade " + ink, y: -240, "data-in": statusAt }, status)
    ], { class: "summary-fade", "data-in": 64 });
  }

  // One row of the opening's sign-in list, its three columns at fixed x (SVG collapses repeated spaces). Row 4 is
  // the stranger: it turns red at 3.5.
  function signIn(wideY, tallY, at, time, device, result, resultInk, stranger) {
    const columns = function (ink, extra) {
      return summaryNode("g", extra, [
        summaryNode("text", { class: "summary-mono " + ink, x: 0 }, time),
        summaryNode("text", { class: "summary-mono " + ink, x: 182 }, device),
        summaryNode("text", { class: "summary-mono " + (ink || resultInk), x: 303 }, result)
      ]);
    };
    const parts = [columns("", stranger ? { class: "summary-fade", "data-out": 3.5 } : {})];
    if (stranger) {
      parts.push(
        summaryNode("rect", { class: "summary-fade summary-stroke-wrong", x: -8, y: -32, width: 444, height: 46, rx: 8, fill: "none", "stroke-width": 3, "data-in": 3.5 }),
        columns("summary-ink-wrong", { class: "summary-fade", "data-in": 3.5 })
      );
    }
    return summaryPlace(376, wideY, 36, tallY, parts, { class: "summary-fade", "data-in": at });
  }

  // A banner across the card's foot (528 across wide, 468 tall), centred where it is placed.
  function banner(fill, stroke, ink, words) {
    return [
      summaryNode("rect", { class: fill + " " + stroke, x: -264, y: -28, width: 528, height: 56, rx: 10, "stroke-width": 3, "data-only": "wide" }),
      summaryNode("rect", { class: fill + " " + stroke, x: -234, y: -28, width: 468, height: 56, rx: 10, "stroke-width": 3, "data-only": "tall" }),
      summaryNode("text", { class: "summary-status summary-middle " + ink, y: 10 }, words)
    ];
  }

  // The opening: your game's recent sign-ins, read with a magnifier as the camera pushes in. Forty failed guesses at
  // 3 am, then an OK from an unknown device: a stranger guessed the password (a red row, a flash and a shake), then
  // the fix. Its times count from 0:00; the player fades it out at 6.6.
  function opening(svg) {
    svg.append(
      summaryHeading("Would you spot the stranger?", { class: "summary-heading summary-pop", "data-in": 0.9 }),
      summaryShake(3.5, [
        summaryZoom(1.3, 1.8, [640, 400, 1.15], [270, 500, 1.04], [
          summaryPlace(360, 170, 20, 210, [
            summaryNode("g", { class: "summary-pop", "data-in": 0.2 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 560, height: 380, rx: 16, "stroke-width": 3, "data-only": "wide" }),
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 500, height: 490, rx: 16, "stroke-width": 3, "data-only": "tall" }),
              summaryNode("text", { class: "summary-panel-title", x: 16, y: 44 }, "PixelQuest · Recent sign-ins")
            ])
          ]),
          signIn(250, 330, 0.4, "Mon 7:05 pm", "Home", "OK", "summary-ink-correct"),
          signIn(310, 400, 0.7, "Tue 6:40 pm", "Home", "OK", "summary-ink-correct"),
          signIn(370, 470, 1, "Wed 3:10 am", "Unknown", "FAIL x40", "summary-ink-amber"),
          signIn(430, 540, 1.3, "Wed 3:12 am", "Unknown", "OK", "summary-ink-correct", true),
          // The magnifier glides down the rows' right side, never over their words, from row 1 to row 3.
          summaryPlace(830, 242, 490, 322, [
            summaryNode("g", { class: "summary-move", "data-at": 1.3, "data-dur": 1.7, "data-move": "0 120 0 140" }, [
              summaryNode("g", { class: "summary-fade", "data-in": 0.6 }, [summaryIcon("logs-magnifier", -28, -28, 56, "summary-ic-accent")])
            ])
          ]),
          summaryPlace(640, 510, 270, 640, [
            summaryNode("g", { class: "summary-pop", "data-in": 3.6, "data-out": 4.8 }, banner("summary-fill-wrong-bg", "summary-stroke-wrong", "summary-ink-wrong", "Not you: someone guessed it")),
            summaryNode("g", { class: "summary-pop", "data-in": 4.8, "data-transcript": "" }, banner("summary-fill-card", "summary-stroke-correct", "summary-ink-correct", "Fix: new password + MFA"))
          ])
        ], true)
      ]),
      summaryFlash("wrong", 3.5)
    );
  }

  return {
    length: 90,
    poster: 11, // the end of the opening: one log line taken apart, and the four patterns to look for
    opening: {
      length: 7,
      poster: 2.8, // the question asked and all four rows (the 3 am fails, then an OK) shown, before the reveal
      captions: [
        { at: 0.3, until: 3.6, text: "Your game's sign-in list. Would you spot the stranger?" },
        { at: 3.6, until: 7.3, text: "Forty fails, then a 3 am login: someone guessed it." }
      ],
      // When each sound plays (js/sound.js), in the opening's own seconds.
      sounds: [
        { at: 0.2, sound: "pop" }, // the 'PixelQuest · Recent sign-ins' card pops in
        { at: 0.4, sound: "tick" }, // row 1 'Mon 7:05 pm Home OK' fades in (signIn at 0.4)
        { at: 0.9, sound: "pop" }, // heading 'Would you spot the stranger?' pops in (summaryHeading summary-pop data-in 0.9)
        { at: 1, sound: "bad" }, // row 3 'Wed 3:10 am Unknown FAIL x40' fades in, FAIL x40 in amber (signIn at 1)
        { at: 1.3, sound: "whoosh" }, // the camera pushes in on rows 3-4 (the opening's own summaryZoom at 1.3, dur 1.8) as row 4 fades in and the magnifier starts gliding
        { at: 3.5, sound: "trap" }, // row 4 turns red with a red outline, the red flash and the shake (signIn stranger data-in 3.5, summaryShake 3.5, summaryFlash 3.5)
        { at: 4.8, sound: "good" } // the banner swaps to the green 'Fix: new password + MFA'
      ],
      draw: opening
    },
    // After the impossible-travel scene of chapter 3, a new pair of logins (not one from the quiz) to judge.
    checkpoint: {
      at: 47.5,
      question: "Is this impossible travel?",
      evidence: "09:00 OK Paris → 15:00 OK Rome (1,100 km apart)",
      options: [{ text: "Yes, impossible travel", right: false }, { text: "No, a flight fits in 6 hours", right: true }],
      why: "Rome is about a two-hour flight from Paris, and six hours passed between the logins, so the trip is possible. " +
        "It's only impossible travel when nobody could make the trip in the time between."
    },
    effects: {
      attacks: [20, 57], // an OK after the flood of fails on mia.chen; the back door's new admin account
      allClear: 80.5, // respond in order: the closing steps
      zooms: [
        { at: 4.3, dur: 4, wide: [640, 82, 1.3], tall: [270, 106, 1.04] }, // the log line's four parts being named
        { at: 40.1, dur: 3.4, wide: [640, 82, 1.1], tall: [270, 106, 1.03] } // the flight bar against 45 minutes
      ]
    },
    chapters: [
      { title: "What can a log tell you?", start: 0 },
      { title: "Guessing passwords", start: 11.6 },
      { title: "Logins and data that don't fit", start: 36 },
      { title: "Normal, urgent or noise?", start: 63.5 },
      { title: "Respond in order", start: 80.5 }
    ],
    captions: [
      { at: 0.3, until: 4.2, text: "A log is the record a computer keeps of what happens." },
      { at: 4.2, until: 8.1, text: "Each line says when, which account, what happened and where from." },
      { at: 8.1, until: 11.6, text: "One line rarely means much: the clue is the pattern." },
      { at: 11.6, until: 15.1, text: "Brute force means trying password after password on one account." },
      { at: 15.1, until: 19.2, text: "A program makes hundreds of tries in minutes, often while people sleep." },
      { at: 19.2, until: 23.3, text: "A success after a long run of failures is the worst sign." },
      { at: 23.3, until: 27.4, text: "Lockouts and MFA (a second check, like a phone code) stop it." },
      { at: 27.4, until: 31.5, text: "Spraying flips it: one or two common passwords on lots of accounts." },
      { at: 31.5, until: 36, text: "Each account sees too few tries for a lockout, so look across accounts." },
      { at: 36, until: 40.1, text: "Impossible travel: two logins too far apart for the time between them." },
      { at: 40.1, until: 43.6, text: "The fastest flight takes about 13 hours, not 45 minutes." },
      { at: 43.6, until: 47.7, text: "Rule out innocent causes, like a VPN or a wrong location lookup." },
      { at: 47.7, until: 52.1, text: "Exfiltration is data taken out without permission: check how much, when, where to." },
      { at: 52.1, until: 55.6, text: "Each alone can be innocent; together they're a stronger clue." },
      { at: 55.6, until: 60.3, text: "A back door is a hidden way back in, often a new admin account." },
      { at: 60.3, until: 63.5, text: "So match every new admin to an approved request." },
      { at: 63.5, until: 67.9, text: "A baseline is what normal looks like at each hour of each day." },
      { at: 67.9, until: 71.7, text: "A 3 am rush is alarming; before a deadline, it's expected." },
      { at: 71.7, until: 75.8, text: "Triage: look first at alerts where harm could be happening right now." },
      { at: 75.8, until: 80.5, text: "Good rules catch what attacks do, without so many alerts that people stop looking." },
      { at: 80.5, until: 84.9, text: "Respond in order, like a leak: check, turn off the water, then repair." },
      { at: 84.9, text: "Contain before you fix, or an attacker still inside can undo your repair." }
    ],

    // When each sound plays (js/sound.js), in the summary's own seconds. The player adds the sounds for
    // effects, the "Your turn" pause, the answer and the end card itself.
    sounds: [
      // 1. What can a log tell you?
      { at: 0.6, sound: "pop" }, // the log line '14:02 mia.chen FAIL 203.0.113.7' fades in (summaryPlace data-in 0.6)
      { at: 5.1, sound: "scribble" }, // 'Account' underline drawn under mia.chen (field data-in 5.1); 'When' at 4.5 is skipped, too close to the 4.3 zoom
      { at: 5.7, sound: "scribble" }, // 'What' underline under FAIL
      { at: 6.3, sound: "scribble" }, // 'Where from' underline under the address
      { at: 8.6, sound: "clue", step: 0 }, // tag 'What repeats' pops in (tag at 8.6)
      { at: 9, sound: "clue", step: 1 }, // tag 'Too fast' pops in (tag at 9.0)
      { at: 9.4, sound: "clue", step: 2 }, // tag 'Too big' pops in (tag at 9.4)
      { at: 9.8, sound: "clue", step: 3 }, // tag 'At an odd hour' pops in (tag at 9.8)
      // 2. Guessing passwords
      { at: 12, sound: "pop" }, // the '1 address' and 'mia.chen' boxes fade in (node at 12)
      { at: 12.6, sound: "swish" }, // the red flood of tries starts toward mia.chen
      { at: 15.4, sound: "pop" }, // 'Hundreds of fails in minutes' fades in (words at 15.4)
      { at: 19.5, sound: "packet" }, // the green OK packet slides to mia.chen (summaryPacket data-at 19.5); the red outline at 20 is the automatic attack
      { at: 23.6, sound: "good" }, // the 'Lockout' chip pops in (chip at 23.6)
      { at: 24.6, sound: "good" }, // the 'MFA' chip pops in (chip at 24.6)
      { at: 27.5, sound: "pop" }, // the spraying side's '1 address' box fades in (node at 27.5), beside 'Spraying' at 27.4
      { at: 28.6, sound: "packet" }, // the spray packets start flying, one to each account (summaryPacket data-at 28.60, then 28.85, 29.10, 29.35)
      { at: 29.5, sound: "flag" }, // a red ✗ appears beside ana.v (crossAt 29.5; ben.o follows at 29.75)
      { at: 30, sound: "flag" }, // a red ✗ beside chi.l (crossAt 30; dev.s follows at 30.25)
      { at: 31.8, sound: "scribble" }, // the accent bracket is drawn round all four accounts
      { at: 32.2, sound: "good" }, // the magnifier and 'Look across accounts' fade in
      // 3. Logins and data that don't fit
      { at: 36.3, sound: "pop" }, // the '10:00 login OK, London' card fades in (login at 36.3)
      { at: 36.9, sound: "pop" }, // the '10:45 login OK, Singapore' card fades in (login at 36.9)
      { at: 41.4, sound: "scribble" }, // the tiny red 45-minute bar is drawn (summary-draw data-at 41.4); the 13-hour bar at 40.3 is skipped, too close to the 40.1 zoom
      { at: 42.2, sound: "reveal" }, // '✗ Impossible travel' fades in (words at 42.2)
      { at: 44.3, sound: "unsure" }, // the 'A VPN?' chip pops in (chip at 44.3)
      { at: 44.9, sound: "unsure" }, // the 'Wrong location?' chip pops in (chip at 44.9)
      { at: 48.3, sound: "swish" }, // amber data squares start flowing out
      { at: 48.6, sound: "pop" }, // the row 'How much left?' pops in
      { at: 52.3, sound: "flag" }, // an amber 'Unusual' appears in the How much slot (slot data-in 52.3)
      { at: 53.9, sound: "bad" }, // 'Unusual' turns red in How much and appears in When (slot data-in 53.9)
      { at: 54.1, sound: "reveal" }, // 'Unusual' in Where, and 'All at once: a stronger clue'
      { at: 55.8, sound: "pop" }, // the 'Admin accounts' panel fades in
      { at: 58.2, sound: "reveal" }, // the pink 'Back door' icon pops in
      { at: 60.6, sound: "good" }, // '✓ Request' beside k.osei
      { at: 60.9, sound: "good" }, // '✓ Request' beside l.park
      { at: 61.4, sound: "bad" }, // '✗ No request' and a red outline round print-service
      // 4. Normal, urgent or noise?
      { at: 64, sound: "pop" }, // the two hour charts fade in (hour group data-in 64)
      { at: 65, sound: "scribble" }, // the 3 am bar is drawn up
      { at: 66.2, sound: "scribble" }, // the before-a-deadline bar is drawn up
      { at: 68.4, sound: "bad" }, // 'Alarming' fades in over the 3 am bar (statusAt 68.4)
      { at: 69.8, sound: "good" }, // 'Expected' fades in over the deadline bar (statusAt 69.8)
      { at: 73.3, sound: "swish" }, // 'Account taken over?' moves to the top
      { at: 74.1, sound: "flag" }, // 'Act now' appears on it
      { at: 76, sound: "pop" }, // the eight grey bells start popping in
      { at: 78, sound: "arrive" }, // the big orange bell pops in
      // 5. Respond in order
      { at: 81, sound: "check", step: 0 }, // step 1 'Check' pops in (step at 81)
      { at: 82, sound: "check", step: 1 }, // step 2 'Contain' pops in (step at 82)
      { at: 83, sound: "check", step: 2 }, // step 3 'Fix' pops in (step at 83)
      { at: 84, sound: "check", step: 3 }, // step 4 'Learn' pops in (step at 84)
      { at: 85.5, sound: "good" } // 'Contain before fixing' fades in (words at 85.5)
    ],

    draw: function (svg) {
      svg.append(
        // The frame: background and name.
        summaryNode("rect", { class: "summary-fill-bg", width: 1280, height: 720, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-bg", width: 540, height: 960, "data-only": "tall" }),
        summaryPlace(40, 52, 24, 48, [summaryNode("text", { class: "summary-brand" }, "CyberQuest")]),

        // 1. The opening: one log line taken apart into its four parts, then the four patterns to look for.
        summaryNode("g", { class: "summary-fade", "data-in": 0, "data-out": 11.6 }, [
          summaryHeading("What can a log tell you?", { class: "summary-heading summary-fade", "data-in": 0.2, "data-out": 7.9 }),
          summaryHeading("Look for the pattern", { class: "summary-heading summary-fade", "data-in": 8.1 }),
          summaryPlace(640, 230, 270, 320, [
            // The mono letters are about 15.15 across, so the 31-letter line runs from -235 to 235.
            summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: -250, y: -32, width: 500, height: 64, rx: 10, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-mono", x: -235, y: 9 }, [
              document.createTextNode("14:02 mia.chen "),
              summaryNode("tspan", { class: "summary-ink-wrong" }, "FAIL"),
              document.createTextNode(" 203.0.113.7")
            ]),
            field(-235, -159, "When", 4.5),
            field(-144, -23, "Account", 5.1),
            field(-8, 53, "What", 5.7),
            field(68, 235, "Where from", 6.3),
            summaryNode("text", { class: "summary-small summary-middle summary-ink-muted summary-fade", x: 151.5, y: 96, "data-in": 6.8 }, "an IP address")
          ], { class: "summary-fade", "data-in": 0.6 }),
          tag(235, 450, 140, 530, 8.6, "What repeats"),
          tag(505, 450, 400, 530, 9.0, "Too fast"),
          tag(775, 450, 140, 610, 9.4, "Too big"),
          tag(1045, 450, 400, 610, 9.8, "At an odd hour")
        ]),

        // 2. Guessing passwords: brute force (many tries on one account), then spraying (one try on many accounts).
        summaryNode("g", { class: "summary-fade", "data-in": 11.6, "data-out": 36 }, [
          summaryHeading("Guessing passwords"),
          summaryLine("wide", "M640 160V560", { class: "summary-fade summary-stroke-border", "stroke-width": 2, "data-in": 27.2 }),
          summaryLine("tall", "M40 414H500", { class: "summary-fade summary-stroke-border", "stroke-width": 2, "data-in": 27.2 }),

          // Brute force: a flood of tries from one address at one account, then one success.
          words(320, 185, 270, 208, "summary-node-name summary-middle", "Brute force", 11.8),
          node(130, 280, 100, 255, 170, 56, "summary-stroke-border", "summary-label", "1 address", 12),
          node(510, 280, 434, 255, 160, 56, "summary-stroke-link", "summary-mono", "mia.chen", 12, [
            summaryNode("rect", { class: "summary-fade summary-stroke-wrong", x: -86, y: -34, width: 172, height: 68, rx: 14, fill: "none", "stroke-width": 4, "data-in": 20 })
          ]),
          summaryLine("wide", "M215 280H430", { class: "summary-fade summary-stroke-border", "data-in": 12.2 }),
          summaryLine("tall", "M185 255H354", { class: "summary-fade summary-stroke-border", "data-in": 12.2 }),
          summaryNode("g", {}, [0, 1, 2, 3, 4, 5].map(function (index) {
            const offset = [-8, 0, 8][index % 3];
            return summaryPlace(225, 280 + offset, 195, 255 + offset, [
              summaryNode("rect", { class: "summary-flood summary-fill-wrong", x: -8, y: -8, width: 16, height: 16, rx: 3, "data-move": "195 0 149 0", "data-at": (12.6 + index * 0.17).toFixed(2), "data-n": 5 })
            ]);
          })),
          summaryNode("g", { class: "summary-fade", "data-in": 19.4, "data-out": 20.4 }, [
            summaryPacket(225, 280, 195, 255, "195 0 149 0", { class: "summary-move summary-fill-correct", "data-at": 19.5, "data-dur": 0.7 })
          ]),
          words(320, 350, 270, 315, "summary-label summary-middle", "Hundreds of fails in minutes", 15.4, 19.9),
          words(320, 350, 270, 315, "summary-label summary-middle summary-bold summary-ink-wrong", "Worst sign: OK after many fails", 20.1),
          chip(190, 430, 140, 368, 23.6, "summary-stroke-correct", "lock", "Lockout", true),
          chip(450, 430, 400, 368, 24.6, "summary-stroke-correct", "shield-check", "MFA", true),

          // Spraying: one address tries each of many accounts once, too few for a lockout.
          words(960, 185, 270, 450, "summary-node-name summary-middle", "Spraying", 27.4),
          node(760, 332, 100, 590, 170, 56, "summary-stroke-border", "summary-label", "1 address", 27.5),
          words(760, 405, 118, 540, "summary-label summary-middle", "1–2 tries each", 30.4),
          summaryLine("wide", "M845 332L1060 235M845 332L1060 300M845 332L1060 365M845 332L1060 430", { class: "summary-fade summary-stroke-border", "stroke-width": 2, "data-in": 27.8 }),
          summaryLine("tall", "M185 590L370 500M185 590L370 560M185 590L370 620M185 590L370 680", { class: "summary-fade summary-stroke-border", "stroke-width": 2, "data-in": 27.8 }),
          summaryNode("g", {}, [
            ["ana.v", 235, 500, 29.5], ["ben.o", 300, 560, 29.75], ["chi.l", 365, 620, 30], ["dev.s", 430, 680, 30.25]
          ].map(function ([name, wideY, tallY, crossAt]) {
            return summaryPlace(1130, wideY, 440, tallY, [
              summaryNode("rect", { class: "summary-fill-code summary-stroke-border", x: -70, y: -24, width: 140, height: 48, rx: 8, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-mono", x: -58, y: 8 }, name),
              summaryNode("text", { class: "summary-label summary-middle summary-bold summary-ink-wrong summary-fade", x: 48, y: 8, "data-in": crossAt }, "✗")
            ], { class: "summary-fade", "data-in": 27.6 });
          })),
          summaryNode("g", { class: "summary-fade", "data-in": 28.5, "data-out": 30.6 }, [
            "195 -97 165 -90", "195 -32 165 -30", "195 33 165 30", "195 98 165 90"
          ].map(function (move, index) {
            return summaryPacket(855, 332, 195, 590, move, { class: "summary-move summary-fill-wrong", "data-at": (28.6 + index * 0.25).toFixed(2), "data-dur": 0.9 });
          })),
          summaryLine("wide", "M1212 211H1224V454H1212", { class: "summary-draw summary-stroke-accent", "data-at": 31.8, "data-dur": 0.5, "data-len": 267 }),
          summaryLine("tall", "M372 716V724H508V716", { class: "summary-draw summary-stroke-accent", "data-at": 31.8, "data-dur": 0.5, "data-len": 152 }),
          summaryPlace(1075, 520, 345, 752, [
            summaryIcon("logs-magnifier", -159, -26, 32, "summary-ic-accent"),
            summaryNode("text", { class: "summary-label summary-bold", x: -119 }, "Look across accounts")
          ], { class: "summary-fade", "data-in": 32.2 })
        ]),

        // 3. Logins and data that don't fit: three clues, one after another.
        summaryNode("g", { class: "summary-fade", "data-in": 36, "data-out": 63.5 }, [
          // (a) Impossible travel: two logins 45 minutes apart, half a world apart.
          summaryNode("g", { class: "summary-fade", "data-in": 36, "data-out": 47.7 }, [
            summaryHeading("Impossible travel"),
            summaryLine("wide", "M370 230H910", { class: "summary-fade summary-stroke-border summary-dashed", "stroke-linecap": "butt", "data-in": 37.2 }),
            summaryLine("tall", "M140 203Q270 170 400 203", { class: "summary-fade summary-stroke-border summary-dashed", "stroke-linecap": "butt", "data-in": 37.2 }),
            login(250, 140, 36.3, "10:00", "London"),
            login(1030, 400, 36.9, "10:45", "Singapore"),
            words(640, 212, 270, 340, "summary-label summary-middle summary-ink-muted", "about 10,900 km apart", 37.6),
            summaryPlace(400, 320, 30, 400, [
              summaryNode("text", { class: "summary-label summary-fade", "data-in": 40.2, "data-transcript": "" }, "Fastest flight: about 13 hours"),
              summaryNode("path", { class: "summary-draw summary-stroke-amber", d: "M0 24H480", fill: "none", "stroke-width": 20, "stroke-linecap": "butt", "data-at": 40.3, "data-dur": 1, "data-len": 480 }),
              summaryNode("text", { class: "summary-label summary-fade", y: 84, "data-in": 41.3, "data-transcript": "" }, "Time between logins: 45 minutes"),
              summaryNode("path", { class: "summary-draw summary-stroke-wrong", d: "M0 108H28", fill: "none", "stroke-width": 20, "stroke-linecap": "butt", "data-at": 41.4, "data-dur": 0.4, "data-len": 28 })
            ]),
            words(640, 480, 270, 575, "summary-status summary-middle summary-ink-wrong", "✗ Impossible travel", 42.2),
            words(380, 553, 270, 630, "summary-label summary-middle summary-ink-muted", "Rule out first:", 43.8),
            chip(640, 545, 140, 685, 44.3, "summary-stroke-border", null, "A VPN?"),
            chip(900, 545, 400, 685, 44.9, "summary-stroke-border", null, "Wrong location?")
          ]),

          // (b) Data leaving: how much, when and where to. One odd answer can be innocent; all three are a clue.
          summaryNode("g", { class: "summary-fade", "data-in": 47.7, "data-out": 55.6 }, [
            summaryHeading("Watch data leaving"),
            summaryPlace(420, 200, 135, 295, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -110, y: -40, width: 220, height: 80, rx: 12, "stroke-width": 2 }),
              summaryIcon("drive", -95, -20, 40, "summary-ic-link"),
              summaryNode("text", { class: "summary-label", x: -45, y: 8 }, "School data")
            ], { class: "summary-fade", "data-in": 47.9 }),
            summaryPlace(860, 200, 405, 295, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: -110, y: -40, width: 220, height: 80, rx: 12, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-label summary-middle", y: 8 }, "Somewhere else")
            ], { class: "summary-fade", "data-in": 48.1 }),
            summaryLine("wide", "M530 200H750M738 190L750 200L738 210", { class: "summary-fade summary-stroke-border", "data-in": 48.1 }),
            summaryLine("tall", "M245 295H295M285 287L295 295L285 303", { class: "summary-fade summary-stroke-border", "data-in": 48.1 }),
            summaryNode("g", {}, [0, 1, 2, 3].map(function (index) {
              return summaryPlace(540, 200, 253, 295, [
                summaryNode("rect", { class: "summary-flood summary-fill-amber", x: -8, y: -8, width: 16, height: 16, rx: 3, "data-move": "200 0 34 0", "data-at": (48.3 + index * 0.2).toFixed(1), "data-n": 3 })
              ]);
            })),
            summaryPlace(640, 320, 270, 405, [
              summaryNode("g", { class: "summary-pop", "data-in": 48.6 }, rowCard(56, "How much left?").concat([
                summaryNode("rect", { class: "summary-fill-code", x: 90, y: -20, width: 130, height: 40, rx: 8 }),
                slot("Unusual", "summary-bold summary-ink-amber", 52.3, 53.8),
                slot("Unusual", "summary-bold summary-ink-wrong", 53.9)
              ]))
            ]),
            summaryPlace(640, 390, 270, 475, [
              summaryNode("g", { class: "summary-pop", "data-in": 49.4 }, rowCard(56, "When?").concat([
                summaryNode("rect", { class: "summary-fill-code", x: 90, y: -20, width: 130, height: 40, rx: 8 }),
                slot("Unusual", "summary-bold summary-ink-wrong", 53.9)
              ]))
            ]),
            summaryPlace(640, 460, 270, 545, [
              summaryNode("g", { class: "summary-pop", "data-in": 50.2 }, rowCard(56, "Where did it go?").concat([
                summaryNode("rect", { class: "summary-fill-code", x: 90, y: -20, width: 130, height: 40, rx: 8 }),
                slot("Unusual", "summary-bold summary-ink-wrong", 54.1)
              ]))
            ]),
            words(640, 545, 270, 630, "summary-label summary-middle summary-ink-muted", "One alone: could be innocent", 52.4, 53.9),
            words(640, 545, 270, 630, "summary-label summary-middle summary-bold summary-ink-wrong", "All at once: a stronger clue", 54.1)
          ]),

          // (c) A new admin account with no approved request behind it: a back door.
          summaryNode("g", { class: "summary-fade", "data-in": 55.6 }, [
            summaryHeading("New admins need a reason"),
            summaryPlace(400, 170, 30, 210, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 480, height: 280, rx: 14, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-panel-title", x: 20, y: 40 }, "Admin accounts"),
              summaryNode("g", { class: "summary-fade", transform: "translate(0 100)", "data-in": 56 }, [
                summaryNode("text", { class: "summary-mono", x: 20, y: 8 }, "k.osei"),
                summaryNode("rect", { class: "summary-fill-code", x: 280, y: -20, width: 180, height: 40, rx: 8 }),
                summaryNode("text", { class: "summary-label summary-middle summary-ink-correct summary-fade", x: 370, y: 8, "data-in": 60.6 }, "✓ Request")
              ]),
              summaryNode("g", { class: "summary-fade", transform: "translate(0 165)", "data-in": 56.3 }, [
                summaryNode("text", { class: "summary-mono", x: 20, y: 8 }, "l.park"),
                summaryNode("rect", { class: "summary-fill-code", x: 280, y: -20, width: 180, height: 40, rx: 8 }),
                summaryNode("text", { class: "summary-label summary-middle summary-ink-correct summary-fade", x: 370, y: 8, "data-in": 60.9 }, "✓ Request")
              ]),
              summaryNode("g", { class: "summary-fade", transform: "translate(0 230)", "data-in": 57 }, [
                summaryNode("g", { class: "summary-move-in", "data-at": 57, "data-dur": 0.6, "data-move": "40 0 40 0" }, [
                  summaryNode("text", { class: "summary-mono", x: 20, y: 8 }, "print-service")
                ]),
                summaryNode("rect", { class: "summary-fill-code", x: 280, y: -20, width: 180, height: 40, rx: 8 }),
                summaryNode("text", { class: "summary-label summary-middle summary-ink-wrong summary-fade", x: 370, y: 8, "data-in": 61.4 }, "✗ No request")
              ]),
              summaryNode("rect", { class: "summary-fade summary-stroke-wrong", x: 8, y: 202, width: 464, height: 56, rx: 10, fill: "none", "stroke-width": 3, "data-in": 61.4 })
            ], { class: "summary-fade", "data-in": 55.8 }),
            summaryPlace(1010, 330, 270, 580, [
              summaryNode("g", { class: "summary-pop", "data-in": 58.2 }, [
                summaryIcon("logs-door", -40, -40, 80, "summary-ic-pink"),
                summaryNode("text", { class: "summary-label summary-middle summary-ink-pink", y: 66, "data-transcript": "" }, "Back door")
              ])
            ])
          ])
        ]),

        // 4. Normal, urgent or noise: an analyst's three habits.
        summaryNode("g", { class: "summary-fade", "data-in": 63.5, "data-out": 80.5 }, [
          // Baseline: today's amount against the usual for that hour.
          summaryNode("g", { class: "summary-fade", "data-in": 63.5, "data-out": 71.7 }, [
            summaryHeading("Know what normal looks like"),
            hour(420, 470, 140, 540, 30, "summary-stroke-wrong", "summary-ink-wrong", "3 am", "Alarming", 65, 68.4),
            hour(860, 470, 400, 540, 210, "summary-stroke-correct", "summary-ink-correct", "Before a deadline", "Expected", 66.2, 69.8),
            words(640, 560, 270, 630, "summary-label summary-middle summary-ink-muted", "Dashed: the usual for that hour", 64.6)
          ]),

          // Triage: the alert that could be doing harm right now moves to the top of the queue.
          summaryNode("g", { class: "summary-fade", "data-in": 71.7, "data-out": 75.8 }, [
            summaryHeading("Triage by harm"),
            summaryPlace(640, 320, 270, 420, [
              summaryNode("text", { class: "summary-label summary-middle summary-ink-muted summary-fade", y: -64, "data-in": 71.9 }, "Alerts waiting"),
              summaryNode("g", { class: "summary-fade", "data-in": 71.9, "data-out": 72.8 }, rowCard(64, "Disk nearly full")),
              summaryNode("g", { class: "summary-fade", transform: "translate(0 84)", "data-in": 71.9 }, [
                summaryNode("g", { class: "summary-move", "data-at": 73.3, "data-dur": 0.5, "data-move": "0 -84 0 -84" }, rowCard(64, "Account taken over?").concat([
                  summaryNode("g", { class: "summary-fade", "data-in": 74.1 }, [
                    summaryNode("rect", { class: "summary-fill-code", x: 90, y: -20, width: 130, height: 40, rx: 8 }),
                    summaryNode("text", { class: "summary-label summary-middle summary-bold summary-ink-wrong", x: 155, y: 8 }, "Act now")
                  ])
                ]))
              ]),
              summaryNode("g", { class: "summary-fade", transform: "translate(0 84)", "data-in": 73.8 }, rowCard(64, "Disk nearly full").concat([
                summaryNode("g", { class: "summary-fade", "data-in": 74.4 }, [
                  summaryNode("rect", { class: "summary-fill-code", x: 90, y: -20, width: 130, height: 40, rx: 8 }),
                  summaryNode("text", { class: "summary-label summary-middle summary-ink-muted", x: 155, y: 8 }, "Can wait")
                ])
              ])),
              summaryNode("text", { class: "summary-label summary-middle summary-bold summary-ink-amber summary-fade", y: 150, "data-in": 72.1 }, "Ask: could harm be happening now?")
            ])
          ]),

          // Rules: a pile of bells that ring all the time (and get ignored) against one that rings on attacks.
          summaryNode("g", { class: "summary-fade", "data-in": 75.8 }, [
            summaryHeading("Rules for patterns, not noise"),
            summaryPlace(400, 320, 270, 285, [
              [-84, -28], [-28, -28], [28, -28], [84, -28], [-84, 28], [-28, 28], [28, 28], [84, 28]
            ].map(function ([x, y], index) {
              return summaryNode("g", { transform: "translate(" + x + " " + y + ")" }, [
                summaryNode("g", { class: "summary-pop", "data-in": (76 + index * 0.09).toFixed(2) }, [
                  summaryIcon("logs-bell", -20, -20, 40, "summary-ic-muted")
                ])
              ]);
            }).concat([
              summaryNode("text", { class: "summary-label summary-middle summary-ink-muted summary-fade", y: 100, "data-in": 76.9, "data-transcript": "" }, "Fires all the time: ignored")
            ])),
            summaryPlace(880, 320, 270, 545, [
              summaryNode("g", { class: "summary-pop", "data-in": 78 }, [summaryIcon("logs-bell", -48, -48, 96, "summary-ic-accent")]),
              summaryNode("text", { class: "summary-label summary-middle summary-bold summary-fade", y: 100, "data-in": 78.3, "data-transcript": "" }, "Fires on attack patterns")
            ])
          ])
        ]),

        // 5. Respond in order, like a leak: check, contain, fix, learn, with contain before fix.
        summaryNode("g", { class: "summary-fade", "data-in": 80.5 }, [
          summaryHeading("Respond in order"),
          step(220, 330, 140, 350, 81, "1", "Check", "Leak, or a spilled drink?"),
          step(500, 330, 400, 350, 82, "2", "Contain", "Turn off the water"),
          step(780, 330, 140, 510, 83, "3", "Fix", "Repair the pipe"),
          step(1060, 330, 400, 510, 84, "4", "Learn", "Stop it happening again"),
          summaryPlace(500, 330, 400, 350, [
            summaryNode("rect", { class: "summary-fade summary-stroke-accent", x: -122, y: -67, width: 244, height: 134, rx: 16, fill: "none", "stroke-width": 4, "data-in": 85.3 })
          ]),
          words(500, 450, 270, 630, "summary-label summary-middle summary-bold summary-ink-amber", "Contain before fixing", 85.5, undefined, { "data-transcript": "" })
        ])
      );
    }
  };
})();
