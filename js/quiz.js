// Plays any quiz challenge from js/challenges/. It never needs to know which one.

// The only data that changes while a quiz runs.
const state = {
  challenge: null, // the challenge being played
  currentIndex: 0, // which question we are on (0 = first)
  score: 0,
  answered: false, // has the current question been answered yet?
  countUpTimer: null // the running score count-up on the results screen, so it can be stopped
};

// Page elements, found once by their id in index.html.
const startScreen = document.getElementById("start-screen");
const questionScreen = document.getElementById("question-screen");
const resultsScreen = document.getElementById("results-screen");

const quizIcon = document.getElementById("quiz-icon");
const quizTitle = document.getElementById("quiz-title");
const quizIntro = document.getElementById("quiz-intro");
const quizDisclaimer = document.getElementById("quiz-disclaimer");
const startButton = document.getElementById("start-button");

const progressText = document.getElementById("progress");
const progressFill = document.getElementById("progress-fill");
const scoreText = document.getElementById("score");
const emailCard = document.getElementById("email");
const emailFrom = document.getElementById("email-from");
const emailSubject = document.getElementById("email-subject");
const emailBody = document.getElementById("email-body");
const evidenceBox = document.getElementById("evidence");
const evidenceLabel = document.getElementById("evidence-label");
const evidenceText = document.getElementById("evidence-text");
const questionPrompt = document.getElementById("question-prompt");
const optionsBox = document.getElementById("options");
const feedbackBox = document.getElementById("feedback");
const nextButton = document.getElementById("next-button");

const resultsHeading = document.getElementById("results-heading");
const finalScore = document.getElementById("final-score");
const resultMessage = document.getElementById("result-message");
const recapTitle = document.getElementById("recap-title");
const keyPointList = document.getElementById("key-point-list");
const tryAgainButton = document.getElementById("try-again-button");

// Shows one screen and hides all the others (every screen has the class "screen").
function showScreen(screen) {
  for (const other of document.querySelectorAll(".screen")) {
    other.hidden = true;
  }
  screen.hidden = false;
}

// Gives back a shuffled copy of a list (the Fisher-Yates shuffle: walk backwards, swapping each
// item with a random earlier one, so every order is equally likely). Math.random() is fine here
// because the order of answers protects nothing - for secrets like reset codes you'd need a
// secure random generator, as Spot the Bug explains.
function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

// Has the student asked their device for less motion? Then we skip animations.
function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Opens a challenge on its start screen (always starting fresh).
// We always use textContent (never innerHTML) to put text on the page.
// textContent treats everything as plain text, so it can never run hidden code (this stops XSS attacks).
function openChallenge(challenge) {
  state.challenge = challenge;
  quizIcon.textContent = challenge.icon;
  quizTitle.textContent = challenge.title;
  quizIntro.textContent = challenge.intro;
  quizDisclaimer.textContent = challenge.disclaimer || "";
  showScreen(startScreen);
  quizTitle.focus();
}

// Resets the score and shows the first question.
function startQuiz() {
  clearInterval(state.countUpTimer); // stop a score still counting up from the last play
  state.currentIndex = 0;
  state.score = 0;
  state.answered = false;
  showScreen(questionScreen);
  renderQuestion();
}

// Draws the example email: sender, subject, message lines, and any link or attachment.
function renderEmail(email) {
  emailFrom.textContent = email.from;
  emailSubject.textContent = email.subject;
  emailBody.replaceChildren(); // remove the previous email's message

  for (const line of email.body) {
    const paragraph = document.createElement("p");
    paragraph.textContent = line;
    emailBody.appendChild(paragraph);
  }

  // The link only LOOKS like a link. It is a <span> with no web address behind it,
  // so a student can never be sent to a website by clicking it.
  if (email.linkText) {
    const paragraph = document.createElement("p");
    const fakeLink = document.createElement("span");
    fakeLink.className = "fake-link";
    fakeLink.textContent = email.linkText;
    paragraph.appendChild(fakeLink);
    emailBody.appendChild(paragraph);
  }

  if (email.attachment) {
    const attachment = document.createElement("p");
    attachment.className = "attachment";
    attachment.textContent = "📎 " + email.attachment;
    emailBody.appendChild(attachment);
  }
}

// Shows the current question with its email (if it has one) and answer buttons.
function renderQuestion() {
  const question = state.challenge.questions[state.currentIndex];
  const total = state.challenge.questions.length;
  state.answered = false;

  progressText.textContent = "Question " + (state.currentIndex + 1) + " of " + total;
  progressFill.style.width = ((state.currentIndex + 1) / total) * 100 + "%"; // the bar fills as you go
  scoreText.textContent = "Score: " + state.score;

  // Some challenges have no example emails, so the email box is only shown when there is one.
  emailCard.hidden = !question.email;
  if (question.email) {
    renderEmail(question.email);
  }

  // Some questions show evidence (a web address, code or a log) as plain text under the question.
  evidenceBox.hidden = !question.evidence;
  if (question.evidence) {
    evidenceLabel.textContent = question.evidence.label;
    // Each line is its own row, so the lines can appear one after another like terminal output.
    // All the text is in the page straight away (only its fade-in is delayed), so screen readers get it all at once.
    evidenceText.replaceChildren();
    const gap = Math.min(70, 600 / question.evidence.lines.length); // ms between lines, so even long logs finish in about 0.6s
    question.evidence.lines.forEach(function (line, index) {
      const row = document.createElement("span");
      row.className = "evidence-line";
      row.textContent = line === "" ? " " : line; // a blank line keeps its height
      row.style.animationDelay = index * gap + "ms";
      evidenceText.appendChild(row);
    });
  }
  questionPrompt.textContent = question.prompt;

  // Options appear in a new random order each time (unless the question says keepOrder).
  // Each button remembers its option's place in the written list, so marking never depends on where it appears.
  const writtenIndexes = question.options.map(function (optionText, index) {
    return index;
  });
  const shownOrder = question.keepOrder ? writtenIndexes : shuffle(writtenIndexes);

  optionsBox.replaceChildren();
  for (const index of shownOrder) {
    const button = document.createElement("button");
    button.className = "option";
    button.textContent = question.options[index];
    button.dataset.index = index;
    button.addEventListener("click", function () {
      chooseAnswer(index);
    });
    optionsBox.appendChild(button);
  }

  feedbackBox.replaceChildren();
  nextButton.hidden = true;
  questionPrompt.focus(); // keyboard users start at the new question
}

// Checks the student's answer, shows whether it was right, and explains why.
function chooseAnswer(chosenIndex) {
  if (state.answered) {
    return; // only the first answer counts
  }
  state.answered = true;

  const question = state.challenge.questions[state.currentIndex];
  const isCorrect = chosenIndex === question.correctIndex;
  if (isCorrect) {
    state.score += 1;
    scoreText.textContent = "Score: " + state.score;
  }

  // Lock every button, and mark the right (and wrong) answer with a symbol as well as a colour.
  // Buttons are marked by their option's written index (data-index), not by where they appear.
  for (const button of optionsBox.querySelectorAll("button")) {
    const index = Number(button.dataset.index);
    button.disabled = true;
    if (index === question.correctIndex) {
      button.classList.add("correct");
      button.textContent = "✓ " + button.textContent;
    } else if (index === chosenIndex) {
      button.classList.add("wrong");
      button.textContent = "✗ " + button.textContent;
    }
  }

  const title = document.createElement("p");
  title.className = "feedback-title";
  if (isCorrect) {
    title.textContent = "✅ Correct!";
  } else {
    title.textContent = "❌ Not quite. The answer is: " + question.options[question.correctIndex];
  }
  const explanation = document.createElement("p");
  explanation.textContent = question.explanation;
  feedbackBox.replaceChildren(title, explanation);

  const isLastQuestion = state.currentIndex === state.challenge.questions.length - 1;
  nextButton.textContent = isLastQuestion ? "See my results" : "Next question";
  nextButton.hidden = false;
  nextButton.focus();
}

// Moves to the next question, or to the results after the last one.
function nextQuestion() {
  state.currentIndex += 1;
  if (state.currentIndex === state.challenge.questions.length) {
    showResults();
  } else {
    renderQuestion();
  }
}

// Picks the encouraging message for a score (the list is ordered from highest score to lowest).
function getResultMessage(score) {
  const match = state.challenge.resultMessages.find(function (entry) {
    return score >= entry.minScore;
  });
  return match.message;
}

// Lists the key points taught in the challenge, in the order they are written in its keyPoints.
function collectKeyPoints() {
  return Object.keys(state.challenge.keyPoints).filter(function (key) {
    return state.challenge.questions.some(function (question) {
      return question.keyPoints.includes(key);
    });
  });
}

// Shows "You scored 6 out of 8". On screen the number counts up from 0; screen readers get the
// finished sentence straight away from a visually hidden copy, so nobody waits for the animation.
function showFinalScore(score, total) {
  clearInterval(state.countUpTimer);
  const finalText = "You scored " + score + " out of " + total;

  const forScreenReaders = document.createElement("span");
  forScreenReaders.className = "visually-hidden";
  forScreenReaders.textContent = finalText;
  const onScreen = document.createElement("span");
  onScreen.setAttribute("aria-hidden", "true");
  finalScore.replaceChildren(forScreenReaders, onScreen);

  if (score === 0 || prefersReducedMotion()) {
    onScreen.textContent = finalText;
    return;
  }

  let shown = 0;
  onScreen.textContent = "You scored 0 out of " + total;
  const step = Math.min(80, 600 / score); // ms per point, so any score finishes in about 0.6s
  state.countUpTimer = setInterval(function () {
    shown += 1;
    onScreen.textContent = "You scored " + shown + " out of " + total;
    if (shown === score) {
      clearInterval(state.countUpTimer);
    }
  }, step);
}

// Shows the final score, a message, and a recap of the key points.
function showResults() {
  showScreen(resultsScreen);
  showFinalScore(state.score, state.challenge.questions.length);
  resultMessage.textContent = getResultMessage(state.score);
  recapTitle.textContent = state.challenge.recapTitle;

  keyPointList.replaceChildren();
  for (const key of collectKeyPoints()) {
    const keyPoint = state.challenge.keyPoints[key];
    const item = document.createElement("li");
    const name = document.createElement("strong");
    name.textContent = keyPoint.name;
    item.append(name, " – " + keyPoint.tip);
    keyPointList.appendChild(item);
  }

  resultsHeading.focus();
}

// Connect the quiz buttons to the functions above.
startButton.addEventListener("click", startQuiz);
nextButton.addEventListener("click", nextQuestion);
tryAgainButton.addEventListener("click", startQuiz);
