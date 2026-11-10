// The Sentinel Gauntlet: a mixed review round of 10 questions drawn from every challenge, a new mix each play.
// It is shaped like a challenge, so quiz.js can play it, but it has no questions of its own: drawQuestions()
// picks them from CHALLENGES each time the student presses Start (or Try again). New challenges join automatically.
// A question with gauntlet: false is never drawn (see js/challenges.js).

const GAUNTLET_SIZE = 10;
const GAUNTLET_LEVELS = ["Beginner", "Intermediate", "Advanced"]; // easier challenges' questions come first

// Draws one round. Challenges take turns giving one random question each, so 10 questions come from
// 10 different challenges (with fewer challenges, they share as evenly as they can). No question appears twice.
// Each drawn question is a copy that also remembers its challenge (source), for its label and the recap.
function drawGauntletQuestions() {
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

  // Beginner questions first, Advanced last. sort keeps the random order within each level.
  return drawn.sort(function (a, b) {
    return GAUNTLET_LEVELS.indexOf(a.source.difficulty) - GAUNTLET_LEVELS.indexOf(b.source.difficulty);
  });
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
