// The "Spot the Bug" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "spot-the-bug",
  icon: "🐞",
  scene: "code",
  title: "Spot the Bug: Secure Code Review",
  summary: "Can you find the security flaw before attackers do?",
  difficulty: "Advanced",
  intro: "Code review means reading code carefully before it goes live, hunting for mistakes an attacker could use. Each question shows a few lines of made-up code – you don't need to know how to program, because every question says what the code does.",
  disclaimer: "Advanced challenge. All code, passwords and apps here are made up and simplified.",

  // The code review checklist. The results recap lists it in this order.
  recapTitle: "Your code review checklist",
  keyPoints: {
    secrets: {
      name: "Keep secrets out of code",
      tip: "Store passwords and keys in protected settings, never in the code, and change any that leak."
    },
    permissions: {
      name: "Check permission on the server",
      tip: "Check who is asking on every request. Hiding a button isn't security."
    },
    trustInput: {
      name: "Never trust the browser",
      tip: "Anything a browser sends can be changed. The server looks up prices and decides for itself."
    },
    randomness: {
      name: "Use secure randomness",
      tip: "Codes and tokens need a cryptographically secure random generator, enough length and an expiry."
    },
    logging: {
      name: "Log events, not secrets",
      tip: "Record who did what and whether it worked, never passwords or keys."
    },
    uploads: {
      name: "Treat uploads as dangerous",
      tip: "Check what a file really contains, rename it, limit its size and store it where it can't run."
    },
    sessions: {
      name: "End sessions on the server",
      tip: "Logging out must end the session on the server, and sessions should expire."
    },
    review: {
      name: "Review every change",
      tip: "A second pair of eyes plus automatic checks catch bugs before attackers do."
    }
  },

  questions: [
    {
      // A "line" question: the student clicks the line in the evidence that gives it away.
      type: "line",
      evidence: {
        label: "Code: connect to the database",
        lines: [
          "// connect to the school database",
          "db.connect('admin',",
          "           'Sup3rS3cret!')",
          "students = db.read('students')",
          "showList(students)"
        ]
      },
      correctLines: [2],
      scenario: "This code is in a project the whole team shares.",
      prompt: "Click the line that puts the school database at risk.",
      keyPoints: ["secrets"],
      explanation: "This line writes the database password straight into the code – a hard-coded secret – so anyone who can see the code (teammates, contractors, or the whole internet if it's ever shared publicly) now has it, and old copies of code are hard to clean up. Real projects keep secrets outside the code, in protected settings or a secrets manager. A password that leaks this way should be changed straight away, however long it is."
    },
    {
      evidence: {
        label: "Code: on the school server",
        lines: [
          "// called when 'Delete' is clicked",
          "function deleteUser(id) {",
          "  // only admins should do this",
          "  db.delete('users', id)",
          "}"
        ]
      },
      scenario: "The server is the computer that runs the school website. Any logged-in student's browser can ask it to run this code.",
      prompt: "What's the best fix?",
      options: [
        "Rename the function to something secret",
        "Hide the delete button from students",
        "Add a comment saying only admins may use it",
        "Check on the server that the person asking is an admin before deleting"
      ],
      correctIndex: 3,
      keyPoints: ["permissions"],
      explanation: "Nothing checks who is asking, so any logged-in user could delete any account – a missing permission check, the heart of Broken Access Control (OWASP's #1 risk). Hiding the button, renaming the function or adding a comment doesn't help, because anyone can send the request directly. The server must check the user's role on every request."
    },
    {
      // A "line" question: the student clicks the line in the evidence that gives it away.
      type: "line",
      evidence: {
        label: "Code: on the shop's server",
        lines: [
          "// runs when a shopper pays",
          "item  = request.item",
          "price = request.price",
          "charge(card, price)",
          "sendReceipt(email, item)"
        ]
      },
      correctLines: [2],
      scenario: "A shopper buys a hoodie. Their browser sends a request saying what they're buying, and this code on the server charges for it.",
      prompt: "Click the line that lets a shopper choose their own price.",
      keyPoints: ["trustInput"],
      explanation: "This line takes the price from the browser's request, and anything a browser sends can be changed by the person using it – so a shopper could pay 1 cent for the hoodie. Taking the item from the request is fine, because shoppers do choose what they buy, and charge() just uses whatever price it's handed – the problem is where that price came from. HTTPS only stops other people tampering on the way, and checks in the browser can be skipped, so the server should look up the real price itself."
    },
    {
      evidence: {
        label: "Code: password-reset code",
        lines: [
          "// make a password-reset code",
          "code = Math.floor(",
          "  Math.random() * 10000)"
        ]
      },
      scenario: "This code makes the 4-digit code that's emailed when someone forgets their password.",
      prompt: "What's the weakness?",
      options: [
        "Codes should never start with a 0",
        "Nothing – nobody can guess a random number",
        "It's too predictable: Math.random() isn't made for secrets, and there are only 10,000 codes",
        "It should use Math.round instead of Math.floor"
      ],
      correctIndex: 2,
      keyPoints: ["randomness"],
      explanation: "Math.random() is a random number generator made for games and animations, not secrets – its numbers can sometimes be predicted – and a 4-digit code has only 10,000 possibilities, which a computer can try in moments (remember the PIN maths in Password Power-Up). Security code should use a cryptographically secure random generator, longer codes, an expiry time and a limit on wrong tries."
    },
    {
      // A "line" question: the student clicks the line in the evidence that gives it away.
      type: "line",
      evidence: {
        label: "Code: login handler",
        lines: [
          "// runs when someone logs in",
          "function login(user, password) {",
          "  ok = checkPassword(user, password)",
          "  log('Login: ' + user + ' pw: ' + password)",
          "  return ok",
          "}"
        ]
      },
      correctLines: [3],
      scenario: "A log is a record a system keeps of what happens. This code records every login attempt in the log.",
      prompt: "Click the line that leaks a secret.",
      keyPoints: ["logging"],
      explanation: "This line writes the password into the log, which copies a secret to every place logs go, like backups, monitoring tools and support staff. Checking the password is exactly what a login should do, and logging login attempts is good – it's how Log Detective's analysts caught attacks – so log who tried and whether it worked, never the password itself. Automatic secret-scanning in code review can catch slips like this."
    },
    {
      evidence: {
        label: "Code: photo upload",
        lines: [
          "// let students upload a photo",
          "if (name.endsWith('.jpg')) {",
          "  save('public/' + name, file)",
          "}"
        ]
      },
      scenario: "This code saves a student's profile photo if the file's name ends in '.jpg', using the name the student chose.",
      prompt: "What's the main weakness?",
      options: [
        "It trusts the file's name – the contents could be anything, saved where visitors can reach it",
        "Photos should be uploaded as .png only",
        "The folder name 'public' is too short",
        "Nothing – the .jpg check makes it safe"
      ],
      correctIndex: 0,
      keyPoints: ["uploads"],
      explanation: "A file's name is just a label the uploader chooses: a harmful program can be called 'cat.jpg', and here it's saved under that chosen name in a public folder. Safer code checks what the file really contains, gives it a new random name, limits its size and stores it where it can't be run. Never trust anything a user sends – including names."
    },
    {
      evidence: {
        label: "Code: the Log out button",
        lines: [
          "// runs in the browser",
          "function logOut() {",
          "  hideAccountMenu()",
          "  showLoginPage()",
          "}"
        ]
      },
      scenario: "On a shared library computer, a student clicks Log out, which runs this code in the browser.",
      prompt: "What's the problem?",
      options: [
        "The function should be called logout, not logOut",
        "The login page should appear before the menu is hidden",
        "Nothing – the account menu is hidden",
        "The session is never ended on the server, so the next person could still use the account"
      ],
      correctIndex: 3,
      keyPoints: ["sessions"],
      explanation: "This only changes what's on the screen: the session – the server's record that you're logged in – stays alive, so the next person on that computer could go back or reopen the site and still be logged in. A real log-out tells the server to end the session, and sessions should also expire after a while. It's the browser looking secure while the server isn't."
    },
    {
      // A "multi" question: the student ticks every habit that helps, then presses Check.
      type: "multi",
      gauntlet: false, // it talks about "this quiz", so it stays out of the mixed Sentinel Gauntlet
      prompt: "Which habits would catch bugs like the ones in this quiz before an app goes live?",
      options: [
        "Have a second person review every change",
        "Run automatic checks for secrets and risky code",
        "Ship fast and fix security bugs when users report them",
        "Make the code hard to read so attackers can't understand it",
        "Only test the code on your own computer"
      ],
      correctIndexes: [0, 1],
      keyPoints: ["review"],
      explanation: "Code review means another person reads each change before it's used, and together with automatic tools that scan for secrets and risky patterns, it catches bugs like these before attackers do. Making code confusing just hides bugs from your own team – 'security through obscurity' doesn't work. Fixing a bug after an attack costs far more than spotting it in review."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 8, message: "A perfect 8! You'd make a sharp code reviewer. 🐞" },
    { minScore: 6, message: "Great reviewing! Check the checklist below to catch the last bugs." },
    { minScore: 3, message: "Good effort – code review takes practice! Read the checklist below and try again." },
    { minScore: 0, message: "Code can look like another language at first! Read the checklist below and have another go." }
  ]
});
