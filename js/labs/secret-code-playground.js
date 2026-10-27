// The "Secret Code Playground" lab. Students hide and reveal messages with a Caesar shift, crack a
// mystery message, and see why Base64 is encoding, not encryption. The Caesar shift is a fun puzzle,
// not real security - the lab says so. Everything happens here in the browser; nothing is sent or saved.
// See js/labs.js for what each field means and how to add a new lab.

// Made-up secret messages for part 2.
const MYSTERY_SENTENCES = [
  "meet me at the library after lunch",
  "the treasure is under the old oak tree",
  "pizza party in the science lab on friday",
  "always check the real site name",
  "the best password is a long passphrase"
];

// Moves every letter `shift` places along the alphabet, wrapping from z back to a.
// Capitals stay capitals; spaces, numbers and punctuation stay as they are.
function caesarShift(text, shift) {
  return text.replace(/[a-z]/gi, function (letter) {
    const start = letter <= "Z" ? 65 : 97; // the code for "A" or "a"
    const position = letter.charCodeAt(0) - start; // 0 for a, 1 for b ... 25 for z
    return String.fromCharCode((position + shift) % 26 + start);
  });
}

// Reads a shift box as a whole number from 1 to 25 (anything else becomes the nearest one).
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

// Turns Base64 back into text - no key needed, which is the whole point of part 3.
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
  icon: "🗝️",
  scene: "cipher",
  title: "Secret Code Playground",
  summary: "Hide messages with a secret shift, crack a mystery code, and see why encoding isn't encryption.",
  intro: "People have hidden messages for thousands of years. Try one of the oldest codes, the Caesar shift, which moves every letter along the alphabet – then crack a mystery message and find out why real encryption needs much bigger secrets.",

  setup: function (container) {
    // Small helpers to build the page.
    function part(heading) {
      const section = document.createElement("section");
      section.className = "lab-part";
      const title = document.createElement("h3");
      title.textContent = heading;
      section.appendChild(title);
      return section;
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
    function stacked(label, input) {
      const wrapper = document.createElement("div"); // a label above its box
      wrapper.append(label, input);
      return wrapper;
    }
    function numberBox(id, labelText, startValue) {
      const [label, input] = labelledInput(id, labelText, "number");
      input.className = "lab-input lab-number";
      input.min = 1;
      input.max = 25;
      input.value = startValue;
      return [label, input];
    }

    // ---- 1. Shift the letters ----
    const partOne = part("1. Shift the letters");
    const [messageLabel, messageBox] = labelledInput("code-message", "Your message", "text");
    messageBox.value = "attack at dawn";
    const [shiftLabel, shiftBox] = numberBox("code-shift", "Shift (1–25)", 3);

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
    shiftRow.append(stacked(shiftLabel, shiftBox), modeChoice);
    const shiftResult = outputBox();
    partOne.append(messageLabel, messageBox, shiftRow, paragraph("Result:", "small"), shiftResult,
      paragraph("The shift number is the key: anyone who knows it can undo the code.", "small lab-tip"));

    // ---- 2. Crack the code ----
    const partTwo = part("2. Crack the code");
    const mysteryBox = paragraph("", "code-output");
    const [guessLabel, guessBox] = numberBox("crack-shift", "Try a shift (1–25)", 1);
    const newMysteryButton = document.createElement("button");
    newMysteryButton.type = "button";
    newMysteryButton.className = "example-button";
    newMysteryButton.textContent = "New mystery";
    const guessRow = document.createElement("div");
    guessRow.className = "lab-row";
    guessRow.append(stacked(guessLabel, guessBox), newMysteryButton);
    const crackResult = outputBox();
    const success = paragraph("", "lab-success");
    success.setAttribute("aria-live", "polite");
    partTwo.append(paragraph("This message was shifted by a secret number. Try shifts until it makes sense:"),
      mysteryBox, guessRow, paragraph("Decoded with this shift:", "small"), crackResult, success);

    // ---- 3. Encoding isn't encryption ----
    const partThree = part("3. Encoding isn't encryption");
    const base64Box = paragraph("", "code-output");
    const decodedBox = paragraph("", "code-output");
    partThree.append(
      paragraph("Here's your message from part 1 in Base64, a way of writing any data with just letters, numbers and a few symbols:"),
      base64Box,
      paragraph("And here it is turned straight back – no key needed:"),
      decodedBox,
      paragraph("Base64 is encoding, not encryption: there's no secret key, so anyone can reverse it. Hackers recognise Base64 instantly, so never use it to hide a password.", "small lab-tip"));

    const closingNote = paragraph("🔐 The Caesar shift is a fun puzzle, not real security. Real encryption – like the padlock in your browser – uses carefully tested methods and secret keys so long that no computer could try them all.", "small lab-tip");

    // Parts 1 and 3 both use the message from part 1.
    function updateMessage() {
      const message = messageBox.value;
      if (message === "") {
        shiftResult.textContent = "Type a message to see it shifted.";
        base64Box.textContent = "Type a message in part 1.";
        decodedBox.textContent = "Type a message in part 1.";
        return;
      }
      const shift = clampShift(shiftBox.value);
      // Decoding is just shifting the rest of the way round the alphabet (26 - shift).
      shiftResult.textContent = caesarShift(message, modeButtons.decode.checked ? 26 - shift : shift);
      const base64 = toBase64(message);
      base64Box.textContent = base64;
      decodedBox.textContent = fromBase64(base64);
    }

    // Part 2: the hidden sentence and its secret shift.
    const mystery = { sentence: "", shift: 1 };

    function updateCrack() {
      const guess = clampShift(guessBox.value);
      const decoded = caesarShift(caesarShift(mystery.sentence, mystery.shift), 26 - guess);
      crackResult.textContent = decoded;
      const cracked = decoded === mystery.sentence;
      success.hidden = !cracked;
      success.textContent = cracked
        ? "🎉 You cracked it! The secret shift was " + mystery.shift + ". You tried keys until one worked – that's a brute-force attack. With only 25 possible keys it's quick. Real encryption keys have so many possibilities (the smallest common kind has a 39-digit number of them) that trying them all would take far longer than the age of the universe."
        : "";
    }

    // Picks a new puzzle. Math.random() is fine here - it only chooses a puzzle, it protects nothing.
    function newMystery() {
      mystery.sentence = MYSTERY_SENTENCES[Math.floor(Math.random() * MYSTERY_SENTENCES.length)];
      mystery.shift = 1 + Math.floor(Math.random() * 25); // 1 to 25, so it's never already readable
      mysteryBox.textContent = caesarShift(mystery.sentence, mystery.shift);
      guessBox.value = 1;
      updateCrack();
    }

    messageBox.addEventListener("input", updateMessage);
    shiftBox.addEventListener("input", updateMessage);
    modeButtons.encode.addEventListener("change", updateMessage);
    modeButtons.decode.addEventListener("change", updateMessage);
    guessBox.addEventListener("input", updateCrack);
    newMysteryButton.addEventListener("click", newMystery);

    container.append(partOne, partTwo, partThree, closingNote);
    newMystery();
    updateMessage();
  }
});
