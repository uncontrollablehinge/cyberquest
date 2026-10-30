// The "Spot the Phish" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "spot-the-phish",
  icon: "🎣",
  scene: "phish",
  labs: ["web-address-inspector"], // offered as "Try it hands-on" on the results screen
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
      tip: "Look closely at web addresses. One wrong letter or number can mean a fake site."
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
      explanation: "The real ShopSmart sends emails from @shopsmart.example, but this one comes from 'shopsmart-account-alerts.example', a lookalike address. It also tries to scare you into acting fast with a 24-hour deadline. Real companies don't threaten to close your account by email."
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
      explanation: "This one is safe. It uses your name, doesn't rush you, and doesn't ask you to click a link, log in or share any details. Not every email is a trap, so look for real warning signs rather than being suspicious of everything."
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
      explanation: "Look at the link: 'westfie1d' uses the number 1 instead of the letter l, so it's a fake website made to steal your password. The sender's name can be faked too. When in doubt, go to your school portal yourself instead of clicking the link."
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
      explanation: "The link only starts with 'gamezone.example' – a website's real name is the last part before the first single '/', and here that's 'account-help.example', not GameZone. The sender, greeting and calm tone all look normal, which is exactly why links are worth checking every time. If you're unsure, type the site's address yourself instead of clicking."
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
