// The "Just Enough Access" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "just-enough-access",
  icon: "🗝️",
  scene: "access",
  title: "Just Enough Access",
  summary: "Who needs the keys? Give everyone just enough access – and no more.",
  difficulty: "Intermediate",
  intro: "The Principle of Least Privilege means people, apps and systems should get only the access (or privileges) they need to do their job – and no more. Then, if one of them is ever taken over by an attacker, the damage it can do stays small.",
  disclaimer: "Intermediate (medium) challenge: a step up from the Beginner ones. All people, apps, companies and websites here are made up.",

  // The least-privilege habits this quiz teaches. The results recap lists them in this order.
  recapTitle: "Least-privilege habits to remember",
  keyPoints: {
    justEnough: {
      name: "Just enough, no more",
      tip: "Give every person, app and system only the access its job needs – not everything, and not nothing."
    },
    standardAccount: {
      name: "Use a standard account day to day",
      tip: "Switch to an admin account only when you need to install or change something."
    },
    checkAppPermissions: {
      name: "Check app permissions",
      tip: "Allow only what an app's job needs, and turn off permissions it doesn't use."
    },
    accessByRole: {
      name: "Give access by role",
      tip: "Set permissions for each role, like student, teacher or office staff, and make the server enforce them."
    },
    smallBlastRadius: {
      name: "Keep the blast radius small",
      tip: "Assume any account could be hacked one day, and limit what it could reach."
    },
    removeOldAccess: {
      name: "Remove access that's no longer needed",
      tip: "Review who has access regularly, so privilege creep doesn't pile up."
    },
    ownLogins: {
      name: "Everyone gets their own login",
      tip: "No shared accounts: individual logins limit what each person can do and show who did what."
    }
  },

  questions: [
    {
      scenario: "A new student helper joins the school library to check books in and out and put them back on the shelves.",
      prompt: "Which access should they get on the library system?",
      options: [
        "Full administrator access, in case they ever need it",
        "Access to check books in and out – nothing else",
        "The head librarian's login, so they don't need their own account",
        "No access at all – they should ask the librarian every time"
      ],
      correctIndex: 1,
      keyPoints: ["justEnough"],
      explanation: "This is the Principle of Least Privilege: give each person only the access they need to do their job, and no more. Full admin access or a borrowed login is far more than shelving books needs, while no access at all stops them doing the job. 'Just enough' is the sweet spot."
    },
    {
      evidence: {
        label: "App permission request",
        lines: [
          "BrightBeam Torch would like to:",
          "  • Use the camera flash",
          "  • Read your contacts",
          "  • Know your precise location",
          "  • Use the microphone"
        ]
      },
      // A "multi" question: the student ticks every permission to allow, then presses Check.
      type: "multi",
      scenario: "You've just installed BrightBeam Torch, a free app that turns your phone's light on.",
      prompt: "Which permissions should you allow?",
      options: [
        "Use the camera flash",
        "Read your contacts",
        "Know your precise location",
        "Use the microphone"
      ],
      correctIndexes: [0],
      keyPoints: ["checkAppPermissions"],
      explanation: "A torch only needs the light, so the camera flash is the only permission its job needs. Every extra permission is more that an attacker could misuse if the app turned out to be malicious or was ever hacked. This is least privilege for applications, and it's worth checking every app you install this way."
    },
    {
      evidence: {
        label: "Family laptop – account settings",
        lines: [
          "Account:    jamie",
          "Type:       Administrator",
          "Used for:   games, browsing,",
          "            homework"
        ]
      },
      scenario: "Jamie uses an administrator (admin) account – one that can install software and change any setting – for everything on the family laptop.",
      prompt: "Why is that risky?",
      options: [
        "Anything that runs while Jamie is logged in, including malware, gets admin powers too",
        "It's fine as long as you have antivirus",
        "Admin accounts make the laptop run more slowly",
        "Admin accounts can't have a password"
      ],
      correctIndex: 0,
      keyPoints: ["standardAccount"],
      explanation: "Programs you run get the same powers as your account, so if Jamie opens malware (harmful software) it could install itself deep in the system or change any setting. Antivirus helps, but it can miss brand-new threats. A standard account for everyday use, switching to admin only when needed, limits what anything bad can do."
    },
    {
      // A "line" question: the student clicks the line in the evidence that gives it away.
      // headerLines: 1 keeps the column headings from being picked.
      type: "line",
      evidence: {
        label: "School portal – role permissions",
        lines: [
          "Role     Sees grades  Edits grades",
          "Student  own only     yes",
          "Teacher  own classes  yes",
          "Office   everyone's   no"
        ]
      },
      headerLines: 1,
      correctLines: [1],
      scenario: "A role is a set of permissions given to everyone with the same job.",
      prompt: "Click the role in this school portal that has more access than it needs.",
      keyPoints: ["accessByRole"],
      explanation: "Students only need to see their own grades, so 'Edits grades' should be taken away from the Student role. Just hiding an Edit button on the page isn't enough – the server itself must refuse the change, or it's Broken Access Control, the #1 risk in the OWASP Top 10. Teachers need to edit their own classes' grades, and the office sees everyone's grades for reports but can't change them."
    },
    {
      evidence: {
        label: "Two companies, one stolen password",
        lines: [
          "Company A:  Leo's account can open  →  every file in the company",
          "Company B:  Leo's account can open  →  only the Design team folder"
        ]
      },
      scenario: "At both companies, an attacker tricks Leo with a phishing email, steals his password and logs in as him.",
      prompt: "Why is Company B much better off?",
      options: [
        "Company B's attacker can't log in at all",
        "The attacker can reach far less, so the damage stays small",
        "Company B will automatically find out who the attacker is",
        "There's no difference – a hacked account is a hacked account"
      ],
      correctIndex: 1,
      keyPoints: ["smallBlastRadius"],
      explanation: "Leo's account is compromised (taken over by an attacker) at both companies, but at Company B it can only reach one folder. How far the damage can spread is called the blast radius, and least privilege keeps it small. You can't stop every account from ever being hacked, but you can limit what a hacked account can do."
    },
    {
      // A "switches" question: the student flips each setting to its safe state, then presses Check.
      type: "switches",
      panelTitle: "Database account: news_site",
      settings: [
        { name: "Read the articles table", startsOn: true, safeOn: true },
        { name: "Read every other table", startsOn: true, safeOn: false },
        { name: "Change any table", startsOn: true, safeOn: false },
        { name: "Delete from any table", startsOn: true, safeOn: false }
      ],
      scenario: "A database account is the login a website uses to fetch its data. The GreenValley News website only ever shows articles to readers, but its account, news_site, can do anything.",
      prompt: "Which way should each permission be?",
      keyPoints: ["justEnough", "smallBlastRadius"],
      explanation: "The website's only job is showing articles, so 'Read the articles table' stays On, and reading every other table, changing and deleting should all be Off. Then, if the website were ever hacked, an attacker could read articles but couldn't change or delete anything – the blast radius stays small. A longer password and backups are good habits, but they don't limit what a hacked website can do."
    },
    {
      evidence: {
        label: "Robotics Club shared drive – who has access",
        lines: [
          "Ms Tan (club teacher)    Owner",
          "Priya (member)           Can edit",
          "Omar (member)            Can edit",
          "Ben (left last year)     Can edit"
        ]
      },
      scenario: "Ben left the Robotics Club last year.",
      prompt: "What's the problem, and what should Ms Tan do?",
      options: [
        "Nothing – Ben might come back one day",
        "Make Ben the owner so he takes responsibility",
        "Delete the whole drive and start again",
        "It's privilege creep: remove Ben's access, and check the list regularly"
      ],
      correctIndex: 3,
      keyPoints: ["removeOldAccess"],
      explanation: "This is privilege creep: access that piles up over time and never gets taken away. If Ben's account were ever hacked, the attacker could change the club's work too. Removing access when someone no longer needs it, and reviewing the list regularly, keeps access 'just enough'."
    },
    {
      evidence: {
        label: "Note stuck to the café till",
        lines: [
          "Till & stock system",
          "Login for ALL staff:",
          "user: cornercafe",
          "pass: Welcome1"
        ]
      },
      scenario: "Every worker at Corner Café, from new weekend staff to the manager, uses this one login. It can change prices, give refunds and see all the takings.",
      prompt: "What's the best fix?",
      options: [
        "Give each worker their own login with only the access their job needs",
        "Change the shared password every month",
        "Only let the manager know the password",
        "Write the password somewhere less obvious"
      ],
      correctIndex: 0,
      keyPoints: ["ownLogins"],
      explanation: "One shared login gives every worker every permission, and if something goes wrong nobody can tell who did it. Individual logins let the café give weekend staff just the till, and the manager refunds and prices, so one leaked login can do far less. Changing, hiding or restricting the shared password fixes neither problem, and the manager-only option stops staff doing their jobs."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 8, message: "A perfect 8! You know exactly who should get the keys. 🗝️" },
    { minScore: 6, message: "Great work! You've got a good eye for too much access. Check the recap to lock in the rest." },
    { minScore: 3, message: "Good effort! Least privilege takes practice. Read the habits below and have another go." },
    { minScore: 0, message: "Access is trickier than it looks! Read the habits below and have another go – you'll get there." }
  ]
});
