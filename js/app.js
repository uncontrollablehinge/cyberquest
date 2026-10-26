// Draws the front page and decides which screen to show, based on the page address.

// Page elements, found once by their id in index.html.
const homeScreen = document.getElementById("home-screen");
const homeHeading = document.getElementById("home-heading");
const challengeList = document.getElementById("challenge-list");
const comingSoonCard = document.getElementById("coming-soon");

// Finds the challenge with this id, or gives back undefined if there isn't one.
function findChallenge(id) {
  return CHALLENGES.find(function (challenge) {
    return challenge.id === id;
  });
}

// Builds one front-page card for a challenge.
function createCard(challenge) {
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

  card.append(icon, title, summary, facts, start);
  return card;
}

// Adds a card for every challenge. insertBefore keeps the "coming soon" card last.
// Each card gets its position (--i) so CSS can slide them in one after another.
function renderHome() {
  CHALLENGES.forEach(function (challenge, index) {
    const card = createCard(challenge);
    card.style.setProperty("--i", index);
    challengeList.insertBefore(card, comingSoonCard);
  });
  comingSoonCard.style.setProperty("--i", CHALLENGES.length);
}

// Shows the front page.
function showHome() {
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
    challengeList.classList.remove("cards-enter"); // the cards' entrance only plays on the first visit
    openChallenge(challenge);
    document.title = challenge.title + " – CyberQuiz";
  } else {
    showHome(); // no id, or one we don't know: go to the front page
  }
}

renderHome();
window.addEventListener("hashchange", route);
route(); // also handles links that open a challenge directly
