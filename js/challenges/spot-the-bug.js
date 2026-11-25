// The "Spot the Bug" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "spot-the-bug",
  icon: "code-bug",
  scene: "code",
  // A short reading page about the topic (see js/challenges.js): one section per key point below.
  primer: {
    heading: "How security bugs sneak into code",
    summary: "bugs", // a one-minute animated recap at the top of the primer (js/summaries/bugs.js)
    opening: {
      heading: "What makes code insecure?",
      paragraphs: [
        "Every app runs on code: instructions people write for computers. People make mistakes, and some of those leave a gap an attacker could use, called a vulnerability. Most aren't clever tricks, just small slips, like trusting the wrong thing or forgetting one check.",
        "The good news: the same slips turn up again and again. Once you know them, you can read code like a defender, asking 'what could someone do with this?' Below are the slips, how careful code avoids them and a habit that catches them."
      ]
    },
    points: {
      secrets: {
        paragraphs: [
          "A secret is anything that unlocks something: a password, or an API key (a long code that lets one program use another service). Code gets copied a lot – to teammates, backups, even public websites – and every copy carries the secret.",
          "Deleting the line later isn't enough: projects usually keep every old version, and bots constantly search public code for keys, so treat any secret that was ever in code as leaked and change it. Safer code only names the secret; the value lives in protected settings or a secrets manager (a locked store for keys and passwords)."
        ],
        example: {
          label: "The code names the secret, not the value",
          lines: [
            "// risky: the value is in the code",
            "mapKey = 'abc123-made-up'",
            "// safer: the code asks for it",
            "mapKey = settings.get('MAP_KEY')"
          ]
        }
      },
      permissions: {
        paragraphs: [
          "Apps check two different things. Authentication asks 'who are you?' – that's logging in. Authorisation asks 'what are you allowed to do?' Many security bugs happen when an app checks the first and forgets the second.",
          "A button is just a handy way for your browser to send a request to the server (the computer that runs the app); the same request can be sent without it. And if a report card opens at a web address ending in its number, a different number could be asked for just as easily. So on every request, the server must check that whoever is asking is allowed."
        ]
      },
      trustInput: {
        paragraphs: [
          "Everything a server gets from a browser – typed text, hidden form fields, the web address, cookies (small notes a website keeps in your browser) – comes from a device the user controls, so any of it can be changed before it's sent.",
          "Checks in the browser still help honest users, but they can be skipped, so the server checks again. HTTPS (the padlock in the address bar) doesn't help here: it stops strangers reading or changing data on the way, not the sender. The browser says what you want; the server decides the facts."
        ]
      },
      randomness: {
        paragraphs: [
          "Everyday random functions, fine for games, follow a formula, so someone who sees enough of their numbers can sometimes predict the next. A cryptographically secure random generator (cryptography is the science of keeping secrets with maths) starts from hard-to-predict noise and is designed so earlier numbers don't help guess later ones. Most languages include one.",
          "Each extra digit means ten times as many codes to try. A code you type, like one sent by email, is usually at least six digits, and safe only if it expires within minutes and stops working after a few wrong tries. Codes in links can be much longer, and should expire too."
        ]
      },
      logging: {
        paragraphs: [
          "A log is a system's diary: a list of what happened and when. Defenders use logs to work out what an attacker tried, so logging is a great habit. But logs get copied into backups and monitoring tools, read by people fixing problems and often kept for months.",
          "A secret in a log is only as safe as its least protected copy. Leave out even wrong passwords: they're often a typo of the right one, or a password for another site. If a secret slips in, treat it as leaked and change it."
        ],
        example: {
          label: "Useful log lines, no secrets",
          lines: [
            "09:14 login failed  user=amir.t",
            "09:15 login ok      user=amir.t",
            "09:20 photo deleted user=amir.t"
          ]
        }
      },
      uploads: {
        paragraphs: [
          "An upload is a file someone else chose, landing on your server. Its name, and even the file type the browser reports, are picked by the sender, so malware (software made to harm) could arrive called 'holiday.png'.",
          "Looking at what's really inside helps catch a program wearing a picture's name, and storing it where the server won't run it means a disguised program can't start. A new random name stops the sender choosing where it lands or overwriting someone else's file. A size limit stops one huge file filling the server. Many sites also re-save pictures, dropping hidden extras like where a photo was taken."
        ]
      },
      sessions: {
        paragraphs: [
          "A session is how a site remembers that you're logged in. When you log in, the server gives your browser a session token: a long random ticket, usually kept in a cookie, that your browser shows with every request.",
          "Logging out has to tell the server to cross that ticket off; if only the screen changes, the ticket keeps working for anyone who gets hold of it. Sessions should also expire after a while without use, and after a maximum time even if you're active. Banking apps usually pick short limits, which is why they log you out so quickly."
        ]
      },
      review: {
        paragraphs: [
          "When you read your own code, you tend to see what you meant to write. A second reader sees what's really there and can ask this page's questions: is there a secret in it? Who is allowed to do this? What if the browser sends something odd?",
          "Automatic tools scan every change for passwords, keys and risky patterns without getting tired, but often miss bugs about meaning, like a forgotten permission check, so people and tools work best together. Good reviewers are kind, too: comments are about the code, never the person."
        ]
      }
    }
  },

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
      prompt: "Click the line that gives away a secret.",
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
      explanation: "This line writes the password into the log, which copies a secret to every place logs go, like backups, monitoring tools and support staff. Checking the password is exactly what a login should do, and logging login attempts is good – it's how Log Detective's analysts caught attacks – so log who tried and whether it worked, never the password itself. Automatic checks in code review that look for risky patterns, like a password going into a log, can catch slips like this."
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
