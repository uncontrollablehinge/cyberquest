// Small moving pictures ("scenes") for the front-page cards. Each hints at what its quiz or lab is about.
// A challenge or lab picks one with an optional scene field, e.g. scene: "phish" (see js/challenges.js).
// app.js asks the drawer to fill a decorative band at the top of the card, and css/style.css makes it
// move. Scenes drift slowly, play at full speed while the card is pointed at or focused (app.js sets
// the speed), and never move for students who ask for less motion.
// The front page's welcome panel uses one too (defender), on its own wider grid.
// Drawers build their shapes with createElement / createElementNS and textContent only.

const SCENE_SVG = "http://www.w3.org/2000/svg";
const SCENE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Made-up login lines for the Log Detective scene.
const SCENE_LOG_LINES = [
  "02:14:01 FAIL jo.tan",
  "02:14:01 FAIL jo.tan",
  "02:14:02 FAIL jo.tan",
  "02:14:05 OK m.lee",
  "02:14:09 FAIL admin",
  "02:14:12 FAIL admin",
  "02:15:30 OK s.kumar",
  "02:16:44 FAIL jo.tan"
];

// Malware Detective's hex dump: each row is [before, bad bytes, after]; "DE AD" is picked out in red.
// Spot the Bug's code lines: each token is [x, width, colour a/b/c], drawn as a rounded bar.
const SCENE_HEX_ROWS = [
  ["4F 2A 9C E1 07", ""],
  ["B3 6D 10 FF 5A", ""],
  ["C2 99 ", "DE AD", " 3E"],
  ["71 0B 8F 24 A6", ""]
];
const SCENE_CODE_ROWS = [
  [[100, 34, "a"], [138, 46, "b"]],
  [[110, 28, "c"], [142, 52, "a"]],
  [[110, 60, "b"]],
  [[120, 40, "a"], [164, 30, "c"]],
  [[110, 48, "c"]],
  [[100, 22, "b"], [126, 38, "a"]],
  [[100, 14, "a"]]
];

// Makes one SVG shape with its attributes, e.g. sceneShape("circle", { cx: 10, cy: 10, r: 4 }).
function sceneShape(tag, attributes, className) {
  const shape = document.createElementNS(SCENE_SVG, tag);
  for (const [name, value] of Object.entries(attributes)) {
    shape.setAttribute(name, value);
  }
  if (className) {
    shape.setAttribute("class", className);
  }
  return shape;
}

// Most scenes are drawn on the same 220 x 96 grid, which fills the band at the top of the card.
function sceneSvg(container) {
  const svg = sceneShape("svg", { viewBox: "0 0 220 96", width: "100%", height: "100%" });
  container.appendChild(svg);
  return svg;
}

const CARD_SCENES = {
  // Spot the Phish: envelopes swim along gentle waves past a baited hook.
  phish: function (container) {
    const svg = sceneSvg(container);
    for (const y of [64, 84]) {
      // A wavy line, longer than the band so it can slide along without showing an end.
      let wave = "M-40 " + y;
      for (let x = -40; x < 260; x += 20) {
        wave += " q5 -4 10 0 t10 0";
      }
      svg.appendChild(sceneShape("path", { d: wave }, "scene-wave"));
    }
    for (const [x, y, className] of [[50, 48, "scene-envelope"], [130, 68, "scene-envelope scene-envelope-late"]]) {
      // The outer group places the envelope; the inner one moves (a CSS transform would replace the position).
      const place = sceneShape("g", { transform: "translate(" + x + " " + y + ")" });
      const envelope = sceneShape("g", {}, className);
      envelope.append(
        sceneShape("rect", { width: 18, height: 12, rx: 1.5 }),
        sceneShape("polyline", { points: "0,0 9,7 18,0" })
      );
      place.appendChild(envelope);
      svg.appendChild(place);
    }
    const hook = sceneShape("g", {}, "scene-hook");
    hook.append(
      sceneShape("line", { x1: 178, y1: 0, x2: 178, y2: 40 }),
      sceneShape("path", { d: "M178 40 v8 a5 5 0 1 1 -10 0 l3 -3" })
    );
    svg.appendChild(hook);
  },

  // Password Power-Up: each character rolls like a combination lock until it locks in, next to a padlock.
  password: function (container) {
    const row = document.createElement("div");
    row.className = "scene-reels";
    const symbols = "abcdefghijkmnpqrstuvwxyz23456789#$!?";
    for (const finalCharacter of "k9#Qz") {
      const reel = document.createElement("span");
      reel.className = "scene-reel";
      const strip = document.createElement("span");
      strip.className = "scene-strip";
      for (let i = 0; i < 10; i += 1) {
        const character = document.createElement("span");
        // Nine random characters roll past, then the reel stops on its final one.
        // Math.random() is fine here - it only picks letters for a picture.
        character.textContent = i === 9 ? finalCharacter : symbols[Math.floor(Math.random() * symbols.length)];
        strip.appendChild(character);
      }
      reel.appendChild(strip);
      row.appendChild(reel);
    }
    const padlock = sceneShape("svg", { viewBox: "0 0 18 22", width: 18, height: 22 }, "scene-padlock");
    padlock.append(
      sceneShape("path", { d: "M4 10 V6 a5 5 0 0 1 10 0 V10" }),
      sceneShape("rect", { x: 1, y: 10, width: 16, height: 11, rx: 2 })
    );
    row.appendChild(padlock);
    container.appendChild(row);
  },

  // CIA Triad: a triangle whose corners - Confidentiality, Integrity, Availability - light up in turn.
  triad: function (container) {
    const svg = sceneSvg(container);
    const corners = [["C", 172, 14], ["I", 142, 68], ["A", 202, 68]];
    const points = corners.map(function (corner) {
      return corner[1] + "," + corner[2];
    });
    svg.appendChild(sceneShape("polygon", { points: points.join(" ") }, "scene-triangle"));
    for (const [letter, x, y] of corners) {
      const corner = sceneShape("g", {}, "scene-corner");
      const label = sceneShape("text", { x: x, y: y + 4 });
      label.textContent = letter;
      corner.append(sceneShape("circle", { cx: x, cy: y, r: 10 }), label);
      svg.appendChild(corner);
    }
  },

  // Guard the Network: packets travel between computers; the firewall lets the peach one through and stops the red one.
  network: function (container) {
    const svg = sceneSvg(container);
    for (const [x1, y1, x2, y2] of [[24, 24, 104, 48], [24, 72, 104, 48], [104, 48, 196, 48]]) {
      svg.appendChild(sceneShape("line", { x1: x1, y1: y1, x2: x2, y2: y2 }, "scene-link"));
    }
    svg.appendChild(sceneShape("rect", { x: 146, y: 26, width: 6, height: 44, rx: 2 }, "scene-firewall"));
    for (const [x, y, r] of [[24, 24, 5], [24, 72, 5], [104, 48, 7], [196, 48, 5]]) {
      svg.appendChild(sceneShape("circle", { cx: x, cy: y, r: r }, "scene-node"));
    }
    svg.appendChild(sceneShape("circle", { cx: 24, cy: 24, r: 3.5 }, "scene-packet"));
    svg.appendChild(sceneShape("circle", { cx: 24, cy: 72, r: 3.5 }, "scene-packet scene-packet-bad"));
  },

  // Log Detective: login log lines scroll up, with the failed logins in red.
  logs: function (container) {
    const box = document.createElement("div");
    box.className = "scene-log-box"; // not "scene-logs": that is the band's own class
    const lines = document.createElement("div");
    lines.className = "scene-log-lines";
    // The list is drawn twice, so scrolling by half of it loops without a jump.
    for (let copy = 0; copy < 2; copy += 1) {
      for (const text of SCENE_LOG_LINES) {
        const [time, result, user] = text.split(" ");
        const line = document.createElement("div");
        const resultText = document.createElement("span");
        resultText.className = result === "FAIL" ? "scene-fail" : "scene-ok";
        resultText.textContent = result.padEnd(4, " ");
        line.append(time + " ", resultText, " " + user);
        lines.appendChild(line);
      }
    }
    box.appendChild(lines);
    container.appendChild(box);
  },

  // Secret Code Playground: a Caesar cipher wheel. The inner ring is shifted by 3, so A sits over D.
  cipher: function (container) {
    const svg = sceneSvg(container);
    for (const [radius, className, shift] of [[38, "scene-ring-outer", 0], [25, "scene-ring-inner", 3]]) {
      const ring = sceneShape("g", {}, className);
      ring.appendChild(sceneShape("circle", { cx: 170, cy: 48, r: radius + 6 }));
      for (let i = 0; i < 26; i += 1) {
        const angle = (i / 26) * 2 * Math.PI - Math.PI / 2; // start at the top and go round
        const letter = sceneShape("text", {
          x: (170 + Math.cos(angle) * radius).toFixed(1),
          y: (48 + Math.sin(angle) * radius + 3).toFixed(1)
        });
        letter.textContent = SCENE_ALPHABET[(i + shift) % 26];
        ring.appendChild(letter);
      }
      svg.appendChild(ring);
    }
  },

  // Browse Smart: a browser's address bar - the web address types itself and the padlock clicks shut.
  browse: function (container) {
    const bar = document.createElement("div");
    bar.className = "scene-addressbar";
    const padlock = sceneShape("svg", { viewBox: "0 0 14 18", width: 12, height: 16 }, "scene-bar-lock");
    padlock.append(
      sceneShape("path", { d: "M3.5 8 V5 a3.5 3.5 0 0 1 7 0 V8" }, "scene-shackle"),
      sceneShape("rect", { x: 1, y: 8, width: 12, height: 9, rx: 1.5 })
    );
    // The outer span is a window that slides over the text to uncover it letter by letter (see the CSS).
    const address = document.createElement("span");
    address.className = "scene-typed";
    const addressText = document.createElement("span");
    addressText.className = "scene-typed-text";
    addressText.textContent = "https://shop.example";
    address.appendChild(addressText);
    bar.append(padlock, address);
    container.appendChild(bar);
  },

  // Just Enough Access: a keycard passes the doors and opens only the one it should.
  access: function (container) {
    const svg = sceneSvg(container);
    [70, 106, 142, 178].forEach(function (x, index) {
      const door = sceneShape("g", {}, index === 2 ? "scene-door scene-door-allowed" : "scene-door");
      door.append(
        sceneShape("rect", { x: x, y: 14, width: 26, height: 44, rx: 2 }, "scene-door-frame"),
        sceneShape("rect", { x: x + 3, y: 17, width: 20, height: 38, rx: 1 }, "scene-door-light"),
        sceneShape("circle", { cx: x + 20, cy: 37, r: 2 })
      );
      svg.appendChild(door);
    });
    const keycard = sceneShape("g", {}, "scene-keycard");
    keycard.append(
      sceneShape("rect", { x: 74, y: 68, width: 18, height: 12, rx: 2 }),
      sceneShape("line", { x1: 74, y1: 72, x2: 92, y2: 72 })
    );
    svg.appendChild(keycard);
  },

  // Malware Detective: a scanner line sweeps over a file's hex code and the bad bytes glow red.
  scan: function (container) {
    const hex = document.createElement("div");
    hex.className = "scene-hex";
    for (const [before, bad, after] of SCENE_HEX_ROWS) {
      const row = document.createElement("div");
      row.append(before);
      if (bad) {
        const badBytes = document.createElement("span");
        badBytes.className = "scene-bad-bytes";
        badBytes.textContent = bad;
        row.append(badBytes, after);
      }
      hex.appendChild(row);
    }
    const scanner = document.createElement("div");
    scanner.className = "scene-scanner";
    container.append(hex, scanner);
  },

  // Web Weak Spots: a spider's web (the web!) with one weak strand glowing red.
  web: function (container) {
    const svg = sceneSvg(container);
    const centre = [170, 46];
    const corner = function (radius, i) {
      const angle = (i / 8) * 2 * Math.PI;
      return [(centre[0] + Math.cos(angle) * radius).toFixed(1), (centre[1] + Math.sin(angle) * radius).toFixed(1)];
    };
    for (let i = 0; i < 8; i += 1) {
      const [x, y] = corner(44, i);
      svg.appendChild(sceneShape("line", { x1: centre[0], y1: centre[1], x2: x, y2: y }, "scene-strand"));
    }
    for (const radius of [14, 28, 42]) {
      const points = [];
      for (let i = 0; i < 8; i += 1) {
        points.push(corner(radius, i).join(","));
      }
      svg.appendChild(sceneShape("polygon", { points: points.join(" ") }, "scene-strand"));
    }
    // The weak spot: two strands of the middle ring across the top of the web (225 to 315 degrees),
    // where the band isn't faded out, drawn thick with a soft red glow behind them.
    const weakPoints = [5, 6, 7].map(function (i) {
      return corner(28, i).join(",");
    }).join(" ");
    const weakSpot = sceneShape("g", {}, "scene-weak-spot");
    weakSpot.append(
      sceneShape("polyline", { points: weakPoints }, "scene-weak-glow"),
      sceneShape("polyline", { points: weakPoints }, "scene-weak-strand")
    );
    svg.appendChild(weakSpot);
  },

  // AI Security: signals flow through a small neural network; one poisoned input sends red signals.
  neural: function (container) {
    const svg = sceneSvg(container);
    const layers = [[[110, 20], [110, 48], [110, 76]], [[155, 14], [155, 38], [155, 58], [155, 82]], [[200, 34], [200, 62]]];
    for (let layer = 0; layer < 2; layer += 1) {
      const edges = sceneShape("g", {}, layer === 0 ? "scene-edges scene-edges-in" : "scene-edges scene-edges-out");
      for (const [x1, y1] of layers[layer]) {
        for (const [x2, y2] of layers[layer + 1]) {
          const poisoned = layer === 0 && y1 === 20; // the first input is the poisoned one
          edges.appendChild(sceneShape("line", { x1: x1, y1: y1, x2: x2, y2: y2 }, poisoned ? "scene-edge-poisoned" : ""));
        }
      }
      svg.appendChild(edges);
    }
    layers.forEach(function (nodes, layer) {
      for (const [x, y] of nodes) {
        const poisoned = layer === 0 && y === 20;
        svg.appendChild(sceneShape("circle", { cx: x, cy: y, r: 4.5 }, poisoned ? "scene-neuron scene-neuron-poisoned" : "scene-neuron"));
      }
    });
  },

  // Spot the Bug: lines of code in an editor, with a red squiggle under the buggy line.
  code: function (container) {
    const svg = sceneSvg(container);
    svg.appendChild(sceneShape("rect", { x: 92, y: 8, width: 120, height: 10, rx: 2 }, "scene-current-line"));
    SCENE_CODE_ROWS.forEach(function (tokens, row) {
      for (const [x, width, colour] of tokens) {
        svg.appendChild(sceneShape("rect", { x: x, y: 10 + row * 12, width: width, height: 6, rx: 3 }, "scene-token scene-token-" + colour));
      }
    });
    let squiggle = "M120 54";
    for (let i = 0; i < 9; i += 1) {
      squiggle += " q2.5 -3 5 0 t5 0";
    }
    svg.appendChild(sceneShape("path", { d: squiggle }, "scene-squiggle"));
  },

  // Password Strength Lab: a password grows dot by dot while the strength meter fills from red to green.
  meter: function (container) {
    const svg = sceneSvg(container);
    for (let i = 0; i < 8; i += 1) {
      svg.appendChild(sceneShape("circle", { cx: 112 + i * 12, cy: 26, r: 3.5 }, "scene-password-dot"));
    }
    svg.appendChild(sceneShape("rect", { x: 106, y: 46, width: 96, height: 10, rx: 5 }, "scene-meter-track"));
    // One bar per colour, green on top; CSS fades between them as the meter fills.
    for (const colour of ["red", "amber", "green"]) {
      svg.appendChild(sceneShape("rect", { x: 106, y: 46, width: 96, height: 10, rx: 5 }, "scene-meter-fill scene-meter-" + colour));
    }
  },

  // Web Address Inspector: a web address splits into its parts, and the real site name lights up.
  address: function (container) {
    const parts = document.createElement("div");
    parts.className = "scene-address-parts";
    for (const [text, className] of [["https://", "scene-part-start"], ["shop.example", "scene-part-real"], ["/sale", "scene-part-path"]]) {
      const part = document.createElement("span");
      part.className = className;
      part.textContent = text;
      if (className === "scene-part-real") {
        // An underlined copy laid over the name, which CSS fades in to light it up.
        const lit = document.createElement("span");
        lit.className = "scene-part-lit";
        lit.textContent = text;
        part.appendChild(lit);
      }
      parts.appendChild(part);
    }
    container.appendChild(parts);
  },

  // Encryption Explained: a message goes into a padlock, comes out scrambled, and a key turns it back.
  encrypt: function (container) {
    const svg = sceneSvg(container);
    svg.appendChild(sceneShape("line", { x1: 40, y1: 44, x2: 186, y2: 44 }, "scene-msg-wire"));
    for (const [x, words, className] of [
      [62, "HI SAM", "scene-msg-plain"],
      [126, "X7#QK2", "scene-msg-scrambled"],
      [150, "HI SAM", "scene-msg-unlocked"]
    ]) {
      const message = sceneShape("text", { x: x, y: 35 }, className);
      message.textContent = words;
      svg.appendChild(message);
    }
    const padlock = sceneShape("g", {}, "scene-lockbox");
    padlock.append(
      sceneShape("path", { d: "M107 26 V22 a5 5 0 0 1 10 0 V26" }, "scene-lockbox-shackle"),
      sceneShape("rect", { x: 104, y: 26, width: 16, height: 13, rx: 2 })
    );
    const key = sceneShape("g", {}, "scene-unlock-key");
    key.append(
      sceneShape("circle", { cx: 206, cy: 32, r: 5 }),
      sceneShape("path", { d: "M201 32 H188 M191 32 V36 M195 32 V35" })
    );
    svg.append(padlock, key);
  },

  // Lock It Twice: a password, then a buzzing phone with a code - and only then the tick.
  mfa: function (container) {
    const svg = sceneSvg(container);
    const field = sceneShape("g", {}, "scene-mfa-field");
    const stars = sceneShape("text", { x: 72, y: 30 });
    stars.textContent = "****";
    const plus = sceneShape("text", { x: 118, y: 30 });
    plus.textContent = "+";
    field.append(sceneShape("rect", { x: 62, y: 18, width: 50, height: 16, rx: 4 }), stars, plus);
    const phone = sceneShape("g", {}, "scene-mfa-phone");
    phone.appendChild(sceneShape("rect", { x: 134, y: 8, width: 24, height: 40, rx: 4 }));
    for (const [digits, y] of [["482", 25], ["913", 35]]) {
      const line = sceneShape("text", { x: 146, y: y }, "scene-mfa-code");
      line.textContent = digits;
      phone.appendChild(line);
    }
    svg.append(
      field,
      sceneShape("path", { d: "M129 20 q-4 8 0 16 M163 20 q4 8 0 16" }, "scene-mfa-buzz"),
      phone,
      sceneShape("path", { d: "M176 28 l6 6 l12 -14" }, "scene-mfa-tick")
    );
  },

  // What Can the Café Wi-Fi See?: Wi-Fi rises from a café cup, and a login travels past a magnifying glass -
  // readable on one trip, scrambled on the next.
  wifi: function (container) {
    const svg = sceneSvg(container);
    svg.appendChild(sceneShape("path", { d: "M50 30 h16 v8 a6 6 0 0 1 -6 6 h-4 a6 6 0 0 1 -6 -6 z M66 32 h3 a3 3 0 0 1 0 6 h-3" }, "scene-wifi-cup"));
    svg.appendChild(sceneShape("circle", { cx: 58, cy: 26, r: 1.5 }, "scene-wifi-dot"));
    // Three arcs above the cup, each a quarter of a circle around the dot.
    for (const [radius, className] of [[5, "scene-wifi-arc"], [10, "scene-wifi-arc scene-wifi-arc-2"], [15, "scene-wifi-arc scene-wifi-arc-3"]]) {
      const reach = radius * 0.7; // how far left, right and up the arc's ends are from the dot
      svg.appendChild(sceneShape("path", {
        d: "M" + (58 - reach) + " " + (26 - reach) + " A" + radius + " " + radius + " 0 0 1 " + (58 + reach) + " " + (26 - reach)
      }, className));
    }
    svg.appendChild(sceneShape("line", { x1: 78, y1: 44, x2: 214, y2: 44 }, "scene-wifi-air"));
    const glass = sceneShape("g", {}, "scene-wifi-glass");
    glass.append(
      sceneShape("circle", { cx: 170, cy: 16, r: 8 }),
      sceneShape("line", { x1: 176, y1: 22, x2: 182, y2: 28 })
    );
    svg.appendChild(glass);
    // The outer group places the login under the glass; the inner one travels (a CSS transform would replace the position).
    const place = sceneShape("g", { transform: "translate(140 40)" });
    const login = sceneShape("g", {}, "scene-wifi-login");
    for (const [words, className] of [["pw=Rocket", "scene-wifi-plain"], ["#Q7%k2x!", "scene-wifi-scrambled"]]) {
      const text = sceneShape("text", { x: 0, y: 0 }, className);
      text.textContent = words;
      login.appendChild(text);
    }
    place.appendChild(login);
    svg.appendChild(place);
  },

  // Firewall Rule Builder: a tiny rule table. An orange scanner checks the rules from the top, one row at a
  // time, with a packet beside it, and stops at the first row that matches, whose dot pulses.
  rules: function (container) {
    const svg = sceneSvg(container);
    // [y, action colour] for three rules, then the dashed "anything else" row.
    for (const [y, action] of [[10, "allow"], [26, "allow"], [42, "block"]]) {
      svg.append(
        sceneShape("circle", { cx: 84, cy: y + 5, r: 3 }, "scene-rules-dot scene-rules-" + action),
        sceneShape("rect", { x: 94, y: y + 2, width: 44, height: 6, rx: 2 }, "scene-rules-bar"),
        sceneShape("rect", { x: 144, y: y + 2, width: 52, height: 6, rx: 2 }, "scene-rules-bar")
      );
    }
    svg.appendChild(sceneShape("rect", { x: 76, y: 58, width: 124, height: 10, rx: 2 }, "scene-rules-default"));
    svg.appendChild(sceneShape("circle", { cx: 84, cy: 47, r: 6 }, "scene-rules-hit"));
    // The scanner and its packet start on the top row; CSS moves them down (and rests them on the matching row).
    const place = sceneShape("g", { transform: "translate(0 10)" });
    const scanner = sceneShape("g", {}, "scene-rules-scan");
    scanner.append(
      sceneShape("rect", { x: 76, y: 0, width: 124, height: 10, rx: 2 }, "scene-rules-scanner"),
      sceneShape("circle", { cx: 62, cy: 5, r: 3.5 }, "scene-rules-packet")
    );
    place.appendChild(scanner);
    svg.appendChild(place);
  },

  // Sign-In Log Hunt: failed sign-ins (red bars) stack up one by one; when the sixth passes the dashed alarm
  // line, the bell rings. The still picture shows them all, with the bell ringing.
  alarm: function (container) {
    const svg = sceneSvg(container);
    for (let i = 0; i < 8; i += 1) {
      svg.appendChild(sceneShape("rect", { x: 28 + i * 14, y: 50, width: 8, height: 28, rx: 2 }, "scene-alarm-bar"));
    }
    svg.appendChild(sceneShape("line", { x1: 109, y1: 42, x2: 109, y2: 86 }, "scene-alarm-line"));
    const bell = sceneShape("g", { transform: "translate(178 36)" });
    const swing = sceneShape("g", {}, "scene-alarm-bell");
    swing.append(
      sceneShape("path", { d: "M-11 12 v-9 a11 11 0 0 1 22 0 v9 l3 4 h-28 z" }),
      sceneShape("circle", { cx: 0, cy: 20, r: 3 })
    );
    bell.append(swing, sceneShape("path", { d: "M-20 -2 a20 20 0 0 1 6 -12 M20 -2 a20 20 0 0 0 -6 -12" }, "scene-alarm-ring"));
    svg.appendChild(bell);
  },

  // Sentinel Gauntlet: topics from every challenge (an email, a padlock, a packet, a question) run at the
  // Sentinel's shield one after another, and ten step dots light up like "Question 1 of 10".
  gauntlet: function (container) {
    const svg = sceneSvg(container);
    svg.appendChild(sceneShape("line", { x1: 20, y1: 34, x2: 176, y2: 34 }, "scene-gauntlet-track"));
    svg.appendChild(sceneShape("circle", { cx: 190, cy: 33, r: 15 }, "scene-gauntlet-ring"));
    const shield = sceneShape("g", { transform: "translate(179 21)" });
    shield.append(
      sceneShape("path", { d: "M11 1.5 l8.5 3.3 v6.7 c0 5.6 -3.8 9.4 -8.5 11.3 c-4.7 -1.9 -8.5 -5.7 -8.5 -11.3 v-6.7 z" }, "scene-gauntlet-shield"),
      sceneShape("path", { d: "M6.5 12 l3 3 l6 -6.5" }, "scene-gauntlet-tick")
    );
    svg.appendChild(shield);

    const tokens = [
      [sceneShape("rect", { x: -7, y: -5, width: 14, height: 10, rx: 1.5 }), sceneShape("polyline", { points: "-7,-5 0,1 7,-5" })],
      [sceneShape("path", { d: "M-3.5 -1 v-3 a3.5 3.5 0 0 1 7 0 v3" }), sceneShape("rect", { x: -5.5, y: -1, width: 11, height: 8, rx: 1.5 })],
      [sceneShape("circle", { cx: 0, cy: 0, r: 4 })],
      [sceneShape("text", { x: 0, y: 4.5 })]
    ];
    tokens[3][0].textContent = "?";
    tokens.forEach(function (parts, index) {
      // The outer group places the token at the start of the track; the inner one runs along it.
      const place = sceneShape("g", { transform: "translate(20 34)" });
      const token = sceneShape("g", {}, "scene-gauntlet-token scene-gauntlet-token-" + index);
      token.append(...parts);
      place.appendChild(token);
      svg.appendChild(place);
    });

    for (let step = 0; step < 10; step += 1) {
      const dot = sceneShape("circle", { cx: 48 + step * 13, cy: 60, r: 2.5 }, "scene-gauntlet-step");
      dot.style.setProperty("--step", step); // each dot lights a little after the one before
      svg.appendChild(dot);
    }
  },

  // The front page's welcome panel: friendly packets (green) cross a small network to a home computer, while an
  // attacker's packet (pink) keeps bouncing off the shield guarding it, which pulses when hit. It has its own
  // wider 320 x 200 grid and keeps to the right of the panel. Packets rest part-way along their links, so the
  // still picture is complete; CSS moves them from there.
  defender: function (container) {
    const svg = sceneShape("svg", { viewBox: "0 0 320 200", width: "100%", height: "100%", preserveAspectRatio: "xMaxYMid meet" });
    container.appendChild(svg);
    for (const [x1, y1, x2, y2] of [[40, 40, 150, 100], [40, 160, 150, 100], [150, 100, 258, 100], [180, 26, 244, 79]]) {
      svg.appendChild(sceneShape("line", { x1: x1, y1: y1, x2: x2, y2: y2 }, "scene-defender-link"));
    }
    for (const [x, y] of [[40, 40], [40, 160], [150, 100], [180, 26]]) {
      svg.appendChild(sceneShape("circle", { cx: x, cy: y, r: 5 }, "scene-defender-node"));
    }
    // The home computer: a screen on a stand.
    svg.appendChild(sceneShape("path", { d: "M258 88 h24 v16 h-24 z M270 104 v6 M264 110 h12" }, "scene-defender-home"));
    // The shield, with a copy behind it that swells and fades as a pulse when the attacker's packet hits.
    const shield = "M270 70 l24 9 v18 c0 15 -10 25 -24 31 c-14 -6 -24 -16 -24 -31 v-18 z";
    svg.appendChild(sceneShape("path", { d: shield }, "scene-defender-ring"));
    svg.appendChild(sceneShape("path", { d: shield }, "scene-defender-shield"));
    svg.appendChild(sceneShape("circle", { cx: 95, cy: 70, r: 3.5 }, "scene-defender-packet scene-defender-packet-a"));
    svg.appendChild(sceneShape("circle", { cx: 95, cy: 130, r: 3.5 }, "scene-defender-packet scene-defender-packet-b"));
    svg.appendChild(sceneShape("rect", { x: 232, y: 68, width: 8, height: 8, rx: 1 }, "scene-defender-attacker"));
  }
};
