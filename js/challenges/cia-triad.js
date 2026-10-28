// The "CIA Triad" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "cia-triad",
  icon: "🔺",
  scene: "triad",
  title: "CIA Triad: The Big Three",
  summary: "Secret, correct, ready – which one is under attack?",
  difficulty: "Beginner",
  minutes: 5,
  intro: "The CIA Triad – nothing to do with the spy agency! – is security's big three: Confidentiality (only the right people see data), Integrity (data isn't changed without permission) and Availability (systems and data work when they're needed). Nearly every security problem hurts at least one of them, so asking 'which one?' is a handy way to work out what's at stake.",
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

  // "Which part?" questions always list the options (and the sort question its groups) in the same order: C, I, A.
  questions: [
    {
      // A "sort" question: the student puts each item in its group, then presses Check.
      type: "sort",
      prompt: "Something has gone wrong in each case below. Which part of the triad does each one break?",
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
      prompt: "The night before a big deadline, the school's homework website is flooded with fake traffic and shows this page to everyone. Which part of the triad is under attack?",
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
      prompt: "Overnight, someone without permission changed a price on the PixelPlaza online shop. Which change would best protect PixelPlaza's prices?",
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
      evidence: {
        label: "Download page",
        lines: [
          "QuickNotes 4.2 for Windows",
          "Size:      18.4 MB",
          "Checksum:  9f2c 41ab 77e0 c3d1"
        ]
      },
      prompt: "A checksum is a short 'fingerprint' worked out from a file. After downloading, you can work it out again: if it matches, you got exactly the file the site published. Which part of the triad does this mainly protect?",
      options: ["Confidentiality", "Integrity", "Availability"],
      correctIndex: 1,
      keyPoints: ["integrity"],
      explanation: "Checksums protect integrity: if even one tiny part of the file was changed or damaged on the way, the fingerprint wouldn't match. They don't hide the file (confidentiality) or keep the site online (availability). That's why careful download sites publish checksums next to their files."
    },
    {
      evidence: {
        label: "Sam's backup settings",
        lines: [
          "Back up:     Photos, Homework",
          "How often:   Every night",
          "Copy kept:   External drive"
        ]
      },
      prompt: "Sam's laptop makes a backup – a spare copy of the files – like this. One day the laptop's drive breaks completely. Which part of the triad did the backup mainly protect?",
      options: ["Confidentiality", "Integrity", "Availability"],
      correctIndex: 2,
      keyPoints: ["availability"],
      explanation: "Backups protect availability: if the original breaks, gets lost or is locked by ransomware (software that locks your files and demands payment), the data can still be used. They can also help integrity, because you can restore a clean copy if files get changed. Keeping a backup somewhere separate is one of the best habits you can have."
    },
    {
      evidence: {
        label: "Stolen laptop – encrypted file",
        lines: [
          "report.docx, opened without key:",
          "8f3a 91c2 0b7e d4a9 5c13 e86f",
          "77d2 a01b 3fe9 c45a 0d68 b2c7"
        ]
      },
      prompt: "Encryption scrambles data so it can only be read with the right key. A thief steals a laptop with an encrypted drive and sees only this. Which part of the triad did encryption protect?",
      options: ["Confidentiality", "Integrity", "Availability"],
      correctIndex: 0,
      keyPoints: ["confidentiality"],
      explanation: "Encryption protects confidentiality: without the key, the thief sees scrambled nonsense instead of the real report. The laptop is still gone, so encryption doesn't help availability – that's what backups are for. Most phones and laptops can turn on drive encryption in their settings."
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
      prompt: "Ransomware has locked Harbor Logistics' files so staff can't open them, and the criminals have also stolen copies. Which parts of the triad are hit?",
      options: ["Confidentiality", "Integrity", "Availability"],
      correctIndexes: [0, 2],
      keyPoints: ["availability", "confidentiality"],
      explanation: "Two parts are hit: locked files are an availability problem, and stolen copies that could be posted online are a confidentiality problem. The files aren't changed to trick anyone – they're locked so nobody can use them – so integrity isn't the main harm. One incident can hit more than one part, which is why it's worth checking all three every time."
    },
    {
      prompt: "A hospital locks its patient records so tightly that, during a night-time emergency, the doctor treating a patient can't open their records. Which part of the triad has been forgotten?",
      options: ["Confidentiality", "Integrity", "Availability"],
      correctIndex: 2,
      keyPoints: ["availability"],
      explanation: "Availability: the right person couldn't get to the data when it was really needed. Security is a balance – protecting confidentiality so hard that the right people can't get in is a problem too. Good systems keep records private but still let the right staff in quickly, for example with emergency access that is recorded and checked afterwards."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 8, message: "A perfect 8! You can spot the big three in any problem. 🔺" },
    { minScore: 6, message: "Great work! You've got a sharp eye for what's at stake. Check the recap to lock it in." },
    { minScore: 3, message: "Good start! Look over the big three below and have another go." },
    { minScore: 0, message: "The big three take a little practice! Read the recap and try again – you'll spot them in no time." }
  ]
});
