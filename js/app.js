// Draws the front page and decides which screen to show, based on the page address.

// Page elements, found once by their id in index.html.
const homeScreen = document.getElementById("home-screen");
const homeHeading = document.getElementById("home-heading");
const challengeList = document.getElementById("challenge-list");
const comingSoonCard = document.getElementById("coming-soon");
const progressPanel = document.getElementById("progress-panel");
const clearScoresButton = document.getElementById("clear-scores-button");

// Finds the challenge with this id, or gives back undefined if there isn't one.
function findChallenge(id) {
  return CHALLENGES.find(function (challenge) {
    return challenge.id === id;
  });
}

// Builds one front-page card for a challenge. saved is its saved score, or undefined if not finished yet.
function createCard(challenge, saved) {
  const card = document.createElement("li");
  card.className = "card";

  const icon = document.createElement("p");
  icon.className = "card-icon";
  icon.setAttribute("aria-hidden", "true"); // the emoji is decoration, so screen readers skip it
  icon.textContent = challenge.icon;

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = challenge.title;

  const summary = document.createElement("p");
  summary.className = "card-summary";
  summary.textContent = challenge.summary;

  // The question count is worked out from the questions, so it is always right.
  const facts = document.createElement("ul");
  facts.className = "card-facts";
  const factTexts = [challenge.difficulty, challenge.questions.length + " questions", "About " + challenge.minutes + " min"];
  factTexts.forEach(function (text, index) {
    const fact = document.createElement("li");
    fact.textContent = text;
    if (index === 0) {
      // The difficulty gets a coloured badge, plus a class per level (e.g. "badge-advanced") so CSS can style each one.
      fact.className = "badge badge-" + challenge.difficulty.toLowerCase();
    }
    facts.appendChild(fact);
  });

  // A normal link to the challenge's address, e.g. "#spot-the-phish".
  const start = document.createElement("a");
  start.className = "button-link";
  start.href = "#" + challenge.id;
  start.textContent = "Start";
  start.setAttribute("aria-label", "Start " + challenge.title);

  // A finished challenge shows a "done" line with the best score. The tick is decoration,
  // so screen readers just hear "Done · Best 6 out of 8".
  const parts = [icon, title, summary, facts];
  if (saved) {
    const done = document.createElement("p");
    done.className = "card-done";
    const tick = document.createElement("span");
    tick.setAttribute("aria-hidden", "true");
    tick.textContent = "✓ ";
    done.append(tick, "Done · Best " + saved.best + " out of " + saved.bestTotal);
    parts.push(done);
  }
  parts.push(start);
  card.append(...parts);
  return card;
}

// Draws a card for every challenge, with any saved scores. It runs each time the front page is shown,
// so a score just earned appears straight away. insertBefore keeps the "coming soon" card last.
function renderHome() {
  const scores = loadScores();
  challengeList.replaceChildren(comingSoonCard); // remove the old cards, keep "coming soon"
  for (const challenge of CHALLENGES) {
    challengeList.insertBefore(createCard(challenge, scores[challenge.id]), comingSoonCard);
  }
  // The privacy note and Clear button only appear once there is something to clear.
  progressPanel.hidden = Object.keys(scores).length === 0;
}

// Shows the front page.
function showHome() {
  renderHome();
  showScreen(homeScreen);
  document.title = "CyberQuiz – Cybersecurity challenges";
  homeHeading.focus();
}

// Shows the screen that matches the address, e.g. #spot-the-phish.
// Changing only the part after "#" never reloads the page, but it does create a history entry -
// that is why the browser's Back button brings students back to the front page.
function route() {
  const id = location.hash.slice(1); // "#spot-the-phish" -> "spot-the-phish"
  const challenge = findChallenge(id);
  if (challenge) {
    openChallenge(challenge);
    document.title = challenge.title + " – CyberQuiz";
  } else {
    showHome(); // no id, or one we don't know: go to the front page
  }
}

// confirm() shows the browser's own OK / Cancel box, so scores are never deleted by accident.
clearScoresButton.addEventListener("click", function () {
  if (confirm("Clear your saved scores for every challenge? This can't be undone.")) {
    clearScores();
    showHome(); // redraw the cards without scores (this also moves focus to the heading)
  }
});

window.addEventListener("hashchange", route);
route(); // also handles links that open a challenge directly
