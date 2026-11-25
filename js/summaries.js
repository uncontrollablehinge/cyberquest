// Animated summaries: a one-minute moving recap at the top of a primer, played like a silent video with captions.
// A challenge's primer picks one with an optional summary field, e.g. summary: "triad" (see js/challenges.js), and
// js/summary-player.js plays it. This file only holds the summaries: their words, timings and pictures.
//
// Each summary is { length, poster, chapters, captions, draw }:
//   length    how long it plays, in seconds
//   poster    the moment shown still before Play (Play always starts at 0:00)
//   chapters  [{ title, start }], in order; the chapter buttons and the transcript's headings
//   captions  [{ at, until, text }]: the words, one sentence each (the last has no until); the player wraps them
//   draw(svg) adds the picture's parts to the player's <svg>
//
// Every summary has two layouts: wide (a 1280 x 720 grid, for laptops and phones turned sideways) and tall
// (540 x 960, for phones held upright). Parts are the same size in both; only where they sit changes. So no text
// may be smaller than 24 on either grid: that keeps it at 14px or more where students read it.
// Parts say where they go and when they move with data- attributes, which the player reads:
//   data-wide / data-tall  the part's SVG transform in each layout, e.g. "translate(640 160)"
//   data-only              "wide" or "tall" for a part that exists in one layout only
//   data-move              "dx dy tallDx tallDy": how far a .summary-move, .summary-move-in or .summary-flood part travels
//   data-wrap              "wideWidth tallWidth": wrap this text into lines that wide (0 = never wrap)
//   data-in / data-out     when it appears and leaves (seconds); data-at / data-dur when it moves;
//   data-len               a drawn line's length; data-n how many times a flood packet runs
//   data-transcript        these on-screen words also go in the transcript (the captions always do)
// Parts are built with createElementNS, setAttribute and textContent only, like the card scenes.

const SUMMARY_SVG = "http://www.w3.org/2000/svg";

// Makes one SVG element. Children can be a list of elements, or a string, which becomes its text.
function summaryNode(tag, attributes, children) {
  const node = document.createElementNS(SUMMARY_SVG, tag);
  for (const [name, value] of Object.entries(attributes || {})) {
    node.setAttribute(name, String(value));
  }
  if (typeof children === "string") {
    node.textContent = children;
  } else if (children) {
    node.append(...children);
  }
  return node;
}

// A group placed at (wideX, wideY) in the wide layout and (tallX, tallY) in the tall one.
function summaryPlace(wideX, wideY, tallX, tallY, children, attributes) {
  const place = {
    "data-wide": "translate(" + wideX + " " + wideY + ")",
    "data-tall": "translate(" + tallX + " " + tallY + ")"
  };
  return summaryNode("g", Object.assign(place, attributes), children);
}

// The line icons, drawn once and reused with <use>. Each is drawn in currentColor, so its colour comes from a class.
const SUMMARY_ICONS = {
  person: [["circle", { cx: 12, cy: 8, r: 3.6 }], ["path", { d: "M4.5 20.5c0-4.2 3.4-6.8 7.5-6.8s7.5 2.6 7.5 6.8" }]],
  lock: [["rect", { x: 5, y: 10.5, width: 14, height: 10, rx: 2 }], ["path", { d: "M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5" }]],
  "lock-open": [["rect", { x: 5, y: 10.5, width: 14, height: 10, rx: 2 }], ["path", { d: "M8 10.5V7.5a4 4 0 0 1 7.6-1.8M12 14.5v2.5" }]],
  key: [["circle", { cx: 7.5, cy: 12, r: 3.5 }], ["path", { d: "M11 12h10M17.5 12v3M20.5 12v2.5" }]],
  eye: [["path", { d: "M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" }], ["circle", { cx: 12, cy: 12, r: 2.8 }]],
  "shield-check": [["path", { d: "M12 3l7 2.8v5.2c0 4.6-3 8.2-7 10-4-1.8-7-5.4-7-10V5.8z" }], ["path", { d: "M8.8 12.2l2.2 2.2 4.4-4.6" }]],
  clock: [["circle", { cx: 12, cy: 12, r: 8.5 }], ["path", { d: "M12 7.5V12l3 2" }]],
  fingerprint: [["path", { d: "M7 5.2A8 8 0 0 1 20 12v1.5M4 12a8 8 0 0 1 1.2-4.2M8 20.5V13a4 4 0 0 1 8 0v2.5M12 13v8M4.5 16.5c.4-1 .5-2 .5-3.5M19.5 17.5c.3-.9.5-1.8.5-2.5" }]],
  drive: [["rect", { x: 3, y: 7, width: 18, height: 10, rx: 2 }], ["path", { d: "M6.5 12h6" }], ["path", { d: "M17 12h.01", "stroke-width": 2.6 }]]
};

function summaryIcons() {
  const symbols = Object.entries(SUMMARY_ICONS).map(function ([name, shapes]) {
    const lines = summaryNode("g", {
      fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round"
    }, shapes.map(function ([tag, attributes]) { return summaryNode(tag, attributes); }));
    return summaryNode("symbol", { id: "summary-i-" + name, viewBox: "0 0 24 24" }, [lines]);
  });
  return summaryNode("defs", {}, symbols);
}

function summaryIcon(name, x, y, size, colour) {
  return summaryNode("use", { href: "#summary-i-" + name, x: x, y: y, width: size, height: size, class: colour });
}

// A scene's heading, centred at the top (two lines in the tall layout when it is long).
function summaryHeading(words, attributes) {
  return summaryPlace(640, 82, 270, 106, [
    summaryNode("text", Object.assign({ class: "summary-heading", "data-wrap": "1100 500" }, attributes), words)
  ]);
}

// A lettered corner of the triad (C, I or A), popping in at `at` seconds.
function summaryCorner(letter, wideX, wideY, tallX, tallY, at) {
  return summaryPlace(wideX, wideY, tallX, tallY, [
    summaryNode("g", { class: "summary-pop", "data-in": at }, [
      summaryNode("circle", { class: "summary-fill-card summary-stroke-accent", r: 42, "stroke-width": 3 }),
      summaryNode("text", { class: "summary-node-letter", y: 14 }, letter)
    ])
  ]);
}

// One of the three wishes for the photos on your phone, which later slides into its corner of the triad.
function summaryWish(wideX, wideY, tallX, tallY, at, width, icon, words, move) {
  const half = width / 2;
  const card = summaryNode("g", { class: "summary-pop", "data-in": at, "data-out": 9.1 }, [
    summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -half, y: -34, width: width, height: 68, rx: 14, "stroke-width": 2 }),
    summaryIcon(icon, 16 - half, -18, 36, "summary-ic-link"),
    summaryNode("text", { class: "summary-wish", x: 64 - half, y: 9, "data-transcript": "" }, words)
  ]);
  const slide = move ? summaryNode("g", { class: "summary-move", "data-at": 8.7, "data-dur": 0.6, "data-move": move }, [card]) : card;
  return summaryPlace(wideX, wideY, tallX, tallY, [slide]);
}

// A small square of traffic that travels from where it is placed, by data-move.
function summaryPacket(wideX, wideY, tallX, tallY, move, attributes) {
  return summaryPlace(wideX, wideY, tallX, tallY, [
    summaryNode("rect", Object.assign({ x: -10, y: -10, width: 20, height: 20, rx: 4, "data-move": move }, attributes))
  ]);
}

// A person icon (80 or 64 across) with an optional label under it.
function summaryPerson(size, label) {
  const parts = [summaryIcon("person", -size / 2, size === 80 ? -60 : -size / 2, size, "summary-ic-link")];
  if (label) {
    parts.push(summaryNode("text", { class: "summary-label summary-middle", y: 58 }, label));
  }
  return parts;
}

// A drawn line or path that exists in one layout only.
function summaryLine(only, d, attributes) {
  return summaryNode("path", Object.assign({ d: d, fill: "none", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", "data-only": only }, attributes));
}

// The phone full of photos in the opening.
function summaryPhone() {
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

const SUMMARIES = {};

// The CIA Triad: what security protects. Confidentiality, integrity and availability, each with a picture from the
// primer's own examples, then the three as a checklist.
SUMMARIES.triad = {
  length: 70,
  poster: 12.9, // the end of the opening: the triangle with all three names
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
    { at: 17, until: 21, text: "Encryption scrambles the message on its way." },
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
        summaryPlace(565, 250, 195, 320, [summaryNode("g", { class: "summary-pop", "data-in": 0.6, "data-out": 8.6 }, summaryPhone())]),
        summaryWish(640, 160, 270, 250, 4, 340, "lock", "Nobody else sees them"),
        summaryWish(330, 300, 270, 650, 5.2, 400, "shield-check", "They stay as you took them", "70 140 -160 -90"),
        summaryWish(950, 300, 270, 735, 6.4, 410, "clock", "They're there when you look", "-70 140 160 -175"),
        summaryLine("wide", "M640 160L400 440H880Z", { class: "summary-draw summary-stroke-accent", "data-at": 8.7, "data-dur": 1, "data-len": 1220 }),
        summaryLine("tall", "M270 290L110 560H430Z", { class: "summary-draw summary-stroke-accent", "data-at": 8.7, "data-dur": 1, "data-len": 950 }),
        summaryCorner("C", 640, 160, 270, 290, 9.2),
        summaryCorner("I", 400, 440, 110, 560, 9.3),
        summaryCorner("A", 880, 440, 430, 560, 9.4),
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
        summaryCorner("C", 640, 160, 70, 260, 59.6),
        summaryCorner("I", 400, 440, 70, 420, 60.8),
        summaryCorner("A", 880, 440, 70, 580, 62),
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
