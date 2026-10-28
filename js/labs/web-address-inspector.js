// The "Web Address Inspector" lab. A student types or pastes a web address and sees it taken apart,
// with the tricks scammers use pointed out. The address is only read as text, using the browser's
// built-in address reader (URL) - it is never opened, visited or fetched, and never shown as a link.
// See js/labs.js for what each field means and how to add a new lab.

// Endings a real site name often has. Seeing one *in front of* the real name means another
// site's name was put there to trick you, as in "gamezone.example.account-help.example".
const COMMON_ENDINGS = ["com", "org", "net", "example", "co", "uk", "gov", "edu", "io", "app"];

// Endings shared by many different owners. When an address ends in one, the real site is the part in front of it
// plus the ending - "shopsmart.co.uk", not "co.uk". These are only some of them, as the lab's note says.
// Country endings belong to nobody in particular:
const COUNTRY_ENDINGS = ["co.uk", "org.uk", "ac.uk", "com.au", "co.nz", "com.sg", "edu.sg", "gov.sg", "co.jp"];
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
      maker + "' – not to " + site.freeHost + ", and not necessarily to the company its name suggests. Honest people use free sites too (this quiz is one), so check who made it before you trust it.");
  }
  const endingInFront = site.extra.some(function (part) {
    return COMMON_ENDINGS.includes(part);
  });
  if (endingInFront) {
    warnings.push("⚠️ '" + site.extra.join(".") + "' only appears in front to trick you – the real site is " + site.real + ".");
  } else if (site.extra.length >= 3) {
    warnings.push("⚠️ It has lots of extra names in front of the real one. Long chains like this are often used to hide the real site.");
  }
  return warnings;
}

LABS.push({
  id: "web-address-inspector",
  icon: "🔍",
  scene: "address",
  title: "Web Address Inspector",
  summary: "Take a web address apart and spot the tricks hiding in it.",
  intro: "Scammers make fake addresses that look almost right. Type or paste a web address to see its parts, find the real site name and spot the warning signs. This lab only reads the text – it never opens the address.",

  setup: function (container) {
    const label = document.createElement("label");
    label.className = "lab-label";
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

    // Example addresses from the quizzes, so students can explore without inventing tricky ones.
    const examples = document.createElement("div");
    examples.className = "lab-examples";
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
      ["Look-alike letters", "https://shopsmаrt.example/login"]
    ];
    for (const [name, address] of exampleAddresses) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "example-button";
      button.textContent = name;
      button.addEventListener("click", function () {
        input.value = address;
        update();
        input.focus();
      });
      examples.appendChild(button);
    }

    // Screen readers hear just this one line as the student types.
    const summary = document.createElement("p");
    summary.className = "lab-summary";
    summary.setAttribute("aria-live", "polite");

    // The full site name, with the extra names dimmed and the real one bright.
    const host = document.createElement("p");
    host.className = "address-host";
    const hostExtra = document.createElement("span");
    hostExtra.className = "host-extra";
    const hostReal = document.createElement("span");
    hostReal.className = "host-real";
    host.append(hostExtra, hostReal);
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
      const label = hostname.split(".").find(function (part) {
        return part.startsWith("xn--");
      });
      const encoded = label.slice(4);
      const split = encoded.lastIndexOf("-");
      const intro = "The address book only understands plain letters (a to z), numbers and hyphens. So names with letters from other alphabets are rewritten in a code called Punycode, marked with 'xn--' at the front. ";
      whyText.code.textContent = split > 0
        ? intro + "In '" + label + "', '" + encoded.slice(0, split) + "' is the plain letters kept in order and '" + encoded.slice(split + 1) + "' is a code saying which special letter goes where."
        : intro + "In '" + label + "', the part after xn-- is a code for the special letters.";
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

    const facts = document.createElement("dl");
    facts.className = "lab-facts";
    const values = {};
    for (const [key, text] of [["start", "Start"], ["site", "Full site name"], ["real", "Real site name"], ["rest", "The rest"]]) {
      const term = document.createElement("dt");
      term.textContent = text;
      const value = document.createElement("dd");
      values[key] = value;
      facts.append(term, value);
    }

    const warningList = document.createElement("ul");
    warningList.className = "lab-warnings";

    const clueNote = document.createElement("p");
    clueNote.className = "small lab-tip";
    clueNote.textContent = "🔎 Warning signs are clues, not proof. No warnings doesn't mean a site is safe – if in doubt, type the site's address yourself instead of clicking.";

    const endingNote = document.createElement("p");
    endingNote.className = "small lab-tip";
    endingNote.textContent = "Most real site names are the last two parts. Some endings are shared by many sites, like .co.uk or github.io – there the real name is the last three. This lab knows some shared endings, but not all of them.";

    // Hides the results when there is no address to show.
    function showNothing(message) {
      summary.textContent = message;
      host.hidden = true;
      compare.hidden = true;
      facts.hidden = true;
      warningList.hidden = true;
    }

    // Takes the address apart again each time the student types.
    function update() {
      if (input.value.trim() === "") {
        showNothing("Type or paste a web address to take it apart.");
        return;
      }
      const address = readAddress(input.value);
      if (!address) {
        showNothing("That doesn't look like a web address. One looks like this: https://shop.example/sale");
        return;
      }

      const url = address.url;
      const site = realSiteName(url.hostname);
      const typedName = typedSiteName(input.value);
      const hasLookalikes = url.hostname.includes("xn--") && lookalikeLetters(typedName).length > 0;

      // Show the name as typed when it has look-alike letters (the xn-- form looks nothing like it).
      const shownSite = hasLookalikes ? realSiteName(typedName) : site;
      writeHighlighted(hostExtra, shownSite.extra.length > 0 ? shownSite.extra.join(".") + "." : "");
      writeHighlighted(hostReal, shownSite.real);
      host.hidden = false;
      writeHighlighted(youSee, input.value.trim());
      browserReads.textContent = url.href;
      compare.hidden = !hasLookalikes;
      if (hasLookalikes) {
        explainLookalike(typedName, url.hostname);
      }

      values.start.textContent = url.protocol.replace(":", "") + (address.addedStart ? " (not typed – browsers usually add https)" : "");
      values.site.textContent = url.hostname + (url.port ? ":" + url.port : "") + (hasLookalikes ? " (typed as " + typedName + ")" : "");
      values.real.textContent = site.real;
      const rest = url.pathname + url.search + url.hash;
      values.rest.textContent = rest === "/" ? "(nothing)" : rest;
      facts.hidden = false;

      const warnings = addressWarnings(url, site, typedName);
      warningList.replaceChildren();
      for (const warning of warnings) {
        const item = document.createElement("li");
        item.className = "lab-warning";
        item.textContent = warning;
        warningList.appendChild(item);
      }
      warningList.hidden = warnings.length === 0;

      const pretendsToBe = hasLookalikes ? englishLookalike(typedName) : "";
      summary.textContent = "Real site: " + site.real + (pretendsToBe ? " – not " + realSiteName(pretendsToBe).real : "") + ". " + (warnings.length === 0
        ? "No warning signs found."
        : warnings.length + (warnings.length === 1 ? " warning sign" : " warning signs") + " found.");
    }

    input.addEventListener("input", update);
    container.append(label, input, examples, compare, summary, host, facts, warningList, clueNote, endingNote);
    update();
  }
});
