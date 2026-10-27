// The "Password Strength Lab". A student types a made-up practice password and sees how long a
// computer would take to try every password like it. Everything is worked out right here in the
// browser - the password is never sent anywhere or saved.
// See js/labs.js for what each field means and how to add a new lab.

const GUESSES_PER_SECOND = 1000000000; // a billion, as in Password Power-Up

// A few of the passwords people use most - attackers try lists like this first.
const COMMON_PASSWORDS = ["123456", "password", "123456789", "12345678", "12345", "qwerty", "abc123",
  "111111", "iloveyou", "letmein", "admin", "welcome", "monkey", "dragon", "football", "password1",
  "qwerty123", "000000", "1234567890", "sunshine"];

// Which kinds of characters a password uses, and how many characters each kind adds to the
// "pool" an attacker's computer has to try for every position.
function passwordKinds(text) {
  const kinds = [];
  if (/[a-z]/.test(text)) {
    kinds.push({ name: "lowercase letters", size: 26 });
  }
  if (/[A-Z]/.test(text)) {
    kinds.push({ name: "capital letters", size: 26 });
  }
  if (/[0-9]/.test(text)) {
    kinds.push({ name: "numbers", size: 10 });
  }
  if (/[^a-zA-Z0-9]/.test(text)) {
    kinds.push({ name: "symbols or spaces", size: 33 }); // anything else, including spaces
  }
  return kinds;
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
  const year = 31557600; // seconds in a year (365.25 days)
  if (!isFinite(seconds) || seconds >= 1000000 * year) {
    return "over a million years";
  }
  if (seconds < 1) {
    return "less than a second";
  }
  if (seconds >= 1000 * year) {
    return "about " + Math.round(seconds / year / 1000) + " thousand years";
  }
  const units = [[year, "year"], [86400, "day"], [3600, "hour"], [60, "minute"], [1, "second"]];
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

// A warning for passwords that attackers try early, or "" if there's nothing to warn about.
function passwordWarning(text) {
  if (COMMON_PASSWORDS.includes(text.toLowerCase())) {
    return "⚠️ This is one of the most common passwords. Attackers try lists of these first, so it would be guessed almost instantly.";
  }
  if (COMMON_PASSWORDS.includes(undoSwaps(text))) {
    return "⚠️ This is a common password with letters swapped for look-alike numbers or symbols (like @ for a). Attackers' computers try these swaps automatically, so it would be guessed almost instantly.";
  }
  // A word, then numbers, then maybe a symbol (like "Summer2024!"), or anything containing a year.
  if (/^[a-z]+[0-9]+[^a-z0-9]*$/i.test(text) || /(19|20)[0-9]{2}/.test(text)) {
    return "⚠️ This follows an easy pattern – a word, then numbers or a year. Attackers try patterns like this early, so the real time would be much shorter than this estimate.";
  }
  return "";
}

LABS.push({
  id: "password-strength",
  icon: "🔐",
  scene: "meter",
  title: "Password Strength Lab",
  summary: "Type a practice password and see how long a computer would take to guess it.",
  intro: "Attackers use computers that can try about a billion passwords every second. Type a made-up practice password to see how long it would take to try every password like it – and what makes that time jump from seconds to centuries.",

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

    // Screen readers hear just this one line as the student types, not the whole panel.
    const summary = document.createElement("p");
    summary.className = "lab-summary";
    summary.setAttribute("aria-live", "polite");

    // The details: a label (dt) and a value (dd) for each fact.
    const facts = document.createElement("dl");
    facts.className = "lab-facts";
    const values = {};
    for (const [key, text] of [["length", "Characters"], ["kinds", "Kinds of characters"],
      ["possible", "Possible passwords of this length and kind"], ["time", "Time to try them all"]]) {
      const term = document.createElement("dt");
      term.textContent = text;
      const value = document.createElement("dd");
      values[key] = value;
      facts.append(term, value);
    }

    const warning = document.createElement("p");
    warning.className = "lab-warning";

    const tip = document.createElement("p");
    tip.className = "small lab-tip";
    tip.textContent = "💡 Length matters most: every extra character multiplies the guesses. Four or more random, unrelated words make a strong passphrase that's easy to remember.";

    const estimateNote = document.createElement("p");
    estimateNote.className = "small lab-tip";
    estimateNote.textContent = "These are estimates for a computer trying a billion guesses a second and testing every possible password of this length and kind. Real attackers try common passwords and patterns first.";

    // Works everything out again each time the student types.
    function update() {
      const text = input.value;
      if (text === "") {
        summary.textContent = "Type a practice password above to see how strong it is.";
        facts.hidden = true;
        warning.hidden = true;
        return;
      }

      const kinds = passwordKinds(text);
      const pool = kinds.reduce(function (total, kind) {
        return total + kind.size;
      }, 0);
      // Every position can be any character in the pool, so the number of possible passwords
      // is pool × pool × ... once for each character: pool to the power of the length.
      const possible = Math.pow(pool, text.length);
      const time = describeTime(possible / GUESSES_PER_SECOND);

      values.length.textContent = text.length;
      values.kinds.textContent = kinds.map(function (kind) {
        return kind.name;
      }).join(", ");
      values.possible.textContent = describeCount(possible);
      values.time.textContent = time;
      facts.hidden = false;

      summary.textContent = text.length + (text.length === 1 ? " character" : " characters") +
        ": a computer could try every password like this in " + time + ".";

      warning.textContent = passwordWarning(text);
      warning.hidden = warning.textContent === "";
    }

    input.addEventListener("input", update);
    container.append(note, label, input, summary, facts, warning, tip, estimateNote);
    update();
  }
});
