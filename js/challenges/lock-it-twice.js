// The "Lock It Twice: MFA and Passkeys" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "lock-it-twice",
  icon: "📲",
  scene: "mfa",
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
