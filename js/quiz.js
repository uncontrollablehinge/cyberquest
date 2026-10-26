// Plays any quiz challenge from js/challenges/. It never needs to know which one.

// The only data that changes while a quiz runs.
const state = {
  challenge: null, // the challenge being played
  currentIndex: 0, // which question we are on (0 = first)
  score: 0,
  answered: false  // has the current question been answered yet?
};

// Page elements, found once by their id in index.html.
const startScreen = document.getElementById("start-screen");
const questionScreen = document.getElementById("question-screen");
const resultsScreen = document.getElementById("results-screen");

const quizIcon = document.getElementById("quiz-icon");
const quizTitle = document.getElementById("quiz-title");
const quizIntro = document.getElementById("quiz-intro");
const quizDisclaimer = document.getElementById("quiz-disclaimer");
const quizProgress = document.getElementById("quiz-progress");
const startButton = document.getElementById("start-button");

const progressText = document.getElementById("progress");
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
const bestScoreNote = document.getElementById("best-score-note");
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

// Builds the start screen's line for a challenge the student has finished before.
// "Last time" is only added when it's different from the best, so it never repeats itself.
function welcomeBackText(saved) {
  let text = "Welcome back! Your best score is " + saved.best + " out of " + saved.bestTotal + ".";
  if (saved.last !== saved.best || saved.lastTotal !== saved.bestTotal) {
    text += " Last time you scored " + saved.last + " out of " + saved.lastTotal + ".";
  }
  return text;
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

  // A student who has finished this challenge before sees their scores (saved in this browser only).
  const saved = getScore(challenge.id);
  quizProgress.hidden = !saved;
  if (saved) {
    quizProgress.textContent = welcomeBackText(saved);
  }
  showScreen(startScreen);
  quizTitle.focus();
}

// Resets the score and shows the first question.
function startQuiz() {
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
    evidenceText.textContent = question.evidence.lines.join("\n");
  }
  questionPrompt.textContent = question.prompt;

  optionsBox.replaceChildren();
  question.options.forEach(function (optionText, index) {
    const button = document.createElement("button");
    button.className = "option";
    button.textContent = optionText;
    button.addEventListener("click", function () {
      chooseAnswer(index);
    });
    optionsBox.appendChild(button);
  });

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
  const buttons = optionsBox.querySelectorAll("button");
  buttons.forEach(function (button, index) {
    button.disabled = true;
    if (index === question.correctIndex) {
      button.classList.add("correct");
      button.textContent = "✓ " + button.textContent;
    } else if (index === chosenIndex) {
      button.classList.add("wrong");
      button.textContent = "✗ " + button.textContent;
    }
  });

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

// Shows the final score, a message, and a recap of the key points.
function showResults() {
  showScreen(resultsScreen);
  const total = state.challenge.questions.length;
  finalScore.textContent = "You scored " + state.score + " out of " + total;

  // Remember this finish. recordScore gives back the scores from before it, so we can tell if it's a new best.
  const previous = recordScore(state.challenge.id, state.score, total);
  bestScoreNote.hidden = !previous; // a first finish shows no note
  if (previous) {
    if (isBetter(state.score, total, previous.best, previous.bestTotal)) {
      bestScoreNote.textContent = "🎉 New best score!";
    } else {
      bestScoreNote.textContent = "Your best score is " + previous.best + " out of " + previous.bestTotal + ".";
    }
  }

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
