// Browse Smart's animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (tabs, ring, label, addressBar, safer, extension, watcher) live inside it, so they don't add
// names to the shared scope.

// A download: an arrow down into a tray.
SUMMARY_ICONS["browse-download"] = [["path", { d: "M12 4v10.5M7.5 10L12 14.5 16.5 10" }], ["path", { d: "M5 19.5h14" }]];
// A warning: a triangle with "!", its dot drawn like the drive icon's light.
SUMMARY_ICONS["browse-warning"] = [
  ["path", { d: "M12 3.8L21.2 19.8H2.8Z" }], ["path", { d: "M12 9.5v4.8" }], ["path", { d: "M12 17h.01", "stroke-width": 2.6 }]
];
// A jigsaw piece, for a browser extension.
SUMMARY_ICONS["browse-puzzle"] = [["path", { d: "M5 8h3.5a2.5 2.5 0 0 1 5 0H17v3.5a2.5 2.5 0 0 1 0 5V20H5z" }]];

// Browse Smart: browsing safely. A copycat page's three tricks, then the padlock and the real domain, fake download
// buttons and scary pop-ups, browser warnings and extensions, and what private mode does and doesn't hide.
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

  return {
    length: 88,
    poster: 13, // the end of the opening: the copycat page with all three tricks ringed and named, and the shield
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
      { at: 77.5, until: 82, text: "A private window forgets its history, cookies and form entries once closed." },
      { at: 82, text: "Only your browser forgets: websites still see you, and networks usually do too." }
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

        // 5. Private mode: closing the window deletes its history, cookies and form entries, but downloads and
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
        ]),

        // The caption bar and the progress line (the player adds the captions over the bar).
        summaryNode("rect", { class: "summary-fill-card", y: 600, width: 1280, height: 108, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-card", y: 786, width: 540, height: 150, "data-only": "tall" }),
        summaryNode("rect", { class: "summary-fill-border", y: 712, width: 1280, height: 6, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-border", y: 944, width: 540, height: 6, "data-only": "tall" }),
        summaryNode("rect", { class: "summary-fill-accent summary-progress", y: 712, width: 1280, height: 6, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-accent summary-progress", y: 944, width: 540, height: 6, "data-only": "tall" })
      );
    }
  };
})();
