// The "Sign-In Log Hunt" lab. Students are on the night shift for Northfield School's homework portal and get
// one evening's made-up sign-in log. In three parts they: read and filter the log; name the address that broke
// in and the account it got into (each answer is checked, with a reason); and set an alarm ("alert when one
// address has N or more failed sign-ins within 5 minutes"), test it against the log and try to meet three goals.
// It teaches that most failed sign-ins are innocent, what makes an attack stand out (many failures, one address,
// close together, then a success), and that an alarm is a balance between false alarms and missing the attack.
// Students only choose from lists; nothing is typed, sent or saved.
// See js/labs.js for what each field means and how to add a new lab.

const LOGHUNT_SITE = "homework-hub.example";
const LOGHUNT_WINDOW = 300;          // the alarm counts failures within this many seconds (5 minutes)
const LOGHUNT_START_THRESHOLD = 3;   // where the alarm starts (and Reset puts it back): it catches the attack, noisily
const LOGHUNT_MAX_THRESHOLD = 12;

// Every address in the log, in the order the lists show them. All come from ranges kept for examples.
// why: what the lab says if a student names it as the attacker. alarmWhy: what it says if it raises a false alarm.
const LOGHUNT_ADDRESSES = [
  {
    id: "192.0.2.10", label: "Northfield School (shared)",
    why: "Its failures were 4 different students in homework club, each mistyping once. Everyone at school shares this one address, so one address isn't always one person.",
    alarmWhy: "4 different students in homework club each mistyped once. Everyone at school shares this address, so one address isn't always one person."
  },
  {
    id: "198.51.100.14", label: "home broadband",
    why: "a.tan signed in first time from here. Nothing odd.",
    alarmWhy: "a.tan never failed from here."
  },
  {
    id: "198.51.100.27", label: "home broadband",
    why: "j.osei mistyped twice in a minute, then got in. That's an ordinary slip.",
    alarmWhy: "j.osei mistyped twice, then got in. That's an ordinary slip."
  },
  {
    id: "198.51.100.40", label: "home broadband",
    why: "d.brennan failed 4 times over 10 minutes from the same home address they signed in from earlier, then got in. That's someone who forgot their password, not an attack.",
    alarmWhy: "d.brennan forgot their password: a few slow tries from their usual home address, then in."
  },
  {
    id: "198.51.100.52", label: "home broadband",
    why: "m.ruiz mistyped once, then got in.",
    alarmWhy: "m.ruiz mistyped once, then got in."
  },
  {
    id: "198.51.100.63", label: "home broadband",
    why: "This is t.okafor's own home: they signed in normally from here at 18:21 and 22:40.",
    alarmWhy: "t.okafor never failed from here."
  },
  {
    id: "203.0.113.77", label: "hosting company, abroad",
    why: "",
    alarmWhy: ""
  }
];

// Every account in the log, in the order the lists show them. why: what the lab says if a student names it
// as the account that was broken into (the right one has its own reason, in logHuntAnswerVerdict).
const LOGHUNT_ACCOUNTS = [
  { id: "a.tan", role: "student" },
  { id: "d.brennan", role: "teacher", why: "d.brennan failed 4 times from their usual home address and then got in. That's a forgotten password, not a break-in." },
  { id: "h.moreau", role: "teacher", why: "The attacker tried h.moreau 3 times after getting into t.okafor, but every try failed, so it never got in. Still worth warning h.moreau." },
  { id: "j.osei", role: "student" },
  { id: "l.novak", role: "student" },
  { id: "m.ruiz", role: "student" },
  { id: "p.kaur", role: "student" },
  { id: "s.haddad", role: "student" },
  { id: "t.okafor", role: "teacher" }
];

// The attacker's address and the account it got into: the answers to part 2.
const LOGHUNT_ATTACKER = "203.0.113.77";
const LOGHUNT_VICTIM = "t.okafor";

// Tonight's sign-ins, oldest first: [time, account, where from, signed in?]. The same every time, because the
// alarm's lessons depend on its exact counts (see the threshold table in docs/ai/labs.md).
const LOGHUNT_LOG = [
  ["18:02:11", "a.tan", "198.51.100.14", true],
  ["18:05:40", "m.ruiz", "198.51.100.52", false],
  ["18:05:58", "m.ruiz", "198.51.100.52", true],
  ["18:10:03", "d.brennan", "198.51.100.40", true],
  ["18:21:30", "t.okafor", "198.51.100.63", true],
  ["18:30:12", "p.kaur", "192.0.2.10", false],
  ["18:31:05", "l.novak", "192.0.2.10", false],
  ["18:31:40", "p.kaur", "192.0.2.10", true],
  ["18:32:22", "s.haddad", "192.0.2.10", false],
  ["18:33:01", "l.novak", "192.0.2.10", true],
  ["18:34:15", "j.osei", "192.0.2.10", false],
  ["18:34:40", "s.haddad", "192.0.2.10", true],
  ["18:35:02", "j.osei", "192.0.2.10", true],
  ["19:02:30", "d.brennan", "198.51.100.40", false],
  ["19:04:10", "d.brennan", "198.51.100.40", false],
  ["19:06:45", "d.brennan", "198.51.100.40", false],
  ["19:12:20", "d.brennan", "198.51.100.40", false],
  ["19:13:05", "d.brennan", "198.51.100.40", true],
  ["19:40:18", "j.osei", "198.51.100.27", false],
  ["19:41:02", "j.osei", "198.51.100.27", false],
  ["19:41:30", "j.osei", "198.51.100.27", true],
  ["20:15:44", "m.ruiz", "198.51.100.52", true],
  ["21:14:05", "t.okafor", "203.0.113.77", false],
  ["21:14:26", "t.okafor", "203.0.113.77", false],
  ["21:14:48", "t.okafor", "203.0.113.77", false],
  ["21:15:09", "t.okafor", "203.0.113.77", false],
  ["21:15:31", "t.okafor", "203.0.113.77", false],
  ["21:15:52", "t.okafor", "203.0.113.77", false],
  ["21:16:14", "t.okafor", "203.0.113.77", false],
  ["21:16:35", "t.okafor", "203.0.113.77", false],
  ["21:16:57", "t.okafor", "203.0.113.77", true],
  ["21:17:40", "h.moreau", "203.0.113.77", false],
  ["21:18:02", "h.moreau", "203.0.113.77", false],
  ["21:18:25", "h.moreau", "203.0.113.77", false],
  ["22:40:09", "t.okafor", "198.51.100.63", true]
].map(function (entry) {
  return { time: entry[0], account: entry[1], from: entry[2], ok: entry[3] };
});

// The alarm's three goals, ticked or crossed after each test.
const LOGHUNT_GOALS = [
  "Catch the attack",
  "No false alarms",
  "Raise the alarm before the attacker gets in"
];

// The line where the attacker got in: its first successful sign-in.
const LOGHUNT_BREAK_IN = LOGHUNT_LOG.findIndex(function (line) {
  return line.from === LOGHUNT_ATTACKER && line.ok;
});

// "21:14:05" as seconds since midnight, so times can be compared.
function logHuntSeconds(time) {
  const [hours, minutes, seconds] = time.split(":").map(Number);
  return hours * 3600 + minutes * 60 + seconds;
}

// Does this log line pass the filters? Each filter is "all", or must match.
function logHuntMatches(line, filter) {
  const resultMatches = filter.result === "all" || (filter.result === "ok") === line.ok;
  return resultMatches &&
    (filter.account === "all" || filter.account === line.account) &&
    (filter.from === "all" || filter.from === line.from);
}

// Every alert the rule "N or more failed sign-ins from one address within 5 minutes" would raise tonight.
// Each address alerts once, at the failure that first brings its count in the last 5 minutes to N.
// Gives back { from, line (its place in the log), attack, beforeBreakIn }, in log order.
function logHuntAlerts(threshold) {
  const failures = {}; // each address's failure times so far
  const alerts = [];
  LOGHUNT_LOG.forEach(function (line, index) {
    if (line.ok || alerts.some(function (alert) { return alert.from === line.from; })) {
      return;
    }
    const now = logHuntSeconds(line.time);
    failures[line.from] = (failures[line.from] || []).concat(now);
    const recent = failures[line.from].filter(function (time) {
      return now - time <= LOGHUNT_WINDOW;
    });
    if (recent.length >= threshold) {
      alerts.push({
        from: line.from,
        line: index,
        attack: line.from === LOGHUNT_ATTACKER,
        beforeBreakIn: index < LOGHUNT_BREAK_IN
      });
    }
  });
  return alerts;
}

// Which of the three goals these alerts meet: [caught the attack, no false alarms, in time].
function logHuntGoals(alerts) {
  return [
    alerts.some(function (alert) { return alert.attack; }),
    !alerts.some(function (alert) { return !alert.attack; }),
    alerts.some(function (alert) { return alert.attack && alert.beforeBreakIn; })
  ];
}

// The one sentence that says how the alarm did, and which way to move it.
function logHuntAlarmMessage(goals, alerts) {
  const attack = alerts.find(function (alert) { return alert.attack; });
  const falseAlarms = alerts.length - (attack ? 1 : 0);
  const breakIn = LOGHUNT_LOG[LOGHUNT_BREAK_IN].time;
  if (goals.every(Boolean)) {
    return "🔔 Alarm set! It would have gone off at " + LOGHUNT_LOG[attack.line].time +
      ", before the attacker got in. Next: check it's real, then lock " + LOGHUNT_VICTIM + "'s account and reset its password.";
  }
  if (!attack) {
    return "No alarm for the attack: the attacker got in without anyone noticing. Try a lower number.";
  }
  if (!attack.beforeBreakIn) {
    return "The alarm went off at " + LOGHUNT_LOG[attack.line].time + ", but the attacker got in at " + breakIn +
      ". Too late. Try a lower number.";
  }
  return "The attack was caught, but " + (falseAlarms === 1 ? "there was 1 false alarm" : "there were " + falseAlarms + " false alarms") +
    " too. An alarm that goes off all the time gets ignored. Try a higher number.";
}

// Is this answer to part 2 right, and why? kind is "address" or "account"; value is "" when nothing is picked.
// Gives back { state: "right" | "wrong" | "empty", reason }.
function logHuntAnswerVerdict(kind, value) {
  if (!value) {
    return { state: "empty", reason: "Pick an answer first." };
  }
  if (kind === "address") {
    if (value === LOGHUNT_ATTACKER) {
      return { state: "right", reason: "8 failed sign-ins in under 3 minutes from one address no one at school uses, then a success, then more failures on another account. That's what password guessing (brute force) looks like." };
    }
    return { state: "wrong", reason: LOGHUNT_ADDRESSES.find(function (address) { return address.id === value; }).why };
  }
  if (value === LOGHUNT_VICTIM) {
    return { state: "right", reason: "After 8 wrong guesses, the 9th got into t.okafor at 21:16:57. That account needs its password reset and a second sign-in step (MFA)." };
  }
  const account = LOGHUNT_ACCOUNTS.find(function (entry) { return entry.id === value; });
  return { state: "wrong", reason: account.why || value + " never had a failure from the attacker's address." };
}

LABS.push({
  id: "sign-in-log-hunt",
  icon: "alarm-bell",
  scene: "alarm",
  title: "Sign-In Log Hunt",
  summary: "Hunt through a night of sign-ins for a break-in, then set an alarm that catches it in time.",
  intro: "You're on the night shift for Northfield School's homework portal. Something happened tonight: find it in the sign-in log, then set an alarm that would catch it next time.",

  setup: function (container) {
    // Small helpers to build the page.
    function part(heading) {
      const section = document.createElement("section");
      section.className = "lab-part";
      const title = document.createElement("h2");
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
    // A drop-down list with a visible label above it. choices are [value, text] pairs.
    function labelledSelect(id, labelText, choices) {
      const box = document.createElement("div");
      const label = document.createElement("label");
      label.htmlFor = id;
      label.textContent = labelText;
      const select = document.createElement("select");
      select.id = id;
      select.className = "lab-select";
      for (const [value, text] of choices) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = text;
        select.appendChild(option);
      }
      box.append(label, select);
      return [box, select];
    }
    // A ✓ / ✗ chip with words, in the firewall and café labs' look.
    function mark(good, words) {
      const chip = span("", "loghunt-mark " + (good ? "firewall-goal-done" : "firewall-goal-not"));
      const symbol = span(good ? "✓ " : "✗ ", "");
      symbol.setAttribute("aria-hidden", "true");
      chip.append(symbol, words);
      return chip;
    }

    // Screen readers hear the line count, the check and the alarm's result through this hidden message.
    const announcer = document.createElement("p");
    announcer.className = "visually-hidden";
    announcer.setAttribute("aria-live", "polite");
    function say(text) {
      announcer.textContent = "";
      announcer.textContent = text;
    }

    const lab = document.createElement("div");
    lab.className = "loghunt-lab";

    const accountChoices = LOGHUNT_ACCOUNTS.map(function (account) {
      return [account.id, account.id + " (" + account.role + ")"];
    });
    const addressChoices = LOGHUNT_ADDRESSES.map(function (address) {
      return [address.id, address.id + " (" + address.label + ")"];
    });

    // ---- The mission ----
    const missionPart = part("Your mission");
    const goals = document.createElement("ul");
    goals.className = "loghunt-goals";
    const goalItems = LOGHUNT_GOALS.map(function (goal) {
      const item = document.createElement("li");
      const box = span("☐", "loghunt-goal-box");
      box.setAttribute("aria-hidden", "true");
      item.append(box, goal);
      goals.appendChild(item);
      return item;
    });
    missionPart.append(
      paragraph("Someone broke into an account on " + LOGHUNT_SITE + " tonight. Most failed sign-ins in the log are just people " +
        "mistyping. Find the one that isn't, then set an alarm that would:"),
      goals);

    // ---- 1. Read the log ----
    const logPart = part("1. Read the log");
    const [resultBox, resultSelect] = labelledSelect("loghunt-result", "Result",
      [["all", "All"], ["failed", "Failed only"], ["ok", "Signed in only"]]);
    const [accountBox, accountSelect] = labelledSelect("loghunt-account", "Account", [["all", "All accounts"]].concat(accountChoices));
    const [fromBox, fromSelect] = labelledSelect("loghunt-from", "From", [["all", "All addresses"]].concat(addressChoices));
    const clearButton = button("Clear filters", "button-link secondary");
    const filterRow = document.createElement("div");
    filterRow.className = "lab-row loghunt-filters";
    filterRow.append(resultBox, accountBox, fromBox, clearButton);
    const count = paragraph("", "loghunt-count");

    // The log is a real table, built once; filters only hide rows.
    const logBox = document.createElement("div");
    logBox.className = "loghunt-log";
    logBox.tabIndex = 0; // so a keyboard can scroll it
    logBox.setAttribute("role", "region");
    logBox.setAttribute("aria-label", "Sign-in log");
    const table = document.createElement("table");
    table.className = "loghunt-table";
    const caption = document.createElement("caption");
    caption.className = "visually-hidden";
    caption.textContent = "Sign-ins to " + LOGHUNT_SITE + " tonight, oldest first";
    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    // Result comes second, as in a real log line, so on a phone only the long address scrolls out of view.
    for (const heading of ["Time", "Result", "Account", "From"]) {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = heading;
      headRow.appendChild(cell);
    }
    head.appendChild(headRow);
    const body = document.createElement("tbody");
    const rows = LOGHUNT_LOG.map(function (line) {
      const row = document.createElement("tr");
      const time = document.createElement("td");
      time.className = "loghunt-time";
      time.textContent = line.time;
      const account = document.createElement("td");
      const role = LOGHUNT_ACCOUNTS.find(function (entry) { return entry.id === line.account; }).role;
      account.append(span(line.account, "loghunt-account"), " ", span(role, "loghunt-muted"));
      const from = document.createElement("td");
      const label = LOGHUNT_ADDRESSES.find(function (entry) { return entry.id === line.from; }).label;
      from.append(span(line.from, "loghunt-address"), " ", span(label, "loghunt-muted"));
      const result = document.createElement("td");
      const badge = span("", "loghunt-badge"); // "Alert" after a test, on the line where an alarm went off
      result.append(span(line.ok ? "Signed in" : "Failed", line.ok ? "loghunt-ok" : "loghunt-fail"), badge);
      row.append(time, result, account, from);
      body.appendChild(row);
      return { row: row, badge: badge, line: line };
    });
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 4;
    emptyCell.className = "loghunt-empty";
    emptyCell.textContent = "No lines match these filters. Try clearing one.";
    emptyRow.appendChild(emptyCell);
    emptyRow.hidden = true;
    body.appendChild(emptyRow);
    table.append(caption, head, body);
    logBox.appendChild(table);
    logPart.append(
      paragraph("Each line is one try to sign in: when, which account, where it came from, and whether it worked. Use the filters to narrow it down."),
      filterRow, count, logBox);

    function applyFilters() {
      const filter = { result: resultSelect.value, account: accountSelect.value, from: fromSelect.value };
      let shown = 0;
      for (const entry of rows) {
        entry.row.hidden = !logHuntMatches(entry.line, filter);
        if (!entry.row.hidden) {
          shown += 1;
        }
      }
      emptyRow.hidden = shown > 0;
      count.textContent = shown + " of " + LOGHUNT_LOG.length + " lines";
      return count.textContent;
    }
    for (const select of [resultSelect, accountSelect, fromSelect]) {
      select.addEventListener("change", function () {
        say(applyFilters());
      });
    }
    clearButton.addEventListener("click", function () {
      resultSelect.value = "all";
      accountSelect.value = "all";
      fromSelect.value = "all";
      say(applyFilters());
    });

    // ---- 2. What happened? ----
    const answerPart = part("2. What happened?");
    const [attackerBox, attackerSelect] = labelledSelect("loghunt-attacker", "Which address was trying to break in?",
      [["", "Choose…"]].concat(addressChoices));
    const [victimBox, victimSelect] = labelledSelect("loghunt-victim", "Which account did it get into?",
      [["", "Choose…"]].concat(accountChoices));
    const answerRow = document.createElement("div");
    answerRow.className = "loghunt-questions";
    answerRow.append(attackerBox, victimBox);
    const checkButton = button("Check");
    const checkRow = document.createElement("div");
    checkRow.className = "button-row";
    checkRow.appendChild(checkButton);
    const answers = document.createElement("ul");
    answers.className = "loghunt-answers";
    const answerResult = document.createElement("div");
    answerResult.className = "loghunt-result";
    answerPart.append(answerRow, checkRow, answers, answerResult);

    function clearAnswers() {
      answers.replaceChildren();
      answerResult.replaceChildren();
    }
    attackerSelect.addEventListener("change", clearAnswers);
    victimSelect.addEventListener("change", clearAnswers);

    checkButton.addEventListener("click", function () {
      clearAnswers();
      const verdicts = [
        ["Address", logHuntAnswerVerdict("address", attackerSelect.value)],
        ["Account", logHuntAnswerVerdict("account", victimSelect.value)]
      ];
      const spoken = [];
      for (const [name, verdict] of verdicts) {
        const item = document.createElement("li");
        if (verdict.state === "empty") {
          item.append(name + ": " + verdict.reason.toLowerCase());
          spoken.push(name + ": " + verdict.reason.toLowerCase());
        } else {
          const words = verdict.state === "right" ? "Right" : "Not quite";
          item.append(mark(verdict.state === "right", words), " " + name + ": " + verdict.reason);
          spoken.push(name + ": " + words.toLowerCase() + ".");
        }
        answers.appendChild(item);
      }
      const solved = verdicts.every(function (entry) { return entry[1].state === "right"; });
      if (solved) {
        answerResult.appendChild(paragraph("🕵️ Case solved! Now set an alarm so this gets caught next time.", "lab-success"));
      }
      say(spoken.join(" ") + (solved ? " Case solved." : ""));
      soundPlay(solved ? "good" : "flag");
    });

    // ---- 3. Set the alarm ----
    const alarmPart = part("3. Set the alarm");
    const ruleText = paragraph("", "loghunt-rule");
    const ruleNumber = span(String(LOGHUNT_START_THRESHOLD), "loghunt-number");
    ruleText.append("Alert when one address has ", ruleNumber, " or more failed sign-ins within 5 minutes.");
    const sliderLabel = document.createElement("label");
    sliderLabel.htmlFor = "loghunt-threshold";
    sliderLabel.className = "visually-hidden";
    sliderLabel.textContent = "Failed sign-ins before the alarm goes off";
    const slider = document.createElement("input");
    slider.type = "range";
    slider.id = "loghunt-threshold";
    slider.className = "code-dial-slider";
    slider.min = 1;
    slider.max = LOGHUNT_MAX_THRESHOLD;
    slider.step = 1;
    slider.value = LOGHUNT_START_THRESHOLD;
    const down = button("−", "example-button code-step");
    down.setAttribute("aria-label", "One fewer failed sign-in");
    const up = button("+", "example-button code-step");
    up.setAttribute("aria-label", "One more failed sign-in");
    const dialRow = document.createElement("div");
    dialRow.className = "code-dial-row loghunt-dial";
    dialRow.append(down, sliderLabel, slider, up);
    const testButton = button("Test the alarm");
    const testRow = document.createElement("div");
    testRow.className = "button-row";
    testRow.appendChild(testButton);
    const alerts = document.createElement("ul");
    alerts.className = "loghunt-alerts";
    const alarmResult = document.createElement("div");
    alarmResult.className = "loghunt-result";
    alarmPart.append(
      ruleText, dialRow,
      paragraph("Then test it on tonight's log to see which alerts it would have raised.", "small lab-tip"),
      testRow, alerts, alarmResult);

    function clearAlarm() {
      alerts.replaceChildren();
      alarmResult.replaceChildren();
      for (const entry of rows) {
        entry.badge.textContent = "";
        entry.row.classList.remove("loghunt-alerted");
      }
      for (const item of goalItems) {
        const old = item.querySelector(".loghunt-mark");
        if (old) {
          old.remove();
        }
      }
    }
    // A new number clears old results (they would describe a different alarm); − at 1 or + at 12 changes nothing.
    function setThreshold(value) {
      const next = String(Math.min(LOGHUNT_MAX_THRESHOLD, Math.max(1, value)));
      if (next === ruleNumber.textContent) {
        return;
      }
      slider.value = next;
      ruleNumber.textContent = next;
      clearAlarm();
    }
    slider.addEventListener("input", function () {
      setThreshold(Number(slider.value));
    });
    down.addEventListener("click", function () {
      setThreshold(Number(slider.value) - 1);
    });
    up.addEventListener("click", function () {
      setThreshold(Number(slider.value) + 1);
    });

    testButton.addEventListener("click", function () {
      clearAlarm();
      const raised = logHuntAlerts(Number(slider.value));
      const met = logHuntGoals(raised);
      if (raised.length === 0) {
        alerts.appendChild(document.createElement("li")).textContent = "No alerts went off tonight.";
      }
      for (const alert of raised) {
        const line = LOGHUNT_LOG[alert.line];
        const item = document.createElement("li");
        const bell = span("🔔 ", "");
        bell.setAttribute("aria-hidden", "true");
        let verdict;
        if (alert.attack) {
          verdict = alert.beforeBreakIn
            ? mark(true, "The attack, before it got in")
            : mark(false, "The attack, but after it got in");
        } else {
          verdict = mark(false, "False alarm");
        }
        item.append(bell, span(line.time + " · " + alert.from, "loghunt-alert-where"), " ", verdict);
        if (!alert.attack) {
          item.appendChild(span(LOGHUNT_ADDRESSES.find(function (address) { return address.id === alert.from; }).alarmWhy, "loghunt-why"));
        }
        alerts.appendChild(item);
        rows[alert.line].badge.textContent = "Alert";
        rows[alert.line].row.classList.add("loghunt-alerted");
      }
      goalItems.forEach(function (item, index) {
        item.appendChild(mark(met[index], met[index] ? "Done" : "Not yet"));
      });
      const metCount = met.filter(Boolean).length;
      const message = logHuntAlarmMessage(met, raised);
      alarmResult.append(
        paragraph(metCount + " of 3 goals met · " + raised.length + " alert" + (raised.length === 1 ? "" : "s"), "loghunt-score"),
        paragraph(message, metCount === 3 ? "lab-success" : "loghunt-message"));
      say(metCount + " of 3 goals met. " + message);
      soundPlay(metCount === 3 ? "clear" : "unsure");
    });

    // ---- Reset ----
    const resetButton = button("Reset", "button-link secondary");
    const resetRow = document.createElement("div");
    resetRow.className = "button-row";
    resetRow.appendChild(resetButton);
    resetButton.addEventListener("click", function () {
      resultSelect.value = "all";
      accountSelect.value = "all";
      fromSelect.value = "all";
      applyFilters();
      attackerSelect.value = "";
      victimSelect.value = "";
      clearAnswers();
      setThreshold(LOGHUNT_START_THRESHOLD);
      say("Lab reset to the start.");
    });

    applyFilters();
    lab.append(missionPart, logPart, answerPart, alarmPart, resetRow);
    container.append(
      pretendNote("", "The number addresses (like 203.0.113.77) come from ranges kept for examples too."),
      lab, announcer);
  }
});
