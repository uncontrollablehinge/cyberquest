// Remembers which challenges a student has finished, and their scores, in this browser only.
// The scores are kept in the browser's localStorage on this device and are never sent anywhere.
// Every storage call is wrapped in try/catch, because some browsers block storage (e.g. some
// private browsing modes) - then nothing is remembered, and the quizzes work as normal.

const SCORES_KEY = "cyberquiz-scores";

// Is this a whole-number score from 0 up to its total? Used to ignore saved data that was changed or damaged.
function isValidScore(score, total) {
  return Number.isInteger(score) && Number.isInteger(total) && total >= 1 && score >= 0 && score <= total;
}

// Reads every saved score, as { challengeId: { best, bestTotal, last, lastTotal } }.
function loadScores() {
  // An empty object with no built-in properties, so a challenge id like "constructor"
  // can never look like a saved score.
  const scores = Object.create(null);

  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(SCORES_KEY));
  } catch (error) {
    return scores; // storage is blocked, or the saved text isn't valid JSON
  }

  if (saved === null || typeof saved !== "object") {
    return scores; // nothing saved yet (JSON.parse(null) gives null)
  }

  // Only known challenges with sensible numbers are kept; anything else counts as "not played".
  for (const challenge of CHALLENGES) {
    if (Object.hasOwn(saved, challenge.id)) {
      const entry = saved[challenge.id];
      if (entry !== null && typeof entry === "object" &&
          isValidScore(entry.best, entry.bestTotal) && isValidScore(entry.last, entry.lastTotal)) {
        scores[challenge.id] = {
          best: entry.best,
          bestTotal: entry.bestTotal,
          last: entry.last,
          lastTotal: entry.lastTotal
        };
      }
    }
  }
  return scores;
}

// Gives back one challenge's saved score, or undefined if it hasn't been finished in this browser.
function getScore(challengeId) {
  return loadScores()[challengeId];
}

// Is score/total better than best/bestTotal? Comparing fractions means a changed challenge length
// can't fool it (6/8 doesn't beat 5/5). Multiplying both sides avoids decimals:
// a/b > c/d is the same as a×d > c×b.
function isBetter(score, total, best, bestTotal) {
  return score * bestTotal > best * total;
}

// Remembers a finished run. Gives back the saved score from BEFORE this run (undefined on a first finish).
function recordScore(challengeId, score, total) {
  const scores = loadScores();
  const previous = scores[challengeId];

  const entry = { best: score, bestTotal: total, last: score, lastTotal: total };
  if (previous && !isBetter(score, total, previous.best, previous.bestTotal)) {
    entry.best = previous.best; // not a new best, so keep the old one
    entry.bestTotal = previous.bestTotal;
  }
  scores[challengeId] = entry;

  try {
    localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
  } catch (error) {
    // Storage is blocked: this score just won't be remembered.
  }
  return previous;
}

// Removes every saved score, but not the theme choice, which has its own key.
function clearScores() {
  try {
    localStorage.removeItem(SCORES_KEY);
  } catch (error) {
    // Storage is blocked: nothing was saved anyway.
  }
}
