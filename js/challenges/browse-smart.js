// The "Browse Smart" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "browse-smart",
  icon: "compass",
  scene: "browse",
  labs: ["web-address-inspector"], // offered as "Try it hands-on" on the results screen
  // A short reading page about the topic (see js/challenges.js): one section per key point below.
  primer: {
    heading: "How to browse safely",
    summary: "browse", // a one-minute animated recap at the top of the primer (js/summaries/browse.js)
    opening: {
      heading: "What does browsing smart mean?",
      paragraphs: [
        "Most websites are honest, but a few are built to fool you: to look like a site you trust, to slip you a harmful download, or to scare you into paying for help you don't need. Tricks like these work best on someone in a hurry.",
        "Most tricks leave clues, and your browser has safety features built in. Each section below is one habit: reading a clue, using a feature well, or knowing what a feature can't do."
      ]
    },
    points: {
      padlock: {
        paragraphs: [
          "A padlock beside the address, or https:// at its start, means the site uses HTTPS: your browser and the site scramble (encrypt) what they send, so others on the same Wi-Fi or along the way can't read or change it, though they can usually still tell which site you're on. Some browsers now show a different icon instead of a padlock.",
          "HTTPS can't tell you who is on the other end. The certificate (the site's digital ID) can be free and usually only proves that its owner controls that web address, not that they're honest, so copycat sites can have one too. Before typing a password, also read the address."
        ]
      },
      realDomain: {
        paragraphs: [
          "A domain is a name registered for a site, like tidepool.example, and only its owner can make addresses that end in it. Anything in front of it (subdomains) or after it is picked by that owner, so it can say anything, even another company's name.",
          "Take the part between // and the next single /, and read it from the right: the last two parts (split by dots) are usually the domain, or the last three for shared endings like .co.uk. If there's an @ in that part, browsers ignore everything before it. Then check the spelling: copycats use vv for w, cl for d, or look-alike letters from other alphabets."
        ],
        example: {
          label: "Whose site is each one?",
          lines: [
            "help.tidepool.example/faq",
            "  → tidepool.example",
            "tidepool.example.prizes.example",
            "  → prizes.example"
          ]
        }
      },
      realDownload: {
        paragraphs: [
          "Download sites often earn money from adverts, and some adverts look just like the page's own download button: big, bright and shouting 'Download now'. Click one and you may get adware (software that floods you with adverts) or even malware (software made to harm).",
          "Adverts usually sit in boxes of their own, often marked 'Ad' or 'Sponsored'. Safer still, use the maker's own website (check its domain first) or your device's official app store. Check that a download's name and ending (like .pdf) match what you wanted, and ask a parent, carer or teacher before installing anything new."
        ]
      },
      scareware: {
        paragraphs: [
          "Scareware is a fake warning made to frighten you. A web page can't look through your computer's files by itself, so one that says it 'found viruses' is just showing a picture. It aims to get you to phone a fake helpline, where scammers ask for money or to control your computer from afar, or to install a 'cleaner' that is really malware.",
          "If a pop-up fills the screen or keeps reopening, don't click anything in it, not even its own 'close' button, which can be part of the trick. On a computer, Esc often leaves full screen, and if the browser later offers to restore the page, say no."
        ]
      },
      warnings: {
        paragraphs: [
          "Browsers check sites against constantly updated lists of pages known to spread malware or steal passwords and, if that protection is on (it usually is), warn you before a listed page loads. Be wary of any site that tells you to ignore a warning or switch protection off. And no warning isn't proof of safety: a brand-new scam site may not be listed yet.",
          "A warning like 'Your connection is not private' is different: your browser couldn't confirm the site's identity. It might be a mistake on the site or someone listening in, so don't type anything there: going back is the safe choice."
        ]
      },
      extensions: {
        paragraphs: [
          "An extension is a small add-on that gives your browser a new trick, and some can see every page you open, including what you type. Before one installs, your browser lists its permissions: what it will be allowed to do.",
          "A dictionary that explains words you highlight may need to read the page, but a study timer has no reason to see the sites you visit. That's called least privilege: only the access the job needs.",
          "Use your browser's official store, which checks extensions (though not perfectly), and remove ones you no longer use: one can update itself or be sold to a new owner and turn bad."
        ]
      },
      privateMode: {
        paragraphs: [
          "Private mode (sometimes called incognito) opens a window that forgets: it doesn't save that window's history, and when you close every private window, the browser deletes their cookies (small files websites save) and anything typed into forms. Files you download and bookmarks you make do stay.",
          "Only your browser forgets, though: websites still see your visit (and know it's you if you log in), and your school or home network and internet provider can usually still see which sites you visit.",
          "It's handy on a shared computer: close every private window and the next person won't find you still signed in."
        ]
      }
    }
  },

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
      tip: "It only stops your browser keeping history, cookies and form entries on that device, once you close every private window. Websites and networks can still see where you go."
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
        "account-verify.example's – the last name before the first /",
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
        "Stops the browser on that device keeping your history and cookies once every private window is closed",
        "Protects your computer from viruses",
        "Hides your location from every website"
      ],
      correctIndex: 1,
      keyPoints: ["privateMode"],
      explanation: "Private mode only stops the browser on that device keeping your history, cookies (small files websites save) and form entries once you close every private window (the browser keeps the private session going until the last one closes). The websites you visit, your school or home network and your internet provider can still see where you go. It's handy on a shared computer, but it isn't invisibility."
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
