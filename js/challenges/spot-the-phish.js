// The "Spot the Phish" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "spot-the-phish",
  icon: "hook",
  scene: "phish",
  labs: ["web-address-inspector"], // offered as "Try it hands-on" on the results screen
  // A short reading page about the topic (see js/challenges.js): one section per key point below.
  primer: {
    heading: "How phishing works",
    summary: "phish", // a one-minute animated recap at the top of the primer (js/summaries/phish.js)
    opening: {
      heading: "What is phishing?",
      paragraphs: [
        "The name comes from 'fishing': a scammer sends out lots of messages as bait and waits for someone to bite. The bait is made to look like it comes from someone you trust, such as a shop, a bank, a game or even your school.",
        "Phishing works by tricking you, not by breaking into anything, and it often rushes you so you don't stop to check. Slow down and check a few things, and most phishing emails give themselves away. Each section below is one thing to check."
      ]
    },
    points: {
      fakeSender: {
        paragraphs: [
          "The name in the From line can say anything: anyone can set it to 'Your Bank' or 'School IT'. The address after the @ tells you more, because scammers usually have to send from an address of their own, and it rarely matches the real one exactly.",
          "Look-alikes add extra words to the real name, swap a letter for a number, or change the ending, as in the example below. But a real-looking address isn't proof on its own: the whole From line can be faked, so check the other clues too."
        ],
        example: {
          label: "One real shop, two look-alikes",
          lines: [
            "Real:  orders@brightmart.example",
            "Fake:  orders@br1ghtmart.example",
            "Fake:  orders@brightmart-help.example"
          ]
        }
      },
      urgency: {
        paragraphs: [
          "'Reply within 1 hour or lose your account!' 'Last chance!' Messages like these are written to make you panic, because people who panic click before they think.",
          "Real companies rarely give you minutes to act, and they don't threaten you by email. When a message makes you feel rushed or scared, treat that feeling as your cue to stop and check another way: open the app or website yourself, or ask someone you trust."
        ]
      },
      asksForSecrets: {
        paragraphs: [
          "Your password is meant to be known only by you. A real company already has what it needs to run your account, so it has no reason to ask for your password in an email, a message or a form it sends you.",
          "Phishing goes after other details too: your full date of birth, your home address, a bank card number or the code sent to your phone. Each one helps someone pretend to be you.",
          "If you're asked for any of these, don't reply. Go to the company's website or app yourself and check whether anything is really wrong."
        ]
      },
      suspiciousLink: {
        paragraphs: [
          "The words you click can say anything, just like the From name. What matters is the web address the link really opens. On a computer, point at the link without clicking to see it; on a phone, press and hold it and read the address shown, without tapping Open. Some phones load a preview of the page when you do this, so if you'd rather not, skip the link and type the site's address yourself.",
          "To find the real site, look at the name between // and the next /, and read it from the right. The last two parts (like brightmart.example) are usually the real site, or the last three when the name ends in a shared country ending like .co.uk or .com.sg. Anything in front of them was chosen by whoever owns that site, so it can say anything."
        ],
        example: {
          label: "Where do these really go?",
          lines: [
            "https://brightmart.example/orders",
            "  → brightmart.example",
            "https://brightmart.example.deals-4u.example/login",
            "  → deals-4u.example"
          ]
        }
      },
      unexpectedAttachment: {
        paragraphs: [
          "An attachment can carry malware: a program that harms your device or steals from it. Opening the file can be all it takes to let it run.",
          "Look at the very end of a file's name: that's the kind of file it really is. 'class-photos.jpg.exe' ends in .exe, so it's a program, not a photo, whatever the start of the name says. Watch out: many computers hide the ending, so that file may show up as just 'class-photos.jpg'. If a file's icon or type doesn't match its name, don't open it.",
          "If someone you know sends a file you didn't expect, check with them another way (a message or in person) before opening it. Their account may have been taken over."
        ]
      },
      genericGreeting: {
        paragraphs: [
          "Phishing emails are usually sent to thousands of people at once, so the sender often doesn't know your name. That's why so many start with 'Dear Customer', 'Hello user' or just your email address.",
          "A greeting on its own proves nothing: some real emails are generic too, and some phishing uses your real name. Treat it as one clue, and look for others."
        ]
      }
    }
  },

  title: "Spot the Phish",
  summary: "Can you tell a real email from a fake one?",
  difficulty: "Beginner",
  intro: "Phishing is when someone sends a fake message pretending to be a person or company you trust, to trick you into clicking a bad link or giving away information like your password. Read each email and decide: would you trust it?",
  disclaimer: "All companies, people and emails in this quiz are made up.",

  // The warning signs this quiz teaches. Questions refer to them by key (e.g. "urgency").
  recapTitle: "Red flags to remember",
  keyPoints: {
    fakeSender: {
      name: "Fake or lookalike sender address",
      tip: "Check the part after the @. Scammers use addresses that look almost right."
    },
    urgency: {
      name: "Urgency or threats",
      tip: "Pressure like 'act in 24 hours or else' is used to stop you thinking clearly."
    },
    asksForSecrets: {
      name: "Asks for passwords or personal details",
      tip: "Real companies never ask for your password by email."
    },
    suspiciousLink: {
      name: "Suspicious link",
      tip: "Check the real site name just before the first single '/' (it's the end of the name that counts), and watch for one wrong letter or number."
    },
    unexpectedAttachment: {
      name: "Unexpected attachment",
      tip: "Don't open files you weren't expecting, especially ones ending in .exe."
    },
    genericGreeting: {
      name: "Generic greeting",
      tip: "'Dear Customer' instead of your name can mean the email was sent to thousands of people."
    }
  },

  questions: [
    {
      email: {
        from: "ShopSmart Security <security@shopsmart-account-alerts.example>",
        subject: "URGENT: Your account will be closed in 24 hours",
        body: [
          "Dear customer,",
          "We noticed unusual activity on your ShopSmart account. Your account will be closed in 24 hours unless you verify your details."
        ],
        linkText: "Verify my account now"
      },
      prompt: "Is this email phishing or safe?",
      options: ["Phishing", "Safe"],
      correctIndex: 0,
      keyPoints:["fakeSender", "urgency"],
      explanation: "The real ShopSmart would send from @shopsmart.example, but this one comes from 'shopsmart-account-alerts.example', a lookalike address made to seem official. It also tries to scare you into acting fast with a 24-hour deadline. Real companies rarely give you a deadline like that by email, and you can always check in the app or on the website yourself."
    },
    {
      email: {
        from: "QuickParcel <updates@quickparcel.example>",
        subject: "Your parcel has been delivered",
        body: [
          "Hi Alex,",
          "Your parcel (order #48213) was delivered today at 2:14 pm and left at your front door.",
          "You don't need to do anything. Thanks for shopping with us!"
        ]
      },
      prompt: "Is this email phishing or safe?",
      options: ["Phishing", "Safe"],
      correctIndex: 1,
      keyPoints:[],
      explanation: "This one is safe. It doesn't rush you, and it doesn't ask you to click a link, log in or share any details, so there's nothing for a scammer to gain. Not every email is a trap, so look for real warning signs rather than being suspicious of everything."
    },
    {
      // A "hotspot" question: the student clicks the part of the email that gives it away.
      type: "hotspot",
      email: {
        from: "GameZone Rewards <rewards@gamezone.example>",
        subject: "You've won 10,000 free gems! 🎉",
        body: [
          "Congratulations!",
          "You've been picked to receive 10,000 free gems. To claim them, just reply with your GameZone username and password so we can add the gems to your account."
        ]
      },
      correctPart: "body-1",
      scenario: "This email is phishing.",
      prompt: "Click the part that gives it away most clearly.",
      keyPoints: ["asksForSecrets"],
      explanation: "No real company will ever ask for your password by email, because they don't need it – so the line asking you to reply with your username and password gives it away. The emoji and 'Congratulations!' aren't proof on their own, because real emails use friendly words and emojis too. The too-good-to-be-true prize is just bait to get your login."
    },
    {
      email: {
        from: "Westfield School IT <it@westfield-school.example>",
        subject: "Your school password expires today",
        body: [
          "Hi student,",
          "Your school portal password expires today. Reset it now using the link below so you don't lose access to your homework:"
        ],
        linkText: "http://westfie1d-school.example/reset"
      },
      scenario: "Look closely at the link.",
      prompt: "Is this email phishing or safe?",
      options: ["Phishing", "Safe"],
      correctIndex: 0,
      keyPoints:["suspiciousLink", "urgency"],
      explanation: "Look at the link: 'westfie1d' uses the number 1 instead of the letter l, so it's a fake website made to steal your password. The sender's address looks right, but the whole From line can be faked. When in doubt, go to your school portal yourself instead of clicking the link."
    },
    {
      email: {
        from: "Accounts Team <billing@payments-dept.example>",
        subject: "Invoice overdue – see attached",
        body: [
          "Hello,",
          "Your invoice is overdue. Please open the attached file and pay today to avoid extra charges."
        ],
        attachment: "Invoice_0923.pdf.exe"
      },
      scenario: "You weren't expecting this email.",
      prompt: "What is the safest thing to do?",
      options: [
        "Open the attachment to see what the invoice is for",
        "Reply and ask who sent it",
        "Don't open it, and tell a trusted adult or report it"
      ],
      correctIndex: 2,
      keyPoints:["unexpectedAttachment", "urgency"],
      explanation: "The file ends in '.exe', so it's a program, not a PDF, and opening it could install malware (harmful software). Replying tells the scammer your email address is real. The safe move is not to open it and to report it."
    },
    {
      email: {
        from: "StreamFlix <no-reply@streamflix.example>",
        subject: "Payment problem with your membership",
        body: [
          "Dear Customer,",
          "We couldn't process your last payment. Please update your card details within 48 hours to keep watching."
        ],
        linkText: "Update payment details"
      },
      scenario: "The sender address looks real, and companies really do send emails like this.",
      prompt: "What's the safest thing to do?",
      options: [
        "Open the StreamFlix app, or type its address yourself, and check your account there",
        "Click 'Update payment details' – the sender address is real",
        "Reply to the email with your card details so they can fix it",
        "Ignore every payment email – real companies never send them"
      ],
      correctIndex: 0,
      keyPoints:["genericGreeting", "urgency", "asksForSecrets"],
      explanation: "You can't always tell a real payment email from a fake one: sender addresses can be faked, and 'Dear Customer', a 48-hour deadline and a request for card details are warning signs. Real companies do send payment reminders, though, so ignoring them all could mean missing a real problem. Opening the app or typing the address yourself is safe either way – a real problem will show up there, and a fake link never gets the chance to trick you."
    },
    {
      // A "hotspot" question: the student clicks the part of the email that gives it away.
      type: "hotspot",
      email: {
        from: "GameZone <support@gamezone.example>",
        subject: "Please check your account settings",
        body: [
          "Hi Alex,",
          "We've made some changes to how accounts work. Please log in and check your settings are still right:"
        ],
        linkText: "https://gamezone.example.account-help.example/login"
      },
      correctPart: "link",
      scenario: "This email looks calm and friendly, but one part shows it's phishing.",
      prompt: "Click that part.",
      keyPoints: ["suspiciousLink"],
      explanation: "The link only starts with 'gamezone.example' – a website's real name is the last two parts before the first single '/', and here that's 'account-help.example', not GameZone. The sender, greeting and calm tone all look normal, which is exactly why links are worth checking every time. If you're unsure, type the site's address yourself instead of clicking."
    },
    {
      // A "multi" question: the student ticks every right answer, then presses Check.
      type: "multi",
      email: {
        from: "Riverton Bank <alerts@riverton-bank-secure.example>",
        subject: "Final warning: confirm your login tonight",
        body: [
          "Hi Alex,",
          "Your online banking will be locked at midnight. Reply to this email with your username and password to keep access."
        ]
      },
      scenario: "This email has more than one red flag.",
      prompt: "Which ones can you find?",
      options: [
        "The sender's address adds extra words to the bank's name",
        "It gives you until midnight to act",
        "It asks you to reply with your password",
        "It greets you by your name",
        "It mentions online banking"
      ],
      correctIndexes: [0, 1, 2],
      keyPoints: ["fakeSender", "urgency", "asksForSecrets"],
      explanation: "There are three red flags: 'riverton-bank-secure.example' is a lookalike of the bank's real address, a midnight deadline is there to rush you, and no real bank asks for your password by email. Using your name and talking about banking are normal – scammers can know your name too, so it doesn't prove an email is real."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 8, message: "Perfect score! You've got a Sentinel's eye for phishing. 🕵️" },
    { minScore: 6, message: "Great work! You spotted most of the tricks. Check the red flags below to catch them all next time." },
    { minScore: 2, message: "Good start! Phishers are sneaky. Look over the red flags below and have another go." },
    { minScore: 0, message: "Phishers are tricky! Have another go – you'll spot more next time." }
  ]
});
