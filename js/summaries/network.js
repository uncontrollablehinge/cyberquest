// Guard the Network's animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (phone, chip, ticket, party door, layer, card) live inside it, so they don't add names to the
// shared scope. Its own line icons are named "network-<icon>".

SUMMARY_ICONS["network-laptop"] = [["rect", { x: 4.5, y: 5, width: 15, height: 10.5, rx: 1.5 }], ["path", { d: "M2.5 18.5h19" }]];
SUMMARY_ICONS["network-globe"] = [
  ["circle", { cx: 12, cy: 12, r: 8.5 }],
  ["path", { d: "M3.5 12h17M12 3.5c2.5 2.3 3.7 5.2 3.7 8.5s-1.2 6.2-3.7 8.5c-2.5-2.3-3.7-5.2-3.7-8.5s1.2-6.2 3.7-8.5z" }]
];
SUMMARY_ICONS["network-wifi"] = [
  ["path", { d: "M3 9.5a13 13 0 0 1 18 0M6.3 13a8.5 8.5 0 0 1 11.4 0M9.5 16.4a4 4 0 0 1 5 0" }],
  ["path", { d: "M12 19.6h.01", "stroke-width": 2.6 }]
];
SUMMARY_ICONS["network-bell"] = [["path", { d: "M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2h-14z" }], ["path", { d: "M10 20.5a2 2 0 0 0 4 0" }]];

// Guard the Network: how networks are defended. Packets pass a firewall, doors (ports) are closed or limited, a guest
// list beats a banned list, Wi-Fi and VPNs guard the trip, a guest network keeps visitors apart, an IDS watches,
// and different layers stack up. It opens with a friend at your door asking for the Wi-Fi password ("Would you give
// them your Wi-Fi password?"), whose phone then sends hidden malware to your laptop, and pauses after the firewall
// rules to ask what a first match decides (spdd/storyboards/network-engage.json).
SUMMARIES.network = (function () {
  // A phone: its outline colour says whose it is (yours, or a visitor's).
  function phone(stroke) {
    return [
      summaryNode("rect", { class: "summary-fill-code " + stroke, x: -25, y: -42, width: 50, height: 84, rx: 10, "stroke-width": 3 }),
      summaryNode("rect", { class: "summary-fill-border", x: -10, y: -34, width: 20, height: 4, rx: 2 })
    ];
  }

  // A packet that travels once, fading in (and out, if `fadeOut` is given) where it starts.
  function trip(wideX, wideY, tallX, tallY, move, colour, at, dur, fadeIn, fadeOut) {
    const packet = summaryPacket(wideX, wideY, tallX, tallY, move, { class: "summary-move " + colour, "data-at": at, "data-dur": dur });
    packet.setAttribute("class", "summary-fade");
    packet.setAttribute("data-in", fadeIn);
    if (fadeOut) packet.setAttribute("data-out", fadeOut);
    return packet;
  }

  // A red ✗ that pops in.
  function cross(wideX, wideY, tallX, tallY, at) {
    return summaryPlace(wideX, wideY, tallX, tallY, [summaryNode("text", { class: "summary-cross summary-pop", "data-in": at }, "✗")]);
  }

  // One of the toolkit's chips in the opening.
  function chip(words, width, wideX, wideY, tallX, tallY, at) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -width / 2, y: -24, width: width, height: 48, rx: 24, "stroke-width": 2 }),
        summaryNode("text", { class: "summary-label summary-middle", y: 8, "data-transcript": "" }, words)
      ])
    ]);
  }

  // A packet's ticket: the port it wants.
  function ticket(port) {
    return [
      summaryNode("rect", { class: "summary-fill-code summary-stroke-link", x: -35, y: -20, width: 70, height: 40, rx: 8, "stroke-width": 3 }),
      summaryNode("text", { class: "summary-message", y: 9 }, port)
    ];
  }

  // A ticket that goes to the firewall (move 1) and, if it is let in, on to its door (move 2).
  function ticketTrip(port, fadeIn, fadeOut, first, second, extra) {
    let inside = summaryNode("g", {}, ticket(port));
    if (second) {
      inside = summaryNode("g", { class: "summary-move", "data-at": second, "data-dur": 1, "data-move": "632 -225 -170 180" }, [inside]);
    }
    const moved = summaryNode("g", { class: "summary-move", "data-at": first[0], "data-dur": first[1], "data-move": "210 0 180 20" }, [inside]);
    return summaryNode("g", { class: "summary-fade", "data-in": fadeIn, "data-out": fadeOut }, [summaryPlace(110, 465, 90, 450, [moved])].concat(extra || []));
  }

  // One of the computer's doors (ports): an open doorway, its number and its service.
  function door(index, number, service) {
    const wideY = 240 + index * 120;
    const tallX = 100 + index * 170;
    return [
      summaryPlace(952, wideY, tallX, 650, [
        summaryNode("rect", { class: "summary-fill-bg summary-stroke-link", x: -28, y: -40, width: 56, height: 80, rx: 4, "stroke-width": 3 })
      ]),
      summaryPlace(1000, wideY - 4, tallX, 724, [
        summaryNode("text", { class: "summary-status summary-anchor-wide-start" }, number),
        summaryNode("text", { class: "summary-label summary-anchor-wide-start", y: 34 }, service)
      ])
    ];
  }

  // A highlight around one of the firewall rules, while that rule decides.
  function ruleGlow(y, colour, fadeIn, fadeOut) {
    return summaryNode("rect", { class: "summary-fade " + colour, x: 12, y: y, width: 416, height: 36, rx: 8, fill: "none", "stroke-width": 2, "data-in": fadeIn, "data-out": fadeOut });
  }

  // The primer's party door: a list, a door, and a new face who isn't on the list.
  function partyDoor(wideX, wideY, tallX, tallY, at, words) {
    const newcomer = summaryNode("g", { class: "summary-move", "data-at": words.moveAt, "data-dur": words.moveDur, "data-move": words.move }, [
      summaryIcon("person", -32, -32, 64, "summary-ic-pink"),
      summaryNode("text", { class: "summary-label summary-middle summary-fade", y: 62, "data-out": words.labelOut }, "New face")
    ]);
    const parts = [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 500, height: 280, rx: 16, "stroke-width": 2 }),
      summaryNode("g", { "data-transcript": "" }, [
        summaryNode("text", { class: "summary-panel-title", x: 24, y: 40 }, words.title),
        summaryNode("text", { class: "summary-label " + words.subtitleInk, x: 24, y: 72 }, words.subtitle)
      ]),
      summaryNode("rect", { class: "summary-fill-code", x: 24, y: 96, width: 200, height: 130, rx: 10 }),
      summaryNode("text", { class: "summary-mono " + words.listInk, x: 44, y: 132 }, words.list[0]),
      summaryNode("text", { class: "summary-mono " + words.listInk, x: 44, y: 170 }, words.list[1]),
      summaryNode("text", { class: "summary-mono " + words.listInk, x: 44, y: 208 }, words.list[2]),
      summaryNode("rect", { class: "summary-fill-bg summary-stroke-link", x: 300, y: 96, width: 70, height: 140, rx: 4, "stroke-width": 3 }),
      summaryNode("g", { transform: "translate(430 160)" }, [newcomer]),
      summaryNode("text", { class: "summary-label summary-bold summary-fade " + words.resultInk, x: 24, y: 262, "data-in": words.resultAt, "data-transcript": "" }, words.result)
    ];
    if (words.crossAt) {
      parts.push(summaryNode("g", { transform: "translate(335 186)" }, [
        summaryNode("g", { class: "summary-pop", "data-in": words.crossAt }, [summaryNode("text", { class: "summary-cross" }, "✗")])
      ]));
    }
    return summaryPlace(wideX, wideY, tallX, tallY, parts, { class: "summary-fade", "data-in": at });
  }

  // One row of the Wi-Fi standards ladder.
  function standard(y, at, name, words, ink) {
    return summaryNode("g", { class: "summary-pop", "data-in": at, "data-transcript": "" }, [
      summaryNode("text", { class: "summary-mono summary-bold", x: 24, y: y }, name),
      summaryNode("text", { class: "summary-label " + ink, x: 120, y: y }, words)
    ]);
  }

  // A smart speaker.
  function speaker() {
    return [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -28, y: -40, width: 56, height: 80, rx: 24, "stroke-width": 3 }),
      summaryNode("circle", { class: "summary-fill-border", cy: -10, r: 10 }),
      summaryNode("circle", { class: "summary-fill-border", cy: 22, r: 5 })
    ];
  }

  // A device on the home network, with its name under it.
  function device(wideX, tallX, tallY, drawing, name) {
    return summaryPlace(wideX, 460, tallX, tallY, drawing.concat([
      summaryNode("text", { class: "summary-label summary-middle", y: 75 }, name)
    ]));
  }

  // A pink "!" that marks a device that might carry trouble.
  function trouble(wideX, wideY, tallX, tallY, at) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("circle", { class: "summary-fill-bg summary-stroke-pink", r: 14, "stroke-width": 2 }),
        summaryNode("text", { class: "summary-label summary-middle summary-bold summary-ink-pink", y: 8 }, "!")
      ])
    ]);
  }

  // One line of the traffic and logs panel.
  function logLine(y, at, words, ink) {
    return summaryNode("text", { class: "summary-mono summary-fade" + (ink ? " " + ink : ""), x: 24, y: y, "data-in": at }, words);
  }

  // A defence layer with a gap in it (from gapTop to gapBottom), standing up when wide and lying down when tall.
  function layer(gapTop, gapBottom, colour, wideX, tallY, at) {
    return summaryNode("g", { "data-wide": "translate(" + wideX + " 240)", "data-tall": "translate(270 " + tallY + ") rotate(90)" }, [
      summaryNode("g", { class: "summary-pop", "data-in": at }, [
        summaryNode("rect", { class: colour, x: -12, y: -100, width: 24, height: gapTop + 100 }),
        summaryNode("rect", { class: colour, x: -12, y: gapBottom, width: 24, height: 100 - gapBottom })
      ])
    ]);
  }

  // One of the bike's three protections, and the job it does.
  function job(icon, iconColour, title, words, wideX, wideY, tallX, tallY, at) {
    return summaryPlace(wideX, wideY, tallX, tallY, [
      summaryNode("g", { class: "summary-pop", "data-in": at, "data-transcript": "" }, [
        summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -200, y: -50, width: 400, height: 100, rx: 14, "stroke-width": 2 }),
        summaryIcon(icon, -180, -24, 48, iconColour),
        summaryNode("text", { class: "summary-label summary-bold", x: -120, y: -8 }, title),
        summaryNode("text", { class: "summary-label", x: -120, y: 26 }, words)
      ])
    ]);
  }

  // The opening: a friend at your network's door asks for the Wi-Fi password, it is passed to their phone, which
  // joins, and hidden malware on it hops across to your laptop (a red flash and a shake). No pointer and no stamp:
  // the trouble arrives as traffic. Its times count from 0:00; the player fades it out at 7.1.
  function opening(svg) {
    svg.append(
      summaryHeading("Would you give them your Wi-Fi password?", { class: "summary-heading summary-pop", "data-in": 0.9 }),
      summaryShake(3.6, [
        // Your network: a home with an open door on the right.
        summaryNode("g", { class: "summary-fade", "data-in": 0.1 }, [
          summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 300, y: 170, width: 680, height: 390, rx: 24, "stroke-width": 2, "data-only": "wide" }),
          summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 20, y: 300, width: 500, height: 440, rx: 24, "stroke-width": 2, "data-only": "tall" }),
          summaryNode("rect", { class: "summary-fill-bg summary-stroke-link", x: 962, y: 345, width: 36, height: 150, rx: 4, "stroke-width": 3, "data-only": "wide" }),
          summaryNode("rect", { class: "summary-fill-bg summary-stroke-link", x: 503, y: 500, width: 34, height: 130, rx: 4, "stroke-width": 3, "data-only": "tall" }),
          summaryPlace(324, 214, 44, 344, [summaryNode("text", { class: "summary-label summary-bold" }, "Your network")])
        ]),
        summaryPlace(440, 420, 130, 560, [
          summaryIcon("network-laptop", -48, -48, 96, "summary-ic-link"),
          summaryNode("text", { class: "summary-label summary-middle", y: 76 }, "Your laptop")
        ], { class: "summary-fade", "data-in": 0.2 }),
        summaryPlace(900, 420, 420, 560, summaryPerson(80, "Friend"), { class: "summary-fade", "data-in": 0.2 }),
        summaryPlace(830, 450, 335, 590, phone("summary-stroke-link"), { class: "summary-fade", "data-in": 0.2 }),

        // The friend asks.
        summaryPlace(820, 250, 270, 240, [
          summaryNode("g", { class: "summary-pop", "data-in": 0.4 }, [
            summaryNode("path", { class: "summary-fill-card summary-stroke-link", d: "M50 43L78 86L90 43", "stroke-width": 2, "stroke-linejoin": "round", "data-only": "wide" }),
            summaryNode("path", { class: "summary-fill-card summary-stroke-link", d: "M100 43L134 92L144 43", "stroke-width": 2, "stroke-linejoin": "round", "data-only": "tall" }),
            summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -220, y: -45, width: 440, height: 90, rx: 20, "stroke-width": 2 }),
            // Covers the tail's top edge, so the bubble and its tail read as one shape.
            summaryNode("rect", { class: "summary-fill-card", x: 104, y: 42, width: 38, height: 6, "data-only": "tall" }),
            summaryNode("rect", { class: "summary-fill-card", x: 54, y: 42, width: 34, height: 6, "data-only": "wide" }),
            summaryNode("text", { class: "summary-label summary-middle", y: 9, "data-transcript": "" }, "Can I have your Wi-Fi password?")
          ])
        ]),

        // The password goes from your laptop to their phone, and the phone joins your Wi-Fi.
        summaryPlace(440, 330, 158, 440, [
          summaryNode("g", { class: "summary-move", "data-at": 1.8, "data-dur": 0.6, "data-move": "240 50 142 0" }, [
            summaryNode("rect", { class: "summary-fill-code summary-stroke-amber", x: -118, y: -24, width: 236, height: 48, rx: 24, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-mono summary-middle summary-ink-amber", y: 8 }, "Wi-Fi: maple42")
          ])
        ], { class: "summary-fade", "data-in": 1.6 }),
        summaryPlace(830, 380, 335, 520, [
          summaryNode("g", { class: "summary-pop", "data-in": 2.5 }, [summaryIcon("network-wifi", -22, -22, 44, "summary-ic-correct")])
        ]),

        // Hidden malware on the phone hops across to your laptop.
        trip(800, 452, 310, 592, "-310 -12 -130 -12", "summary-fill-wrong", 2.8, 0.7, 2.7),
        summaryLine("wide", "M785 476H500", { class: "summary-fade summary-stroke-pink summary-dashed", "data-in": 3.7, "stroke-linecap": "butt" }),
        summaryLine("tall", "M305 618H186", { class: "summary-fade summary-stroke-pink summary-dashed", "data-in": 3.7, "stroke-linecap": "butt" }),
        trouble(480, 384, 170, 524, 3.7),
        summaryPlace(830, 532, 335, 690, [
          summaryNode("g", { class: "summary-pop", "data-in": 3.7, "data-transcript": "" }, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: -110, y: -22, width: 220, height: 44, rx: 22, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-pink", y: 8 }, "Hidden malware")
          ])
        ])
      ]),
      summaryFlash("wrong", 3.6)
    );
  }

  return {
    length: 90,
    poster: 12.3, // the end of the opening: the stopped packet, the odd one being watched, and the seven tools
    opening: {
      length: 7.5,
      poster: 2.6, // the question asked, the password passed and the phone joined, before the packet hops
      captions: [
        { at: 0.3, until: 3.7, text: "A friend asks for your Wi-Fi password. Share it?" },
        { at: 3.7, until: 7.8, text: "Their phone had hidden malware. A guest network keeps your laptop apart." }
      ],
      // When each sound plays (js/sound.js), in the opening's own seconds.
      sounds: [
        { at: 0.4, sound: "pop" }, // the friend's speech bubble 'Can I have your Wi-Fi password?' pops
        { at: 1.8, sound: "swish" }, // the 'Wi-Fi: maple42' card slides from the laptop to the phone
        { at: 2.5, sound: "pop" }, // the green Wi-Fi icon pops over the phone: it has joined
        { at: 2.8, sound: "packet" }, // the red packet hops from the phone towards the laptop (trip data-at 2.8, dur 0.7)
        { at: 3.6, sound: "trap" }, // the trap springs: summaryShake(3.6) and summaryFlash('wrong', 3.6)
        { at: 3.7, sound: "reveal" } // the pink '!' pops on the laptop and the 'Hidden malware' tag pops under the phone (trouble and summary-pop data-in 3.7)
      ],
      draw: opening
    },
    // After the firewall rules half of chapter 2, a new pair of rules (not ones from the quiz) to read in order.
    checkpoint: {
      at: 29.8,
      question: "First match decides. A packet from home wants port 631. What happens?",
      evidence: "1 Allow all from home | 2 Block port 631",
      options: [{ text: "Let in by rule 1", right: true }, { text: "Blocked by rule 2", right: false }],
      why: "The firewall stops at the first rule that matches: the packet comes from home, so rule 1 lets it in and " +
        "rule 2 is never checked. That's why the order of the rules matters."
    },
    effects: {
      // The fake login page walks in, the fake site still reaches you through the VPN, the visitor's packet reaches
      // the laptop on one shared network.
      attacks: [28.4, 63.9, 67.9],
      allClear: 82, // defence in depth: the layers and the bike's three jobs
      zooms: [{ at: 21.1, dur: 8.7, wide: [730, 300, 1.1], tall: [270, 560, 1.05] }] // the rules as each ticket is checked
    },
    chapters: [
      { title: "What is network security?", start: 0 },
      { title: "Firewalls and open doors", start: 12.6 },
      { title: "Safe trips: Wi-Fi and VPNs", start: 43 },
      { title: "Separate and watch", start: 64.9 },
      { title: "Defence in depth", start: 82 }
    ],
    captions: [
      { at: 0.3, until: 4.7, text: "Your phone swaps small pieces of data, called packets, with other computers." },
      { at: 4.7, until: 9.4, text: "Network security decides which packets go in, out or around, and spots odd ones." },
      { at: 9.4, until: 12.6, text: "Defenders mix tools, each covering gaps the others leave." },
      { at: 12.6, until: 16.8, text: "Packets are labelled with where they're going and which port they want." },
      { at: 16.8, until: 21, text: "A port is a numbered door to one service, like a website." },
      { at: 21, until: 25.5, text: "A firewall checks the labels against its rules; often the first match decides." },
      { at: 25.5, until: 29.9, text: "A simple firewall reads labels, not contents: a fake login page walks in." },
      { at: 29.9, until: 34.6, text: "Close doors nobody needs, and open the rest only to those who need them." },
      { at: 34.6, until: 38.6, text: "A banned list lets in everyone else, and it's never finished." },
      { at: 38.6, until: 43, text: "Deny by default is a guest list: only people on it get in." },
      { at: 43, until: 47, text: "Wi-Fi security scrambles your data on its way to the router." },
      { at: 47, until: 50.8, text: "Choose WPA3, or WPA2 with a strong password, and avoid WEP." },
      { at: 50.8, until: 55.5, text: "On shared or open Wi-Fi, a VPN wraps everything in an extra scrambled layer." },
      { at: 55.5, until: 59.9, text: "Others there see little, but the VPN company sees the sites you visit." },
      { at: 59.9, until: 64.9, text: "A VPN guards the trip, not the destination: fake sites and malware still reach you." },
      { at: 64.9, until: 68.9, text: "Smart gadgets and visitors' phones can carry trouble onto your network." },
      { at: 68.9, until: 73.3, text: "A guest network usually gives them the internet, but not your main network." },
      { at: 73.3, until: 77.8, text: "An intrusion detection system watches traffic and alerts a person to odd patterns." },
      { at: 77.8, until: 82, text: "Like hundreds of failed logins, or one computer trying port after port." },
      { at: 82, until: 86.2, text: "Every defence has gaps, so stack different ones: that's defence in depth." },
      { at: 86.2, text: "Like a bike's lock, tracker and insurance: keep out, notice, recover." }
    ],

    // When each sound plays (js/sound.js), in the summary's own seconds. The player adds the sounds for
    // effects, the "Your turn" pause, the answer and the end card itself.
    sounds: [
      // 1. What is network security?
      { at: 0.8, sound: "packet" }, // a green packet travels in from the internet to the phone (trip data-at 0.8)
      { at: 2.4, sound: "packet" }, // a green packet travels out from the phone to the internet (trip data-at 2.4)
      { at: 4.9, sound: "packet" }, // a red packet heads for the firewall (trip data-at 4.9)
      { at: 5.9, sound: "stop" }, // a red ✗ pops at the gate: the packet is stopped (cross data-in 5.9)
      { at: 6.1, sound: "packet" }, // a green packet travels in to the laptop (trip data-at 6.1)
      { at: 8, sound: "packet" }, // the odd amber packet travels in and gets through (trip data-at 8)
      { at: 9, sound: "flag" }, // a pink ring pops around the odd packet: spotted
      { at: 9.6, sound: "pop" }, // toolkit chip 'Firewall' pops (chip data-in 9.6)
      { at: 10, sound: "pop" }, // toolkit chip 'Deny by default' pops (chip data-in 10)
      { at: 10.4, sound: "pop" }, // toolkit chip 'VPN' pops (chip data-in 10.4)
      { at: 10.8, sound: "pop" }, // toolkit chip 'Alerts' pops (chip data-in 10.8)
      // 2. Firewalls and open doors
      { at: 17, sound: "scribble" }, // the 'Port: 443' line of the packet's label is boxed (highlight data-in 17)
      { at: 21.7, sound: "packet" }, // ticket 443 slides to the firewall (ticketTrip first move data-at 21.7)
      { at: 22.7, sound: "good" }, // rule 1 'Allow website (443)' glows green (ruleGlow data-in 22.7)
      { at: 23.1, sound: "packet" }, // ticket 443 is let through and slides on to its door (second move data-at 23.1)
      { at: 24.1, sound: "packet" }, // ticket 22 slides to the firewall (first move data-at 24.1)
      { at: 25, sound: "stop" }, // a red ✗ pops on ticket 22: blocked (cross data-in 25)
      { at: 25.7, sound: "packet" }, // another ticket 443 slides to the firewall (first move data-at 25.7)
      { at: 30.5, sound: "lock" }, // door 22 is closed: a shut door with a lock pops over it
      { at: 32.1, sound: "good" }, // a green outline pops around the printer's door
      { at: 35.7, sound: "whoosh" }, // the New face walks through the banned-list door (move data-at 35.7, dur 1.2)
      { at: 37.1, sound: "bad" }, // 'Not on the list: let in' appears in red (resultAt 37.1)
      { at: 40.2, sound: "stop" }, // a red ✗ pops on the guest-list door: the New face is stopped (crossAt 40.2)
      { at: 40.4, sound: "good" }, // 'Not on the list: kept out' appears in green (resultAt 40.4)
      // 3. Safe trips: Wi-Fi and VPNs
      { at: 44, sound: "packet" }, // the 'hi Ana' message starts across to the router
      { at: 44.4, sound: "lock" }, // the lock pops under the Wi-Fi icon
      { at: 44.6, sound: "tick" }, // the message turns into scrambled 'q7#Lx2'
      { at: 47.3, sound: "bad" }, // ladder row 'WEP easily broken: avoid' pops in red (standard data-in 47.3)
      { at: 47.9, sound: "bad" }, // ladder row 'WPA outdated: avoid' pops in red (standard data-in 47.9)
      { at: 49.1, sound: "good" }, // ladder row 'WPA3 newest and strongest' pops in green (standard data-in 49.1)
      { at: 51.5, sound: "whoosh" }, // the VPN's extra layer is drawn from the laptop to the VPN company
      { at: 52.7, sound: "packet" }, // the wrapped packet travels through the VPN layer
      { at: 54.9, sound: "packet" }, // the unwrapped packet is sent on to the website
      { at: 57.3, sound: "reveal" }, // the pink eye 'Sees: the sites you visit' appears by the VPN company
      { at: 60.5, sound: "reveal" }, // the website is revealed as 'Fake site' with a pink outline
      { at: 61.1, sound: "packet" }, // the fake site's red packet starts back towards the VPN company
      // 4. Separate and watch
      { at: 65.8, sound: "flag" }, // a pink '!' pops on the visitor's phone (trouble data-in 65.8)
      { at: 66.5, sound: "packet" }, // the visitor's red packet travels across the one shared network to the laptop (trip data-at 66.5, dur 1.4)
      { at: 69.2, sound: "lock" }, // the orange wall pops between the main and guest networks
      { at: 71.4, sound: "stop" }, // a red ✗ pops at the wall: the packet is stopped (cross data-in 71.4)
      { at: 73.9, sound: "tick" }, // log line 'login failed: kai' appears (logLine data-in 73.9)
      { at: 74.5, sound: "whoosh" }, // the amber scan band sweeps down the logs
      { at: 75.8, sound: "arrive" }, // the IDS's bell pops
      { at: 78.4, sound: "flag" }, // the IDS shows 'Hundreds of failed logins' in red
      { at: 80.2, sound: "flag" }, // the IDS shows 'One computer, port after port' in red
      // 5. Defence in depth
      { at: 83.1, sound: "packet" }, // a red packet slips through the first layer's gap (trip data-at 83.1, dur 1.6)
      { at: 84.8, sound: "stop" }, // a red ✗ pops: the next layer stops it (cross data-in 84.8)
      { at: 86.4, sound: "check", step: 0 }, // the bike's 'Lock: Keep attackers out' card pops (job data-in 86.4)
      { at: 86.8, sound: "check", step: 1 }, // the 'Tracker: Notice when they get in' card pops (job data-in 86.8)
      { at: 87.2, sound: "check", step: 2 } // the 'Insurance: Help you recover' card pops (job data-in 87.2)
    ],

    draw: function (svg) {
      svg.append(
        // The frame: background and name.
        summaryNode("rect", { class: "summary-fill-bg", width: 1280, height: 720, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-bg", width: 540, height: 960, "data-only": "tall" }),
        summaryPlace(40, 52, 24, 48, [summaryNode("text", { class: "summary-brand" }, "CyberQuest")]),

        // 1. The opening: packets go in, out and around a home network through a firewall. One is stopped, an odd one
        // gets through and is spotted, and seven chips name the defenders' toolkit.
        summaryNode("g", { class: "summary-fade", "data-in": 0, "data-out": 12.6 }, [
          summaryHeading("How networks are defended", { class: "summary-heading summary-fade", "data-in": 0.2 }),
          summaryPlace(150, 300, 100, 245, [summaryIcon("network-globe", -48, -48, 96, "summary-ic-link")], { class: "summary-fade", "data-in": 0.3 }),
          summaryPlace(150, 382, 164, 256, [summaryNode("text", { class: "summary-label summary-anchor-tall-start" }, "The internet")], { class: "summary-fade", "data-in": 0.3 }),
          summaryNode("g", { class: "summary-fade", "data-in": 0.4 }, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 430, y: 160, width: 680, height: 280, rx: 24, "stroke-width": 2, "data-only": "wide" }),
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 40, y: 360, width: 460, height: 230, rx: 24, "stroke-width": 2, "data-only": "tall" }),
            summaryPlace(454, 200, 64, 572, [summaryNode("text", { class: "summary-label summary-bold" }, "Your network")])
          ]),
          summaryNode("g", { "data-wide": "translate(430 300)", "data-tall": "translate(200 360) rotate(90)" }, [
            summaryNode("g", { class: "summary-pop", "data-in": 0.5 }, [
              summaryNode("rect", { class: "summary-fill-accent", x: -12, y: -60, width: 24, height: 120, rx: 6 })
            ])
          ]),
          summaryPlace(680, 240, 250, 490, [summaryIcon("network-laptop", -40, -40, 80, "summary-ic-link")], { class: "summary-fade", "data-in": 0.5 }),
          summaryPlace(960, 360, 410, 490, phone("summary-stroke-link"), { class: "summary-fade", "data-in": 0.5 }),

          // In to the phone, out to the internet, and one stopped at the gate.
          trip(225, 300, 125, 292, "700 50 275 148", "summary-fill-correct", 0.8, 1.4, 0.7, 2.3),
          trip(925, 345, 395, 440, "-700 -47 -265 -148", "summary-fill-correct", 2.4, 1.4, 2.3, 3.9),
          trip(225, 300, 125, 292, "175 0 60 44", "summary-fill-wrong", 4.9, 0.9, 4.8),
          cross(400, 256, 240, 330, 5.9),
          // In to the laptop, then around inside, and an odd one that gets through.
          trip(225, 290, 110, 295, "405 -40 130 153", "summary-fill-correct", 6.1, 1.2, 6, 7.4),
          trip(725, 250, 295, 490, "205 95 85 0", "summary-fill-correct", 7.3, 1, 7.2, 8.5),
          trip(225, 330, 120, 298, "335 5 55 132", "summary-fill-amber", 8, 1.1, 7.9),
          summaryPlace(1040, 212, 440, 400, [
            summaryNode("g", { class: "summary-pop", "data-in": 8.8 }, [summaryIcon("eye", -28, -28, 56, "summary-ic-pink")])
          ]),
          summaryPlace(560, 335, 175, 430, [
            summaryNode("g", { class: "summary-pop", "data-in": 9 }, [
              summaryNode("circle", { class: "summary-stroke-pink", r: 24, fill: "none", "stroke-width": 3 })
            ])
          ]),
          summaryLine("wide", "M1010 222L586 330", { class: "summary-fade summary-stroke-pink summary-dashed", "data-in": 9.1, "stroke-linecap": "butt" }),
          summaryLine("tall", "M410 402L201 428", { class: "summary-fade summary-stroke-pink summary-dashed", "data-in": 9.1, "stroke-linecap": "butt" }),

          // The toolkit.
          chip("Firewall", 150, 375, 490, 135, 628, 9.6),
          chip("Fewer open doors", 255, 593.5, 490, 353.5, 628, 9.8),
          chip("Deny by default", 242, 858, 490, 148, 686, 10),
          chip("Wi-Fi security", 229, 404.5, 552, 399.5, 686, 10.2),
          chip("VPN", 84, 577, 552, 85, 744, 10.4),
          chip("Guest network", 216, 743, 552, 251, 744, 10.6),
          chip("Alerts", 123, 928.5, 552, 436.5, 744, 10.8)
        ]),

        // 2. Firewalls and open doors: a packet's label, the firewall's rules (first match decides), a fake login page
        // that walks in as web traffic, doors closed or limited, then a banned list against a guest list.
        summaryNode("g", { class: "summary-fade", "data-in": 12.6, "data-out": 43 }, [
          summaryHeading("Firewalls and open doors"),
          summaryNode("g", { class: "summary-fade", "data-in": 12.6, "data-out": 34.5 }, [
            // The packet's label, then the firewall's rules in the same slot.
            summaryPlace(180, 120, 50, 200, [
              summaryNode("rect", { class: "summary-fill-code summary-stroke-link", width: 440, height: 200, rx: 14, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-panel-title", x: 24, y: 44 }, "A packet's label"),
              summaryNode("text", { class: "summary-mono", x: 24, y: 96 }, "From: outside"),
              summaryNode("text", { class: "summary-mono", x: 24, y: 136 }, "To: this computer"),
              summaryNode("text", { class: "summary-mono", x: 24, y: 176 }, "Port: 443"),
              summaryNode("rect", { class: "summary-fade summary-stroke-accent", x: 12, y: 150, width: 200, height: 36, rx: 8, fill: "none", "stroke-width": 2, "data-in": 17 })
            ], { class: "summary-fade", "data-in": 12.8, "data-out": 20.9 }),
            summaryPlace(180, 120, 50, 200, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", width: 440, height: 200, rx: 14, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-panel-title", x: 24, y: 44 }, "Firewall rules"),
              summaryNode("text", { class: "summary-mono", x: 24, y: 96 }, "1 Allow website (443)"),
              summaryNode("text", { class: "summary-mono", x: 24, y: 140 }, "2 Block remote access (22)"),
              summaryNode("text", { class: "summary-label summary-ink-muted", x: 24, y: 182 }, "First match decides"),
              ruleGlow(70, "summary-stroke-correct", 22.7, 24),
              ruleGlow(114, "summary-stroke-wrong", 24.7, 25.5),
              ruleGlow(70, "summary-stroke-correct", 26.5, 27.7)
            ], { class: "summary-fade", "data-in": 21.1 }),

            // The firewall, and the computer with three doors.
            summaryNode("g", { "data-wide": "translate(400 465)", "data-tall": "translate(270 520) rotate(90)" }, [
              summaryNode("g", { class: "summary-pop", "data-in": 13.1 }, [
                summaryNode("rect", { class: "summary-fill-accent", x: -10, y: -100, width: 20, height: 200, rx: 6 })
              ])
            ]),
            summaryPlace(400, 352, 384, 527, [summaryNode("text", { class: "summary-label summary-bold summary-anchor-tall-start" }, "Firewall")], { class: "summary-fade", "data-in": 13.2 }),
            summaryNode("g", { class: "summary-fade", "data-in": 13.3 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: 900, y: 120, width: 330, height: 460, rx: 16, "stroke-width": 3, "data-only": "wide" }),
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: 20, y: 560, width: 500, height: 210, rx: 16, "stroke-width": 3, "data-only": "tall" }),
              summaryPlace(1065, 162, 296, 596, [summaryNode("text", { class: "summary-panel-title summary-anchor-tall-start" }, "This computer")])
            ].concat(door(0, "443", "website"), door(1, "22", "remote access"), door(2, "631", "printer"))),
            summaryPlace(952, 240, 100, 650, [
              summaryNode("rect", { class: "summary-fade summary-stroke-accent", x: -36, y: -48, width: 72, height: 96, rx: 8, fill: "none", "stroke-width": 3, "data-in": 17.2, "data-out": 20.9 })
            ]),

            // Ticket 443 is allowed and reaches its door; ticket 22 is blocked; another 443 carries a fake login page in.
            ticketTrip("443", 21.6, 24.7, [21.7, 0.9], 23.1),
            ticketTrip("22", 24, 25.5, [24.1, 0.8], 0, [cross(365, 430, 330, 488, 25)]),
            ticketTrip("443", 25.6, 29.8, [25.7, 0.8], 27.3),
            summaryPlace(660, 500, 270, 455, [
              summaryNode("g", { class: "summary-pop", "data-in": 28.4, "data-out": 29.8, "data-transcript": "" }, [
                summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: -200, y: -48, width: 400, height: 96, rx: 14, "stroke-width": 2 }),
                summaryIcon("lock-open", -184, -24, 48, "summary-ic-pink"),
                summaryNode("text", { class: "summary-label summary-bold summary-ink-pink", x: -124, y: -6 }, "Fake login page"),
                summaryNode("text", { class: "summary-label summary-ink-muted", x: -124, y: 28 }, "came in as web traffic")
              ])
            ]),

            // Door 22 is closed, and the printer's door only answers home devices.
            summaryPlace(952, 360, 270, 650, [
              summaryNode("g", { class: "summary-pop", "data-in": 30.5 }, [
                summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: -28, y: -40, width: 56, height: 80, rx: 4, "stroke-width": 3 }),
                summaryIcon("lock", -16, -16, 32, "summary-ic-accent")
              ])
            ]),
            summaryPlace(952, 480, 440, 650, [
              summaryNode("g", { class: "summary-pop", "data-in": 32.1 }, [
                summaryNode("rect", { class: "summary-stroke-correct", x: -36, y: -48, width: 72, height: 96, rx: 8, fill: "none", "stroke-width": 3 })
              ])
            ]),
            summaryPlace(1065, 556, 270, 470, [
              summaryNode("g", { class: "summary-pop", "data-in": 32.3 }, [
                summaryNode("text", { class: "summary-label summary-middle summary-ink-correct", "data-transcript": "" }, "Printer: home only")
              ])
            ])
          ]),

          // The party door: a banned list lets the new face in, a guest list keeps them out.
          summaryNode("g", { class: "summary-fade", "data-in": 34.6 }, [
            partyDoor(80, 210, 20, 195, 34.7, {
              title: "Banned list", subtitle: "allow by default", subtitleInk: "summary-ink-muted",
              list: ["✗ Rex", "✗ Zoe", "✗ …"], listInk: "summary-ink-wrong",
              labelOut: 35.6, moveAt: 35.7, moveDur: 1.2, move: "-95 0 -95 0",
              result: "Not on the list: let in", resultInk: "summary-ink-wrong", resultAt: 37.1
            }),
            partyDoor(700, 210, 20, 485, 38.7, {
              title: "Guest list", subtitle: "deny by default", subtitleInk: "summary-ink-amber",
              list: ["✓ Ana", "✓ Ben", "✓ Cal"], listInk: "summary-ink-correct",
              labelOut: 39.5, moveAt: 39.6, moveDur: 0.6, move: "-20 0 -20 0", crossAt: 40.2,
              result: "Not on the list: kept out", resultInk: "summary-ink-correct", resultAt: 40.4
            })
          ])
        ]),

        // 3. Safe trips: Wi-Fi security scrambles a message in the air, then the ladder of Wi-Fi standards. Then a VPN
        // wraps the trip from hotel Wi-Fi to the VPN company, who can see the sites, and a fake site still reaches you.
        summaryNode("g", { class: "summary-fade", "data-in": 43, "data-out": 64.9 }, [
          summaryHeading("Safe trips: Wi-Fi and VPNs"),
          summaryNode("g", { class: "summary-fade", "data-in": 43, "data-out": 50.7 }, [
            summaryPlace(150, 350, 90, 310, [summaryIcon("network-laptop", -48, -48, 96, "summary-ic-link")], { class: "summary-fade", "data-in": 43.1 }),
            summaryPlace(560, 350, 450, 310, [
              summaryNode("path", { class: "summary-stroke-link", d: "M-36 -22V-56M36 -22V-56", fill: "none", "stroke-width": 3, "stroke-linecap": "round" }),
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -60, y: -22, width: 120, height: 44, rx: 10, "stroke-width": 3 }),
              summaryNode("circle", { class: "summary-fill-correct", cx: -30, r: 4 }),
              summaryNode("circle", { class: "summary-fill-correct", cx: -10, r: 4 }),
              summaryNode("circle", { class: "summary-fill-correct", cx: 10, r: 4 }),
              summaryNode("text", { class: "summary-label summary-middle", y: 58 }, "Router")
            ], { class: "summary-fade", "data-in": 43.2 }),
            summaryPlace(355, 350, 270, 310, [
              summaryNode("g", { class: "summary-pop", "data-in": 43.4 }, [summaryIcon("network-wifi", -32, -32, 64, "summary-ic-link")])
            ]),
            summaryPlace(355, 400, 270, 360, [
              summaryNode("g", { class: "summary-pop", "data-in": 44.4 }, [summaryIcon("lock", -16, -16, 32, "summary-ic-accent")])
            ]),
            summaryPlace(150, 460, 110, 410, [
              summaryNode("g", { class: "summary-move", "data-at": 44, "data-dur": 2.4, "data-move": "410 0 320 0" }, [
                summaryNode("rect", { class: "summary-fill-code summary-stroke-accent", x: -65, y: -22, width: 130, height: 44, rx: 10, "stroke-width": 2 }),
                summaryNode("text", { class: "summary-message summary-fade", y: 9, "data-out": 44.5 }, "hi Ana"),
                summaryNode("text", { class: "summary-message summary-ink-amber summary-fade", y: 9, "data-in": 44.6, "data-out": 46.3 }, "q7#Lx2"),
                summaryNode("text", { class: "summary-message summary-fade", y: 9, "data-in": 46.4 }, "hi Ana")
              ])
            ], { class: "summary-fade", "data-in": 43.5 }),
            summaryPlace(700, 230, 30, 460, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 480, height: 236, rx: 14, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-panel-title", x: 24, y: 40, "data-transcript": "" }, "Wi-Fi standards, oldest first"),
              standard(84, 47.3, "WEP", "easily broken: avoid", "summary-ink-wrong"),
              standard(128, 47.9, "WPA", "outdated: avoid", "summary-ink-wrong"),
              standard(172, 48.5, "WPA2", "OK with a strong password", "summary-ink-amber"),
              standard(216, 49.1, "WPA3", "newest and strongest", "summary-ink-correct")
            ], { class: "summary-fade", "data-in": 47 })
          ]),

          summaryNode("g", { class: "summary-fade", "data-in": 50.8 }, [
            // The hotel Wi-Fi, the VPN company's server and a website.
            summaryNode("g", { class: "summary-fade", "data-in": 50.9 }, [
              summaryNode("rect", { class: "summary-stroke-border summary-dashed", x: 40, y: 150, width: 480, height: 320, rx: 24, fill: "none", "stroke-width": 2, "data-only": "wide" }),
              summaryNode("rect", { class: "summary-stroke-border summary-dashed", x: 20, y: 190, width: 500, height: 230, rx: 24, fill: "none", "stroke-width": 2, "data-only": "tall" }),
              summaryPlace(64, 190, 44, 226, [summaryNode("text", { class: "summary-label summary-bold" }, "Hotel Wi-Fi")]),
              summaryPlace(130, 320, 110, 320, [summaryIcon("network-laptop", -40, -40, 80, "summary-ic-link")])
            ]),
            summaryPlace(780, 320, 110, 600, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -55, y: -70, width: 110, height: 140, rx: 10, "stroke-width": 3 }),
              summaryNode("rect", { class: "summary-fill-key", x: -40, y: -50, width: 80, height: 20, rx: 4 }),
              summaryNode("rect", { class: "summary-fill-key", x: -40, y: -15, width: 80, height: 20, rx: 4 }),
              summaryNode("rect", { class: "summary-fill-key", x: -40, y: 20, width: 80, height: 20, rx: 4 }),
              summaryNode("circle", { class: "summary-fill-correct", cx: 28, cy: -40, r: 5 }),
              summaryNode("circle", { class: "summary-fill-correct", cx: 28, cy: -5, r: 5 }),
              summaryNode("circle", { class: "summary-fill-correct", cx: 28, cy: 30, r: 5 }),
              summaryNode("text", { class: "summary-label summary-middle", y: 104 }, "VPN company")
            ], { class: "summary-fade", "data-in": 51.1 }),
            summaryPlace(1110, 320, 400, 600, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -70, y: -80, width: 140, height: 160, rx: 10, "stroke-width": 3 }),
              summaryNode("rect", { class: "summary-fill-key", x: -70, y: -80, width: 140, height: 24, rx: 10 }),
              summaryNode("rect", { class: "summary-fill-border", x: -50, y: -30, width: 100, height: 8, rx: 4 }),
              summaryNode("rect", { class: "summary-fill-border", x: -50, y: -6, width: 100, height: 8, rx: 4 }),
              summaryNode("rect", { class: "summary-fill-border", x: -50, y: 18, width: 100, height: 8, rx: 4 }),
              summaryNode("text", { class: "summary-label summary-middle summary-fade", y: 114, "data-out": 60.4 }, "Website"),
              summaryNode("text", { class: "summary-label summary-middle summary-bold summary-ink-pink summary-fade", y: 114, "data-in": 60.5, "data-transcript": "" }, "Fake site"),
              summaryNode("rect", { class: "summary-fade summary-stroke-pink", x: -70, y: -80, width: 140, height: 160, rx: 10, fill: "none", "stroke-width": 4, "data-in": 60.5 })
            ], { class: "summary-fade", "data-in": 51.2 }),
            summaryLine("wide", "M835 320H1040", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 51.2, "stroke-linecap": "butt" }),
            summaryLine("tall", "M165 600H330", { class: "summary-fade summary-stroke-border summary-dashed", "data-in": 51.2, "stroke-linecap": "butt" }),

            // The VPN's extra layer, from the laptop to the VPN company.
            summaryLine("wide", "M180 290H720", { class: "summary-draw summary-stroke-accent", "data-at": 51.5, "data-dur": 1, "data-len": 540 }),
            summaryLine("wide", "M180 350H720", { class: "summary-draw summary-stroke-accent", "data-at": 51.5, "data-dur": 1, "data-len": 540 }),
            summaryLine("tall", "M80 365V525", { class: "summary-draw summary-stroke-accent", "data-at": 51.5, "data-dur": 1, "data-len": 160 }),
            summaryLine("tall", "M140 365V525", { class: "summary-draw summary-stroke-accent", "data-at": 51.5, "data-dur": 1, "data-len": 160 }),
            summaryPlace(620, 280, 160, 470, [
              summaryNode("text", { class: "summary-label summary-bold summary-ink-amber summary-anchor-tall-start" }, "VPN")
            ], { class: "summary-fade", "data-in": 52.3 }),

            // A wrapped packet: the VPN company takes off the extra layer and sends it on.
            summaryNode("g", { class: "summary-fade", "data-in": 52.5, "data-out": 56.4 }, [
              summaryPlace(190, 320, 110, 383, [
                summaryNode("g", { class: "summary-move", "data-at": 52.7, "data-dur": 1.8, "data-move": "517 0 0 129" }, [
                  summaryNode("g", { class: "summary-move", "data-at": 54.9, "data-dur": 1, "data-move": "315 0 202 88" }, [
                    summaryNode("rect", { class: "summary-fade summary-stroke-accent", x: -18, y: -18, width: 36, height: 36, rx: 6, fill: "none", "stroke-width": 3, "data-out": 54.6 }),
                    summaryNode("rect", { class: "summary-fill-correct", x: -8, y: -8, width: 16, height: 16, rx: 3 })
                  ])
                ])
              ])
            ]),

            // Who can see what.
            summaryPlace(260, 215, 300, 290, [
              summaryIcon("eye", -28, -28, 56, "summary-ic-pink"),
              summaryNode("text", { class: "summary-label", x: 40, y: -5, "data-wrap": "160 160" }, "Sees a VPN, little else")
            ], { class: "summary-fade", "data-in": 55.7, "data-transcript": "" }),
            summaryPlace(630, 462, 44, 740, [
              summaryIcon("eye", -24, -24, 48, "summary-ic-pink"),
              summaryNode("text", { class: "summary-label summary-ink-pink", x: 36, y: 9 }, "Sees: the sites you visit")
            ], { class: "summary-fade", "data-in": 57.3, "data-transcript": "" }),

            // The fake site's packet still comes back through the VPN to the laptop.
            summaryNode("g", { class: "summary-fade", "data-in": 61, "data-out": 64.8 }, [
              summaryPlace(1022, 320, 312, 600, [
                summaryNode("g", { class: "summary-move", "data-at": 61.1, "data-dur": 1, "data-move": "-315 0 -202 -88" }, [
                  summaryNode("g", { class: "summary-move", "data-at": 62.2, "data-dur": 1.6, "data-move": "-517 0 0 -129" }, [
                    summaryNode("rect", { class: "summary-fill-wrong", x: -14, y: -14, width: 28, height: 28, rx: 5 })
                  ])
                ])
              ])
            ]),
            summaryPlace(64, 420, 200, 392, [
              summaryNode("text", { class: "summary-label summary-bold summary-ink-wrong", "data-transcript": "" }, "Still reaches you")
            ], { class: "summary-fade", "data-in": 63.9 })
          ])
        ]),

        // 4. Separate and watch: a visitor's phone reaches the laptop on one shared network, but not once a guest
        // network is split off. Then an IDS reads the traffic and logs and alerts a security analyst.
        summaryNode("g", { class: "summary-fade", "data-in": 64.9, "data-out": 82 }, [
          summaryHeading("Separate and watch"),
          summaryNode("g", { class: "summary-fade", "data-in": 64.9, "data-out": 73.2 }, [
            summaryPlace(640, 175, 270, 230, [summaryIcon("network-globe", -36, -36, 72, "summary-ic-link")], { class: "summary-fade", "data-in": 65 }),
            summaryPlace(690, 184, 60, 240, [summaryNode("text", { class: "summary-label" }, "The internet")], { class: "summary-fade", "data-in": 65 }),
            summaryLine("wide", "M604 195L310 300", { class: "summary-draw summary-stroke-correct", "data-at": 65.2, "data-dur": 0.8, "data-len": 312 }),
            summaryLine("wide", "M676 195L970 300", { class: "summary-draw summary-stroke-correct", "data-at": 65.2, "data-dur": 0.8, "data-len": 312 }),
            summaryLine("tall", "M270 266V300", { class: "summary-draw summary-stroke-correct", "data-at": 65.2, "data-dur": 0.8, "data-len": 34 }),
            summaryLine("tall", "M306 230H512V610H490", { class: "summary-draw summary-stroke-correct", "data-at": 65.2, "data-dur": 0.8, "data-len": 608 }),

            // One shared network, then a main and a guest network with a wall between.
            summaryNode("g", { class: "summary-fade", "data-in": 65, "data-out": 68.8 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 60, y: 300, width: 1160, height: 270, rx: 20, "stroke-width": 2, "data-only": "wide" }),
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 20, y: 300, width: 470, height: 470, rx: 20, "stroke-width": 2, "data-only": "tall" }),
              summaryPlace(84, 340, 44, 340, [summaryNode("text", { class: "summary-label summary-bold" }, "One network")])
            ]),
            summaryNode("g", { class: "summary-fade", "data-in": 68.9 }, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 60, y: 300, width: 500, height: 270, rx: 20, "stroke-width": 2, "data-only": "wide" }),
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 20, y: 300, width: 470, height: 220, rx: 20, "stroke-width": 2, "data-only": "tall" }),
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 720, y: 300, width: 500, height: 270, rx: 20, "stroke-width": 2, "data-only": "wide" }),
              summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 20, y: 550, width: 470, height: 220, rx: 20, "stroke-width": 2, "data-only": "tall" }),
              summaryPlace(84, 340, 44, 340, [summaryNode("text", { class: "summary-label summary-bold" }, "Main network")]),
              summaryPlace(744, 340, 44, 590, [summaryNode("text", { class: "summary-label summary-bold" }, "Guest network")])
            ]),
            summaryNode("g", { class: "summary-pop", "data-in": 69.2, "data-only": "wide" }, [
              summaryNode("rect", { class: "summary-fill-accent", x: 630, y: 320, width: 20, height: 240 })
            ]),
            summaryNode("g", { class: "summary-pop", "data-in": 69.2, "data-only": "tall" }, [
              summaryNode("rect", { class: "summary-fill-accent", x: 55, y: 525, width: 380, height: 20 })
            ]),

            // The devices: a laptop and a phone, a smart speaker and a visitor's phone.
            summaryNode("g", { class: "summary-fade", "data-in": 65.2 }, [
              device(200, 150, 420, [summaryIcon("network-laptop", -40, -40, 80, "summary-ic-link")], "Laptop"),
              device(380, 370, 420, phone("summary-stroke-link"), "Phone"),
              device(860, 150, 660, speaker(), "Speaker"),
              device(1060, 370, 660, phone("summary-stroke-pink"), "Visitor's phone")
            ]),
            trouble(890, 420, 180, 620, 65.6),
            trouble(1090, 418, 400, 618, 65.8),

            // On one network the visitor's packet reaches the laptop; split, it is stopped at the wall.
            trip(1040, 388, 370, 615, "-790 17 -180 -175", "summary-fill-wrong", 66.5, 1.4, 66.4, 68.6),
            summaryPlace(200, 460, 150, 420, [
              summaryNode("g", { class: "summary-pop", "data-in": 67.9, "data-out": 68.8 }, [
                summaryNode("circle", { class: "summary-stroke-pink", r: 52, fill: "none", "stroke-width": 3 })
              ])
            ]),
            summaryNode("g", { class: "summary-fade", "data-in": 70.2, "data-out": 73.2 }, [
              summaryPacket(1040, 388, 370, 615, "-368 10 0 -50", { class: "summary-move summary-fill-wrong", "data-at": 70.3, "data-dur": 1 }),
              cross(690, 380, 320, 590, 71.4)
            ])
          ]),

          // Watching: the traffic and logs are scanned, and the IDS alerts a security analyst.
          summaryNode("g", { class: "summary-fade", "data-in": 73.3 }, [
            summaryPlace(80, 200, 20, 195, [
              summaryNode("rect", { class: "summary-fill-code summary-stroke-border", width: 500, height: 310, rx: 14, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-panel-title", x: 24, y: 40 }, "Traffic and logs"),
              // The scan is a faint band drawn before the log rows, so the rows stay readable on top of it as it sweeps
              // (a thin bright line through them looked like the entries were being crossed out).
              summaryNode("g", { class: "summary-move", "data-at": 74.5, "data-dur": 2.4, "data-move": "0 236 0 236" }, [
                summaryNode("rect", { class: "summary-fade summary-fill-amber", x: 12, y: 48, width: 476, height: 24, rx: 4, "fill-opacity": 0.22, "data-in": 74.4, "data-out": 77.4 })
              ]),
              logLine(92, 73.6, "login ok: ana"),
              logLine(130, 73.9, "login failed: kai", "summary-ink-wrong"),
              logLine(168, 74.2, "login failed: kai", "summary-ink-wrong"),
              logLine(206, 78, "…312 more failed: kai", "summary-ink-wrong"),
              logLine(244, 79.3, "one computer → port 21"),
              logLine(282, 79.7, "→ 22, 23, 25, 80, 443…", "summary-ink-amber")
            ], { class: "summary-fade", "data-in": 73.4 }),
            summaryLine("wide", "M590 330H688", { class: "summary-draw summary-stroke-accent", "data-at": 75, "data-dur": 0.5, "data-len": 98 }),
            summaryLine("wide", "M678 320L690 330L678 340", { class: "summary-fade summary-stroke-accent", "data-in": 75.4 }),
            summaryPlace(700, 200, 20, 525, [
              summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", width: 500, height: 240, rx: 14, "stroke-width": 2 }),
              summaryNode("text", { class: "summary-panel-title", x: 24, y: 40 }, "Intrusion detection system (IDS)"),
              summaryNode("g", { class: "summary-pop", "data-in": 75.8 }, [summaryIcon("network-bell", 24, 60, 48, "summary-ic-accent")]),
              summaryNode("text", { class: "summary-label summary-ink-wrong summary-fade", x: 88, y: 92, "data-in": 78.4, "data-transcript": "" }, "Hundreds of failed logins"),
              summaryNode("text", { class: "summary-label summary-ink-wrong summary-fade", x: 88, y: 132, "data-in": 80.2, "data-transcript": "" }, "One computer, port after port"),
              summaryNode("g", { class: "summary-fade", "data-in": 76.4, "data-transcript": "" }, [
                summaryIcon("person", 24, 160, 56, "summary-ic-link"),
                summaryNode("text", { class: "summary-label", x: 96, y: 196 }, "Sent to a security analyst")
              ])
            ], { class: "summary-fade", "data-in": 75.2 })
          ])
        ]),

        // 5. Defence in depth: a packet slips through one layer's gap and is stopped by the next, then a bike's lock,
        // tracker and insurance show the three jobs.
        summaryNode("g", { class: "summary-fade", "data-in": 82 }, [
          summaryHeading("Defence in depth"),
          layer(-60, -20, "summary-fill-accent", 520, 230, 82.2),
          layer(20, 60, "summary-fill-correct", 640, 300, 82.4),
          layer(-90, -50, "summary-fill-amber", 760, 370, 82.6),
          trip(380, 200, 310, 196, "224 0 0 78", "summary-fill-wrong", 83.1, 1.6, 82.9),
          cross(604, 165, 350, 279, 84.8),
          job("lock", "summary-ic-accent", "Lock", "Keep attackers out", 220, 480, 270, 470, 86.4),
          job("eye", "summary-ic-link", "Tracker", "Notice when they get in", 640, 480, 270, 585, 86.8),
          job("shield-check", "summary-ic-correct", "Insurance", "Help you recover", 1060, 480, 270, 700, 87.2)
        ])
      );
    }
  };
})();
