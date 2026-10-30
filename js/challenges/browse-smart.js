// The "Browse Smart" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "browse-smart",
  icon: "🧭",
  scene: "browse",
  labs: ["web-address-inspector"], // offered as "Try it hands-on" on the results screen
  title: "Browse Smart",
  summary: "Can you tell a safe site from a sneaky one?",
  difficulty: "Beginner",
  intro: "Your web browser is the app you use to visit websites – and a few quick checks can tell you whether a site is safe or sneaky. Learn to read web addresses, see through fake buttons and scary pop-ups, and find out what the padlock really means.",
  disclaimer: "All websites, companies and phone numbers in this quiz are made up.",

  // The browsing habits this quiz teaches. The results recap lists them in this order.
  recapTitle: "Browse-smart habits to remember",
  keyPoints: {
    padlock: {
      name: "The padlock means private, not safe",
      tip: "HTTPS stops others reading your connection, but scam sites can have a padlock too."
    },
    realDomain: {
      name: "Read the real domain",
      tip: "Look just before the first single '/': the name right before the ending (like .example) is whose site it really is. Watch for lookalike letters."
    },
    realDownload: {
      name: "Find the real download link",
      tip: "Skip big flashy buttons marked as ads. Use the link next to the file's name, or go to the official website."
    },
    scareware: {
      name: "Ignore scary pop-ups",
      tip: "A web page can't scan your computer. Close the tab, and never call the number or install its 'fix'."
    },
    warnings: {
      name: "Trust browser warnings",
      tip: "If your browser says a site is dangerous, go back instead of clicking past it."
    },
    extensions: {
      name: "Keep extensions few and fair",
      tip: "Only add extensions you need, and only if their permissions match their job."
    },
    privateMode: {
      name: "Private mode isn't invisible",
      tip: "It only stops your browser keeping history on that device. Websites and networks can still see where you go."
    }
  },

  questions: [
    {
      evidence: {
        label: "Address bar",
        lines: ["🔒 https://free-skins.example"]
      },
      scenario: "This site gives away free game skins if you log in with your game account. It has a padlock in the address bar.",
      prompt: "What does the padlock tell you?",
      options: [
        "The site must be safe – it has a padlock",
        "The connection is private, but the site could still be a scam",
        "The site has been checked and approved by the police",
        "Your game account can't be stolen here"
      ],
      correctIndex: 1,
      keyPoints: ["padlock"],
      explanation: "The padlock means the site uses HTTPS, so nobody between you and the site can read what you send. But anyone, including scammers, can get a padlock for their site, so it says nothing about whether the site is honest. 'Free skins if you log in' is a classic way to steal game accounts."
    },
    {
      evidence: {
        label: "Address bar (shown on two lines)",
        lines: [
          "🔒 https://shopsmart.example.",
          "   account-verify.example/login"
        ]
      },
      scenario: "This address starts with 'shopsmart.example'.",
      prompt: "Whose website is it really?",
      options: [
        "account-verify.example's – the real domain comes last",
        "ShopSmart's – its name comes first",
        "You can't tell – all addresses look like this"
      ],
      correctIndex: 0,
      keyPoints: ["realDomain"],
      explanation: "Find where the website's name ends: just before the first single '/'. Reading from there, the real domain is the name right before the ending – account-verify.example. Anything in front of it (here 'shopsmart.example.') is a subdomain, a label the real owner can set to anything they like."
    },
    {
      // A "sort" question: the student puts each address in its group, then presses Check.
      // The addresses are plain text, never links.
      type: "sort",
      scenario: "ShopSmart's real website is shopsmart.example.",
      prompt: "Which of these addresses really belong to ShopSmart, and which are lookalikes?",
      groups: ["Real ShopSmart site", "Lookalike"],
      items: [
        { text: "https://shopsmart.example/sale", group: 0 },
        { text: "https://shopsrnart.example/sale", group: 1 },
        { text: "https://help.shopsmart.example/returns", group: 0 },
        { text: "https://sh0psmart.example/login", group: 1 },
        { text: "https://www.shopsmart.example", group: 0 },
        { text: "https://shopsmart-deals.example", group: 1 }
      ],
      keyPoints: ["realDomain"],
      explanation: "In the three real addresses, the name just before the ending (.example) is exactly 'shopsmart' – 'help.' and 'www.' in front are labels the real owner chose, and anything after the first single '/' (like /sale or /returns) can be anything. The lookalikes change that name: 'shopsrnart' uses r and n side by side to look like m, 'sh0psmart' swaps the letter o for a zero, and 'shopsmart-deals' is a different name that anyone could register. Scammers pick names like these because they're easy to miss at a glance, so read the real domain every time."
    },
    {
      // A "line" question: the student clicks the line in the evidence that gives it away.
      type: "line",
      evidence: {
        label: "Download page",
        lines: [
          "Advertisement",
          "[ ▶ START DOWNLOAD ]",
          "[ ⬇ DOWNLOAD NOW – FAST ]",
          "",
          "QuickNotes 4.2 – 18.4 MB",
          "by quicknotes.example",
          "[ Download QuickNotes ]",
          "",
          "Advertisement",
          "[ ⬇ GET IT FASTER ]"
        ]
      },
      correctLines: [6],
      scenario: "You want to download QuickNotes from this page.",
      prompt: "Click the button that really downloads it.",
      keyPoints: ["realDownload"],
      explanation: "The real button sits with the file's name, size and publisher (quicknotes.example). The big, bright buttons under each 'Advertisement' label are ads made to look like download buttons, and they can lead to unwanted or harmful software. Even better, download straight from the official website."
    },
    {
      evidence: {
        label: "Pop-up on a website",
        lines: [
          "⚠ VIRUS DETECTED! ⚠",
          "Your computer is infected.",
          "Call 800-555-0199 NOW!",
          "Do NOT close this window!"
        ]
      },
      scenario: "This pop-up appears while you're looking up song lyrics.",
      prompt: "What should you do?",
      options: [
        "Call the number so they can fix it",
        "Click the pop-up to run the scan it offers",
        "Close the tab (or the whole browser) without clicking or calling anything",
        "Leave the window open, as it says"
      ],
      correctIndex: 2,
      keyPoints: ["scareware"],
      explanation: "This is scareware: a fake warning designed to scare you into calling scammers or installing their 'fix'. Real virus warnings come from security software on your device, never from a web page asking you to call a number. If the tab won't close, close the whole browser – and tell an adult if you're worried."
    },
    {
      // A "switches" question: the student flips each setting to its safe state, then presses Check.
      type: "switches",
      panelTitle: "Web browser settings – shared club laptop",
      settings: [
        { name: "Warn me about dangerous sites", startsOn: false, safeOn: true },
        { name: "Offer to save passwords on this laptop", startsOn: true, safeOn: false },
        { name: "Update the browser automatically", startsOn: true, safeOn: true },
        { name: "Let websites send notifications without asking", startsOn: true, safeOn: false },
        { name: "Allow extensions from outside the official store", startsOn: true, safeOn: false }
      ],
      scenario: "Everyone in your coding club shares one laptop, and someone has changed its web browser's settings. An extension is a small add-on for your browser.",
      prompt: "Make the browser safe for everyone who uses it: which way should each switch be?",
      keyPoints: ["warnings", "extensions"],
      explanation: "Dangerous-site warnings and automatic updates are free protection, so both should be On: warnings stop you before a harmful page loads (if one appears, go back), and updates fix security holes – updates were already On, so the right move was to leave them alone. On a shared laptop, saved passwords would let the next person walk straight into your accounts, and sites that send notifications without asking can pop up fake virus alerts, so both should be Off. Extensions from outside the official store skip its safety checks, so keep that Off too."
    },
    {
      evidence: {
        label: "Extension install request",
        lines: [
          "Cute Cursor Pack can:",
          "• Read and change all your data",
          "  on every website you visit",
          "• Read your browsing history"
        ]
      },
      scenario: "This extension only turns your mouse pointer into a cat.",
      prompt: "What's the problem?",
      options: [
        "Nothing – all extensions ask for this",
        "It's fine as long as it has good reviews",
        "Extensions always slow your computer down",
        "It wants far more access than a cursor needs"
      ],
      correctIndex: 3,
      keyPoints: ["extensions"],
      explanation: "A cursor pack only needs to change your pointer, but reading and changing your data on every website would let it see everything you type, including passwords. That's why security experts follow least privilege: give an app or extension only the access its job needs. Good reviews can be faked, so stick to extensions you really need from publishers you trust."
    },
    {
      prompt: "What does private (or incognito) browsing actually do?",
      options: [
        "Hides what you do from everyone, including websites",
        "Stops the browser on that device keeping your history and cookies after you close it",
        "Protects your computer from viruses",
        "Hides your location from every website"
      ],
      correctIndex: 1,
      keyPoints: ["privateMode"],
      explanation: "Private mode only stops the browser on that device keeping your history, cookies (small files websites save) and form entries once you close the window. The websites you visit, your school or home network and your internet provider can still see where you go. It's handy on a shared computer, but it isn't invisibility."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 8, message: "A perfect 8! You browse like a pro. 🧭" },
    { minScore: 6, message: "Great work! You can spot most sneaky sites. Check the habits below to catch them all." },
    { minScore: 3, message: "Good start! A few quick checks make a big difference – read the habits below and try again." },
    { minScore: 0, message: "The web is full of tricks! Read the habits below and have another go – you'll get sharper fast." }
  ]
});
