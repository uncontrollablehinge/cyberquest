// Plays any quiz challenge from js/challenges/. It never needs to know which one.

// The only data that changes while a quiz runs.
const state = {
  challenge: null, // the challenge being played
  next: null, // the challenge offered as "Next" on the results screen (app.js picks it), or null
  questions: [], // the questions in this play: the challenge's own, or a fresh draw (see startQuiz)
  currentIndex: 0, // which question we are on (0 = first)
  score: 0,
  answered: false, // has the current question been answered yet?
  results: [], // right (true) or wrong (false) for each question answered so far, for the progress pips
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
const primerLink = document.getElementById("primer-link");
const quizFacts = document.getElementById("quiz-facts");
const learnTitle = document.getElementById("learn-title");
const learnBody = document.getElementById("learn-body");

// How many key points the start screen's "You'll learn" preview names; the recap at the end lists them all.
const LEARN_PREVIEW_SIZE = 3;

const progressText = document.getElementById("progress");
const progressPips = document.getElementById("progress-pips");
const scoreText = document.getElementById("score");
const questionSource = document.getElementById("question-source");
const questionKind = document.getElementById("question-kind");
const questionLevel = document.getElementById("question-level");
const emailCard = document.getElementById("email");
const evidenceBox = document.getElementById("evidence");
const evidenceLabel = document.getElementById("evidence-label");
const evidenceText = document.getElementById("evidence-text");
const pretendNoteBox = document.getElementById("pretend-note");
const questionPrompt = document.getElementById("question-prompt");
const questionBody = document.getElementById("question-body");
const optionsBox = document.getElementById("options");
const feedbackCard = document.getElementById("feedback-card");
const feedbackBox = document.getElementById("feedback");
const nextButton = document.getElementById("next-button");

const resultsHeading = document.getElementById("results-heading");
const finalScore = document.getElementById("final-score");
const resultMessage = document.getElementById("result-message");
const recapTitle = document.getElementById("recap-title");
const keyPointList = document.getElementById("key-point-list");
const answerList = document.getElementById("answer-list");
const handsOn = document.getElementById("hands-on");
const handsOnList = document.getElementById("hands-on-list");
const tryAgainButton = document.getElementById("try-again-button");
const nextLink = document.getElementById("next-link");

// Shows one screen and hides all the others (every screen has the class "screen").
function showScreen(screen) {
  for (const other of document.querySelectorAll(".screen")) {
    other.hidden = true;
  }
  screen.hidden = false;
}

// Finds how to draw and mark this question (see question-types.js). Questions without a type are single-answer.
function questionType(question) {
  return QUESTION_TYPES[question.type || "choice"];
}

// Has the student asked their device for less motion? Then we skip animations.
function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// How many questions one play has: a mixed round (the Sentinel Gauntlet) draws its questions at Start, so it says
// how many. The front-page cards use this too.
function plannedQuestionCount(challenge) {
  return challenge.questionCount || challenge.questions.length;
}

// The key points a challenge's questions teach, in written order: the same ones its recap lists at the end.
function taughtKeyPoints(challenge) {
  return Object.keys(challenge.keyPoints).filter(function (key) {
    return challenge.questions.some(function (question) {
      return question.keyPoints.includes(key);
    });
  });
}

// The start screen's facts, as on the challenge's card: the level (with its coloured badge) and the number of questions.
function showFacts(challenge) {
  const level = document.createElement("li");
  level.className = "badge badge-" + challenge.difficulty.toLowerCase();
  level.textContent = challenge.difficulty;
  const count = document.createElement("li");
  count.textContent = plannedQuestionCount(challenge) + " questions";
  quizFacts.replaceChildren(level, count);
}

// "You'll learn": the first few key points the challenge teaches, and how many more the recap holds. A mixed round
// has no key points of its own, so it says what it mixes instead.
function showLearnPreview(challenge) {
  if (challenge.drawQuestions) {
    learnTitle.textContent = "You'll practise";
    const total = CHALLENGES.length;
    const from = Math.min(plannedQuestionCount(challenge), total);
    const mix = document.createElement("p");
    mix.className = "learn-mix";
    mix.textContent = (from === total ? "Questions from all " + total : "Questions from " + from + " of the " + total) +
      " challenges, a different mix each time.";
    const reassurance = document.createElement("p");
    reassurance.className = "small learn-more";
    reassurance.textContent = "Haven't tried them all yet? That's fine – every answer comes with an explanation.";
    learnBody.replaceChildren(mix, reassurance);
    return;
  }

  learnTitle.textContent = "You'll learn";
  const keys = taughtKeyPoints(challenge);
  const list = document.createElement("ul");
  list.className = "learn-list";
  list.setAttribute("role", "list"); // keeps it a list for screen readers that drop list-style: none lists
  for (const key of keys.slice(0, LEARN_PREVIEW_SIZE)) {
    const item = document.createElement("li");
    item.textContent = challenge.keyPoints[key].name;
    list.appendChild(item);
  }
  learnBody.replaceChildren(list);
  if (keys.length > LEARN_PREVIEW_SIZE) {
    const more = document.createElement("p");
    more.className = "small learn-more";
    more.textContent = "and " + (keys.length - LEARN_PREVIEW_SIZE) + " more – you'll find them all in your recap at the end.";
    learnBody.appendChild(more);
  }
}

// Opens a challenge on its start screen (always starting fresh). next is the challenge to offer after it, if any.
// We always use textContent (never innerHTML) to put text on the page.
// textContent treats everything as plain text, so it can never run hidden code (this stops XSS attacks).
function openChallenge(challenge, next) {
  state.challenge = challenge;
  state.next = next || null;
  quizIcon.replaceChildren(glyphIcon(challenge.icon));
  quizTitle.textContent = challenge.title;
  quizIntro.textContent = challenge.intro;
  quizDisclaimer.textContent = challenge.disclaimer || "";
  quizDisclaimer.hidden = !challenge.disclaimer;
  // "Read the primer first" shows only when the challenge has a primer (primer.js draws it).
  primerLink.href = "#read-" + challenge.id;
  primerLink.hidden = !challenge.primer;
  showFacts(challenge);
  showLearnPreview(challenge);
  showScreen(startScreen);
  quizTitle.focus();
}

// Resets the score and shows the first question.
function startQuiz() {
  clearInterval(state.countUpTimer); // stop a score still counting up from the last play
  // Most challenges play their own questions; a mixed round (the Sentinel Gauntlet) draws a fresh set every play.
  state.questions = state.challenge.drawQuestions ? state.challenge.drawQuestions() : state.challenge.questions;
  state.currentIndex = 0;
  state.score = 0;
  state.answered = false;
  state.results = [];
  state.pretendNoted = false; // the pretend-address note shows once per play-through
  showScreen(questionScreen);
  renderQuestion();
}

// Draws the example email as a message in a made-up mail app: subject, sender, message lines, and any link
// or attachment (see emailParts and emailWindow in question-types.js, which click-the-red-flag shares).
function renderEmail(email) {
  const pane = document.createElement("div");
  pane.className = "email-pane";
  for (const part of emailParts(email)) {
    const block = document.createElement(part.name === "from" ? "div" : "p");
    block.className = "email-part " + part.className;
    block.append(...emailPartContent(part));
    pane.appendChild(block);
  }
  emailCard.replaceChildren(...emailWindow(pane)); // also removes the previous email
}

// Draws one pip per question: its number, or ✓ / ✗ once answered, with the current one outlined.
// The pips are decoration: "Question 3 of 8" (read out) and the score chip say the same in words.
function renderPips() {
  const pips = state.questions.map(function (question, index) {
    const pip = document.createElement("li");
    const result = state.results[index];
    pip.textContent = result === undefined ? index + 1 : (result ? "✓" : "✗");
    if (result !== undefined) {
      pip.className = result ? "right" : "wrong";
    }
    if (index === state.currentIndex) {
      pip.classList.add("current");
    }
    return pip;
  });
  progressPips.replaceChildren(...pips);
  // How far the track is lit: 0 at the first question, 1 at the last.
  const steps = state.questions.length - 1;
  progressPips.style.setProperty("--progress", steps > 0 ? state.currentIndex / steps : 0);
}

// The score chip: "✓ 3" on screen, read out as "Score: 3".
function showScore() {
  const label = document.createElement("span");
  label.className = "visually-hidden";
  label.textContent = "Score: ";
  const tick = document.createElement("span");
  tick.setAttribute("aria-hidden", "true");
  tick.textContent = "✓ ";
  scoreText.replaceChildren(label, tick, String(state.score));
}

// The challenge a question belongs to: its own challenge in a mixed round (the Sentinel Gauntlet).
function questionOwner(question) {
  return question.source || state.challenge;
}

// Shows the current question with its email (if it has one) and answer buttons.
function renderQuestion() {
  const question = state.questions[state.currentIndex];
  const type = questionType(question);
  const owner = questionOwner(question);
  state.answered = false;

  progressText.textContent = "Question " + (state.currentIndex + 1) + " of " + state.questions.length;
  showScore();
  renderPips();

  // The header: the question's challenge (in a mixed round, the one it comes from), its type and its level.
  questionSource.replaceChildren(glyphInline(owner.icon), owner.title);
  if (question.source) {
    const intro = document.createElement("span");
    intro.className = "visually-hidden";
    intro.textContent = "From the challenge: ";
    questionSource.prepend(intro);
  }
  questionKind.textContent = type.label;
  questionLevel.textContent = owner.difficulty;
  questionLevel.className = "badge badge-" + owner.difficulty.toLowerCase(); // coloured like the front-page cards

  // Some challenges have no example emails, so the email box is only shown when there is one.
  // A type that draws its own clickable copy of the email (drawsEmail) gets no second copy here.
  emailCard.hidden = !question.email || Boolean(type.drawsEmail);
  if (!emailCard.hidden) {
    renderEmail(question.email);
  }

  // Some questions show evidence (a web address, code or a log) as plain text under the question.
  // A type that draws its own clickable copy of the evidence (drawsEvidence) gets no second copy here.
  evidenceBox.hidden = !question.evidence || Boolean(type.drawsEvidence);
  if (!evidenceBox.hidden) {
    evidenceLabel.textContent = question.evidence.label;
    // Each line is its own row, so the lines can appear one after another like terminal output.
    // All the text is in the page straight away (only its fade-in is delayed), so screen readers get it all at once.
    evidenceText.replaceChildren();
    const gap = evidenceLineGap(question.evidence.lines); // ms between lines (see question-types.js)
    question.evidence.lines.forEach(function (line, index) {
      const row = document.createElement("span");
      row.className = "evidence-line";
      // A blank line keeps its height; .example endings are marked (an address that carries on in the next,
      // indented line isn't ended by a final ".example.").
      const next = question.evidence.lines[index + 1];
      row.append(...pretendMark([line === "" ? " " : line], next !== undefined && /^\s/.test(next)));
      row.style.animationDelay = index * gap + "ms";
      evidenceIndent(row, line); // a wrapped line carries on indented (see question-types.js)
      evidenceText.appendChild(row);
    });
  }
  // Under the first question with a pretend address (an .example one) in this play-through, a note says what the
  // ending means (js/pretend.js). It is found by the question's text, so the quiz never names a challenge.
  const pretend = !state.pretendNoted && pretendHas([question.email, question.evidence, question.scenario,
    question.prompt, question.options, question.steps, question.items, question.settings]);
  if (pretend) {
    state.pretendNoted = true;
    if (!pretendNoteBox.hasChildNodes()) {
      pretendNoteBox.append(...pretendNoteParts());
    }
  }
  pretendNoteBox.hidden = !pretend;

  // The heading: the story (if the question has one) in normal text, then the question itself in bold.
  // Both are in the one heading, so screen readers read them together when it gets focus.
  const ask = document.createElement("span");
  ask.className = "question-ask";
  ask.textContent = question.prompt;
  questionPrompt.replaceChildren(ask);
  if (question.scenario) {
    const scenario = document.createElement("span");
    scenario.className = "question-scenario";
    scenario.textContent = question.scenario;
    questionPrompt.prepend(scenario, " "); // the space keeps the two apart when read out
  }

  // The question's type draws its own answer controls (buttons, tick boxes, steps to order, a clickable email or clickable evidence).
  optionsBox.replaceChildren();
  type.render(question, optionsBox, submitAnswer);

  feedbackBox.replaceChildren();
  feedbackCard.hidden = true;

  // The new question slides in (a CSS animation, off under reduced motion). Taking the class off and reading
  // the body's width before putting it back makes the animation start again.
  questionBody.classList.remove("question-enter");
  void questionBody.offsetWidth;
  questionBody.classList.add("question-enter");
  questionPrompt.focus(); // keyboard users start at the new question
}

// Marks the student's answer (whatever kind of question it is), shows whether it was right, and explains why.
function submitAnswer(response) {
  if (state.answered) {
    return; // only the first answer counts
  }
  state.answered = true;

  const question = state.questions[state.currentIndex];
  const type = questionType(question);
  const isCorrect = type.isCorrect(question, response);
  if (isCorrect) {
    state.score += 1;
    showScore();
  }

  // Lock the controls and mark the right (and wrong) answers with ✓ and ✗ as well as colour.
  type.reveal(question, optionsBox, response);
  quizAnswerSound(isCorrect);
  state.results[state.currentIndex] = isCorrect;
  renderPips();
  progressPips.children[state.currentIndex].classList.add("just-answered"); // its pip flashes once

  // The feedback card: right or not, the right answer (only on screen when the question doesn't already
  // show it, but always read out), why, and the key points this question teaches.
  const parts = [];
  const title = document.createElement("p");
  title.className = "feedback-title";
  title.textContent = isCorrect ? "✓ Correct!" : "✗ Not quite";
  parts.push(title);
  if (!isCorrect && type.showsAnswer) {
    const heard = document.createElement("span");
    heard.className = "visually-hidden";
    heard.textContent = ". " + type.rightAnswer(question);
    title.appendChild(heard);
  } else if (!isCorrect) {
    const answerText = document.createElement("p");
    answerText.className = "feedback-answer";
    answerText.textContent = type.rightAnswer(question);
    parts.push(answerText);
  }
  const explanation = document.createElement("p");
  explanation.textContent = question.explanation;
  parts.push(explanation);

  const owner = questionOwner(question);
  if (question.keyPoints.length > 0) {
    const points = document.createElement("p");
    points.className = "key-point-chips";
    points.append(question.keyPoints.length === 1 ? "Key point: " : "Key points: ");
    for (const key of question.keyPoints) {
      const chip = document.createElement("span");
      chip.className = "key-point-chip";
      chip.textContent = owner.keyPoints[key].name;
      points.append(chip, " "); // the space keeps names apart when read out
    }
    parts.push(points);
  }
  feedbackBox.replaceChildren(...parts);
  feedbackCard.dataset.result = isCorrect ? "right" : "wrong";
  feedbackCard.hidden = false;

  const isLastQuestion = state.currentIndex === state.questions.length - 1;
  nextButton.textContent = isLastQuestion ? "See my results" : "Next question";
  // Keyboard users land on Next, but focusing it must not scroll: on a small phone that would push the top of the
  // feedback ("✓ Correct!" and the start of the explanation) above the screen. showFeedback scrolls instead.
  nextButton.focus({ preventScroll: true });
  showFeedback();
}

// Brings the feedback card into view, verdict first. A card taller than the window is scrolled to its top (the
// "✓ Correct!" or "✗ Not quite" band), so the student reads down to Next; a shorter one is scrolled just enough to
// show all of it. Instant under reduced motion.
function showFeedback() {
  const fits = feedbackCard.getBoundingClientRect().height <= window.innerHeight;
  feedbackCard.scrollIntoView({
    block: fits ? "nearest" : "start",
    behavior: prefersReducedMotion() ? "auto" : "smooth"
  });
}

// Moves to the next question, or to the results after the last one.
function nextQuestion() {
  state.currentIndex += 1;
  if (state.currentIndex === state.questions.length) {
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

// Groups the key points taught in this play by the challenge they belong to (a normal challenge has one group).
// Each question's key points are looked up in its own challenge, and each group keeps its challenge's written order.
function collectKeyPoints() {
  const groups = [];
  for (const question of state.questions) {
    const owner = question.source || state.challenge;
    if (!groups.some(function (group) { return group.challenge === owner; })) {
      groups.push({ challenge: owner, keys: [] });
    }
  }
  for (const group of groups) {
    group.keys = Object.keys(group.challenge.keyPoints).filter(function (key) {
      return state.questions.some(function (question) {
        return (question.source || state.challenge) === group.challenge && question.keyPoints.includes(key);
      });
    });
  }
  return groups.filter(function (group) {
    return group.keys.length > 0;
  });
}

// Builds one recap line: the key point's name in bold, then its tip. A point to review starts with a
// "Review this" tag and, when its challenge's primer has a section for it, ends with a link there.
function keyPointItem(keyPoint, needsReview, primerHref) {
  const item = document.createElement("li");
  if (needsReview) {
    const tag = document.createElement("span");
    tag.className = "review-tag";
    tag.textContent = "Review this";
    const pause = document.createElement("span");
    pause.className = "visually-hidden";
    pause.textContent = ": ";
    item.append(tag, pause);
  }
  const name = document.createElement("strong");
  name.textContent = keyPoint.name;
  item.append(name, " – " + keyPoint.tip);
  if (needsReview && primerHref) {
    // "Read about it in the primer"; screen readers also hear which point, which keeps several links apart.
    const link = document.createElement("a");
    link.className = "review-link";
    link.href = primerHref;
    const which = document.createElement("span");
    which.className = "visually-hidden";
    which.textContent = ": " + keyPoint.name;
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = " →";
    link.append("Read about it in the primer", which, arrow);
    item.appendChild(link);
  }
  return item;
}

// One row of "Your answers": right or missed (as a word for screen readers, not only ✓ or ✗), the question (after
// its story, if it has one), the email subject (two emails can share a prompt), its key points and its explanation behind "Why?".
function answerRow(question, index) {
  const isRight = state.results[index];
  const owner = questionOwner(question);
  const number = index + 1;

  const row = document.createElement("li");
  row.className = "answer-row";
  row.dataset.result = isRight ? "right" : "wrong";

  const mark = document.createElement("span");
  mark.className = "answer-mark";
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = isRight ? "✓" : "✗";

  const body = document.createElement("div");
  body.className = "answer-body";

  const meta = document.createElement("p");
  meta.className = "answer-meta";
  const result = document.createElement("span");
  result.className = "visually-hidden";
  result.textContent = isRight ? "Right. " : "Missed. ";
  meta.append(result, "Question " + number);
  if (question.source) {
    // In a mixed round, which challenge the question came from (as in the question header).
    const dot = document.createElement("span");
    dot.setAttribute("aria-hidden", "true");
    dot.textContent = " · ";
    const from = document.createElement("span");
    from.className = "visually-hidden";
    from.textContent = ", from the challenge ";
    meta.append(dot, from, glyphInline(owner.icon), owner.title);
  }
  body.appendChild(meta);

  if (question.scenario) {
    // The story, small and grey, so a short question like "Is it?" still makes sense here.
    const scenario = document.createElement("p");
    scenario.className = "answer-scenario";
    scenario.textContent = question.scenario;
    body.appendChild(scenario);
  }

  const prompt = document.createElement("p");
  prompt.className = "answer-prompt";
  prompt.textContent = question.prompt;
  body.appendChild(prompt);

  if (question.email) {
    const subject = document.createElement("p");
    subject.className = "answer-email small";
    subject.textContent = "Email subject: " + question.email.subject;
    body.appendChild(subject);
  }

  if (question.keyPoints.length > 0) {
    const points = document.createElement("p");
    points.className = "key-point-chips";
    points.append(question.keyPoints.length === 1 ? "Key point: " : "Key points: ");
    for (const key of question.keyPoints) {
      const chip = document.createElement("span");
      chip.className = "key-point-chip";
      chip.textContent = owner.keyPoints[key].name;
      points.append(chip, " "); // the space keeps names apart when read out
    }
    body.appendChild(points);
  }

  // A native show/hide: it works with the keyboard and tells screen readers whether it is open, with no script.
  const why = document.createElement("details");
  why.className = "answer-why";
  const summary = document.createElement("summary");
  const which = document.createElement("span");
  which.className = "visually-hidden";
  which.textContent = " (question " + number + ")";
  summary.append("Why?", which);
  const explanation = document.createElement("p");
  explanation.textContent = question.explanation;
  why.append(summary, explanation);
  body.appendChild(why);

  row.append(mark, body);
  return row;
}

// "Your answers": one row per question, in the order played.
function showAnswers() {
  answerList.replaceChildren(...state.questions.map(answerRow));
}

// The key points of every missed question, as "challenge id/key", so the recap can mark them "Review this"
// (in a mixed round, two challenges could use the same key).
function missedKeyPoints() {
  const missed = new Set();
  state.questions.forEach(function (question, index) {
    if (state.results[index] === false) {
      for (const key of question.keyPoints) {
        missed.add(questionOwner(question).id + "/" + key);
      }
    }
  });
  return missed;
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
    quizResultsSound(score, total);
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
      quizResultsSound(score, total); // as the count-up lands (Try again clears the timer, and with it this)
    }
  }, step);
}

// Sound effects (js/sound.js; off until a student turns them on). They only copy what is on screen.
// A ding or a soft bonk as an answer is marked, with its ✓ or ✗ (never before Check, so nothing gives an answer away).
function quizAnswerSound(isCorrect) {
  soundPlay(isCorrect ? "right" : "wrong");
}

// One closing sound when the final score is shown: a chord for a perfect score, a short sting for any other score,
// and nothing for zero (never a "you lost" sound). Only while the results are still on screen.
function quizResultsSound(score, total) {
  if (score === 0 || document.getElementById("results-screen").hidden) {
    return;
  }
  soundPlay(score === total ? "clear" : "end");
}

// "Try it hands-on" on the results screen: the labs that go with this challenge (its optional labs list of lab
// ids), each with its title, summary and a link to open it. A lab id that doesn't exist is skipped, and a
// challenge with no labs (the Sentinel Gauntlet included) shows no box.
function showHandsOn(challenge) {
  const labs = (challenge.labs || []).map(function (id) {
    return LABS.find(function (lab) { return lab.id === id; });
  }).filter(Boolean);

  handsOnList.replaceChildren();
  for (const lab of labs) {
    const item = document.createElement("li");
    item.className = "hands-on-item";
    const icon = document.createElement("span");
    icon.className = "hands-on-icon glyph-socket glyph-round";
    icon.setAttribute("aria-hidden", "true"); // the icon is decoration
    icon.appendChild(glyphIcon(lab.icon));

    const text = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = lab.title;
    const summary = document.createElement("p");
    summary.className = "small";
    summary.textContent = lab.summary;
    // "Open lab" on screen; screen readers hear which lab too ("Open lab: Password Strength Lab"), which keeps
    // two of these links apart and still starts with the words on screen.
    const open = document.createElement("a");
    open.className = "button-link";
    open.href = "#lab-" + lab.id;
    const which = document.createElement("span");
    which.className = "visually-hidden";
    which.textContent = ": " + lab.title;
    open.append("Open lab", which);

    text.append(title, summary, open);
    item.append(icon, text);
    handsOnList.appendChild(item);
  }
  handsOn.hidden = labs.length === 0;
}

// "Next: <title> →": the next challenge card (app.js decides which); none after the Sentinel Gauntlet.
function showNext() {
  if (state.next) {
    nextLink.href = "#" + state.next.id;
    const arrow = document.createElement("span");
    arrow.className = "next-arrow"; // CSS spaces it: the link is a flex box, which drops a typed space
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    nextLink.replaceChildren("Next: " + state.next.title, arrow);
  }
  nextLink.hidden = !state.next;
}

// Shows the final score, a message, every answer, a recap of the key points (marking the ones to review),
// any labs and the next challenge.
function showResults() {
  showScreen(resultsScreen);
  showFinalScore(state.score, state.questions.length);
  resultMessage.textContent = getResultMessage(state.score);
  showAnswers();
  const missed = missedKeyPoints();
  recapTitle.textContent = state.challenge.recapTitle;

  keyPointList.replaceChildren();
  const mixed = state.questions.some(function (question) { return question.source; });
  for (const group of collectKeyPoints()) {
    const items = group.keys.map(function (key) {
      const owner = group.challenge;
      const hasSection = owner.primer && owner.primer.points[key];
      return keyPointItem(owner.keyPoints[key], missed.has(owner.id + "/" + key),
        hasSection ? "#read-" + owner.id + "/" + key : "");
    });
    if (!mixed) {
      keyPointList.append(...items); // one challenge: a simple list, as always
      continue;
    }
    // A mixed round: one entry per challenge, with its own points listed under its name. The name links to that
    // challenge, so "try the challenges in the recap" is one press away.
    const groupItem = document.createElement("li");
    groupItem.className = "key-point-group";
    const name = document.createElement("strong");
    const link = document.createElement("a");
    link.href = "#" + group.challenge.id;
    link.append(glyphInline(group.challenge.icon), group.challenge.title);
    name.appendChild(link);
    const points = document.createElement("ul");
    points.append(...items);
    groupItem.append(name, points);
    keyPointList.appendChild(groupItem);
  }

  showHandsOn(state.challenge);
  showNext();
  resultsHeading.focus();
}

// "Skip to what's next ↓", under the result message: the results are several screens long on a phone, so this moves
// the focus straight to the keys at the bottom (Next, Try again, Back). It is a button, not a #link, because the
// site's addresses after # choose the screen.
function addSkipToActions() {
  const actions = resultsScreen.querySelector(".button-row");
  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "skip-to-actions";
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = " ↓";
  skip.append("Skip to what's next", arrow);
  // What's next starts with "Try it hands-on" when the challenge has labs, so its first lab comes first.
  skip.addEventListener("click", function () {
    const lab = handsOn.hidden ? null : handsOnList.querySelector("a");
    const first = lab || (nextLink.hidden ? tryAgainButton : nextLink);
    first.focus({ preventScroll: true });
    (lab ? handsOn : actions).scrollIntoView({ block: lab ? "start" : "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });
  resultMessage.after(skip);
}

// Connect the quiz buttons to the functions above.
addSkipToActions();
startButton.addEventListener("click", startQuiz);
nextButton.addEventListener("click", nextQuestion);
tryAgainButton.addEventListener("click", startQuiz);
