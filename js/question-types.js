// How each kind of question is drawn and marked. quiz.js picks one with the question's type
// (single answer if it has none), so it never needs to know the details. Every type has:
//   render       draw the answer controls, then call answer(response) when the student answers
//   isCorrect    true only if the response is fully right
//   reveal       lock the controls and mark them with ✓ and ✗
//   rightAnswer  the right answer in words, for "Not quite. ..."
//   label        the type's short name, shown in the question's header ("Pick one")
//   showsAnswer  true when reveal already shows the right answer on screen, so the feedback only says it
//                to screen readers (it's still always in the words they hear)
// A type may also set drawsEmail: true or drawsEvidence: true if it draws its own clickable copy of
// the example email or the evidence box (quiz.js then hides the normal one, so the student only sees one).
// To add a type, add one more entry to QUESTION_TYPES.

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

// Joins a list in plain English: "A", "A and B", "A, B and C".
function joinList(items) {
  if (items.length === 1) {
    return items[0];
  }
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

// Puts double quote marks around an answer, so a list of answers that have commas of their own
// still shows where each one starts and ends.
function quoted(text) {
  return "\"" + text + "\"";
}

// How long to wait between evidence lines appearing, in milliseconds, so even a long log finishes in
// about 0.6s. Used by quiz.js for the normal evidence box and by the "line" type for its clickable copy.
function evidenceLineGap(lines) {
  return Math.min(70, 600 / lines.length);
}

// Gives an evidence line a hanging indent that starts 2 characters past its own leading spaces (CSS uses --lead), so
// when a long line wraps on a phone, its carry-on part is indented further than any line below it and is never
// mistaken for a new line. Set through the CSSOM, because the security policy blocks style attributes in markup.
// Used by quiz.js, the "line" type and primer.js.
// The leading spaces become non-breaking spaces, so a phone can't break the line right after them, which would show
// a blank row with the code on the row below (as a line lined up under a bracket did at 320px).
function evidenceIndent(row, line) {
  const lead = /^ */.exec(line)[0].length;
  row.style.setProperty("--lead", lead);
  const first = document.createTreeWalker(row, NodeFilter.SHOW_TEXT).nextNode();
  if (lead > 0 && first && first.data.startsWith(" ".repeat(lead))) {
    first.data = "\u00a0".repeat(lead) + first.data.slice(lead);
  }
}

// A short line telling the student how to answer this kind of question.
function addHint(box, text) {
  const hint = document.createElement("p");
  hint.className = "answer-hint";
  hint.textContent = text;
  box.appendChild(hint);
}

// Marks a row as right ("✓") or wrong ("✗") with a symbol as well as a colour.
function markRow(element, textElement, mark) {
  element.classList.add(mark === "✓" ? "correct" : "wrong");
  textElement.textContent = mark + " " + textElement.textContent;
}

// The word "Missed" on a right answer the student didn't pick, so it looks different from a right answer they did
// pick (which gets ✓), and not by colour alone. Screen readers hear the rest of the sentence too, e.g.
// "Missed, a right answer you didn't tick".
function missedTag(whatWasMissed) {
  const tag = document.createElement("span");
  tag.className = "missed-tag";
  const more = document.createElement("span");
  more.className = "visually-hidden";
  more.textContent = ", " + whatWasMissed;
  tag.append("Missed", more);
  return tag;
}

// The letter badge for an answer at this place on screen: A, B, C... Screen readers skip it,
// because the answers are already a list they can move through.
function letterSpan(position) {
  const letter = document.createElement("span");
  letter.className = "option-letter";
  letter.setAttribute("aria-hidden", "true");
  letter.textContent = String.fromCharCode(65 + position); // 65 is "A"
  return letter;
}

// The word shown beside a settings switch, so its state is clear without colour.
function switchWord(isOn) {
  return isOn ? "On" : "Off";
}

// The written position of every option (0, 1, 2...), shuffled unless the question says keepOrder.
// Two options (like "Phishing" and "Safe") are never shuffled: swapping them between questions only
// catches out students who click by habit, which teaches nothing.
function optionOrder(question) {
  const writtenIndexes = question.options.map(function (optionText, index) {
    return index;
  });
  if (question.keepOrder || question.options.length === 2) {
    return writtenIndexes;
  }
  return shuffle(writtenIndexes);
}

// The parts of an example email, in the order they are drawn: the subject, the sender, each message line,
// then any link and attachment. Each has a name (what a click-the-red-flag question's correctPart refers to),
// its text, and a class that says what kind of part it is.
function emailParts(email) {
  const parts = [
    { name: "subject", text: email.subject, className: "email-subject" },
    { name: "from", text: email.from, className: "email-sender" }
  ];
  email.body.forEach(function (line, index) {
    parts.push({ name: "body-" + index, text: line, className: "email-line" });
  });
  if (email.linkText) {
    parts.push({ name: "link", text: email.linkText, className: "email-link" });
  }
  if (email.attachment) {
    parts.push({ name: "attachment", text: email.attachment, className: "email-attachment" });
  }
  return parts;
}

// Splits a sender like "ShopSmart Security <security@shopsmart.example>" into its name and its address.
// A sender that is just an address keeps it all as the name.
function emailSender(from) {
  const match = /^(.*?)\s*(<[^>]+>)$/.exec(from);
  return match ? { name: match[1], address: match[2] } : { name: from, address: "" };
}

// An email address with a <wbr> after every "@" and ".", so a long one breaks there on a phone
// (e.g. "<rewards@" then "gamezone.example>") instead of leaving a lone ">".
function breakableAddress(address) {
  const pieces = [];
  for (const piece of address.split(/(?<=[@.])/)) {
    if (pieces.length > 0) {
      pieces.push(document.createElement("wbr"));
    }
    pieces.push(piece);
  }
  return pieces;
}

// What one part of an example email shows. "Subject: " and "From: " are read out by screen readers but hidden
// on screen, as in a mail app. The avatar and "to me" line are decoration, so screen readers skip them.
function emailPartContent(part) {
  function span(text, className) {
    const element = document.createElement("span");
    element.className = className;
    element.textContent = text;
    return element;
  }
  if (part.name === "subject") {
    return [span("Subject: ", "visually-hidden"), part.text];
  }
  if (part.name === "from") {
    const sender = emailSender(part.text);
    const first = sender.name.charAt(0).toUpperCase();
    const avatar = span(/[A-Z]/.test(first) ? first : "?", "email-avatar");
    avatar.setAttribute("aria-hidden", "true");
    const who = span("", "email-who");
    who.append(span("From: ", "visually-hidden"), span(sender.name, "email-name"));
    if (sender.address) {
      const address = span(" ", "email-address"); // the space makes it read "Name <address>"
      address.append(...pretendMark(breakableAddress(sender.address))); // the .example ending is marked
      who.appendChild(address);
      if (pretendHas(sender.address)) {
        who.appendChild(pretendChip()); // "Pretend ending, read it as .com" (decoration; the quiz's note says it)
      }
    }
    const to = span("to me · Today, 9:41", "email-to");
    to.setAttribute("aria-hidden", "true");
    who.appendChild(to);
    return [avatar, who];
  }
  // The link only LOOKS like a button. It is a <span> with no web address behind it,
  // so a student can never be sent to a website by clicking it.
  if (part.name === "link") {
    return [span(part.text, "fake-link")];
  }
  if (part.name === "attachment") {
    return [span("📎 " + part.text, "attachment")];
  }
  return [part.text]; // a message line
}

// The made-up mail app around every example email: a title bar and a toolbar. They are decoration, so they
// are hidden from screen readers and nothing in them can be clicked. Gives back the window's parts, pane last.
function emailWindow(pane) {
  const bar = document.createElement("div");
  bar.className = "email-bar";
  bar.setAttribute("aria-hidden", "true");
  for (const colour of ["red", "amber", "green"]) {
    const light = document.createElement("span");
    light.className = "email-light email-light-" + colour;
    bar.appendChild(light);
  }
  const title = document.createElement("span");
  title.className = "email-title";
  title.textContent = "Inbox – Pretend Mail";
  bar.appendChild(title);

  const tools = document.createElement("div");
  tools.className = "email-tools";
  tools.setAttribute("aria-hidden", "true");
  for (const tool of ["↩ Reply", "↪ Forward", "🗑 Delete"]) {
    const word = document.createElement("span");
    word.textContent = tool;
    tools.appendChild(word);
  }
  return [bar, tools, pane];
}

const QUESTION_TYPES = {
  // Pick one answer. Each button remembers its option's place in the written list (data-index),
  // so marking never depends on where it appears.
  choice: {
    label: "Pick one",
    showsAnswer: true,
    render: function (question, box, answer) {
      optionOrder(question).forEach(function (index, position) {
        const button = document.createElement("button");
        button.className = "option option-lettered";
        const text = document.createElement("span");
        text.className = "option-text";
        text.textContent = question.options[index];
        button.append(letterSpan(position), text);
        button.dataset.index = index;
        button.addEventListener("click", function () {
          answer(index);
        });
        box.appendChild(button);
      });
    },
    isCorrect: function (question, response) {
      return response === question.correctIndex;
    },
    reveal: function (question, box, response) {
      for (const button of box.querySelectorAll("button")) {
        const index = Number(button.dataset.index);
        button.disabled = true;
        button.classList.toggle("chosen", index === response); // the answer the student picked stays pushed in
        const text = button.querySelector(".option-text");
        if (index === question.correctIndex) {
          markRow(button, text, "✓");
        } else if (index === response) {
          markRow(button, text, "✗");
        }
      }
    },
    rightAnswer: function (question) {
      return "The answer is: " + question.options[question.correctIndex];
    }
  },

  // Tick every right answer, then press Check. The response is the list of ticked options.
  multi: {
    label: "Select all that apply",
    showsAnswer: true,
    render: function (question, box, answer) {
      addHint(box, "Tick every answer that applies, then press Check.");
      optionOrder(question).forEach(function (index, position) {
        const row = document.createElement("label");
        row.className = "option option-check option-lettered";
        const tickBox = document.createElement("input");
        tickBox.type = "checkbox";
        tickBox.value = index;
        const text = document.createElement("span");
        text.className = "option-text";
        text.textContent = question.options[index];
        row.append(tickBox, letterSpan(position), text);
        box.appendChild(row);
      });

      // Check stays off until at least one box is ticked (and goes off again if every box is unticked), so an
      // early press can't mark the question wrong with nothing chosen.
      const checkButton = document.createElement("button");
      checkButton.className = "check-button";
      checkButton.textContent = "Check";
      checkButton.disabled = true;
      box.addEventListener("change", function () {
        checkButton.disabled = !box.querySelector("input:checked");
      });
      checkButton.addEventListener("click", function () {
        const ticked = [];
        for (const tickBox of box.querySelectorAll("input:checked")) {
          ticked.push(Number(tickBox.value));
        }
        answer(ticked);
      });
      box.appendChild(checkButton);
    },
    // Right only if exactly the right options are ticked - no more, no fewer.
    isCorrect: function (question, response) {
      return response.length === question.correctIndexes.length &&
        question.correctIndexes.every(function (index) {
          return response.includes(index);
        });
    },
    reveal: function (question, box, response) {
      box.querySelector(".check-button").hidden = true;
      for (const row of box.querySelectorAll(".option-check")) {
        const tickBox = row.querySelector("input");
        const text = row.querySelector(".option-text");
        const index = Number(tickBox.value);
        tickBox.disabled = true;
        if (question.correctIndexes.includes(index) && tickBox.checked) {
          markRow(row, text, "✓"); // a right option the student ticked
        } else if (question.correctIndexes.includes(index)) {
          row.classList.add("correct", "missed"); // a right option they didn't tick: "Missed" instead of ✓
          text.prepend(missedTag("a right answer you didn't tick:"), " ");
        } else if (tickBox.checked) {
          markRow(row, text, "✗"); // ticked, but not a right answer
        }
      }
    },
    rightAnswer: function (question) {
      const rightOptions = question.correctIndexes.slice().sort().map(function (index) {
        return question.options[index];
      });
      if (rightOptions.length === 1) {
        return "The right answer is: " + rightOptions[0];
      }
      return "The right answers are: " + joinList(rightOptions.map(quoted));
    }
  },

  // Put the steps in order with the ↑ and ↓ buttons, then press Check. The steps are written
  // in the right order, so each step's written position is where it belongs.
  // The response is the steps' written positions in the order the student left them.
  order: {
    label: "Put in order", // its reveal marks each step, but doesn't show the right order, so the feedback does
    render: function (question, box, answer) {
      addHint(box, "Use ↑ and ↓ to put the steps in order, then press Check.");

      const writtenIndexes = question.steps.map(function (step, index) {
        return index;
      });
      // Shuffle the steps, but never start already solved.
      let startOrder = shuffle(writtenIndexes);
      while (startOrder.length > 1 && startOrder.every(function (index, position) { return index === position; })) {
        startOrder = shuffle(writtenIndexes);
      }

      const list = document.createElement("ol");
      list.className = "order-list";
      // Screen readers hear where a step has moved to.
      const announcer = document.createElement("p");
      announcer.className = "visually-hidden";
      announcer.setAttribute("aria-live", "polite");

      // The first step can't move up and the last can't move down.
      function updateMoveButtons() {
        const rows = list.children;
        for (let position = 0; position < rows.length; position++) {
          rows[position].querySelector(".move-up").disabled = position === 0;
          rows[position].querySelector(".move-down").disabled = position === rows.length - 1;
        }
      }

      // Swaps a step with the one above (direction -1) or below (+1).
      function moveStep(row, direction, pressedButton) {
        if (direction === -1) {
          list.insertBefore(row, row.previousElementSibling);
        } else {
          list.insertBefore(row.nextElementSibling, row);
        }
        updateMoveButtons();
        // Moving an element can drop keyboard focus, so put it back on the button that was pressed
        // (or its partner, if that one has just been switched off at the top or bottom).
        const buttonToFocus = pressedButton.disabled ? row.querySelector(direction === -1 ? ".move-down" : ".move-up") : pressedButton;
        buttonToFocus.focus();
        const position = Array.prototype.indexOf.call(list.children, row) + 1;
        announcer.textContent = "Moved to position " + position + " of " + list.children.length + ".";
      }

      for (const index of startOrder) {
        const row = document.createElement("li");
        row.className = "option order-step";
        row.dataset.index = index;
        const text = document.createElement("span");
        text.className = "option-text";
        text.textContent = question.steps[index];

        const upButton = document.createElement("button");
        upButton.className = "move-button move-up";
        upButton.textContent = "↑";
        upButton.setAttribute("aria-label", "Move up: " + question.steps[index]);
        upButton.addEventListener("click", function () {
          moveStep(row, -1, upButton);
        });

        const downButton = document.createElement("button");
        downButton.className = "move-button move-down";
        downButton.textContent = "↓";
        downButton.setAttribute("aria-label", "Move down: " + question.steps[index]);
        downButton.addEventListener("click", function () {
          moveStep(row, 1, downButton);
        });

        row.append(text, upButton, downButton);
        list.appendChild(row);
      }
      updateMoveButtons();

      const checkButton = document.createElement("button");
      checkButton.className = "check-button";
      checkButton.textContent = "Check";
      checkButton.addEventListener("click", function () {
        const shownOrder = [];
        for (const row of list.children) {
          shownOrder.push(Number(row.dataset.index));
        }
        answer(shownOrder);
      });

      box.append(list, announcer, checkButton);
    },
    // Right only if every step is in its own place.
    isCorrect: function (question, response) {
      return response.every(function (index, position) {
        return index === position;
      });
    },
    reveal: function (question, box, response) {
      box.querySelector(".check-button").hidden = true;
      box.querySelectorAll(".order-step").forEach(function (row, position) {
        for (const button of row.querySelectorAll(".move-button")) {
          button.disabled = true;
        }
        const text = row.querySelector(".option-text");
        markRow(row, text, Number(row.dataset.index) === position ? "✓" : "✗");
      });
    },
    rightAnswer: function (question) {
      const numbered = question.steps.map(function (step, index) {
        return (index + 1) + ". " + step;
      });
      return "The right order is: " + numbered.join(" ");
    }
  },

  // Click the part of the example email that gives it away. Each part is a real button with no web
  // address behind it, so nothing can ever be opened. The response is the clicked part's name, e.g. "link".
  hotspot: {
    label: "Click the red flag",
    showsAnswer: true,
    drawsEmail: true,
    render: function (question, box, answer) {
      addHint(box, "The dashed boxes are the parts you can click.");
      // The same mail-app window as every example email, with each part a button.
      const pane = document.createElement("div");
      pane.className = "email-pane";

      for (const part of emailParts(question.email)) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "hotspot-part " + part.className;
        button.dataset.part = part.name;

        const mark = document.createElement("span"); // filled with ✓ or ✗ after answering
        mark.className = "part-mark";
        button.append(mark, ...emailPartContent(part));
        button.addEventListener("click", function () {
          answer(part.name);
        });
        pane.appendChild(button);
      }
      const email = document.createElement("article");
      email.className = "email email-clickable";
      email.append(...emailWindow(pane));
      box.appendChild(email);
    },
    isCorrect: function (question, response) {
      return response === question.correctPart;
    },
    reveal: function (question, box, response) {
      for (const button of box.querySelectorAll(".hotspot-part")) {
        button.disabled = true;
        button.classList.toggle("chosen", button.dataset.part === response); // the part the student clicked stays pushed in
        if (button.dataset.part === question.correctPart) {
          button.classList.add("correct");
          button.querySelector(".part-mark").textContent = "✓ ";
        } else if (button.dataset.part === response) {
          button.classList.add("wrong");
          button.querySelector(".part-mark").textContent = "✗ ";
        }
      }
    },
    rightAnswer: function (question) {
      const part = emailParts(question.email).find(function (each) {
        return each.name === question.correctPart;
      });
      let description = "the line: " + part.text; // a message line
      if (part.name === "from") {
        description = "the sender's address: " + part.text;
      } else if (part.name === "subject") {
        description = "the subject line: " + part.text;
      } else if (part.name === "link") {
        description = "the link: " + part.text;
      } else if (part.name === "attachment") {
        description = "the attachment: " + part.text;
      }
      return "The giveaway is " + description;
    }
  },

  // Click the line in the evidence that gives it away: a line of code, a log entry, a firewall rule
  // or a row in a table. Every line is a real button with no web address behind it. correctLines lists
  // the right lines by their written position (counting from 0). The lines are never shuffled, because
  // their order is part of the evidence. With one right line a click answers. With several, clicks pick
  // and un-pick lines (aria-pressed tells screen readers which are picked) and Check answers.
  // Headings (the first headerLines lines) and blank lines are plain text that can't be picked.
  // The response is the list of picked lines' written positions.
  line: {
    label: "Spot the line",
    showsAnswer: true,
    drawsEvidence: true,
    render: function (question, box, answer) {
      const severalLines = question.correctLines.length > 1;
      addHint(box, severalLines ?
        "The dashed rows are the lines you can click. Pick every one that gives it away, then press Check." :
        "The dashed rows are the lines you can click.");

      const figure = document.createElement("figure");
      figure.className = "evidence evidence-clickable";
      const label = document.createElement("figcaption");
      label.className = "evidence-label";
      label.textContent = question.evidence.label;
      const lines = document.createElement("div");
      lines.className = "evidence-text";
      figure.append(label, lines);

      // Check (only with several right lines) stays off until a line is picked.
      const checkButton = document.createElement("button");
      checkButton.className = "check-button";
      checkButton.textContent = "Check";
      checkButton.disabled = true;
      checkButton.addEventListener("click", function () {
        const picked = [];
        for (const button of lines.querySelectorAll(".line-part[aria-pressed='true']")) {
          picked.push(Number(button.dataset.index));
        }
        answer(picked);
      });

      const headerLines = question.headerLines || 0;
      const gap = evidenceLineGap(question.evidence.lines);
      question.evidence.lines.forEach(function (line, index) {
        let row;
        if (index < headerLines || line === "") {
          row = document.createElement("span"); // a heading or blank line: shown, but not an answer
          row.append(...pretendMark([line === "" ? " " : line], /^\s/.test(question.evidence.lines[index + 1] || "x")));
        } else {
          row = document.createElement("button");
          row.type = "button";
          row.className = "line-part";
          row.dataset.index = index;
          const text = document.createElement("span");
          // Pretend endings marked (an address carrying on in the next, indented line isn't ended here); answers are
          // still marked by line number.
          text.append(...pretendMark([line], /^\s/.test(question.evidence.lines[index + 1] || "x")));
          const mark = document.createElement("span"); // filled with ✓ or ✗ after answering, at the end so columns stay lined up
          mark.className = "part-mark";
          row.append(text, mark);
          if (severalLines) {
            row.setAttribute("aria-pressed", "false");
          }
          row.addEventListener("click", function () {
            if (!severalLines) {
              answer([index]);
              return;
            }
            const picked = row.getAttribute("aria-pressed") === "true";
            row.setAttribute("aria-pressed", picked ? "false" : "true");
            checkButton.disabled = !lines.querySelector(".line-part[aria-pressed='true']");
          });
        }
        row.classList.add("evidence-line"); // fades in after the line before, like normal evidence
        row.style.animationDelay = index * gap + "ms";
        evidenceIndent(row, line);
        lines.appendChild(row);
      });

      box.appendChild(figure);
      if (severalLines) {
        box.appendChild(checkButton);
      }
    },
    // Right only if exactly the right lines are picked - no more, no fewer.
    isCorrect: function (question, response) {
      return response.length === question.correctLines.length &&
        question.correctLines.every(function (index) {
          return response.includes(index);
        });
    },
    reveal: function (question, box, response) {
      const checkButton = box.querySelector(".check-button");
      if (checkButton) {
        checkButton.hidden = true;
      }
      for (const button of box.querySelectorAll(".line-part")) {
        const index = Number(button.dataset.index);
        button.disabled = true;
        button.style.animationDelay = ""; // so the ✓ glow or ✗ shake plays now, not after the entrance stagger
        button.classList.toggle("chosen", response.includes(index)); // the student's picks stay pushed in
        const mark = button.querySelector(".part-mark");
        if (question.correctLines.includes(index) && question.correctLines.length > 1 && !response.includes(index)) {
          // With several right lines, one the student didn't pick says "Missed" instead of ✓.
          button.classList.add("correct", "missed");
          mark.replaceChildren(" ", missedTag("a right line you didn't pick"));
        } else if (question.correctLines.includes(index)) {
          button.classList.add("correct"); // a right line (with only one, it is marked whether picked or not, as in pick one)
          mark.textContent = " ✓";
        } else if (response.includes(index)) {
          button.classList.add("wrong"); // picked, but not a right line
          button.querySelector(".part-mark").textContent = " ✗";
        }
      }
    },
    // Each right line goes on a row of its own (the feedback keeps line breaks), with no quote marks
    // around it, because code and logs often have quote marks and commas of their own.
    rightAnswer: function (question) {
      const rightLines = question.correctLines.slice().sort(function (a, b) {
        return a - b;
      }).map(function (index) {
        return question.evidence.lines[index].trim();
      });
      const lead = rightLines.length === 1 ? "The giveaway is the line:" : "The giveaway lines are:";
      return [lead].concat(rightLines).join("\n");
    }
  },

  // Sort into groups: put each item in its group, then press Check. Each item is a fieldset (its legend is the
  // item) with one radio button per group, drawn as keys - never dragging, which doesn't work with a keyboard,
  // screen readers or many phones. Items are shuffled unless keepOrder; groups never are, because their order is
  // part of the lesson (C, I, A). Check marks nothing until every item has a group.
  // The response lists the group chosen for each item, by the item's written position.
  sort: {
    label: "Sort into groups",
    showsAnswer: true,
    render: function (question, box, answer) {
      addHint(box, "Choose a group for every item, then press Check.");

      // The items are a table at every width: the group names once as column headings (decoration - each key still
      // has its group name for screen readers), then one row per item. --groups gives both the same columns.
      const heads = document.createElement("div");
      heads.className = "sort-heads";
      heads.setAttribute("aria-hidden", "true");
      heads.style.setProperty("--groups", question.groups.length);
      heads.appendChild(document.createElement("span")); // the items' column has no heading
      for (const groupName of question.groups) {
        const head = document.createElement("span");
        head.textContent = groupName;
        heads.appendChild(head);
      }
      box.appendChild(heads);

      // Told to the student (and read out by screen readers) if they press Check too early.
      const warning = document.createElement("p");
      warning.className = "sort-warning";
      warning.setAttribute("aria-live", "polite");

      const writtenIndexes = question.items.map(function (item, index) {
        return index;
      });
      const shownOrder = question.keepOrder ? writtenIndexes : shuffle(writtenIndexes);

      for (const itemIndex of shownOrder) {
        const fieldset = document.createElement("fieldset");
        fieldset.className = "sort-item";
        fieldset.dataset.index = itemIndex;
        fieldset.style.setProperty("--groups", question.groups.length);
        const legend = document.createElement("legend");
        legend.textContent = question.items[itemIndex].text;
        const choices = document.createElement("div");
        choices.className = "sort-choices";

        question.groups.forEach(function (groupName, groupIndex) {
          const choice = document.createElement("label");
          choice.className = "sort-choice";
          const radio = document.createElement("input");
          radio.type = "radio";
          radio.name = "sort-item-" + itemIndex; // one name per item, so it can only be in one group
          radio.value = groupIndex;
          const text = document.createElement("span");
          text.className = "sort-choice-name"; // hidden on screen, where the column headings name the groups
          text.textContent = groupName;
          choice.append(radio, text);
          choices.appendChild(choice);
        });

        // A new choice makes any "still need a group" message out of date.
        fieldset.addEventListener("change", function () {
          warning.textContent = "";
        });
        fieldset.append(legend, choices);
        box.appendChild(fieldset);
      }

      const checkButton = document.createElement("button");
      checkButton.className = "check-button";
      checkButton.textContent = "Check";
      checkButton.addEventListener("click", function () {
        const placed = []; // placed[an item's written position] = the group chosen for it
        let unsorted = 0;
        for (const fieldset of box.querySelectorAll(".sort-item")) {
          const chosen = fieldset.querySelector("input:checked");
          if (chosen) {
            placed[Number(fieldset.dataset.index)] = Number(chosen.value);
          } else {
            unsorted += 1;
          }
        }
        // Nothing is marked until every item has a group, so the student can carry on sorting.
        if (unsorted > 0) {
          warning.textContent = unsorted === 1 ?
            "1 item still needs a group. Choose one, then press Check." :
            unsorted + " items still need a group. Choose one for each, then press Check.";
          return;
        }
        answer(placed);
      });

      box.append(checkButton, warning);
    },
    // Right only if every item is in its right group.
    isCorrect: function (question, response) {
      return question.items.every(function (item, index) {
        return response[index] === item.group;
      });
    },
    reveal: function (question, box, response) {
      box.querySelector(".check-button").hidden = true;
      box.querySelector(".sort-warning").textContent = "";
      for (const fieldset of box.querySelectorAll(".sort-item")) {
        const itemIndex = Number(fieldset.dataset.index);
        const rightGroup = question.items[itemIndex].group;
        fieldset.disabled = true; // locks every group in this item; the student's choice stays chosen
        const legend = fieldset.querySelector("legend");
        if (response[itemIndex] === rightGroup) {
          markRow(fieldset, legend, "✓");
        } else {
          markRow(fieldset, legend, "✗");
          const note = document.createElement("p");
          note.className = "sort-answer";
          note.textContent = "Right group: " + question.groups[rightGroup];
          fieldset.appendChild(note);
        }
      }
    },
    // Lists each group with the items that belong in it, e.g. 'Integrity: "…" and "…".'
    rightAnswer: function (question) {
      const sentences = [];
      question.groups.forEach(function (groupName, groupIndex) {
        const itemsInGroup = question.items.filter(function (item) {
          return item.group === groupIndex;
        }).map(function (item) {
          return quoted(item.text);
        });
        if (itemsInGroup.length > 0) {
          sentences.push(groupName + ": " + joinList(itemsInGroup) + ".");
        }
      });
      return "Here's where each one goes. " + sentences.join(" ");
    }
  },

  // Flip a made-up settings panel from its risky start to safe, then press Check. Each setting is a real
  // tick box that screen readers announce as a switch (role="switch"), with the word On or Off beside it,
  // so its state never depends on colour. settings lists { name, startsOn, safeOn } in the order shown
  // (true means On); a setting that starts safe should be left alone. The response is each setting's
  // final state (true = On), by its written position.
  switches: {
    label: "Flip the switches",
    showsAnswer: true,
    render: function (question, box, answer) {
      addHint(box, "Flip the switches until every setting is safe, then press Check. Some may already be safe.");

      // A fieldset groups the switches, and screen readers read its legend (the panel's title) on the way in.
      const panel = document.createElement("fieldset");
      panel.className = "switch-panel";
      const title = document.createElement("legend");
      title.className = "switch-panel-title";
      title.textContent = question.panelTitle;
      const note = document.createElement("p");
      note.className = "switch-panel-note";
      note.textContent = "A made-up example: flipping these changes nothing real.";
      panel.append(title, note);

      question.settings.forEach(function (setting, index) {
        const row = document.createElement("label"); // tapping anywhere on the row flips its switch
        row.className = "option switch-row";
        const text = document.createElement("span");
        text.className = "switch-text";
        const name = document.createElement("span");
        name.className = "switch-name";
        name.textContent = setting.name;
        text.appendChild(name);

        const switchBox = document.createElement("input");
        switchBox.type = "checkbox";
        switchBox.setAttribute("role", "switch"); // screen readers say "switch, on" or "switch, off"
        switchBox.value = index;
        switchBox.checked = setting.startsOn;

        // The word On or Off. Screen readers skip it, because they already hear on or off from the switch.
        const stateWord = document.createElement("span");
        stateWord.className = "switch-state";
        stateWord.setAttribute("aria-hidden", "true");
        stateWord.textContent = switchWord(switchBox.checked);
        switchBox.addEventListener("change", function () {
          stateWord.textContent = switchWord(switchBox.checked);
        });

        row.append(text, stateWord, switchBox);
        panel.appendChild(row);
      });

      // Check is always on: leaving everything as it is counts as an answer too.
      const checkButton = document.createElement("button");
      checkButton.className = "check-button";
      checkButton.textContent = "Check";
      checkButton.addEventListener("click", function () {
        const switchedOn = [];
        for (const switchBox of panel.querySelectorAll("input")) {
          switchedOn[Number(switchBox.value)] = switchBox.checked;
        }
        answer(switchedOn);
      });

      box.append(panel, checkButton);
    },
    // Right only if every setting ends in its safe state - including any that started safe.
    isCorrect: function (question, response) {
      return question.settings.every(function (setting, index) {
        return response[index] === setting.safeOn;
      });
    },
    reveal: function (question, box, response) {
      box.querySelector(".check-button").hidden = true;
      for (const row of box.querySelectorAll(".switch-row")) {
        const switchBox = row.querySelector("input");
        const name = row.querySelector(".switch-name");
        const index = Number(switchBox.value);
        const setting = question.settings[index];
        switchBox.disabled = true;
        if (response[index] === setting.safeOn) {
          markRow(row, name, "✓");
        } else {
          markRow(row, name, "✗");
          const shouldBe = document.createElement("span"); // which way it should have been
          shouldBe.className = "switch-note";
          shouldBe.textContent = "should be " + switchWord(setting.safeOn);
          name.after(shouldBe);
        }
      }
    },
    rightAnswer: function (question) {
      const safeStates = question.settings.map(function (setting) {
        return setting.name + " – " + switchWord(setting.safeOn);
      });
      return "The safe settings are: " + joinList(safeStates);
    }
  }
};
