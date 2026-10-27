// How each kind of question is drawn and marked. quiz.js picks one with the question's type
// (single answer if it has none), so it never needs to know the details. Every type has:
//   render       draw the answer controls, then call answer(response) when the student answers
//   isCorrect    true only if the response is fully right
//   reveal       lock the controls and mark them with ✓ and ✗
//   rightAnswer  the right answer in words, for "Not quite. ..."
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

// The written position of every option (0, 1, 2...), shuffled unless the question says keepOrder.
function optionOrder(question) {
  const writtenIndexes = question.options.map(function (optionText, index) {
    return index;
  });
  return question.keepOrder ? writtenIndexes : shuffle(writtenIndexes);
}

const QUESTION_TYPES = {
  // Pick one answer. Each button remembers its option's place in the written list (data-index),
  // so marking never depends on where it appears.
  choice: {
    render: function (question, box, answer) {
      for (const index of optionOrder(question)) {
        const button = document.createElement("button");
        button.className = "option";
        button.textContent = question.options[index];
        button.dataset.index = index;
        button.addEventListener("click", function () {
          answer(index);
        });
        box.appendChild(button);
      }
    },
    isCorrect: function (question, response) {
      return response === question.correctIndex;
    },
    reveal: function (question, box, response) {
      for (const button of box.querySelectorAll("button")) {
        const index = Number(button.dataset.index);
        button.disabled = true;
        if (index === question.correctIndex) {
          markRow(button, button, "✓");
        } else if (index === response) {
          markRow(button, button, "✗");
        }
      }
    },
    rightAnswer: function (question) {
      return "The answer is: " + question.options[question.correctIndex];
    }
  },

  // Tick every right answer, then press Check. The response is the list of ticked options.
  multi: {
    render: function (question, box, answer) {
      addHint(box, "Tick every answer that applies, then press Check.");
      for (const index of optionOrder(question)) {
        const row = document.createElement("label");
        row.className = "option option-check";
        const tickBox = document.createElement("input");
        tickBox.type = "checkbox";
        tickBox.value = index;
        const text = document.createElement("span");
        text.className = "option-text";
        text.textContent = question.options[index];
        row.append(tickBox, text);
        box.appendChild(row);
      }

      const checkButton = document.createElement("button");
      checkButton.className = "check-button";
      checkButton.textContent = "Check";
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
        if (question.correctIndexes.includes(index)) {
          markRow(row, text, "✓"); // every right option, ticked or not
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
      return "The right answers are: " + joinList(rightOptions);
    }
  },

  // Put the steps in order with the ↑ and ↓ buttons, then press Check. The steps are written
  // in the right order, so each step's written position is where it belongs.
  // The response is the steps' written positions in the order the student left them.
  order: {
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
  }
};
