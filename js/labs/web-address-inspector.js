// The "Web Address Inspector" lab. A student types or pastes a web address and sees it taken apart,
// with the tricks scammers use pointed out. The address is only read as text, using the browser's
// built-in address reader (URL) - it is never opened, visited or fetched, and never shown as a link.
// See js/labs.js for what each field means and how to add a new lab.

// Endings a real site name often has. Seeing one *in front of* the real name means another
// site's name was put there to trick you, as in "gamezone.example.account-help.example".
const COMMON_ENDINGS = ["com", "org", "net", "example", "co", "uk", "gov", "edu", "io", "app"];

// Is this site name a number (an IP address) instead of a name?
// Four numbers with dots, like 203.0.113.5, or the newer kind written in [square brackets].
function isIpAddress(hostname) {
  return /^[0-9]{1,3}(\.[0-9]{1,3}){3}$/.test(hostname) || hostname.startsWith("[");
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

// The real site is the last two parts of the name (e.g. "account-help.example").
// Everything in front of it is extra.
function realSiteName(hostname) {
  const parts = hostname.split(".");
  if (isIpAddress(hostname) || parts.length <= 2) {
    return { real: hostname, extra: [] };
  }
  return { real: parts.slice(-2).join("."), extra: parts.slice(0, -2) };
}

// The warning signs in an address, as a list of plain-language sentences.
function addressWarnings(url, site) {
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
  if (url.hostname.includes("xn--")) {
    warnings.push("⚠️ It contains 'xn--': the name uses look-alike letters from another alphabet, written in a special form. A name that looks right may not be.");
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
    endingNote.textContent = "Real site names here are the last two parts. Some countries use three-part endings, like .co.uk – there the real name is the last three.";

    // Hides the results when there is no address to show.
    function showNothing(message) {
      summary.textContent = message;
      host.hidden = true;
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
      hostExtra.textContent = site.extra.length > 0 ? site.extra.join(".") + "." : "";
      hostReal.textContent = site.real;
      host.hidden = false;

      values.start.textContent = url.protocol.replace(":", "") + (address.addedStart ? " (not typed – browsers usually add https)" : "");
      values.site.textContent = url.hostname + (url.port ? ":" + url.port : "");
      values.real.textContent = site.real;
      const rest = url.pathname + url.search + url.hash;
      values.rest.textContent = rest === "/" ? "(nothing)" : rest;
      facts.hidden = false;

      const warnings = addressWarnings(url, site);
      warningList.replaceChildren();
      for (const warning of warnings) {
        const item = document.createElement("li");
        item.className = "lab-warning";
        item.textContent = warning;
        warningList.appendChild(item);
      }
      warningList.hidden = warnings.length === 0;

      summary.textContent = "Real site: " + site.real + ". " + (warnings.length === 0
        ? "No warning signs found."
        : warnings.length + (warnings.length === 1 ? " warning sign" : " warning signs") + " found.");
    }

    input.addEventListener("input", update);
    container.append(label, input, examples, summary, host, facts, warningList, clueNote, endingNote);
    update();
  }
});
