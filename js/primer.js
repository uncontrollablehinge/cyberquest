// The primer reader: a challenge's reading page, for students who want to read up on its topic before (or after)
// playing it. It is built from the challenge's optional primer (see js/challenges.js) and, like the quiz player, never
// names a challenge. app.js opens it for addresses like #read-spot-the-phish or #read-spot-the-phish/urgency.

const primerScreen = document.getElementById("primer-screen");
const primerBack = document.getElementById("primer-back");
const primerIcon = document.getElementById("primer-icon");
const primerTitle = document.getElementById("primer-title");
const primerContentsList = document.getElementById("primer-contents-list");
const primerArticle = document.getElementById("primer-article");
const primerSummary = document.getElementById("primer-summary");

// Splits an example line after every "." and "/" with <wbr>, so a long web address breaks between its parts on a
// phone instead of in the middle of a word (as the café Wi-Fi lab's address does).
function primerBreakable(text) {
  const pieces = [];
  for (const piece of text.split(/(?<=[./])/)) {
    if (pieces.length > 0) {
      pieces.push(document.createElement("wbr"));
    }
    pieces.push(piece);
  }
  return pieces;
}

// Moves the focus to a heading. A section's heading is first scrolled to the top of the window, so the text under
// it is in view too; the primer's own heading only needs to take focus.
function primerFocus(heading) {
  if (heading !== primerTitle) {
    heading.scrollIntoView({ block: "start" });
  }
  heading.focus({ preventScroll: heading !== primerTitle });
}

// One section: its heading (focusable, so a link can move to it), its paragraphs and, if it has one, an example drawn
// like a question's evidence box (all at once: nothing types itself out here).
function primerSection(id, heading, part) {
  const section = document.createElement("section");
  section.className = "primer-section";
  section.setAttribute("aria-labelledby", id);
  const title = document.createElement("h2");
  title.id = id;
  title.tabIndex = -1;
  title.textContent = heading;
  section.appendChild(title);
  for (const text of part.paragraphs) {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    section.appendChild(paragraph);
  }
  if (part.example) {
    const example = document.createElement("figure");
    example.className = "evidence primer-example";
    const label = document.createElement("figcaption");
    label.className = "evidence-label";
    label.textContent = part.example.label;
    const lines = document.createElement("pre");
    lines.className = "evidence-text";
    // Each line is its own row with a hanging indent, so a long line that wraps on a phone isn't read as two.
    for (const line of part.example.lines) {
      const row = document.createElement("span");
      row.className = "evidence-row";
      evidenceIndent(row, line); // from question-types.js
      row.append(...pretendMark(primerBreakable(line === "" ? " " : line))); // .example endings marked; a blank line keeps its height
      lines.appendChild(row);
    }
    example.append(label, lines);
    section.appendChild(example);
  }
  return section;
}

// "About the web addresses on this page": what the pretend .example ending means (see js/pretend.js).
function primerPretendCallout() {
  const callout = document.createElement("aside");
  callout.className = "pretend-callout";
  callout.setAttribute("aria-labelledby", "primer-pretend-title");
  const title = document.createElement("p");
  title.className = "pretend-callout-title";
  title.id = "primer-pretend-title";
  const mark = document.createElement("span");
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = "✱ ";
  title.append(mark, "About the web addresses on this page");
  const words = document.createElement("p");
  words.textContent = "The examples end in .example, a pretend ending used for teaching. Wherever you see it, " +
    "imagine .com, .net or .sg instead: the clues work exactly the same way. No real website can ever use .example.";
  callout.append(title, words);
  return callout;
}

// One "On this page" link. It goes through the address like every other link, so Back and shared links work.
function primerContentsLink(href, text, isCurrent, headingId) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = href;
  link.textContent = text;
  if (isCurrent) {
    link.setAttribute("aria-current", "location"); // screen readers hear "current location"; CSS marks it
  }
  // A link to the address already shown changes nothing, so no hashchange would move the focus: do it here.
  link.addEventListener("click", function (event) {
    if (link.getAttribute("href") === location.hash) {
      event.preventDefault();
      primerFocus(document.getElementById(headingId));
    }
  });
  item.appendChild(link);
  return item;
}

// The key points a primer has a section for, in the recap's order (only those its quiz teaches). The front page's
// tile counts them too, so its "N sections" always matches the page.
function primerPointKeys(challenge) {
  return taughtKeyPoints(challenge).filter(function (key) {
    return challenge.primer.points[key];
  });
}

// Opens a challenge's primer at the section for key point `key`, or at the top when it has no such section.
// We always use textContent (never innerHTML) to put text on the page.
function openPrimer(challenge, key) {
  const primer = challenge.primer;
  const address = "#read-" + challenge.id;
  const keys = primerPointKeys(challenge);
  const current = keys.includes(key) ? key : "";

  primerBack.textContent = "← " + challenge.title;
  primerBack.href = "#" + challenge.id;
  primerIcon.replaceChildren(glyphIcon(challenge.icon));
  primerTitle.textContent = primer.heading;

  primerContentsList.replaceChildren(primerContentsLink(address, primer.opening.heading, !current, "primer-title"));
  const sections = [primerSection("primer-opening", primer.opening.heading, primer.opening)];
  // A primer with pretend (.example) addresses explains them at the end of its opening (found by its text).
  if (pretendHas(primer)) {
    sections[0].appendChild(primerPretendCallout());
  }
  for (const each of keys) {
    const name = challenge.keyPoints[each].name;
    primerContentsList.appendChild(primerContentsLink(address + "/" + each, name, each === current, "primer-point-" + each));
    sections.push(primerSection("primer-point-" + each, name, primer.points[each]));
  }

  // The way on: the challenge's start screen, one press from the quiz.
  const end = document.createElement("p");
  end.className = "primer-end";
  const quizLink = document.createElement("a");
  quizLink.className = "button-link";
  quizLink.href = "#" + challenge.id;
  const arrow = document.createElement("span");
  arrow.className = "next-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "→";
  quizLink.append("Go to the quiz", arrow);
  end.appendChild(quizLink);
  primerArticle.replaceChildren(...sections, end);

  // The animated summary (js/summary-player.js). Following an "On this page" link opens the same primer again: the
  // summary is kept as it is, so it carries on playing. Anything else gets a fresh one, showing its first picture.
  const sameSummary = !primerScreen.hidden && primerSummary.dataset.challenge === challenge.id;
  let newBox = null;
  if (!sameSummary) {
    if (primerSummary.firstElementChild) {
      playerStop(primerSummary.firstElementChild);
    }
    primerSummary.replaceChildren();
    primerSummary.dataset.challenge = challenge.id;
    // Its end card leads to this challenge's quiz (the player never names a challenge itself).
    newBox = primer.summary ? playerBox(primer.summary, "#" + challenge.id) : null;
    if (newBox) {
      primerSummary.appendChild(newBox);
    }
  }

  showScreen(primerScreen);
  if (newBox) {
    playerStart(newBox); // after showScreen: it measures the picture's text
  }
  primerFocus(current ? document.getElementById("primer-point-" + current) : primerTitle);
}
