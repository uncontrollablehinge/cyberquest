// The "Firewall Rule Builder" lab. Students look after the firewall in front of Northfield School's web
// server: they set its rules, then send six made-up connections through. The test plays one connection at a
// time (in at most 15 seconds): a packet leaves where the connection starts and travels to the firewall, each
// of the student's rules it reaches lights up as "no match" or "match", and the packet goes on to the server
// or is stopped. Then they see what happened to each connection and how each rule did, and
// why. It teaches that the first matching rule wins, to open only what's needed, and to block everything else
// by default. Students only choose from lists; nothing is typed, sent or saved.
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

// The six made-up connections the test sends. short names each one inside a sentence;
// shouldPass says what the mission wants; why says why, in plain words.
const FIREWALL_CONNECTIONS = [
  {
    who: "A visitor on the internet opens the school website",
    short: "the visitor's website visit",
    service: "website", from: "internet", shouldPass: true,
    why: "Anyone should be able to visit the school website."
  },
  {
    who: "A teacher on the school network opens the school website",
    short: "the teacher's website visit",
    service: "website", from: "school", shouldPass: true,
    why: "People at school need the website too."
  },
  {
    who: "IT staff in the IT room log in remotely to look after the server",
    short: "IT room remote login",
    service: "remote", from: "itroom", shouldPass: true,
    why: "The IT team needs remote login to look after the server."
  },
  {
    who: "A laptop elsewhere on the school network tries remote login",
    short: "remote login from another school laptop",
    service: "remote", from: "school", shouldPass: false,
    why: "Only the IT room needs remote login – any other computer at school could be borrowed or have malware on it."
  },
  {
    who: "Someone on the internet tries remote login",
    short: "remote login from the internet",
    service: "remote", from: "internet", shouldPass: false,
    why: "People online try remote login doors all day, guessing passwords – so it should stay shut to the internet."
  },
  {
    who: "Someone on the internet tries to reach the database",
    short: "the database from the internet",
    service: "database", from: "internet", shouldPass: false,
    why: "The database holds students' records and only the website on the server itself needs it, so nobody outside should reach it."
  }
];

// The rules the lab starts with (and Reset brings back): just one, and it lets everything in.
// Students change it and add the rest themselves - including a last rule that blocks everything else.
const FIREWALL_START_RULES = [
  { action: "allow", service: "any", from: "anywhere" }
];

// Where connections come from, top to bottom in the test's picture of the network.
const FIREWALL_SOURCES = [
  { id: "internet", name: "🌐 Internet" },
  { id: "school", name: "🏫 School network" },
  { id: "itroom", name: "🛠️ IT room" }
];

// How long each part of a test turn takes, in seconds. If a whole run would take longer than
// FIREWALL_MAX_RUN, every part is shortened by the same amount, so the pace stays even.
const FIREWALL_TRAVEL = 0.5; // for the packet to reach the firewall
const FIREWALL_STEP = 0.35;  // to check one rule, long enough to see its "no match"
const FIREWALL_ON = 0.4;     // to reach the server, or be stopped
const FIREWALL_PAUSE = 0.8;  // to read the outcome ("Kept out by Rule 3") before the next connection
const FIREWALL_MAX_RUN = 15; // the longest a whole run may take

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

// Joins words the way we write them: "a", "a and b", "a, b and c".
function firewallList(items) {
  if (items.length <= 1) {
    return items.join("");
  }
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

// A rule written out, e.g. "Allow · website · from anywhere".
function firewallRuleText(rule) {
  function name(list, id) {
    return list.find(function (entry) {
      return entry.id === id;
    }).name;
  }
  return name(FIREWALL_ACTIONS, rule.action) + " · " + name(FIREWALL_SERVICES, rule.service) + " · " + name(FIREWALL_PLACES, rule.from);
}

// When each connection's turn starts, how many rules it checks and when it's decided, in seconds from
// pressing Test. One connection at a time, and never more than FIREWALL_MAX_RUN seconds in all.
function firewallTimeline(rules) {
  const turns = FIREWALL_CONNECTIONS.map(function (connection) {
    const deciding = firewallDecidingRule(rules, connection);
    // It checks rules from the top and stops at the first match - or checks them all if none matches.
    return { connection: connection, deciding: deciding, checked: deciding === -1 ? rules.length : deciding + 1 };
  });
  // How long the run would take at normal speed, and how much to speed it up so it fits.
  const natural = turns.reduce(function (total, turn) {
    return total + FIREWALL_TRAVEL + turn.checked * FIREWALL_STEP + FIREWALL_ON + FIREWALL_PAUSE;
  }, 0);
  const scale = Math.min(1, FIREWALL_MAX_RUN / natural);
  let time = 0;
  for (const turn of turns) {
    turn.step = FIREWALL_STEP * scale;
    turn.start = time; // the packet leaves where the connection starts
    turn.atWall = time + FIREWALL_TRAVEL * scale; // it reaches the firewall, and the rules are checked
    turn.decide = turn.atWall + turn.checked * turn.step; // when the last rule it checks lights up
    turn.arrive = turn.decide + FIREWALL_ON * scale; // when it reaches the server, or is stopped
    turn.end = turn.arrive + FIREWALL_PAUSE * scale;
    time = turn.end;
  }
  return turns;
}

// How each rule did in the test: "worked", "failed" or "unused", with a sentence saying why, plus a line
// for the connections no rule matched (null when every connection matched one).
function firewallRuleReport(rules) {
  const deciding = FIREWALL_CONNECTIONS.map(function (connection) {
    return firewallDecidingRule(rules, connection);
  });
  function names(connections) {
    return firewallList(connections.map(function (connection) {
      return connection.short;
    }));
  }
  // Would moving one rule up, to sit just above another, keep everything that is right now still right?
  function moveKeepsRight(from, to) {
    const moved = rules.slice();
    moved.splice(to, 0, moved.splice(from, 1)[0]);
    return FIREWALL_CONNECTIONS.every(function (connection) {
      return !firewallVerdict(rules, connection).correct || firewallVerdict(moved, connection).correct;
    });
  }

  const report = rules.map(function (rule, index) {
    const title = "Rule " + (index + 1) + " (" + firewallRuleText(rule) + ")";
    // Each connection is decided by one rule only: the first that matches it.
    const decided = FIREWALL_CONNECTIONS.filter(function (connection, position) {
      return deciding[position] === index;
    });
    if (decided.length === 0) {
      // Which rules above caught the connections this one would have matched? (If it matched one that
      // nothing above caught, it would have decided it - so every connection it matches was caught above.)
      const above = [];
      FIREWALL_CONNECTIONS.forEach(function (connection, position) {
        if (firewallMatches(rule, connection) && !above.includes(deciding[position])) {
          above.push(deciding[position]);
        }
      });
      above.sort(function (a, b) {
        return a - b;
      });
      const catchers = firewallList(above.map(function (position) {
        return String(position + 1);
      }));
      return {
        status: "unused",
        text: title + (above.length === 0
          ? " was never used: none of the 6 test connections match it."
          : " was never used: " + (above.length === 1 ? "Rule " + catchers + " above it already catches" : "Rules " + catchers + " above it already catch") +
            " every test connection it would match, so it never gets a turn.")
      };
    }

    const allows = rule.action === "allow";
    const wrong = decided.filter(function (connection) {
      return !firewallVerdict(rules, connection).correct;
    });
    if (wrong.length === 0) {
      return { status: "worked", text: title + " worked: it " + (allows ? "let in " : "kept out ") + names(decided) + ", as the mission wants." };
    }

    let text = title + " failed: it " + (allows
      ? "let in " + names(wrong) + ", which the mission wants kept out."
      : "kept out " + names(wrong) + ", which should get in.");
    // Would a rule further down have got some of them right? Then the order is the problem.
    const fixedBy = rules.map(function () {
      return [];
    });
    const unfixed = [];
    for (const connection of wrong) {
      const better = rules.findIndex(function (other, position) {
        return position > index && firewallMatches(other, connection) && (other.action === "allow") === connection.shouldPass;
      });
      if (better === -1) {
        unfixed.push(connection);
      } else {
        fixedBy[better].push(connection);
      }
    }
    fixedBy.forEach(function (fixed, better) {
      if (fixed.length === 0) {
        return;
      }
      // "them" when it fixes every one named above; otherwise say which.
      const which = fixed.length === wrong.length ? (fixed.length === 1 ? "it" : "them") : names(fixed);
      text += " Rule " + (better + 1) + " below would " + (allows ? "keep " + which + " out" : "let " + which + " in") +
        ", but the firewall stops at the first rule that matches";
      if (moveKeepsRight(better, index)) {
        text += " – move Rule " + (better + 1) + " above this one.";
      } else {
        // Moving it up would spoil something that's right now, so the fix is a narrower rule here instead.
        unfixed.push.apply(unfixed, fixed);
        text += ", and moving Rule " + (better + 1) + " up would also change connections that are right now.";
      }
    });
    if (unfixed.length > 0) {
      text += allows
        ? " Make this rule narrower, or put a rule above it that blocks " + (unfixed.length === wrong.length ? (unfixed.length === 1 ? "that" : "those") : names(unfixed)) + "."
        : " Add a rule above it that lets " + names(unfixed) + " in.";
    }
    return { status: "failed", text: text };
  });

  // Connections no rule matched are let in by this firewall.
  const fell = FIREWALL_CONNECTIONS.filter(function (connection, position) {
    return deciding[position] === -1;
  });
  let noMatch = null;
  if (fell.length > 0) {
    const shouldBeOut = fell.filter(function (connection) {
      return !connection.shouldPass;
    });
    const them = fell.length === 1 ? "it" : "them";
    noMatch = shouldBeOut.length > 0
      ? {
        correct: false,
        text: "No rule matched " + fell.length + (fell.length === 1 ? " connection" : " connections") + ", so the firewall let " + them +
          " in – but " + names(shouldBeOut) + " should be kept out. Add a last rule that blocks everything (Block · any service · from anywhere): that's deny by default."
      }
      : {
        correct: true,
        text: "No rule matched " + names(fell) + ", so the firewall let " + them + " in, as the mission wants. A last rule that blocks everything would still be safer: that's deny by default."
      };
  }
  return { rules: report, noMatch: noMatch };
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
    // Everything a test shows under the buttons. It is built again on every test and emptied by any change.
    const output = document.createElement("div");
    output.className = "firewall-output";
    testPart.append(testRow, output);

    // While a test plays, a card and a picture of the network sit above the rules, with Skip next to the card.
    const skipButton = button("Skip to results", "button-link secondary");
    // Buttons have their own display rule, which would beat hidden, so Skip is hidden by this plain box.
    const skipBox = document.createElement("span");
    skipBox.appendChild(skipButton);
    skipBox.hidden = true;
    let runHead = null;

    // Says when an element shows, and for how long, in seconds from pressing Test. CSS reads these.
    function timed(element, at, length) {
      element.style.setProperty("--at", at + "s");
      if (length !== undefined) {
        element.style.setProperty("--for", length + "s");
      }
    }

    // Something that shows only for a moment of the run, like a rule's "no match".
    function moment(tag, className, text, at, length) {
      const element = document.createElement(tag);
      element.className = "firewall-moment " + className;
      element.textContent = text;
      timed(element, at, length);
      return element;
    }

    // Takes the run off the rules. (Changing a list doesn't redraw the rules, so the marks are removed here.)
    function clearRun() {
      if (runHead) {
        runHead.remove();
        runHead = null;
      }
      for (const extra of ruleList.querySelectorAll(".firewall-run-marks, .firewall-glow")) {
        extra.remove();
      }
      rulesPart.classList.remove("firewall-skip");
      skipBox.hidden = true;
    }

    function clearResults() {
      clearRun();
      output.replaceChildren();
      output.classList.remove("firewall-skip");
    }

    // The network for the test: where connections come from, the firewall and the server. Each connection's
    // packet leaves its starting place, travels to the firewall, waits while the rules are checked, then
    // goes on to the server or is stopped there with a 🚫.
    function drawNetwork(timeline) {
      const net = document.createElement("div");
      net.className = "firewall-net";

      const sources = document.createElement("div");
      sources.className = "firewall-net-sources";
      for (const source of FIREWALL_SOURCES) {
        const place = document.createElement("span");
        place.className = "firewall-net-source";
        place.textContent = source.name;
        for (const turn of timeline) {
          if (turn.connection.from === source.id) {
            place.appendChild(moment("span", "firewall-glow firewall-glow-source", "", turn.start, turn.end - turn.start));
          }
        }
        sources.appendChild(place);
      }

      // The packets travel across this lane; the firewall stands in its middle.
      const lane = document.createElement("div");
      lane.className = "firewall-net-lane";
      const wall = document.createElement("span");
      wall.className = "firewall-net-wall";
      const wallName = document.createElement("span");
      wallName.className = "firewall-net-name";
      wallName.textContent = "🧱 Firewall";
      wall.appendChild(wallName);
      lane.appendChild(wall);

      const server = document.createElement("span");
      server.className = "firewall-net-server";
      server.textContent = "🖥️ Server";

      for (const turn of timeline) {
        const letIn = turn.deciding === -1 || rules[turn.deciding].action === "allow";
        const row = FIREWALL_SOURCES.findIndex(function (source) {
          return source.id === turn.connection.from;
        });
        // The firewall flashes green or red as it decides, and the server lights up when a packet arrives.
        wall.appendChild(moment("span", "firewall-net-flash firewall-net-" + (letIn ? "allow" : "block"), "", turn.decide, turn.end - turn.decide));
        if (letIn) {
          server.appendChild(moment("span", "firewall-glow firewall-glow-allow", "", turn.arrive, turn.end - turn.arrive));
        }

        // A packet is three boxes inside each other, each as wide as the lane, so moving one by 50% of its
        // own width moves it half-way across: the outer box shows it for its turn, the middle one carries it
        // to the firewall, and the inner one carries it on to the server (up or down to the server's row)
        // or bounces it back a little.
        const packet = moment("span", "firewall-packet", "", turn.start, turn.end - turn.start);
        packet.style.setProperty("--row", row);
        const toWall = document.createElement("span");
        toWall.className = "firewall-packet-go";
        timed(toWall, turn.start, turn.atWall - turn.start);
        const onward = document.createElement("span");
        onward.className = letIn ? "firewall-packet-on" : "firewall-packet-back";
        onward.style.setProperty("--rows", 1 - row); // the server is level with the middle row
        timed(onward, turn.decide, turn.arrive - turn.decide);
        const chip = document.createElement("span");
        chip.className = "firewall-packet-chip";
        const service = FIREWALL_SERVICES.find(function (entry) {
          return entry.id === turn.connection.service;
        });
        chip.textContent = "📨 " + service.name;
        if (!letIn) {
          const stop = document.createElement("span");
          stop.className = "firewall-reveal";
          stop.textContent = " 🚫";
          timed(stop, turn.decide);
          chip.appendChild(stop);
        }
        onward.appendChild(chip);
        toWall.appendChild(onward);
        packet.appendChild(toWall);
        lane.appendChild(packet);
      }

      net.append(sources, lane, server);
      return net;
    }

    // Plays the test: a card for each connection in turn, the network picture with its packet, a glow and a
    // mark on each of the student's rules it reaches, and what happened. All of it is a picture of the results
    // below, so screen readers skip it.
    function showRun(timeline) {
      const finish = timeline[timeline.length - 1].end;

      const cards = document.createElement("div");
      cards.className = "firewall-run-cards";
      cards.setAttribute("aria-hidden", "true");
      timeline.forEach(function (turn, index) {
        cards.appendChild(moment("p", "firewall-run-card", "Test " + (index + 1) + " of " + timeline.length + ": " + turn.connection.who,
          turn.start, turn.end - turn.start));
      });
      const finished = paragraph("Test finished – your results are below.", "firewall-run-card firewall-reveal");
      timed(finished, finish);
      finished.addEventListener("animationend", function () {
        skipBox.hidden = true; // nothing left to skip
      });
      cards.appendChild(finished);
      const top = document.createElement("div");
      top.className = "firewall-run-top";
      top.append(cards, skipBox);

      // What happened to each packet, under the picture.
      const outcomes = document.createElement("div");
      outcomes.className = "firewall-run-outcomes";
      for (const turn of timeline) {
        const letIn = turn.deciding === -1 || rules[turn.deciding].action === "allow";
        const word = !letIn ? "🚫 Kept out by Rule " + (turn.deciding + 1) : turn.deciding === -1 ? "➜ Let in – no rule matched" : "➜ Let in by Rule " + (turn.deciding + 1);
        outcomes.appendChild(moment("span", "firewall-mark firewall-mark-" + (letIn ? "allow" : "block"), word, turn.arrive, turn.end - turn.arrive));
      }

      const picture = document.createElement("div");
      picture.className = "firewall-run-picture";
      picture.setAttribute("aria-hidden", "true");
      picture.append(drawNetwork(timeline), outcomes);

      runHead = document.createElement("div");
      runHead.className = "firewall-run-head";
      runHead.append(top, picture);
      skipBox.hidden = false;
      rulesPart.insertBefore(runHead, ruleList);

      Array.from(ruleList.children).forEach(function (row, index) {
        const marks = document.createElement("span");
        marks.className = "firewall-run-marks";
        marks.setAttribute("aria-hidden", "true");
        for (const turn of timeline) {
          if (index < turn.checked) {
            const at = turn.atWall + (index + 1) * turn.step;
            const kind = index !== turn.deciding ? "miss" : rules[index].action;
            const word = kind === "miss" ? "✗ no match" : kind === "allow" ? "✓ Allow" : "✓ Block";
            marks.appendChild(moment("span", "firewall-mark firewall-mark-" + kind, word, at, turn.end - at));
            const glow = moment("span", "firewall-glow firewall-glow-" + kind, "", at, turn.end - at);
            glow.setAttribute("aria-hidden", "true");
            row.appendChild(glow);
          }
        }
        row.querySelector(".firewall-number").appendChild(marks);
      });

      // Bring the picture into view if it isn't, so the student can watch.
      const shown = runHead.getBoundingClientRect();
      if (shown.top < 0 || shown.bottom > window.innerHeight) {
        rulesPart.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    function heading(text, at) {
      const title = document.createElement("h4");
      title.className = "firewall-reveal";
      title.textContent = text;
      timed(title, at);
      return title;
    }

    // Sends every made-up connection through the rules. Everything is worked out and put on the page now
    // (and the score read out); CSS shows each part when the run gets to it.
    testButton.addEventListener("click", function () {
      clearResults();
      const timeline = firewallTimeline(rules);
      const finish = timeline[timeline.length - 1].end;
      // With less motion there's nothing to watch, so the run isn't shown and everything appears at once.
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // What happened to each connection, and why - each shown as its turn ends.
      const results = document.createElement("ol");
      results.className = "firewall-results";
      let handledRight = 0;
      for (const turn of timeline) {
        const connection = turn.connection;
        const verdict = firewallVerdict(rules, connection);
        if (verdict.correct) {
          handledRight += 1;
        }
        const item = document.createElement("li");
        item.className = "firewall-result firewall-reveal " + (verdict.correct ? "firewall-right" : "firewall-wrong");
        timed(item, turn.end);
        // ✓ and ✗ are pictures of the words after them, so screen readers skip them.
        const outcome = paragraph("", "firewall-outcome");
        const symbol = document.createElement("span");
        symbol.setAttribute("aria-hidden", "true");
        symbol.textContent = verdict.correct ? "✓ " : "✗ ";
        outcome.append(symbol, verdict.outcome + (verdict.correct ? " – just right" : " – not what the mission wants"));
        item.append(paragraph(connection.who, "firewall-who"), outcome, paragraph(verdict.reason, "small"));
        results.appendChild(item);
      }

      const score = paragraph(handledRight + " of " + FIREWALL_CONNECTIONS.length + " handled correctly.", "lab-summary firewall-reveal");
      timed(score, finish);
      output.appendChild(score);
      if (handledRight === FIREWALL_CONNECTIONS.length) {
        const success = paragraph("🛡️ All 6 handled correctly – the website is open, remote login is only for the IT room, and everything else is blocked. Server locked down!", "lab-success firewall-reveal");
        timed(success, finish);
        output.appendChild(success);
      }

      // How each rule did: ✓ worked, ✗ failed, – never used. The symbols are pictures of the words.
      const report = firewallRuleReport(rules);
      const reportList = document.createElement("ol");
      reportList.className = "firewall-report firewall-reveal";
      timed(reportList, finish);
      const lines = report.rules.slice();
      if (report.noMatch) {
        lines.push({ status: report.noMatch.correct ? "worked" : "failed", text: report.noMatch.text });
      }
      for (const line of lines) {
        const item = document.createElement("li");
        item.className = "firewall-report-item firewall-report-" + line.status;
        const symbol = document.createElement("span");
        symbol.setAttribute("aria-hidden", "true");
        symbol.textContent = line.status === "worked" ? "✓ " : line.status === "failed" ? "✗ " : "– ";
        item.append(symbol, line.text);
        reportList.appendChild(item);
      }

      output.append(heading("How each rule did", finish), reportList, heading("Each test connection", timeline[0].end), results);
      announcer.textContent = handledRight + " of " + FIREWALL_CONNECTIONS.length + " handled correctly. Your results and how each rule did are below.";
      if (!still) {
        showRun(timeline);
      }
    });

    // Shows the end of the test at once: switching the animations off leaves everything where it ends.
    skipButton.addEventListener("click", function () {
      rulesPart.classList.add("firewall-skip");
      output.classList.add("firewall-skip");
      skipBox.hidden = true;
      testButton.focus(); // the pressed button has gone; Test is just above the results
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
