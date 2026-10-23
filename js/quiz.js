// Runs the "Spot the Phish" quiz using the data in questions.js.

// The only data that changes while the quiz runs.
const state = {
  currentIndex: 0, // which question we are on (0 = first)
  score: 0,
  answered: false  // has the current question been answered yet?
};

// Page elements, found once by their id in index.html.
const startScreen = document.getElementById("start-screen");
const questionScreen = document.getElementById("question-screen");
const resultsScreen = document.getElementById("results-screen");

const quizTitle = document.getElementById("quiz-title");
const quizIntro = document.getElementById("quiz-intro");
const quizDisclaimer = document.getElementById("quiz-disclaimer");
const startButton = document.getElementById("start-button");

const progressText = document.getElementById("progress");
const scoreText = document.getElementById("score");
const emailFrom = document.getElementById("email-from");
const emailSubject = document.getElementById("email-subject");
const emailBody = document.getElementById("email-body");
const questionPrompt = document.getElementById("question-prompt");
const optionsBox = document.getElementById("options");
const feedbackBox = document.getElementById("feedback");
const nextButton = document.getElementById("next-button");

const resultsHeading = document.getElementById("results-heading");
const finalScore = document.getElementById("final-score");
const resultMessage = document.getElementById("result-message");
const redFlagList = document.getElementById("red-flag-list");
const tryAgainButton = document.getElementById("try-again-button");

// Shows one screen and hides the other two.
function showScreen(screen) {
  startScreen.hidden = true;
  questionScreen.hidden = true;
  resultsScreen.hidden = true;
  screen.hidden = false;
}

// Fills the start screen with the quiz title and introduction.
// We always use textContent (never innerHTML) to put text on the page.
// textContent treats everything as plain text, so it can never run hidden code (this stops XSS attacks).
function setUpStartScreen() {
  quizTitle.textContent = PHISHING_QUIZ.title;
  quizIntro.textContent = PHISHING_QUIZ.intro;
  quizDisclaimer.textContent = PHISHING_QUIZ.disclaimer;
}

// Resets everything and shows the first question.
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

// Shows the current question with its email and answer buttons.
function renderQuestion() {
  const question = PHISHING_QUIZ.questions[state.currentIndex];
  const total = PHISHING_QUIZ.questions.length;
  state.answered = false;

  progressText.textContent = "Question " + (state.currentIndex + 1) + " of " + total;
  scoreText.textContent = "Score: " + state.score;
  renderEmail(question.email);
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

  const question = PHISHING_QUIZ.questions[state.currentIndex];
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

  const isLastQuestion = state.currentIndex === PHISHING_QUIZ.questions.length - 1;
  nextButton.textContent = isLastQuestion ? "See my results" : "Next question";
  nextButton.hidden = false;
  nextButton.focus();
}

// Moves to the next question, or to the results after the last one.
function nextQuestion() {
  state.currentIndex += 1;
  if (state.currentIndex === PHISHING_QUIZ.questions.length) {
    showResults();
  } else {
    renderQuestion();
  }
}

// Picks the encouraging message for a score (the list is ordered from highest score to lowest).
function getResultMessage(score) {
  const match = PHISHING_QUIZ.resultMessages.find(function (entry) {
    return score >= entry.minScore;
  });
  return match.message;
}

// Lists every red flag used in the quiz, once each, in the order they first appear.
function collectRedFlags() {
  const keys = [];
  for (const question of PHISHING_QUIZ.questions) {
    for (const key of question.redFlags) {
      if (!keys.includes(key)) {
        keys.push(key);
      }
    }
  }
  return keys;
}

// Shows the final score, a message, and a recap of the red flags.
function showResults() {
  showScreen(resultsScreen);
  finalScore.textContent = "You scored " + state.score + " out of " + PHISHING_QUIZ.questions.length;
  resultMessage.textContent = getResultMessage(state.score);

  redFlagList.replaceChildren();
  for (const key of collectRedFlags()) {
    const item = document.createElement("li");
    const name = document.createElement("strong");
    name.textContent = RED_FLAGS[key].name;
    item.append(name, " – " + RED_FLAGS[key].tip);
    redFlagList.appendChild(item);
  }

  resultsHeading.focus();
}

// Connect the buttons to the functions above.
setUpStartScreen();
startButton.addEventListener("click", startQuiz);
nextButton.addEventListener("click", nextQuestion);
tryAgainButton.addEventListener("click", startQuiz);
