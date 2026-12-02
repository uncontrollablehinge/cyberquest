// The Sentinel Gauntlet: a mixed review round of 10 questions drawn from every challenge, a new mix each play.
// It is shaped like a challenge, so quiz.js can play it, but it has no questions of its own: drawQuestions()
// picks them from CHALLENGES each time the student presses Start (or Try again). New challenges join automatically.
// A question with gauntlet: false is never drawn (see js/challenges.js).

const GAUNTLET_SIZE = 10;
const GAUNTLET_LEVELS = ["Beginner", "Intermediate", "Advanced"]; // easier challenges' questions come first
const GAUNTLET_MIN_VARIETY = 3; // a round should have at least this many questions that aren't "pick one"
const GAUNTLET_TRIES = 20; // how many draws to try for that, before keeping the most varied one

// How many questions in a draw are a kind other than "pick one" (see js/question-types.js).
function gauntletVariety(drawn) {
  return drawn.filter(function (question) {
    return question.type && question.type !== "choice";
  }).length;
}

// Draws one round, then sorts it Beginner first, Advanced last. Most questions are "pick one", so a round could be
// nearly all of them: the round is drawn again (up to GAUNTLET_TRIES times) until it has at least
// GAUNTLET_MIN_VARIETY questions of other kinds, and the most varied draw is kept if none does.
function drawGauntletQuestions() {
  let best = drawGauntletRound();
  for (let tries = 1; tries < GAUNTLET_TRIES && gauntletVariety(best) < GAUNTLET_MIN_VARIETY; tries++) {
    const another = drawGauntletRound();
    if (gauntletVariety(another) > gauntletVariety(best)) {
      best = another;
    }
  }

  // Beginner questions first, Advanced last. sort keeps the random order within each level.
  return best.sort(function (a, b) {
    return GAUNTLET_LEVELS.indexOf(a.source.difficulty) - GAUNTLET_LEVELS.indexOf(b.source.difficulty);
  });
}

// Draws one unsorted round. Challenges take turns giving one random question each, so 10 questions come from
// 10 different challenges (with fewer challenges, they share as evenly as they can). No question appears twice.
// Each drawn question is a copy that also remembers its challenge (source), for its label and the recap.
function drawGauntletRound() {
  const piles = shuffle(CHALLENGES).map(function (challenge) {
    const usable = challenge.questions.filter(function (question) {
      return question.gauntlet !== false;
    });
    return { challenge: challenge, questions: shuffle(usable) };
  });

  const drawn = [];
  while (drawn.length < GAUNTLET_SIZE && piles.some(function (pile) { return pile.questions.length > 0; })) {
    for (const pile of piles) {
      if (drawn.length < GAUNTLET_SIZE && pile.questions.length > 0) {
        drawn.push(Object.assign({}, pile.questions.pop(), { source: pile.challenge }));
      }
    }
  }
  return drawn;
}

const GAUNTLET = {
  id: "gauntlet",
  icon: "shuffle-shield",
  scene: "gauntlet",
  title: "Sentinel Gauntlet",
  summary: "Ten questions, each from a different challenge – a new mix every time.",
  difficulty: "Mixed",
  questionCount: GAUNTLET_SIZE,
  intro: "Ten questions, each picked at random from a different challenge, starting with Beginner ones and building up to Advanced. Each question shows which challenge it comes from, and every play is a new mix. How much do you remember?",
  disclaimer: "Some questions come from Intermediate and Advanced challenges. Everything in them is made up, just as in their own challenges.",
  recapTitle: "What this round covered",
  drawQuestions: drawGauntletQuestions,
  resultMessages: [
    { minScore: 10, message: "Perfect 10! Every question, every trick – a true Sentinel. 🛡️" },
    { minScore: 7, message: "Great work! You know your stuff across the board. The recap below shows the ideas behind every question." },
    { minScore: 4, message: "Good effort – mixed rounds are tough! Look over the recap, then try a new mix." },
    { minScore: 0, message: "Mixed rounds are tricky! Try the challenges in the recap below, then come back for a new mix." }
  ]
};
