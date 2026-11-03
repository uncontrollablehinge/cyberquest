// The list of every CyberQuest challenge. Each file in js/challenges/ adds itself to it.
//
// HOW TO ADD A CHALLENGE
//
// 1. Copy js/challenges/spot-the-phish.js to js/challenges/<new-id>.js and change its contents.
// 2. In index.html, add this line next to the other challenge scripts, BEFORE js/quiz.js:
//      <script src="js/challenges/<new-id>.js" defer></script>
//    The order of these script tags is the order of the cards on the front page.
//
// That's it - the front page and the quiz pick up the new challenge automatically.
//
// CHALLENGE FORMAT
//
//   id             unique, lowercase letters and hyphens. Used in links, e.g. index.html#spot-the-phish
//   icon           the name of its own line drawing in js/glyphs.js, e.g. "hook"
//   scene          (optional) a small moving picture for the card, from js/card-scenes.js, e.g. "phish"
//   title          the challenge name
//   summary        one short line for the card
//   difficulty     "Beginner", "Intermediate" or "Advanced" (its card goes in that level's band; see LEVEL_TRACKS)
//   intro          1-2 sentences shown before the questions start
//   disclaimer     (optional) small print, e.g. "All emails in this quiz are made up."
//   recapTitle     heading for the list of key points on the results screen
//   keyPoints      the lessons this challenge teaches: { key: { name: "...", tip: "..." } }
//                  The results recap lists them in this order (only the ones a question teaches).
//   labs           (optional) ids of labs (js/labs/) that go with this challenge, e.g. ["password-strength"].
//                  The results screen offers them under "Try it hands-on", in this order.
//   primer         (optional) a short reading page about the topic, opened from the start screen ("Read the primer
//                  first") at index.html#read-<id>, and gets a tile in the front page's Primers list by itself.
//                  Leave it out and the challenge simply has no primer.
//                    heading    the page's heading, e.g. "How phishing works"
//                    opening    the first section: { heading, paragraphs: [...] }
//                    points     one section per key point: { <key>: { paragraphs: [...], example? } }. Its heading is
//                               the key point's name, and sections follow the recap's order. example (optional) is
//                               { label, lines: [...] }, drawn like a question's evidence.
//                  Keep it plain and short (1-3 paragraphs a section), and add to each key point's tip rather than
//                  repeating it. The results screen links a missed point to its section.
//   questions      a list of questions, each with:
//                    email         (optional) an example email: { from, subject, body: [lines], linkText?, attachment? }
//                    evidence      (optional) a clue shown as plain text between the question and the answers: { label, lines: [lines] }
//                    scenario      (optional) the story before the question, shown in normal text above it
//                    prompt        the question itself: when there is a scenario, just the last sentence
//                    options       2-4 answers to choose from
//                    correctIndex  which option is right, counting from 0
//                    keepOrder     (optional) true keeps the options in the written order. Otherwise they are
//                                  shuffled each time the question is shown, so a right answer can sit in any position.
//                    gauntlet      (optional) false keeps this question out of the Sentinel Gauntlet (js/gauntlet.js),
//                                  for a question that only makes sense inside its own challenge (e.g. "in this quiz").
//                    keyPoints     keys from the challenge's keyPoints that this question teaches
//                    explanation   1-3 plain sentences saying why the answer is right
//                    type          (optional) what kind of question it is (see js/question-types.js):
//                                    "choice"  pick one answer - the default, using options and correctIndex
//                                    "multi"   tick every right answer, then Check. Use options (up to 6) and
//                                              correctIndexes: a list of the right options, counting from 0
//                                    "order"   put steps in order, then Check. Use steps instead of options and
//                                              correctIndex: the steps written in the right order (the student
//                                              sees them shuffled)
//                                    "hotspot" click the part of the example email that gives it away. Needs an
//                                              email and correctPart: "from", "subject", "body-0" (the first
//                                              message line; "body-1" the second...), "link" or "attachment"
//                                    "line"    click the line in the evidence that gives it away. Needs evidence and
//                                              correctLines: a list of the right lines, counting from 0. With one
//                                              right line a click answers; with several, the student picks them,
//                                              then presses Check. headerLines (optional) is how many lines at the
//                                              top are headings that can't be picked. Lines are never shuffled.
//                                    "sort"    put each item in its group, then Check. Use groups: 2-4 group names
//                                              (always shown in the written order), and items instead of options:
//                                              4-6 of { text, group }, where group is the item's right group,
//                                              counting from 0. Items are shuffled unless keepOrder is true.
//                                    "switches" flip a made-up settings panel from its risky start to safe, then
//                                              Check. Use panelTitle (e.g. "Home router settings") and settings
//                                              instead of options: 4-6 of { name, startsOn, safeOn }, where true
//                                              means On, shown in the written order. At least one should start
//                                              safe and at least one unsafe. Right only if every setting ends in
//                                              its safe state, so name every safe state in the explanation.
//                                  scenario, prompt, email, evidence, keyPoints and explanation work the same for every type.
//   resultMessages encouraging messages by score, highest minScore first.
//                  The last one must have minScore: 0 so every score gets a message.
//
// RULES: every question needs an explanation, and all example content must be made up
// (use made-up names and .example web and email addresses).

const CHALLENGES = [];

// LEVEL TRACKS
//
// The front page groups the challenge cards into one band per difficulty, in the order the levels first appear
// in the card order (so keep each level's challenge scripts together). Each band shows its level's name and how
// many challenges it has, plus these words if the level has an entry here:
//   tag    a short label after the name, e.g. "Start here"
//   blurb  one line under the heading saying what the band covers
// A new level with no entry still gets its own band, with just its name and count.
const LEVEL_TRACKS = {
  Beginner: {
    tag: "Start here",
    blurb: "The everyday basics: emails, passwords and staying safe online."
  },
  Intermediate: {
    tag: "Level up",
    blurb: "How defenders think: access, malware, networks and secrets."
  },
  Advanced: {
    tag: "Go deeper",
    blurb: "Real-world skills: web risks, AI tricks, logs and code review."
  }
};
