// The "Guard the Network" challenge. This file only holds data - the quiz itself is run by quiz.js.
// See js/challenges.js for what each field means and how to add a new challenge.
// To add a question, copy one of the objects in `questions` below and change its text.

CHALLENGES.push({
  id: "guard-the-network",
  icon: "guarded-network",
  scene: "network",
  labs: ["firewall-rule-builder", "cafe-wifi"], // offered as "Try it hands-on" on the results screen
  // A short reading page about the topic (see js/challenges.js): one section per key point below.
  primer: {
    heading: "How networks are defended",
    summary: "network", // a one-minute animated recap at the top of the primer (js/summaries/network.js)
    opening: {
      heading: "What is network security?",
      paragraphs: [
        "Whenever your phone loads a video or sends a message, it swaps small pieces of data, called packets, with other computers. Network security is about deciding which packets can come in, go out or move around inside a network, and noticing when something odd gets through.",
        "Defenders do this with a mix of tools and habits, each covering gaps the others leave. The sections below take them one at a time: how each one works, and where its job ends."
      ]
    },
    points: {
      firewall: {
        paragraphs: [
          "Packets carry labels saying where they came from, where they're going and which port they want (a port is a numbered door to one service on a computer, such as its website). A firewall checks those labels against its list of rules. Many firewalls read the list from the top down, and the first rule that matches decides: allow or block.",
          "Like a ticket checker at a concert, a simple firewall checks that you have a ticket, not what's in your bag. If web browsing is allowed, a fake login page arrives as web browsing too, and walks straight in."
        ]
      },
      closePorts: {
        paragraphs: [
          "Each service on a computer, such as a website or remote access (controlling it from somewhere else), listens on its own port. Every open port is a door an attacker can knock on, and a bug or a weak password behind it turns that door into a way in.",
          "So ask two questions about every open door: does it need to be open at all, and who really needs it? A home printer's settings page, for example, only needs to answer devices in the house, not anyone online."
        ]
      },
      denyDefault: {
        paragraphs: [
          "There are two ways to plan a firewall's rules: list the bad things to block and let everything else through, or list the few things you need and block everything else. The second way is called deny by default.",
          "A list of bad things is never finished: new tricks keep appearing, and a service someone switches on by mistake won't be on it. Some firewalls block anything no rule matches, but others let it through, so a last 'block everything' rule makes sure either way."
        ],
        example: {
          label: "Two ways to run a party door",
          lines: [
            "Banned list (allow by default):",
            "  anyone not on it gets in",
            "Guest list (deny by default):",
            "  only people on it get in"
          ]
        }
      },
      vpn: {
        paragraphs: [
          "A VPN (virtual private network) usually wraps everything your device sends in an extra layer of encryption (scrambling that only the right key can undo) and passes it to the VPN company's server, which removes that layer and sends your traffic on.",
          "On hotel Wi-Fi, others then see little more than that you're using a VPN, but the VPN company can see what the hotel could have, such as which sites you visit. Some free VPN apps make money from your data, so ask a parent or carer before installing one.",
          "A VPN protects the trip, not the destination: a fake site or malware (software made to harm) still reaches you."
        ]
      },
      wifi: {
        paragraphs: [
          "Wi-Fi carries your data through the air, where any nearby device can pick it up. Wi-Fi security scrambles it between your device and the router (the box that links a home to the internet), and only devices with the password can join. Your settings usually show which standard a network uses. WPA3 also makes guessing the password far slower; on WPA2, a long, hard-to-guess password does that job.",
          "Wi-Fi security only protects the trip through the air. On a shared network like a café's, where everyone knows the password, or an open one (no password, usually no scrambling), HTTPS (addresses starting https://) or a VPN keeps what you type and read private."
        ],
        example: {
          label: "Wi-Fi standards, oldest first",
          lines: [
            "WEP   easily broken: avoid",
            "WPA   outdated: avoid",
            "WPA2  OK with a strong password",
            "WPA3  newest and strongest"
          ]
        }
      },
      segment: {
        paragraphs: [
          "Smart gadgets like speakers and doorbells are small computers too, and many get few security updates. Visitors' phones might carry malware without anyone knowing. On one shared network, any of these can usually reach your laptop.",
          "Network segmentation means splitting one network into separate parts, such as the guest network many home routers can run: devices on it usually reach the internet but not the main network. It's like giving visitors a room with its own door to the street, but no key to the rest of the house."
        ]
      },
      monitor: {
        paragraphs: [
          "Nobody can watch every packet by eye, so defenders use an intrusion detection system (IDS): software that studies traffic and logs (records of what happened) for known signs of attack or behaviour that's unusual for that network, and alerts a person.",
          "Hundreds of failed logins on one account stand out, and so does a port scan: one computer trying port after port on another to find the open ones. Attackers often explore before they act, so spotting this early buys time.",
          "An alert isn't proof: a broken device can look odd too, so sorting real trouble from false alarms is a big part of a security analyst's job."
        ]
      },
      layers: {
        paragraphs: [
          "Every defence has gaps: a firewall lets in whatever its rules allow, people can be tricked into handing over a password, and new software bugs turn up all the time. Defence in depth means stacking different defences, so whatever slips past one still has to get past the next.",
          "Different matters, because copies of one defence share its gaps. Think of a bike: a lock keeps thieves off, a tracker helps you find it, and insurance pays out if both fail. Network defences do the same three jobs: keep attackers out, notice when they get in, and help you recover."
        ]
      }
    }
  },

  title: "Guard the Network",
  summary: "Firewalls, VPNs and Wi-Fi – can you keep the bad traffic out?",
  difficulty: "Intermediate",
  intro: "A network is a group of connected devices – like your home Wi-Fi or your school's computers – and defenders protect it in layers. Find out what firewalls, VPNs and Wi-Fi security really do (and don't do), and how defenders spot trouble early.",
  disclaimer: "Intermediate (medium) challenge. All networks, devices and companies here are made up, and 203.0.113.45 is an address reserved for examples.",

  // The network defence toolkit. The results recap lists it in this order.
  recapTitle: "Your network defence toolkit",
  keyPoints: {
    firewall: {
      name: "Firewalls check every door",
      tip: "A firewall allows or blocks traffic by its rules, but it can't stop what it lets through."
    },
    closePorts: {
      name: "Close the doors you don't need",
      tip: "Only open the ports a service really needs, to as few people as possible."
    },
    denyDefault: {
      name: "Deny by default",
      tip: "Block everything, then allow only what's needed, so forgotten services stay closed."
    },
    vpn: {
      name: "Know what a VPN does",
      tip: "It hides your traffic from the local network, not from the VPN company, and it doesn't stop scams or malware."
    },
    wifi: {
      name: "Use modern Wi-Fi security",
      tip: "Prefer WPA3, or WPA2 with a strong password. Avoid WEP, and be careful on open networks."
    },
    segment: {
      name: "Separate the network",
      tip: "Keep smart gadgets and guests on their own network, so one hacked device can't reach everything."
    },
    monitor: {
      name: "Watch for strange traffic",
      tip: "Intrusion detection spots patterns like port scans and alerts defenders early."
    },
    layers: {
      name: "Defence in depth",
      tip: "Stack several defences, so one failure isn't a disaster."
    }
  },

  questions: [
    {
      prompt: "What does a network firewall do?",
      options: [
        "Stops your computer from overheating",
        "Checks traffic going in and out, and allows or blocks it based on rules",
        "Scrambles all your files so thieves can't read them",
        "Makes your internet connection faster"
      ],
      correctIndex: 1,
      keyPoints: ["firewall"],
      explanation: "A firewall works like a security desk for a network: it checks each piece of traffic coming in or going out, and lets it through or blocks it according to a list of rules. It doesn't scramble data – that's encryption. And it can't stop anything its rules let through, which is why those rules matter so much."
    },
    {
      evidence: {
        label: "School server – open ports",
        lines: [
          "Port  Service       Open to",
          "443   Website       Everyone",
          "22    Remote admin  IT room only",
          "3306  Database      Everyone"
        ]
      },
      scenario: "A port is like a numbered door on a computer, with one service behind each door.",
      prompt: "Which open door on this school server is the biggest problem?",
      options: [
        "Port 443 – the website shouldn't be open to everyone",
        "Port 22 – remote admin should be open to everyone too",
        "Port 3306 – the database only needs to talk to the website, not the whole internet",
        "None – open ports are always safe"
      ],
      correctIndex: 2,
      keyPoints: ["closePorts"],
      explanation: "A website has to be open to everyone, and remote admin is already limited to the IT room, but the database only ever needs to talk to the website. Leaving its door open to the whole internet gives attackers a direct way to try for every student record. Close or restrict every door that doesn't need to be open – least privilege for networks."
    },
    {
      // A "line" question: the student clicks the line in the evidence that gives it away.
      type: "line",
      evidence: {
        label: "Café firewall rules",
        lines: [
          "1. Allow  web browsing (443)",
          "2. Allow  card machine",
          "3. Block  file sharing",
          "4. Anything else: ALLOW"
        ]
      },
      correctLines: [3],
      scenario: "This firewall checks its rules from top to bottom and uses the first one that matches.",
      prompt: "Click the rule that leaves the café open to things nobody meant to allow.",
      keyPoints: ["denyDefault"],
      explanation: "Rule 4, 'Anything else: ALLOW', lets through every service nobody thought to block – including ones switched on later by mistake. 'Deny by default' fixes it: change rule 4 to block everything else, so only what's allowed above gets through and a forgotten service stays closed. You can never list every bad thing, but you can list the few good ones."
    },
    {
      scenario: "On café Wi-Fi, Sam turns on a VPN – an app that sends all internet traffic through an encrypted tunnel to the VPN company's server.",
      prompt: "What does the VPN actually do?",
      options: [
        "Stops others on the café Wi-Fi seeing Sam's traffic, but doesn't stop phishing or malware",
        "Makes Sam completely anonymous and safe from scams",
        "Blocks every virus on the internet",
        "Makes websites forget who Sam is, even when logged in"
      ],
      correctIndex: 0,
      keyPoints: ["vpn"],
      explanation: "A VPN encrypts traffic between Sam's device and the VPN company, so people on the café Wi-Fi can't see or tamper with it – useful on public networks. But the VPN company can now see what the café Wi-Fi could have seen, such as which sites Sam visits. And a VPN won't stop Sam clicking a phishing link, installing malware or being recognised by sites Sam is logged in to."
    },
    {
      evidence: {
        label: "Wi-Fi networks nearby",
        lines: [
          "CafeFree        open, no password",
          "Library-Old     🔒 WEP",
          "Westfield-Home  🔒 WPA3"
        ]
      },
      prompt: "Which of these Wi-Fi networks protects what you send most strongly?",
      options: [
        "CafeFree – no password means no hassle",
        "Library-Old – it has a padlock",
        "Westfield-Home – WPA3 is the newest Wi-Fi security",
        "They're all equally safe"
      ],
      correctIndex: 2,
      keyPoints: ["wifi"],
      explanation: "Open networks usually don't encrypt your Wi-Fi traffic at all, so others nearby could see it. WEP is a padlock in name only: it's so old it can be broken in minutes. WPA3 is the newest standard (WPA2 with a strong password is still OK), and on open networks you should rely on HTTPS or a VPN."
    },
    {
      // A "switches" question: the student flips each setting to its safe state, then presses Check.
      type: "switches",
      panelTitle: "Home router settings",
      settings: [
        { name: "Remote management from the internet", startsOn: true, safeOn: false },
        { name: "Automatic updates", startsOn: false, safeOn: true },
        { name: "WPS quick pairing (button or PIN)", startsOn: true, safeOn: false },
        { name: "Separate network for smart gadgets and guests", startsOn: false, safeOn: true },
        { name: "Firewall", startsOn: true, safeOn: true }
      ],
      scenario: "A cheap smart camera was hacked, and the attacker used it to reach the Westfield family's laptop. A router is the box that connects a home to the internet.",
      prompt: "Set up the Westfields' router safely: which way should each switch be?",
      keyPoints: ["segment", "closePorts"],
      explanation: "Remote management from the internet lets anyone online try to log in to the router, and WPS quick pairing lets new devices join without the Wi-Fi password, and on many routers its PIN can be guessed, so both should be Off – close the doors you don't use. Automatic updates should be On so security holes get fixed as soon as the maker releases a fix, and so should the separate network: putting the camera, other smart gadgets and visitors' phones on their own network (network segmentation) means one hacked device can't reach the family laptops. The firewall, which blocks unwanted traffic from the internet, was already On and should stay On – setting up safely means checking every switch, not flipping them all."
    },
    {
      evidence: {
        label: "School firewall log",
        lines: [
          "10:02:01 203.0.113.45 → port 21",
          "10:02:01 203.0.113.45 → port 22",
          "10:02:01 203.0.113.45 → port 23",
          "...      (812 more ports)",
          "10:02:04 203.0.113.45 → port 8080"
        ]
      },
      scenario: "In three seconds, one outside address tried hundreds of different ports on the school's network.",
      prompt: "What is most likely happening?",
      options: [
        "A denial-of-service attack flooding the website",
        "Normal traffic from a student's laptop",
        "A worm spreading between school computers",
        "Someone checking which 'doors' are open – a port scan"
      ],
      correctIndex: 3,
      keyPoints: ["monitor"],
      explanation: "This is a port scan: someone knocking on many doors (ports) to see which are open, often the first step before an attack. An intrusion detection system (IDS) watches traffic for patterns like this and alerts defenders, and closing every unused port leaves a scan less to find. A denial-of-service attack is different: it floods one service with traffic to overwhelm it."
    },
    {
      // A "multi" question: the student ticks everything the school still needs, then presses Check.
      type: "multi",
      scenario: "A school's IT manager says: 'We have a firewall, so we don't need anything else.'",
      prompt: "Which of these should the school still have?",
      options: [
        "Software updates",
        "Multi-factor authentication on accounts",
        "Backups of important files",
        "Two more firewalls in place of everything else",
        "Nothing – a firewall stops every attack"
      ],
      correctIndexes: [0, 1, 2],
      keyPoints: ["layers"],
      explanation: "A firewall can't stop a phishing email, a stolen password or malware someone lets in, so defenders stack several layers – updates, multi-factor authentication (a second check, like a code from an app), backups and monitoring – which is called defence in depth. If one layer fails, the next can still stop the attack or limit the damage. Think of a castle: walls, a moat and guards, not just a gate."
    }
  ],

  // Checked from top to bottom: the first message whose minScore the student reached is shown.
  resultMessages: [
    { minScore: 8, message: "A perfect 8! The network is safe with this Sentinel on guard. 🧱" },
    { minScore: 6, message: "Great work! You know your firewalls from your VPNs. Check the toolkit below to fill the gaps." },
    { minScore: 3, message: "Good start! Networks take practice – read the toolkit below and have another go." },
    { minScore: 0, message: "Networking is a whole new world! Read the toolkit below and try again – you'll get there." }
  ]
});
