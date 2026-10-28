// The "Firewall Rule Builder" lab. Students look after the firewall in front of Northfield School's web
// server: they set its rules, then send six made-up connections through and see which rule decided each
// one, and why. It teaches that the first matching rule wins, to open only what's needed, and to block
// everything else by default. Students only choose from lists; nothing is typed, sent or saved.
// See js/labs.js for what each field means and how to add a new lab.

const FIREWALL_MAX_RULES = 6;

const FIREWALL_ACTIONS = [
  { id: "allow", name: "Allow" },
  { id: "block", name: "Block" }
];

// The services on the server. Their port numbers (the "numbered doors" from Guard the Network) are listed in
// the mission rather than in the lists, so the lists stay short enough to sit side by side.
const FIREWALL_SERVICES = [
  { id: "any", name: "any service" },
  { id: "website", name: "website" },
  { id: "remote", name: "remote login" },
  { id: "database", name: "database" }
];

// Where a rule applies. Places nest: the IT room is part of the school network, and both are part of
// "anywhere" - so covers lists every place a connection can come from that the rule catches.
const FIREWALL_PLACES = [
  { id: "anywhere", name: "from anywhere", covers: ["internet", "school", "itroom"] },
  { id: "school", name: "from the school network", covers: ["school", "itroom"] },
  { id: "itroom", name: "from the IT room", covers: ["itroom"] }
];

// The six made-up connections the test sends. shouldPass says what the mission wants;
// why says why, in plain words.
const FIREWALL_CONNECTIONS = [
  {
    who: "A visitor on the internet opens the school website",
    service: "website", from: "internet", shouldPass: true,
    why: "Anyone should be able to visit the school website."
  },
  {
    who: "A teacher on the school network opens the school website",
    service: "website", from: "school", shouldPass: true,
    why: "People at school need the website too."
  },
  {
    who: "IT staff in the IT room log in remotely to look after the server",
    service: "remote", from: "itroom", shouldPass: true,
    why: "The IT team needs remote login to look after the server."
  },
  {
    who: "A laptop elsewhere on the school network tries remote login",
    service: "remote", from: "school", shouldPass: false,
    why: "Only the IT room needs remote login – any other computer at school could be borrowed or have malware on it."
  },
  {
    who: "Someone on the internet tries remote login",
    service: "remote", from: "internet", shouldPass: false,
    why: "People online try remote login doors all day, guessing passwords – so it should stay shut to the internet."
  },
  {
    who: "Someone on the internet tries to reach the database",
    service: "database", from: "internet", shouldPass: false,
    why: "The database holds students' records and only the website on the server itself needs it, so nobody outside should reach it."
  }
];

// The rules the lab starts with (and Reset brings back): just one, and it lets everything in.
// Students change it and add the rest themselves - including a last rule that blocks everything else.
const FIREWALL_START_RULES = [
  { action: "allow", service: "any", from: "anywhere" }
];

// Does this rule catch this connection? Its service must match (or be "any service"), and the place
// the connection comes from must be inside the place the rule covers.
function firewallMatches(rule, connection) {
  const place = FIREWALL_PLACES.find(function (entry) {
    return entry.id === rule.from;
  });
  return (rule.service === "any" || rule.service === connection.service) && place.covers.includes(connection.from);
}

// The firewall checks rules from the top and stops at the first one that matches.
// Gives back that rule's position (counting from 0), or -1 when no rule matches.
function firewallDecidingRule(rules, connection) {
  return rules.findIndex(function (rule) {
    return firewallMatches(rule, connection);
  });
}

// Does this rule block everything (any service, from anywhere)? As the last rule, that is deny by default.
function firewallBlocksEverything(rule) {
  return rule.action === "block" && rule.service === "any" && rule.from === "anywhere";
}

// What happens to one connection with these rules, whether that's what the mission wants, and why.
function firewallVerdict(rules, connection) {
  const index = firewallDecidingRule(rules, connection);
  // When no rule matches, this firewall lets the connection through, as many do straight out of the box.
  const allowed = index === -1 || rules[index].action === "allow";
  const correct = allowed === connection.shouldPass;
  const ruleName = "Rule " + (index + 1);
  const outcome = index === -1 ? "Allowed – no rule matched" : (allowed ? "Allowed" : "Blocked") + " by " + ruleName;

  let reason;
  if (correct) {
    if (index !== -1 && firewallBlocksEverything(rules[index])) {
      reason = ruleName + " blocks everything the rules above it don't allow – that's deny by default. " + connection.why;
    } else if (index === -1) {
      reason = connection.why + " No rule matches it, so the firewall lets it through.";
    } else {
      reason = connection.why;
    }
  } else {
    // Would a rule further down have got it right? Then the order is the problem, not the rules.
    const better = index === -1 ? -1 : rules.findIndex(function (rule, position) {
      return position > index && firewallMatches(rule, connection) && (rule.action === "allow") === connection.shouldPass;
    });
    if (better !== -1) {
      reason = "Rule " + (better + 1) + " would " + (connection.shouldPass ? "let it through" : "block it") +
        ", but the firewall stops at the first rule that matches – " + ruleName + " – so the order matters.";
    } else if (connection.shouldPass) {
      reason = connection.why + " " + ruleName + " blocks it. It needs a rule above that one that lets it in.";
    } else if (index === -1) {
      reason = connection.why + " No rule matches it, so the firewall lets it through. Add a last rule that blocks everything else – that's deny by default.";
    } else {
      reason = connection.why + " " + ruleName + " lets it in – make that rule narrower, or block this first.";
    }
  }
  return { allowed: allowed, correct: correct, outcome: outcome, reason: reason };
}

LABS.push({
  id: "firewall-rule-builder",
  icon: "🧱",
  scene: "rules",
  title: "Firewall Rule Builder",
  summary: "Set a school server's firewall rules, then test them with made-up traffic.",
  intro: "A firewall checks every connection against its list of rules, from the top, and the first rule that matches decides. You look after the firewall in front of Northfield School's web server – set its rules, then test them.",

  setup: function (container) {
    // Small helpers to build the page.
    function part(heading) {
      const section = document.createElement("section");
      section.className = "lab-part";
      const title = document.createElement("h3");
      title.textContent = heading;
      section.appendChild(title);
      return section;
    }
    function paragraph(text, className) {
      const p = document.createElement("p");
      if (className) {
        p.className = className;
      }
      p.textContent = text;
      return p;
    }
    function button(text, className) {
      const element = document.createElement("button");
      element.type = "button";
      if (className) {
        element.className = className;
      }
      element.textContent = text;
      return element;
    }

    // Screen readers hear what a button did (a rule moved, added or removed) through this hidden message.
    const announcer = document.createElement("p");
    announcer.className = "visually-hidden";
    announcer.setAttribute("aria-live", "polite");

    // ---- 1. Your mission ----
    const missionPart = part("1. Your mission");
    const goals = document.createElement("ul");
    goals.className = "firewall-goals";
    for (const goal of [
      "anyone can visit the school website",
      "only the IT room can use remote login",
      "everything else is kept out – including the database."
    ]) {
      const item = document.createElement("li");
      item.textContent = goal;
      goals.appendChild(item);
    }
    missionPart.append(
      paragraph("Set the rules so that:"),
      goals,
      paragraph("The server runs three services, each behind its own numbered door (port): the website (HTTPS, port 443), remote login (SSH, port 22) and the database (port 3306).", "small lab-tip"),
      paragraph("The firewall checks rules from the top and stops at the first one that matches. If no rule matches, this firewall lets the connection through.", "small lab-tip"));

    // ---- 2. Your rules ----
    // The rules are the lab's only state. Each is a copy, so editing never changes the starting rules.
    let rules = FIREWALL_START_RULES.map(function (rule) {
      return Object.assign({}, rule);
    });

    const rulesPart = part("2. Your rules");
    const ruleList = document.createElement("ol");
    ruleList.className = "firewall-rules";
    const addButton = button("Add rule", "button-link secondary");
    const addRow = document.createElement("div");
    addRow.className = "button-row";
    addRow.appendChild(addButton);
    rulesPart.append(
      paragraph("This is the only rule the server has now – something's wrong with it. Test it to find out what, then fix it and add the rules you need."),
      ruleList, addRow, paragraph("This firewall holds up to " + FIREWALL_MAX_RULES + " rules.", "small lab-tip"));

    // One drop-down list for a rule: its hidden label names the rule, e.g. "Rule 2 action".
    function choiceList(ruleNumber, field, choices, rule) {
      const label = document.createElement("label");
      label.className = "firewall-field";
      const name = document.createElement("span");
      name.className = "visually-hidden";
      name.textContent = "Rule " + ruleNumber + " " + field;
      const select = document.createElement("select");
      select.className = "lab-select";
      for (const choice of choices) {
        const option = document.createElement("option");
        option.value = choice.id;
        option.textContent = choice.name;
        select.appendChild(option);
      }
      select.value = rule[field]; // field is "action", "service" or "from", the rule's own names
      select.addEventListener("change", function () {
        rule[field] = select.value;
        clearResults(); // old results would describe the rules before this change
      });
      label.append(name, select);
      return label;
    }

    // Redraws every rule. focus says which control to put keyboard focus back on
    // afterwards: { index, kind } where kind is "action" (the rule's first list), "up", "down" or "remove".
    function drawRules(focus) {
      ruleList.replaceChildren();
      rules.forEach(function (rule, index) {
        const number = index + 1;
        const row = document.createElement("li");
        row.className = "firewall-rule";
        const label = document.createElement("span");
        label.className = "firewall-number";
        label.textContent = "Rule " + number;

        const buttons = document.createElement("div");
        buttons.className = "firewall-buttons";
        const up = button("↑", "move-button");
        up.dataset.kind = "up";
        up.setAttribute("aria-label", "Move rule " + number + " up");
        up.disabled = index === 0;
        up.addEventListener("click", function () {
          move(index, -1, "up");
        });
        const down = button("↓", "move-button");
        down.dataset.kind = "down";
        down.setAttribute("aria-label", "Move rule " + number + " down");
        down.disabled = index === rules.length - 1;
        down.addEventListener("click", function () {
          move(index, 1, "down");
        });
        const remove = button("✕", "move-button");
        remove.dataset.kind = "remove";
        remove.setAttribute("aria-label", "Remove rule " + number);
        remove.addEventListener("click", function () {
          removeRule(index);
        });
        buttons.append(up, down, remove);

        row.append(
          label,
          choiceList(number, "action", FIREWALL_ACTIONS, rule),
          choiceList(number, "service", FIREWALL_SERVICES, rule),
          choiceList(number, "from", FIREWALL_PLACES, rule),
          buttons);
        ruleList.appendChild(row);
      });

      addButton.disabled = rules.length >= FIREWALL_MAX_RULES;

      if (focus) {
        const row = ruleList.children[focus.index];
        let target = focus.kind === "action" ? row.querySelector("select") : row.querySelector("[data-kind='" + focus.kind + "']");
        if (target.disabled) {
          // A rule moved to the top or bottom can't go further, so focus its other arrow instead.
          target = row.querySelector("[data-kind='" + (focus.kind === "up" ? "down" : "up") + "']");
        }
        if (target.disabled) {
          target = row.querySelector("select"); // the only rule: both arrows are off
        }
        target.focus();
      }
    }

    function rulesLeftText() {
      return rules.length === 1 ? "1 rule left." : rules.length + " rules left.";
    }

    // Swaps a rule with the one above (direction -1) or below (+1).
    function move(index, direction, kind) {
      const other = index + direction;
      const moving = rules[index];
      rules[index] = rules[other];
      rules[other] = moving;
      drawRules({ index: other, kind: kind });
      clearResults();
      announcer.textContent = "Rule moved to position " + (other + 1) + ".";
    }

    function removeRule(index) {
      rules.splice(index, 1);
      if (rules.length > 0) {
        drawRules({ index: Math.min(index, rules.length - 1), kind: "action" });
      } else {
        drawRules();
        addButton.focus(); // no rules left: the next thing to do is add one
      }
      clearResults();
      announcer.textContent = "Rule removed. " + rulesLeftText();
    }

    // A new rule starts as the safest choice and goes at the bottom.
    addButton.addEventListener("click", function () {
      rules.push({ action: "block", service: "any", from: "anywhere" });
      drawRules({ index: rules.length - 1, kind: "action" });
      clearResults();
      announcer.textContent = "Rule " + rules.length + " added at the bottom.";
    });

    // ---- 3. Test your rules ----
    const testPart = part("3. Test your rules");
    const testButton = button("Test my rules");
    const resetButton = button("Reset", "button-link secondary");
    const testRow = document.createElement("div");
    testRow.className = "button-row";
    testRow.append(testButton, resetButton);

    // Only this one sentence is read out after a test, not all six results.
    const summary = paragraph("", "lab-summary");
    summary.setAttribute("aria-live", "polite");
    const success = paragraph("🛡️ All 6 handled correctly – the website is open, remote login is only for the IT room, and everything else is blocked. Server locked down!", "lab-success");
    success.hidden = true;
    const results = document.createElement("ol");
    results.className = "firewall-results";
    testPart.append(testRow, summary, success, results);

    function clearResults() {
      results.replaceChildren();
      summary.textContent = "";
      success.hidden = true;
    }

    // Sends every made-up connection through the rules and shows what happened to each one, and why.
    testButton.addEventListener("click", function () {
      results.replaceChildren();
      let handledRight = 0;
      for (const connection of FIREWALL_CONNECTIONS) {
        const verdict = firewallVerdict(rules, connection);
        if (verdict.correct) {
          handledRight += 1;
        }
        const item = document.createElement("li");
        item.className = "firewall-result " + (verdict.correct ? "firewall-right" : "firewall-wrong");
        // ✓ and ✗ are pictures of the words after them, so screen readers skip them.
        const outcome = paragraph("", "firewall-outcome");
        const symbol = document.createElement("span");
        symbol.setAttribute("aria-hidden", "true");
        symbol.textContent = verdict.correct ? "✓ " : "✗ ";
        outcome.append(symbol, verdict.outcome + (verdict.correct ? " – just right" : " – not what the mission wants"));
        item.append(paragraph(connection.who, "firewall-who"), outcome, paragraph(verdict.reason, "small"));
        results.appendChild(item);
      }
      summary.textContent = handledRight + " of " + FIREWALL_CONNECTIONS.length + " handled correctly.";
      success.hidden = handledRight !== FIREWALL_CONNECTIONS.length;
    });

    resetButton.addEventListener("click", function () {
      rules = FIREWALL_START_RULES.map(function (rule) {
        return Object.assign({}, rule);
      });
      drawRules();
      clearResults();
      announcer.textContent = "Rules reset to the start.";
    });

    container.append(missionPart, rulesPart, testPart, announcer);
    drawRules();
  }
});
