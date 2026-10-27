// Small moving pictures ("scenes") for the front-page cards. Each hints at what its quiz or lab is about.
// A challenge or lab picks one with an optional scene field, e.g. scene: "phish" (see js/challenges.js).
// app.js asks the drawer to fill a decorative band at the top of the card, and css/style.css makes it
// move - only while the card is pointed at or focused, and never for students who ask for less motion.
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

  // Guard the Network: packets travel between computers; the firewall lets the blue one through and stops the red one.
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
  }
};
