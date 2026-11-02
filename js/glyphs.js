// The icons: a small line drawing for every challenge and lab, in the banner logo's style (round line ends, no
// fills). A challenge or lab names its drawing with its icon field, e.g. icon: "hook", and the icons written into
// index.html (the "coming soon" cards and tile, "Read the primer first") name theirs with data-glyph="...".
//
// Each drawing is a list of strokes on a 24 x 24 grid: [part, path], where path is an SVG path and part is
//   "line"      the outline (peach)
//   "mark"      the one detail that tells the story (orange): the bait on the hook, the germ on the file
//   "line-dot"  a round dot in the line colour (a path of no length, drawn thicker)
//   "mark-dot"  a round dot in the mark colour
// CSS sets the colours and the line width where each icon is used, so one drawing works at every size.
// Every top-level name in this file starts with glyph or GLYPH (classic scripts share one global scope).

const GLYPH_SVG = "http://www.w3.org/2000/svg";

const GLYPHS = {
  // Spot the Phish: a fishhook with an envelope caught as bait
  "hook": [
    ["line", "M15 3v9a5 5 0 0 1-10 0v-3l2.2 2.2"],
    ["line", "M13 3h4"],
    ["mark", "M2 2.5h7.5v5.5H2z"],
    ["mark", "M2 2.5l3.75 3 3.75-3"]
  ],
  // Password Power-Up: a password box of hidden dots, powering up
  "password-field": [
    ["line", "M4.5 7.5h15a2.5 2.5 0 0 1 2.5 2.5v4a2.5 2.5 0 0 1-2.5 2.5h-15a2.5 2.5 0 0 1-2.5-2.5v-4a2.5 2.5 0 0 1 2.5-2.5z"],
    ["line-dot", "M6 12h0"],
    ["line-dot", "M9.5 12h0"],
    ["line-dot", "M13 12h0"],
    ["mark", "M16.5 13.2l2-2 2 2"]
  ],
  // Lock It Twice: a phone confirming the second step
  "phone-check": [
    ["line", "M8.5 2h7a2.5 2.5 0 0 1 2.5 2.5v15a2.5 2.5 0 0 1-2.5 2.5h-7a2.5 2.5 0 0 1-2.5-2.5v-15a2.5 2.5 0 0 1 2.5-2.5z"],
    ["line", "M10.5 5h3"],
    ["mark", "M9 13l2.2 2.2 4-4.4"]
  ],
  // Browse Smart: a compass
  "compass": [
    ["line", "M2.5 12a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0-19 0"],
    ["line", "M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2"],
    ["mark", "M15.5 8.5L13 13l-4.5 2.5L11 11z"]
  ],
  // Just Enough Access: a keycard and its chip
  "keycard": [
    ["line", "M4.5 5.5h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z"],
    ["line", "M13 10h5.5M13 13.5h3.5"],
    ["mark", "M6.5 9h2.5a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-3.5a1 1 0 0 1 1-1z"]
  ],
  // Malware Detective: a file carrying a germ
  "infected-file": [
    ["line", "M5 2h9l5 5v15H5z"],
    ["line", "M14 2v5h5M8 10h6M8 13h3"],
    ["mark", "M12.3 17a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0"],
    ["mark", "M14.5 13.3v1.5M14.5 19.2v1.5M10.8 17h1.5M16.7 17h1.5"]
  ],
  // Guard the Network: three computers joined at a guarded hub
  "guarded-network": [
    ["line", "M3.5 2.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z"],
    ["line", "M17.5 2.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z"],
    ["line", "M10.5 18.5h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z"],
    ["line", "M7.5 7.5l2.6 3M16.5 7.5l-2.6 3M12 16v2.5"],
    ["mark", "M9 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0"]
  ],
  // Encryption Explained: a padlock and its keyhole
  "padlock": [
    ["line", "M7 10h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z"],
    ["line", "M8 10V7a4 4 0 0 1 8 0v3"],
    ["mark", "M10.6 14.6a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0"],
    ["mark", "M12 16v2.4"]
  ],
  // Web Weak Spots: a web page with a crack
  "cracked-page": [
    ["line", "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-16a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2z"],
    ["line", "M2 8h20"],
    ["line-dot", "M5 6h0"],
    ["mark", "M14 8l-2.5 4 3 2-2.5 5"]
  ],
  // AI Security: a chip with a watching eye (trust, but verify)
  "ai-chip": [
    ["line", "M7.5 6h9a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-9a1.5 1.5 0 0 1-1.5-1.5v-9a1.5 1.5 0 0 1 1.5-1.5z"],
    ["line", "M9.5 6V3M14.5 6V3M9.5 21v-3M14.5 21v-3M6 9.5H3M6 14.5H3M21 9.5h-3M21 14.5h-3"],
    ["mark", "M8.6 12s1.4-2.3 3.4-2.3 3.4 2.3 3.4 2.3-1.4 2.3-3.4 2.3-3.4-2.3-3.4-2.3z"],
    ["mark-dot", "M12 12h0"]
  ],
  // Log Detective: log lines with the suspicious one marked
  "log-lines": [
    ["line", "M8 5h13M8 9.5h9M8 18.5h11"],
    ["mark", "M8 14h13M2.5 12l2 2-2 2"]
  ],
  // CIA Triad: a triangle with its three corners lit
  "triad": [
    ["line", "M12 4L21 19.5H3z"],
    ["mark-dot", "M12 4h0"],
    ["mark-dot", "M21 19.5h0"],
    ["mark-dot", "M3 19.5h0"]
  ],
  // Spot the Bug: a beetle inside code braces
  "code-bug": [
    ["line", "M6.5 4C4.5 4 4.5 5 4.5 7v2.5c0 1-1 2.5-2 2.5 1 0 2 1.5 2 2.5V17c0 2 0 3 2 3"],
    ["line", "M17.5 4c2 0 2 1 2 3v2.5c0 1 1 2.5 2 2.5-1 0-2 1.5-2 2.5V17c0 2 0 3-2 3"],
    ["mark", "M12 8.2c1.6 0 2.6 1.6 2.6 3.8s-1 3.8-2.6 3.8-2.6-1.6-2.6-3.8 1-3.8 2.6-3.8zM12 8.2v7.6"],
    ["mark", "M9.4 10.6l-1.5-1M14.6 10.6l1.5-1M9.4 13.4l-1.5 1M14.6 13.4l1.5 1"]
  ],
  // The Sentinel Gauntlet: the banner's shield with shuffle arrows (a mixed round)
  "shuffle-shield": [
    ["line", "M12 1.8l8.5 3.3v6.6c0 5.6-3.8 9.3-8.5 11.2-4.7-1.9-8.5-5.6-8.5-11.2V5.1z"],
    ["mark", "M7.5 9h1.6c2.2 0 2.8 5 5 5h2.2M7.5 14h1.6c2.2 0 2.8-5 5-5h2.2M14.9 7.5l1.4 1.5-1.4 1.5"],
    ["mark", "M14.9 12.5l1.4 1.5-1.4 1.5"]
  ],
  // Password Strength Lab: a vault door and its handle
  "vault-dial": [
    ["line", "M2.5 12a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0-19 0"],
    ["line", "M9.6 12a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0"],
    ["mark", "M12 9.6V5.2M14.1 13.2l3.8 2.2M9.9 13.2l-3.8 2.2"]
  ],
  // Web Address Inspector: a lens over an address bar
  "address-lens": [
    ["line", "M5 8.5h8a3.5 3.5 0 0 1 3.5 3.5a3.5 3.5 0 0 1-3.5 3.5h-8a3.5 3.5 0 0 1-3.5-3.5a3.5 3.5 0 0 1 3.5-3.5z"],
    ["line", "M5 12h5"],
    ["mark", "M12.7 12a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0-7.6 0"],
    ["mark", "M19.2 14.7l2.8 2.8"]
  ],
  // Secret Code Playground: a cipher wheel and its shift
  "cipher-wheel": [
    ["line", "M2.5 12a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0-19 0"],
    ["line", "M7.5 12a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0"],
    ["line", "M12 7.5V5M12 16.5V19M7.5 12H5M16.5 12H19"],
    ["mark", "M5.4 5.3A9.5 9.5 0 0 1 16.75 3.77"],
    ["mark", "M16.75 3.77l-2.6-.3M16.75 3.77l-1.2 2.3"]
  ],
  // What Can the Café Wi-Fi See?: a cup with Wi-Fi rising like steam
  "cafe-wifi": [
    ["line", "M4.5 10h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"],
    ["line", "M15.5 11.5h1.3a2.3 2.3 0 0 1 0 4.6h-1.3M3 22h15"],
    ["mark", "M6 5.6a6 6 0 0 1 8 0M7.9 7.8a3.2 3.2 0 0 1 4.2 0"]
  ],
  // Firewall Rule Builder: a wall that stops an arrow
  "brick-wall": [
    ["line", "M12.5 4h9v16h-9zM12.5 9.3h9M12.5 14.7h9M17 4v5.3M14.8 9.3v5.4M19.2 9.3v5.4M17 14.7V20"],
    ["mark", "M2 12h7.5M7 9.5L9.5 12 7 14.5"]
  ],
  // More challenges coming soon: an empty slot
  "soon-plus": [
    ["line", "M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-12a3 3 0 0 1-3-3v-12a3 3 0 0 1 3-3z"],
    ["mark", "M12 8v8M8 12h8"]
  ],
  // More labs coming soon: a flask
  "flask": [
    ["line", "M9 3h6M10.2 3v6.2L5 18.4A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.6L13.8 9.2V3"],
    ["mark", "M7.3 15h9.4"],
    ["line-dot", "M11 18h0"],
    ["line-dot", "M13.6 17.3h0"]
  ],
  // More primers on the way: books on a shelf
  "bookshelf": [
    ["line", "M4.3 4h2.4a.8 .8 0 0 1 .8 .8v14.4a.8 .8 0 0 1-.8 .8h-2.4a.8 .8 0 0 1-.8-.8v-14.4a.8 .8 0 0 1 .8-.8z"],
    ["line", "M9.3 4h2.4a.8 .8 0 0 1 .8 .8v14.4a.8 .8 0 0 1-.8 .8h-2.4a.8 .8 0 0 1-.8-.8v-14.4a.8 .8 0 0 1 .8-.8z"],
    ["line", "M2 21h20"],
    ["mark", "M14.5 5.8l3.4-1 4.2 14.6-3.4 1z"]
  ],
  // Read the primer first: an open book and its bookmark
  "open-book": [
    ["line", "M12 6.5C10 5 7 4.5 2.5 4.5v14c4.5 0 7.5.5 9.5 2 2-1.5 5-2 9.5-2v-14C17 4.5 14 5 12 6.5zM12 6.5v14"],
    ["mark", "M15 5.2v5.6l1.5-1.2 1.5 1.2V4.8"]
  ]
};

// Builds the icon called name: an SVG of its drawing, hidden from screen readers (the name beside it says what it
// is). A name that isn't a drawing - an emoji, say - is shown as written, so a new challenge still shows something
// while its drawing is being made.
function glyphIcon(name) {
  const drawing = GLYPHS[name];
  if (!drawing) {
    const text = document.createElement("span");
    text.className = "glyph-text";
    text.setAttribute("aria-hidden", "true");
    text.textContent = name;
    return text;
  }
  const svg = document.createElementNS(GLYPH_SVG, "svg");
  svg.setAttribute("class", "glyph");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  for (const [part, path] of drawing) {
    const stroke = document.createElementNS(GLYPH_SVG, "path");
    stroke.setAttribute("class", "glyph-" + part);
    stroke.setAttribute("d", path);
    svg.appendChild(stroke);
  }
  return svg;
}

// Builds an icon to sit beside a name (the question header, "Your answers", the recap): the size of the text, with a
// small gap after.
function glyphInline(name) {
  const icon = document.createElement("span");
  icon.className = "glyph-inline";
  icon.setAttribute("aria-hidden", "true");
  icon.appendChild(glyphIcon(name));
  return icon;
}

// Draws the icons written into index.html: every element with data-glyph="<name>" gets that drawing.
function glyphFillSlots() {
  for (const slot of document.querySelectorAll("[data-glyph]")) {
    slot.replaceChildren(glyphIcon(slot.dataset.glyph));
  }
}
