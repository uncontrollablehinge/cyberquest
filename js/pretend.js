// Pretend addresses: every web and email address on this site ends in ".example", like shop.example or
// security@shopsmart.example. That ending is kept for teaching (RFC 2606): no real website can ever use it, so an
// example address can never open a real site, however a student types it.
//
// We don't use everyday endings like .com with made-up names: many simple names (shop.com, mail.com) already belong
// to real sites, a name that is unused today can be registered tomorrow, and listing look-alike names on a teaching
// site would point scammers at the names worth grabbing.
//
// But beginners don't know ".example" stands for ".com", so this file helps the pages say so:
//   pretendHas(value)      does some text (or any text in an object or list) have a pretend address?
//   pretendMark(pieces)    marks each pretend ending in a list of text and elements (an address already split
//                          with <wbr> stays split), so students see which part is pretend
//   pretendChip()          the small "✱ Pretend ending, read it as .com" chip beside an address (decoration only:
//                          screen readers skip it and hear the note instead)
//   pretendNote(...)       the note that explains it in words, shown once in each place (a quiz, a lab, a
//                          summary's transcript)
// Pages find their pretend addresses by their text, so new content is covered with no extra field, and nothing here
// names a challenge. Top-level names start with pretend/PRETEND; it uses nothing.

// ".example" at the very end of a name: followed by nothing, or by something that can't continue a name ("/", ">",
// a space, a full stop that ends a sentence). So shop.example/sale counts, but www.example.com (a real, reserved
// .com address) and the "example" in "for example" don't.
const PRETEND_ENDING = /\.example(?=$|[^\w.-]|\.(?![\w-]))/;
const PRETEND_WORDS = {
  lead: "About the addresses here:",
  body: "the made-up ones end in .example, a pretend ending kept for teaching. Read it as an everyday ending like " +
    ".com, .net or .sg. No real website can ever use .example, so they can't open anything."
};

// True when some text, or any text inside an object or list, has a pretend address.
function pretendHas(value) {
  if (typeof value === "string") {
    return PRETEND_ENDING.test(value);
  }
  return value !== undefined && value !== null && PRETEND_ENDING.test(JSON.stringify(value));
}

// Gives back the same pieces with each pretend ending's "example" wrapped in span.pretend-ending. The text is read
// as a whole, so an address already split after each "." (into "shop.", <wbr>, "example>") is still found; elements
// such as <wbr> pass through unchanged. The words are the same for screen readers. Give `continues` as true when
// the text carries on in the next line (an address split over two evidence lines, "shopsmart.example." then
// "account-verify.example/login"): then a ".example." at the very end is the middle of a name, not its ending.
function pretendMark(pieces, continues) {
  // The text of all the pieces together, and where each piece starts in it.
  let whole = "";
  const starts = pieces.map(function (piece) {
    const start = whole.length;
    if (typeof piece === "string") {
      whole += piece;
    }
    return start;
  });
  if (continues) {
    whole += "x"; // stands for the next line's first letter, so a final "." reads as part of the name
  }
  const endings = [];
  const finder = new RegExp(PRETEND_ENDING.source, "g");
  let found;
  while ((found = finder.exec(whole)) !== null) {
    endings.push(found.index + 1); // where "example" starts (after its dot)
  }
  if (endings.length === 0) {
    return pieces.slice();
  }

  const marked = [];
  pieces.forEach(function (piece, index) {
    if (typeof piece !== "string") {
      marked.push(piece); // a <wbr> or another element
      return;
    }
    let at = starts[index];
    const end = at + piece.length;
    for (const from of endings) {
      // "example" has no break point inside it, so it always sits inside one piece.
      if (from < at || from + 7 > end) continue;
      if (from > at) marked.push(whole.slice(at, from));
      const ending = document.createElement("span");
      ending.className = "pretend-ending";
      ending.textContent = "example";
      marked.push(ending);
      at = from + 7;
    }
    if (at < end) marked.push(whole.slice(at, end));
  });
  return marked;
}

// The chip beside a pretend address. Plain text, never a link or a button, and hidden from screen readers.
function pretendChip() {
  const chip = document.createElement("span");
  chip.className = "pretend-chip";
  chip.setAttribute("aria-hidden", "true");
  chip.textContent = "✱ Pretend ending, read it as .com";
  return chip;
}

// The note, in words: "About the addresses here: …", plus an optional extra sentence.
function pretendNote(className, extra) {
  const note = document.createElement("p");
  note.className = "pretend-note" + (className ? " " + className : "");
  note.append(...pretendNoteParts(extra));
  return note;
}

// The note's parts, for an element that already exists on the page (the quiz's #pretend-note).
function pretendNoteParts(extra) {
  const mark = document.createElement("span");
  mark.className = "pretend-note-mark";
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = "✱";
  const words = document.createElement("span");
  const lead = document.createElement("strong");
  lead.textContent = PRETEND_WORDS.lead;
  words.append(lead, " " + PRETEND_WORDS.body + (extra ? " " + extra : ""));
  return [mark, words];
}
