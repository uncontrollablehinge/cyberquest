// The "What Can the Café Wi-Fi See?" lab. Students log in to a made-up homework site on a café's free
// Wi-Fi and choose how the login travels: HTTP, HTTPS, or HTTPS through a VPN. Side by side, they see
// what they sent and what a stranger on the same Wi-Fi could read. The scrambled text is a picture of
// encrypted data, not real encryption. Everything happens here in the browser; nothing is sent or saved.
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
// they only see the rest scrambled.
const WIFI_WAYS = [
  {
    id: "http",
    name: "HTTP (no padlock)",
    readable: ["site", "page", "username", "password"],
    summary: "Over HTTP, someone on the café Wi-Fi can read all 4 things – including your password.",
    note: "Nothing is scrambled, so anyone on the café Wi-Fi can read your username and password as they go past – and could even change the page on its way to you."
  },
  {
    id: "https",
    name: "HTTPS (padlock)",
    readable: ["site"],
    summary: "Over HTTPS, someone on the café Wi-Fi can read 1 of the 4 things: the site's name.",
    note: "HTTPS scrambles everything on its journey, so the page, your username and your password are hidden. The site's name usually still shows, and so do when you connect and roughly how much you send. At the other end, the website unscrambles and reads everything you send it – that's how logging in works."
  },
  {
    id: "vpn",
    name: "HTTPS through a VPN",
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

    // One sentence about the chosen way. It only changes when the way does, so typing isn't read out again and again.
    const summary = paragraph("", "lab-summary");
    summary.setAttribute("aria-live", "polite");

    // ---- The two views, side by side ----
    function view(heading) {
      const panel = part(heading);
      panel.classList.add("wifi-view");
      const rows = document.createElement("dl");
      rows.className = "wifi-rows";
      panel.appendChild(rows);
      return [panel, rows];
    }
    const [sentPanel, sentRows] = view("What you sent");
    const [seenPanel, seenRows] = view("What someone else on the café Wi-Fi sees");
    seenPanel.appendChild(paragraph("The scrambled text is a picture of encrypted data, not real encryption – real encryption uses a secret key and carefully tested maths.", "small lab-tip"));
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

    // Redraws both views for the chosen way and the boxes' current text.
    function update() {
      const way = WIFI_WAYS[wayButtons.findIndex(function (radio) {
        return radio.checked;
      })];
      const values = { site: WIFI_SITE, page: WIFI_PAGE, username: boxes.username.value, password: boxes.password.value };
      sentRows.replaceChildren();
      seenRows.replaceChildren();
      if (way.connectedTo) {
        addRow(seenRows, "Connected to", way.connectedTo, true);
      }
      for (const piece of WIFI_PIECES) {
        const value = values[piece.key];
        const readable = way.readable.includes(piece.key);
        addRow(sentRows, piece.label, value || "(empty)");
        addRow(seenRows, piece.label, value === "" ? "(empty)" : readable ? value : wifiScramble(value), readable);
      }
      summary.textContent = way.summary;
      note.textContent = way.note;
    }

    boxes.username.addEventListener("input", update);
    boxes.password.addEventListener("input", update);
    for (const radio of wayButtons) {
      radio.addEventListener("change", update);
    }

    container.append(loginPart, wayPart, summary, views, note, reminder);
    update();
  }
});
