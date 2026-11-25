// The "Just Enough Access" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "just-enough-access",
  icon: "keycard",
  scene: "access",
  // A short reading page about the topic (see js/challenges.js): one section per key point below.
  primer: {
    heading: "How least privilege works",
    summary: "access", // a one-minute animated recap at the top of the primer (js/summaries/access.js)
    opening: {
      heading: "Why not give everyone every key?",
      paragraphs: [
        "Think of a hotel key card. It opens your room, and maybe the gym, but not other guests' rooms or the staff office. If you drop it, whoever picks it up can't get into much.",
        "Computers work the same way. Every account and app has permissions: the things it's allowed to see and do. Keeping them as small as the job allows is called least privilege, and it means mistakes and attackers can do less harm."
      ]
    },
    points: {
      justEnough: {
        paragraphs: [
          "It's tempting to hand out extra access 'just in case'. But each extra permission is one more thing that could go wrong, through a simple mistake or an attacker who takes over the account. And extras rarely get taken back later.",
          "Too little access causes trouble too: people who can't do their job often find workarounds, like borrowing someone else's login. And the rule isn't only for people: a program that only needs to read some information shouldn't be allowed to change or delete it."
        ]
      },
      standardAccount: {
        paragraphs: [
          "An administrator (admin) account can install software and change any setting. A standard account can do everyday things, like browsing, chatting and homework, but needs an admin's permission for big changes.",
          "Programs you run usually get your account's powers. So on a standard account, a harmful program you open by mistake usually can't install itself deep in the system or switch off your protection. On an admin account, it often can.",
          "On a standard account, a big change usually asks for an admin's password first: a useful pause to ask 'did I mean to do this?'"
        ]
      },
      checkAppPermissions: {
        paragraphs: [
          "A permission lets an app use part of your phone or your data, such as the camera, microphone, location, photos or contacts. A good test before you tap Allow: could the app still do its main job without it?",
          "If an app turns out to be harmful, or is ever hacked, every permission is more it could misuse. Many phones let you choose 'only while using the app', or a rough location instead of an exact one, and you can turn a permission off later in Settings. Most apps still work when you say no to something they don't need."
        ],
        example: {
          label: "A bus timetable app: what to allow",
          lines: [
            "Location      only while in use",
            "Notifications yes, bus alerts",
            "Contacts      no, not needed",
            "Microphone    no, not needed"
          ]
        }
      },
      accessByRole: {
        paragraphs: [
          "A role is a set of permissions for everyone who does the same job. You set permissions once per role, then give each person their role. When someone changes job, you change their role, and their access follows.",
          "The check must happen on the server (the computer that runs the website), not just on the page you see. Anyone can change what their own browser shows, so hiding a button isn't enough: the server should check everything the page asks it to do against the person's role. Skipping that is called Broken Access Control, one of the most common website weaknesses."
        ],
        example: {
          label: "Roles in a made-up sports club app",
          lines: [
            "Member:  book own sessions",
            "Coach:   see own teams' bookings",
            "Desk:    see all, cancel any",
            "Manager: change prices, add staff"
          ]
        }
      },
      smallBlastRadius: {
        paragraphs: [
          "The blast radius is how far the damage spreads when something goes wrong. Defenders assume that some account will be compromised (taken over by an attacker) one day, because even careful people get tricked, and passwords leak when websites are hacked.",
          "A ship is split into watertight sections, so a leak floods one section, not the whole ship. If your account can reach only what your job needs, an attacker who takes it over can reach only that too. That's why least privilege matters even for trusted people and apps: it isn't about them, but about whoever might take them over."
        ]
      },
      removeOldAccess: {
        paragraphs: [
          "Privilege creep is access that builds up over time. Someone moves from project to project and keeps the access from each one. Nobody gave them too much at once; it just never got taken away.",
          "Old access is easy to forget, so nobody is watching it. If that person's account is ever hacked, an attacker could use the forgotten access for a long time without anyone noticing. Good teams take access away on someone's last day or when they change job.",
          "You can tidy your own accounts too: remove apps you've connected, people you no longer need to share files with, and old devices still logged in."
        ]
      },
      ownLogins: {
        paragraphs: [
          "When a group shares one login, everyone gets everything that login can do, even people who need only a little of it. And when something goes wrong, the logs (records of who did what) only show which account did it, not which person.",
          "A shared password also spreads further than anyone means it to, and when one person leaves, everyone needs a new one. With their own logins, each person gets just the access their role needs, and removing one person affects nobody else. Your own login is yours alone: don't share it, even with a good friend."
        ]
      }
    }
  },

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
        "Anything that runs while Jamie is logged in, including malware, can get admin powers too, often with just one click",
        "It's fine as long as you have antivirus",
        "Admin accounts make the laptop run more slowly",
        "Admin accounts can't have a password"
      ],
      correctIndex: 0,
      keyPoints: ["standardAccount"],
      explanation: "Programs you run usually get your account's powers, so if Jamie opens malware (harmful software) it could install itself deep in the system or change any setting. Antivirus helps, but it can miss brand-new threats. A standard account for everyday use, switching to admin only when needed, limits what anything bad can do."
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
      scenario: "A role is a set of permissions given to everyone with the same job. Here, the office prints every student's report card.",
      prompt: "Click the role in this school portal that has more access than it needs.",
      keyPoints: ["accessByRole"],
      explanation: "Students only need to see their own grades, so 'Edits grades' should be taken away from the Student role. Just hiding an Edit button on the page isn't enough – the server itself must refuse the change, or it's Broken Access Control, the #1 risk in the OWASP Top 10 (a well-known list of the biggest website security risks). Teachers need to edit their own classes' grades, and the office sees everyone's grades for reports but can't change them."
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
