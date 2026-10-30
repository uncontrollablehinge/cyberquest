// The "Log Detective" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "log-detective",
  icon: "📜",
  scene: "logs",
  title: "Log Detective",
  summary: "Read the logs, catch the attacker.",
  difficulty: "Advanced",
  intro: "A log is a record a computer keeps of what happens – every login, download and change. Security analysts read logs the way detectives read clues, and spotting the right pattern can catch an attacker in the act.",
  disclaimer: "Advanced challenge. All people, accounts and websites here are made up, and the IP addresses come from ranges reserved for examples.",

  // The detective's notebook: patterns and analyst habits. The results recap lists them in this order.
  recapTitle: "Your log detective's notebook",
  keyPoints: {
    bruteForce: {
      name: "Many failures on one account",
      tip: "Lots of failed logins on one account within minutes means a computer is guessing. Lockouts and MFA stop it."
    },
    respond: {
      name: "Respond in order",
      tip: "Confirm the attack, contain it, fix the cause, then learn from it so it can't happen again."
    },
    spraying: {
      name: "One try on many accounts",
      tip: "Password spraying slips under lockout limits. Ban common passwords and alert when one address fails on many accounts."
    },
    travel: {
      name: "Impossible travel",
      tip: "Logins from places too far apart for the time between them usually mean a stolen password."
    },
    exfiltration: {
      name: "Watch data leaving",
      tip: "A huge, unusual upload at night to an unknown site can mean data is being stolen."
    },
    backdoor: {
      name: "New admins need a reason",
      tip: "Attackers create back-door accounts. Check every new admin account against an approved request."
    },
    baseline: {
      name: "Know what normal looks like",
      tip: "Compare with the baseline, so a busy first morning back isn't mistaken for an attack."
    },
    triage: {
      name: "Triage by harm",
      tip: "Look first at alerts that could mean harm is happening right now."
    },
    rules: {
      name: "Write rules for patterns, not noise",
      tip: "Good alert rules catch attack patterns without burying analysts in harmless alerts."
    }
  },

  questions: [
    {
      evidence: {
        label: "Portal login log, one night",
        lines: [
          "All attempts from 203.0.113.9",
          "02:14:01  FAIL  jo.tan",
          "02:14:01  FAIL  jo.tan",
          "02:14:02  FAIL  jo.tan",
          "...       (1,204 more FAILs)",
          "02:31:47  OK    jo.tan"
        ]
      },
      scenario: "This is the school portal's login log for one night.",
      prompt: "What most likely happened to jo.tan's account?",
      options: [
        "Jo forgot the password and kept trying",
        "A brute-force attack guessed the password",
        "Someone ran a port scan on the portal",
        "The login server crashed"
      ],
      correctIndex: 1,
      keyPoints: ["bruteForce"],
      explanation: "Over a thousand guesses in 17 minutes at 2 am is a computer, not a person – a brute-force attack, trying password after password until one works. The final OK means it succeeded, so the account is now compromised (taken over) and its password must be reset. A lockout after a few failures, or multi-factor authentication, would have stopped it."
    },
    {
      // An "order" question: the steps are written in the right order, and shuffled for the student.
      type: "order",
      scenario: "jo.tan's account has been broken into.",
      prompt: "Put the analyst's response steps in the right order.",
      steps: [
        "Confirm it: check the log shows a real break-in, not a mistake",
        "Contain it: lock the account and end its logged-in sessions",
        "Fix it: reset the password and turn on multi-factor authentication",
        "Learn from it: add a lockout rule so guessing gets blocked next time"
      ],
      keyPoints: ["respond"],
      explanation: "Analysts confirm what happened, contain it so the attacker can't do more harm, fix the cause, and then learn from it. Resetting the password before ending the account's sessions could leave the attacker logged in. This order is the heart of incident response – how security teams handle an attack."
    },
    {
      evidence: {
        label: "Login log, 09:00 to 09:40",
        lines: [
          "All attempts from 198.51.100.23",
          "09:00  FAIL  amir.k",
          "09:00  FAIL  bea.lim",
          "09:01  FAIL  carl.ng",
          "09:01  FAIL  dana.ho",
          "...    (380 more, 1 try each)"
        ]
      },
      scenario: "One address tried to log in exactly once to each of hundreds of different accounts.",
      prompt: "What is this pattern?",
      options: [
        "Brute force – every password tried on one account",
        "A denial-of-service attack",
        "Password spraying – one common password tried on many accounts",
        "Normal traffic – people often forget passwords"
      ],
      correctIndex: 2,
      keyPoints: ["spraying"],
      explanation: "This is password spraying: trying one or two common passwords (like 'Summer2024!') across many accounts. Each account sees only one failure, so no lockout is ever triggered – that's what makes it sneaky. Banning common passwords, MFA and an alert for one address failing on many accounts all help."
    },
    {
      evidence: {
        label: "Successful logins: ms.rivera",
        lines: [
          "08:02  OK  Sydney, Australia",
          "08:11  OK  Toronto, Canada",
          "Correct password both times",
          "No VPN in use"
        ]
      },
      scenario: "Ms Rivera's account logged in from two cities 9 minutes apart.",
      prompt: "What's the most likely explanation?",
      options: [
        "Ms Rivera took a very fast plane",
        "The log's clock is wrong",
        "Ms Rivera has two computers",
        "Someone else has Ms Rivera's password"
      ],
      correctIndex: 3,
      keyPoints: ["travel"],
      explanation: "Sydney and Toronto are about 15,000 km apart, so nobody can be in both within 9 minutes – analysts call this impossible travel. With no VPN to explain it, the likeliest cause is a stolen password being used by someone else. Defenders rule out innocent causes, then reset the password and end the unknown login's session."
    },
    {
      evidence: {
        label: "Data sent out, by account",
        lines: [
          "User     Normal day  Last night",
          "t.wong   ~40 MB      18,400 MB",
          "Time:    03:12 to 03:58",
          "Sent to: dropzone.example",
          "(a site the school never uses)"
        ]
      },
      prompt: "What should worry an analyst most about t.wong's account?",
      options: [
        "Nothing – staff download things all the time",
        "Huge amounts of data went out at 3 am to an unknown site – it may be stolen",
        "t.wong's internet connection is too slow",
        "t.wong forgot to log out"
      ],
      correctIndex: 1,
      keyPoints: ["exfiltration"],
      explanation: "Sending data out of an organisation without permission is called data exfiltration. Compared with t.wong's normal 40 MB a day, 18,400 MB at 3 am to a site the school never uses stands out – which is why analysts need to know what normal looks like. Next, defenders block the destination, check whether the account was compromised and work out what was taken."
    },
    {
      // A "line" question with several right lines: the student picks every one, then presses Check.
      type: "line",
      evidence: {
        label: "Admin activity log",
        lines: [
          "16:30  update     antivirus OK",
          "16:58  logout     it.helpdesk",
          "22:47  login      it.helpdesk",
          "22:49  new user   sys-backup2",
          "22:50  made admin sys-backup2",
          "23:00  backup     nightly, OK"
        ]
      },
      correctLines: [2, 3, 4],
      scenario: "The it.helpdesk account belongs to an IT worker who works 8 am to 5 pm.",
      prompt: "Click every line in this admin log that should worry an analyst.",
      keyPoints: ["backdoor"],
      explanation: "A login hours after it.helpdesk's working day, then a brand-new account made an admin within three minutes, is a classic back door: attackers create their own admin account – often with an innocent-sounding name like 'sys-backup2' – so they can get back in even after the original password is changed. The afternoon antivirus update and the automatic nightly backup are routine. Defenders check every new admin against an approved request and remove any that have none."
    },
    {
      evidence: {
        label: "Login counts, Monday",
        lines: [
          "08:55  1,980 logins",
          "08:56  2,140 logins",
          "Normal minute: about 30",
          "Failed logins: normal level",
          "Day: first day back after",
          "     the school holidays"
        ]
      },
      scenario: "An alert fires: logins have jumped to about 70 times the normal rate.",
      prompt: "What's the most likely explanation?",
      options: [
        "Every student logging in on the first morning back – a false alarm",
        "A huge brute-force attack",
        "Ransomware locking the login server",
        "A worm spreading through the school"
      ],
      correctIndex: 0,
      keyPoints: ["baseline"],
      explanation: "An alert for something harmless is called a false positive. Thousands of students logging in just before 9 am on the first day back is expected, and failed logins are at their normal level, so this isn't an attack. Good analysts compare with a baseline – what's normal for that time and day – and tune rules so they don't cry wolf."
    },
    {
      evidence: {
        label: "Alerts waiting",
        lines: [
          "A  1 failed login (bea.lim)",
          "B  Printer 3 low on toner",
          "C  New admin acct at 02:13,",
          "   then 9 GB sent to unknown site",
          "D  Website slow for 2 minutes"
        ]
      },
      scenario: "Four alerts arrive at once.",
      prompt: "Which should the analyst look at first?",
      options: [
        "Alert A – one failed login",
        "Alert B – printer low on toner",
        "Alert C – a new admin account, then 9 GB sent out at night",
        "Alert D – website slow for 2 minutes"
      ],
      correctIndex: 2,
      keyPoints: ["triage"],
      explanation: "Triage means deciding what to look at first, based on how much harm could be happening right now. Alert C combines two serious signs – a possible back-door account and possible data theft – so it could be an attack in progress. One failed login, a toner warning and a short slowdown can wait."
    },
    {
      // A "sort" question: the student puts each item in its group, then presses Check.
      type: "sort",
      scenario: "You're writing alert rules for the school.",
      prompt: "Which of these would catch real attacks, and which would just be noise or come too late?",
      groups: ["Useful alert", "Noise, or too late"],
      items: [
        { text: "Alert when one account has more than 10 failed logins in 5 minutes", group: 0 },
        { text: "Alert when one address fails to log in to 20 different accounts in an hour", group: 0 },
        { text: "Alert when a new admin account is created", group: 0 },
        { text: "Alert whenever anyone logs in", group: 1 },
        { text: "Alert when someone changes their profile picture", group: 1 },
        { text: "Alert once a year, on 1 January", group: 1 }
      ],
      keyPoints: ["rules"],
      explanation: "The useful rules look for patterns that are rare for real people but typical of attacks, just like the clues in this challenge: many failures on one account is brute force, one address failing on many accounts is password spraying, and a new admin account could be a back door. Alerting on every login or profile picture would bury analysts in noise until they start ignoring alerts – which is how real attacks get missed – and a once-a-year check spots an attack months too late. Pair good rules with lockouts and MFA, so the alert and the defence work together."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 9, message: "A perfect 9! You read logs like a real security analyst. 📜" },
    { minScore: 7, message: "Great detective work! Check your notebook below to crack the last clues." },
    { minScore: 3, message: "Good effort – log reading takes practice! Study your notebook below and try again." },
    { minScore: 0, message: "Logs can look like a wall of text at first! Read your notebook below and have another go." }
  ]
});
