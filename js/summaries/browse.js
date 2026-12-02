// Browse Smart's animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (tabs, ring, label, addressBar, safer, extension, watcher, typing) live inside it, so they don't
// add names to the shared scope.

// A download: an arrow down into a tray.
SUMMARY_ICONS["browse-download"] = [["path", { d: "M12 4v10.5M7.5 10L12 14.5 16.5 10" }], ["path", { d: "M5 19.5h14" }]];
// A warning: a triangle with "!", its dot drawn like the drive icon's light.
SUMMARY_ICONS["browse-warning"] = [
  ["path", { d: "M12 3.8L21.2 19.8H2.8Z" }], ["path", { d: "M12 9.5v4.8" }], ["path", { d: "M12 17h.01", "stroke-width": 2.6 }]
];
// A jigsaw piece, for a browser extension.
SUMMARY_ICONS["browse-puzzle"] = [["path", { d: "M5 8h3.5a2.5 2.5 0 0 1 5 0H17v3.5a2.5 2.5 0 0 1 0 5V20H5z" }]];

// Browse Smart: browsing safely. A copycat page's three tricks, then the padlock and the real domain, fake download
// buttons and scary pop-ups, browser warnings and extensions, and what private mode does and doesn't hide. It opens
// with a padlocked sign-in page on a copycat address ("Would you sign in here?") and pauses after the warnings half
// to ask whether no warning proves a site safe (spdd/storyboards/browse-engage.json).
SUMMARIES.browse = (function () {
  // The chapter marker: a row of four browser tabs, the current chapter's tab filled orange.
  function tabs() {
    const outline = "M-14 8V-2a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4V8";
    const times = [[13.5, 38.5], [38.5, 60], [60, 77.5], [77.5]];
    const parts = [summaryNode("path", { class: "summary-stroke-border", d: "M-14 8H116", fill: "none", "stroke-width": 2 })];
    times.forEach(function ([at, until], index) {
      const filled = { class: "summary-fill-accent summary-fade", d: outline + "Z", "data-in": at };
      if (until) {
        filled["data-out"] = until;
      }
      parts.push(summaryNode("g", { transform: "translate(" + index * 34 + " 0)" }, [
        summaryNode("path", { class: "summary-stroke-border", d: outline, fill: "none", "stroke-width": 2 }),
        summaryNode("path", filled)
      ]));
    });
    return summaryPlace(1130, 40, 404, 40, parts, { class: "summary-fade", "data-in": 13.5 });
  }

  // An orange clue ring round part of the copycat page, with its number in a badge on the ring's corner.
  function ring(number, x, y, width, height, radius, at) {
    return summaryNode("g", { class: "summary-fade", "data-in": at }, [
      summaryNode("rect", { class: "summary-stroke-accent", x: x, y: y, width: width, height: height, rx: radius, fill: "none", "stroke-width": 3 }),
      summaryNode("circle", { class: "summary-fill-bg summary-stroke-accent", cx: x, cy: y, r: 17, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-label summary-middle", x: x, y: y + 8 }, number)
    ]);
  }

  // A numbered label naming one of the copycat page's tricks.
  function label(number, words, wideX, wideY, tallX, tallY, at) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("circle", { class: "summary-fill-bg summary-stroke-accent", r: 17, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-label summary-middle", y: 8 }, number),
      summaryNode("text", { class: "summary-node-name summary-node-name-small", x: 30, y: 10, "data-transcript": "" }, words)
    ], { class: "summary-fade", "data-in": at });
  }

  // The copycat page in the opening, with its three tricks, their rings and their numbers.
  function copycatPage() {
    return [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 480, height: 320, rx: 14, "stroke-width": 3 }),
      summaryNode("circle", { class: "summary-fill-border", cx: 26, cy: 28, r: 6 }),
      summaryNode("circle", { class: "summary-fill-border", cx: 46, cy: 28, r: 6 }),
      summaryNode("circle", { class: "summary-fill-border", cx: 66, cy: 28, r: 6 }),
      summaryNode("rect", { class: "summary-fill-code", x: 86, y: 10, width: 378, height: 36, rx: 18 }),
      summaryNode("path", { class: "summary-stroke-border", d: "M0 58H480", fill: "none", "stroke-width": 2 }),
      summaryNode("text", { class: "summary-panel-title", x: 30, y: 96 }, "Tidepool"),
      summaryNode("rect", { class: "summary-fill-key", x: 30, y: 112, width: 170, height: 12, rx: 4 }),
      summaryNode("rect", { class: "summary-fill-key", x: 30, y: 132, width: 120, height: 12, rx: 4 }),
      // Trick 1: a copycat address.
      summaryNode("text", { class: "summary-mono summary-fade", x: 106, y: 37, "data-in": 4.8 }, "ticlepool.example"),
      // Trick 2: a fake download button.
      summaryNode("g", { class: "summary-pop", "data-in": 6.4 }, [
        summaryNode("rect", { class: "summary-fill-key summary-stroke-accent", x: 30, y: 176, width: 210, height: 60, rx: 10, "stroke-width": 3 }),
        summaryIcon("browse-download", 42, 188, 36, "summary-ic-accent"),
        summaryNode("text", { class: "summary-status", x: 86, y: 215 }, "Download")
      ]),
      // Trick 3: a scary pop-up.
      summaryNode("g", { class: "summary-pop", "data-in": 7.9 }, [
        summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", x: 262, y: 96, width: 196, height: 200, rx: 12, "stroke-width": 3 }),
        summaryIcon("browse-warning", 334, 112, 52, "summary-ic-wrong"),
        summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong", x: 360, y: 204 }, "Virus"),
        summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong", x: 360, y: 238 }, "found!")
      ]),
      ring("1", 80, 4, 390, 48, 24, 9.8),
      ring("2", 22, 168, 226, 76, 14, 10.3),
      ring("3", 254, 88, 212, 216, 16, 10.8)
    ];
  }

  // A big address bar with a padlock (500 x 64). `words` is the address, as a string or a list of parts.
  function addressBar(words, attributes) {
    return [
      summaryNode("rect", { class: "summary-fill-code summary-stroke-link", width: 500, height: 64, rx: 32, "stroke-width": 2 }),
      summaryIcon("lock", 20, 14, 36, "summary-ic-correct"),
      summaryNode("text", Object.assign({ class: "summary-mono", x: 68, y: 41 }, attributes), words)
    ];
  }

  // A small square (24 across) in the colour of the box it explains, for the domain legend. `spoken` is what the
  // transcript says instead, naming the part of the address it labels.
  function legend(stroke, words, spoken, wideX, wideY, tallX, tallY, at) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("rect", { class: stroke, y: -20, width: 24, height: 24, rx: 4, fill: "none", "stroke-width": 3 }),
      summaryNode("text", { class: "summary-label", x: 40, "data-words": spoken }, words)
    ], { class: "summary-fade", "data-in": at, "data-transcript": "" });
  }

  // An advert box on the download page, with its Ad or Sponsored tag.
  function advert(y, height, tagWidth, tag) {
    return [
      summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: 24, y: y, width: 432, height: height, rx: 10, "stroke-width": 2 }),
      summaryNode("rect", { class: "summary-fill-bg summary-stroke-border", x: 36, y: y + 12, width: tagWidth, height: 32, rx: 6, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-label summary-middle", x: 36 + tagWidth / 2, y: y + 36 }, tag)
    ];
  }

  // A bright advert dressed up as a download button.
  // The icon (iconSize across) sits at iconX, the words start at textX, and both are centred down the button.
  function fakeButton(x, y, width, height, radius, stroke, iconX, iconSize, textX, words, at) {
    return summaryNode("g", { class: "summary-pop", "data-in": at }, [
      summaryNode("rect", { class: "summary-fill-bg summary-stroke-accent", x: x, y: y, width: width, height: height, rx: radius, "stroke-width": stroke }),
      summaryIcon("browse-download", iconX, y + (height - iconSize) / 2, iconSize, "summary-ic-accent"),
      summaryNode("text", { class: "summary-status", x: textX, y: y + height / 2 + 10 }, words)
    ]);
  }

  // A green "Safer still" card: where the real download is.
  function safer(icon, title, detail, detailClass, wideX, wideY, tallX, tallY, at) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-correct", width: 440, height: 80, rx: 14, "stroke-width": 2 }),
      summaryIcon(icon, 20, 20, 40, "summary-ic-correct"),
      summaryNode("text", { class: "summary-panel-title", x: 76, y: 34 }, title),
      summaryNode("text", { class: detailClass, x: 76, y: 64 }, detail)
    ], { class: "summary-fade", "data-in": at, "data-out": 51.0, "data-transcript": "" });
  }

  // A browser extension's card: what it does, what it wants to see, and whether that fits its job.
  function extension(name, job, wants, verdict, wideX, wideY, tallX, tallY, at, verdictAt) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 480, height: 190, rx: 14, "stroke-width": 2 }),
      summaryIcon("browse-puzzle", 20, 18, 44, "summary-ic-link"),
      summaryNode("text", { class: "summary-panel-title", x: 76, y: 40 }, name),
      summaryNode("text", { class: "summary-label summary-ink-muted", x: 76, y: 72 }, job),
      summaryNode("path", { class: "summary-stroke-border", d: "M20 92H460", fill: "none", "stroke-width": 2 }),
      summaryNode("text", { class: "summary-label", x: 20, y: 128 }, wants),
      summaryNode("g", { class: "summary-fade", "data-in": verdictAt }, [verdict])
    ], { class: "summary-fade", "data-in": at, "data-transcript": "" });
  }

  // One row of who can still see where you go: a pink eye and its name.
  function watcher(y, words, at) {
    return summaryNode("g", { class: "summary-fade", "data-in": at }, [
      summaryIcon("eye", 0, y, 48, "summary-ic-pink"),
      summaryNode("text", { class: "summary-label", x: 64, y: y + 33 }, words)
    ]);
  }

  // A plain text, coloured or placed with classes, at (x, y) in its group.
  function words(classes, x, y, text, attributes) {
    return summaryNode("text", Object.assign({ class: classes, x: x, y: y }, attributes), text);
  }

  // The opening's typing: each step is [at, the words so far], shown from its time until the next step's (the last
  // stays, or leaves at `until`).
  function typing(classes, x, y, steps, until) {
    return steps.map(function ([at, text], index) {
      const attributes = { class: classes + " summary-fade", x: x, y: y, "data-in": at };
      if (index + 1 < steps.length) {
        attributes["data-out"] = steps[index + 1][0];
      } else if (until !== undefined) {
        attributes["data-out"] = until;
      }
      return summaryNode("text", attributes, text);
    });
  }

  // The opening: a video site with a padlock asks you to sign in to keep watching. You do, then a closer look at the
  // address shows "vv", not "w": a copycat now has your password (a red flash and a shake). The window is 480 wide on
  // both grids and taller when tall. Its times count from 0:00; the player fades it out at 6.6.
  function opening(svg) {
    const dots = [];
    for (let k = 1; k <= 8; k += 1) {
      dots.push([Number((2.5 + 0.07 * (k - 1)).toFixed(2)), "•".repeat(k)]);
    }
    const page = [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 480, height: 380, rx: 14, "stroke-width": 3, "data-only": "wide" }),
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 480, height: 500, rx: 14, "stroke-width": 3, "data-only": "tall" }),
      summaryNode("circle", { class: "summary-fill-border", cx: 22, cy: 26, r: 6 }),
      summaryNode("circle", { class: "summary-fill-border", cx: 42, cy: 26, r: 6 }),
      summaryNode("circle", { class: "summary-fill-border", cx: 62, cy: 26, r: 6 }),
      summaryNode("rect", { class: "summary-fill-code", x: 84, y: 8, width: 150, height: 40, rx: 8 }),
      summaryNode("text", { class: "summary-label", x: 100, y: 36 }, "Wavelet"),

      // The paused video behind the sign-in box: a dark frame and a big play triangle.
      summaryNode("rect", { class: "summary-fill-bg summary-stroke-border", x: 16, y: 112, width: 448, height: 252, rx: 8, "stroke-width": 2, "data-only": "wide" }),
      summaryNode("rect", { class: "summary-fill-bg summary-stroke-border", x: 16, y: 112, width: 448, height: 372, rx: 8, "stroke-width": 2, "data-only": "tall" }),
      summaryNode("path", { class: "summary-fill-border", d: "M410 220L452 246L410 272Z", "data-only": "wide" }),
      summaryNode("path", { class: "summary-fill-border", d: "M220 412L262 438L220 464Z", "data-only": "tall" }),

      // The address bar: a padlock (which pulses green once) and the address, whose "vv" later turns red.
      summaryNode("rect", { class: "summary-fill-code summary-stroke-link", x: 16, y: 56, width: 448, height: 44, rx: 22, "stroke-width": 2 }),
      summaryIcon("lock", 28, 62, 32, "summary-ic-correct"),
      summaryNode("g", { class: "summary-pop", "data-in": 1.5, "data-out": 2.3 }, [
        summaryNode("circle", { class: "summary-stroke-correct", cx: 44, cy: 78, r: 24, fill: "none", "stroke-width": 3 })
      ]),
      summaryNode("text", { class: "summary-mono summary-fade", x: 70, y: 86, "data-out": 3.8 }, "vvavelet.example/watch"),
      summaryNode("text", { class: "summary-mono summary-fade", x: 70, y: 86, "data-in": 3.8, "data-transcript": "", "data-words": "The address: vvavelet.example/watch" }, [
        summaryNode("tspan", { class: "summary-changed" }, "vv"),
        document.createTextNode("avelet.example/watch")
      ]),
      summaryNode("g", { class: "summary-pop", "data-in": 3.8 }, [
        summaryNode("text", { class: "summary-label summary-ink-wrong", x: 150, y: 132, "data-transcript": "" }, "vv, not w: a copycat")
      ]),

      // The sign-in box: the email and password fill in, then Sign in is pressed and the password goes to the copycat.
      summaryPlace(0, 0, 0, 40, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: 32, y: 140, width: 360, height: 214, rx: 14, "stroke-width": 2 }),
        summaryNode("text", { class: "summary-panel-title", x: 50, y: 172 }, "Sign in to keep watching"),
        summaryNode("rect", { class: "summary-fill-code", x: 50, y: 184, width: 324, height: 40, rx: 8 }),
        summaryNode("rect", { class: "summary-fill-code", x: 50, y: 232, width: 324, height: 40, rx: 8 })
      ].concat(
        typing("summary-mono", 62, 212, [[2, "you"], [2.2, "you@mail"], [2.4, "you@mail.example"]]),
        typing("summary-mono summary-ink-amber", 62, 261, dots, 4.2),
        [
          summaryNode("rect", { class: "summary-fill-accent", x: 50, y: 284, width: 160, height: 48, rx: 10 }),
          summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-on-accent", x: 130, y: 316 }, "Sign in"),
          summaryNode("g", { class: "summary-pop", "data-in": 3.3, "data-out": 3.9 }, [
            summaryNode("rect", { class: "summary-stroke-accent", x: 42, y: 276, width: 176, height: 64, rx: 14, fill: "none", "stroke-width": 3 })
          ]),
          summaryNode("g", { class: "summary-pop", "data-in": 4.2 }, [
            summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", x: 20, y: 226, width: 440, height: 54, rx: 10, "stroke-width": 3 }),
            summaryNode("text", { class: "summary-status summary-middle summary-ink-wrong", x: 240, y: 262, "data-transcript": "" }, "Password sent to a copycat")
          ])
        ]
      )),

      // Look closer: a magnifying ring slides onto the start of the address.
      summaryPlace(86, 78, 86, 78, [
        summaryNode("g", { class: "summary-move-in", "data-at": 3.7, "data-dur": 0.5, "data-move": "200 60 200 60" }, [
          summaryNode("circle", { class: "summary-stroke-accent", r: 30, fill: "none", "stroke-width": 4 }),
          summaryNode("path", { class: "summary-stroke-accent", d: "M22 22L42 42", fill: "none", "stroke-width": 6, "stroke-linecap": "round" })
        ])
      ], { class: "summary-fade", "data-in": 3.7 })
    ];
    svg.append(
      summaryHeading("Would you sign in here?", { class: "summary-heading summary-pop", "data-in": 0.9 }),
      summaryShake(3.6, [
        summaryZoom(3.7, 1, [640, 180, 1.12], [270, 200, 1.06], [
          summaryPlace(400, 140, 30, 190, [summaryNode("g", { class: "summary-pop", "data-in": 0.2 }, page)])
        ], true)
      ]),
      summaryFlash("wrong", 3.6)
    );
  }

  return {
    length: 88,
    poster: 13, // the end of the opening: the copycat page with all three tricks ringed and named, and the shield
    opening: {
      length: 7,
      poster: 2.8, // the padlock and the half-typed password, with the question asked
      captions: [
        { at: 0.3, until: 3.7, text: "It has a padlock. Would you sign in here?" },
        { at: 3.7, until: 7.3, text: "Look closer: vv, not w. It's a copycat." }
      ],
      // When each sound plays (js/sound.js), in the opening's own seconds.
      sounds: [
        { at: 0.2, sound: "pop" }, // the Wavelet browser window with the sign-in box pops in
        { at: 1.5, sound: "good" }, // the green ring pulses once round the padlock
        { at: 2, sound: "typing" }, // the email starts typing ('you' 2.0, 'you@mail' 2.2, 'you@mail.example' 2.4), then the password's amber dots fill one by one (2.5 to 2.99); one run of taps covers both
        { at: 3.3, sound: "click" }, // the orange 'Sign in' key is pressed (pop ring data-in 3.3)
        { at: 3.6, sound: "trap" }, // the red flash and shake drawn in the opening (summaryShake 3.6, summaryFlash('wrong', 3.6))
        { at: 3.8, sound: "bad" }, // the address's 'vv' turns red and bold and 'vv, not w: a copycat' pops under the bar (data-in 3.8), as the magnifier (3.7) and camera push (3.7) land
        { at: 4.2, sound: "reveal" } // the red tag 'Password sent to a copycat' pops over the sign-in box
      ],
      draw: opening
    },
    // After the warnings half of chapter 4: a new site with no warning. Is that proof?
    checkpoint: {
      at: 68.4,
      question: "No warning appeared. Is it proven safe?",
      evidence: "giftcard-drop.example · (no warning shown)",
      options: [{ text: "Yes, the browser checked it", right: false }, { text: "No, it may not be listed yet", right: true }],
      why: "Browsers warn about pages already on their lists of known harmful sites. A brand-new scam may not be " +
        "listed yet, so still read the address and think before you type."
    },
    effects: {
      attacks: [40, 51.4], // an advert dressed as the download button; the scareware pop-up
      allClear: 81.3, // the private window's "✓ Deleted" (this summary has no checklist chapter)
      // The address in its parts, read from the right. Zoomed right of centre, so "Copycat, with a padlock" fits.
      zooms: [{ at: 26.6, dur: 8, wide: [900, 82, 1.15], tall: [270, 106, 1.04] }]
    },
    chapters: [
      { title: "Why browse smart?", start: 0 },
      { title: "The padlock and the real domain", start: 13.5 },
      { title: "Fake buttons and scary pop-ups", start: 38.5 },
      { title: "Warnings and extensions", start: 60 },
      { title: "Private mode", start: 77.5 }
    ],
    captions: [
      { at: 0.3, until: 4.5, text: "Most websites are honest, but a few are built to fool you." },
      { at: 4.5, until: 9.3, text: "They fake a trusted site, push a harmful download, or scare you into paying." },
      { at: 9.3, until: 13.5, text: "Most tricks leave clues, and your browser has safety features to help." },
      { at: 13.5, until: 18, text: "A padlock means HTTPS: others on your Wi-Fi can't read what you send." },
      { at: 18, until: 22.5, text: "But copycat sites can have padlocks too, so read the address as well." },
      { at: 22.5, until: 26.5, text: "Read the name between // and the next /, from the right." },
      { at: 26.5, until: 30.9, text: "Its last two parts are usually the domain, which only its owner controls." },
      { at: 30.9, until: 34.9, text: "Anything in front is the owner's choice, so it can say anything." },
      { at: 34.9, until: 38.5, text: "Check the spelling: copycats swap letters, like cl for d." },
      { at: 38.5, until: 42.5, text: "On download sites, some adverts look just like the real download button." },
      { at: 42.5, until: 46.5, text: "Ads usually sit in their own box, often marked Ad or Sponsored." },
      { at: 46.5, until: 51.2, text: "Safer still: use the maker's own site or your device's official app store." },
      { at: 51.2, until: 55.8, text: "Scareware is a fake warning: a web page can't look through your files." },
      { at: 55.8, until: 60, text: "Don't click anything in it, not even its own close button." },
      { at: 60, until: 64, text: "Your browser usually warns you before a known harmful page loads." },
      { at: 64, until: 68.5, text: "No warning isn't proof: a brand-new scam site may not be listed yet." },
      { at: 68.5, until: 73, text: "Extensions add tricks to your browser, and some can see what you type." },
      { at: 73, until: 77.5, text: "Keep only the ones you need, and check what each one can see." },
      { at: 77.5, until: 82, text: "Close every private window and its history, cookies and form entries are forgotten." },
      { at: 82, text: "Only your browser forgets: websites still see you, and networks usually do too." }
    ],

    // When each sound plays (js/sound.js), in the summary's own seconds. The player adds the sounds for
    // effects, the "Your turn" pause, the answer and the end card itself.
    sounds: [
      // 1. Why browse smart?
      { at: 0.6, sound: "pop" }, // the copycat Tidepool page fades in (copycatPage, data-in 0.6)
      { at: 4.8, sound: "tick" }, // the copycat address 'ticlepool.example' appears in the page's bar
      { at: 6.4, sound: "pop" }, // the fake 'Download' button pops onto the page
      { at: 7.9, sound: "flag" }, // the scary 'Virus found!' pop-up pops onto the page
      { at: 9.8, sound: "clue", step: 0 }, // orange ring 1 round the copycat address (ring data-in 9.8; label 'Copycat address' 9.9)
      { at: 10.3, sound: "clue", step: 1 }, // orange ring 2 round the fake button (ring data-in 10.3; label 'Fake button' 10.4)
      { at: 10.8, sound: "clue", step: 2 }, // orange ring 3 round the scary pop-up (ring data-in 10.8; label 'Scary pop-up' 10.9)
      { at: 12, sound: "good" }, // the browser's green safety shield pops up beside the page
      // 2. The padlock and the real domain
      { at: 13.5, sound: "tick" }, // the chapter tabs appear and tab 1 fills orange (tabs, data-in 13.5); chapter 2 begins
      { at: 15.4, sound: "good" }, // '✓ Scrambled on the way' appears in 'What the padlock tells you'
      { at: 18.6, sound: "pop" }, // the copycat's padlocked bar 'https://ticlepool.example' pops in
      { at: 19, sound: "unsure" }, // pink 'Copycat, with a padlock' appears beside it
      { at: 19.6, sound: "bad" }, // '✗ Who is on the other end' appears in the padlock card
      { at: 22.7, sound: "pop" }, // the long address split into its parts fades in (part B group, data-in 22.7)
      { at: 23.2, sound: "scribble" }, // the arrow draws from the right along the address
      { at: 27.1, sound: "good" }, // legend 'Domain: whose site it is' appears for the orange-boxed prizes.example
      { at: 31.2, sound: "tick" }, // the part in front, 'tidepool.example.', turns pink
      { at: 35, sound: "scribble" }, // the copycat bar's 'cl' turns red and a red line underlines it
      { at: 35.2, sound: "bad" }, // 'cl looks like d' appears under the copycat bar
      // 3. Fake buttons and scary pop-ups
      { at: 38.5, sound: "tick" }, // tab 2 fills orange (tabs data-in 38.5); chapter 3 'Fake buttons and scary pop-ups' begins
      { at: 40.4, sound: "flag" }, // the second advert dressed as a button, 'Get it fast', pops in (fakeButton data-in 40.4; the first, 40.0, is the automatic attack)
      { at: 42.8, sound: "scribble" }, // an orange ring marks the 'Ad' tag
      { at: 43.2, sound: "scribble" }, // an orange ring marks the 'Sponsored' tag
      { at: 47.4, sound: "good" }, // green 'Safer still' card 'Maker's own site, notenest.example' fades in (safer data-in 47.4; 'Safer still:' at 46.8)
      { at: 48.8, sound: "good" }, // green card 'Official app store, on your device' fades in (safer data-in 48.8)
      { at: 53.2, sound: "reveal" }, // a dashed outline round the scareware pop-up and 'It's just a picture' appear
      { at: 56.2, sound: "flag" }, // an orange ring circles the pop-up's own ✕
      { at: 56.6, sound: "flag" }, // an orange ring marks 'Install cleaner'
      { at: 58.2, sound: "click" }, // the Esc key and 'On a computer, Esc often leaves full screen' appear
      // 4. Warnings and extensions
      { at: 60, sound: "tick" }, // tab 3 fills orange (tabs data-in 60); chapter 4 'Warnings and extensions' begins
      { at: 61, sound: "flag" }, // a red ring marks free-game.example on the 'Known harmful pages' list
      { at: 61.6, sound: "stop" }, // the browser's red 'Known harmful page' warning with '← Go back' pops up
      { at: 64.4, sound: "unsure" }, // the card 'brand-new-scam.example, Not listed yet: no warning' fades in
      { at: 68.8, sound: "pop" }, // the 'Word Helper' extension card fades in (extension data-in 68.8; after the automatic Your turn pause at 68.4)
      { at: 70.2, sound: "good" }, // '✓ Fits its job' appears on Word Helper (verdict data-in 70.2)
      { at: 73.2, sound: "pop" }, // the 'Study Timer' extension card fades in (extension data-in 73.2)
      { at: 73.8, sound: "bad" }, // '✗ Doesn't fit its job' appears on Study Timer (verdict data-in 73.8)
      { at: 74.4, sound: "check", step: 0 }, // 'Least privilege: only the access the job needs' appears
      { at: 75, sound: "check", step: 1 }, // 'Use the official store, and remove ones you don't use' appears
      // 5. Private mode
      { at: 77.5, sound: "tick" }, // tab 4 fills orange (tabs data-in 77.5); chapter 5 'Private mode isn't invisible' begins
      { at: 78.3, sound: "pop" }, // 'Deleted on close: History, Cookies, Form entries' appears in the private window
      { at: 80.1, sound: "click" }, // the window's title changes to 'Window closed'
      { at: 80.5, sound: "swish" }, // 'History' vanishes (data-out 80.5)
      { at: 80.7, sound: "swish" }, // 'Cookies' vanishes (data-out 80.7)
      { at: 80.9, sound: "swish" }, // 'Form entries' vanishes (data-out 80.9; '✓ Deleted' at 81.3 is the automatic all-clear)
      { at: 82.3, sound: "reveal" }, // 'Still see where you go' appears beside the window
      { at: 82.9, sound: "pop" }, // pink eye 'The website you visit' (watcher data-in 82.9)
      { at: 83.5, sound: "pop" }, // pink eye 'Your school or home network' (watcher data-in 83.5)
      { at: 84.1, sound: "pop" } // pink eye 'Your internet provider' (watcher data-in 84.1)
    ],

    draw: function (svg) {
      svg.append(
        // The frame: background, name, and (after the opening) a row of browser tabs marking the chapter.
        summaryNode("rect", { class: "summary-fill-bg", width: 1280, height: 720, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-bg", width: 540, height: 960, "data-only": "tall" }),
        summaryPlace(40, 52, 24, 48, [summaryNode("text", { class: "summary-brand" }, "CyberQuest")]),
        tabs(),

        // 1. The opening: a copycat page shows its three tricks, each gets a numbered ring and a name, and the
        // browser's own safety shield pops up outside the page.
        summaryNode("g", { class: "summary-fade", "data-in": 0, "data-out": 13.5 }, [
          summaryHeading("How to browse safely", { class: "summary-heading summary-fade", "data-in": 0.2 }),
          summaryPlace(400, 190, 30, 200, copycatPage(), { class: "summary-fade", "data-in": 0.6 }),
          label("1", "Copycat address", 915, 226, 70, 570, 9.9),
          label("2", "Fake button", 90, 396, 70, 625, 10.4),
          label("3", "Scary pop-up", 915, 386, 70, 680, 10.9),
          summaryPlace(1040, 306, 440, 610, [
            summaryNode("g", { class: "summary-pop", "data-in": 12.0 }, [summaryIcon("shield-check", -28, -28, 56, "summary-ic-correct")])
          ])
        ]),

        // 2. The padlock and the real domain. Part A: what a padlock does and doesn't tell you, and a copycat with
        // its own padlock. Part B: an address split into its parts, read from the right.
        summaryNode("g", { class: "summary-fade", "data-in": 13.5, "data-out": 38.5 }, [
          summaryHeading("The padlock and the real domain"),
          summaryPlace(390, 140, 20, 200, addressBar("https://tidepool.example"), { class: "summary-fade", "data-in": 13.7, "data-out": 22.3 }),
          summaryPlace(390, 230, 20, 284, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 500, height: 160, rx: 14, "stroke-width": 2 }),
            words("summary-panel-title", 24, 40, "What the padlock tells you"),
            summaryNode("g", { class: "summary-fade", "data-in": 15.4 }, [
              words("summary-label", 24, 90, [summaryNode("tspan", { class: "summary-ink-correct summary-bold" }, "✓ "), document.createTextNode("Scrambled on the way")],
                { "data-words": "It tells you what you send is scrambled on the way" })
            ]),
            summaryNode("g", { class: "summary-fade", "data-in": 19.6 }, [
              words("summary-label", 24, 134, [summaryNode("tspan", { class: "summary-ink-wrong summary-bold" }, "✗ "), document.createTextNode("Who is on the other end")],
                { "data-words": "It doesn't tell you who is on the other end" })
            ])
          ], { class: "summary-fade", "data-in": 14.6, "data-out": 22.3, "data-transcript": "" }),

          // The copycat's bar stays for the whole scene; at the end its "cl" is underlined.
          summaryPlace(390, 430, 20, 524, [
            summaryNode("g", { class: "summary-pop", "data-in": 18.6 }, addressBar("https://ticlepool.example", { class: "summary-mono summary-fade", "data-out": 34.9 }).concat([
              words("summary-mono summary-fade", 68, 41, [
                document.createTextNode("https://ti"),
                summaryNode("tspan", { class: "summary-changed" }, "cl"),
                document.createTextNode("epool.example")
              ], { "data-in": 35.0 }),
              summaryNode("path", { class: "summary-stroke-wrong summary-fade", d: "M220 52H250", fill: "none", "stroke-width": 3, "data-in": 35.0 })
            ]))
          ]),
          summaryPlace(910, 472, 20, 510, [words("summary-label summary-ink-pink", 0, 0, "Copycat, with a padlock",
            { "data-words": "Copycat, with a padlock: https://ticlepool.example" })], { class: "summary-fade", "data-in": 19.0, "data-transcript": "" }),
          summaryPlace(625, 534, 255, 628, [words("summary-label summary-middle summary-ink-wrong", 0, 0, "cl looks like d",
            { "data-words": "ticlepool.example: cl looks like d" })], { class: "summary-fade", "data-in": 35.2, "data-transcript": "" }),

          // Part B: the address in its parts. An arrow reads it from the right, the domain gets an orange box and
          // the part in front of it turns pink.
          summaryNode("g", { class: "summary-fade", "data-in": 22.7 }, [
            summaryNode("rect", { class: "summary-fill-code summary-stroke-link", x: 276, y: 150, width: 772, height: 64, rx: 32, "stroke-width": 2, "data-only": "wide" }),
            summaryNode("rect", { class: "summary-fill-code summary-stroke-link", x: 20, y: 200, width: 500, height: 110, rx: 24, "stroke-width": 2, "data-only": "tall" }),
            summaryPlace(300, 164, 34, 214, [summaryIcon("lock", 0, 0, 36, "summary-ic-correct")]),
            // Only https:// goes in the transcript, with the whole address as its words.
            summaryPlace(346, 191, 80, 240, [words("summary-mono summary-ink-muted", 0, 0, "https://",
              { "data-transcript": "", "data-words": "https://tidepool.example.prizes.example/win" })]),
            summaryPlace(468, 191, 202, 240, [
              words("summary-mono summary-fade", 0, 0, "tidepool.example.", { "data-out": 31.1 }),
              words("summary-mono summary-ink-pink summary-fade", 0, 0, "tidepool.example.", { "data-in": 31.2 })
            ]),
            summaryPlace(736, 191, 86, 290, [
              words("summary-mono", 0, 0, "prizes.example"),
              summaryNode("rect", { class: "summary-stroke-accent summary-fade", x: -7, y: -28, width: 226, height: 38, rx: 6, fill: "none", "stroke-width": 3, "data-in": 26.8 })
            ]),
            summaryPlace(964, 191, 314, 290, [words("summary-mono summary-ink-muted", 0, 0, "/win")]),
            summaryLine("wide", "M950 134H470", { class: "summary-draw summary-stroke-link", "data-at": 23.2, "data-dur": 1, "data-len": 480 }),
            summaryLine("wide", "M482 124L470 134L482 144", { class: "summary-fade summary-stroke-link", "data-in": 24.1 }),
            summaryLine("tall", "M300 330H82", { class: "summary-draw summary-stroke-link", "data-at": 23.2, "data-dur": 1, "data-len": 218 }),
            summaryLine("tall", "M94 320L82 330L94 340", { class: "summary-fade summary-stroke-link", "data-in": 24.1 }),
            legend("summary-stroke-accent", "Domain: whose site it is", "Domain: prizes.example, whose site it is", 330, 280, 40, 390, 27.1),
            legend("summary-stroke-pink", "In front: the owner's choice", "In front: tidepool.example, the owner's choice", 330, 330, 40, 436, 31.4)
          ])
        ]),

        // 3. Fake buttons and scary pop-ups. Part A: adverts dressed as download buttons, and where the real
        // download is. Part B: a scareware pop-up that is just a picture, and the way out.
        summaryNode("g", { class: "summary-fade", "data-in": 38.5, "data-out": 60 }, [
          summaryHeading("Fake buttons and scary pop-ups"),
          summaryPlace(80, 150, 30, 195, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", width: 480, height: 330, rx: 14, "stroke-width": 3 }),
            words("summary-panel-title", 24, 44, "Download NoteNest"),
            summaryNode("path", { class: "summary-stroke-border", d: "M0 64H480", fill: "none", "stroke-width": 2 })
          ].concat(advert(84, 120, 60, "Ad"), advert(220, 90, 130, "Sponsored"), [
            fakeButton(110, 108, 320, 72, 12, 4, 128, 40, 180, "Download now", 40.0),
            fakeButton(182, 234, 248, 60, 10, 3, 196, 32, 236, "Get it fast", 40.4),
            summaryNode("rect", { class: "summary-stroke-accent summary-fade", x: 30, y: 90, width: 72, height: 44, rx: 10, fill: "none", "stroke-width": 3, "data-in": 42.8 }),
            summaryNode("rect", { class: "summary-stroke-accent summary-fade", x: 30, y: 226, width: 142, height: 44, rx: 10, fill: "none", "stroke-width": 3, "data-in": 43.2 }),
            summaryNode("g", { class: "summary-fade", "data-in": 43.6 }, [
              summaryNode("rect", { class: "summary-stroke-accent summary-dashed", x: 24, y: 84, width: 432, height: 120, rx: 10, fill: "none", "stroke-width": 3 }),
              summaryNode("rect", { class: "summary-stroke-accent summary-dashed", x: 24, y: 220, width: 432, height: 90, rx: 10, fill: "none", "stroke-width": 3 })
            ])
          ]), { class: "summary-fade", "data-in": 38.8, "data-out": 51.0 }),
          summaryPlace(720, 184, 50, 572, [words("summary-status summary-ink-correct", 0, 0, "Safer still:")], { class: "summary-fade", "data-in": 46.8, "data-out": 51.0 }),
          safer("shield-check", "Maker's own site", "notenest.example", "summary-mono summary-ink-amber", 720, 210, 50, 590, 47.4),
          safer("browse-download", "Official app store", "on your device", "summary-label summary-ink-muted", 720, 310, 50, 684, 48.8),

          // Part B: the scareware pop-up.
          summaryPlace(120, 160, 30, 200, [
            summaryNode("g", { class: "summary-pop", "data-in": 51.4 }, [
              summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", width: 480, height: 300, rx: 14, "stroke-width": 3 }),
              summaryNode("rect", { class: "summary-fill-card", x: 2, y: 2, width: 476, height: 46, rx: 10 }),
              words("summary-label summary-bold", 20, 33, "Security alert"),
              summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: 420, y: 9, width: 44, height: 32, rx: 6, "stroke-width": 2 }),
              words("summary-label summary-middle", 442, 33, "✕"),
              summaryIcon("browse-warning", 208, 60, 64, "summary-ic-wrong"),
              words("summary-status summary-middle summary-ink-wrong", 240, 164, "VIRUSES FOUND!"),
              words("summary-label summary-middle", 240, 204, "Call the helpline now"),
              summaryNode("rect", { class: "summary-fill-key summary-stroke-wrong", x: 120, y: 226, width: 240, height: 52, rx: 10, "stroke-width": 2 }),
              words("summary-label summary-bold summary-middle", 240, 260, "Install cleaner")
            ])
          ]),
          summaryPlace(120, 160, 30, 200, [
            summaryNode("rect", { class: "summary-stroke-accent summary-dashed", x: -12, y: -12, width: 504, height: 324, rx: 18, fill: "none", "stroke-width": 3 }),
            words("summary-status summary-middle summary-ink-amber", 240, 350, "It's just a picture", { "data-transcript": "" })
          ], { class: "summary-fade", "data-in": 53.2 }),
          summaryPlace(120, 160, 30, 200, [
            summaryNode("circle", { class: "summary-stroke-accent summary-fade", cx: 442, cy: 25, r: 28, fill: "none", "stroke-width": 3, "data-in": 56.2 }),
            summaryNode("rect", { class: "summary-stroke-accent summary-fade", x: 110, y: 216, width: 260, height: 72, rx: 14, fill: "none", "stroke-width": 3, "data-in": 56.6 })
          ]),
          summaryLine("wide", "M590 185H666", { class: "summary-draw summary-stroke-accent", "data-at": 56.4, "data-dur": 0.4, "data-len": 76 }),
          summaryPlace(680, 192, 30, 604, [words("summary-label", 0, 0, "Its own ✕ can be a trick too")], { class: "summary-fade", "data-in": 56.8, "data-transcript": "" }),
          summaryPlace(680, 300, 30, 690, [
            summaryNode("rect", { class: "summary-fill-key summary-stroke-border", y: -40, width: 72, height: 56, rx: 10, "stroke-width": 2 }),
            words("summary-status summary-middle", 36, -2, "Esc"),
            words("summary-label", 88, -12, "On a computer, Esc often leaves full screen", { "data-wrap": "430 390", "data-transcript": "" })
          ], { class: "summary-fade", "data-in": 58.2 })
        ]),

        // 4. Warnings and extensions. Part A: the browser checks a list of known harmful pages and warns, but a
        // brand-new scam isn't listed yet. Part B: two extensions, one whose access fits its job and one whose doesn't.
        summaryNode("g", { class: "summary-fade", "data-in": 60, "data-out": 77.5 }, [
          summaryHeading("Warnings and extensions"),
          summaryPlace(90, 170, 110, 190, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 320, height: 190, rx: 14, "stroke-width": 2 }),
            words("summary-panel-title", 20, 40, "Known harmful pages", { "data-transcript": "" }),
            summaryNode("path", { class: "summary-stroke-border", d: "M0 58H320", fill: "none", "stroke-width": 2 }),
            words("summary-mono", 20, 96, "bad-files.example"),
            words("summary-mono", 20, 136, "fake-login.example"),
            words("summary-mono", 20, 176, "free-game.example"),
            summaryNode("rect", { class: "summary-stroke-wrong summary-fade", x: 10, y: 152, width: 300, height: 34, rx: 6, fill: "none", "stroke-width": 2, "data-in": 61.0 })
          ], { class: "summary-fade", "data-in": 60.3, "data-out": 68.3 }),
          summaryPlace(500, 150, 30, 396, [
            summaryNode("g", { class: "summary-pop", "data-in": 61.6, "data-out": 68.3, "data-transcript": "" }, [
              summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", width: 480, height: 240, rx: 14, "stroke-width": 3 }),
              summaryIcon("browse-warning", 214, 18, 52, "summary-ic-wrong"),
              words("summary-status summary-middle summary-ink-wrong", 240, 104, "Known harmful page"),
              words("summary-label summary-middle", 240, 142, "Listed for spreading malware"),
              summaryNode("rect", { class: "summary-fill-key summary-stroke-correct", x: 150, y: 164, width: 180, height: 52, rx: 10, "stroke-width": 3 }),
              words("summary-label summary-bold summary-middle", 240, 198, "← Go back", { "data-words": "Go back" })
            ])
          ]),
          summaryPlace(540, 440, 70, 656, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 400, height: 96, rx: 12, "stroke-width": 2 }),
            words("summary-mono summary-ink-amber", 20, 38, "brand-new-scam.example"),
            words("summary-label", 20, 76, "Not listed yet: no warning")
          ], { class: "summary-fade", "data-in": 64.4, "data-out": 68.3, "data-transcript": "" }),

          // Part B: extensions.
          extension("Word Helper", "explains words you highlight", "Wants: read the page you're on",
            words("summary-status summary-ink-correct", 20, 170, "✓ Fits its job"), 130, 160, 30, 190, 68.8, 70.2),
          extension("Study Timer", "times your study sessions", "Wants: see every site you visit",
            words("summary-status summary-ink-wrong", 20, 170, "✗ Doesn't fit its job"), 670, 160, 30, 394, 73.2, 73.8),
          summaryPlace(640, 420, 270, 626, [
            words("summary-node-name summary-middle", 0, 0, "Least privilege: only the access the job needs", { "data-wrap": "0 480" })
          ], { class: "summary-fade", "data-in": 74.4, "data-transcript": "" }),
          summaryPlace(640, 476, 270, 708, [
            words("summary-label summary-middle summary-ink-muted", 0, 0, "Use the official store, and remove ones you don't use", { "data-wrap": "0 480" })
          ], { class: "summary-fade", "data-in": 75.0, "data-transcript": "" })
        ]),

        // 5. Private mode: closing every private window deletes their history, cookies and form entries, but downloads and
        // bookmarks stay, and the website and the networks on the way can still see where you go. The end picture.
        summaryNode("g", { class: "summary-fade", "data-in": 77.5 }, [
          summaryHeading("Private mode isn't invisible"),
          summaryPlace(110, 225, 30, 195, [
            summaryNode("rect", { class: "summary-fill-code summary-stroke-link", width: 480, height: 250, rx: 14, "stroke-width": 3 }),
            summaryNode("circle", { class: "summary-fill-border", cx: 24, cy: 26, r: 6 }),
            summaryNode("circle", { class: "summary-fill-border", cx: 44, cy: 26, r: 6 }),
            summaryNode("circle", { class: "summary-fill-border", cx: 64, cy: 26, r: 6 }),
            summaryNode("path", { class: "summary-stroke-border", d: "M0 52H480", fill: "none", "stroke-width": 2 }),
            summaryNode("path", { class: "summary-stroke-border", d: "M246 70V230", fill: "none", "stroke-width": 2 }),
            summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: 420, y: 8, width: 44, height: 36, rx: 6, "stroke-width": 2 }),
            words("summary-label summary-middle", 442, 34, "✕"),
            words("summary-panel-title summary-fade", 90, 35, "Private window", { "data-out": 79.7 }),
            words("summary-panel-title summary-ink-muted summary-fade", 90, 35, "Window closed", { "data-in": 80.1 }),
            summaryNode("rect", { class: "summary-stroke-accent summary-fade", x: 414, y: 2, width: 56, height: 48, rx: 12, fill: "none", "stroke-width": 3, "data-in": 79.3 }),
            summaryNode("g", { class: "summary-fade", "data-in": 78.3, "data-transcript": "" }, [
              words("summary-label summary-ink-muted", 24, 92, "Deleted on close"),
              words("summary-label summary-fade", 24, 132, "History", { "data-out": 80.5 }),
              words("summary-label summary-fade", 24, 170, "Cookies", { "data-out": 80.7 }),
              words("summary-label summary-fade", 24, 208, "Form entries", { "data-out": 80.9 })
            ]),
            words("summary-status summary-ink-correct summary-fade", 24, 170, "✓ Deleted", { "data-in": 81.3 }),
            summaryNode("g", { class: "summary-fade", "data-in": 78.8, "data-transcript": "" }, [
              words("summary-label summary-ink-muted", 266, 92, "Still kept"),
              words("summary-label", 266, 132, "Downloads"),
              words("summary-label", 266, 170, "Bookmarks")
            ])
          ], { class: "summary-fade", "data-in": 77.8 }),
          summaryPlace(700, 255, 30, 492, [
            words("summary-status", 0, 0, "Still see where you go"),
            watcher(26, "The website you visit", 82.9),
            watcher(96, "Your school or home network", 83.5),
            watcher(166, "Your internet provider", 84.1)
          ], { class: "summary-fade", "data-in": 82.3, "data-transcript": "" })
        ])
      );
    }
  };
})();
