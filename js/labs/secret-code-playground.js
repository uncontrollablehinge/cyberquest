// The "Secret Code Playground" lab. It is one terminal window with three apps, picked with tabs in any order:
// Shift (hide and reveal messages with a Caesar shift), Crack (crack a mystery message, or try every key at once)
// and Base64 (why encoding isn't encryption). style.css draws the window as a raised slab and gives each app its own colour.
// The Caesar shift is a fun puzzle, not real security - the lab says so. Everything happens here in the browser;
// nothing is sent or saved. See js/labs.js for what each field means and how to add a new lab.

// Made-up secret messages for the Crack app.
const MYSTERY_SENTENCES = [
  "meet me at the library after lunch",
  "the treasure is under the old oak tree",
  "pizza party in the science lab on friday",
  "always check the real site name",
  "the best password is a long passphrase"
];

// The terminal's apps, in tab order. Each app's colour is set in style.css from the window's data-app.
const CODE_APPS = [
  { id: "shift", icon: "🔤", name: "Shift" },
  { id: "crack", icon: "🔓", name: "Crack" },
  { id: "base64", icon: "🔁", name: "Base64" }
];

// The letters the letter row shows, in order.
const CODE_ALPHABET = "abcdefghijklmnopqrstuvwxyz";

// Moves every letter `shift` places along the alphabet, wrapping from z back to a.
// Capitals stay capitals; spaces, numbers and punctuation stay as they are.
function caesarShift(text, shift) {
  return text.replace(/[a-z]/gi, function (letter) {
    const start = letter <= "Z" ? 65 : 97; // the code for "A" or "a"
    const position = letter.charCodeAt(0) - start; // 0 for a, 1 for b ... 25 for z
    return String.fromCharCode((position + shift) % 26 + start);
  });
}

// Reads a shift as a whole number from 1 to 25 (anything else becomes the nearest one).
function clampShift(value) {
  const shift = Math.round(Number(value));
  if (!(shift >= 1)) {
    return 1; // empty, not a number, or too small
  }
  return Math.min(shift, 25);
}

// Writes text in Base64. Text is turned into bytes first (UTF-8), so accents and emoji work too.
function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

// Turns Base64 back into text - no key needed, which is the whole point of the Base64 app.
function fromBase64(code) {
  const binary = atob(code);
  const bytes = Uint8Array.from(binary, function (character) {
    return character.charCodeAt(0);
  });
  return new TextDecoder().decode(bytes);
}

// A labelled box: gives back [label, input] for one of the lab's boxes.
function labelledInput(id, labelText, type) {
  const label = document.createElement("label");
  label.className = "lab-label";
  label.htmlFor = id;
  label.textContent = labelText;
  const input = document.createElement("input");
  input.id = id;
  input.className = "lab-input";
  input.type = type;
  input.autocomplete = "off";
  input.spellcheck = false;
  return [label, input];
}

LABS.push({
  id: "secret-code-playground",
  icon: "cipher-wheel",
  scene: "cipher",
  title: "Secret Code Playground",
  summary: "Hide messages with a secret shift, crack a mystery code, and see why encoding isn't encryption.",
  intro: "People have hidden messages for thousands of years. Pick an app in the terminal below: shift letters with one of the oldest codes, crack a mystery message, or find out why encoding isn't encryption.",

  setup: function (container) {
    // Small helpers to build the page.
    function heading(text) {
      const title = document.createElement("h2");
      title.textContent = text;
      return title;
    }
    function paragraph(text, className) {
      const p = document.createElement("p");
      if (className) {
        p.className = className;
      }
      p.textContent = text;
      return p;
    }
    function outputBox() {
      const box = paragraph("", "code-output");
      box.setAttribute("aria-live", "polite");
      return box;
    }
    function smallButton(text, className) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = className;
      button.textContent = text;
      return button;
    }

    // A shift dial: a slider from 1 to 25 with - and + buttons and the number beside it. onChange runs after
    // every turn. The slider announces its own value, so the big number is hidden from screen readers.
    function dial(id, labelText, startValue, onChange) {
      const [label, slider] = labelledInput(id, labelText, "range");
      slider.className = "code-dial-slider";
      slider.min = 1;
      slider.max = 25;
      slider.step = 1;
      slider.value = startValue;
      const number = document.createElement("span");
      number.className = "code-dial-number";
      number.setAttribute("aria-hidden", "true");
      number.textContent = slider.value;
      const down = smallButton("−", "example-button code-step");
      down.setAttribute("aria-label", "Shift down by 1");
      const up = smallButton("+", "example-button code-step");
      up.setAttribute("aria-label", "Shift up by 1");

      function changed() {
        number.textContent = slider.value;
        onChange();
      }
      function set(value) {
        slider.value = clampShift(value);
        changed();
      }
      // A Caesar shift goes round in a circle (shifting by 26 is no shift at all), so the keys wrap round too:
      // + from 25 goes to 1, and − from 1 goes to 25. The slider stays a plain line from 1 to 25.
      function step(by) {
        set((Number(slider.value) - 1 + by + 25) % 25 + 1);
      }
      slider.addEventListener("input", changed);
      down.addEventListener("click", function () {
        step(-1);
      });
      up.addEventListener("click", function () {
        step(1);
      });

      const row = document.createElement("div");
      row.className = "code-dial-row";
      row.append(down, slider, up, number);
      const box = document.createElement("div");
      box.className = "code-dial";
      box.append(label, row);
      return { box: box, slider: slider, set: set };
    }

    // ---- Shift app ----
    const [messageLabel, messageBox] = labelledInput("code-message", "Your message", "text");
    messageBox.value = "attack at dawn";
    const shiftDial = dial("code-shift", "Shift", 3, updateShift);

    const modeChoice = document.createElement("fieldset");
    modeChoice.className = "lab-choice";
    const legend = document.createElement("legend");
    legend.textContent = "What do you want to do?";
    modeChoice.appendChild(legend);
    const modeButtons = {};
    for (const [mode, text] of [["encode", "Encode (hide it)"], ["decode", "Decode (reveal it)"]]) {
      const choice = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "code-mode";
      radio.value = mode;
      radio.checked = mode === "encode";
      choice.append(radio, " " + text);
      modeChoice.appendChild(choice);
      modeButtons[mode] = radio;
    }

    const shiftRow = document.createElement("div");
    shiftRow.className = "lab-row";
    shiftRow.append(shiftDial.box, modeChoice);
    // The letter row is a picture of the key, so screen readers get the same thing as one sentence.
    const lettersCaption = paragraph("", "small");
    const letters = document.createElement("div");
    letters.className = "code-letters";
    letters.setAttribute("aria-hidden", "true");
    const lettersText = paragraph("", "visually-hidden");
    const shiftResult = outputBox();

    function buildShift(panel) {
      panel.append(heading("Shift the letters"), messageLabel, messageBox, shiftRow,
        paragraph("How each letter moves:", "small"), lettersCaption, letters, lettersText,
        paragraph("Result:", "small"), shiftResult,
        paragraph("The shift number is the key: anyone who knows it can undo the code.", "small lab-tip"));
    }

    function letter(text, className) {
      const span = document.createElement("span");
      span.className = className;
      span.textContent = text;
      return span;
    }

    function updateShift() {
      const shift = clampShift(shiftDial.slider.value);
      const decoding = modeButtons.decode.checked;
      const coded = caesarShift(CODE_ALPHABET, shift);
      const message = messageBox.value;
      const lowerMessage = message.toLowerCase();

      // Top row: the alphabet. Bottom row: what each letter becomes. A column lights up when its letter is
      // one the student is looking up: on the top row to encode, on the bottom row to decode.
      const top = [];
      const bottom = [];
      for (let i = 0; i < 26; i++) {
        const used = lowerMessage.includes(decoding ? coded[i] : CODE_ALPHABET[i]) ? " code-letter-used" : "";
        top.push(letter(CODE_ALPHABET[i], "code-letter" + used));
        bottom.push(letter(coded[i], "code-letter code-letter-coded" + used));
      }
      // In two halves, a to m and then n to z, each half's plain row over its coded row: narrow screens show the
      // halves one under the other (13 columns, so the letters can be bigger), and wide ones put each row in one line.
      letters.replaceChildren(...top.slice(0, 13), ...bottom.slice(0, 13), ...top.slice(13), ...bottom.slice(13));

      if (decoding) {
        lettersCaption.textContent = "Decode: find each letter on the bottom row and swap it for the one above.";
        lettersText.textContent = "With shift " + shift + ", " + coded[0] + " turns back into a, " + coded[1] + " into b, and so on.";
      } else {
        lettersCaption.textContent = "Encode: find each letter on the top row and swap it for the one below.";
        lettersText.textContent = "With shift " + shift + ", a becomes " + coded[0] + ", b becomes " + coded[1] + ", and so on.";
      }

      // Decoding is just shifting the rest of the way round the alphabet (26 - shift).
      shiftResult.textContent = message === ""
        ? "Type a message to see it shifted."
        : caesarShift(message, decoding ? 26 - shift : shift);
    }

    // ---- Crack app ----
    const mysteryBox = paragraph("", "code-output");
    const crackDial = dial("crack-shift", "Try a shift", 1, updateCrack);
    const newMysteryButton = smallButton("New mystery", "example-button");
    const allButton = smallButton("Try all 25", "example-button");
    allButton.setAttribute("aria-expanded", "false");
    allButton.setAttribute("aria-controls", "crack-all");
    const crackButtons = document.createElement("div");
    crackButtons.className = "button-row";
    crackButtons.append(newMysteryButton, allButton);
    const crackResult = outputBox();
    const success = paragraph("", "lab-success");
    success.setAttribute("aria-live", "polite");
    const allList = document.createElement("ol");
    allList.className = "code-all";
    const allBox = document.createElement("div");
    allBox.id = "crack-all";
    allBox.hidden = true;
    allBox.append(paragraph("Every possible key, tried at once. Spot the one that makes sense, then set your shift to it.", "small"), allList);

    function buildCrack(panel) {
      panel.append(heading("Crack the code"),
        paragraph("This message was shifted by a secret number. Try shifts until it makes sense:"),
        mysteryBox, crackDial.box, crackButtons,
        paragraph("Decoded with this shift:", "small"), crackResult, success, allBox);
    }

    // The hidden sentence and its secret shift.
    const mystery = { sentence: "", shift: 1 };
    // Whether the message was readable the last time it was decoded, so the unlock sound plays once per crack.
    let wasCracked = false;

    function updateCrack() {
      const guess = clampShift(crackDial.slider.value);
      const decoded = caesarShift(caesarShift(mystery.sentence, mystery.shift), 26 - guess);
      crackResult.textContent = decoded;
      const cracked = decoded === mystery.sentence;
      success.hidden = !cracked;
      success.textContent = cracked
        ? "🎉 You cracked it! The secret shift was " + mystery.shift + ". You tried keys until one worked – that's a brute-force attack. With only 25 possible keys it's quick. Real encryption keys have so many possibilities (the smallest common kind has a 39-digit number of them) that trying them all would take far longer than the age of the universe."
        : "";
      // The unlock sound goes with the "You cracked it!" line appearing: only when the message
      // turns readable, never again while it stays readable, and never between wrong shifts.
      if (cracked && !wasCracked) soundPlay("unlock");
      wasCracked = cracked;
    }

    // Shows or hides the mystery decoded with every shift. The readable line isn't marked: spotting it is the point.
    function toggleAll() {
      const showing = allBox.hidden;
      if (showing) {
        const lines = [];
        for (let n = 1; n <= 25; n++) {
          const line = document.createElement("li");
          line.append(letter("Shift " + n + ":", "code-all-shift"), " " + caesarShift(mysteryBox.textContent, 26 - n));
          lines.push(line);
        }
        allList.replaceChildren(...lines);
      }
      allBox.hidden = !showing;
      allButton.setAttribute("aria-expanded", showing ? "true" : "false");
      allButton.textContent = showing ? "Hide the list" : "Try all 25";
    }

    // Picks a new puzzle. Math.random() is fine here - it only chooses a puzzle, it protects nothing.
    function newMystery() {
      mystery.sentence = MYSTERY_SENTENCES[Math.floor(Math.random() * MYSTERY_SENTENCES.length)];
      // 2 to 25: never 0 (it would already be readable) and never 1, because the dial starts at 1 and the puzzle
      // would open already cracked.
      mystery.shift = 2 + Math.floor(Math.random() * 24);
      mysteryBox.textContent = caesarShift(mystery.sentence, mystery.shift);
      allBox.hidden = true;
      allList.replaceChildren();
      allButton.setAttribute("aria-expanded", "false");
      allButton.textContent = "Try all 25";
      crackDial.set(1); // also redraws the decoded line
    }

    // ---- Base64 app ----
    const [base64Label, base64Message] = labelledInput("base64-message", "Your message", "text");
    base64Message.value = "attack at dawn";
    const base64Box = outputBox();
    const decodedBox = paragraph("", "code-output");

    function buildBase64(panel) {
      panel.append(heading("Encoding isn't encryption"), base64Label, base64Message,
        paragraph("In Base64, a way of writing any data with just letters, numbers and a few symbols:"),
        base64Box,
        paragraph("Turned straight back – no key needed:"),
        decodedBox,
        paragraph("Base64 is encoding, not encryption: there's no secret key, so anyone can reverse it. Hackers recognise Base64 instantly, so never use it to hide a password.", "small lab-tip"));
    }

    function updateBase64() {
      const message = base64Message.value;
      if (message === "") {
        base64Box.textContent = "Type a message to see it in Base64.";
        decodedBox.textContent = "";
        return;
      }
      const base64 = toBase64(message);
      base64Box.textContent = base64;
      decodedBox.textContent = fromBase64(base64);
    }

    // ---- The terminal window ----
    const terminal = document.createElement("div");
    terminal.className = "code-terminal";

    // The top bar is decoration: three lights and a made-up window title.
    const bar = document.createElement("div");
    bar.className = "code-terminal-bar";
    bar.setAttribute("aria-hidden", "true");
    for (const colour of ["red", "amber", "green"]) {
      bar.appendChild(letter("", "code-light code-light-" + colour));
    }
    bar.appendChild(letter("you@cyberquest: ~/secret-codes", "code-terminal-title"));

    // The apps are tabs: one tab list, and one panel per app. Panels are only hidden, never rebuilt,
    // so whatever a student typed is still there when they come back.
    const tabList = document.createElement("div");
    tabList.className = "code-tabs";
    tabList.setAttribute("role", "tablist");
    tabList.setAttribute("aria-label", "Code apps");
    const screen = document.createElement("div");
    screen.className = "code-screen";
    const builders = { shift: buildShift, crack: buildCrack, base64: buildBase64 };
    const tabs = [];
    const panels = [];

    CODE_APPS.forEach(function (app, index) {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "code-tab";
      tab.id = "code-tab-" + app.id;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "code-app-" + app.id);
      const icon = letter(app.icon, "");
      icon.setAttribute("aria-hidden", "true");
      tab.append(icon, app.name);
      tab.addEventListener("click", function () {
        openApp(index, false);
      });

      const panel = document.createElement("section");
      panel.className = "code-app";
      panel.id = "code-app-" + app.id;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      builders[app.id](panel);

      tabs.push(tab);
      panels.push(panel);
      tabList.appendChild(tab);
      screen.appendChild(panel);
    });

    // Opens one app: its tab is selected (and the only one Tab stops on), the other panels are hidden,
    // and the window takes on the app's colour.
    function openApp(chosen, moveFocus) {
      CODE_APPS.forEach(function (app, index) {
        const open = index === chosen;
        tabs[index].setAttribute("aria-selected", open ? "true" : "false");
        tabs[index].tabIndex = open ? 0 : -1;
        panels[index].hidden = !open;
      });
      terminal.dataset.app = CODE_APPS[chosen].id;
      if (moveFocus) {
        tabs[chosen].focus();
      }
    }

    // The arrow keys move between tabs (wrapping round), Home and End jump to the first and last.
    tabList.addEventListener("keydown", function (event) {
      const current = tabs.findIndex(function (tab) {
        return tab.getAttribute("aria-selected") === "true";
      });
      const last = tabs.length - 1;
      const next = {
        ArrowRight: current === last ? 0 : current + 1,
        ArrowLeft: current === 0 ? last : current - 1,
        Home: 0,
        End: last
      }[event.key];
      if (next !== undefined) {
        event.preventDefault();
        openApp(next, true);
      }
    });

    const closingNote = paragraph("🔐 The Caesar shift is a fun puzzle, not real security. Real encryption – like the padlock in your browser – uses carefully tested methods and secret keys so long that no computer could try them all.", "small lab-tip");

    messageBox.addEventListener("input", updateShift);
    modeButtons.encode.addEventListener("change", updateShift);
    modeButtons.decode.addEventListener("change", updateShift);
    newMysteryButton.addEventListener("click", newMystery);
    allButton.addEventListener("click", toggleAll);
    base64Message.addEventListener("input", updateBase64);

    terminal.append(bar, tabList, screen);
    container.append(terminal, closingNote);
    openApp(0, false);
    newMystery();
    updateShift();
    updateBase64();
  }
});
