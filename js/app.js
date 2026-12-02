// Draws the front page and decides which screen to show, based on the page address.

// Page elements, found once by their id in index.html.
const homeScreen = document.getElementById("home-screen");
const homeHeading = document.getElementById("home-heading");
const challengeList = document.getElementById("challenge-list");
const primersBlock = document.getElementById("primers");
const primerBoard = document.getElementById("primer-board");
const labList = document.getElementById("lab-list");
const labScreen = document.getElementById("lab-screen");
const labIcon = document.getElementById("lab-icon");
const labTitle = document.getElementById("lab-title");
const labIntro = document.getElementById("lab-intro");
const labBody = document.getElementById("lab-body");
const startPanel = document.getElementById("start-panel");
const welcome = document.getElementById("welcome");
const challengeCount = document.getElementById("challenge-count");
const labCount = document.getElementById("lab-count");
const pickChallengeButton = document.getElementById("pick-challenge");
const tryLabButton = document.getElementById("try-lab");
const readPrimerButton = document.getElementById("read-primer");
const challengesHeading = document.getElementById("challenges-heading");
const labsHeading = document.getElementById("labs-heading");
const primersHeading = document.getElementById("primers-heading");
const headerPlace = document.getElementById("header-place");
const headerPlaceName = document.getElementById("header-place-name");
const headerStatus = document.getElementById("header-status");
const headerStatusText = document.getElementById("header-status-text");
const motionButton = document.getElementById("motion-button");
const soundButton = document.getElementById("sound-button");
const levelFilter = document.getElementById("level-filter");
const levelStatus = document.getElementById("level-status");
const opening = document.getElementById("opening");

// Finds the challenge with this id, or gives back undefined if there isn't one.
function findChallenge(id) {
  return CHALLENGES.find(function (challenge) {
    return challenge.id === id;
  });
}

// Finds the lab whose address is this id (e.g. "lab-password-strength"), or gives back undefined.
function findLab(id) {
  return LABS.find(function (lab) {
    return "lab-" + lab.id === id;
  });
}

// Finds the primer an address asks for, e.g. "read-spot-the-phish/urgency": the challenge (only one with a primer)
// and the key point to open it at ("" for the top). Gives back undefined if there is no such primer.
function findReading(id) {
  if (!id.startsWith("read-")) {
    return undefined;
  }
  const parts = id.slice("read-".length).split("/");
  const challenge = findChallenge(parts[0]);
  if (challenge && challenge.primer) {
    return { challenge: challenge, key: parts[1] || "" };
  }
  return undefined;
}

// A card's decorations - its scene and the shine on its Start button - drift slowly until the card is pointed at
// or focused, then play at full speed.
const CARD_SLOW_SPEED = 0.25;

// Sets how fast a card's decorations play (1 = full speed). Only the CSS animations inside the card change, so the
// card's own entrance and the buttons' quick press transitions keep their normal speed. updatePlaybackRate carries
// on from the picture showing now, so changing speed never makes anything jump.
function setCardSpeed(card, speed) {
  for (const animation of card.getAnimations({ subtree: true })) {
    if (animation instanceof CSSAnimation && animation.effect.target !== card) {
      animation.updatePlaybackRate(speed);
    }
  }
}

// Adds a challenge's or lab's scene (a small moving picture, see js/card-scenes.js) to the top of its card.
// It is decoration, so screen readers skip it. An unknown scene name simply draws nothing.
function addScene(card, sceneName) {
  const draw = CARD_SCENES[sceneName];
  if (!draw) {
    return;
  }
  const scene = document.createElement("div");
  scene.className = "card-scene scene-" + sceneName;
  scene.setAttribute("aria-hidden", "true");
  draw(scene);
  card.prepend(scene);
}

// The start screen's moving picture: the same scene as the challenge's card, at the card's size and resting
// opacity, with no speed control (as in the welcome panel). The old picture always goes first, so nothing is
// left from the challenge opened before.
function showStartScene(challenge) {
  const old = startPanel.querySelector(":scope > .card-scene");
  if (old) {
    old.remove();
  }
  if (challenge.scene) {
    addScene(startPanel, challenge.scene);
  }
}

// Plays a card's decorations at full speed while the pointer is over the card or its button has keyboard focus,
// and slowly otherwise.
function addSpeedControl(card) {
  let pointerInside = false;
  let focusInside = false;
  function updateSpeed() {
    setCardSpeed(card, pointerInside || focusInside ? 1 : CARD_SLOW_SPEED);
  }
  card.addEventListener("pointerenter", function () {
    pointerInside = true;
    updateSpeed();
  });
  card.addEventListener("pointerleave", function () {
    pointerInside = false;
    updateSpeed();
  });
  card.addEventListener("focusin", function () {
    focusInside = true;
    updateSpeed();
  });
  card.addEventListener("focusout", function (event) {
    focusInside = card.contains(event.relatedTarget); // is focus moving to something else in this card?
    updateSpeed();
  });
  // The animations only exist once the card is on the page (and again if the reduced-motion setting is
  // switched off), so each one gets its speed as it starts.
  card.addEventListener("animationstart", updateSpeed);
  offScreenWatcher.observe(card);
}

// Cards scrolled out of view get the off-screen class, and CSS stands their scenes still (see "Off-screen cards"
// in css/style.css). A phone shows only a few of the 19 cards at a time, so this saves it moving pictures nobody
// can see. A picture carries on from the same spot when its card comes back into view.
const offScreenWatcher = new IntersectionObserver(function (entries) {
  for (const entry of entries) {
    entry.target.classList.toggle("off-screen", !entry.isIntersecting);
  }
});

// Lets a card tilt towards the pointer. It only notes where the pointer is, as --pointer-x and --pointer-y
// (-0.5 at the left or top edge, 0.5 at the right or bottom edge); css/style.css decides whether and how
// the card tilts, so phones and students who ask for less motion keep a still card.
function addTilt(card) {
  function notePointer(event) {
    const box = card.getBoundingClientRect();
    card.style.setProperty("--pointer-x", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
    card.style.setProperty("--pointer-y", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
  }
  card.addEventListener("pointerenter", notePointer);
  card.addEventListener("pointermove", notePointer);
}

// Gives a front-page card its plate: the layer behind its words that draws the card's outline, panel, pointer light
// and shadow, and is the part that tilts. Only the plate tilts, so the words on top stay sharp (a tilted layer is
// redrawn as a picture, which blurs text). It is decoration, first in the card, before the scene.
function addPlate(card) {
  const plate = document.createElement("span");
  plate.className = "card-plate";
  plate.setAttribute("aria-hidden", "true");
  card.prepend(plate);
}

// Makes a welcome-panel button jump to a list further down the front page: it scrolls the list's heading to the
// top (smoothly, unless the student asks for less motion) and moves keyboard focus there. It doesn't change the
// address, so the Back button works as before.
function addJump(button, heading) {
  button.addEventListener("click", function () {
    heading.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    heading.focus({ preventScroll: true });
  });
}

// A card's key: the slab (its orange edge, lift and press) holds the cut face with the word. Both sit inside the
// card's link, which stays plain so its invisible layer can stretch over the whole card (see "Cards are HUD
// panels" in style.css).
function cardKey(text) {
  const slab = document.createElement("span");
  slab.className = "key-slab";
  const face = document.createElement("span");
  face.className = "key-face";
  face.textContent = text;
  slab.append(face);
  return slab;
}

// Builds one front-page card for a challenge.
function createCard(challenge) {
  const card = document.createElement("li");
  card.className = "card";

  const icon = document.createElement("p");
  icon.className = "card-icon glyph-socket";
  icon.setAttribute("aria-hidden", "true"); // the icon is decoration, so screen readers skip it
  icon.appendChild(glyphIcon(challenge.icon)); // its line drawing, from js/glyphs.js

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = challenge.title;

  const summary = document.createElement("p");
  summary.className = "card-summary";
  summary.textContent = challenge.summary;

  // The question count is worked out from the questions, so it is always right.
  const facts = document.createElement("ul");
  facts.className = "card-facts";
  const questionCount = plannedQuestionCount(challenge); // one rule for the card and the start screen (quiz.js)
  const factTexts = [challenge.difficulty, questionCount + " questions"];
  factTexts.forEach(function (text, index) {
    const fact = document.createElement("li");
    fact.textContent = text;
    if (index === 0) {
      // The difficulty gets a coloured badge, plus a class per level (e.g. "badge-advanced") so CSS can style each one.
      fact.className = "badge badge-" + challenge.difficulty.toLowerCase();
    }
    facts.appendChild(fact);
  });

  // A normal link to the challenge's address, e.g. "#spot-the-phish". CSS stretches it over the whole card,
  // so clicking anywhere on the card opens the challenge. Its key is a small arrow beside the facts; its name
  // still starts with "Start".
  const start = document.createElement("a");
  start.className = "button-link";
  start.href = "#" + challenge.id;
  start.append(cardKey("→"));
  start.setAttribute("aria-label", "Start " + challenge.title);

  // The facts and the key share the card's bottom row (on phones, CSS lays them out as before).
  const foot = document.createElement("div");
  foot.className = "card-foot";
  foot.append(facts, start);

  card.append(icon, title, summary, foot);
  if (challenge.scene) {
    addScene(card, challenge.scene);
  }
  addPlate(card);
  addSpeedControl(card);
  addTilt(card);
  return card;
}

// A span that only screen readers hear, e.g. the ", " between two names shown as separate chips.
function visuallyHiddenText(text) {
  const span = document.createElement("span");
  span.className = "visually-hidden";
  span.textContent = text;
  return span;
}

// The challenges that offer this lab under "Try it hands-on" (their labs field), in card order.
function labPartners(lab) {
  return CHALLENGES.filter(function (challenge) {
    return (challenge.labs || []).includes(lab.id);
  });
}

// Builds a lab card's "Goes with" line: a chip for each challenge that offers the lab, with its icon and title.
// The chips are plain text, not links, because the whole card is already the lab's link. Screen readers hear
// "Goes with: Spot the Phish, Browse Smart".
function createGoesWith(partners) {
  const line = document.createElement("p");
  line.className = "lab-goes-with";
  const label = document.createElement("span");
  label.className = "lab-goes-label";
  label.textContent = "Goes with";
  line.append(label, visuallyHiddenText(": "));
  partners.forEach(function (challenge, index) {
    if (index > 0) {
      line.append(visuallyHiddenText(", "));
    }
    const chip = document.createElement("span");
    chip.className = "lab-goes-chip";
    chip.append(glyphInline(challenge.icon), challenge.title);
    line.append(chip);
  });
  return line;
}

// Builds one front-page card for a lab: icon, title, summary, the challenges it goes with and an "Open lab" link.
function createLabCard(lab) {
  const card = document.createElement("li");
  card.className = "card";

  const icon = document.createElement("p");
  icon.className = "card-icon glyph-socket glyph-round"; // labs have round sockets, challenges square ones
  icon.setAttribute("aria-hidden", "true");
  icon.appendChild(glyphIcon(lab.icon));

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = lab.title;

  const summary = document.createElement("p");
  summary.className = "card-summary";
  summary.textContent = lab.summary;

  const open = document.createElement("a");
  open.className = "button-link";
  open.href = "#lab-" + lab.id;
  open.append(cardKey("Open lab"));
  // The name starts with the words on the key, so voice control ("click Open lab") still finds it.
  open.setAttribute("aria-label", "Open lab: " + lab.title);

  card.append(icon, title, summary);
  const partners = labPartners(lab);
  if (partners.length > 0) {
    card.append(createGoesWith(partners));
  }
  card.append(open);
  if (lab.scene) {
    addScene(card, lab.scene);
  }
  addPlate(card);
  addSpeedControl(card);
  addTilt(card);
  return card;
}

// Builds one front-page reading tile for a challenge's primer: its icon, the primer's heading, which challenge it
// is for with how many sections it has, and an arrow key. Tiles aren't cards, so they have no picture: each picture
// belongs to its challenge's card.
function createPrimerTile(challenge) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.className = "primer-tile";
  link.href = "#read-" + challenge.id;
  link.dataset.level = challenge.difficulty; // CSS colours the tile's bar like its level badge

  const icon = document.createElement("span");
  icon.className = "primer-tile-icon glyph-socket";
  icon.setAttribute("aria-hidden", "true");
  icon.appendChild(glyphIcon(challenge.icon));

  const text = document.createElement("span");
  text.className = "primer-tile-text";
  const title = document.createElement("span");
  title.className = "primer-tile-title";
  title.textContent = challenge.primer.heading;
  const pause = document.createElement("span");
  pause.className = "visually-hidden";
  pause.textContent = ". "; // screen readers hear "How phishing works. For the Spot the Phish challenge"
  const forLine = document.createElement("span");
  forLine.className = "primer-tile-for";
  // How much there is to read: the sections on the primer's page (its opening and one per key point).
  const comma = document.createElement("span");
  comma.className = "visually-hidden";
  comma.textContent = ", "; // "… For the Spot the Phish challenge, 7 sections"
  const count = document.createElement("span");
  count.className = "primer-tile-count";
  count.textContent = primerPointKeys(challenge).length + 1 + " sections";
  forLine.append("For the " + challenge.title + " challenge", comma, count);
  text.append(title, pause, forLine);

  const arrow = document.createElement("span");
  arrow.className = "primer-tile-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "→";

  link.append(icon, text, arrow);
  item.appendChild(link);
  return item;
}

// Sets up the welcome panel: counts worked out from the lists (so they are always right), its moving picture,
// its tilt and its three jump buttons. Its picture plays at one steady speed: the panel holds the heading that
// gets focus on most visits, so the cards' "faster when focused" rule wouldn't mean anything here.
function setUpHero() {
  challengeCount.textContent = CHALLENGES.length + " quick challenges";
  labCount.textContent = LABS.length + " hands-on labs";
  addScene(welcome, "defender");
  addTilt(welcome);
  addJump(pickChallengeButton, challengesHeading);
  addJump(tryLabButton, labsHeading);
  // "Read a primer" jumps to the Primers list; with no primers yet there is nothing to jump to.
  addJump(readPrimerButton, primersHeading);
  readPrimerButton.hidden = !CHALLENGES.some(function (challenge) {
    return challenge.primer;
  });
  // On the first visit the panel, then the section headings and the level filter (.sections-enter), enter before
  // the cards (see .hero-enter in style.css): each of the panel's lines gets its position, so they appear one after
  // another. The classes are added here rather than in the HTML, so that without JavaScript nothing waits to appear.
  Array.from(welcome.querySelector(".hero-content").children).forEach(function (line, index) {
    line.style.setProperty("--line", index);
  });
  welcome.classList.add("hero-enter");
  homeScreen.classList.add("sections-enter");
}

// The opening scene (two vault doors that part, drawn by CSS) plays on every page load. When it ends it is removed,
// so nothing is left on top of the page and the cards' entrance can start; a click, tap or key press removes it
// straight away. The key still does its usual job (Tab still moves on). A shared link (an address with a #, such as
// #spot-the-phish) skips straight to the doors opening, so the page someone sent shows sooner.
function setUpOpening() {
  if (!opening) {
    return;
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    opening.remove(); // no scene (CSS hides it), so don't keep it in the page
    return;
  }
  // How this page was loaded, from the browser's own read-only record (nothing is saved). After a reload or Back,
  // the student has just seen the whole scene, so this time they only see the doors open.
  function loadedAgain() {
    if (!window.performance || !performance.getEntriesByType) {
      return false; // an older browser just plays the whole scene
    }
    const entry = performance.getEntriesByType("navigation")[0];
    return Boolean(entry) && (entry.type === "reload" || entry.type === "back_forward");
  }
  // The front page's entrance waits only until the doors start to open (see style.css), so they open onto it.
  function letPageIn() {
    opening.classList.add("opening-open");
  }
  // Every part of the scene starts with the page and waits out its own delay, so moving each animation's clock to
  // the moment the doors start (--opening-doors in style.css, for example "1.85s") shows the scene as it is then.
  function skipToDoors() {
    letPageIn();
    const doors = getComputedStyle(opening).getPropertyValue("--opening-doors").trim();
    const doorsMs = parseFloat(doors) * (doors.endsWith("ms") ? 1 : 1000);
    if (isNaN(doorsMs) || !opening.getAnimations) {
      return; // an older browser just plays the whole scene
    }
    opening.getAnimations({ subtree: true }).forEach(function (animation) {
      if ((animation.currentTime || 0) < doorsMs) { // never rewind, if the page was slow to load
        animation.currentTime = doorsMs;
      }
    });
  }
  function endOpening() {
    opening.remove();
    document.removeEventListener("pointerdown", endOpening);
    document.removeEventListener("keydown", endOpening);
  }
  opening.addEventListener("animationstart", function (event) {
    if (event.animationName === "opening-swing-left") {
      letPageIn();
    }
  });
  opening.addEventListener("animationend", function (event) {
    if (event.animationName === "opening-gone") {
      endOpening();
    }
  });
  document.addEventListener("pointerdown", endOpening);
  document.addEventListener("keydown", endOpening);
  // A shared link to a challenge, a reload and Back all skip to the doors.
  if (location.hash.length > 1 || loadedAgain()) {
    skipToDoors();
  }
  // On a slow connection this script can run after the scene has already ended (CSS hides it at --opening-end),
  // when no one was listening for its end: remove it now, or the front page's entrance would wait for a click.
  if (getComputedStyle(opening).visibility === "hidden") {
    endOpening();
  }
}

// Another website could show this one inside a frame and lay invisible buttons over it, so students click
// something they can't see ("clickjacking"). Usually a server header forbids frames, but GitHub Pages can't send
// one, so here the page checks for itself: inside a frame it hides the site (the .framed rules in style.css) and
// shows only a link that opens it in its own tab. To allow other sites to show CyberQuest, delete this function and
// its call at the end of this file.
function setUpFrameGuard() {
  if (window.self === window.top) {
    return;
  }
  document.documentElement.classList.add("framed");
  const notice = document.getElementById("framed-notice");
  document.getElementById("framed-link").href = location.href;
  notice.hidden = false;
  document.getElementById("framed-heading").focus();
}

// The banner's Pause motion button stops everything that moves by itself and repeats (the card pictures, the keys'
// shine, the logo, the banner's lights and the digital rain) and starts it again. It only adds the motion-paused
// class to the page: CSS and the rain read it. Its name stays "Pause motion" and aria-pressed says whether it is on.
// Nothing is saved, so motion is back after a reload.
function setUpMotionButton() {
  motionButton.addEventListener("click", function () {
    const paused = motionButton.getAttribute("aria-pressed") !== "true";
    motionButton.setAttribute("aria-pressed", String(paused));
    document.documentElement.classList.toggle("motion-paused", paused);
    headerStatusText.textContent = paused ? "Motion paused" : "Sentinel on watch";
  });
}

// The banner's Sound key ("Sound effects") turns the site's sound effects on or off (js/sound.js): the summaries,
// the quizzes and the labs. It is the same choice as the key beside each summary's Play. It starts off, nothing is saved, and it stays hidden when the site owner has switched
// sound off (SOUND_ENABLED) or the browser can't make sound.
function setUpSoundButton() {
  if (soundAvailable()) {
    soundWire(soundButton);
    soundButton.hidden = false;
  }
}

// The levels the challenges use, in the order they first appear in the card order (e.g. Beginner, Intermediate,
// Advanced). The level filter and the primer board both use it, so they always match.
function challengeLevels() {
  const levels = [];
  CHALLENGES.forEach(function (challenge) {
    if (!levels.includes(challenge.difficulty)) {
      levels.push(challenge.difficulty);
    }
  });
  return levels;
}

// Adds a card for every challenge (then the Sentinel Gauntlet), a tile for every primer and a card for every lab.
// Each card and tile gets its position in the page (--i) so CSS can slide them in one after another, and each primer
// column's heading its first tile's position (--first), so it rises in just before it.
function renderHome() {
  let position = 0;
  CHALLENGES.forEach(function (challenge) {
    const card = createCard(challenge);
    card.dataset.level = challenge.difficulty; // for the level filter (the Gauntlet has none, so it always shows)
    card.style.setProperty("--i", position);
    position += 1;
    challengeList.append(card);
  });

  // The Sentinel Gauntlet (js/gauntlet.js) mixes questions from every challenge, so its card comes after theirs.
  const gauntletCard = createCard(GAUNTLET);
  gauntletCard.style.setProperty("--i", position);
  position += 1;
  challengeList.append(gauntletCard);

  // Primers come next, in one column per level: a tile for each challenge that has one, in card order. One running
  // position keeps the entrance in page order.
  const levels = challengeLevels();
  homeScreen.style.setProperty("--first-primer", position); // the Primers heading enters just before its first tile
  const withPrimers = CHALLENGES.filter(function (challenge) {
    return challenge.primer;
  });
  levels.forEach(function (level) {
    const primers = withPrimers.filter(function (challenge) {
      return challenge.difficulty === level;
    });
    if (primers.length === 0) {
      return; // a level with no primers gets no column
    }
    const head = document.createElement("h3");
    head.className = "primer-column-head";
    head.style.setProperty("--first", position);
    const name = document.createElement("span");
    name.textContent = level;
    const count = document.createElement("span");
    count.className = "primer-column-count";
    count.textContent = primers.length + (primers.length === 1 ? " primer" : " primers");
    head.append(name, visuallyHiddenText(", "), count);

    const list = document.createElement("ul");
    list.className = "primer-column-list";
    // On a phone each list is a sideways shelf, and the next tile peeks in partly visible, so the browser won't
    // scroll it into view when it gets focus: bring it fully into view here. Elsewhere it is already in view.
    list.addEventListener("focusin", function (event) {
      event.target.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
    primers.forEach(function (challenge) {
      const tile = createPrimerTile(challenge);
      tile.style.setProperty("--i", position);
      position += 1;
      list.append(tile);
    });

    const column = document.createElement("div");
    column.className = "primer-column";
    column.dataset.level = level; // for its colour
    column.append(head, list);
    primerBoard.append(column);
  });
  primersBlock.hidden = withPrimers.length === 0;

  // The Labs heading and intro enter just before the first lab card, whatever its position.
  homeScreen.style.setProperty("--first-lab", position);

  // The lab cards slide in after the primers. The first lab is the wide feature card.
  LABS.forEach(function (lab, index) {
    const card = createLabCard(lab);
    if (index === 0) {
      card.classList.add("lab-feature");
    }
    card.style.setProperty("--i", position);
    position += 1;
    labList.append(card);
  });
}

// Shows only the challenge cards at this level ("All" shows every one). The Sentinel Gauntlet has no level, so it
// always shows. Then tells screen readers what is shown.
function showLevel(level, count) {
  for (const card of challengeList.querySelectorAll(".card[data-level]")) {
    card.hidden = level !== "All" && card.dataset.level !== level;
  }
  if (level === "All") {
    levelStatus.textContent = "Showing all " + count + " challenges, plus the " + GAUNTLET.title;
  } else {
    levelStatus.textContent = "Showing " + count + " " + level.toLowerCase() + " challenges, plus the " + GAUNTLET.title;
  }
}

// Builds the level filter above the challenge cards: "All", then one button per level the challenges use (in card
// order), each with its count, all worked out from the challenges, so a new one is counted by itself. Exactly one
// button is pressed. Nothing is saved, so every visit starts on "All".
function setUpLevelFilter() {
  const levels = challengeLevels();
  const choices = ["All"].concat(levels);
  const buttons = choices.map(function (level, index) {
    const count = level === "All" ? CHALLENGES.length : CHALLENGES.filter(function (challenge) {
      return challenge.difficulty === level;
    }).length;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "level-button";
    button.style.setProperty("--order", index); // on the first visit the keys light up one after another
    button.setAttribute("aria-pressed", String(level === "All"));
    const number = document.createElement("span");
    number.className = "level-count";
    number.textContent = count;
    button.append(level + " ", number);
    button.addEventListener("click", function () {
      stopCardEntrance();
      showLevel(level, count);
      buttons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === button));
      });
    });
    return button;
  });
  levelFilter.append(...buttons);
}

// Opens a lab on its own screen. The lab builds its own tool inside the lab body.
function openLab(lab) {
  labIcon.replaceChildren(glyphIcon(lab.icon));
  labTitle.textContent = lab.title;
  labIntro.textContent = lab.intro;
  labBody.replaceChildren();
  lab.setup(labBody);
  showScreen(labScreen);
  labTitle.focus();
}

// The front page's entrance (the welcome panel, the section headings and filter, then the cards and tiles) only
// plays on the first visit, so it stops once a challenge, primer or lab opens, or a level filter is used (cards
// shown again would otherwise replay it, one after another).
function stopCardEntrance() {
  welcome.classList.remove("hero-enter");
  homeScreen.classList.remove("sections-enter");
  challengeList.classList.remove("cards-enter");
  primerBoard.classList.remove("cards-enter");
  labList.classList.remove("cards-enter");
}

// The front-page link (a challenge card, primer tile or lab card) that opened the screen showing now. It is only
// kept in memory, never saved: coming back to the front page (Back, or "All challenges") puts the student at that
// card again instead of at the top, which on a phone is a long scroll away. The welcome panel's own links don't need it.
let returnLink = null;

// Notes which card or tile the student opened. A click is also what Enter on a focused link makes, so keyboards count.
function setUpReturnLink() {
  homeScreen.addEventListener("click", function (event) {
    const link = event.target.closest("a[href]");
    if (link && (challengeList.contains(link) || primerBoard.contains(link) || labList.contains(link))) {
      returnLink = link;
    }
  });
}

// Is this address still the screen the remembered link opened? A primer's own contents links add "/<key>"
// (e.g. #read-spot-the-phish/urgency), which is still the same primer.
function stillOnReturnScreen(hash) {
  const href = returnLink.getAttribute("href");
  return hash === href || hash.startsWith(href + "/");
}

// Shows the front page. Focus goes to the card or tile the student came from (scrolled into the middle of the
// screen), then the link is forgotten; on a first visit, or arriving any other way, it goes to the main heading.
function showHome() {
  showScreen(homeScreen);
  document.title = "CyberQuest – Cybersecurity challenges";
  if (returnLink && !returnLink.closest("[hidden]")) {
    returnLink.closest("li").scrollIntoView({ block: "center", inline: "nearest" });
    returnLink.focus({ preventScroll: true });
  } else {
    homeHeading.focus();
  }
  returnLink = null;
}

// Shows in the banner where the student is: the open challenge's or lab's name, or (with no title) the
// front page's "Sentinel on watch" status. Exactly one of the two shows at a time.
function showPlace(title) {
  headerPlaceName.textContent = title;
  headerPlace.hidden = !title;
  headerStatus.hidden = Boolean(title);
}

// Shows the screen that matches the address, e.g. #spot-the-phish.
// Changing only the part after "#" never reloads the page, but it does create a history entry -
// that is why the browser's Back button brings students back to the front page.
// The challenge offered as "Next" on the results screen: the next card in order. The last challenge leads to the
// Sentinel Gauntlet, and the Gauntlet to nothing.
function nextChallengeAfter(challenge) {
  if (challenge === GAUNTLET) {
    return null;
  }
  return CHALLENGES[CHALLENGES.indexOf(challenge) + 1] || GAUNTLET;
}

function route() {
  const id = location.hash.slice(1); // "#spot-the-phish" -> "spot-the-phish"
  const challenge = id === GAUNTLET.id ? GAUNTLET : findChallenge(id); // the Gauntlet plays like a challenge
  const lab = findLab(id);
  const reading = findReading(id);
  // Moving on from the screen a card opened (to the next challenge, say) means the way back no longer leads to it.
  if (returnLink && id && !stillOnReturnScreen(location.hash)) {
    returnLink = null;
  }
  if (challenge) {
    stopCardEntrance();
    openChallenge(challenge, nextChallengeAfter(challenge));
    showStartScene(challenge);
    document.title = challenge.title + " – CyberQuest";
    showPlace(challenge.title);
  } else if (lab) {
    stopCardEntrance();
    openLab(lab);
    document.title = lab.title + " – CyberQuest";
    showPlace(lab.title);
  } else if (reading) {
    stopCardEntrance();
    openPrimer(reading.challenge, reading.key);
    document.title = reading.challenge.title + " primer – CyberQuest";
    showPlace(reading.challenge.title + " primer");
  } else {
    showHome(); // no id, or one we don't know: go to the front page
    showPlace("");
  }
}

// An empty touch listener lets phones (Safari especially) show a button's pressed look while a finger is on it.
document.addEventListener("touchstart", function () {}, { passive: true });

setUpOpening();
setUpMotionButton();
setUpSoundButton();
glyphFillSlots(); // the icon written into index.html ("Read the primer first")
setUpHero();
renderHome();
setUpLevelFilter();
setUpReturnLink();
window.addEventListener("hashchange", route);
route(); // also handles links that open a challenge directly
setUpFrameGuard(); // last, so its heading keeps the focus route() gave the front page
