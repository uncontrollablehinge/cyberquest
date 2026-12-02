// The "Firewall Rule Builder" lab, drawn as a map of the network: where connections come from, the firewall
// holding the student's rules (and a fixed last line saying what happens when no rule matches), and the
// server's numbered doors. Students set the rules, then send six made-up connections through. The test plays
// on the map, one connection at a time (in at most 15 seconds): a packet leaves where the connection starts
// and travels to the firewall, each of the student's rules it reaches lights up as "no match" or "match", and
// a packet goes on to the right door or is stopped. Then the mission's goals tick or cross, each rule gets a
// line saying how it did and why, and a table shows what happened to each connection. It teaches that the first matching rule wins, to open only what's needed, and to block everything else
// by default. Students only choose from lists; nothing is typed, sent or saved.
// See js/labs.js for what each field means and how to add a new lab.

const FIREWALL_MAX_RULES = 6;

const FIREWALL_ACTIONS = [
  { id: "allow", name: "Allow" },
  { id: "block", name: "Block" }
];

// The services on the server, each behind its own numbered door (port), as in Guard the Network.
// The map draws a door for each one with a port, top to bottom in this order.
const FIREWALL_SERVICES = [
  { id: "any", name: "any service" },
  { id: "website", name: "website", port: 443 },
  { id: "remote", name: "remote login", port: 22 },
  { id: "database", name: "database", port: 3306 }
];

// The mission's goals. Each test connection checks one of them (its goal is the place in this list).
const FIREWALL_GOALS = [
  "Anyone can visit the school website",
  "Only the IT room can use remote login",
  "Everything else is kept out – including the database"
];

// Where a rule applies. Places nest: the IT room is part of the school network, and both are part of
// "anywhere" - so covers lists every place a connection can come from that the rule catches.
const FIREWALL_PLACES = [
  { id: "anywhere", name: "from anywhere", covers: ["internet", "school", "itroom"] },
  { id: "school", name: "from the school network", covers: ["school", "itroom"] },
  { id: "itroom", name: "from the IT room", covers: ["itroom"] }
];

// The six made-up connections the test sends. short names each one inside a sentence;
// shouldPass says what the mission wants; why says why, in plain words; goal is the goal it checks.
const FIREWALL_CONNECTIONS = [
  {
    who: "A visitor on the internet opens the school website",
    short: "the visitor's website visit",
    service: "website", from: "internet", shouldPass: true, goal: 0,
    why: "Anyone should be able to visit the school website."
  },
  {
    who: "A teacher on the school network opens the school website",
    short: "the teacher's website visit",
    service: "website", from: "school", shouldPass: true, goal: 0,
    why: "People at school need the website too."
  },
  {
    who: "IT staff in the IT room log in remotely to look after the server",
    short: "IT room remote login",
    service: "remote", from: "itroom", shouldPass: true, goal: 1,
    why: "The IT team needs remote login to look after the server."
  },
  {
    who: "A laptop elsewhere on the school network tries remote login",
    short: "remote login from another school laptop",
    service: "remote", from: "school", shouldPass: false, goal: 1,
    why: "Only the IT room needs remote login – any other computer at school could be borrowed or have malware on it."
  },
  {
    who: "Someone on the internet tries remote login",
    short: "remote login from the internet",
    service: "remote", from: "internet", shouldPass: false, goal: 1,
    why: "People online try remote login doors all day, guessing passwords – so it should stay shut to the internet."
  },
  {
    who: "Someone on the internet tries to reach the database",
    short: "the database from the internet",
    service: "database", from: "internet", shouldPass: false, goal: 2,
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
  icon: "brick-wall",
  scene: "rules",
  title: "Firewall Rule Builder",
  summary: "Set a school server's firewall rules, then test them with made-up traffic.",
  intro: "You look after the firewall in front of Northfield School's web server. Set its rules so the server is open only where it should be, then test them with made-up connections.",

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
    function span(text, className) {
      const element = document.createElement("span");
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

    // Everything the lab shows sits in this box, so Skip can switch every animation off in one go.
    const lab = document.createElement("div");
    lab.className = "firewall-lab";

    // ---- The mission: three goals that tick or cross after a test ----
    const missionPart = part("Your mission");
    missionPart.classList.add("firewall-mission");
    const goals = document.createElement("ul");
    goals.className = "firewall-goals";
    const goalItems = FIREWALL_GOALS.map(function (goal) {
      const item = document.createElement("li");
      const box = span("☐", "firewall-goal-box");
      box.setAttribute("aria-hidden", "true");
      item.append(box, goal);
      goals.appendChild(item);
      return item;
    });
    const missionResult = document.createElement("div"); // filled after a test
    missionResult.className = "firewall-mission-result";
    missionPart.append(
      paragraph("Set the rules so that:"),
      goals,
      paragraph("The firewall starts with just one rule – something's wrong with it. Test it to find out what, then fix it and add the rules you need.", "small lab-tip"),
      missionResult);

    // ---- The map: where connections come from, the firewall with its rules, and the server's doors ----
    // The rules are the lab's only state. Each is a copy, so editing never changes the starting rules.
    let rules = FIREWALL_START_RULES.map(function (rule) {
      return Object.assign({}, rule);
    });

    // The places and the doors are a picture: the rules and the results say the same in words.
    const sources = document.createElement("div");
    sources.className = "firewall-map-sources";
    sources.setAttribute("aria-hidden", "true");
    sources.appendChild(span("From", "firewall-map-head"));
    const sourceNodes = FIREWALL_SOURCES.map(function (source) {
      const node = span(source.name, "firewall-map-node");
      sources.appendChild(node);
      return node;
    });

    // The services with a door on the server, top to bottom.
    const doorServices = FIREWALL_SERVICES.filter(function (service) {
      return service.port;
    });
    const server = document.createElement("div");
    server.className = "firewall-map-server";
    server.setAttribute("aria-hidden", "true");
    server.appendChild(span("🖥️ School server", "firewall-map-head"));
    const doors = doorServices.map(function (service) {
      const door = span("🚪 " + service.name + " ", "firewall-door");
      const port = document.createElement("b");
      port.textContent = ":" + service.port;
      door.appendChild(port);
      server.appendChild(door);
      return door;
    });

    // The packets travel through these two lanes, into the firewall and out of it to a door.
    const laneIn = document.createElement("div");
    laneIn.className = "firewall-lane";
    laneIn.setAttribute("aria-hidden", "true");
    const laneOut = document.createElement("div");
    laneOut.className = "firewall-lane";
    laneOut.setAttribute("aria-hidden", "true");

    // The firewall: its rules, the button to add one, and what happens when no rule matches.
    const firewall = document.createElement("section");
    firewall.className = "firewall-box";
    const firewallTitle = document.createElement("h3");
    const brick = document.createElement("span");
    brick.setAttribute("aria-hidden", "true"); // screen readers would say "brick"
    brick.textContent = "🧱 ";
    firewallTitle.append(brick, "Firewall");
    const ruleList = document.createElement("ol");
    ruleList.className = "firewall-rules";
    const addButton = button("Add rule", "button-link secondary");
    const addRow = document.createElement("div");
    addRow.className = "button-row";
    addRow.append(addButton, paragraph("It holds up to " + FIREWALL_MAX_RULES + " rules.", "small lab-tip"));
    // Not a rule you can change: it's what this firewall does when none of your rules match.
    const fallback = document.createElement("div");
    fallback.className = "firewall-default";
    fallback.append(span("No rule matched", ""), span("→ let through", ""));
    // Framed like a device: a header strip with its name and how it works, then a panel holding the rules.
    const firewallHead = document.createElement("div");
    firewallHead.className = "firewall-box-head";
    firewallHead.append(firewallTitle,
      paragraph("It checks your rules from the top, and the first one that matches decides.", "small lab-tip"));
    const firewallBody = document.createElement("div");
    firewallBody.className = "firewall-box-body";
    firewallBody.append(ruleList, addRow, fallback);
    firewall.append(firewallHead, firewallBody);

    const map = document.createElement("div");
    map.className = "firewall-map";
    map.append(sources, laneIn, firewall, laneOut, server);

    // One drop-down list for a rule: its hidden label names the rule, e.g. "Rule 2 action".
    function choiceList(ruleNumber, field, choices, rule) {
      const label = document.createElement("label");
      label.className = "firewall-field firewall-field-" + field; // e.g. firewall-field-action, so wide screens can place each list
      const name = span("Rule " + ruleNumber + " " + field, "visually-hidden");
      const select = document.createElement("select");
      select.className = "lab-select";
      for (const choice of choices) {
        const option = document.createElement("option");
        option.value = choice.id;
        option.textContent = choice.name + (choice.port ? " (port " + choice.port + ")" : "");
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
        const label = span("Rule " + number, "firewall-number");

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
          buttons,
          choiceList(number, "action", FIREWALL_ACTIONS, rule),
          choiceList(number, "service", FIREWALL_SERVICES, rule),
          choiceList(number, "from", FIREWALL_PLACES, rule));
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

    // ---- Testing ----
    const testButton = button("Test my rules");
    const resetButton = button("Reset", "button-link secondary");
    const testRow = document.createElement("div");
    testRow.className = "button-row";
    testRow.append(testButton, resetButton);
    const runSlot = document.createElement("div"); // the test's card and Skip go here, above the map
    runSlot.className = "firewall-run-slot";
    // Every connection's result, under the buttons. It is built again on every test and emptied by any change.
    const output = document.createElement("div");
    output.className = "firewall-output";

    const skipButton = button("Skip to results", "button-link secondary");
    // Buttons have their own display rule, which would beat hidden, so Skip is hidden by this plain box.
    const skipBox = document.createElement("span");
    skipBox.appendChild(skipButton);
    skipBox.hidden = true;
    let runHead = null;
    // The sound that says how the mission went ("clear" or "unsure"), waiting for the run to end. Null when none.
    let missionSound = null;

    // Plays the mission's sound once, as its result shows: at the end of the run, on Skip, or at once with no run.
    function playMission() {
      if (missionSound) {
        soundPlay(missionSound);
      }
      missionSound = null;
    }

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

    // Takes the run off the map and the rules. (Changing a list doesn't redraw the rules, so marks are removed here.)
    function clearRun() {
      if (runHead) {
        runHead.remove();
        runHead = null;
      }
      for (const extra of map.querySelectorAll(".firewall-run-marks, .firewall-glow, .firewall-packet")) {
        extra.remove();
      }
      lab.classList.remove("firewall-skip", "firewall-running");
      skipBox.hidden = true;
    }

    // Takes every result away, because they would describe rules that have changed.
    function clearResults() {
      clearRun();
      for (const extra of lab.querySelectorAll(".firewall-badge, .firewall-goal-result")) {
        extra.remove();
      }
      missionResult.replaceChildren();
      output.replaceChildren();
      missionSound = null; // the result it would announce has gone
    }

    // The packets for the test, on the map. Each connection's place lights up and its packet slides to the
    // firewall, waits while the rules are checked, then a packet goes on to the right door (which lights up)
    // or it stays stopped at the firewall with a 🚫. Lanes, places and doors share the same rows, so a packet
    // sits on its place's row (--row) and moves by whole rows (--rows) to its door.
    function drawPackets(timeline) {
      for (const turn of timeline) {
        const letIn = turn.deciding === -1 || rules[turn.deciding].action === "allow";
        const row = FIREWALL_SOURCES.findIndex(function (source) {
          return source.id === turn.connection.from;
        });
        const doorRow = doorServices.findIndex(function (service) {
          return service.id === turn.connection.service;
        });
        sourceNodes[row].appendChild(moment("span", "firewall-glow firewall-glow-source", "", turn.start, turn.end - turn.start));

        // Into the firewall: a box as wide as the lane slides by its own width, so the packet crosses the lane.
        const inward = moment("span", "firewall-packet", "", turn.start, (letIn ? turn.decide : turn.end) - turn.start);
        inward.style.setProperty("--row", row);
        const toWall = span("", "firewall-packet-go");
        timed(toWall, turn.start, turn.atWall - turn.start);
        const chip = span("📨", "firewall-packet-chip");
        if (!letIn) {
          const stop = span(" 🚫", "firewall-reveal");
          timed(stop, turn.decide);
          chip.appendChild(stop);
        }
        toWall.appendChild(chip);
        inward.appendChild(toWall);
        laneIn.appendChild(inward);

        if (letIn) {
          // Out of the firewall and on to the door of the service it asked for.
          const outward = moment("span", "firewall-packet", "", turn.decide, turn.end - turn.decide);
          outward.style.setProperty("--row", row);
          const toDoor = span("", "firewall-packet-on");
          toDoor.style.setProperty("--rows", doorRow - row);
          timed(toDoor, turn.decide, turn.arrive - turn.decide);
          toDoor.appendChild(span("📨", "firewall-packet-chip"));
          outward.appendChild(toDoor);
          laneOut.appendChild(outward);
          doors[doorRow].appendChild(moment("span", "firewall-glow firewall-glow-allow", "", turn.arrive, turn.end - turn.arrive));
        }
      }
    }

    // Plays the test: a card for each connection in turn above the map, the packets on the map, and a glow and a
    // mark on each of the student's rules it reaches. All of it is a picture of the results, so screen readers skip it.
    function showRun(timeline) {
      const finish = timeline[timeline.length - 1].end;

      const cards = document.createElement("div");
      cards.className = "firewall-run-cards";
      cards.setAttribute("aria-hidden", "true");
      timeline.forEach(function (turn, index) {
        cards.appendChild(moment("p", "firewall-run-card", "Test " + (index + 1) + " of " + timeline.length + ": " + turn.connection.who,
          turn.start, turn.end - turn.start));
      });
      const finished = paragraph("Test finished – your results are on the mission, your rules and below.", "firewall-run-card firewall-reveal");
      timed(finished, finish);
      finished.addEventListener("animationend", function () {
        skipBox.hidden = true; // nothing left to skip
        lab.classList.remove("firewall-running"); // the rules' badges can show now
        playMission(); // the mission's result fades in now, so its sound plays with it
      });
      cards.appendChild(finished);
      const top = document.createElement("div");
      top.className = "firewall-run-top";
      top.append(cards, skipBox);

      // What happened to each packet, one line per turn in the same place.
      const outcomes = document.createElement("div");
      outcomes.className = "firewall-run-outcomes";
      outcomes.setAttribute("aria-hidden", "true");
      for (const turn of timeline) {
        const letIn = turn.deciding === -1 || rules[turn.deciding].action === "allow";
        const word = !letIn ? "🚫 Kept out by Rule " + (turn.deciding + 1) : turn.deciding === -1 ? "➜ Let in – no rule matched" : "➜ Let in by Rule " + (turn.deciding + 1);
        outcomes.appendChild(moment("span", "firewall-mark firewall-mark-" + (letIn ? "allow" : "block"), word, turn.arrive, turn.end - turn.arrive));
      }

      runHead = document.createElement("div");
      runHead.className = "firewall-run-head";
      runHead.append(top, outcomes);
      skipBox.hidden = false;
      runSlot.appendChild(runHead);
      // While it plays, the rules' badges are kept out of the way, so the rules don't jump apart.
      lab.classList.add("firewall-running");
      drawPackets(timeline);

      Array.from(ruleList.children).forEach(function (row, index) {
        const marks = document.createElement("span");
        marks.className = "firewall-run-marks";
        marks.setAttribute("aria-hidden", "true");
        marks.dataset.step = timeline[0].step; // how far apart the marks come, so quick runs don't tick (see the sounds below)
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

      // Bring the run into view so the student can watch. While it plays, the card and Skip stick to the top of the
      // screen (CSS), so the lanes the packets travel along go in the middle of the space under them (on a short
      // landscape phone they start well below the card). If the lanes are taller than that space, their bottom row
      // lines up with the screen's bottom, so only the "From" heading hides under the card. On phones the map
      // stacks with no lanes, so the card is enough.
      const lanes = laneIn.getBoundingClientRect(); // no size when the lanes are hidden
      const cardHeight = runSlot.getBoundingClientRect().height;
      if (lanes.height > 0) {
        if (lanes.top < cardHeight || lanes.bottom > window.innerHeight) {
          const middle = (lanes.top + lanes.bottom) / 2 - (cardHeight + window.innerHeight) / 2;
          window.scrollBy({ top: Math.max(middle, lanes.bottom - window.innerHeight), behavior: "smooth" });
        }
      } else {
        const shown = runHead.getBoundingClientRect();
        if (shown.top < 0 || shown.bottom > window.innerHeight) {
          runHead.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    }

    // A result line on a rule (or on the "no rule matched" line): ✓ worked, ✗ failed or – never used.
    // The symbol is a picture of the words, so screen readers skip it. Like the mission's results (firewall-after),
    // it's kept out of the way while a test plays (it would leave a gap), and fades in when the run ends or on Skip.
    function badge(status, text) {
      const line = document.createElement("p");
      line.className = "firewall-badge firewall-after firewall-badge-" + status;
      const symbol = span(status === "worked" ? "✓ " : status === "failed" ? "✗ " : "– ", "");
      symbol.setAttribute("aria-hidden", "true");
      line.append(symbol, text);
      return line;
    }

    // Sends every made-up connection through the rules. Everything is worked out and put on the page now
    // (and the score read out); CSS shows each part when the run gets to it.
    testButton.addEventListener("click", function () {
      clearResults();
      const timeline = firewallTimeline(rules);
      // With less motion there's nothing to watch, so the run isn't shown and everything appears at once.
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Each connection's result, as a row of the table, shown as its turn ends. On phones CSS lays each row out as
      // a small card, with the column's name (data-label) shown beside the values; the roles keep it a table for
      // screen readers, which some browsers would otherwise forget once the rows aren't laid out as a table.
      const table = document.createElement("table");
      table.className = "firewall-table";
      table.setAttribute("role", "table");
      const head = document.createElement("tr");
      head.setAttribute("role", "row");
      for (const title of ["Test connection", "Should be", "What happened"]) {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.setAttribute("role", "columnheader");
        cell.textContent = title;
        head.appendChild(cell);
      }
      const headGroup = document.createElement("thead");
      headGroup.setAttribute("role", "rowgroup");
      headGroup.appendChild(head);
      const body = document.createElement("tbody");
      body.setAttribute("role", "rowgroup");
      // A cell of a result row; label is the column's name the phone layout shows with it.
      function resultCell(label) {
        const cell = document.createElement("td");
        cell.setAttribute("role", "cell");
        if (label) {
          cell.dataset.label = label;
        }
        return cell;
      }
      const correct = [];
      for (const turn of timeline) {
        const connection = turn.connection;
        const verdict = firewallVerdict(rules, connection);
        correct.push(verdict.correct);
        const row = document.createElement("tr");
        row.setAttribute("role", "row");
        row.className = "firewall-reveal " + (verdict.correct ? "firewall-right" : "firewall-wrong");
        timed(row, turn.end);
        const who = resultCell();
        who.append(span(connection.who, "firewall-who"), span(verdict.reason, "small"));
        const should = resultCell("Should be");
        should.textContent = connection.shouldPass ? "Let in" : "Kept out";
        const got = resultCell("What happened");
        got.className = "firewall-got";
        const symbol = span(verdict.correct ? "✓ " : "✗ ", "");
        symbol.setAttribute("aria-hidden", "true");
        got.append(symbol, verdict.outcome);
        row.append(who, should, got);
        body.appendChild(row);
      }
      table.append(headGroup, body);
      const tableTitle = document.createElement("h4");
      tableTitle.className = "firewall-reveal";
      tableTitle.textContent = "Each test connection";
      timed(tableTitle, timeline[0].end);
      output.append(tableTitle, table);

      // The mission: a goal is met when every connection that checks it was handled correctly.
      const handledRight = correct.filter(Boolean).length;
      let goalsMet = 0;
      goalItems.forEach(function (item, goal) {
        const met = FIREWALL_CONNECTIONS.every(function (connection, position) {
          return connection.goal !== goal || correct[position];
        });
        if (met) {
          goalsMet += 1;
        }
        const result = span(met ? "✓ Done" : "✗ Not yet", "firewall-goal-result firewall-after " + (met ? "firewall-goal-done" : "firewall-goal-not"));
        item.appendChild(result);
      });
      const score = paragraph(goalsMet + " of " + FIREWALL_GOALS.length + " goals met · " + handledRight + " of " + FIREWALL_CONNECTIONS.length +
        " test connections handled correctly.", "lab-summary firewall-after");
      missionResult.appendChild(score);
      if (goalsMet === FIREWALL_GOALS.length) {
        // Every goal can be met by blocking each service by name, but then a service the test didn't try would get
        // through, so the full success line needs a block-everything rule (deny by default).
        const success = paragraph(rules.some(firewallBlocksEverything)
          ? "🛡️ Server locked down! The website is open, remote login is only for the IT room, and everything else is blocked."
          : "🛡️ All 3 goals met for these six tests! But a service the test didn't try would still get through, because no rule blocks everything else. Add Block · any service · from anywhere as the last rule: that's deny by default.", "lab-success firewall-after");
        missionResult.appendChild(success);
        // A bright chord when the server is locked down; a doubtful one when the goals are met but nothing blocks the rest.
        missionSound = rules.some(firewallBlocksEverything) ? "clear" : "unsure";
      }

      // How each rule did, on the rule itself; and the connections no rule matched, on the "no rule matched" line.
      const report = firewallRuleReport(rules);
      report.rules.forEach(function (line, index) {
        ruleList.children[index].appendChild(badge(line.status, line.text));
      });
      if (report.noMatch) {
        fallback.appendChild(badge(report.noMatch.correct ? "worked" : "failed", report.noMatch.text));
      }

      announcer.textContent = handledRight + " of " + FIREWALL_CONNECTIONS.length + " handled correctly. " + goalsMet + " of " +
        FIREWALL_GOALS.length + " goals met. Your results are on your mission, your rules and below.";
      if (!still) {
        showRun(timeline);
      } else {
        playMission(); // no run to wait for: the mission's result is shown at once
      }
    });

    // Shows the end of the test at once: switching the animations off leaves everything where it ends.
    function endRun() {
      const skipHadFocus = skipBox.contains(document.activeElement);
      lab.classList.add("firewall-skip");
      lab.classList.remove("firewall-running");
      skipBox.hidden = true;
      if (skipHadFocus) {
        testButton.focus(); // Skip has gone; Test is just above the map
      }
      playMission(); // the mission's result shows now, so its sound plays (the run's own sounds stop with its animations)
    }

    skipButton.addEventListener("click", function () {
      endRun();
      testButton.focus(); // the pressed button has gone; Test is just above the map
    });

    // Reduced motion switched on during a run stops every animation, so the run would never reach its end (its
    // last card's animationend) and the results would stay hidden. End it as Skip does instead. The listener lets
    // go once this lab has been rebuilt (each visit builds a new one).
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const endRunIfStill = function () {
      if (!lab.isConnected) {
        reducedMotion.removeEventListener("change", endRunIfStill);
      } else if (reducedMotion.matches && lab.classList.contains("firewall-running")) {
        endRun();
      }
    };
    reducedMotion.addEventListener("change", endRunIfStill);

    // The run's sounds follow what shows on screen. CSS shows each mark with the firewall-moment animation, so its
    // start is the moment the mark appears. Only marks make sounds, never glows, and Skip, clearing or leaving the
    // lab stop the animations, so no sound plays late.
    lab.addEventListener("animationstart", function (event) {
      if (event.animationName !== "firewall-moment") {
        return;
      }
      const mark = event.target;
      if (mark.classList.contains("firewall-mark-miss") && mark.closest(".firewall-run-marks")) {
        // A soft tick for each rule that says "no match" as the packet is checked against it. When the rules are
        // checked very fast, the ticks would blur into a buzz, so they only play when each rule gets 0.2 s or more.
        if (Number(mark.closest(".firewall-run-marks").dataset.step) >= 0.2) {
          soundPlay("tick");
        }
      } else if (mark.closest(".firewall-run-outcomes")) {
        // The packet's outcome line: "Let in" sounds good, "Kept out" sounds a stop.
        if (mark.classList.contains("firewall-mark-allow")) {
          soundPlay("good");
        } else if (mark.classList.contains("firewall-mark-block")) {
          soundPlay("stop");
        }
      }
    });

    resetButton.addEventListener("click", function () {
      rules = FIREWALL_START_RULES.map(function (rule) {
        return Object.assign({}, rule);
      });
      drawRules();
      clearResults();
      announcer.textContent = "Rules reset to the start.";
    });

    // Test my rules comes before the map, so it is in view without scrolling; the run's card and Skip sit between
    // it and the map.
    lab.append(missionPart, testRow, runSlot, map, output);
    container.append(lab, announcer);
    drawRules();
  }
});
