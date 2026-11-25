// The "Password Power-Up" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "password-power-up",
  icon: "password-field",
  scene: "password",
  labs: ["password-strength"], // offered as "Try it hands-on" on the results screen
  // A short reading page about the topic (see js/challenges.js): one section per key point below.
  primer: {
    heading: "How passwords get guessed",
    summary: "passwords", // a one-minute animated recap at the top of the primer (js/summaries/passwords.js)
    opening: {
      heading: "How do attackers get passwords?",
      paragraphs: [
        "A password keeps an account safe only as long as nobody can guess it. Attackers don't guess by hand: a computer can try billions of passwords a second, especially against a stolen copy of a hacked website's scrambled passwords.",
        "So a good password isn't one that looks clever. It's one that would take a computer far too long to reach, and that isn't used anywhere else. The sections below show how."
      ]
    },
    points: {
      goLong: {
        paragraphs: [
          "Each character you add multiplies the number of passwords a computer has to try, so making a password longer helps far more than swapping in a symbol.",
          "The easiest way to get length is a passphrase: six or more words picked at random, like a strange little sentence. Let dice, a word list or a password manager pick them rather than choosing a phrase that means something to you, because attackers guess whole words and well-known phrases too."
        ],
        example: {
          label: "Lowercase letters, a billion guesses a second",
          lines: [
            " 6 letters: under a second",
            "10 letters: about a day and a half",
            "12 letters: about 3 years",
            "14 letters: about 2,000 years"
          ]
        }
      },
      skipPatterns: {
        paragraphs: [
          "Attackers don't start with random guesses. They start with what people really choose: lists of the most common passwords, dictionary words, names, sports teams, years, dates and keyboard runs like qwerty.",
          "They also try the usual ways of dressing up a word: a capital at the start, a year or ! at the end, and letters swapped for look-alike numbers or symbols. A computer tries all of those automatically, so they add almost nothing."
        ],
        example: {
          label: "Guessed early: each follows a pattern",
          lines: [
            "Password1",
            "dragon2025!",
            "L1verpool#",
            "qwertyuiop"
          ]
        }
      },
      actOnAlerts: {
        paragraphs: [
          "Getting locked out, or an email about a login from a device or place you don't recognise, can mean someone is trying your password right now.",
          "Don't ignore it, and don't use a link in the alert to sort it out (it could be phishing). Open the app or website yourself, change the password, and check the account's list of recent logins or devices if it has one.",
          "If you were the one who mistyped your password, that's fine: it shows the lock is working."
        ]
      },
      uniquePasswords: {
        paragraphs: [
          "Websites get hacked, and lists of their users' emails and passwords get shared among attackers. They then try each email and password on lots of other sites, hoping people used the same one. This is called credential stuffing.",
          "If every account has its own password, a leak from one site stays a problem for that site only. Start with the accounts that matter most: your email (it can reset the others), then anything with money or your photos."
        ]
      },
      passwordManager: {
        paragraphs: [
          "Nobody can remember a long, different password for every account. A password manager is an app that does it for you: it creates strong random passwords, keeps them locked behind one main password, and fills them in when you log in.",
          "It helps against phishing too: most fill a password in only on the site it was saved for, so on a look-alike site the box stays empty, which is a useful warning.",
          "Your browser or phone may already have one built in. Make its main password a long passphrase, and ask a parent or carer before installing a new app."
        ]
      },
      turnOnMfa: {
        paragraphs: [
          "Multi-factor authentication (MFA) means logging in takes two different kinds of proof: something you know (your password) plus something you have, like a code from your phone or an authenticator app, or something you are, like your fingerprint.",
          "It's usually in an account's security settings, under a name like '2-step verification' or 'two-factor'.",
          "Never share an MFA code with anyone, even someone who says they're from the company. A code is a one-time key, and asking for it is a classic phishing trick."
        ]
      }
    }
  },

  title: "Password Power-Up",
  summary: "Can your password survive a brute-force attack?",
  difficulty: "Beginner",
  intro: "A brute-force attack is when a computer tries password after password, super fast, until one works. Find out what makes a password take years to guess instead of seconds – and how to stay safe even if a password gets out.",
  disclaimer: "All example passwords, people and websites in this quiz are made up. Never type your real password into a quiz or share it with anyone.",

  // The habits this quiz teaches. Questions refer to them by key (e.g. "goLong").
  recapTitle: "Password power-ups to remember",
  keyPoints: {
    goLong: {
      name: "Go long with a passphrase",
      tip: "Every extra character multiplies the guesses needed: at a billion guesses a second, trying every 8-letter lowercase password takes about 3.5 minutes, but every 16-letter one takes over a million years. Attackers guess whole words too, so a passphrase needs six or more random, unrelated words: each one multiplies the guesses by thousands, and it's still easy to remember (just don't use one from this quiz!)."
    },
    skipPatterns: {
      name: "Skip predictable patterns",
      tip: "Words, names, birthdays, 'Summer2024!' and swaps like @ for a are the first things attackers try. Song lyrics and famous quotes are easy to guess too."
    },
    actOnAlerts: {
      name: "Take lockouts and login alerts seriously",
      tip: "If you're locked out or warned about a login you didn't make, someone may be guessing. Change that password straight away."
    },
    uniquePasswords: {
      name: "One account, one password",
      tip: "Never reuse a password, so one leak can't unlock your other accounts."
    },
    passwordManager: {
      name: "Let a password manager remember them",
      tip: "It creates and stores a strong, different password for every account, so you only have to remember one."
    },
    turnOnMfa: {
      name: "Turn on multi-factor authentication",
      tip: "A code on your phone or an app blocks most attackers even if they get your password, as long as you never share it. Start with your email."
    }
  },

  questions: [
    {
      prompt: "What is a brute-force attack?",
      options: [
        "Tricking someone into telling you their password",
        "A computer trying password after password until one works",
        "Smashing a computer to get the data out",
        "A virus that deletes your saved passwords"
      ],
      correctIndex: 1,
      keyPoints: ["goLong"],
      explanation: "A brute-force attack is guessing done by a computer at huge speed: it keeps trying passwords until one works. Tricking someone into giving you their password is a different attack, called phishing. Brute force needs no tricks, just lots of guesses, so the more possible passwords there are, the safer you are."
    },
    {
      scenario: "A phone PIN has 4 digits, each from 0 to 9.",
      prompt: "How many different PINs are possible?",
      options: ["100", "1,000", "10,000", "1,000,000"],
      correctIndex: 2,
      keyPoints: ["goLong"],
      explanation: "There are 10 choices for each of the 4 digits, so 10 × 10 × 10 × 10 = 10,000 possible PINs. A computer making about a billion guesses a second could try them all in well under a second. That's why short passwords and PINs need extra protection, like your phone locking after a few wrong tries."
    },
    {
      // A "sort" question: the student puts each item in its group, then presses Check.
      type: "sort",
      prompt: "Which of these passwords would a computer guess quickly, and which would take it ages?",
      groups: ["Guessed quickly", "Takes ages"],
      items: [
        { text: "P@55w0rd!", group: 0 },
        { text: "qwerty123", group: 0 },
        { text: "Tr0ub4dor", group: 0 },
        { text: "cactus-orbit-velvet-lantern-drum-fjord", group: 1 },
        { text: "Pancake-Glacier-Banjo-Moss-Rocket-Tulip", group: 1 },
        { text: "koala spoon meadow tuba pixel harbor", group: 1 }
      ],
      keyPoints: ["goLong", "skipPatterns"],
      explanation: "Length wins: every extra character multiplies the number of guesses. Attackers guess whole words too, but with six random words each passphrase (a password made of several words) has thousands of choices for every word, so trying them all would take a computer millions of years. The short ones fall fast – swapping 'a' for '@' or 'o' for '0' doesn't help, because attackers' computers try those swaps on every dictionary word, and 'qwerty' is just a row of keys that's on every list of common passwords. Capitals and symbols matter far less than length."
    },
    {
      scenario: "Mia's password is 'Summer2024!'. It has a capital letter, numbers and a symbol.",
      prompt: "Why is it still easy to guess?",
      options: [
        "It needs more symbols, like 'Summer2024!!!'",
        "It follows a common pattern: a word, a year, then '!'",
        "Trick question – it's a strong password"
      ],
      correctIndex: 1,
      keyPoints: ["skipPatterns"],
      explanation: "In a dictionary attack, the computer tries real words, names, dates and popular patterns first, before random letters. 'Word + year + !' is one of the most common patterns there is, so the capital, numbers and symbol barely help. Adding more '!'s is a pattern attackers expect too."
    },
    {
      scenario: "Your game account locks for 15 minutes after 5 wrong passwords.",
      prompt: "How does this protect you?",
      options: [
        "It makes your password longer",
        "It doesn't – it's just annoying",
        "It stops an attacker's computer from making millions of guesses on the site"
      ],
      correctIndex: 2,
      keyPoints: ["actOnAlerts"],
      explanation: "Brute force needs huge numbers of guesses, but at 5 tries every 15 minutes, even the 10,000 four-digit PINs would take about 3 weeks. Slowing guessers down is the website's job, so a lockout means it's working. If you get locked out or warned about a login you didn't try, change your password."
    },
    {
      // An "order" question: the steps are written in the right order, and shuffled for the student.
      type: "order",
      scenario: "PixelQuest, a game site, was hacked and its passwords were leaked. You used the same password for your email.",
      prompt: "Put what happens next in order.",
      steps: [
        "PixelQuest is hacked and its list of passwords leaks",
        "Attackers find your email address and password in the leaked list",
        "They try the same email and password on your email account",
        "It works, because you used the same password there"
      ],
      keyPoints: ["uniquePasswords", "passwordManager"],
      explanation: "Attackers know people reuse passwords, so they try leaked logins on lots of other sites – this is called credential stuffing. The last step only works because the same password was used twice, so a different password for every account breaks the chain. A password manager (an app that safely remembers your passwords for you) makes that easy."
    },
    {
      scenario: "An attacker guessed Sam's password, but Sam has multi-factor authentication turned on.",
      prompt: "What happens when the attacker tries to log in?",
      options: [
        "They get straight in – the password was right",
        "They're stuck, because they also need the code sent to Sam's phone",
        "Sam's password changes automatically"
      ],
      correctIndex: 1,
      keyPoints: ["turnOnMfa"],
      explanation: "Multi-factor authentication (MFA) means logging in needs a second proof that it's really you, like a code on your phone, as well as your password. The attacker has Sam's password but not Sam's phone, so they're stuck. Turn MFA on for your email and other important accounts."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 7, message: "Perfect score! Your password skills are fully powered up. ⚡" },
    { minScore: 5, message: "Great work! You know how attackers guess. Check the power-ups below to lock things down even tighter." },
    { minScore: 3, message: "Good start! Password maths is full of surprises. Look over the power-ups below and have another go." },
    { minScore: 0, message: "Passwords are trickier than they look! Have another go – you'll power up fast." }
  ]
});
