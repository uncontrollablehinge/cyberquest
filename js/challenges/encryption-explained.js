// The "Encryption Explained" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "encryption-explained",
  icon: "padlock",
  scene: "encrypt",
  labs: ["secret-code-playground"], // offered as "Try it hands-on" on the results screen
  // A short reading page about the topic (see js/challenges.js): one section per key point below.
  primer: {
    heading: "How encryption keeps secrets",
    summary: "encryption", // a one-minute animated recap at the top of the primer (js/summaries/encryption.js)
    opening: {
      heading: "What is encryption?",
      paragraphs: [
        "Everything you send online passes through places you don't control: Wi-Fi routers, phone masts and other people's computers. Cryptography, the science of secret codes, keeps your data private on that journey, shows whether anyone has changed it, and protects the passwords websites store.",
        "Several tools can make data look like nonsense, but they do very different jobs: some keep secrets, some only change the format, and some make a fingerprint that can't be turned back. The sections below take each in turn."
      ]
    },
    points: {
      encryption: {
        paragraphs: [
          "Encryption scrambles readable data, called plaintext, into ciphertext: data that looks like random nonsense. It uses a method (the recipe for scrambling) and a key (a secret value that decides exactly how the scramble comes out). Turning it back is called decryption.",
          "A Caesar shift moves each letter along the alphabet by a secret number, but with only 25 keys to try, anyone can crack it in minutes. Modern keys have so many possibilities that trying them all would take far longer than the age of the universe."
        ]
      },
      encoding: {
        paragraphs: [
          "Encoding writes the same information in a different form so a system can handle it, like Morse code's dots and dashes for radio. Base64 turns any data, even a photo, into letters, numbers and a few symbols, so it can pass through systems built only for text, like email.",
          "There's no key, so anyone can turn it back in a second with a free tool. Base64 often (but not always) ends in = or ==, a quick clue to recognise it."
        ],
        example: {
          label: "Base64: no key needed to undo",
          lines: [
            "Hi   → SGk=",
            "Hi!  → SGkh",
            "Hey  → SGV5"
          ]
        }
      },
      hashing: {
        paragraphs: [
          "A hash function turns any input, from one word to a whole film, into a short string of fixed length called a hash. The same input always gives the same hash, but even a tiny change gives a completely different one.",
          "It's one-way: you can't un-bake a cake to get the eggs back, and no key reverses a hash. So a stolen list of hashes doesn't hand attackers the passwords, but they can still hash common passwords and look for a match. That's why a long, unusual password still matters."
        ],
        example: {
          label: "SHA-256 hashes, shortened",
          lines: [
            "pancake   → a9c1…7da0",
            "Pancake   → 9071…e1cf",
            "pancakes  → d040…4f99"
          ]
        }
      },
      salting: {
        paragraphs: [
          "A salt is a random value the site makes up for each account and adds to the password before hashing. It isn't secret: it's usually stored right next to the hash, because the site needs it at every login.",
          "Without salt, attackers could hash millions of common passwords once and look up stolen hashes in that ready-made table. A different salt on every account makes the table useless, so each account must be guessed on its own.",
          "Good sites also use deliberately slow hash functions: you won't notice when you log in, but an attacker making billions of guesses will."
        ],
        example: {
          label: "Same password, different salts",
          lines: [
            "salt 7Qx2 + pancake → f116…0f5f",
            "salt Lm9F + pancake → bff3…6a06"
          ]
        }
      },
      padlock: {
        paragraphs: [
          "HTTPS (the S stands for secure) encrypts everything sent between your browser and a website, and spots any change made on the way. Others on the same public Wi-Fi can usually still tell which site you're on, but not what you do there.",
          "The site also shows your browser a certificate: a digital ID card from a trusted organisation, proving you're connected to the name in the address bar. It doesn't prove that name is honest, and certificates are free and quick to get, so many scam sites have the padlock too.",
          "And the website unscrambles everything you send, so it can read it all. The padlock means a private journey, not a trustworthy site."
        ]
      },
      keyPair: {
        paragraphs: [
          "With shared-key (or symmetric) encryption, one key both locks and unlocks, so you must first get it to the other person, and anyone listening could copy it. Public-key encryption solves this with a matching pair of keys.",
          "Think of a post box: anyone can drop a letter through the slot (your public key, shared openly), but only your key opens the door (your private key).",
          "The private key can also make a digital signature, a stamp anyone can check with the public key, proving who sent a message and that nobody changed it. HTTPS uses these ideas to agree a fresh shared key with a site your browser has never met."
        ]
      },
      secretKeys: {
        paragraphs: [
          "A secret method can leak or be worked out, so a good one must stay safe even when everyone knows how it works. A leaked key can be swapped for a new one; a leaked method can't.",
          "AES (the Advanced Encryption Standard), used by browsers, phones and banks, was chosen in an open contest where experts spent years trying to break the entries.",
          "Your part is guarding what unlocks things: private keys, passwords and recovery codes (backup codes for when you lose your phone). Share them with nobody: real support staff never need them."
        ]
      },
      endToEnd: {
        paragraphs: [
          "Ordinary encryption, like HTTPS, protects your message only on its way to the company's computers. There it's unlocked, so the company, or anyone who broke into those computers, could read it.",
          "End-to-end encryption locks a message on the sender's device and unlocks it only on the receiver's. The private keys are made on those devices and stay there.",
          "It protects what you say, not everything: the app may still know who you talk to and when, the person you send it to can still share it, and some apps' cloud backups aren't end-to-end encrypted unless you switch that on."
        ]
      }
    }
  },

  title: "Encryption Explained",
  summary: "Locks, keys and scrambles – what really keeps secrets safe?",
  difficulty: "Intermediate",
  intro: "Encryption is how your messages, passwords and online shopping stay private – but not everything that looks scrambled is really protected. Find out what encryption, encoding and hashing each do, and what the padlock in your browser really means.",
  disclaimer: "Intermediate (medium) challenge. All people, sites, passwords and hashes here are made up, and the hashes are shortened.",

  // The encryption toolkit. The results recap lists it in this order.
  recapTitle: "Your encryption toolkit",
  keyPoints: {
    encryption: {
      name: "Encryption needs a key",
      tip: "Encryption scrambles data so only someone with the right key can turn it back."
    },
    encoding: {
      name: "Encoding isn't encryption",
      tip: "Base64 and similar codes can be turned back by anyone, so they hide nothing."
    },
    hashing: {
      name: "Hashes are one-way",
      tip: "Sites store a hash of your password and compare hashes when you log in."
    },
    salting: {
      name: "Salt every hash",
      tip: "A random salt makes identical passwords hash differently, so cracking one doesn't reveal the others."
    },
    padlock: {
      name: "The padlock protects the journey",
      tip: "HTTPS encrypts data on its way, but scam sites have padlocks too."
    },
    keyPair: {
      name: "Public locks, private unlocks",
      tip: "Anyone can lock a message with your public key; only your private key opens it."
    },
    secretKeys: {
      name: "Only the keys are secret",
      tip: "Good encryption methods are public and tested – keep your keys and passwords private."
    },
    endToEnd: {
      name: "End-to-end means only you two",
      tip: "Only the people in the chat hold the keys – not the app company or anyone in between."
    }
  },

  questions: [
    {
      scenario: "Encryption is used everywhere online.",
      prompt: "What does encrypting a message actually do?",
      options: [
        "Deletes it after it has been read",
        "Makes the file smaller so it sends faster",
        "Scrambles it with a secret key, so only someone with the right key can turn it back",
        "Hides it in a secret folder on your computer"
      ],
      correctIndex: 2,
      keyPoints: ["encryption"],
      explanation: "Encryption scrambles readable data into nonsense using a key – a secret value, like a very long password. Anyone who grabs the scrambled version sees gibberish, and only someone with the right key can turn it back. Making files smaller is compression, and hiding a file isn't the same as protecting it."
    },
    {
      evidence: {
        label: "game-settings.txt",
        lines: [
          "# Admin password (hidden)",
          "username = admin",
          "password = c3VubnlEYXk3IQ=="
        ]
      },
      scenario: "A game's settings file says its admin password is 'hidden'.",
      prompt: "Is it?",
      options: [
        "It's safe – it's been encrypted",
        "No – it's only encoded (Base64), and anyone can turn it back without a key",
        "Yes – nobody can read a password that has numbers in it",
        "No – but only because the username is 'admin'"
      ],
      correctIndex: 1,
      keyPoints: ["encoding"],
      explanation: "The '==' on the end is a giveaway for Base64 encoding: a way of writing data with letters, numbers and a few symbols that anyone can turn back with a free tool – this says 'sunnyDay7!'. Encoding has no key, so it hides nothing, while encryption needs a secret key. Real passwords shouldn't sit in files like this at all (try Base64 in the Secret Code Playground)."
    },
    {
      scenario: "A well-built website doesn't store your password. It stores a hash – a kind of fingerprint of it.",
      prompt: "How does it check your password when you log in?",
      options: [
        "It decrypts the hash back into your password and compares them",
        "It emails your password to itself",
        "It can't – you have to reset your password every time",
        "It hashes what you type and checks it matches the stored hash"
      ],
      correctIndex: 3,
      keyPoints: ["hashing"],
      explanation: "Hashing is one-way, like a blender: the same password always makes the same hash, but you can't unblend it back into the password. So the site hashes whatever you type and compares the two fingerprints. If attackers steal the list, they get fingerprints, not passwords – a hash is never 'decrypted'."
    },
    {
      // A "line" question with several right lines: the student picks every one, then presses Check.
      type: "line",
      evidence: {
        label: "Leaked list (hashes shortened)",
        lines: [
          "user     password hash",
          "mia.r    5f4d…a91c",
          "jay.p    e2b7…04df",
          "lin.w    5f4d…a91c"
        ]
      },
      headerLines: 1,
      correctLines: [1, 3],
      scenario: "Attackers stole this list of hashed passwords. They can't read the passwords, but they can still learn something straight away.",
      prompt: "Click the users who must have the same password.",
      keyPoints: ["salting"],
      explanation: "mia.r and lin.w have the same hash, and the same password always makes the same hash – so they must share a password, and cracking one cracks both. A salt fixes this: the site adds a random extra value to each password before hashing it, so even identical passwords get different hashes. Good sites salt every password and use special slow hashing too."
    },
    {
      // A "sort" question: the student puts each item in its group, then presses Check.
      type: "sort",
      scenario: "HTTPS – the padlock in your address bar – encrypts everything travelling between your browser and a website.",
      prompt: "Which of these does it protect you against?",
      groups: ["HTTPS protects against this", "HTTPS doesn't help"],
      items: [
        { text: "Someone on the same café Wi-Fi reading your password as you log in", group: 0 },
        { text: "Someone secretly changing the page on its way to you", group: 0 },
        { text: "The website itself being a scam", group: 1 },
        { text: "The website itself reading what you type into it", group: 1 },
        { text: "Malware hidden in a file you download", group: 1 }
      ],
      keyPoints: ["padlock"],
      explanation: "HTTPS scrambles your data for the journey, so someone on the same café Wi-Fi can't read your password or secretly change the page on its way to you. But it only protects the journey: the website at the other end unscrambles everything you send, so it can read what you type – and a scam site can get a padlock as easily as an honest one. It doesn't check what's inside files either, so a download can still hide malware (harmful software) – you still have to decide whether to trust the site."
    },
    {
      // An "order" question: the steps are written in the right order, and shuffled for the student.
      type: "order",
      scenario: "Ava wants to send Sam a secret using public-key encryption. Everyone has a pair of keys: a public key they share with anyone, and a private key they keep to themselves.",
      prompt: "Put Ava's steps in order.",
      steps: [
        "Ava gets Sam's public key – Sam shares it openly",
        "Ava locks the message with Sam's public key",
        "The locked message travels across the internet",
        "Sam unlocks it with Sam's private key"
      ],
      keyPoints: ["keyPair"],
      explanation: "A public key is like an open padlock that Sam hands out to everyone: anyone can snap it shut on a message, but only Sam's private key opens it. So Ava locks with Sam's public key, and even if someone copies the message on the way, they can't open it. Public-key cryptography like this also helps your browser set up HTTPS safely with a site it has never met."
    },
    {
      // A "multi" question: the student ticks every right answer, then presses Check.
      type: "multi",
      prompt: "Which of these must be kept secret for encryption to keep working? Tick all that apply.",
      options: [
        "Your private key",
        "The password that unlocks your private key",
        "The key that unlocks an encrypted file",
        "Your public key",
        "The name of the encryption method"
      ],
      correctIndexes: [0, 1, 2],
      keyPoints: ["secretKeys"],
      explanation: "Only the keys – and any password that unlocks a key – must stay secret. Public keys are made to be shared, and good encryption methods are published so experts everywhere can test them: they stay safe even when everyone knows how they work. Encryption that relies on hiding its method is 'security through obscurity', and it breaks as soon as the secret leaks."
    },
    {
      // A "sort" question: the student puts each item in its group, then presses Check.
      type: "sort",
      scenario: "A chat app says its messages are end-to-end encrypted. Priya sends Tom a message from a café.",
      prompt: "Who can read it, and who sees only scrambled data?",
      groups: ["Can read the message", "Sees only scrambled data"],
      items: [
        { text: "Priya", group: 0 },
        { text: "Tom", group: 0 },
        { text: "The chat app company", group: 1 },
        { text: "Someone on Priya's café Wi-Fi", group: 1 },
        { text: "Tom's mobile network", group: 1 }
      ],
      keyPoints: ["endToEnd"],
      explanation: "End-to-end encryption means the message is locked on Priya's phone and only unlocked on Tom's, and the keys never leave their phones. Unlike an ordinary HTTPS website, which can read what you send it, the chat company only passes the message along and sees scrambled data – and so does everyone in between, like the café Wi-Fi and Tom's mobile network. It can't help if someone gets into an unlocked phone, so a screen lock matters too."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 8, message: "A perfect 8! Your secrets are locked up tight. 🔏" },
    { minScore: 6, message: "Great work! You know your keys from your hashes. Check the toolkit below to fill the gaps." },
    { minScore: 3, message: "Good start! Encryption is tricky – read the toolkit below and have another go." },
    { minScore: 0, message: "Encryption is a whole new world! Read the toolkit below and try again – you'll crack it." }
  ]
});
