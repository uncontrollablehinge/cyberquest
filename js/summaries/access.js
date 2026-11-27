// Just Enough Access's animated summary (see js/summaries.js for the format and the helpers it uses).
// Its picture helpers (popIcon, room lock, account panel, role card, switch row) live inside it, so they don't add
// names to the shared scope.

// A bug, standing for a harmful program you open by mistake.
SUMMARY_ICONS["access-harmful-bug"] = [
  ["path", { d: "M9 7.6V6.5a3 3 0 0 1 6 0v1.1" }],
  ["rect", { x: 7, y: 7.6, width: 10, height: 12.4, rx: 5 }],
  ["path", { d: "M12 11.5v8.5M7 11.5H3.5M17 11.5h3.5M7 15.5H4M17 15.5h3M8.2 18.6l-2.4 2.2M15.8 18.6l2.4 2.2" }]
];

// Just Enough Access: least privilege. A hotel key card that opens only your room and the gym, then the rule's
// parts: just enough access (and checking app permissions), a standard account day to day, access by role with
// everyone on their own login, and removing old access so the blast radius stays small. It opens with a class chat's
// "Everyone is admin" switch ("Would you make everyone an admin?"), then one member removes all the others, and
// pauses after the roles part to ask what happens to someone's access when they change job
// (spdd/storyboards/access-engage.json).
SUMMARIES.access = (function () {
  // An icon that pops in at `at` seconds (summaryIcon takes no attributes, so the pop goes on a group around it).
  function popIcon(name, x, y, size, colour, at) {
    return summaryNode("g", { class: "summary-pop", "data-in": at }, [summaryIcon(name, x, y, size, colour)]);
  }

  // One room of the hotel floor plan: a 160 x 110 box with its name.
  function room(x, y, name) {
    return [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: x, y: y, width: 160, height: 110, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-label summary-middle", x: x + 80, y: y + 82 }, name)
    ];
  }

  // One switch in the bus app's panel, centred on row y. A switch that flips off at `off` seconds loses its green
  // fill and slides its knob to the left.
  function switchRow(y, off) {
    const knob = summaryNode("circle", { class: "summary-fill-bg summary-stroke-link", cx: 250, cy: y, r: 11, "stroke-width": 2 });
    return [
      summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: 210, y: y - 16, width: 56, height: 32, rx: 16, "stroke-width": 2 }),
      off
        ? summaryNode("rect", { class: "summary-fill-correct summary-fade", x: 210, y: y - 16, width: 56, height: 32, rx: 16, "data-in": 0, "data-out": off })
        : summaryNode("rect", { class: "summary-fill-correct", x: 210, y: y - 16, width: 56, height: 32, rx: 16 }),
      off ? summaryNode("g", { class: "summary-move", "data-at": off, "data-dur": 0.3, "data-move": "-26 0 -26 0" }, [knob]) : knob
    ];
  }

  // A standard or admin account panel (480 x 210): its title, a chip (outlined in chipStroke) saying when to use it
  // and what it can do.
  // The same harmful program slides into each.
  function account(stroke, ink, title, chipX, chipWidth, chipStroke, chip, can, big) {
    return [
      summaryNode("rect", { class: "summary-fill-card " + stroke, width: 480, height: 210, rx: 14, "stroke-width": 2 }),
      summaryIcon("person", 20, 14, 40, ink),
      summaryNode("text", { class: "summary-panel-title", x: 72, y: 44 }, title),
      summaryNode("rect", { class: chipStroke, x: chipX, y: 18, width: chipWidth, height: 36, rx: 18, fill: "none", "stroke-width": 2 }),
      summaryNode("text", { class: "summary-label summary-middle" + (chipStroke === "summary-stroke-correct" ? " summary-ink-correct" : ""), x: chipX + chipWidth / 2, y: 44 }, chip),
      summaryNode("text", { class: "summary-label", x: 24, y: 96 }, can),
      summaryNode("text", { class: "summary-label", x: 24, y: 132 }, big),
      summaryNode("g", { class: "summary-fade", "data-in": 45 }, [
        summaryNode("g", { class: "summary-move-in", "data-at": 45, "data-dur": 0.6, "data-move": "-30 0 -30 0" }, [
          summaryIcon("access-harmful-bug", 24, 152, 36, "summary-ic-pink")
        ])
      ])
    ];
  }

  // One role card in the made-up sports club app (230 x 120), fading in at `at`.
  function role(x, y, name, job, at) {
    return summaryNode("g", { class: "summary-fade", transform: "translate(" + x + " " + y + ")", "data-in": at, "data-transcript": "" }, [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 230, height: 120, rx: 12, "stroke-width": 2 }),
      summaryNode("text", { class: "summary-panel-title", x: 16, y: 36 }, name),
      summaryNode("text", { class: "summary-label", x: 16, y: 72, "data-wrap": "200 200" }, job)
    ]);
  }

  // A line from the account down to a section of the ship, drawn at `at`.
  function reach(d, length, stroke, at) {
    return summaryNode("path", {
      class: "summary-draw " + stroke, d: d, fill: "none", "stroke-width": 3, "stroke-linecap": "round",
      "data-at": at, "data-dur": 0.5, "data-len": length
    });
  }

  // The opening: a class chat's settings, where one switch makes all 30 members admins (each gets a badge), then one
  // of them removes everyone else (a red flash, a shake, the members fading to outlines and a pink tag).
  // Its times count from 0:00; the player fades it out at 7.1.
  function opening(svg) {
    // One member at x on the panel's grid; all but the first (`gone` set) fade to a faint outline at `gone`.
    const member = function (x, index, gone) {
      const timing = gone ? { class: "summary-fade", "data-in": 0, "data-out": gone } : {};
      return [
        summaryNode("circle", { class: "summary-stroke-border summary-dashed", cx: x, cy: -62, r: 28, fill: "none", "stroke-width": 2 }),
        summaryNode("g", timing, [
          summaryIcon("person", x - 28, -90, 56, "summary-ic-link"),
          summaryNode("g", { class: "summary-pop", "data-in": Number((2.9 + index * 0.15).toFixed(2)) }, [
            summaryNode("rect", { class: "summary-fill-accent", x: x - 40, y: -28, width: 80, height: 30, rx: 15 }),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-on-accent", x: x, y: -5 }, "Admin")
          ])
        ])
      ];
    };
    const panel = [
      summaryNode("rect", { class: "summary-fill-card summary-stroke-link", x: -250, y: -165, width: 500, height: 330, rx: 16, "stroke-width": 3 }),
      summaryNode("rect", { class: "summary-fill-key", x: -248, y: -163, width: 496, height: 56, rx: 14 }),
      summaryNode("text", { class: "summary-status", x: -226, y: -125 }, "Class 8B chat · 30 members")
    ].concat(
      member(-190, 0), member(-104, 1, 4.3), member(-18, 2, 4.4), member(68, 3, 4.5), member(154, 4, 4.6),
      [
        summaryNode("text", { class: "summary-label summary-bold summary-ink-muted", x: 194, y: -54 }, "+25"),
        // The switch: off, then sliding on (green) at 2.6.
        summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: -226, y: 22, width: 452, height: 60, rx: 12, "stroke-width": 2 }),
        summaryNode("text", { class: "summary-label", x: -206, y: 61 }, "Everyone is admin"),
        summaryNode("rect", { class: "summary-fill-key summary-stroke-border", x: 146, y: 36, width: 64, height: 32, rx: 16, "stroke-width": 2 }),
        summaryNode("rect", { class: "summary-fill-correct summary-fade", x: 146, y: 36, width: 64, height: 32, rx: 16, "data-in": 2.6 }),
        summaryNode("g", { class: "summary-move", "data-at": 2.6, "data-dur": 0.3, "data-move": "32 0 32 0" }, [
          summaryNode("circle", { class: "summary-fill-bg summary-stroke-link", cx: 162, cy: 52, r: 11, "stroke-width": 2 })
        ]),
        // One admin empties the chat.
        summaryNode("g", { class: "summary-pop", "data-in": 4.2 }, [
          summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: -226, y: 98, width: 452, height: 52, rx: 14, "stroke-width": 2 }),
          summaryNode("text", { class: "summary-label summary-middle summary-ink-pink", y: 132 }, "ace_99 removed 29 members")
        ])
      ]
    );
    svg.append(
      summaryHeading("Would you make everyone an admin?", { class: "summary-heading summary-pop", "data-in": 0.9 }),
      summaryShake(4.2, [
        summaryZoom(1.8, 1.2, [640, 300, 1.15], [270, 380, 1.05], [
          summaryPlace(640, 330, 270, 410, [summaryNode("g", { class: "summary-pop", "data-in": 0.2 }, panel)])
        ], true)
      ]),
      // Under the panel, outside the camera, so it never scales into the subtitles.
      summaryPlace(640, 555, 270, 640, [
        summaryNode("g", { class: "summary-pop", "data-in": 4.6, "data-transcript": "" }, [
          summaryNode("rect", { class: "summary-fill-card summary-stroke-pink", x: -170, y: -22, width: 340, height: 44, rx: 22, "stroke-width": 2 }),
          summaryNode("text", { class: "summary-label summary-bold summary-middle summary-ink-pink", y: 8 }, "Anyone could do anything")
        ])
      ]),
      summaryFlash("wrong", 4.2)
    );
  }

  return {
    length: 95,
    poster: 17.8, // the end of the opening: the floor plan the key card opened, and the Permissions panel
    opening: {
      length: 7.5,
      poster: 3.4, // the switch on and the Admin badges arriving, the question asked
      captions: [
        { at: 0.3, until: 4.2, text: "A class chat. Would you make all 30 people admins?" },
        { at: 4.2, until: 7.8, text: "Then one mistake, or one hacked account, can remove everyone." }
      ],
      // When each sound plays (js/sound.js), in the opening's own seconds.
      sounds: [
        { at: 0.2, sound: "pop" }, // the Class 8B chat settings panel pops in
        { at: 1.8, sound: "whoosh" }, // the opening's camera pushes in on the switch (summaryZoom at 1.8 for 1.2 s, drawn in the opening, not in effects)
        { at: 2.6, sound: "click" }, // the 'Everyone is admin' switch flips on: green fill fades in and the knob slides
        { at: 2.9, sound: "pop" }, // the first orange 'Admin' badge pops onto the first member
        { at: 3.5, sound: "pop" }, // the last of the five 'Admin' badges pops in
        { at: 4.2, sound: "trap" }, // the trap: 'ace_99 removed 29 members' pops in with the opening's red flash and shake (summaryShake / summaryFlash at 4.2)
        { at: 4.6, sound: "reveal" } // the pink tag 'Anyone could do anything' pops in under the panel (data-in 4.6), as the last members fade to outlines
      ],
      draw: opening
    },
    // After the roles part of chapter 4, a new place and person (not from the quiz) changing job.
    checkpoint: {
      at: 62.1,
      question: "Ravi moves from Tickets to the Snack bar. What happens to his access?",
      evidence: "Cinema staff app · Ravi's role: Tickets → Snack bar",
      options: [
        { text: "Swap his role to Snack bar", right: true },
        { text: "Keep Tickets, add Snack bar", right: false },
        { text: "Remove all his access", right: false }
      ],
      why: "Change the role and the access follows: Ravi gets what the snack bar needs, " +
        "and the ticket access he no longer needs goes. " +
        "Keeping old access only adds risk, and no access at all would stop him doing his new job."
    },
    effects: {
      attacks: [52.6, 81.6], // the program on the admin account could switch off protection; the one account taken over
      allClear: 90.7, // the other three sections of the ship stay dry
      zooms: [
        { at: 30.8, dur: 8.8, wide: [1170, 82, 1.1], tall: [270, 106, 1.05] }, // the bus app's four permissions
        { at: 89.4, dur: 5.6, wide: [640, 82, 1.1], tall: [270, 106, 1.05] } // the leak floods Bookings only
      ]
    },
    chapters: [
      { title: "What is least privilege?", start: 0 },
      { title: "Just enough, no more", start: 18 },
      { title: "Standard or admin?", start: 39.8 },
      { title: "Roles and logins", start: 55 },
      { title: "Old access and blast radius", start: 73.2 }
    ],
    captions: [
      { at: 0.3, until: 3.3, text: "Think of a hotel key card." },
      { at: 3.3, until: 7.4, text: "It opens your room and the gym, but not other guests' rooms." },
      { at: 7.4, until: 10.9, text: "Drop it, and whoever finds it can't get into much." },
      { at: 10.9, until: 14.1, text: "Computer accounts and apps have permissions too." },
      { at: 14.1, until: 18, text: "Keeping them as small as the job allows is least privilege." },
      { at: 18, until: 22.8, text: "Just enough, no more: each extra permission is one more thing to go wrong." },
      { at: 22.8, until: 26.9, text: "Too little causes trouble too: people find workarounds, like borrowing a login." },
      { at: 26.9, until: 30.6, text: "Check app permissions too, like camera, location, photos or contacts." },
      { at: 30.6, until: 35.4, text: "Before you tap Allow, ask: could the app do its main job without it?" },
      { at: 35.4, until: 39.8, text: "A bus app needs your location while you use it, not your contacts." },
      { at: 39.8, until: 44.6, text: "Use a standard account day to day; an admin account can change any setting." },
      { at: 44.6, until: 47.8, text: "Programs you run usually get your account's powers." },
      { at: 47.8, until: 52.3, text: "On a standard account, a harmful program usually can't switch off your protection." },
      { at: 52.3, until: 55, text: "On an admin account, it often can." },
      { at: 55, until: 59, text: "Give access by role: set permissions once for each job." },
      { at: 59, until: 62.2, text: "Change job, change role, and the access follows." },
      { at: 62.2, until: 67, text: "The server must check each request against the role; hiding a button isn't enough." },
      { at: 67, until: 73.2, text: "Everyone gets their own login, so the logs show who did what." },
      { at: 73.2, until: 77.4, text: "Access can pile up as people move between projects: privilege creep." },
      { at: 77.4, until: 81.4, text: "Remove access that's no longer needed: old access is easy to forget." },
      { at: 81.4, until: 84.9, text: "Defenders assume some account will be taken over one day." },
      { at: 84.9, until: 89.6, text: "The blast radius is how far the damage spreads: keep each account's reach small." },
      { at: 89.6, text: "Like a ship's watertight sections: one leak floods one section, not the whole ship." }
    ],

    // When each sound plays (js/sound.js), in the summary's own seconds. The player adds the sounds for
    // effects, the "Your turn" pause, the answer and the end card itself.
    sounds: [
      // 1. What is least privilege?
      { at: 1, sound: "pop" }, // the hotel key card pops into the corridor
      { at: 3.8, sound: "swish" }, // the key card starts sliding along the corridor
      { at: 4.3, sound: "unlock" }, // Your room's open lock pops in as the card passes (popIcon lock-open at 4.3)
      { at: 4.5, sound: "unlock" }, // the Gym's open lock pops in (popIcon lock-open at 4.5)
      { at: 5.6, sound: "lock" }, // Room 12 and Room 15 stay locked: their grey locks pop in (popIcon lock at 5.6)
      { at: 6.9, sound: "lock" }, // Room 14 and Staff only stay locked: their grey locks pop in (popIcon lock at 6.9)
      { at: 7.8, sound: "pop" }, // someone who finds the dropped card fades in in the corridor (pink person, data-in 7.8)
      { at: 11.1, sound: "pop" }, // the Permissions panel fades in (summaryPlace data-in 11.1)
      { at: 14.1, sound: "tick" }, // the heading changes to 'Least privilege'
      { at: 14.6, sound: "good" }, // '✓ Mistakes do less harm' fades in
      { at: 15.2, sound: "good" }, // '✓ Attackers do less harm' fades in
      // 2. Just enough, no more
      { at: 18.6, sound: "pop" }, // the meter's orange pointer pops in over Too much
      { at: 19.6, sound: "bad" }, // 'More that could go wrong' fades in under Too much
      { at: 22.9, sound: "swish" }, // the pointer slides to Too little
      { at: 23.6, sound: "bad" }, // 'Workarounds, like borrowed logins' fades in
      { at: 25.2, sound: "swish" }, // the pointer slides back to Just enough
      { at: 25.9, sound: "good" }, // 'Not everything, and not nothing' fades in in green
      { at: 27.6, sound: "arrive" }, // the 'Bus timetable app asks for:' permission request panel fades in (summaryPlace data-in 27.6)
      { at: 31.3, sound: "tick" }, // the main-job test's '?' pops onto Notifications
      { at: 31.6, sound: "tick" }, // the '?' pops onto Contacts
      { at: 31.9, sound: "tick" }, // the '?' pops onto Microphone
      { at: 36, sound: "good" }, // Location's answer 'While in use' fades in in green
      { at: 36.4, sound: "click" }, // the Contacts switch flips off: green fades and the knob slides left (switchRow off 36.4)
      { at: 36.9, sound: "click" }, // the Microphone switch flips off (switchRow off 36.9)
      // 3. Standard or admin?
      { at: 40, sound: "pop" }, // the Standard account panel fades in
      { at: 40.4, sound: "pop" }, // the Admin account panel fades in
      { at: 45, sound: "swish" }, // the same harmful program (pink bug) slides into both accounts
      { at: 48.2, sound: "good" }, // '✓ Protection usually stays on' fades in on the standard account
      // 4. Roles and logins
      { at: 55.2, sound: "pop" }, // the Member role card fades in (role at 55.2)
      { at: 55.4, sound: "pop" }, // the Coach role card fades in (role at 55.4)
      { at: 55.6, sound: "pop" }, // the Desk role card fades in (role at 55.6)
      { at: 55.8, sound: "pop" }, // the Manager role card fades in (role at 55.8)
      { at: 56.4, sound: "click" }, // Kai's highlight lands on the Coach card
      { at: 60, sound: "good" }, // Kai's role changes: the highlight moves to Desk and the chip's word changes to 'Desk'
      { at: 63, sound: "pop" }, // the 'Cancel' request pops in on the page
      { at: 63.4, sound: "swish" }, // the Cancel request slides from the page to the server
      { at: 64.8, sound: "bad" }, // the request gets a red outline at the server
      { at: 65, sound: "stop" }, // '✗ Not allowed' fades in under the server: the request is blocked
      { at: 67.7, sound: "unsure" }, // the club log appears with 'staff cancelled a booking' and 'Shared login: who was it?'
      { at: 70.4, sound: "good" }, // the log line changes to 'kai cancelled a booking' with 'Own login: it was Kai'
      // 5. Old access and blast radius
      { at: 74, sound: "scribble" }, // the account's orange line of access draws down to Bookings (reach data-at 74)
      { at: 74.8, sound: "scribble" }, // a pink line of old access draws to Payments (reach data-at 74.8)
      { at: 75.4, sound: "bad" }, // 'Old access piling up' fades in
      { at: 75.6, sound: "scribble" }, // a second pink line of old access draws to Prices (reach data-at 75.6)
      { at: 77.6, sound: "swish" }, // the two pink old-access lines fade away (group data-out 77.6)
      { at: 77.9, sound: "good" }, // 'Old access removed' fades in in green
      { at: 89.8, sound: "bad" }, // the leak floods Bookings: red fill fades in and the water line draws
      { at: 91.1, sound: "good" }, // the last dry section, Prices, gets its ✓
      { at: 91.3, sound: "reveal" } // 'Blast radius: one section' fades in under the ship
    ],

    draw: function (svg) {
      svg.append(
        // The frame: background and name.
        summaryNode("rect", { class: "summary-fill-bg", width: 1280, height: 720, "data-only": "wide" }),
        summaryNode("rect", { class: "summary-fill-bg", width: 540, height: 960, "data-only": "tall" }),
        summaryPlace(40, 52, 24, 48, [summaryNode("text", { class: "summary-brand" }, "CyberQuest")]),

        // 1. The opening: a hotel key card slides along the corridor and opens only your room and the gym. Someone
        // who finds it can reach no more. Then computers: every account and app has permissions.
        summaryNode("g", { class: "summary-fade", "data-in": 0, "data-out": 18 }, [
          summaryHeading("Why not give everyone every key?", { class: "summary-heading summary-fade", "data-in": 0.2, "data-out": 13.9 }),
          summaryHeading("Least privilege", { class: "summary-heading summary-fade", "data-in": 14.1 }),
          summaryPlace(110, 200, 30, 200, [].concat(
            room(0, 0, "Your room"), room(160, 0, "Room 12"), room(320, 0, "Room 14"),
            room(0, 180, "Gym"), room(160, 180, "Room 15"), room(320, 180, "Staff only"),
            [
              summaryNode("rect", { class: "summary-fill-key", y: 110, width: 480, height: 70 }),
              summaryNode("rect", { class: "summary-stroke-link", width: 480, height: 290, rx: 6, fill: "none", "stroke-width": 3 }),
              // The rooms the card opens, then the ones it doesn't, as the card passes each column.
              popIcon("lock-open", 64, 20, 32, "summary-ic-correct", 4.3),
              popIcon("lock-open", 64, 200, 32, "summary-ic-correct", 4.5),
              summaryNode("rect", { class: "summary-fade summary-stroke-correct", x: 2, y: 2, width: 156, height: 106, fill: "none", "stroke-width": 4, "data-in": 4.4 }),
              summaryNode("rect", { class: "summary-fade summary-stroke-correct", x: 2, y: 182, width: 156, height: 106, fill: "none", "stroke-width": 4, "data-in": 4.6 }),
              popIcon("lock", 224, 20, 32, "summary-ic-muted", 5.6),
              popIcon("lock", 224, 200, 32, "summary-ic-muted", 5.6),
              popIcon("lock", 384, 20, 32, "summary-ic-muted", 6.9),
              popIcon("lock", 384, 200, 32, "summary-ic-muted", 6.9),
              // The key card, in the corridor.
              summaryNode("g", { transform: "translate(60 145)" }, [
                summaryNode("g", { class: "summary-move", "data-at": 3.8, "data-dur": 3.2, "data-move": "360 0 360 0" }, [
                  summaryNode("g", { class: "summary-pop", "data-in": 1 }, [
                    summaryNode("rect", { class: "summary-fill-card summary-stroke-accent", x: -48, y: -30, width: 96, height: 60, rx: 8, "stroke-width": 3 }),
                    summaryNode("rect", { class: "summary-fill-border", x: -45, y: -18, width: 90, height: 10 }),
                    summaryNode("rect", { class: "summary-fill-amber", x: -34, y: 0, width: 22, height: 16, rx: 3 })
                  ])
                ])
              ]),
              // Someone who finds the dropped card.
              summaryNode("g", { class: "summary-fade", "data-in": 7.8, "data-out": 11 }, [summaryIcon("person", 300, 117, 56, "summary-ic-pink")])
            ]
          ), { class: "summary-fade", "data-in": 0.5 }),
          summaryPlace(700, 225, 30, 520, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 480, height: 236, rx: 14, "stroke-width": 2 }),
            summaryIcon("key", 24, 20, 40, "summary-ic-accent"),
            summaryNode("text", { class: "summary-node-name", x: 76, y: 52 }, "Permissions"),
            summaryNode("text", { class: "summary-label", x: 24, y: 98, "data-wrap": "432 432" }, "What each account or app may see and do"),
            summaryNode("g", { class: "summary-fade", "data-in": 14.6 }, [
              summaryNode("text", { class: "summary-label summary-ink-correct", x: 24, y: 178 }, "✓ Mistakes do less harm")
            ]),
            summaryNode("g", { class: "summary-fade", "data-in": 15.2 }, [
              summaryNode("text", { class: "summary-label summary-ink-correct", x: 24, y: 212 }, "✓ Attackers do less harm")
            ])
          ], { class: "summary-fade", "data-in": 11.1, "data-transcript": "" })
        ]),

        // 2. Just enough, no more: a meter's pointer visits too much, then too little, and settles on just enough.
        // Then a bus timetable app asks for four permissions, and the main-job test switches off two of them.
        summaryNode("g", { class: "summary-fade", "data-in": 18, "data-out": 39.8 }, [
          summaryHeading("Just enough, no more"),
          summaryPlace(110, 330, 30, 240, [
            summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", width: 150, height: 24, rx: 4, "stroke-width": 2 }),
            summaryNode("rect", { class: "summary-fill-correct", x: 150, width: 180, height: 24 }),
            summaryNode("rect", { class: "summary-fill-wrong-bg summary-stroke-wrong", x: 330, width: 150, height: 24, rx: 4, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-wrong", x: 75, y: 58 }, "Too little"),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-correct summary-bold", x: 240, y: 58 }, "Just enough"),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-wrong", x: 405, y: 58 }, "Too much"),
            // The pointer, above the bar: over Too much, then Too little, then Just enough.
            summaryNode("g", { transform: "translate(405 0)" }, [
              summaryNode("g", { class: "summary-move", "data-at": 22.9, "data-dur": 0.8, "data-move": "-330 0 -330 0" }, [
                summaryNode("g", { class: "summary-move", "data-at": 25.2, "data-dur": 0.6, "data-move": "165 0 165 0" }, [
                  summaryNode("g", { class: "summary-pop", "data-in": 18.6 }, [
                    summaryNode("path", { class: "summary-fill-accent", d: "M-14 -34H14L0 -8Z" })
                  ])
                ])
              ])
            ]),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-wrong summary-fade", x: 240, y: 104, "data-in": 19.6, "data-out": 22.8, "data-transcript": "" }, "More that could go wrong"),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-wrong summary-fade", x: 240, y: 104, "data-in": 23.6, "data-out": 25.3, "data-transcript": "" }, "Workarounds, like borrowed logins"),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-correct summary-fade", x: 240, y: 104, "data-in": 25.9, "data-transcript": "" }, "Not everything, and not nothing")
          ], { class: "summary-fade", "data-in": 18.2 }),
          summaryPlace(690, 180, 30, 390, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 480, height: 280, rx: 14, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-panel-title", x: 24, y: 44 }, "Bus timetable app asks for:"),
            summaryNode("text", { class: "summary-label", x: 24, y: 105 }, "Location"),
            summaryNode("text", { class: "summary-label", x: 24, y: 157 }, "Notifications"),
            summaryNode("text", { class: "summary-label", x: 24, y: 209 }, "Contacts"),
            summaryNode("text", { class: "summary-label", x: 24, y: 261 }, "Microphone")
          ].concat(
            switchRow(96), switchRow(148), switchRow(200, 36.4), switchRow(252, 36.9),
            [
              // The main-job test: a ? on each row, then each row's answer in the same column.
              summaryNode("text", { class: "summary-pop summary-status summary-ink-amber", x: 284, y: 106, "data-in": 31, "data-out": 35.6 }, "?"),
              summaryNode("text", { class: "summary-pop summary-status summary-ink-amber", x: 284, y: 158, "data-in": 31.3, "data-out": 35.6 }, "?"),
              summaryNode("text", { class: "summary-pop summary-status summary-ink-amber", x: 284, y: 210, "data-in": 31.6, "data-out": 35.6 }, "?"),
              summaryNode("text", { class: "summary-pop summary-status summary-ink-amber", x: 284, y: 262, "data-in": 31.9, "data-out": 35.6 }, "?"),
              summaryNode("text", { class: "summary-fade summary-label summary-ink-correct", x: 284, y: 105, "data-in": 36 }, "While in use"),
              summaryNode("text", { class: "summary-fade summary-label summary-ink-correct", x: 284, y: 157, "data-in": 36.2 }, "Bus alerts"),
              summaryNode("text", { class: "summary-fade summary-label summary-ink-muted", x: 284, y: 209, "data-in": 36.6 }, "Not needed"),
              summaryNode("text", { class: "summary-fade summary-label summary-ink-muted", x: 284, y: 261, "data-in": 37.1 }, "Not needed")
            ]
          ), { class: "summary-fade", "data-in": 27.6 })
        ]),

        // 3. Standard or admin? The same harmful program slides into each account. On the standard account your
        // protection usually stays on; on the admin account the program could switch it off.
        summaryNode("g", { class: "summary-fade", "data-in": 39.8, "data-out": 55 }, [
          summaryHeading("Standard or admin?"),
          summaryPlace(130, 240, 30, 225, account("summary-stroke-link", "summary-ic-link", "Standard account", 310, 150, "summary-stroke-correct", "Day to day",
            "Everyday: browse, chat, homework", "Big changes: asks an admin first").concat([
            summaryNode("text", { class: "summary-fade summary-label summary-ink-correct", x: 72, y: 180, "data-in": 48.2 }, "✓ Protection usually stays on")
          ]), { class: "summary-fade", "data-in": 40 }),
          summaryPlace(670, 240, 30, 465, account("summary-stroke-accent", "summary-ic-accent", "Admin account", 290, 176, "summary-stroke-accent", "When needed",
            "Can install software", "Can change any setting").concat([
            summaryNode("text", { class: "summary-fade summary-label summary-ink-wrong", x: 72, y: 180, "data-in": 52.5 }, "✗ Could switch off protection"),
            summaryNode("rect", { class: "summary-fade summary-stroke-wrong", width: 480, height: 210, rx: 14, fill: "none", "stroke-width": 5, "data-in": 52.6 })
          ]), { class: "summary-fade", "data-in": 40.4 })
        ]),

        // 4. Roles and logins: the sports club's four roles. Kai moves from Coach to Desk and the access follows.
        // A hidden Cancel button's request still reaches the server, which checks the role and says no. Then the
        // club's log: a shared login hides who did something, and an own login shows it.
        summaryNode("g", { class: "summary-fade", "data-in": 55, "data-out": 73.2 }, [
          summaryHeading("Roles and logins"),
          summaryPlace(120, 185, 30, 195, [
            role(0, 0, "Member", "Book own sessions", 55.2),
            role(250, 0, "Coach", "See own teams' bookings", 55.4),
            role(0, 140, "Desk", "See all, cancel any", 55.6),
            role(250, 140, "Manager", "Change prices, add staff", 55.8),
            // Kai's access: the Coach card, then the Desk card.
            summaryNode("g", { class: "summary-fade", "data-in": 56.4, "data-out": 59.6 }, [
              summaryNode("rect", { class: "summary-stroke-accent", x: 250, width: 230, height: 120, rx: 12, fill: "none", "stroke-width": 4 }),
              summaryIcon("person", 444, 8, 28, "summary-ic-link")
            ]),
            summaryNode("g", { class: "summary-fade", "data-in": 60 }, [
              summaryNode("rect", { class: "summary-stroke-accent", y: 140, width: 230, height: 120, rx: 12, fill: "none", "stroke-width": 4 }),
              summaryIcon("person", 194, 148, 28, "summary-ic-link")
            ]),
            summaryNode("g", { class: "summary-fade", "data-in": 56.2 }, [
              summaryIcon("person", 0, 282, 44, "summary-ic-link"),
              summaryNode("text", { class: "summary-label", x: 56, y: 316 }, "Kai's role:"),
              summaryNode("rect", { class: "summary-stroke-accent", x: 214, y: 290, width: 120, height: 36, rx: 18, fill: "none", "stroke-width": 2 }),
              summaryNode("text", { class: "summary-fade summary-label summary-bold summary-middle", x: 274, y: 316, "data-out": 59.6 }, "Coach"),
              summaryNode("text", { class: "summary-fade summary-label summary-bold summary-middle", x: 274, y: 316, "data-in": 60 }, "Desk")
            ])
          ]),
          // The server check: the page hides Cancel from a member, but the request can still be sent.
          summaryPlace(690, 215, 30, 550, [
            // The page: its top bar is drawn under the outline, rounded like it.
            summaryNode("rect", { class: "summary-fill-card", width: 170, height: 170, rx: 10 }),
            summaryNode("rect", { class: "summary-fill-key", width: 170, height: 30, rx: 10 }),
            summaryNode("rect", { class: "summary-fill-key", y: 15, width: 170, height: 15 }),
            summaryNode("rect", { class: "summary-stroke-link", width: 170, height: 170, rx: 10, fill: "none", "stroke-width": 3 }),
            summaryNode("rect", { class: "summary-fill-key summary-stroke-accent", x: 20, y: 48, width: 130, height: 44, rx: 8, "stroke-width": 2 }),
            summaryNode("text", { class: "summary-label summary-middle", x: 85, y: 78 }, "Book"),
            summaryNode("rect", { class: "summary-stroke-border summary-dashed", x: 20, y: 108, width: 130, height: 44, rx: 8, fill: "none", "stroke-width": 2 }),
            summaryNode("text", { class: "summary-label summary-middle summary-ink-muted", x: 85, y: 138 }, "Cancel"),
            summaryNode("text", { class: "summary-label summary-middle", x: 85, y: 200 }, "You: Member"),
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", x: 290, width: 190, height: 170, rx: 10, "stroke-width": 2 }),
            summaryIcon("shield-check", 361, 14, 48, "summary-ic-link"),
            summaryNode("text", { class: "summary-panel-title summary-middle", x: 385, y: 94 }, "Server"),
            summaryNode("text", { class: "summary-label summary-middle", x: 385, y: 130 }, "Checks role"),
            summaryNode("g", { transform: "translate(85 130)" }, [
              summaryNode("g", { class: "summary-move", "data-at": 63.4, "data-dur": 1.2, "data-move": "145 0 145 0" }, [
                summaryNode("g", { class: "summary-pop", "data-in": 63 }, [
                  summaryNode("rect", { class: "summary-fill-code summary-stroke-accent", x: -52, y: -20, width: 104, height: 40, rx: 8, "stroke-width": 2 }),
                  summaryNode("text", { class: "summary-mono summary-middle", y: 8 }, "Cancel"),
                  summaryNode("rect", { class: "summary-fade summary-stroke-wrong", x: -52, y: -20, width: 104, height: 40, rx: 8, fill: "none", "stroke-width": 3, "data-in": 64.8 })
                ])
              ])
            ]),
            summaryNode("text", { class: "summary-fade summary-status summary-middle summary-ink-wrong", x: 385, y: 206, "data-in": 65 }, "✗ Not allowed")
          ], { class: "summary-fade", "data-in": 62.4, "data-out": 67.3 }),
          // The club's log, in the place the server check has just left.
          summaryPlace(690, 225, 30, 560, [
            summaryNode("rect", { class: "summary-fill-card summary-stroke-border", width: 480, height: 190, rx: 14, "stroke-width": 2 }),
            summaryIcon("clock", 20, 16, 32, "summary-ic-link"),
            summaryNode("text", { class: "summary-panel-title", x: 64, y: 42 }, "Club app log"),
            summaryNode("rect", { class: "summary-fill-code", x: 20, y: 60, width: 440, height: 52, rx: 8 }),
            summaryNode("text", { class: "summary-fade summary-mono summary-ink-amber", x: 36, y: 95, "data-in": 67.7, "data-out": 70.2 }, "staff cancelled a booking"),
            summaryNode("text", { class: "summary-fade summary-label summary-ink-wrong", x: 20, y: 156, "data-in": 67.7, "data-out": 70.2, "data-transcript": "" }, "Shared login: who was it?"),
            summaryNode("text", { class: "summary-fade summary-mono summary-ink-amber", x: 36, y: 95, "data-in": 70.4 }, "kai cancelled a booking"),
            summaryNode("text", { class: "summary-fade summary-label summary-ink-correct", x: 20, y: 156, "data-in": 70.4, "data-transcript": "" }, "Own login: it was Kai")
          ], { class: "summary-fade", "data-in": 67.7 })
        ]),

        // 5. Old access and blast radius: a ship split into watertight sections, with one account above it. Old
        // access piles up and is removed; then the account is taken over, and the leak floods one section only.
        summaryNode("g", { class: "summary-fade", "data-in": 73.2 }, [
          summaryHeading("Remove old access", { class: "summary-heading summary-fade", "data-in": 73.4, "data-out": 81.3 }),
          summaryHeading("Keep the blast radius small", { class: "summary-heading summary-fade", "data-in": 81.5 }),
          summaryPlace(400, 165, 30, 290, [
            summaryNode("path", { class: "summary-fill-card summary-stroke-link", d: "M0 150H480L440 300H40Z", "stroke-width": 3, "stroke-linejoin": "round" }),
            // The leak, in Bookings only.
            summaryNode("rect", { class: "summary-fade summary-fill-wrong-bg", x: 106, y: 196, width: 124, height: 102, "data-in": 89.8 }),
            summaryNode("path", {
              class: "summary-draw summary-stroke-wrong", d: "M106 196q15.5 -8 31 0t31 0t31 0t31 0", fill: "none", "stroke-width": 3,
              "data-at": 89.8, "data-dur": 0.8, "data-len": 140
            }),
            // The watertight walls and the sea.
            summaryNode("path", { class: "summary-stroke-link", d: "M104 150V300M232 150V300M362 150V300", fill: "none", "stroke-width": 3 }),
            summaryNode("path", {
              class: "summary-stroke-border", fill: "none", "stroke-width": 3,
              d: "M-10 314q15 -8 31 0t31 0t31 0t31 0t31 0t31 0t31 0t31 0t31 0t31 0t31 0t31 0t31 0t31 0t31 0t31 0"
            }),
            summaryNode("text", { class: "summary-label summary-middle", x: 63, y: 236 }, "Staff"),
            summaryNode("text", { class: "summary-label summary-middle", x: 168, y: 236 }, "Bookings"),
            summaryNode("text", { class: "summary-label summary-middle", x: 297, y: 236 }, "Payments"),
            summaryNode("text", { class: "summary-label summary-middle", x: 409, y: 236 }, "Prices"),
            summaryNode("text", { class: "summary-fade summary-status summary-middle summary-ink-correct", x: 63, y: 280, "data-in": 90.7 }, "✓"),
            summaryNode("text", { class: "summary-fade summary-status summary-middle summary-ink-correct", x: 297, y: 280, "data-in": 90.9 }, "✓"),
            summaryNode("text", { class: "summary-fade summary-status summary-middle summary-ink-correct", x: 409, y: 280, "data-in": 91.1 }, "✓"),
            // The account, which is later taken over.
            summaryNode("g", { class: "summary-fade", "data-in": 73.6 }, [
              summaryNode("g", { class: "summary-fade", "data-out": 81.6 }, [summaryIcon("person", 208, 0, 64, "summary-ic-link")]),
              summaryNode("g", { class: "summary-fade", "data-in": 81.6 }, [summaryIcon("person", 208, 0, 64, "summary-ic-pink")]),
              summaryNode("text", { class: "summary-fade summary-label", x: 288, y: 40, "data-out": 81.4 }, "One account"),
              summaryNode("text", { class: "summary-fade summary-label summary-ink-pink summary-bold", x: 288, y: 40, "data-in": 81.6 }, "Taken over")
            ]),
            // The access the job needs, then old access piling up (privilege creep) and being removed.
            reach("M240 72L168 148", 105, "summary-stroke-accent", 74),
            summaryNode("circle", { class: "summary-pop summary-fill-accent", cx: 168, cy: 150, r: 6, "data-in": 74.5 }),
            summaryNode("g", { class: "summary-fade", "data-in": 73.2, "data-out": 77.6 }, [
              reach("M240 72L297 148", 95, "summary-stroke-pink", 74.8),
              reach("M240 72L409 148", 186, "summary-stroke-pink", 75.6)
            ]),
            summaryNode("text", { class: "summary-fade summary-label summary-middle summary-ink-pink", x: 240, y: 360, "data-in": 75.4, "data-out": 77.5, "data-transcript": "" }, "Old access piling up"),
            summaryNode("text", { class: "summary-fade summary-label summary-middle summary-ink-correct", x: 240, y: 360, "data-in": 77.9, "data-out": 81, "data-transcript": "" }, "Old access removed"),
            summaryNode("text", { class: "summary-fade summary-status summary-middle summary-ink-wrong", x: 240, y: 360, "data-in": 91.3, "data-transcript": "" }, "Blast radius: one section")
          ], { class: "summary-fade", "data-in": 73.4 })
        ])
      );
    }
  };
})();
