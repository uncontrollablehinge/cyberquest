// The "Lock It Twice: MFA and Passkeys" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "lock-it-twice",
  icon: "phone-check",
  scene: "mfa",
  // A short reading page about the topic (see js/challenges.js): one section per key point below.
  primer: {
    heading: "How a second lock keeps you safe",
    summary: "mfa", // a one-minute animated recap at the top of the primer (js/summaries/mfa.js)
    opening: {
      heading: "Why isn't a password enough?",
      paragraphs: [
        "Proving to a website that you're really you is called authentication. For years a password was the only proof, but passwords get out: websites get hacked, fake login pages collect them, and one reused password can open many accounts.",
        "A second lock means a thief with your password is still stuck at the door. Scammers know that too, so many of their tricks now try to get you to open the second lock for them."
      ]
    },
    points: {
      mfa: {
        paragraphs: [
          "Think of a cash machine: you need your bank card (something you have) and your PIN (something you know). Multi-factor authentication (MFA) brings that idea to your accounts. Each kind of proof is called a factor, and you need two different kinds.",
          "It works because most attackers are far away: they might get your password from a leak, but not your phone or your face. Look for it in an account's security settings, often called '2-step verification', and start with your email, since it can reset your other accounts."
        ]
      },
      factors: {
        paragraphs: [
          "A factor only counts as a second lock if it can't be stolen the same way as the first. Anything you know can be typed into a fake page, spotted over your shoulder or leaked in the same hack as your password.",
          "Secret questions are weaker than they look: answers like your old school or your birthday can often be guessed or found on social media. If a site makes you set one, give a made-up answer and keep it safe like a password."
        ]
      },
      alerts: {
        paragraphs: [
          "Your password can leak without you noticing, for example when a site where you reused it is hacked. Then your second lock is all that's still holding, so an alert is your chance to act before the attacker tries a trick to get past it.",
          "Act from the real app or website, opened yourself, not from a link in the alert, which could be fake. Change to a password you've never used, change it anywhere you reused it, and sign out any device you don't recognise."
        ]
      },
      fatigue: {
        paragraphs: [
          "Some accounts use push approvals: your phone asks 'Was this you?' and you tap Approve or Deny. An attacker with your password can ask again and again, hoping you'll approve by mistake or just to make it stop. This is called MFA fatigue. A prompt you didn't start usually means your password is out: a reason to change it, never to approve.",
          "Some apps show a number on the login screen that you must type into the prompt. If a prompt asks for a number you can't see, or someone sends you one to type, deny it."
        ]
      },
      neverShare: {
        paragraphs: [
          "A one-time code (a code that works once, for a few minutes) is like a key cut for a single login. Scammers who already have your password type it on the real site, so the site sends you a code. Then they ask you for it, pretending to be support, a prize giveaway or a friend whose account was hacked.",
          "A code is only ever for you to type, into the real app or site you opened yourself, and many code messages say so."
        ],
        example: {
          label: "A real code message says it too",
          lines: [
            "Starlane: your code is 418207.",
            "It expires in 10 minutes.",
            "Starlane will never ask you for",
            "this code. Don't share it."
          ]
        }
      },
      strongest: {
        paragraphs: [
          "Any second factor beats a password alone, but some are easier to get around. A scammer can sometimes trick a phone company into moving your number to their SIM (the card or chip that links a phone to a number), so your text codes go to them. This is called SIM swapping. An authenticator app makes its codes on your phone, so there's nothing to redirect.",
          "But a code you type can be typed into a fake site, which passes it on to the real one. A passkey has nothing to type and only works on the real site; most security keys (small devices you plug in or tap) refuse fake sites too."
        ]
      },
      passkeys: {
        paragraphs: [
          "A passkey is really two matching keys. The site keeps the public half, which can only check a login, not make one. The private half stays with you and is never sent to the site: your device uses it to answer a fresh puzzle from the site, proving it has the key without giving it away.",
          "Your fingerprint, face or PIN only unlocks the passkey on your own device; it never goes to the site. Each passkey is tied to the real site's address, so a look-alike site gets nothing. Many password managers can copy your passkeys safely to your other devices, so losing one phone needn't lock you out."
        ],
        example: {
          label: "If a site's login list leaks",
          lines: [
            "Password login:",
            "  site keeps a scrambled copy",
            "  weak ones can be cracked",
            "Passkey login:",
            "  site keeps only the public half",
            "  nothing there to log in with"
          ]
        }
      },
      backup: {
        paragraphs: [
          "Phones get lost or broken, and your second lock can go with them. Backup codes (also called recovery codes) are one-time codes that most sites offer when you turn on MFA. Each one can stand in for your phone once.",
          "Keep them where you can reach them without your phone, such as printed or written down at home with other important papers, and treat them like passwords. Skipped this step? Without them, getting back in can be slow or sometimes impossible, but many sites let you make a new list in the security settings, which usually cancels the old one."
        ]
      }
    }
  },

  title: "Lock It Twice: MFA and Passkeys",
  summary: "A stolen password shouldn't be enough – add a second lock!",
  difficulty: "Beginner",
  intro: "Multi-factor authentication (MFA) means proving it's you in two different ways, so a stolen password isn't enough on its own. Learn how to add a second lock to your accounts, dodge the tricks scammers use to get past it, and meet passkeys – logins with no password at all.",
  disclaimer: "All people, games, apps, codes and addresses in this quiz are made up.",

  // The habits this quiz teaches. The results recap lists them in this order.
  recapTitle: "Your second-lock checklist",
  keyPoints: {
    mfa: {
      name: "Turn on MFA",
      tip: "Prove it's you in two different ways – something you know, something you have or something you are."
    },
    factors: {
      name: "Mix the kinds of factor",
      tip: "A second password isn't a second lock; your phone, a security key or your fingerprint is."
    },
    alerts: {
      name: "Act on sign-in alerts",
      tip: "A blocked login with your right password means it has leaked – change it straight away."
    },
    fatigue: {
      name: "Deny prompts you didn't start",
      tip: "Never approve a sign-in you didn't begin, however many times it asks."
    },
    neverShare: {
      name: "Never share a code",
      tip: "Real support never asks for your code – whoever has it can log in as you."
    },
    strongest: {
      name: "Pick the strongest option",
      tip: "App codes beat text codes, and passkeys beat both."
    },
    passkeys: {
      name: "Use passkeys where you can",
      tip: "A passkey stays with you – on your device or in your password manager – and only works on the real site."
    },
    backup: {
      name: "Keep backup codes safe",
      tip: "Save them somewhere safe when you turn on MFA, before you ever lose your phone."
    }
  },

  questions: [
    {
      scenario: "Multi-factor authentication (MFA) is a setting on many accounts.",
      prompt: "What does it mean?",
      options: [
        "Using a password at least two words long",
        "Logging in on two devices at once",
        "Proving it's you in two different ways, like a password plus a code from your phone",
        "Changing your password every month"
      ],
      correctIndex: 2,
      keyPoints: ["mfa"],
      explanation: "Each way of proving who you are is called a factor: something you know (a password), something you have (your phone or a security key) or something you are (your fingerprint or face). MFA asks for two different kinds, so a thief with only your password is still locked out. Turn it on for your email, games and social media – email first, because it can reset everything else."
    },
    {
      // A "sort" question: the student puts each item in its group, then presses Check.
      type: "sort",
      scenario: "Every way of proving it's you is one of three kinds of factor.",
      prompt: "Which kind is each of these?",
      groups: ["Something you know", "Something you have", "Something you are"],
      items: [
        { text: "A second, different password", group: 0 },
        { text: "The answer to 'What was your first pet's name?'", group: 0 },
        { text: "A 6-digit code from an authenticator app on your phone (an app that makes a new code every 30 seconds)", group: 1 },
        { text: "A security key – a small device you plug in or tap", group: 1 },
        { text: "Your fingerprint", group: 2 },
        { text: "A scan of your face", group: 2 }
      ],
      keyPoints: ["factors"],
      explanation: "A second password and a secret question are both something you know, so a scammer can steal or guess them the same way as your first password – they don't add a real second lock. A code from an authenticator app proves you have your phone, a security key is something you have too, and your fingerprint and face are something you are. Real MFA mixes two different kinds, like a password plus your phone or your fingerprint."
    },
    {
      evidence: {
        label: "Sign-in alert – Pixel Quest",
        lines: [
          "New sign-in attempt",
          "Device:   unknown laptop",
          "Password: correct ✓",
          "Code:     not entered ✗",
          "Result:   blocked"
        ]
      },
      scenario: "You get this alert, but you weren't trying to log in.",
      prompt: "What does it tell you?",
      options: [
        "Someone has your password, but MFA stopped them – change your password now",
        "Nothing – the login was blocked, so you can ignore it",
        "Pixel Quest has been hacked, so delete your account",
        "You typed your password wrong earlier"
      ],
      correctIndex: 0,
      keyPoints: ["alerts"],
      explanation: "The password was right, so someone else knows it – maybe from a data leak or a password you reused – and only the missing code kept them out. MFA was the one lock still holding. Change that password straight away, and anywhere else you used it."
    },
    {
      evidence: {
        label: "Your phone, 2:04 a.m.",
        lines: [
          "Pixel Quest: Approve sign-in?",
          "Pixel Quest: Approve sign-in?",
          "Pixel Quest: Approve sign-in?",
          "Pixel Quest: Approve sign-in?",
          "Pixel Quest: Approve sign-in?"
        ]
      },
      scenario: "These prompts wake you up, but you didn't try to log in.",
      prompt: "What should you do?",
      options: [
        "Tap Approve so the messages stop",
        "Deny them all, change your password and tell an adult or the site",
        "Turn MFA off so it stops bothering you",
        "Approve one to see who it is"
      ],
      correctIndex: 1,
      keyPoints: ["fatigue"],
      explanation: "Someone has your password and hopes you'll tap Approve just to make the alerts stop – this trick is called MFA fatigue. Approving would let them straight in, so deny every prompt you didn't start. Then change your password and tell an adult or the site."
    },
    {
      // A "hotspot" question: the student clicks the part of the email that gives it away.
      type: "hotspot",
      email: {
        from: "Pixel Quest <support@pixelquest.example>",
        subject: "Quick account check",
        body: [
          "Hi Alex,",
          "To confirm your account, reply with the 6-digit code we just texted to your phone.",
          "Thanks, the Pixel Quest team"
        ]
      },
      correctPart: "body-1",
      scenario: "This message looks like it's from Pixel Quest. One part shows you must not trust it.",
      prompt: "Click that part.",
      keyPoints: ["neverShare"],
      explanation: "A one-time code – a code that works only once, for a few minutes – is the second lock on your account, so whoever has it can log in as you. Scammers who already know your password make the site text you a code, then ask you to read it back, and the sender's name and address can be faked. Never share a code with anyone, even someone who says they're from the company."
    },
    {
      // An "order" question: the steps are written in the right order, and shuffled for the student.
      type: "order",
      prompt: "Put these ways of logging in in order, from weakest to strongest.",
      steps: [
        "Password only",
        "Password + a code sent by text message",
        "Password + a code from an authenticator app",
        "A passkey"
      ],
      keyPoints: ["strongest"],
      explanation: "Any second factor is far better than a password alone. Text codes can be redirected if a scammer tricks your phone company into moving your number to their phone, so an authenticator app is safer – and passkeys are strongest because there's nothing to type into a fake site. Use the strongest option each account offers."
    },
    {
      scenario: "More and more sites let you log in with a passkey.",
      prompt: "What is a passkey?",
      options: [
        "A password that's at least 20 characters long",
        "A secret key saved on your device and unlocked with your fingerprint, face or PIN",
        "A code the site texts you every time",
        "A photo of your fingerprint sent to the website"
      ],
      correctIndex: 1,
      keyPoints: ["passkeys"],
      explanation: "A passkey is a pair of keys: the site keeps a public one, and the private one stays with you – on your device or in your password manager – and is never sent to the site. You unlock it with your fingerprint, face or PIN, and your fingerprint itself never leaves your phone. There's no password to steal or reuse, and a passkey only works on the real site it was made for, so a fake site gets nothing. When a site offers a passkey, it's a great choice."
    },
    {
      scenario: "Jay's phone, with the authenticator app on it, falls into a lake.",
      prompt: "How can Jay get back into their accounts?",
      options: [
        "With the backup codes Jay saved somewhere safe when turning on MFA",
        "Jay can never log in again",
        "By asking a friend to read out their own codes",
        "By turning MFA off from any computer"
      ],
      correctIndex: 0,
      keyPoints: ["backup"],
      explanation: "When you turn on MFA, most sites give you backup codes – one-time codes for exactly this moment. A friend's codes only work for the friend's account, and a thief could turn MFA off too if that were easy. Save your backup codes somewhere safe, like printed at home, before you ever need them."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 8, message: "A perfect 8! Your accounts are double-locked – a true Sentinel move. 📲" },
    { minScore: 6, message: "Great work! You know how to keep a second lock on. Check the list below to fill the gaps." },
    { minScore: 3, message: "Good start! Read the checklist below and have another go." },
    { minScore: 0, message: "Every expert starts somewhere! Read the checklist below, then turn on MFA for one account today." }
  ]
});
