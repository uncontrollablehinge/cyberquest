// The "CIA Triad" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "cia-triad",
  icon: "triad",
  scene: "triad",
  // A short reading page about the topic (see js/challenges.js): one section per key point below.
  primer: {
    heading: "What security protects",
    summary: "triad", // a one-minute animated recap at the top of the primer (js/summaries/triad.js)
    opening: {
      heading: "What is the CIA Triad?",
      paragraphs: [
        "Think of the photos on your phone. You want nobody else nosing through them, you want them to stay as you took them, and you want them there when you open the app. Those three wishes are the CIA Triad (a triad is a group of three).",
        "Security experts use the three as a checklist: can the wrong people see it, has it been changed without permission, or can the right people no longer use it? One problem can hit more than one part, so check all three."
      ]
    },
    points: {
      confidentiality: {
        paragraphs: [
          "Confidentiality means only the people who are meant to see information can see it. Leaks aren't always attacks: a message forwarded to the wrong group chat, or a password on a sticky note others can see, lets the wrong people in too.",
          "Access control is the set of rules about who can open what, and a strong password helps prove it's really you. Encryption scrambles data so it can only be read with the right key (a secret value, a bit like a password), so even a stolen copy stays unreadable without it."
        ],
        example: {
          label: "Encryption hides what a message says",
          lines: [
            "Message:   meet at the gate",
            "Scrambled: Xq7#vL2!pZ9@kW4m",
            "With key:  meet at the gate"
          ]
        }
      },
      integrity: {
        paragraphs: [
          "Integrity means you can trust that data is right: nobody changed it without permission, and nothing damaged it by accident, such as a download that broke halfway. A bus timetable isn't secret, but it still has to be right.",
          "Edit permissions let many people view something but only a few change it, and a change history shows who changed what and when, so a surprise edit can be spotted and fixed. A checksum is a short 'fingerprint' worked out from a whole file: change even one letter and it comes out different, so a copy that doesn't match the maker's published fingerprint isn't exactly what they made."
        ],
        example: {
          label: "One letter changed, new fingerprint",
          lines: [
            "notes.pdf  →  a41f…9c07",
            "One letter changed:",
            "notes.pdf  →  e8b2…13d5"
          ]
        }
      },
      availability: {
        paragraphs: [
          "Availability means systems and data work when the right people need them. It can fail by accident, like a broken hard drive, or on purpose: a denial-of-service attack usually floods a website or game server (the computer that runs it) with so much fake traffic that real users can't get through.",
          "Backups (spare copies kept somewhere separate, out of reach of whatever hit the first copy) help you recover. But security is also a balance: lock things so tightly that the right people can't get in, and you've broken availability yourself."
        ]
      }
    }
  },

  title: "CIA Triad: The Big Three",
  summary: "Secret, correct, ready – which one is under attack?",
  difficulty: "Beginner",
  intro: "The CIA Triad – nothing to do with the spy agency! – is security's big three: Confidentiality (only the right people see data), Integrity (data isn't changed without permission) and Availability (systems and data work when they're needed).",
  disclaimer: "All people, companies and websites in this quiz are made up.",

  // The three parts of the triad. The results recap lists them in this order: C, I, A.
  recapTitle: "The big three – check all of them",
  keyPoints: {
    confidentiality: {
      name: "Confidentiality (keep it secret)",
      tip: "Only the right people can see the data. Defences include encryption, strong passwords and access control."
    },
    integrity: {
      name: "Integrity (keep it correct)",
      tip: "Data is only changed by people allowed to change it. Defences include checksums, edit permissions and a record of every change."
    },
    availability: {
      name: "Availability (keep it ready)",
      tip: "Systems and data work when they're needed. Defences include backups, spare equipment and protection from floods of fake traffic."
    }
  },

  // "Which part?" questions and the sort questions' groups always list the parts in the same order: C, I, A.
  questions: [
    {
      // A "sort" question: the student puts each item in its group, then presses Check.
      type: "sort",
      scenario: "Something has gone wrong in each case below.",
      prompt: "Which part of the triad does each one break?",
      groups: ["Confidentiality", "Integrity", "Availability"],
      items: [
        { text: "A hacker reads a classmate's private messages", group: 0 },
        { text: "Someone changes the marks in a gradebook", group: 1 },
        { text: "A power cut takes the library's book catalogue offline all day", group: 2 },
        { text: "A list of every student's home address is posted online", group: 0 },
        { text: "A virus quietly changes numbers in the club's budget spreadsheet", group: 1 },
        { text: "The exam hall's Wi-Fi stops working just before an online test", group: 2 }
      ],
      keyPoints: ["confidentiality", "integrity", "availability"],
      explanation: "Reading someone's private messages and posting everyone's home addresses break confidentiality, because people who shouldn't see the information can. Changing marks in a gradebook and quietly changing numbers in a spreadsheet break integrity: the data is no longer correct, even if nobody notices at first. A power cut and broken Wi-Fi are availability problems – nothing is stolen or changed, but people can't use what they need when they need it."
    },
    {
      evidence: {
        label: "What students see at 9 pm",
        lines: [
          "homework.westfield-school.example",
          "",
          "503 – Service Unavailable",
          "The site is too busy. Try later."
        ]
      },
      scenario: "The night before a big deadline, the school's homework website is flooded with fake traffic and shows this page to everyone.",
      prompt: "Which part of the triad is under attack?",
      options: ["Confidentiality", "Integrity", "Availability"],
      correctIndex: 2,
      keyPoints: ["availability"],
      explanation: "This is availability: systems and data should work when the people who need them try to use them. Flooding a website with fake traffic so real users can't get in is called a denial-of-service attack. Nothing was stolen or changed – the site just isn't there when it's needed."
    },
    {
      evidence: {
        label: "PixelPlaza shop – price list",
        lines: [
          "Game            Yesterday  Today",
          "Star Racers     59.99      0.59",
          "Moon Miners     49.99      49.99"
        ]
      },
      scenario: "Overnight, someone without permission changed a price on the PixelPlaza online shop.",
      prompt: "Which change would best protect PixelPlaza's prices?",
      options: [
        "Only let a few staff edit prices, and record every change",
        "Encrypt the price list",
        "Back the shop up every night",
        "Make the website load faster"
      ],
      correctIndex: 0,
      keyPoints: ["integrity"],
      explanation: "Prices need to stay correct, so the best protection is limiting who can change them and keeping a record of every change – then an unexpected edit is blocked, or spotted and traced straight away. Encrypting the price list doesn't help: the prices aren't a secret (every shopper needs to see them), and encryption doesn't stop someone who gets in from changing them. A nightly backup would let you put the right price back the next day, but it doesn't stop the change happening, and a faster website has nothing to do with who can edit."
    },
    {
      // A "sort" question: the student puts each item in its group, then presses Check.
      type: "sort",
      scenario: "Every defence below mainly protects one part of the triad.",
      prompt: "Which part does each one protect?",
      groups: ["Confidentiality", "Integrity", "Availability"],
      items: [
        { text: "An encrypted laptop drive", group: 0 },
        { text: "A privacy screen on your phone", group: 0 },
        { text: "A checksum next to a download", group: 1 },
        { text: "A digital signature that proves an app update really came from its maker", group: 1 },
        { text: "A nightly backup on an external drive", group: 2 },
        { text: "A spare server that takes over if the main one breaks", group: 2 }
      ],
      keyPoints: ["confidentiality", "integrity", "availability"],
      explanation: "An encrypted drive and a privacy screen protect confidentiality: they stop the wrong people reading your data, even though a thief still has the laptop. A checksum (a short 'fingerprint' worked out from a file) and a digital signature (a tamper-proof seal from the real maker) protect integrity: if anything was changed on the way, they won't match. A nightly backup (a spare copy of your files, kept somewhere separate) and a spare server protect availability: if something breaks, gets lost or is locked by ransomware, you can keep going."
    },
    {
      evidence: {
        label: "Message on every office computer",
        lines: [
          "YOUR FILES ARE LOCKED.",
          "Pay us to unlock them.",
          "Don't pay, and we post copies",
          "of your files online."
        ]
      },
      // A "multi" question: the student ticks every part that is hit, then presses Check.
      type: "multi",
      scenario: "Ransomware has locked Harbor Logistics' files so staff can't open them, and the criminals have also stolen copies.",
      prompt: "Which parts of the triad are mainly hit?",
      options: ["Confidentiality", "Integrity", "Availability"],
      correctIndexes: [0, 2],
      keyPoints: ["availability", "confidentiality"],
      explanation: "Two parts are mainly hit: locked files are an availability problem, and stolen copies that could be posted online are a confidentiality problem. Ransomware does change the files without permission, which touches integrity, but the harm that matters is that nobody can use them – so availability is what's mainly hit, not integrity. One incident can hit more than one part, which is why it's worth checking all three every time."
    },
    {
      scenario: "A hospital locks its patient records so tightly that, during a night-time emergency, the doctor treating a patient can't open their records.",
      prompt: "Which part of the triad has been forgotten?",
      options: ["Confidentiality", "Integrity", "Availability"],
      correctIndex: 2,
      keyPoints: ["availability"],
      explanation: "Availability: the right person couldn't get to the data when it was really needed. Security is a balance – protecting confidentiality so hard that the right people can't get in is a problem too. Good systems keep records private but still let the right staff in quickly, for example with emergency access that is recorded and checked afterwards."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 6, message: "A perfect 6! You can spot the big three in any problem. 🔺" },
    { minScore: 4, message: "Great work! You've got a sharp eye for what's at stake. Check the recap to lock it in." },
    { minScore: 2, message: "Good start! Look over the big three below and have another go." },
    { minScore: 0, message: "The big three take a little practice! Read the recap and try again – you'll spot them in no time." }
  ]
});
