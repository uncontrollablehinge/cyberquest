// The "Web Address Inspector" lab, drawn as a Pretend Browser. A student types or pastes a web address into
// its address bar and sees it taken apart: the address is drawn once with each part labelled, a lens shows
// where the real site name is, and a verdict says where the link really goes, with the tricks pointed out. The address is only read as text, using the browser's
// built-in address reader (URL) - it is never opened, visited or fetched, and never shown as a link.
// See js/labs.js for what each field means and how to add a new lab.

// Endings a real site name often has. Seeing one *in front of* the real name means another
// site's name was put there to trick you, as in "gamezone.example.account-help.example".
// (Not "app" or "uk": plenty of honest sites use names like app.shop.example or uk.shop.example.)
const COMMON_ENDINGS = ["com", "org", "net", "example", "co", "gov", "edu", "io"];

// Endings shared by many different owners. When an address ends in one, the real site is the part in front of it
// plus the ending - "shopsmart.co.uk", not "co.uk". These are only some of them, as the lab's note says.
// Country endings belong to nobody in particular:
const COUNTRY_ENDINGS = ["co.uk", "org.uk", "ac.uk", "gov.uk", "com.au", "co.nz", "com.sg", "edu.sg", "gov.sg", "co.jp", "com.br", "co.in"];
// Free hosting: anyone can make a site here in minutes, so the name in front is chosen by whoever made the page.
const FREE_HOSTING = ["github.io", "pages.dev", "web.app", "firebaseapp.com", "netlify.app", "vercel.app", "blogspot.com"];

// Is this site name a number (an IP address) instead of a name?
// Four numbers with dots, like 203.0.113.5, or the newer kind written in [square brackets].
function isIpAddress(hostname) {
  return /^[0-9]{1,3}(\.[0-9]{1,3}){3}$/.test(hostname) || hostname.startsWith("[");
}

// The site name exactly as the student typed it. (URL() rewrites names with letters from other
// alphabets into the "xn--" form, which looks nothing like what was typed.)
function typedSiteName(text) {
  let name = text.trim().replace(/^[a-z][a-z0-9+.-]*:\/\//i, ""); // remove a start like https://
  name = name.split(/[/?#]/)[0]; // stop at the first / ? or #
  name = name.slice(name.lastIndexOf("@") + 1); // anything before an @ is ignored by browsers
  return name.replace(/:[0-9]+$/, "").toLowerCase(); // drop a :port number at the end
}

// Common look-alike letters and the English letter each one imitates. These are only the most
// common ones - the lab still warns about any letter that isn't plain English.
const LOOKALIKE_TWINS = {
  "а": "a", "е": "e", "о": "o", "р": "p", "с": "c", "у": "y", "х": "x", "і": "i", "ј": "j", "ѕ": "s", "ԁ": "d", "ӏ": "l", // Cyrillic
  "ο": "o", "α": "a", "ι": "i", "κ": "k", "ν": "v", "ρ": "p" // Greek
};

// Which alphabet a letter comes from, in plain words.
function letterAlphabet(letter) {
  if (/\p{Script=Cyrillic}/u.test(letter)) {
    return "Cyrillic";
  }
  if (/\p{Script=Greek}/u.test(letter)) {
    return "Greek";
  }
  if (/\p{Script=Armenian}/u.test(letter)) {
    return "Armenian";
  }
  return /\p{Script=Latin}/u.test(letter) ? "accented" : "unusual";
}

// The letters in a name that aren't plain English (a-z, numbers and the usual symbols), without repeats.
function lookalikeLetters(name) {
  const letters = [];
  for (const letter of name) {
    if (letter.charCodeAt(0) > 127 && !letters.includes(letter)) {
      letters.push(letter);
    }
  }
  return letters;
}

// What was typed before an @, with the @ (browsers ignore it), e.g. "shop.example@" in
// "http://shop.example@login-check.example/pay".
function typedIgnoredPart(text) {
  const start = text.trim().replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").split(/[/?#]/)[0];
  return start.slice(0, start.lastIndexOf("@") + 1);
}

// What a name with look-alike letters pretends to be, e.g. "shopsmаrt.example" -> "shopsmart.example",
// or "" if one of its letters has no known English twin.
function englishLookalike(name) {
  let result = "";
  for (const letter of name) {
    const twin = letter.charCodeAt(0) > 127 ? LOOKALIKE_TWINS[letter] : letter;
    if (!twin) {
      return "";
    }
    result += twin;
  }
  return result;
}

// If the text is an email address (like "friend@mail.example" or "mailto:friend@mail.example"), gives back the
// part after its @ (where the email would go); otherwise "". An email address has no start like https:// and no
// / after the name, so a link with an @ trick (which has them) is still read as a link.
function emailDomain(text) {
  const trimmed = text.trim().replace(/^mailto:/i, "").split("?")[0];
  const match = /^[^\s@/:]+@([^\s@/:]+\.[^\s@/:]+)$/.exec(trimmed);
  return match ? match[1].toLowerCase() : "";
}

// A site name with one dot at the very end ("shop.example.") is the same site as without it, so the dot is
// dropped before the name is read.
function withoutEndDot(hostname) {
  return hostname.replace(/\.$/, "");
}

// Reads the text as a web address, or gives back null if it isn't one.
// Making a URL only reads the text - it never contacts the address.
function readAddress(text) {
  const trimmed = text.trim();
  if (trimmed === "") {
    return null;
  }
  // "shop.example/sale" has no start, so read it as if it began with https:// (browsers usually add it).
  const addedStart = !trimmed.includes("://");
  let url;
  try {
    url = new URL(addedStart ? "https://" + trimmed : trimmed);
  } catch (error) {
    return null; // the browser couldn't read it as an address at all
  }
  const isWebAddress = (url.protocol === "http:" || url.protocol === "https:") &&
    (url.hostname.includes(".") || isIpAddress(url.hostname));
  return isWebAddress ? { url: url, addedStart: addedStart } : null;
}

// The real site is the last two parts of the name (e.g. "account-help.example"), or the last three when the
// last two are a shared ending (e.g. "shopsmart.co.uk"). Everything in front of it is extra.
// freeHost is the free-hosting ending the site is on, or "" if it isn't on one.
function realSiteName(hostname) {
  if (isIpAddress(hostname)) {
    return { real: hostname, extra: [], freeHost: "" };
  }
  const parts = hostname.split(".");
  const ending = parts.slice(-2).join("."); // e.g. "co.uk" or "github.io"
  // A shared ending needs a name in front of it: "github.io" on its own is just github.io.
  const onShared = parts.length > 2 && (COUNTRY_ENDINGS.includes(ending) || FREE_HOSTING.includes(ending));
  const size = onShared ? 3 : 2; // how many parts the real name has
  return {
    real: parts.slice(-size).join("."),
    extra: parts.slice(0, -size),
    freeHost: onShared && FREE_HOSTING.includes(ending) ? ending : ""
  };
}

// Does a name you already know sit in front of the real site, like "gamezone.example" in
// "gamezone.example.account-help.example"? Then those extra names are only there to trick you.
function pretendingNames(site) {
  return site.extra.some(function (part) {
    return COMMON_ENDINGS.includes(part);
  });
}

// The warning signs in an address, as a list of plain-language sentences.
function addressWarnings(url, site, typedName) {
  const warnings = [];
  if (url.protocol === "http:") {
    warnings.push("⚠️ It starts with http, not https, so anything you send could be read on the way. Shops and log-in pages use https.");
  }
  if (url.username || url.password) {
    warnings.push("⚠️ It has an '@'. Browsers ignore everything before the @, so the real site is what comes after it. Tricksters put a trusted name before the @ to fool you.");
  }
  if (isIpAddress(url.hostname)) {
    warnings.push("⚠️ It uses a number (an IP address) instead of a site name. Shops, banks and schools use names, so be very careful.");
  }
  const lookalikes = lookalikeLetters(typedName);
  if (url.hostname.includes("xn--") && lookalikes.length > 0) {
    // Say exactly which letters are look-alikes, and what the name pretends to be.
    const described = lookalikes.map(function (letter) {
      const alphabet = letterAlphabet(letter);
      const twin = LOOKALIKE_TWINS[letter];
      if (alphabet === "accented") {
        return "the '" + letter + "' is an accented letter";
      }
      const article = /^[AEIOU]/.test(alphabet) ? "an " : "a "; // "an Armenian letter", "a Greek letter"
      return "the '" + letter + "' is " + (alphabet === "unusual" ? "an unusual letter" : article + alphabet + " letter") +
        (twin ? ", not the English '" + twin + "'" : "");
    }).join(" and ");
    const pretendsToBe = englishLookalike(typedName);
    if (pretendsToBe) {
      warnings.push("⚠️ This looks like '" + pretendsToBe + "', but " + described + ". To your browser it's a completely different site, written as '" + url.hostname + "'. Scammers register look-alike names like this to fool you.");
    } else {
      // Nothing to say it imitates: names like this can be real sites in other languages.
      warnings.push("⚠️ The name has letters that aren't plain English: " + described + ". Your browser writes it as '" + url.hostname + "'. Names like this can be real sites in other languages, but scammers also use them to imitate sites you know, so check carefully.");
    }
  } else if (url.hostname.includes("xn--")) {
    warnings.push("⚠️ It contains 'xn--': this is how browsers write names that use letters from another alphabet. The real name may only look like a site you know.");
  }
  if (site.freeHost) {
    const maker = site.real.split(".")[0]; // the part whoever made the site chose, e.g. "shopsmart-login"
    warnings.push("⚠️ This is a free site on " + site.freeHost + ", where anyone can make a site in minutes. It belongs to whoever made '" +
      maker + "' – not to " + site.freeHost + ", and not necessarily to the company its name suggests. Honest people use free sites too (CyberQuest is one), so check who made it before you trust it.");
  }
  if (pretendingNames(site)) {
    warnings.push("⚠️ '" + site.extra.join(".") + "' only appears in front to trick you – the real site is " + site.real + ".");
  } else if (site.extra.length >= 3) {
    warnings.push("⚠️ It has lots of extra names in front of the real one. Long chains like this are often used to hide the real site.");
  }
  return warnings;
}

LABS.push({
  id: "web-address-inspector",
  icon: "address-lens",
  scene: "address",
  title: "Web Address Inspector",
  summary: "Take a web address apart and spot the tricks hiding in it.",
  intro: "Scammers make fake addresses that look almost right. Type or paste a web address to see its parts, find the real site name and spot the warning signs. This lab only reads the text – it never opens the address.",

  setup: function (container) {
    // ---- The Pretend Browser's address bar: the real box, with a lock sign and back/forward arrows ----
    const label = document.createElement("label");
    label.className = "visually-hidden"; // real address bars have no label on screen
    label.htmlFor = "address-to-inspect";
    label.textContent = "Web address";

    const input = document.createElement("input");
    input.id = "address-to-inspect";
    input.className = "lab-input";
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.inputMode = "url";
    input.setAttribute("autocapitalize", "off");

    const lock = document.createElement("span");
    lock.className = "browser-lock";
    lock.setAttribute("aria-hidden", "true");
    const address = document.createElement("div");
    address.className = "browser-address";
    address.append(lock, label, input);
    const nav = document.createElement("span");
    nav.className = "browser-nav";
    nav.setAttribute("aria-hidden", "true");
    nav.textContent = "← →";
    const bar = document.createElement("div");
    bar.className = "browser-bar";
    bar.append(nav, address);

    // The tab bar is decoration: three lights and a tab named after the real site.
    const tabs = document.createElement("div");
    tabs.className = "browser-tabs";
    tabs.setAttribute("aria-hidden", "true");
    for (const colour of ["red", "amber", "green"]) {
      const light = document.createElement("span");
      light.className = "browser-light browser-light-" + colour;
      tabs.appendChild(light);
    }
    const tab = document.createElement("span");
    tab.className = "browser-tab";
    tabs.appendChild(tab);

    // Example addresses from the quizzes, so students can explore without inventing tricky ones.
    const examples = document.createElement("div");
    examples.className = "lab-examples browser-examples";
    const examplesIntro = document.createElement("p");
    examplesIntro.className = "small";
    examplesIntro.textContent = "Or try an example:";
    examples.appendChild(examplesIntro);
    const exampleAddresses = [
      ["A normal shop", "https://shop.example/sale"],
      ["The GameZone trick", "https://gamezone.example.account-help.example/login"],
      ["An @ trick", "http://shop.example@login-check.example/pay"],
      ["A number address", "https://203.0.113.5/bank"],
      // а is a Cyrillic letter that looks exactly like a Latin "a".
      ["Look-alike letters", "https://shopsmаrt.example/login"],
      // A real .com address that is safe by design: example.com is reserved for teaching and can never be sold.
      ["A real .com address", "https://www.example.com/help"]
    ];
    for (const [name, example] of exampleAddresses) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "example-button";
      button.textContent = name;
      button.addEventListener("click", function () {
        cancelSounds();
        input.value = example;
        update();
        // A click is a deliberate choice, so the verdict sounds at once, even for the same example again.
        lastHeard = "";
        playVerdict();
        // Focus stays on the example button (moving it to the box would open a phone's keyboard over the
        // answer), and the map and verdict are brought into view if they aren't already.
        showResults();
      });
      examples.appendChild(button);
    }

    // ---- The page: the address taken apart, the verdict, and the look-alike explanation ----
    // The map draws the address once, with each part labelled. It is a picture of what the verdict says,
    // so screen readers skip it.
    const map = document.createElement("div");
    map.className = "address-map";
    map.setAttribute("aria-hidden", "true");

    const rule = document.createElement("p");
    rule.className = "small lab-tip address-rule";
    rule.textContent = "🔍 Find the first single / after the https://, then read the name just before it from right to left: the last two parts are the real site – or the last three for shared endings like .co.uk or github.io (this lab knows some of them, but not all).";

    // The verdict. Its headline is the one line screen readers hear as the student types.
    const summary = document.createElement("p");
    summary.className = "lab-summary verdict-headline";
    summary.setAttribute("aria-live", "polite");
    const verdictLight = document.createElement("span");
    verdictLight.className = "verdict-light";
    verdictLight.setAttribute("aria-hidden", "true");
    const warningList = document.createElement("ul");
    warningList.className = "lab-warnings";
    const clueNote = document.createElement("p");
    clueNote.className = "small lab-tip";
    clueNote.textContent = "🔎 Warning signs are clues, not proof – and the 🔒 only means the connection is private, not that the site is the real one. If in doubt, type the site's address yourself instead of clicking.";
    // Shown only for example.com, the one real .com example: why it is safe to use.
    const reservedNote = document.createElement("p");
    reservedNote.className = "small lab-tip";
    reservedNote.textContent = "🎓 example.com is a real .com address kept for teaching: it belongs to the organisation that looks after the internet's names, and it will never be sold.";
    reservedNote.hidden = true;
    const verdict = document.createElement("div");
    verdict.className = "verdict";
    verdict.append(verdictLight, summary, warningList, reservedNote, clueNote);

    // For names with look-alike letters: the address the student sees next to the one the browser reads.
    const compare = document.createElement("div");
    const compareList = document.createElement("dl");
    compareList.className = "address-compare";
    const youSeeTerm = document.createElement("dt");
    youSeeTerm.textContent = "You see";
    const youSee = document.createElement("dd");
    const browserReadsTerm = document.createElement("dt");
    browserReadsTerm.textContent = "Your browser reads";
    const browserReads = document.createElement("dd");
    compareList.append(youSeeTerm, youSee, browserReadsTerm, browserReads);
    const compareNote = document.createElement("p");
    compareNote.className = "small lab-tip";
    compareNote.textContent = "They look the same, but the highlighted letter is from another alphabet – so they're two different addresses.";
    // "Why is it a different site?" - open by default so students see it, but they can fold it away.
    // Each paragraph has a bold lead-in; the rest is filled in from the student's own address in update().
    const why = document.createElement("details");
    why.className = "lab-why";
    why.open = true;
    const whySummary = document.createElement("summary");
    whySummary.textContent = "Why is it a different site?";
    why.appendChild(whySummary);
    const whyText = {};
    for (const [key, leadIn] of [["numbers", "Every letter is a number."], ["lookup", "Website names are looked up exactly."],
      ["code", "Other alphabets are written in a code."], ["scam", "Not every xn-- name is a scam."]]) {
      const paragraph = document.createElement("p");
      const bold = document.createElement("strong");
      bold.textContent = leadIn + " ";
      const rest = document.createElement("span");
      paragraph.append(bold, rest);
      why.appendChild(paragraph);
      whyText[key] = rest;
    }
    whyText.lookup.textContent = "When you visit a site, your computer looks its name up in the internet's address book, called the DNS. The lookup is exact, letter by letter – so if even one letter is different, it's a different website, belonging to whoever registered that name.";
    whyText.scam.textContent = "Real sites in other languages use them too. The danger is a letter chosen to imitate a name you already trust. A password manager won't fill in your password on a look-alike site, because to it the name is different – and typing important addresses yourself avoids the trick completely.";
    compare.append(compareList, compareNote, why);

    const page = document.createElement("div");
    page.className = "browser-page";
    page.append(map, rule, verdict, compare);

    const browser = document.createElement("div");
    browser.className = "browser";
    browser.append(tabs, bar, examples, page);

    // Fills in the parts of the explanation that use the student's own address.
    function explainLookalike(typedName, hostname) {
      const letter = lookalikeLetters(typedName)[0];
      const twin = LOOKALIKE_TWINS[letter];
      const alphabet = letterAlphabet(letter);
      // codePointAt gives a letter's number, e.g. 97 for the English "a".
      whyText.numbers.textContent = twin
        ? "To a computer, the English '" + twin + "' is number " + twin.codePointAt(0) + ", but the " + alphabet + " '" + letter + "' is number " + letter.codePointAt(0) + ". They look the same on screen, but to a computer they're as different as 'a' and 'z'."
        : "To a computer, the '" + letter + "' here is number " + letter.codePointAt(0) + " – a different number from any plain English letter.";

      // The xn-- part of the name, e.g. "xn--shopsmrt-66g": plain letters, then a code after the last "-".
      const encodedLabel = hostname.split(".").find(function (part) {
        return part.startsWith("xn--");
      });
      const encoded = encodedLabel.slice(4);
      const split = encoded.lastIndexOf("-");
      const intro = "The address book only understands plain letters (a to z), numbers and hyphens. So names with letters from other alphabets are rewritten in a code called Punycode, marked with 'xn--' at the front. ";
      whyText.code.textContent = split > 0
        ? intro + "In '" + encodedLabel + "', '" + encoded.slice(0, split) + "' is the plain letters kept in order and '" + encoded.slice(split + 1) + "' is a code saying which special letter goes where."
        : intro + "In '" + encodedLabel + "', the part after xn-- is a code for the special letters.";
    }

    // Writes text into an element, picking out each letter that isn't plain English in red.
    function writeHighlighted(element, text) {
      element.replaceChildren();
      for (const letter of text) {
        if (letter.charCodeAt(0) > 127) {
          const mark = document.createElement("span");
          mark.className = "host-lookalike";
          mark.textContent = letter;
          element.appendChild(mark);
        } else {
          element.append(letter);
        }
      }
    }

    // One part of the address map: its text, a bracket under it, and what the part is.
    // kind picks its colour in style.css (start, ignored, pretend, extra, real or page).
    function mapPart(text, kind, name) {
      const part = document.createElement("span");
      part.className = "address-part part-" + kind;
      const words = document.createElement("span");
      words.className = "address-text";
      writeHighlighted(words, text);
      const bracket = document.createElement("span");
      bracket.className = "address-bracket";
      const label = document.createElement("span");
      label.className = "address-name";
      label.textContent = name;
      part.append(words, bracket, label);
      return { part: part, text: words };
    }

    // The lens: a frame that rests on the real site name. When the real site has changed, it slides there
    // from the page part, reading the address from the right. Only its starting point is measured, and it
    // rests in place, so it stays on the real site name even if the window is resized.
    function placeLens(realText, pageText, moved) {
      const lens = document.createElement("span");
      lens.className = "address-lens" + (moved ? "" : " address-lens-still");
      if (moved) {
        const from = pageText.getBoundingClientRect();
        const to = realText.getBoundingClientRect();
        lens.style.setProperty("--lens-dx", Math.round(from.left + from.width / 2 - (to.left + to.width / 2)) + "px");
        lens.style.setProperty("--lens-dy", Math.round(from.top - to.top) + "px");
      }
      realText.appendChild(lens);
    }

    let lastReal = ""; // the real site the lens last moved to
    // Sounds (js/sound.js) copy the verdict card: one bright note for its green light, one blip per warning.
    let verdictKey = ""; // the real site and its warnings, or "" when nothing is shown
    let verdictWarnings = 0; // how many warnings the verdict card lists
    let lastHeard = ""; // the verdict last sounded, so the same verdict never sounds twice in a row
    let soundTimer = 0; // the pause after typing before the verdict sounds
    let flagTimers = []; // the warning blips still waiting to play

    // Stops any sound still waiting, so an old verdict never sounds after the address has changed.
    function cancelSounds() {
      clearTimeout(soundTimer);
      for (const timer of flagTimers) {
        clearTimeout(timer);
      }
      flagTimers = [];
    }

    // Sounds the verdict now on screen, if it is new and the lab can be seen.
    function playVerdict() {
      if (!soundShown(input) || verdictKey === lastHeard) {
        return;
      }
      lastHeard = verdictKey;
      if (!verdictKey) {
        return; // a pause that settled on nothing: silent, and the next real verdict sounds again
      }
      if (verdict.dataset.status === "clear") {
        soundPlay("good"); // the green light: no warning signs
        return;
      }
      // One blip per warning listed (at most 4), 200 ms apart, like the warnings popping onto the card.
      for (let i = 0; i < Math.min(verdictWarnings, 4); i++) {
        flagTimers.push(setTimeout(function () {
          if (soundShown(input)) {
            soundPlay("flag");
          }
        }, i * 200));
      }
    }

    // Scrolls the page so the map's top is at the top of the screen, when the verdict's headline isn't fully
    // on screen (as on a phone, where it is below the examples). Smoothly, unless the student asks for less motion.
    function showResults() {
      const headline = summary.getBoundingClientRect();
      if (headline.top < 0 || headline.bottom > window.innerHeight) {
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        page.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
      }
    }

    // Hides the results when there is no address to show.
    function showNothing(message) {
      summary.textContent = message;
      map.hidden = true;
      compare.hidden = true;
      warningList.hidden = true;
      delete verdict.dataset.status;
      tab.textContent = "New tab";
      lock.textContent = "🌐";
      lastReal = "";
      reservedNote.hidden = true;
      // Nothing on screen, so nothing to sound. (lastHeard is only reset once a pause settles here, in
      // playVerdict, so passing through an empty box mid-typing doesn't make the same verdict sound again.)
      verdictKey = "";
    }

    // Takes the address apart again each time the student types.
    function update() {
      if (input.value.trim() === "") {
        showNothing("Type or paste a web address to take it apart.");
        return;
      }
      // An email address isn't a link to a page, so it gets its own answer instead of being read as an "@ trick".
      const mailTo = emailDomain(input.value);
      if (mailTo) {
        showNothing("That's an email address, not a web link: it's for sending messages and never opens a page. " +
          "The part after the @ (" + mailTo + ") is where your email would go, so check that it's a name you know, " +
          "just like the real site name in a link.");
        return;
      }
      const result = readAddress(input.value);
      if (!result) {
        showNothing("That doesn't look like a web address. One looks like this: https://shop.example/sale");
        return;
      }

      const url = result.url;
      const hostname = withoutEndDot(url.hostname);
      // Every part of a name needs at least one letter or number: "shop..example" has an empty part between two dots.
      if (hostname.split(".").includes("")) {
        showNothing("That isn't a real web address: its name has an empty part, like two dots in a row (..) " +
          "or a dot at the start. Every part between the dots needs at least one letter or number.");
        return;
      }
      const site = realSiteName(hostname);
      const typedName = withoutEndDot(typedSiteName(input.value));
      const hasLookalikes = url.hostname.includes("xn--") && lookalikeLetters(typedName).length > 0;

      // Draw the name as typed when it has look-alike letters (the xn-- form looks nothing like it).
      const shownSite = hasLookalikes ? realSiteName(typedName) : site;
      const parts = [mapPart(url.protocol + "//", "start", result.addedStart ? "start, added for you" : "start")];
      if (url.username || url.password) {
        parts.push(mapPart(typedIgnoredPart(input.value), "ignored", "ignored"));
      }
      if (shownSite.extra.length > 0) {
        const tricks = pretendingNames(site);
        parts.push(mapPart(shownSite.extra.join(".") + ".", tricks ? "pretend" : "extra", tricks ? "pretending" : "extra names"));
      }
      // A dot at the very end is still drawn (it was typed), but it doesn't change the site.
      const realPart = mapPart(shownSite.real + (hostname !== url.hostname ? "." : ""), "real", "real site name");
      const pagePart = mapPart((url.port ? ":" + url.port : "") + url.pathname + url.search + url.hash, "page", "page");
      parts.push(realPart, pagePart);
      map.replaceChildren(...parts.map(function (each) {
        return each.part;
      }));
      map.hidden = false;
      placeLens(realPart.text, pagePart.text, site.real !== lastReal);
      lastReal = site.real;

      tab.textContent = site.real;
      lock.textContent = url.protocol === "https:" ? "🔒" : "🔓";

      writeHighlighted(youSee, input.value.trim());
      browserReads.textContent = url.href;
      compare.hidden = !hasLookalikes;
      if (hasLookalikes) {
        explainLookalike(typedName, url.hostname);
      }

      const warnings = addressWarnings(url, site, typedName);
      warningList.replaceChildren();
      for (const warning of warnings) {
        const item = document.createElement("li");
        item.className = "lab-warning";
        item.textContent = warning;
        warningList.appendChild(item);
      }
      warningList.hidden = warnings.length === 0;
      verdict.dataset.status = warnings.length === 0 ? "clear" : "warn"; // colours the light
      verdictKey = site.real + "|" + warnings.join("|");
      verdictWarnings = warnings.length;

      const pretendsToBe = hasLookalikes ? englishLookalike(typedName) : "";
      const lead = document.createElement("span");
      lead.className = "verdict-label";
      lead.textContent = "This link really goes to ";
      const realName = document.createElement("strong");
      realName.className = "verdict-site";
      realName.textContent = site.real;
      // The site name sits on its own line, so the full stop after it is only read out, not shown.
      const stop = document.createElement("span");
      stop.className = "visually-hidden";
      stop.textContent = ". ";
      const rest = document.createElement("span");
      rest.className = "verdict-count";
      rest.textContent = (pretendsToBe ? "Not " + realSiteName(pretendsToBe).real + ". " : "") + (warnings.length === 0
        ? "No warning signs found."
        : warnings.length + (warnings.length === 1 ? " warning sign" : " warning signs") + " found.");
      // A pretend (.example) site gets the chip beside its name (decoration: the note above the browser says it).
      const chip = pretendHas(site.real) ? [pretendChip()] : [];
      summary.replaceChildren(lead, realName, ...chip, stop, rest);
      reservedNote.hidden = site.real !== "example.com";
    }

    // Typing redraws at once, but sounds only after a pause, so each key press doesn't beep.
    input.addEventListener("input", function () {
      cancelSounds();
      update();
      soundTimer = setTimeout(playVerdict, SOUND_TYPING_PAUSE);
    });
    // What the pretend .example ending means, before the browser (js/pretend.js).
    container.append(pretendNote("", "Two examples are real but kept for teaching too, so they never belong to a " +
      "scammer: the number address 203.0.113.5 and the .com address example.com."), browser);
    update();
  }
});
