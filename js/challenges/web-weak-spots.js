// The "Web Weak Spots" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "web-weak-spots",
  icon: "🕸️",
  scene: "web",
  title: "Web Weak Spots: OWASP Top 10",
  summary: "Can you spot the ten biggest risks hiding in web apps?",
  difficulty: "Advanced",
  intro: "Web applications are websites and apps that run in your browser, like online shops, school portals and games. The OWASP Top 10:2025 is a list, made by security experts around the world, of the ten most critical risks in web apps – study each clue and see if you can spot them all.",
  disclaimer: "Advanced challenge: Spot the Phish and Password Power-Up make a great warm-up. All websites, people and code here are made up – only ever test websites and apps you own or have permission to test.",

  // The ten OWASP Top 10:2025 risks, in the official order. The results recap lists them in this order.
  recapTitle: "OWASP Top 10:2025 – how defenders stop them",
  keyPoints: {
    a01: {
      name: "A01 Broken Access Control",
      tip: "The server must check, on every request, that this user is allowed to see or do this thing. Hiding a button isn't enough."
    },
    a02: {
      name: "A02 Security Misconfiguration",
      tip: "Before going live, turn off debug mode and test features, change default passwords and switch off anything you don't need."
    },
    a03: {
      name: "A03 Software Supply Chain Failures",
      tip: "Know which outside code your app is built on, get it from trusted sources, and update quickly when a flaw is announced."
    },
    a04: {
      name: "A04 Cryptographic Failures",
      tip: "Use HTTPS for everything, and store passwords with a slow password hash, never as readable text."
    },
    a05: {
      name: "A05 Injection",
      tip: "Keep what users type separate from commands (for example with parameterised queries), so typed text is always treated as data."
    },
    a06: {
      name: "A06 Insecure Design",
      tip: "Ask 'how could this be misused?' while planning a feature, before any code is written."
    },
    a07: {
      name: "A07 Authentication Failures",
      tip: "Limit login guesses, give the same message for every failed login, and offer multi-factor authentication."
    },
    a08: {
      name: "A08 Software or Data Integrity Failures",
      tip: "Only install updates and trust data whose digital signature has been checked."
    },
    a09: {
      name: "A09 Security Logging & Alerting Failures",
      tip: "Record important events like failed logins, and set alerts so someone notices an attack while it's happening."
    },
    a10: {
      name: "A10 Mishandling of Exceptional Conditions",
      tip: "Plan for things going wrong: when a check can't finish, fail closed (say no) and show a simple message, not internal details."
    }
  },

  // The questions are in a mixed order, so the answers can't be guessed from their position.
  questions: [
    {
      evidence: {
        label: "Web address",
        lines: ["https://shop.example/orders/1042"]
      },
      scenario: "You're logged in to ShopZone and viewing your order at the address below. You change 1042 to 1043 and see another customer's name, address and order.",
      prompt: "Which risk is this?",
      options: ["Authentication Failures", "Broken Access Control", "Injection", "Security Misconfiguration"],
      correctIndex: 1,
      keyPoints: ["a01"],
      explanation: "This is A01:2025 – Broken Access Control, the #1 risk. You were properly logged in, so authentication (checking who you are) worked, but the site shows any order to anyone who asks for its number instead of checking that it belongs to you. The fix is for the server to check permission on every request."
    },
    {
      evidence: {
        label: "Code",
        lines: [
          "// The school portal's surname search",
          // Backticks (`) let this line contain both kinds of quote mark.
          `query = "SELECT * FROM students WHERE surname = '" + typedText + "'"`,
          "database.run(query)"
        ]
      },
      scenario: "A student searches the school portal for the surname O'Neill and gets a database error. The database is where the portal stores its records, and the code below builds the search.",
      prompt: "What is the best fix?",
      options: [
        "Block anyone with an apostrophe in their name from searching",
        "Remove apostrophes from whatever is typed before searching",
        "Send the typed text separately from the command, using a parameterised query",
        "Hide the database error so nobody sees it"
      ],
      correctIndex: 2,
      keyPoints: ["a05"],
      explanation: "This is A05:2025 – Injection: the code glues the typed text straight into the database command, so the apostrophe in O'Neill is read as part of the command instead of as a name, and an attacker could use the same gap to change what the command does. Blocking or removing characters breaks real names and can be worked around. A parameterised query sends the command and the typed text separately, so typed text is always treated as plain data."
    },
    {
      // A "multi" question: the student ticks every right answer, then presses Check.
      type: "multi",
      evidence: {
        label: "Login page messages",
        lines: [
          "sam.lee      →  Wrong password. Try again! (attempt 500)",
          "no.one.here  →  No account with that username."
        ]
      },
      scenario: "A games site's login page gives these messages.",
      prompt: "Which problems would help an attacker? Tick all that apply.",
      options: [
        "It never limits or slows down guesses",
        "Its messages show which usernames exist",
        "It says 'Try again!' in a friendly way",
        "Usernames have a dot in them",
        "It asks for a username as well as a password"
      ],
      correctIndexes: [0, 1],
      keyPoints: ["a07"],
      explanation: "This is A07:2025 – Authentication Failures, weaknesses in how a site checks who you are. Still accepting attempt 500 lets a computer brute-force passwords, and a different message for made-up usernames tells an attacker which accounts are real. The friendly wording, the dots and asking for a username are all normal – the fix is to limit guesses, show one message for every failed login, and offer multi-factor authentication."
    },
    {
      // A "switches" question: the student flips each setting to its safe state, then presses Check.
      type: "switches",
      panelTitle: "School website – settings before going live",
      settings: [
        { name: "Debug mode (extra details meant only for developers)", startsOn: true, safeOn: false },
        { name: "Sample pages", startsOn: true, safeOn: false },
        { name: "Let anyone list every file", startsOn: true, safeOn: false },
        { name: "Require a new admin password (not the factory default)", startsOn: false, safeOn: true },
        { name: "HTTPS on every page", startsOn: true, safeOn: true }
      ],
      scenario: "A school website goes live tomorrow. Its code has no bugs, but its settings were never checked.",
      prompt: "Make it safe: which way should each switch be?",
      keyPoints: ["a02"],
      explanation: "This is A02:2025 – Security Misconfiguration: the software is fine, but it's set up unsafely. Debug mode, sample pages and letting anyone list every file should all be Off, because they show attackers things they should never see, and requiring a new admin password should be On, because factory-default passwords like 'admin' are on every attacker's list. HTTPS was already On and should stay On – before going live, switch off what you don't need, change every default password, and check settings automatically on each update so old mistakes don't sneak back."
    },
    {
      evidence: {
        label: "Database table: users",
        lines: [
          "username    password",
          "alex.k      sunflower22",
          "jo.p        PixelKing!9"
        ]
      },
      scenario: "A website stores its users' passwords like this. If the table is ever stolen, every password can be read straight away.",
      prompt: "What is the best fix?",
      options: [
        "Store each password as a password hash (a one-way scrambled fingerprint) instead",
        "Ask users to choose longer passwords",
        "Encrypt the passwords with a key stored in the same database",
        "Keep the database at a secret web address"
      ],
      correctIndex: 0,
      keyPoints: ["a04"],
      explanation: "This is A04:2025 – Cryptographic Failures, mistakes in using encryption (scrambling data so only the right people can read it). Passwords should be stored with a slow password hash, a one-way fingerprint that can check a login but can't be turned back into the password. Longer passwords or a secret address don't help once the table is stolen, and an encryption key kept next to the data gets stolen with it."
    },
    {
      evidence: {
        label: "Server log, Saturday",
        lines: [
          "02:00  login failed  user=admin",
          "02:00  login failed  user=admin",
          "...    (49,996 more failed logins)",
          "05:41  login OK      user=admin",
          "Alerts sent: 0"
        ]
      },
      scenario: "A log is a diary the server keeps of what happens. Nobody looked at this one until Monday, two days after the attacker got in.",
      prompt: "Which risk does it show most clearly?",
      options: ["Authentication Failures", "Broken Access Control", "Security Logging & Alerting Failures", "Mishandling of Exceptional Conditions"],
      correctIndex: 2,
      keyPoints: ["a09"],
      explanation: "This is A09:2025 – Security Logging & Alerting Failures: the clues were recorded, but no alert went off, so nobody noticed until it was too late. Allowing about 50,000 guesses is also an authentication problem, but this question asks why nobody spotted the attack. Good logs plus automatic alerts let defenders stop an attack while it's happening."
    },
    {
      evidence: {
        label: "Outside code this app uses",
        lines: [
          "chart-maker     v2.4.1   ✓ up to date",
          "date-helper     v1.0.3   ⚠ known security flaw, fixed in v1.0.4",
          "image-resizer   v3.2.0   ✓ up to date"
        ]
      },
      scenario: "Like most apps, this one is built on code written by other people, called dependencies. A security warning has been published for one of them.",
      prompt: "What should the team do?",
      options: [
        "Nothing – the flaw is in someone else's code, not theirs",
        "Copy date-helper's code into the app so it's no longer a dependency",
        "Turn off the warning tool so it stops complaining",
        "Update date-helper to v1.0.4, and keep watching for new warnings"
      ],
      correctIndex: 3,
      keyPoints: ["a03"],
      explanation: "This is A03:2025 – Software Supply Chain Failures: risks from the outside code, tools and services an app is built from. Copying the code keeps the flaw and turning off warnings just hides it, so the team should update to the fixed version and keep checking. An app is only as safe as the code it borrows."
    },
    {
      evidence: {
        label: "Password reset page",
        lines: [
          "Forgot your password?",
          "Answer your security question to set a new one:",
          "What is your favourite colour?  [__________]"
        ]
      },
      scenario: "This password reset page works exactly as its designers planned, with no bugs.",
      prompt: "So what's the problem?",
      options: [
        "Insecure Design – the plan itself is weak, because a favourite colour is easy to guess or find online",
        "Injection – the answer box lets people type commands",
        "Cryptographic Failures – the question isn't encrypted",
        "Security Misconfiguration – the page has the wrong settings"
      ],
      correctIndex: 0,
      keyPoints: ["a06"],
      explanation: "This is A06:2025 – Insecure Design: the code does what it was told, but the idea is unsafe, because there are only a few common colours and people share their favourites online. No bug fix can rescue a weak plan, which is why teams ask 'how could this be misused?' before building (called threat modelling). A safer design sends a reset link to the user's email or phone."
    },
    {
      evidence: {
        label: "App update log",
        lines: [
          "Checking for updates...",
          "Downloading update from http://mirror7.files.example/notes-update.zip",
          "Digital signature: not checked",
          "Installing update..."
        ]
      },
      scenario: "A popular note-taking app updates itself like this.",
      prompt: "Which risk is this?",
      options: ["Broken Access Control", "Cryptographic Failures", "Software or Data Integrity Failures", "Security Logging & Alerting Failures"],
      correctIndex: 2,
      keyPoints: ["a08"],
      explanation: "This is A08:2025 – Software or Data Integrity Failures: the app installs whatever it downloads without checking its digital signature (a tamper-proof seal from the real developer). If someone swapped the file on the way, the app would install their version instead. Updates should always be signature-checked, and downloaded over HTTPS too."
    },
    {
      // A "line" question: the student clicks the line in the evidence that gives it away.
      type: "line",
      evidence: {
        label: "Checkout code (simplified)",
        lines: [
          "ask the payment service to take the money",
          "if the payment service doesn't answer:",
          "    mark the order as PAID   // don't keep customers waiting",
          "send the order to the warehouse"
        ]
      },
      correctLines: [2],
      scenario: "The payment service goes down for an hour, and hundreds of orders are sent out without being paid for.",
      prompt: "Click the line that let the unpaid orders go out.",
      keyPoints: ["a10"],
      explanation: "This is A10:2025 – Mishandling of Exceptional Conditions: when the payment service doesn't answer, this line marks the order as paid anyway, so the code 'fails open' and lets unpaid orders through – the comment shows it was meant kindly, to avoid keeping customers waiting. Safe code 'fails closed': when a check can't finish, it stops the order and shows a short, friendly message asking the customer to try again later. Planning for timeouts, crashes and odd inputs is part of security."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 10, message: "A perfect 10! You think like a real web security pro. 🏆" },
    { minScore: 7, message: "Impressive! You spotted most of the weak spots. Check the recap to master the rest." },
    { minScore: 4, message: "Solid effort on an Advanced challenge! Every tip below is a habit real developers use." },
    { minScore: 0, message: "This one's tough – even pros keep the OWASP list handy! Read the recap and have another go." }
  ]
});
