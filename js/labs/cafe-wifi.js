// The "What Can the Café Wi-Fi See?" lab. Students log in to a made-up homework site on a café's free
// Wi-Fi and choose how the login travels: HTTP, HTTPS, or HTTPS through a VPN. Then they press
// "Send the packet" and watch the login travel across the café Wi-Fi to the site, while a stranger on the
// same Wi-Fi catches it and shows what they could read. The packet and the scrambled text are pictures,
// not real network traffic or real encryption. Everything happens here in the browser; nothing is sent or saved.
// See js/labs.js for what each field means and how to add a new lab.

// The made-up homework site, and the made-up VPN company's server.
const WIFI_SITE = "homework-hub.example";
const WIFI_PAGE = "/login";
const WIFI_VPN_SERVER = "vpn.safetunnel.example";

// The pieces of the login, in the order they are shown.
const WIFI_PIECES = [
  { key: "site", label: "Site" },
  { key: "page", label: "Page" },
  { key: "username", label: "Username" },
  { key: "password", label: "Password" }
];

// The three ways the login can travel. readable lists the pieces a stranger on the Wi-Fi can read;
// they only see the rest scrambled. packet is what the packet looks like on its journey, and stop is
// the journey's third stop (its icon, a space, then its name).
const WIFI_WAYS = [
  {
    id: "http",
    name: "HTTP (no padlock)",
    packet: "✉️",
    stop: "🌐 The internet",
    readable: ["site", "page", "username", "password"],
    summary: "Over HTTP, someone on the café Wi-Fi can read all 4 things – including your password.",
    note: "Nothing is scrambled, so anyone on the café Wi-Fi can read your username and password as they go past – and could even change the page on its way to you."
  },
  {
    id: "https",
    name: "HTTPS (padlock)",
    packet: "🔒",
    stop: "🌐 The internet",
    readable: ["site"],
    summary: "Over HTTPS, someone on the café Wi-Fi can read 1 of the 4 things: the site's name.",
    note: "HTTPS scrambles everything on its journey, so the page, your username and your password are hidden. The site's name usually still shows, and so do when you connect and roughly how much you send. At the other end, the website unscrambles and reads everything you send it – that's how logging in works."
  },
  {
    id: "vpn",
    name: "HTTPS through a VPN",
    packet: "🔒",
    stop: "🛡️ VPN server",
    readable: [],
    connectedTo: WIFI_VPN_SERVER,
    summary: "Through a VPN, someone on the café Wi-Fi can read none of the 4 things – only that you're connected to a VPN.",
    note: "A VPN (virtual private network) wraps everything in one more scrambled tunnel to the VPN company's server, so the café Wi-Fi only sees that you're connected to it. But the VPN company can now see which sites you visit (though not your password, thanks to HTTPS), so you're choosing who to trust – and the website still reads what you send it."
  }
];

// Characters for the pretend scrambling: letters, numbers and symbols that look like gibberish.
const WIFI_JUMBLE = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789#$%&*+=?@!";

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

// What the stranger on the Wi-Fi reads from one packet, in a few words for the bubble in the picture:
// the VPN server (if any), then each piece they can read, then "+ 🔒 scrambled" if anything is hidden.
function wifiBubble(way, values) {
  const seen = way.connectedTo ? [way.connectedTo] : [];
  for (const piece of WIFI_PIECES) {
    if (way.readable.includes(piece.key)) {
      seen.push(values[piece.key] || "(empty)");
    }
  }
  const hidesSome = way.readable.length < WIFI_PIECES.length;
  return "👀 " + seen.join(" · ") + (hidesSome ? (seen.length ? " + " : "") + "🔒 scrambled" : "");
}

LABS.push({
  id: "cafe-wifi",
  icon: "☕",
  scene: "wifi",
  title: "What Can the Café Wi-Fi See?",
  summary: "Log in on pretend café Wi-Fi and see what a stranger could read over HTTP, HTTPS and a VPN.",
  intro: "You're at the Corner Café on its free Wi-Fi, logging in to your homework site. Anyone else on the same Wi-Fi can pick up what travels through the air – so choose how your login travels and see what they could read.",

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
    function span(text, className) {
      const element = document.createElement("span");
      element.className = className;
      element.textContent = text;
      return element;
    }

    // ---- 1. Your login ----
    const loginPart = part("1. Your login");
    const loginRow = document.createElement("div");
    loginRow.className = "lab-row wifi-login";
    const boxes = {};
    for (const [key, labelText, startValue] of [["username", "Username", "sam_studies"], ["password", "Password", "Rocket-Pizza-42"]]) {
      const label = document.createElement("label");
      label.className = "lab-label";
      label.htmlFor = "wifi-" + key;
      label.textContent = labelText;
      // A text box (not a password box), because seeing the password is the point of this lab.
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
    loginPart.append(
      paragraph("Logging in to " + WIFI_SITE + WIFI_PAGE),
      loginRow,
      paragraph("🔒 Use made-up details – never your real ones. Nothing you type leaves this page or is saved.", "small lab-tip"));

    // ---- 2. How your login travels ----
    const wayPart = part("2. How your login travels");
    const wayChoice = document.createElement("fieldset");
    wayChoice.className = "lab-choice";
    const legend = document.createElement("legend");
    legend.textContent = "Choose how to connect";
    wayChoice.appendChild(legend);
    const wayButtons = [];
    for (const way of WIFI_WAYS) {
      const choice = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "wifi-way";
      radio.value = way.id;
      radio.checked = way.id === "http"; // start with no padlock, so the first picture shows the problem
      choice.append(radio, " " + way.name);
      wayChoice.appendChild(choice);
      wayButtons.push(radio);
    }
    wayPart.appendChild(wayChoice);

    // ---- 3. Send your login ----
    // The journey is a picture: screen readers get the same facts from the stranger's panel and the
    // summary sentence, so it is hidden from them.
    const sendPart = part("3. Send your login");
    const journey = document.createElement("div");
    journey.className = "wifi-journey";
    journey.setAttribute("aria-hidden", "true");
    function stop(icon, name) {
      const element = document.createElement("div");
      element.className = "wifi-stop";
      const iconText = span(icon, "wifi-stop-icon");
      const nameText = span(name, "wifi-stop-name");
      element.append(iconText, nameText);
      return [element, iconText, nameText];
    }
    const [laptopStop] = stop("💻", "Your laptop");
    const [wifiStop] = stop("📶", "Café Wi-Fi");
    const [thirdStop, thirdIcon, thirdName] = stop("", ""); // the internet or the VPN server, set by update()
    const [siteStop, , siteName] = stop("🏫", WIFI_SITE);
    siteName.classList.add("wifi-stop-site");
    const arrival = document.createElement("div"); // gets "Opened and read" when a packet arrives
    siteStop.appendChild(arrival);

    // The packet travels along this lane. With a VPN, a tunnel covers it from the laptop to the VPN server.
    const lane = document.createElement("div");
    lane.className = "wifi-lane";
    const tunnel = document.createElement("div");
    tunnel.className = "wifi-tunnel";

    const stranger = document.createElement("div");
    stranger.className = "wifi-stranger";
    const bubbleHolder = document.createElement("div"); // gets what the stranger read from the packet
    stranger.append(span("🕵️ Someone else on the Wi-Fi", "wifi-stranger-name"), bubbleHolder);

    journey.append(laptopStop, wifiStop, thirdStop, siteStop, lane, stranger);

    const sendButton = document.createElement("button");
    sendButton.type = "button";
    sendButton.textContent = "Send the packet";
    const buttonRow = document.createElement("div");
    buttonRow.className = "button-row";
    buttonRow.appendChild(sendButton);

    sendPart.append(
      paragraph("Everything you send online travels in small pieces called packets. Send your login as one and watch who can read it on the way."),
      journey,
      buttonRow);

    // One sentence about the latest packet. Only a send (or the first change after it) updates it,
    // so typing isn't read out again and again.
    const summary = paragraph("", "lab-summary");
    summary.setAttribute("aria-live", "polite");

    // ---- The two views, side by side ----
    function view(heading) {
      const panel = part(heading);
      panel.classList.add("wifi-view");
      return panel;
    }
    const sentPanel = view("What you sent");
    const sentRows = document.createElement("dl");
    sentRows.className = "wifi-rows";
    sentPanel.appendChild(sentRows);
    const seenPanel = view("What someone else on the café Wi-Fi sees");
    const catchBox = document.createElement("div"); // what the stranger caught from the latest packet
    catchBox.className = "wifi-catch";
    seenPanel.append(catchBox, paragraph("The scrambled text is a picture of encrypted data, not real encryption – real encryption uses a secret key and carefully tested maths.", "small lab-tip"));
    const views = document.createElement("div");
    views.className = "wifi-views";
    views.append(sentPanel, seenPanel);

    const note = paragraph("", "wifi-note");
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

    function chosenWay() {
      return WIFI_WAYS[wayButtons.findIndex(function (radio) {
        return radio.checked;
      })];
    }
    function currentValues() {
      return { site: WIFI_SITE, page: WIFI_PAGE, username: boxes.username.value, password: boxes.password.value };
    }

    // Puts a new packet on the lane: waiting at the laptop, or moving along the journey. A new element
    // starts its animation from the beginning. An open packet (HTTP) has a red edge, a locked one a green
    // edge, and a VPN packet has a second lock - the outer layer the VPN server takes off.
    function makeRunner(way, moving) {
      const runner = document.createElement("div");
      runner.className = moving ? "wifi-runner wifi-moving" : "wifi-runner";
      const packet = document.createElement("span");
      packet.className = way.readable.length === WIFI_PIECES.length ? "wifi-packet wifi-packet-open" : "wifi-packet wifi-packet-locked";
      if (way.connectedTo) {
        packet.appendChild(span("🔒", "wifi-packet-wrap"));
      }
      packet.append(way.packet);
      runner.appendChild(packet);
      lane.replaceChildren(tunnel, runner);
    }

    // Forgets the last packet: the stranger's panel would describe a packet that was never sent like this.
    function clearCatch(way) {
      makeRunner(way, false);
      bubbleHolder.replaceChildren();
      arrival.replaceChildren();
      catchBox.replaceChildren(paragraph("Nothing caught yet – press Send the packet.", "small wifi-catch-empty"));
      const prompt = "Choose how to connect, then press Send the packet.";
      if (summary.textContent !== prompt) {
        summary.textContent = prompt;
      }
    }

    // Redraws "What you sent" and the journey for the chosen way, and clears the last catch.
    function update() {
      const way = chosenWay();
      const values = currentValues();
      sentRows.replaceChildren();
      for (const piece of WIFI_PIECES) {
        addRow(sentRows, piece.label, values[piece.key] || "(empty)");
      }
      journey.dataset.way = way.id; // CSS shows the VPN tunnel by this
      const space = way.stop.indexOf(" ");
      thirdIcon.textContent = way.stop.slice(0, space);
      thirdName.textContent = way.stop.slice(space + 1);
      note.textContent = way.note;
      clearCatch(way);
    }

    // Sends one packet. Everything it shows is in the page straight away; CSS only fades each part in
    // when the packet reaches it, so without motion it all shows at once.
    let sent = 0;
    function send() {
      const way = chosenWay();
      const values = currentValues();
      sent += 1;

      const label = paragraph("Packet " + sent + " – sent over " + way.name, "wifi-catch-label");
      const rows = document.createElement("dl");
      rows.className = "wifi-rows";
      if (way.connectedTo) {
        addRow(rows, "Connected to", way.connectedTo, true);
      }
      for (const piece of WIFI_PIECES) {
        const value = values[piece.key];
        const readable = way.readable.includes(piece.key);
        addRow(rows, piece.label, value === "" ? "(empty)" : readable ? value : wifiScramble(value), readable);
      }
      catchBox.replaceChildren(label, rows);

      bubbleHolder.replaceChildren(paragraph(wifiBubble(way, values), "wifi-bubble"));
      arrival.replaceChildren(span("📬 Opened and read", "wifi-arrived"));
      makeRunner(way, true);
      summary.textContent = "Packet " + sent + " reached " + WIFI_SITE + ". " + way.summary;
    }

    boxes.username.addEventListener("input", update);
    boxes.password.addEventListener("input", update);
    for (const radio of wayButtons) {
      radio.addEventListener("change", update);
    }
    sendButton.addEventListener("click", send);

    container.append(loginPart, wayPart, sendPart, summary, views, note, reminder);
    update();
  }
});
