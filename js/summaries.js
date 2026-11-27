// Animated summaries: a one-minute moving recap at the top of a primer, played like a silent video with captions.
// A challenge's primer picks one with an optional summary field, e.g. summary: "triad" (see js/challenges.js), and
// js/summary-player.js plays it. This file holds what the summaries share: the format below, the drawing helpers and
// the shared line icons. Each summary is its own file, js/summaries/<name>.js (loaded after this one, in card order),
// whose only top-level statements are SUMMARIES.<name> = ... and any icons of its own, which it adds to SUMMARY_ICONS
// named "<name>-<icon>" so no summary can overwrite another's. A summary keeps its helpers inside itself.
//
// Each summary is { length, poster, chapters, captions, draw }:
//   length    how long it plays, in seconds
//   poster    the moment shown still before Play (Play always starts at 0:00)
//   chapters  [{ title, start }], in order; the chapter buttons and the transcript's headings
//   captions  [{ at, until, text }]: the words, one sentence each (the last has no until); the player wraps them
//   draw(svg) adds the picture's parts to the player's <svg>
//
// and three optional fields that make it more than something to watch:
//   opening     { length, poster, captions, draw(svg) }: a short scene before the summary's own first moment that
//               asks the student something ("Would you click this?") and shows what happens. Its times (poster,
//               captions, and the data- times of what its draw adds) count from 0:00; the player moves everything
//               else later by its length, so the rest of the summary keeps its own times. Chapter 1 starts at 0:00
//               and includes it. Its poster is the picture shown before Play.
//   checkpoint  { at, question, evidence, options: [{ text, right }], why }: one "Your turn" pause. Playing past
//               at stops the summary and asks the question about a new example (evidence is an optional line shown
//               in a code box), with 2 or 3 short answers, one of them right, then explains why. Never use a
//               question, example or answer from the challenge's quiz.
//   effects     { attacks: [s], allClear: s, zooms: [{ at, dur, wide: [x, y, scale], tall: [x, y, scale] }] }: a
//               red flash and a shake at each moment an attack lands, a green flash at the all-clear (usually the
//               closing checklist), and camera pushes on the detail being read (zooming at x, y on each grid, in,
//               held, then out). A point p moves to x + (p - x) * scale, so check the heading and the words being
//               read stay inside the picture.
// Times in checkpoint and effects are the summary's own, like everything in draw.
//
// Sound effects (js/sound.js), off until a student turns them on:
//   sounds          [{ at, sound, step }]: when each sound plays, in the summary's own seconds. sound names one of
//                   SOUND_EFFECTS in js/sound.js (step, 0 to 5, makes "clue" and "check" climb). Only mark something
//                   that visibly happens at that moment (a part popping in, a line drawn, a counter ticking): a
//                   sound never tells anything the picture and captions don't.
//   opening.sounds  the same, for the opening, in the opening's own seconds.
// The player adds the sounds every summary shares, so they are never listed: "attack" at each of effects.attacks,
// "clear" at effects.allClear, "whoosh" at each camera push, a chime when the "Your turn" pause opens, a ding or a
// soft bonk for the answer, and a closing sting at the end card.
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
//   data-zoom              "wideX wideY wideScale tallX tallY tallScale": where and how far a .summary-zoom part
//                          zooms (summaryZoom sets it)
// The player draws the subtitle strip along the bottom (the captions, and the progress line on its top edge), so
// a summary's own parts stay above y 590 in the wide layout and 770 in the tall one.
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
  drive: [["rect", { x: 3, y: 7, width: 18, height: 10, rx: 2 }], ["path", { d: "M6.5 12h6" }], ["path", { d: "M17 12h.01", "stroke-width": 2.6 }]],
  // A mouse pointer, its tip near the top left (5, 3).
  pointer: [["path", { d: "M5 3v15l4-3.5 2.6 5.6 2.6-1.2-2.6-5.5H17z" }]]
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

// --- Helpers for openings and effects (the player uses the last three too) ---

// A mouse pointer at (wideX, wideY) / (tallX, tallY) that drifts by move ("dx dy tallDx tallDy") from at, for dur.
function summaryPointer(wideX, wideY, tallX, tallY, at, dur, move) {
  return summaryPlace(wideX, wideY, tallX, tallY, [
    summaryNode("g", { class: "summary-move", "data-at": at, "data-dur": dur, "data-move": move }, [
      summaryIcon("pointer", -12, -7, 56, "summary-pointer")
    ])
  ]);
}

// A tilted red stamp that pops in at at, centred on where it is placed, e.g. "TRAP! Phishing". Its box grows with
// the words (about 24 units a letter at 44), so keep them to 18 letters or fewer: then it fits the tall grid. It is
// meant to cover what it lands on (check-summary.py lets it).
function summaryStamp(words, at, attributes) {
  const width = words.length * 24 + 64;
  return summaryNode("g", Object.assign({ class: "summary-stamp", transform: "rotate(-7)" }, attributes), [
    summaryNode("g", { class: "summary-pop", "data-in": at }, [
      summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", x: -width / 2, y: -56, width: width, height: 76, rx: 10, "stroke-width": 4 }),
      summaryNode("text", { class: "summary-heading summary-ink-wrong", y: -2 }, words)
    ])
  ]);
}

// A group that shakes for half a second from at (an attack landing).
function summaryShake(at, children) {
  return summaryNode("g", { class: "summary-shake", "data-at": at }, children);
}

// A camera push from at, for dur, around (x, y) by scale in each layout (wide and tall are [x, y, scale]). It zooms in,
// holds and zooms back out, or with holds it zooms in and stays.
function summaryZoom(at, dur, wide, tall, children, holds) {
  return summaryNode("g", {
    class: holds ? "summary-zoom-in" : "summary-zoom", "data-at": at, "data-dur": dur, "data-zoom": wide.concat(tall).join(" ")
  }, children);
}

// One soft flash of colour over the whole picture at at: "wrong" (red, an attack) or "correct" (green, all clear).
function summaryFlash(kind, at) {
  return summaryNode("rect", { class: "summary-flash summary-flash-" + kind, width: 1280, height: 960, "data-at": at });
}

// A scene's heading, centred at the top (two lines in the tall layout when it is long).
function summaryHeading(words, attributes) {
  return summaryPlace(640, 82, 270, 106, [
    summaryNode("text", Object.assign({ class: "summary-heading", "data-wrap": "1100 500" }, attributes), words)
  ]);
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

const SUMMARIES = {};
