// The "Password Strength Lab". A student types a made-up practice password as the combination of a vault and
// sees how long a computer would take to try every password like it, a strength bar from "Very weak" to
// "Very strong", a picture of a vault door that gets thicker and more locked as the password gets stronger,
// and a checklist of ways to make it stronger. Everything is worked out right here in the
// browser - the password is never sent anywhere or saved.
// See js/labs.js for what each field means and how to add a new lab.

const GUESSES_PER_SECOND = 1000000000; // a billion, as in Password Power-Up
const SECONDS_PER_YEAR = 31557600; // 365.25 days
const WORD_LIST_SIZE = 7776; // words in a typical passphrase word list: one for every roll of five dice (6 × 6 × 6 × 6 × 6)

// A few of the passwords people use most - attackers try lists like this first.
const COMMON_PASSWORDS = ["123456", "password", "123456789", "12345678", "12345", "qwerty", "abc123",
  "111111", "iloveyou", "letmein", "admin", "welcome", "monkey", "dragon", "football", "password1",
  "qwerty123", "000000", "1234567890", "sunshine",
  // Famous examples from a well-known web comic about passwords, so they're on attackers' lists too.
  "correct horse battery staple", "correcthorsebatterystaple", "troubador"];

// The strength bar's levels, weakest first. The bar fills one step per level. Each level starts at
// the shortest estimated time (in seconds) to try every password like it that reaches that level.
const PASSWORD_LEVELS = [
  { name: "Very weak", from: 0 },
  { name: "Weak", from: 86400 }, // a day
  { name: "Fair", from: SECONDS_PER_YEAR },
  { name: "Strong", from: 1000 * SECONDS_PER_YEAR },
  { name: "Very strong", from: 1000000 * SECONDS_PER_YEAR }
];

// What the lab says for each kind of password that attackers try early: the headline (after the level's
// name), then the warning that says why. The headline replaces the time to try every password, because a
// huge number next to "Weak" is the part a beginner remembers; that time moves to the workings line.
// (Repeats and runs have no headline here: their estimate already counts the pattern, so the time is still said.)
const PASSWORD_HEADLINES = {
  common: "attackers would guess this almost instantly.",
  swapped: "attackers would guess this almost instantly.",
  pattern: "attackers try easy patterns like this early, so it wouldn't last long."
};

const PASSWORD_WARNINGS = {
  common: "⚠️ This is one of the most common passwords. Attackers try lists of these first.",
  swapped: "⚠️ This is a common password with small changes – numbers or symbols added on, or letters swapped for look-alikes (like @ for a). Attackers' computers try these changes automatically.",
  pattern: "⚠️ This follows an easy pattern – a word, then numbers or a year. Attackers try patterns like this long before random guesses.",
  repeat: "⚠️ This repeats itself – one character over and over, or the same chunk again (like abcabc). Making it longer this way barely helps: attackers' computers try repeats early, so it's only about as strong as the part that repeats.",
  run: "⚠️ This is a run of characters in order – like 1234, abcd or qwerty (letters side by side on a keyboard). Attackers' computers try runs like these among the very first guesses, however long they are."
};

// Characters in an order people often follow, for spotting runs like "1234", "dcba" or "qwerty". The 0 is at both
// ends of the numbers because people type "0123" and also "7890" (0 comes after 9 on a keyboard).
const PASSWORD_ORDERS = ["abcdefghijklmnopqrstuvwxyz", "01234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm",
  "1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik9ol0p"]; // the last is down the keyboard's columns, as in "1qaz2wsx"

// How many characters a password has, counting as people see them: an emoji or an accented letter is one character,
// even when the computer stores it as two pieces.
function passwordLength(text) {
  if (window.Intl && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter().segment(text)).length;
  }
  return Array.from(text).length; // older browsers: one per code point, which still counts most emoji once
}

// Example practice passwords to try with one click: a common one, an easy pattern, look-alike swaps, a short
// passphrase and a long one of random words. They're for comparing, not for using.
const PASSWORD_EXAMPLES = ["qwerty123", "Summer2024!", "P@ssw0rd!", "purple tiger eats tacos",
  "orbit velvet pancake lantern mossy tuba"];

// Which kinds of characters a password uses, and how many characters each kind adds to the
// "pool" an attacker's computer has to try for every position.
// Accented letters count as letters too (\p{Ll} is any lowercase letter, \p{Lu} any capital).
function passwordKinds(text) {
  const kinds = [];
  if (/\p{Ll}/u.test(text)) {
    kinds.push({ name: "lowercase letters", size: 26 });
  }
  if (/\p{Lu}/u.test(text)) {
    kinds.push({ name: "capital letters", size: 26 });
  }
  if (/[0-9]/.test(text)) {
    kinds.push({ name: "numbers", size: 10 });
  }
  if (/[^\p{Ll}\p{Lu}0-9]/u.test(text)) {
    kinds.push({ name: "symbols or spaces", size: 33 }); // anything else, including spaces and emoji
  }
  return kinds;
}

// How many words a passphrase is made of, when it is only words split by spaces, hyphens, underscores or dots
// (like "purple tiger eats tacos" or "Orbit-Velvet-Pancake"), or 0 when it isn't. Attackers guess whole words
// from word lists, so a passphrase is only as strong as its number of words. (Capitals barely help: they try those.)
// A word is any letters, accented ones included (\p{L}), so "héllo wörld" is two words like "hello world".
function passwordWordCount(text) {
  const parts = text.trim().split(/[\s._-]+/);
  const allWords = parts.every(function (part) {
    return /^\p{L}+$/u.test(part);
  });
  return parts.length >= 2 && allWords ? parts.length : 0;
}

// Does the password follow a pattern a guesser tries early: one character or chunk repeated ("aaaa", "abcabc",
// "passwordpassword"), or runs of characters in order ("1234", "abcd", "qwerty")? Gives back
// { kind: "repeat" or "run", guesses } with roughly how many guesses that kind of pattern takes, or null.
function passwordPattern(text) {
  const chars = Array.from(text.toLowerCase()); // one per character, so an emoji isn't split in two

  // A chunk repeated: the shortest start that the rest copies, nearly twice or more (so "tiger tiger" counts).
  // Guessing it means guessing the chunk (which may itself be common), then how many times it repeats.
  for (let size = 1; size < chars.length && size * 2 - 1 <= chars.length; size++) {
    const copies = chars.every(function (char, index) {
      return index < size || char === chars[index - size];
    });
    if (copies) {
      const chunk = text.slice(0, Array.from(text).slice(0, size).join("").length);
      const chunkPattern = passwordPattern(chunk);
      const pool = passwordKinds(chunk).reduce(function (total, kind) {
        return total + kind.size;
      }, 0);
      let chunkGuesses = Math.pow(pool, size);
      const chunkKind = passwordWarningKind(chunk);
      if (chunkKind === "common" || chunkKind === "swapped") {
        chunkGuesses = COMMON_PASSWORDS.length * 1000; // a common password, maybe with a few changes
      } else if (chunkPattern) {
        chunkGuesses = Math.min(chunkGuesses, chunkPattern.guesses);
      }
      return { kind: "repeat", guesses: chunkGuesses * chars.length };
    }
  }

  // Runs: split the password into stretches where each character is the same as the one before (a repeat) or the
  // next or previous one in an order (a step). If every stretch is at least 3 long, the whole password is runs.
  // Each run is about 100 guesses (where it starts, which way, which order) for each character it has.
  function isStep(before, after) {
    return PASSWORD_ORDERS.some(function (order) {
      for (let i = 0; i < order.length - 1; i++) {
        if ((order[i] === before && order[i + 1] === after) || (order[i] === after && order[i + 1] === before)) {
          return true;
        }
      }
      return false;
    });
  }
  const stretches = [];
  let start = 0;
  let steps = 0; // how many steps (not repeats) the stretches have, to tell a run from a repeat
  for (let i = 1; i <= chars.length; i++) {
    const joined = i < chars.length && (chars[i] === chars[i - 1] || isStep(chars[i - 1], chars[i]));
    if (joined && chars[i] !== chars[i - 1]) {
      steps++;
    }
    if (!joined) {
      stretches.push(i - start);
      start = i;
    }
  }
  if (chars.length >= 3 && stretches.length <= 3 && stretches.every(function (size) { return size >= 3; })) {
    const guesses = stretches.reduce(function (total, size) {
      return total * 100 * size;
    }, 1);
    // It's a run when most of the joins are steps ("1234"); mostly the same character again ("aaaab") is a repeat.
    const joins = chars.length - stretches.length;
    return { kind: steps * 2 >= joins ? "run" : "repeat", guesses: guesses };
  }
  return null;
}

// Writes a big number in plain words, e.g. "17,576", "about 2 billion" or "about a 1 followed by 40 zeros".
function describeCount(count) {
  if (!isFinite(count)) {
    return "more than can be written";
  }
  if (count < 1000000) {
    return Math.round(count).toLocaleString("en-GB");
  }
  if (count < 1e15) {
    const units = [[1e12, "trillion"], [1e9, "billion"], [1e6, "million"]];
    const unit = units.find(function (each) {
      return count >= each[0];
    });
    return "about " + Math.round(count / unit[0]) + " " + unit[1];
  }
  return "about a 1 followed by " + Math.floor(Math.log10(count)) + " zeros";
}

// Writes a length of time in plain words, e.g. "less than a second", "about 3 minutes" or "over a million years".
function describeTime(seconds) {
  if (!isFinite(seconds) || seconds >= 999500 * SECONDS_PER_YEAR) { // just under a million would round to "1000 thousand"
    return "over a million years";
  }
  if (seconds < 1) {
    return "less than a second";
  }
  if (seconds >= 1000 * SECONDS_PER_YEAR) {
    return "about " + Math.round(seconds / SECONDS_PER_YEAR / 1000) + " thousand years";
  }
  const units = [[SECONDS_PER_YEAR, "year"], [86400, "day"], [3600, "hour"], [60, "minute"], [1, "second"]];
  const unit = units.find(function (each) {
    return seconds >= each[0];
  });
  const amount = Math.round(seconds / unit[0]);
  return "about " + amount + " " + unit[1] + (amount === 1 ? "" : "s");
}

// Turns look-alike swaps back into letters, e.g. "P@55w0rd!" -> "password".
// Numbers or symbols at the very end are dropped first, as people often just add them on.
function undoSwaps(text) {
  return text.toLowerCase()
    .replace(/[^a-z]+$/, "")
    .replace(/[@4]/g, "a")
    .replace(/3/g, "e")
    .replace(/[1!]/g, "i")
    .replace(/0/g, "o")
    .replace(/[5$]/g, "s")
    .replace(/7/g, "t");
}

// Which warning applies to a password ("common", "swapped", "repeat", "run" or "pattern"), or "" if none does.
function passwordWarningKind(text) {
  if (COMMON_PASSWORDS.includes(text.toLowerCase())) {
    return "common";
  }
  if (COMMON_PASSWORDS.includes(undoSwaps(text))) {
    return "swapped";
  }
  const pattern = passwordPattern(text); // repeats like "abcabc" and runs like "1234"
  if (pattern) {
    return pattern.kind;
  }
  // A word, then numbers, then maybe a symbol (like "Summer2024!"), or a year as the only numbers (like "2024Summer!").
  // A long random password that happens to hold a year somewhere among other numbers isn't a pattern.
  if (/^[a-z]+[0-9]+[^a-z0-9]*$/i.test(text) || /^[^0-9]*(19|20)[0-9]{2}[^0-9]*$/.test(text)) {
    return "pattern";
  }
  return "";
}

// The strength level's place in PASSWORD_LEVELS (0 = Very weak, 4 = Very strong).
// Warnings win, because attackers try those passwords first: the bar never looks strong next to a warning.
// (Repeats and runs aren't capped here: their time already counts only the guesses the pattern needs.)
function passwordLevel(seconds, warningKind) {
  let level = 0;
  PASSWORD_LEVELS.forEach(function (each, index) {
    if (seconds >= each.from) {
      level = index; // a time too big to write (Infinity) reaches every level
    }
  });
  if (warningKind === "common" || warningKind === "swapped") {
    return 0;
  }
  if (warningKind === "pattern") {
    return Math.min(level, 1);
  }
  return level;
}

// The "Ways to make it stronger" checklist: each idea, and whether the password already has it.
// They're suggestions, not rules, and the kinds are the ones that make up the pool, so the ticks show exactly
// what the estimate counted.
function passwordSuggestions(text) {
  const used = passwordKinds(text).map(function (kind) {
    return kind.name;
  });
  const length = passwordLength(text);
  return [
    { label: "12 or more characters (you have " + length + ")", met: length >= 12 },
    { label: "Lowercase letters (a–z)", met: used.includes("lowercase letters") },
    { label: "Capital letters (A–Z)", met: used.includes("capital letters") },
    { label: "Numbers (0–9)", met: used.includes("numbers") },
    { label: "Symbols or spaces (like ! ? # or a space)", met: used.includes("symbols or spaces") }
  ];
}

// The vault: a picture of a round steel door that shows the strength. The rim gets thicker with the level, and for
// each idea on the checklist that's done, its lock lights and its bolt slides out; the handle turns as you type. Screen readers skip
// it, because the summary and checklist say the same in words. CSS does the colours, the shading and the movement.
function vaultPicture() {
  const NS = "http://www.w3.org/2000/svg";
  function svgPart(tag, attributes, className) {
    const part = document.createElementNS(NS, tag);
    for (const name in attributes) {
      part.setAttribute(name, attributes[name]);
    }
    if (className) {
      part.setAttribute("class", className);
    }
    return part;
  }
  // A circle around the middle of the door, or at (x, y).
  function circle(radius, className, x, y) {
    return svgPart("circle", { cx: x === undefined ? 130 : x, cy: y === undefined ? 130 : y, r: radius }, className);
  }
  // Where the point `radius` away from the middle, at `degrees` round from the right, is.
  function around(radius, degrees) {
    const angle = degrees * Math.PI / 180;
    return {
      x: Math.round((130 + radius * Math.cos(angle)) * 10) / 10,
      y: Math.round((130 + radius * Math.sin(angle)) * 10) / 10
    };
  }

  const box = document.createElement("div");
  box.className = "vault";
  box.setAttribute("aria-hidden", "true");
  const svg = svgPart("svg", { viewBox: "0 0 260 260" });

  // Shading: gradients (light from the top left), a shadow and the door's outline. Their colours come from CSS.
  const defs = svgPart("defs", {});
  function gradient(tag, id, attributes, stops) {
    const shade = svgPart(tag, Object.assign({ id: id }, attributes));
    for (const [offset, className] of stops) {
      shade.appendChild(svgPart("stop", { offset: offset }, className));
    }
    defs.appendChild(shade);
  }
  gradient("linearGradient", "vault-steel-shade", { x1: 0, y1: 0, x2: 1, y2: 1 },
    [[0, "vault-stop-light"], [0.5, "vault-stop-mid"], [1, "vault-stop-dark"]]);
  gradient("radialGradient", "vault-door-shade", { cx: 0.4, cy: 0.35, r: 0.75 },
    [[0, "vault-stop-door-light"], [1, "vault-stop-door-dark"]]);
  gradient("linearGradient", "vault-rim-shine", { x1: 0, y1: 0, x2: 1, y2: 1 },
    [[0, "vault-stop-shine"], [0.5, "vault-stop-clear"], [1, "vault-stop-shade"]]);
  gradient("linearGradient", "vault-bar-shine", { x1: 0, y1: 0, x2: 0, y2: 1 },
    [[0, "vault-stop-clear"], [0.35, "vault-stop-shine"], [1, "vault-stop-shade"]]);
  gradient("radialGradient", "vault-knob-shade", { cx: 0.35, cy: 0.3, r: 0.8 },
    [[0, "vault-stop-light"], [1, "vault-stop-dark"]]);
  const shadow = svgPart("filter", { id: "vault-shadow", x: "-20%", y: "-20%", width: "140%", height: "140%" });
  shadow.appendChild(svgPart("feDropShadow", { dx: 0, dy: 4, stdDeviation: 4 }, "vault-shadow-drop"));
  const doorEdge = svgPart("clipPath", { id: "vault-door-clip" });
  doorEdge.appendChild(circle(100));
  defs.append(shadow, doorEdge);
  svg.appendChild(defs);

  // The frame: two hinges, brushed steel, a dark recess the bolts slide into, and rivets (placed between the bolts).
  for (const y of [70, 168]) {
    svg.appendChild(svgPart("rect", { x: 0, y: y, width: 18, height: 22, rx: 3 }, "vault-hinge"));
  }
  svg.append(circle(124, "vault-frame"), circle(108, "vault-recess"));
  for (let i = 0; i < 16; i++) {
    const spot = around(116, 11.25 + i * 22.5);
    svg.appendChild(circle(2.5, "vault-rivet", spot.x, spot.y));
  }

  // 5 bolts around the door, one per checklist idea, each beside its lock and in a group turned to its place,
  // so sliding it along x moves it outwards. They are drawn before the door: drawn back they hide under it,
  // and shut they stick out into the recess.
  const bolts = [];
  for (let i = 0; i < 5; i++) {
    const turned = svgPart("g", { transform: "rotate(" + (-90 + i * 72) + " 130 130)" });
    const bolt = svgPart("g", {}, "vault-bolt");
    bolt.append(
      svgPart("rect", { x: 228, y: 124, width: 22, height: 12, rx: 4 }, "vault-bolt-body"),
      svgPart("rect", { x: 228, y: 124, width: 22, height: 12, rx: 4 }, "vault-bolt-shine")
    );
    turned.appendChild(bolt);
    svg.appendChild(turned);
    bolts.push(bolt);
  }

  // The door, which casts a shadow: a domed face, the coloured rim (kept inside the door's edge) with a shine
  // over it, and a round plate in the middle.
  const door = svgPart("g", {}, "vault-door-group");
  door.append(circle(100, "vault-door"), circle(100, "vault-rim"), circle(100, "vault-rim-shine"), circle(46, "vault-plate"));
  svg.appendChild(door);

  // One lock per idea on the checklist, in the same order: 12 or more characters, then the four kinds.
  const locks = ["12+", "a", "A", "1", "#"].map(function (sign, index) {
    const spot = around(68, -90 + index * 72);
    const lock = svgPart("g", {}, "vault-lock" + (sign.length > 1 ? " vault-lock-small" : ""));
    const label = svgPart("text", { x: spot.x, y: spot.y + (sign.length > 1 ? 3 : 4) });
    label.textContent = sign;
    lock.append(circle(12, "vault-lock-bezel", spot.x, spot.y), circle(9, "vault-lock-light", spot.x, spot.y), label);
    svg.appendChild(lock);
    return lock;
  });

  // The handle: 3 spokes through the middle with a knob at each end, and a hub. It turns inside a group that
  // isn't turned, so its shadow always falls the same way.
  const handleShadow = svgPart("g", {}, "vault-handle-shadow");
  const handle = svgPart("g", {}, "vault-handle");
  for (const degrees of [-90, -30, 30]) {
    const start = around(32, degrees);
    const end = around(32, degrees + 180);
    handle.append(
      svgPart("line", { x1: start.x, y1: start.y, x2: end.x, y2: end.y }, "vault-spoke"),
      circle(5.5, "vault-knob", start.x, start.y),
      circle(5.5, "vault-knob", end.x, end.y)
    );
  }
  handle.appendChild(circle(12, "vault-knob"));
  handleShadow.appendChild(handle);
  svg.appendChild(handleShadow);
  box.appendChild(svg);

  // Shows a password's strength: level is its place in PASSWORD_LEVELS and ideas comes from passwordSuggestions.
  function show(text, level, ideas) {
    if (text === "") {
      delete box.dataset.level; // an open vault: grey rim, nothing shut or lit
    } else {
      box.dataset.level = level + 1; // CSS colours the rim and sets its thickness by this
    }
    // A bolt slides out only when its idea on the checklist is done, like the lock beside it.
    bolts.forEach(function (bolt, index) {
      bolt.classList.toggle("shut", ideas[index].met);
    });
    locks.forEach(function (lock, index) {
      lock.classList.toggle("on", ideas[index].met);
    });
    box.style.setProperty("--turn", passwordLength(text) * 24 + "deg");
  }

  return { box: box, show: show };
}

LABS.push({
  id: "password-strength",
  icon: "vault-dial",
  scene: "meter",
  title: "Password Strength Lab",
  summary: "Type a practice password and see how long a computer would take to guess it.",
  intro: "If a website stores its passwords badly and attackers steal a copy, their computers can try about a billion guesses every second. Type a made-up practice password as the combination of a vault, and see how long it would take to try every password like it – and what makes that time jump from seconds to centuries.",

  setup: function (container) {
    const note = document.createElement("p");
    note.className = "small lab-note";
    note.textContent = "🔒 Use a made-up practice password – never your real one. Nothing you type leaves this page or is saved.";

    const label = document.createElement("label");
    label.className = "lab-label";
    label.htmlFor = "practice-password";
    label.textContent = "Practice password";

    const input = document.createElement("input");
    input.id = "practice-password";
    input.className = "lab-input";
    input.type = "text";
    input.autocomplete = "off"; // browsers won't offer saved passwords here
    input.spellcheck = false;
    input.setAttribute("autocapitalize", "off");

    // The strength bar: 5 steps. Its level's name starts the summary line below, which is also
    // where screen readers hear it, so the steps are hidden from them.
    const strength = document.createElement("div");
    strength.className = "strength";
    const bar = document.createElement("div");
    bar.className = "strength-bar";
    bar.setAttribute("aria-hidden", "true");
    const steps = [];
    for (let i = 0; i < PASSWORD_LEVELS.length; i++) {
      const step = document.createElement("span");
      step.className = "strength-step";
      steps.push(step);
      bar.appendChild(step);
    }
    strength.appendChild(bar);

    // Screen readers hear just this one line as the student types, not the whole panel.
    // It is drawn as the vault's plaque.
    const summary = document.createElement("p");
    summary.className = "lab-summary vault-plaque";
    summary.setAttribute("aria-live", "polite");

    const warning = document.createElement("p");
    warning.className = "lab-warning";

    // The checklist: a tick (✓) or an empty circle (○) for each idea, and a hidden word that
    // tells screen readers which, because they would skip the marks.
    const ideasTitle = document.createElement("h2");
    ideasTitle.className = "lab-checklist-title";
    ideasTitle.textContent = "Ways to make it stronger";
    const ideas = document.createElement("ul");
    ideas.className = "lab-checklist";
    const ideaRows = passwordSuggestions("").map(function (idea) {
      const row = document.createElement("li");
      row.className = "lab-check";
      const mark = document.createElement("span");
      mark.className = "lab-check-mark";
      mark.setAttribute("aria-hidden", "true");
      const words = document.createElement("span"); // the label, which also carries the length
      const status = document.createElement("span");
      status.className = "visually-hidden";
      row.append(mark, words, status);
      ideas.appendChild(row);
      return { row: row, mark: mark, words: words, status: status };
    });

    function showSuggestions(text) {
      passwordSuggestions(text).forEach(function (idea, index) {
        const each = ideaRows[index];
        each.row.classList.toggle("met", idea.met);
        each.words.textContent = idea.label;
        each.mark.textContent = idea.met ? "✓" : "○";
        each.status.textContent = idea.met ? ", done" : ", not yet";
      });
    }

    const tip = document.createElement("p");
    tip.className = "small lab-tip";
    tip.textContent = "💡 Length matters most: every extra character multiplies the guesses. Attackers also guess whole words, so a strong passphrase needs six or more random, unrelated words – and it's still easy to remember.";

    // How the time is worked out: the one number not already shown above.
    const workings = document.createElement("p");
    workings.className = "small lab-tip";

    // The vault picture, and example passwords that fill the box (as in the Web Address Inspector).
    const vault = vaultPicture();
    const examples = document.createElement("div");
    examples.className = "lab-examples";
    const examplesIntro = document.createElement("p");
    examplesIntro.className = "small";
    examplesIntro.textContent = "Or try an example:";
    examples.appendChild(examplesIntro);
    for (const example of PASSWORD_EXAMPLES) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "example-button";
      button.textContent = example;
      button.addEventListener("click", function () {
        input.value = example;
        // A click is one clear action, so it always sounds the level the bar now shows, at once (even if it
        // didn't rise), and that becomes the level typing has to beat.
        clearTimeout(soundTimer);
        const level = update();
        passwordSound(level);
        heardLevel = level;
        input.focus();
      });
      examples.appendChild(button);
    }

    // The vault on one side, the box and what it says on the other (one under the other on phones).
    const controls = document.createElement("div");
    controls.className = "vault-controls";
    controls.append(label, input, strength, summary, warning, examples);
    const panel = document.createElement("div");
    panel.className = "vault-panel";
    panel.append(vault.box, controls);

    // Works everything out again each time the student types, and gives back the level the bar now shows
    // (its place in PASSWORD_LEVELS), or -1 when the box is empty.
    function update() {
      const text = input.value;
      showSuggestions(text);
      if (text === "") {
        summary.textContent = "Type a practice password above to see how strong it is.";
        strength.hidden = true;
        workings.hidden = true;
        warning.hidden = true;
        vault.show("", 0, passwordSuggestions(""));
        shownLevel = -1;
        return -1;
      }

      const kinds = passwordKinds(text);
      const pool = kinds.reduce(function (total, kind) {
        return total + kind.size;
      }, 0);
      // Every position can be any character in the pool, so the number of possible passwords
      // is pool × pool × ... once for each character: pool to the power of the length.
      const byLetters = Math.pow(pool, passwordLength(text));
      // A passphrase can also be guessed word by word: the word list's size, once for each word.
      // An attacker would use whichever way needs fewer guesses, so the lab does too.
      const words = passwordWordCount(text);
      const byWords = words ? Math.pow(WORD_LIST_SIZE, words) : Infinity;
      const possible = Math.min(byLetters, byWords);
      const warningKind = passwordWarningKind(text);
      // A repeat or a run is found by trying patterns, which needs far fewer guesses than trying everything,
      // so the time (and the bar) comes from the pattern when there is one.
      const pattern = warningKind === "repeat" || warningKind === "run" ? passwordPattern(text) : null;
      const patternFirst = pattern !== null && pattern.guesses < possible;
      const seconds = (patternFirst ? pattern.guesses : possible) / GUESSES_PER_SECOND;
      const time = describeTime(seconds);
      const level = passwordLevel(seconds, warningKind);

      // CSS colours the bar and the level's name by this.
      strength.dataset.level = level + 1;
      summary.dataset.level = level + 1;
      steps.forEach(function (step, index) {
        step.classList.toggle("filled", index <= level);
      });
      strength.hidden = false;

      const name = document.createElement("strong");
      name.textContent = PASSWORD_LEVELS[level].name;
      summary.replaceChildren(name, ": " + (PASSWORD_HEADLINES[warningKind] || (patternFirst
        ? "a computer that tries patterns like this first could find it in " + time + "."
        : "a computer could try every password like this in " + time + ".")));

      warning.textContent = PASSWORD_WARNINGS[warningKind] || "";
      warning.hidden = warning.textContent === "";

      workings.textContent = (byWords < byLetters
        ? "🧮 This is made of " + words + " words, so an attacker can guess whole words instead of letters. From a list of " +
          WORD_LIST_SIZE.toLocaleString("en-GB") + " common words, that's " + describeCount(possible) + " possible passphrases."
        : "🧮 Possible passwords of this length and kind: " + describeCount(possible) + ".") +
        (patternFirst
          ? " Trying them all would take " + describeTime(possible / GUESSES_PER_SECOND) + ", but a computer that tries patterns first needs only about " +
            describeCount(pattern.guesses) + " guesses – that's the time above."
          : warningKind
          ? " Trying them all would take " + time + ", but attackers would try this one among the first."
          : " The time above is how long a computer would take to try them all. It's only an estimate: real attackers try common passwords and patterns first.");
      workings.hidden = false;
      vault.show(text, level, passwordSuggestions(text));
      shownLevel = level;
      return level;
    }

    // Sound copies the strength bar. Nothing sounds per key: once typing pauses, one sound says the bar has
    // gone up a level. A level that falls stays silent, so deleting a character never sounds like a reward.
    let heardLevel = -1; // the level the last sound (or the last pause) settled on; -1 for an empty box
    let soundTimer = 0; // the pause that is waiting to sound, if any
    let shownLevel = -1; // the level the bar shows now (update() keeps it), so a pause reads it without redrawing

    // The sound for a level: the bright "clear" chord when the bar is full (Very strong), otherwise a "check"
    // that climbs with the level, as the bar's filled steps do.
    function passwordSound(level) {
      soundPlay(level === 4 ? "clear" : "check", level);
    }

    // Runs when typing has paused. Plays only if the bar now shows a higher level than last time, and never
    // once the lab has been left (its screen is only hidden).
    function passwordSettle() {
      if (!soundShown(input)) {
        return;
      }
      const level = shownLevel; // not update(): redrawing would make screen readers repeat the summary
      if (level > heardLevel) {
        passwordSound(level);
      }
      heardLevel = level;
    }

    input.addEventListener("input", function () {
      update();
      clearTimeout(soundTimer);
      soundTimer = setTimeout(passwordSettle, SOUND_TYPING_PAUSE);
    });
    container.append(note, panel, ideasTitle, ideas, tip, workings);
    update(); // the empty box at the start: no sound
  }
});
