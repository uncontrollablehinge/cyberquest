// The "What Can the Café Wi-Fi See?" lab. Students are on a café's free Wi-Fi with a mission: log in to a made-up
// homework site so that someone else on the same Wi-Fi learns as little as possible. They choose how the login
// travels - http:// or https:// by clicking the start of the address in a Pretend Browser, and their laptop's VPN
// switch - predict what the stranger will read, and log in. The packet travels to the site, the prediction and the
// mission's goals are marked, and the packet can be opened at each stop to see who can read what there. The packet
// and the scrambled text are pictures, not real network traffic or real encryption. Everything happens here in the
// browser; nothing is sent or saved.
// See js/labs.js for what each field means and how to add a new lab.

// The made-up homework site, and the made-up VPN company's server.
const WIFI_SITE = "homework-hub.example";
const WIFI_PAGE = "/login";
const WIFI_VPN_SERVER = "vpn.safetunnel.example";

// The pieces of the login, in the order they are shown. said is how a sentence names each one.
const WIFI_PIECES = [
  { key: "site", label: "Site", said: "the site's name" },
  { key: "page", label: "Page", said: "the page" },
  { key: "username", label: "Username", said: "your username" },
  { key: "password", label: "Password", said: "your password" }
];

// The mission's goals. Each is met when someone else on the café Wi-Fi can't read that piece.
const WIFI_GOALS = [
  { key: "password", text: "Someone else on the café Wi-Fi can't read your password" },
  { key: "username", text: "They can't read your username" },
  { key: "site", text: "They can't even tell which site you're on" }
];

// Which pieces can be read at a stop: "wifi" (the café Wi-Fi), "middle" (the internet, or the VPN server) or "site".
// secure is HTTPS (the padlock) and vpn is the laptop's VPN switch.
// - On the café Wi-Fi a VPN hides everything. Without one, HTTPS hides all but the site's name and HTTP hides nothing.
// - The internet sees what the café Wi-Fi does. The VPN server takes off the VPN's layer, so it sees what the café
//   Wi-Fi would have seen without a VPN.
// - The website unscrambles everything: that's how logging in works.
function wifiReadable(stop, secure, vpn) {
  const all = WIFI_PIECES.map(function (piece) {
    return piece.key;
  });
  if (stop === "site") {
    return all;
  }
  if (stop === "wifi" && vpn) {
    return [];
  }
  return secure ? ["site"] : all;
}

// A stop's icon and name, who is there, and the one sentence that explains what they can read.
function wifiStop(stop, secure, vpn) {
  if (stop === "wifi") {
    let note = "Nothing is scrambled, so anyone on the café Wi-Fi can read your username and password as they go past – and could even change the page on its way to you.";
    if (vpn) {
      note = "The VPN wraps everything in one more scrambled layer as far as the VPN server, so someone on the café Wi-Fi only sees that you're connected to the VPN server – not even which site you're on.";
    } else if (secure) {
      note = "HTTPS scrambles the page, your username and your password. The site's name usually still shows, and so do when you connect and roughly how much you send.";
    }
    return { icon: "📶", name: "Café Wi-Fi", who: "someone else on the café Wi-Fi", note: note };
  }
  if (stop === "middle" && vpn) {
    return {
      icon: "🛡️",
      name: "VPN server",
      who: "the VPN company",
      note: secure
        ? "The VPN server takes off the VPN's layer, so the VPN company can see which site you visit. HTTPS still hides the page, your username and your password."
        : "The VPN server takes off the VPN's layer, and with no HTTPS underneath, the VPN company can read everything – your password too. A VPN changes who you have to trust; it doesn't remove the need to trust someone."
    };
  }
  if (stop === "middle") {
    return {
      icon: "🌐",
      name: "The internet",
      who: "the networks along the way",
      note: "Past the café, your packet crosses other networks on the internet, and they can read exactly what the café Wi-Fi could."
    };
  }
  return { icon: "🏫", name: WIFI_SITE, who: "the website", note: "The website unscrambles and reads everything you send it – that's how logging in works." };
}

// Joins names into a list for a sentence: "a", "a and b", "a, b and c".
function wifiList(names) {
  if (names.length < 2) {
    return names.join("");
  }
  return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

// What can be read at a stop, as sentences for screen readers, e.g. "The VPN company can read the site's name.
// The page, your username and your password are scrambled."
function wifiReadSentence(stop, secure, vpn) {
  const place = wifiStop(stop, secure, vpn);
  const readable = wifiReadable(stop, secure, vpn);
  const can = [];
  const hidden = [];
  for (const piece of WIFI_PIECES) {
    (readable.includes(piece.key) ? can : hidden).push(piece.said);
  }
  const who = place.who.charAt(0).toUpperCase() + place.who.slice(1);
  let sentence = who + (can.length ? " can read " + wifiList(can) + "." : " can only see that you're connected to " + WIFI_VPN_SERVER + ".");
  if (hidden.length) {
    const list = wifiList(hidden);
    sentence += " " + list.charAt(0).toUpperCase() + list.slice(1) + (hidden.length > 1 ? " are" : " is") + " scrambled.";
  }
  return sentence;
}

// Characters for the pretend scrambling: letters, numbers and symbols that look like gibberish.
const WIFI_JUMBLE = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789#$%&*+=?@!";

// The address with a <wbr> after every "." and "/", so on the narrowest phones it breaks there ("homework-hub." /
// "example/" / "login") instead of in the middle of a word.
function wifiBreakable(text) {
  const pieces = [];
  for (const piece of text.split(/(?<=[./])/)) {
    if (pieces.length > 0) {
      pieces.push(document.createElement("wbr"));
    }
    pieces.push(piece);
  }
  return pieces;
}

// Makes text look scrambled, the way encrypted data does. This is only a picture: real encryption
// uses a secret key and carefully tested maths. Each character is mixed with a running number to pick
// a jumbled one, so the same text always gives the same picture (it doesn't flicker as you type), and
// it has as many characters as the text - real encryption hides what you sent, not roughly how much.
function wifiScramble(text) {
  let scrambled = "";
  let mix = 7;
  for (const character of text) { // for...of goes by whole characters, so an emoji stays in one piece
    mix = (mix * 31 + character.codePointAt(0)) % 9973;
    scrambled += WIFI_JUMBLE[mix % WIFI_JUMBLE.length];
  }
  return scrambled;
}

LABS.push({
  id: "cafe-wifi",
  icon: "cafe-wifi",
  scene: "wifi",
  title: "What Can the Café Wi-Fi See?",
  summary: "Log in on pretend café Wi-Fi, predict what a stranger could read, then open your packet at every stop.",
  intro: "You're at the Corner Café on its free Wi-Fi, logging in to your homework site. Anyone else on the same Wi-Fi can pick up what travels through the air. Your mission: log in so they learn as little as possible.",

  setup: function (container) {
    // Small helpers to build the page.
    function part(heading) {
      const section = document.createElement("section");
      section.className = "lab-part";
      const title = document.createElement("h2");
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
    function span(text, className) {
      const element = document.createElement("span");
      element.className = className;
      element.textContent = text;
      return element;
    }
    // A result chip: a ✓ or ✗ (a picture of the words, so screen readers skip it) and the words.
    function mark(good, words) {
      const chip = span("", "wifi-mark wifi-after " + (good ? "wifi-mark-good" : "wifi-mark-bad"));
      const symbol = span(good ? "✓ " : "✗ ", "");
      symbol.setAttribute("aria-hidden", "true");
      chip.append(symbol, words);
      return chip;
    }

    // Screen readers hear what happens through this one hidden announcer: a new address, a sent packet, an opened stop.
    const announcer = document.createElement("p");
    announcer.className = "visually-hidden";
    announcer.setAttribute("aria-live", "polite");

    let secure = false; // the address starts with http:// (no padlock), so the first try shows the problem
    let sent = 0;       // packets sent so far, to number them
    let shown = false;  // whether the latest packet's results are showing; any change clears them

    // ---- The mission: three goals that tick or cross after each packet ----
    const missionPart = part("Your mission");
    const goalList = document.createElement("ul");
    goalList.className = "wifi-goals";
    const goalItems = WIFI_GOALS.map(function (goal) {
      const item = document.createElement("li");
      const box = span("☐", "wifi-goal-box");
      box.setAttribute("aria-hidden", "true");
      item.append(box, goal.text);
      goalList.appendChild(item);
      return item;
    });
    const missionResult = document.createElement("div"); // the score, after a packet is sent
    missionResult.className = "wifi-mission-result";
    missionPart.append(paragraph("Log in at the Corner Café so that:"), goalList, missionResult);

    // ---- 1. Get ready: the Pretend Browser and the laptop's VPN switch, then the prediction ----
    const readyPart = part("1. Get ready");

    // The address bar. Its start is a button that switches between http:// and https://; its name starts with what
    // it shows, then says what pressing it does. The padlock is a picture of the same thing.
    const lock = span("", "browser-lock");
    lock.setAttribute("aria-hidden", "true");
    const schemeText = document.createElement("span");
    const schemeHint = span("", "visually-hidden");
    const schemeButton = document.createElement("button");
    schemeButton.type = "button";
    schemeButton.className = "wifi-scheme";
    schemeButton.append(schemeText, schemeHint);
    const address = document.createElement("div");
    address.className = "browser-address";
    const rest = span("", "wifi-address-rest");
    rest.append(...pretendMark(wifiBreakable(WIFI_SITE + WIFI_PAGE))); // the .example ending marked
    address.append(lock, schemeButton, rest);
    const nav = span("← →", "browser-nav");
    nav.setAttribute("aria-hidden", "true");
    const bar = document.createElement("div");
    bar.className = "browser-bar";
    bar.append(nav, address);

    // The tab bar is decoration: three lights and the page's name.
    const tabs = document.createElement("div");
    tabs.className = "browser-tabs";
    tabs.setAttribute("aria-hidden", "true");
    for (const colour of ["red", "amber", "green"]) {
      tabs.appendChild(span("", "browser-light browser-light-" + colour));
    }
    tabs.appendChild(span("Homework Hub – Log in", "browser-tab"));

    // The login page. Text boxes, not password boxes, because seeing the password is the point of this lab.
    const loginRow = document.createElement("div");
    loginRow.className = "lab-row wifi-login";
    const boxes = {};
    for (const [key, labelText, startValue] of [["username", "Username", "sam_studies"], ["password", "Password", "Rocket-Pizza-42"]]) {
      const label = document.createElement("label");
      label.className = "lab-label";
      label.htmlFor = "wifi-" + key;
      label.textContent = labelText;
      const input = document.createElement("input");
      input.id = "wifi-" + key;
      input.className = "lab-input";
      input.type = "text";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.value = startValue;
      const wrapper = document.createElement("div"); // a label above its box
      wrapper.append(label, input);
      loginRow.appendChild(wrapper);
      boxes[key] = input;
    }
    const page = document.createElement("div");
    page.className = "browser-page";
    page.append(paragraph("Homework Hub", "wifi-page-title"), loginRow);

    const browser = document.createElement("div");
    browser.className = "browser";
    browser.append(tabs, bar, page);

    // The laptop's VPN switch, drawn like the settings switches in the quizzes.
    const vpnText = document.createElement("span");
    vpnText.className = "switch-text";
    vpnText.appendChild(span("VPN on your laptop", "switch-name"));
    const vpnSwitch = document.createElement("input");
    vpnSwitch.type = "checkbox";
    vpnSwitch.setAttribute("role", "switch"); // screen readers say "switch, on" or "switch, off"
    const vpnWord = span("", "switch-state");
    vpnWord.setAttribute("aria-hidden", "true"); // the switch already says on or off
    const vpnRow = document.createElement("label");
    vpnRow.className = "option switch-row";
    vpnRow.append(vpnText, vpnSwitch, vpnWord);

    const device = document.createElement("div");
    device.className = "wifi-device";
    device.append(browser, vpnRow);

    // The prediction: one tick row per piece. After a packet is sent, each row says whether its tick was right.
    const predict = document.createElement("fieldset");
    predict.className = "switch-panel wifi-predict";
    const legend = document.createElement("legend");
    legend.className = "switch-panel-title";
    legend.textContent = "Before you log in: predict";
    predict.append(legend, paragraph("What will someone else on the café Wi-Fi be able to read? Tick each one.", "switch-panel-note"));
    const guesses = WIFI_PIECES.map(function (piece) {
      const tick = document.createElement("input");
      tick.type = "checkbox";
      const row = document.createElement("label");
      row.className = "option option-check";
      row.append(tick, span(piece.said.charAt(0).toUpperCase() + piece.said.slice(1), "option-text"));
      predict.appendChild(row);
      return { piece: piece, tick: tick, row: row };
    });

    // Log in comes after the prediction, so going down the page (or tabbing) meets the address, the VPN switch and
    // the prediction first, in the order the instructions give. On a wide screen it sits under the prediction.
    const logInButton = document.createElement("button");
    logInButton.type = "button";
    logInButton.textContent = "Log in";
    const buttonRow = document.createElement("div");
    buttonRow.className = "button-row";
    buttonRow.appendChild(logInButton);
    const decide = document.createElement("div");
    decide.className = "wifi-decide";
    decide.append(predict, buttonRow);

    const setupGrid = document.createElement("div");
    setupGrid.className = "wifi-setup";
    setupGrid.append(device, decide);
    readyPart.append(
      paragraph("Choose how you connect: click the start of the address to switch between http:// and https://, and use your laptop's VPN switch. Then make your prediction and press Log in."),
      setupGrid,
      paragraph("🔒 Use made-up details – never your real ones. Nothing you type leaves this page or is saved.", "small lab-tip"));

    // ---- 2. Follow your packet: the journey, whose three stops open the packet ----
    // The laptop, the lane and the stranger are pictures, so screen readers skip them; the stops are buttons.
    const packetPart = part("2. Follow your packet");
    const journey = document.createElement("div");
    journey.className = "wifi-journey";
    const laptop = document.createElement("div");
    laptop.className = "wifi-stop";
    laptop.setAttribute("aria-hidden", "true");
    laptop.append(span("💻", "wifi-stop-icon"), span("Your laptop", "wifi-stop-name"));
    journey.appendChild(laptop);
    const stops = {}; // each stop's button, icon and name, by stop
    for (const stop of ["wifi", "middle", "site"]) {
      const icon = span("", "wifi-stop-icon");
      icon.setAttribute("aria-hidden", "true");
      const name = span("", stop === "site" ? "wifi-stop-name wifi-stop-site" : "wifi-stop-name");
      if (stop === "site") {
        // The site's name never changes. It breaks only after "." (never inside a word); on phones, where a stop is
        // too narrow even for "homework-", CSS shows a short name instead.
        const long = span("", "wifi-stop-long");
        long.append(...wifiBreakable(WIFI_SITE));
        name.append(long, span("The website", "wifi-stop-short"));
      }
      const button = document.createElement("button");
      button.type = "button";
      button.className = "wifi-stop";
      button.append(icon, span("Open the packet at ", "visually-hidden"), name);
      button.addEventListener("click", function () {
        showStop(stop, false);
      });
      journey.appendChild(button);
      stops[stop] = { button: button, icon: icon, name: name };
    }

    // The packet travels along this lane. With a VPN, a tunnel covers it from the laptop to the VPN server.
    const lane = document.createElement("div");
    lane.className = "wifi-lane";
    lane.setAttribute("aria-hidden", "true");
    const tunnel = document.createElement("div");
    tunnel.className = "wifi-tunnel";
    const stranger = span("🕵️ Someone else on the Wi-Fi", "wifi-stranger");
    stranger.setAttribute("aria-hidden", "true");
    journey.append(lane, stranger);

    const inspector = document.createElement("div"); // the opened stop: what can be read there, and why
    inspector.className = "wifi-inspector";
    packetPart.append(
      paragraph("Everything you send online travels in small pieces called packets. After you log in, open your packet at each stop to see who can read what."),
      journey,
      inspector,
      paragraph("The scrambled text is a picture of encrypted data, not real encryption – real encryption uses a secret key and carefully tested maths.", "small lab-tip"));

    const reminder = paragraph("⚠️ HTTPS and a VPN only protect the journey. Neither stops a scam site, a fake login page or a harmful download – so check the real site name before you log in.", "small lab-tip");

    // Adds one row: the piece's name and value, and - in the snooper's view - whether they can read it.
    // The status is a word as well as a colour; its emoji is hidden from screen readers.
    function addRow(rows, label, value, readable) {
      const name = document.createElement("dt");
      name.textContent = label;
      const detail = document.createElement("dd");
      const valueText = document.createElement("span");
      valueText.className = "wifi-value";
      valueText.textContent = value;
      detail.appendChild(valueText);
      if (readable !== undefined) {
        const status = document.createElement("span");
        status.className = readable ? "wifi-status wifi-readable" : "wifi-status wifi-hidden";
        const symbol = document.createElement("span");
        symbol.setAttribute("aria-hidden", "true");
        symbol.textContent = readable ? "👀 " : "🔒 ";
        status.append(symbol, readable ? "They can read it" : "Hidden");
        detail.appendChild(status);
      }
      rows.append(name, detail);
    }

    function currentValues() {
      return { site: WIFI_SITE, page: WIFI_PAGE, username: boxes.username.value, password: boxes.password.value };
    }

    // Puts a new packet on the lane: waiting at the laptop, or moving along the journey. A new element starts its
    // animation from the beginning. A packet the café Wi-Fi can read has a red edge, a scrambled one a green edge,
    // and with a VPN it has a second lock - the outer layer the VPN server takes off.
    function makeRunner(moving) {
      const vpn = vpnSwitch.checked;
      const runner = document.createElement("div");
      runner.className = moving ? "wifi-runner wifi-moving" : "wifi-runner";
      const packet = span("", !secure && !vpn ? "wifi-packet wifi-packet-open" : "wifi-packet wifi-packet-locked");
      if (vpn) {
        packet.appendChild(span("🔒", "wifi-packet-wrap"));
      }
      packet.append(secure ? "🔒" : "✉️");
      runner.appendChild(packet);
      lane.replaceChildren(tunnel, runner);
    }

    function pressStop(stop) {
      for (const [name, parts] of Object.entries(stops)) {
        parts.button.setAttribute("aria-pressed", String(name === stop));
      }
    }

    const NOTHING_YET = "Nothing sent yet – log in to send your packet.";

    // Forgets the last packet's results, which were for a different setup or prediction. The packet waits at the
    // laptop again and the café Wi-Fi is the stop that opens next.
    function clearResults() {
      shown = false;
      makeRunner(false);
      pressStop("wifi");
      inspector.replaceChildren(paragraph(NOTHING_YET, "small"));
      missionResult.replaceChildren();
      for (const chip of container.querySelectorAll(".wifi-mark")) {
        chip.remove();
      }
    }

    // Opens the packet at a stop: what can be read there, and the one sentence that explains it. fresh is true for a
    // packet that has just been sent: the view then fades in as the packet passes the café, and the send's own
    // announcement says what it shows.
    function showStop(stop, fresh) {
      pressStop(stop);
      if (!shown) {
        announcer.textContent = NOTHING_YET;
        return;
      }
      const vpn = vpnSwitch.checked;
      const place = wifiStop(stop, secure, vpn);
      const readable = wifiReadable(stop, secure, vpn);
      const values = currentValues();
      const rows = document.createElement("dl");
      rows.className = "wifi-rows";
      if (stop === "wifi" && vpn) {
        addRow(rows, "Connected to", WIFI_VPN_SERVER, true);
      }
      for (const piece of WIFI_PIECES) {
        const value = values[piece.key];
        const canRead = readable.includes(piece.key);
        addRow(rows, piece.label, value === "" ? "(empty)" : canRead ? value : wifiScramble(value), canRead);
      }
      const view = [paragraph("Packet " + sent + ", opened at " + place.name + ": what " + place.who + " can read", "wifi-catch-label"), rows, paragraph(place.note, "wifi-note")];
      if (fresh) {
        for (const element of view) {
          element.classList.add("wifi-after");
        }
      } else {
        announcer.textContent = "Opened at " + place.name + ". " + wifiReadSentence(stop, secure, vpn);
      }
      inspector.replaceChildren(...view);
    }

    // Shows how the login will travel - the address and its padlock, the VPN switch's word, the VPN tunnel and the
    // middle stop - and clears the last results.
    function update() {
      const vpn = vpnSwitch.checked;
      schemeText.textContent = secure ? "https://" : "http://";
      schemeHint.textContent = secure ? ", switch to http://" : ", switch to https://";
      lock.textContent = secure ? "🔒" : "🔓";
      vpnWord.textContent = vpn ? "On" : "Off";
      journey.dataset.vpn = vpn ? "on" : "off"; // CSS shows the VPN tunnel by this
      for (const [stop, parts] of Object.entries(stops)) {
        const place = wifiStop(stop, secure, vpn);
        parts.icon.textContent = place.icon;
        if (stop !== "site") { // the site's name is built once, above
          parts.name.textContent = place.name;
        }
      }
      clearResults();
    }

    // Logs in: sends one packet, marks the mission and the prediction, and opens the packet on the café Wi-Fi.
    // Everything is in the page straight away; CSS only fades the results in as the packet passes the café.
    function send() {
      const vpn = vpnSwitch.checked;
      const atWifi = wifiReadable("wifi", secure, vpn);
      sent += 1;
      clearResults();
      shown = true;
      makeRunner(true);
      // A whoosh as the new packet sets off across the map.
      soundPlay("packet");

      let met = 0;
      goalItems.forEach(function (item, index) {
        const done = !atWifi.includes(WIFI_GOALS[index].key);
        if (done) {
          met += 1;
        }
        item.appendChild(mark(done, done ? "Done" : "Not yet"));
      });
      let right = 0;
      for (const guess of guesses) {
        const canRead = atWifi.includes(guess.piece.key);
        const isRight = guess.tick.checked === canRead;
        if (isRight) {
          right += 1;
        }
        guess.row.appendChild(mark(isRight, (isRight ? "Right" : "Wrong") + " – " + (canRead ? "they can read it" : "it's hidden")));
      }
      const score = met + " of " + WIFI_GOALS.length + " goals met · Your prediction: " + right + " of " + WIFI_PIECES.length + " right.";
      missionResult.appendChild(paragraph(score, "lab-summary wifi-after"));
      if (met === WIFI_GOALS.length) {
        // Nobody else on the café Wi-Fi can read anything either way, but with http:// the VPN company can still read the password.
        const success = paragraph(secure
          ? "☕ Nobody else on the café Wi-Fi can read your login or tell which site you're on! Now open your packet at the VPN server to see who you're trusting instead."
          : "☕ Nobody else on the café Wi-Fi can read your login or tell which site you're on! But with http://, the VPN company can read your password – open your packet at the VPN server to see, then switch to https:// too.", "lab-success wifi-after");
        missionResult.appendChild(success);
        // The success line's sound: "clear" when everything is safe, or "unsure" with http://, because the line
        // warns that the VPN company can still read the password.
        const chord = secure ? "clear" : "unsure";
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
          // No animation under reduced motion: the line is already shown, so it sounds straight away.
          soundPlay(chord);
        } else {
          // It sounds as the line starts to fade in. Any change removes the line (clearResults), so a
          // removed line never sounds, and leaving the lab hides it (soundShown).
          success.addEventListener("animationstart", function onAppear(event) {
            if (event.target !== success || event.animationName !== "wifi-appear") {
              return;
            }
            success.removeEventListener("animationstart", onAppear);
            if (soundShown(success)) {
              soundPlay(chord);
            }
          });
        }
      }
      showStop("wifi", true);
      announcer.textContent = "Packet " + sent + " reached " + WIFI_SITE + ". " + score + " Opened at Café Wi-Fi. " + wifiReadSentence("wifi", secure, vpn);
      // On a phone the journey is far below Log in, so nothing would seem to happen: bring it into view to watch the
      // packet (at once with reduced motion). Focus stays on Log in; the next key after it is the journey's first stop.
      const journeyBox = journey.getBoundingClientRect();
      if (journeyBox.top < 0 || journeyBox.bottom > window.innerHeight) {
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        packetPart.scrollIntoView({ behavior: still ? "instant" : "smooth", block: "start" });
      }
    }

    schemeButton.addEventListener("click", function () {
      secure = !secure;
      update();
      announcer.textContent = "The address is now " + (secure ? "https://" : "http://") + WIFI_SITE + WIFI_PAGE + (secure ? ", with a padlock." : ", with no padlock.");
    });
    vpnSwitch.addEventListener("change", update);
    boxes.username.addEventListener("input", clearResults);
    boxes.password.addEventListener("input", clearResults);
    for (const guess of guesses) {
      guess.tick.addEventListener("change", clearResults);
    }
    logInButton.addEventListener("click", send);

    // What the pretend .example ending means, at the top (js/pretend.js).
    container.append(pretendNote(), announcer, missionPart, readyPart, packetPart, reminder);
    update();
  }
});
