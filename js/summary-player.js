// The summary player: plays a primer's animated summary (js/summaries.js) like a short silent video, with Play/Pause,
// chapter buttons, a clock, captions and a transcript. Like the quiz player it never names a challenge or a summary.
// primer.js asks playerBox(name) for the box, puts it on the page, then calls playerStart(box).
//
// Every moving part is a CSS animation (the summary-* classes in css/style.css). The player never animates anything
// itself: it freezes every animation at one moment (pause, then currentTime) or starts them all from one moment
// (the same startTime), so they always stay in step. Nothing moves until the student presses Play; with reduced
// motion there is no Play at all, only still pictures; and the site's Pause motion button pauses it.
// The picture has two layouts, wide and tall (see js/summaries.js): a phone held upright, or any screen too narrow
// for the wide picture's words to stay at 14px, gets the tall one.
// A summary can also have an opening (played first, so the player moves everything else later), one "Your turn"
// pause that stops on a question, and effects (flashes, shakes and camera pushes). At the end an end card leads on
// to the quiz, whose address primer.js passes in, so the player still never names a challenge.
// Sound (js/sound.js) is off until a student turns it on: then the summary's own sounds play as playing passes their
// moments, timed by the same clock as the picture, and a Sound key sits beside Play (none if the site owner has
// switched sound off).

const PLAYER_TIMINGS = { length: "s", in: "s", out: "s", fade: "s", at: "s", dur: "s", len: "px", n: "" };
const PLAYER_LAYOUTS = { wide: "0 0 1280 720", tall: "0 0 540 960" };
// Where the captions sit: the middle of the subtitle strip along the bottom of the picture (under its 6-unit
// progress line), and how wide a caption may be before it wraps.
const PLAYER_CAPTIONS = { wide: { x: 640, middle: 663, width: 1180 }, tall: { x: 270, middle: 876, width: 490 } }; // 490 + the box's 24 fits the 540 grid
const PLAYER_CAPTION_LINE = 38;
// Tall: phones, and screens up to 849px wide (tablets held upright), where the wide picture would be under about
// 750px and its words under 14px. A phone turned sideways (500px tall or less) keeps the wide picture, which CSS
// lets use nearly the whole width.
const PLAYER_TALL_QUERY = "(max-width: 599px), (max-width: 849px) and (min-height: 501px)";
const PLAYER_REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const playerStates = new WeakMap(); // each box's state, so several could share the page
const PLAYER_WATCHED = new Set(); // the summaries watched to the end since the page loaded (memory only, never saved)
// The picture's size on laptops and tablets: Standard or Large, the same for every summary until the page reloads
// (memory only, never saved). Full screen is separate and per box.
const PLAYER_SIZES = ["standard", "large"];
let PLAYER_SIZE = "standard";

// 70 -> "1:10"
function playerClockText(seconds) {
  const whole = Math.floor(seconds);
  const rest = whole % 60;
  return Math.floor(whole / 60) + ":" + (rest < 10 ? "0" : "") + rest;
}

// 70 -> "1 min 10 s"
function playerLengthText(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60); // rounded down, like the clock (95.5 s is 1:35 on both)
  const parts = [];
  if (minutes) parts.push(minutes + " min");
  if (rest) parts.push(rest + " s");
  return parts.join(" ");
}

// Is the box on the screen? (Leaving the primer hides its screen.)
function playerIsShown(state) {
  // A box inside a hidden screen has no boxes on the page. (Not offsetParent: a full-screen box is position: fixed,
  // whose offsetParent is null although it is shown.)
  return state.box.isConnected && state.box.getClientRects().length > 0;
}

// The words a part says in the transcript: its text lines (or itself, if it is one), joined with ": ".
function playerPartWords(part) {
  const texts = part.tagName === "text" ? [part] : Array.from(part.querySelectorAll("text"));
  return texts.map(function (text) {
    return text.getAttribute("data-words") || text.textContent;
  }).join(": ");
}

// Copies every data-in, data-at, ... onto its element as --in, --at, ... (CSSOM, which the security policy allows).
function playerApplyTimings(state) {
  for (const [name, unit] of Object.entries(PLAYER_TIMINGS)) {
    const elements = Array.from(state.svg.querySelectorAll("[data-" + name + "]"));
    if (state.svg.hasAttribute("data-" + name)) {
      elements.push(state.svg);
    }
    for (const element of elements) {
      element.style.setProperty("--" + name, element.getAttribute("data-" + name) + unit);
    }
  }
}

// Wrapping long texts into lines (each a <tspan>). Measuring text makes the browser lay the page out, so it is done
// for every text at once: first each text is filled with one <tspan> per word (playerWrapPrepare), then every word
// is measured in one go (playerWrapMeasure), then the lines are worked out and written (playerWrapWrite).
// The sentence is kept in data-words, so it can be wrapped again for the other layout.
function playerWrapPrepare(text, width, lineHeight) {
  if (!text.hasAttribute("data-words")) {
    text.setAttribute("data-words", text.textContent);
  }
  const words = text.getAttribute("data-words").split(" ");
  const spans = words.map(function (word) { return summaryNode("tspan", {}, word); });
  const space = summaryNode("tspan", {}, "\u00a0"); // a space that isn't squeezed away, to measure the gap
  text.replaceChildren(...spans, space);
  return { text: text, width: width, lineHeight: lineHeight, words: words, spans: spans, space: space };
}

function playerWrapMeasure(job) {
  job.sizes = job.spans.map(function (span) { return span.getComputedTextLength(); });
  job.gap = job.space.getComputedTextLength();
  job.step = job.lineHeight || parseFloat(getComputedStyle(job.text).fontSize) * 1.2;
}

// Which words go on which line: as few lines as fit in `width`, kept about even (no word left alone at the end).
function playerWrapLines(sizes, gap, width) {
  function fill(limit) {
    const lines = [[]];
    let used = 0;
    sizes.forEach(function (size, index) {
      const line = lines[lines.length - 1];
      const needed = line.length ? used + gap + size : size;
      if (limit && line.length && needed > limit) {
        lines.push([index]);
        used = size;
      } else {
        line.push(index);
        used = needed;
      }
    });
    return lines;
  }
  const whole = sizes.reduce(function (sum, size) { return sum + size; }, 0) + gap * (sizes.length - 1);
  if (!width || whole <= width) {
    return fill(0);
  }
  const count = Math.ceil(whole / width);
  for (let limit = whole / count; limit < width; limit += 4) {
    const lines = fill(limit);
    if (lines.length <= count) {
      return lines;
    }
  }
  return fill(width);
}

// Writes the lines and returns how many there are.
function playerWrapWrite(job) {
  const x = job.text.getAttribute("x") || "0";
  const lines = playerWrapLines(job.sizes, job.gap, job.width);
  job.text.replaceChildren(...lines.map(function (line, index) {
    const words = line.map(function (each) { return job.words[each]; }).join(" ");
    return summaryNode("tspan", { x: x, dy: index ? job.step : 0 }, words);
  }));
  return lines.length;
}

// Shows the picture in one layout: moves every part to its place for it, sets travel distances, wraps the long
// texts and captions, then picks up the animations again (parts that only exist in one layout come and go).
function playerSetLayout(state, layout) {
  const svg = state.svg;
  state.layout = layout;
  svg.setAttribute("viewBox", PLAYER_LAYOUTS[layout]);
  svg.classList.toggle("summary-wide", layout === "wide");
  svg.classList.toggle("summary-tall", layout === "tall");
  const which = layout === "wide" ? 0 : 1;

  for (const part of svg.querySelectorAll("[data-wide]")) {
    part.setAttribute("transform", part.getAttribute("data-" + layout));
  }
  for (const part of svg.querySelectorAll("[data-move]")) {
    const numbers = part.getAttribute("data-move").split(" ").map(Number);
    part.style.setProperty("--dx", numbers[which * 2] + "px");
    part.style.setProperty("--dy", numbers[which * 2 + 1] + "px");
  }
  for (const part of svg.querySelectorAll("[data-zoom]")) {
    const numbers = part.getAttribute("data-zoom").split(" ").map(Number);
    part.style.setProperty("--zx", numbers[which * 3] + "px");
    part.style.setProperty("--zy", numbers[which * 3 + 1] + "px");
    part.style.setProperty("--zs", numbers[which * 3 + 2]);
  }
  const box = PLAYER_CAPTIONS[layout];
  const jobs = Array.from(svg.querySelectorAll("[data-wrap]"), function (text) {
    return playerWrapPrepare(text, Number(text.getAttribute("data-wrap").split(" ")[which]));
  });
  const captionJobs = state.captions.map(function (caption) {
    caption.setAttribute("x", box.x);
    return playerWrapPrepare(caption, box.width, PLAYER_CAPTION_LINE);
  });
  jobs.concat(captionJobs).forEach(playerWrapMeasure);
  jobs.forEach(playerWrapWrite);
  captionJobs.forEach(function (job) {
    const lines = playerWrapWrite(job);
    job.text.setAttribute("y", box.middle - (lines - 1) * PLAYER_CAPTION_LINE / 2 + 10);
  });
  // Each caption sits in its own box, like film subtitles: read every caption's size first, then size the boxes.
  const sizes = state.captions.map(function (caption) { return caption.getBBox(); });
  state.captions.forEach(function (caption, index) {
    const size = sizes[index];
    const backing = caption.previousSibling;
    backing.setAttribute("x", (size.x - 12).toFixed(1));
    backing.setAttribute("y", (size.y - 8).toFixed(1));
    backing.setAttribute("width", (size.width + 24).toFixed(1));
    backing.setAttribute("height", (size.height + 16).toFixed(1));
  });

  state.animations = svg.getAnimations({ subtree: true });
  if (state.playing) {
    playerPlay(state, playerNow(state));
  } else {
    playerShow(state, state.time);
  }
}

function playerNow(state) {
  if (!state.playing) {
    return state.time;
  }
  return (document.timeline.currentTime - state.startedAt) / 1000;
}

// Freezes the picture at a moment (in seconds).
function playerShow(state, seconds) {
  state.playing = false;
  state.soundLast = null; // a still: nothing to play until playing starts again
  state.time = Math.max(0, Math.min(seconds, state.summary.length));
  for (const animation of state.animations) {
    animation.pause();
    animation.currentTime = state.time * 1000;
  }
  playerUpdate(state);
}

// Plays from a moment. Every animation gets the same start time, so they stay in step.
function playerPlay(state, from) {
  if (state.fresh || from >= state.summary.length) {
    from = 0;
  }
  state.fresh = false;
  playerCloseCheckpoint(state);
  state.playing = true;
  state.lastNow = from; // so the pause stops it only when it plays up to it from before
  state.startedAt = document.timeline.currentTime - from * 1000;
  state.soundLast = from - 0.001; // so a sound right on this moment (a chapter's first) still plays
  for (const animation of state.animations) {
    animation.startTime = state.startedAt;
  }
  playerUpdate(state);
  if (!state.looping) {
    state.looping = true;
    requestAnimationFrame(function () { playerTick(state); });
  }
}

// Runs once a frame while playing: moves the clock and chapter mark on, and stops at the end or when the box has
// left the screen (its animations are gone then, and a fresh box is built when the primer opens again).
function playerTick(state) {
  if (!state.playing) {
    state.looping = false;
    return;
  }
  if (!playerIsShown(state)) {
    state.playing = false;
    state.looping = false;
    return;
  }
  const now = playerNow(state);
  // The "Your turn" pause: stop exactly on it when playing reaches it from before (jumping past it skips it, and
  // Carry on plays on from it, so it never asks twice in one play-through).
  const checkpoint = state.summary.checkpoint;
  const due = checkpoint && state.lastNow < checkpoint.at && now >= checkpoint.at;
  state.lastNow = now;
  if (due) {
    state.looping = false;
    playerSounds(state, checkpoint.at);
    playerShow(state, checkpoint.at);
    playerOpenCheckpoint(state);
    return;
  }
  if (now >= state.summary.length) {
    state.looping = false;
    // Watched: only when playing reaches the end (not a seek, a chapter key or End jumping there).
    PLAYER_WATCHED.add(state.name);
    playerSounds(state, state.summary.length);
    playerSound(state, "end");
    playerShow(state, state.summary.length);
    // Play/Pause stays at the end, but a keyboard user who was on it is taken to the end card's first key.
    if (document.activeElement === state.playButton && !state.endCard.hidden) {
      state.endCard.querySelector("a, button").focus({ preventScroll: true });
    }
    return;
  }
  playerSounds(state, now);
  playerUpdate(state);
  requestAnimationFrame(function () { playerTick(state); });
}

// Sets an element's words only when they change (this runs every frame while playing).
function playerSetText(element, words) {
  if (element.textContent !== words) {
    element.textContent = words;
  }
}

// A key with a symbol (drawn in CSS, hidden from screen readers) before its words.
function playerKey(className) {
  const key = document.createElement("button");
  key.type = "button";
  key.className = className;
  const icon = document.createElement("span");
  icon.className = "summary-icon";
  icon.setAttribute("aria-hidden", "true");
  const label = document.createElement("span");
  label.className = "summary-label";
  key.append(icon, label);
  return key;
}

// Sets a key's words and its symbol: "play" (a triangle), "pause" (two bars) or "none".
function playerSetKey(key, words, icon) {
  playerSetText(key.lastChild, words);
  if (key.firstChild.getAttribute("data-icon") !== icon) {
    key.firstChild.setAttribute("data-icon", icon);
  }
}

// Brings the box in line with the moment shown: the centre Play key and Play/Pause, the card or the full picture,
// the end card, the clock and the chapter mark.
function playerUpdate(state) {
  const now = playerNow(state);
  const length = state.summary.length;
  const ended = !state.playing && now >= length;
  // Whatever has focus now, so it can be moved on if the control it is on is about to go.
  const active = document.activeElement;
  const controls = state.playButton.parentNode;

  playerSetKey(state.playButton, state.playing ? "Pause" : "Play", state.playing ? "pause" : "play");
  state.svg.classList.toggle("summary-fresh", state.fresh);

  // Before the first Play in the tall layout the box is a small card. Otherwise Play/Pause is always at the start of
  // the controls row, and the centre Play key (the start key) sits on the picture whenever it is stopped: before the
  // first Play and when paused, but not while the pause asks or the end card shows (they use the middle of the
  // picture), nor while the seek slider is dragged on a playing summary (it plays on when let go).
  const collapsed = state.layout === "tall" && state.fresh && !state.opened;
  const endShown = ended && !state.fresh && !state.reduced; // reduced motion: stills only, so no end card either
  const startShown = collapsed ||
    (!state.reduced && !state.playing && !endShown && !state.checkpointOpen && state.seekResume !== true);
  const playHidden = state.reduced || collapsed;
  // Clicking the picture plays or pauses it, except where its keys are the way on (see playerBox).
  state.pictureClicks = !state.reduced && !collapsed && !endShown && !state.checkpointOpen;
  state.frame.classList.toggle("summary-clickable", state.pictureClicks);
  state.box.classList.toggle("summary-collapsed", collapsed);
  state.box.classList.toggle("summary-start-shown", startShown);
  // On the picture the centre Play only repeats Play/Pause (two "Play" keys in a row), so it is a mouse and touch
  // target, kept out of the Tab order and hidden from screen readers; on the card it is the only key, so it is a key.
  if (!collapsed !== (state.startButton.getAttribute("tabindex") === "-1")) {
    if (collapsed) {
      state.startButton.removeAttribute("tabindex");
      state.startButton.removeAttribute("aria-hidden");
    } else {
      state.startButton.setAttribute("tabindex", "-1");
      state.startButton.setAttribute("aria-hidden", "true");
    }
  }
  playerSetKey(state.startButton, collapsed
    ? (state.reduced ? "Show the summary" : "Play")
    : state.fresh ? "Play · " + playerClockText(length) : "Play",
  collapsed && state.reduced ? "none" : "play");
  state.playButton.hidden = playHidden;
  if (state.soundKey) {
    state.soundKey.hidden = state.reduced; // reduced motion: stills only, so nothing ever sounds
  }
  state.endCard.hidden = !endShown;
  // The seek slider on the progress line: there once playing has started, paused too (not before the first Play,
  // not while the pause asks its question, and not with reduced motion, where the chapter keys show stills). While a
  // student drags it, it keeps their value.
  const seekShown = !state.fresh && !collapsed && !state.reduced && !state.checkpointOpen;
  state.seek.hidden = !seekShown;
  if (state.seekResume === null) {
    const value = String(Math.round(now * 10) / 10);
    if (state.seek.value !== value) {
      state.seek.value = value;
    }
  }
  const seekText = playerClockText(now) + " of " + playerClockText(length);
  if (state.seek.getAttribute("aria-valuetext") !== seekText) {
    state.seek.setAttribute("aria-valuetext", seekText);
  }
  state.frame.classList.toggle("summary-dimmed", endShown || state.checkpointOpen);
  // Each pause comes just as the caption teaching its answer ends, so while it asks the picture's words and the
  // subtitle hide (CSS), leaving only its dimmed shapes.
  state.frame.classList.toggle("summary-asking", state.checkpointOpen);
  state.watchedMark.hidden = !PLAYER_WATCHED.has(state.name);

  playerSetText(state.clock, (state.fresh ? "0:00" : playerClockText(now)) + " / " + playerClockText(length));

  let chapter = 0;
  if (!state.fresh) {
    state.summary.chapters.forEach(function (each, index) {
      if (now >= each.start) chapter = index;
    });
  }
  if (chapter !== state.chapter || !state.chapterButtons[chapter].hasAttribute("aria-current")) {
    state.chapter = chapter;
    state.chapterButtons.forEach(function (button, index) {
      if (index === chapter) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
    // Keep the current chapter in view in its sideways row (scrolling the row only, never the page). The row is
    // positioned (css/style.css), so each item's offsetLeft is measured inside it.
    const list = state.chapterList;
    const item = state.chapterButtons[chapter].parentNode;
    if (item.offsetLeft < list.scrollLeft) {
      list.scrollLeft = item.offsetLeft;
    } else if (item.offsetLeft + item.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollLeft = item.offsetLeft + item.offsetWidth - list.clientWidth;
    }
  }

  // Focus never falls to the page when the control it was on goes (the centre Play key went as playing started, the
  // pause or the end card closed, reduced motion was turned on, or the screen turned and the card came back): it
  // moves to the end card's first key if it shows, otherwise to the card's key, otherwise to Play/Pause, otherwise
  // (reduced motion) to the current chapter.
  const lost = (active === state.playButton && playHidden) ||
    (active === state.startButton && (!startShown || !collapsed)) ||
    (collapsed && controls.contains(active)) ||
    (!state.checkpointOpen && state.checkpointParts.panel.contains(active)) ||
    (!endShown && state.endCard.contains(active)) ||
    (active === state.seek && !seekShown) ||
    (state.soundKey !== null && active === state.soundKey && state.soundKey.hidden) ||
    // A size or full-screen key that CSS has just hidden (the screen turned and the picture went tall).
    (state.view !== null && state.view.contains(active) && getComputedStyle(state.view).display === "none");
  if (lost) {
    const target = endShown ? state.endCard.querySelector("a, button")
      : collapsed ? state.startButton
      : !playHidden ? state.playButton : state.chapterButtons[chapter];
    target.focus({ preventScroll: true });
  }
}

// The transcript: under each chapter's name, its captions as a paragraph and the on-screen words marked
// data-transcript (in the picture) as a list, in the order they appear. Built from the same words as the picture.
function playerTranscript(summary, svg) {
  const items = summary.captions.map(function (caption) {
    return { at: caption.at, words: caption.text, kind: "P" };
  });
  for (const part of svg.querySelectorAll("[data-transcript]")) {
    items.push({ at: Number(part.closest("[data-in]").getAttribute("data-in")), words: playerPartWords(part), kind: "UL" });
  }
  // The pause, with its answers and the right one, so the transcript asks it too.
  const checkpoint = summary.checkpoint;
  if (checkpoint) {
    const answers = checkpoint.options.map(function (option) { return option.text; });
    const right = checkpoint.options.find(function (option) { return option.right; });
    items.push({
      at: checkpoint.at, kind: "TURN",
      words: checkpoint.question + (checkpoint.evidence ? " " + checkpoint.evidence : "") + " Answers: " +
        answers.slice(0, -1).join(", ") + " or " + answers[answers.length - 1] + ". Answer: " + right.text + ". " +
        checkpoint.why
    });
  }
  items.sort(function (a, b) { return a.at - b.at; });

  const content = document.createElement("div");
  content.className = "summary-transcript-text";
  summary.chapters.forEach(function (chapter, index) {
    const next = summary.chapters[index + 1];
    const end = next ? next.start : Infinity;
    const heading = document.createElement("h3");
    heading.textContent = chapter.title;
    content.appendChild(heading);
    let run = null;
    for (const item of items.filter(function (each) { return each.at >= chapter.start && each.at < end; })) {
      const kind = item.kind;
      if (kind === "TURN") {
        const turn = document.createElement("p");
        turn.className = "summary-transcript-turn";
        const label = document.createElement("strong");
        label.textContent = "Your turn: ";
        turn.append(label, item.words);
        content.appendChild(turn);
        run = null;
        continue;
      }
      if (!run || run.tagName !== kind) {
        run = document.createElement(kind);
        content.appendChild(run);
      }
      if (kind === "P") {
        run.textContent = run.textContent ? run.textContent + " " + item.words : item.words;
      } else {
        const point = document.createElement("li");
        point.textContent = item.words;
        run.appendChild(point);
      }
    }
  });
  // A transcript starts by saying what the pretend .example ending means (js/pretend.js) when it, or the picture,
  // has one. Each block is tested on its own, because their words run together in textContent.
  const words = Array.from(content.querySelectorAll("h3, p, li"), function (block) { return block.textContent; })
    .concat(Array.from(svg.querySelectorAll("text"), function (text) { return text.textContent; }));
  if (pretendHas(words)) {
    content.prepend(pretendNote("summary-transcript-pretend"));
  }
  return content;
}

// The summary as the player plays it: with an opening, everything else moves later by the opening's length (chapter 1
// still starts at 0:00 and includes it), and the opening's poster is the picture shown before Play.
function playerTimeline(source, quizHref) {
  const offset = source.opening ? source.opening.length : 0;
  const later = function (seconds) { return Number((seconds + offset).toFixed(2)); };
  const effects = source.effects || {};
  return {
    offset: offset,
    quizHref: quizHref,
    length: later(source.length),
    poster: source.opening ? source.opening.poster : later(source.poster),
    // With reduced motion there is no Play, so the still shown first is the summary's own (complete) picture.
    still: later(source.poster),
    chapters: source.chapters.map(function (chapter, index) {
      return { title: chapter.title, start: index === 0 ? 0 : later(chapter.start) };
    }),
    captions: (source.opening ? source.opening.captions : []).concat(source.captions.map(function (caption) {
      const moved = { at: later(caption.at), text: caption.text };
      if (caption.until !== undefined) moved.until = later(caption.until);
      return moved;
    })),
    checkpoint: source.checkpoint ? Object.assign({}, source.checkpoint, { at: later(source.checkpoint.at) }) : null,
    attacks: (effects.attacks || []).map(later),
    allClear: effects.allClear === undefined ? null : later(effects.allClear),
    zooms: (effects.zooms || []).map(function (zoom) { return Object.assign({}, zoom, { at: later(zoom.at) }); }),
    sounds: playerSoundCues(source, later)
  };
}

// When each sound plays (js/sound.js): the opening's cues as they are, the summary's own cues moved later past the
// opening, and the sounds every summary shares for its effects (an attack's buzz, the all-clear's chord, the
// camera's whoosh), in time order.
function playerSoundCues(source, later) {
  const effects = source.effects || {};
  const moved = function (cue) { return Object.assign({}, cue, { at: later(cue.at) }); };
  return ((source.opening && source.opening.sounds) || [])
    .concat((source.sounds || []).map(moved))
    .concat((effects.attacks || []).map(function (at) { return { at: later(at), sound: "attack" }; }))
    .concat(effects.allClear === undefined ? [] : [{ at: later(effects.allClear), sound: "clear" }])
    .concat((effects.zooms || []).map(function (zoom) { return { at: later(zoom.at), sound: "whoosh" }; }))
    .sort(function (a, b) { return a.at - b.at; });
}

// Plays the sounds between the moment they were last played up to and `upTo`, in order, then remembers `upTo`.
// Only a small step plays anything (a jump or seek sets soundLast to null, or starts it again from its new moment),
// so a jump never plays every sound it skipped. While the box is scrolled out of view the moments still pass, but
// silently (a sound only marks something you can see), so it carries on from the current moment when it is back.
function playerSounds(state, upTo) {
  const last = state.soundLast;
  if (last !== null && upTo >= last && upTo - last <= 1.5) {
    for (const cue of state.summary.sounds) {
      if (cue.at > last && cue.at <= upTo) {
        playerSound(state, cue.sound, cue.step);
      }
    }
  }
  state.soundLast = upTo;
}

// Plays one sound for this box, only while some of it is on screen (state.inView, kept by an IntersectionObserver).
function playerSound(state, name, step) {
  if (state.inView) {
    soundPlay(name, step);
  }
}

// Draws the picture: the summary's own parts (moved later past the opening, inside its camera pushes and shakes),
// then the opening on top, then the flashes.
function playerDraw(svg, source, timeline) {
  const body = summaryNode("g", { class: "summary-body" });
  source.draw(body);
  if (timeline.offset) {
    for (const part of body.querySelectorAll("[data-in], [data-out], [data-at]")) {
      for (const name of ["data-in", "data-out", "data-at"]) {
        if (part.hasAttribute(name)) {
          part.setAttribute(name, Number((Number(part.getAttribute(name)) + timeline.offset).toFixed(2)));
        }
      }
    }
    // Nothing of the summary itself shows during the opening; the two cross-fade.
    body.setAttribute("class", "summary-body summary-fade");
    body.setAttribute("data-in", Math.max(0, timeline.offset - 0.4));
  }
  let camera = body;
  timeline.zooms.forEach(function (zoom) {
    camera = summaryZoom(zoom.at, zoom.dur, zoom.wide, zoom.tall, [camera]);
  });
  timeline.attacks.forEach(function (at) {
    camera = summaryShake(at, [camera]);
  });
  svg.appendChild(camera);
  if (source.opening) {
    const opening = summaryNode("g", { class: "summary-opening summary-fade", "data-in": 0, "data-out": Math.max(0, timeline.offset - 0.4) });
    source.opening.draw(opening);
    svg.appendChild(opening);
  }
  timeline.attacks.forEach(function (at) {
    svg.appendChild(summaryFlash("wrong", at));
  });
  if (timeline.allClear !== null) {
    svg.appendChild(summaryFlash("correct", timeline.allClear));
  }
}

// The "Your turn" panel over the picture: built once, filled when the pause comes.
function playerCheckpointPanel() {
  const panel = document.createElement("div");
  panel.className = "summary-panel summary-checkpoint";
  panel.setAttribute("role", "group");
  panel.setAttribute("aria-labelledby", "summary-checkpoint-question");
  panel.hidden = true;
  const kicker = document.createElement("p");
  kicker.className = "summary-kicker";
  kicker.textContent = "Your turn";
  const question = document.createElement("h3");
  question.id = "summary-checkpoint-question";
  question.tabIndex = -1;
  const evidence = document.createElement("p");
  evidence.className = "summary-evidence";
  const options = document.createElement("div");
  options.className = "summary-options";
  const why = document.createElement("div");
  why.id = "summary-checkpoint-why";
  why.className = "summary-why";
  why.setAttribute("aria-live", "polite");
  const row = document.createElement("div");
  row.className = "summary-panel-row";
  const carryOn = playerKey("button-link summary-carry-on");
  playerSetKey(carryOn, "Carry on", "play");
  carryOn.setAttribute("aria-describedby", "summary-checkpoint-why");
  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "summary-transcript-toggle summary-skip";
  skip.textContent = "Skip this";
  row.append(carryOn, skip);
  panel.append(kicker, question, evidence, options, why, row);
  return { panel: panel, question: question, evidence: evidence, options: options, why: why, carryOn: carryOn, skip: skip };
}

// Writes words with a chance to break after every "." and "/" (as the primer's examples do), so an address wraps.
function playerBreakable(element, words) {
  const pieces = [];
  for (const piece of words.split(/(?<=[./])/)) {
    pieces.push(piece, document.createElement("wbr"));
  }
  element.textContent = "";
  element.append(...pretendMark(pieces)); // marked as one text, so a pretend .example ending is found across pieces
}

// Stops on the pause: fills the panel, dims the picture and puts focus on the question.
function playerOpenCheckpoint(state) {
  const checkpoint = state.summary.checkpoint;
  const parts = state.checkpointParts;
  state.checkpointOpen = true;
  parts.question.textContent = checkpoint.question;
  parts.evidence.hidden = !checkpoint.evidence;
  playerBreakable(parts.evidence, checkpoint.evidence || "");
  parts.options.textContent = "";
  parts.why.textContent = "";
  parts.why.removeAttribute("data-result");
  parts.carryOn.hidden = true;
  parts.skip.hidden = false;
  // The answers in their written order, like a two-answer quiz question (a habit never lands on the wrong one).
  const buttons = checkpoint.options.map(function (option) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button-link secondary summary-option";
    button.textContent = option.text;
    button.addEventListener("click", function () {
      playerSound(state, option.right ? "right" : "wrong");
      buttons.forEach(function (each, index) {
        const right = checkpoint.options[index].right;
        each.disabled = true;
        each.textContent = (right ? "✓ " : each === button ? "✗ " : "") + checkpoint.options[index].text;
        each.classList.toggle("summary-right", right);
        each.classList.toggle("summary-wrong", each === button && !right);
      });
      const title = document.createElement("p");
      title.className = "summary-why-title";
      title.textContent = option.right ? "✓ Spot on!" : "✗ Not quite";
      const reason = document.createElement("p");
      reason.textContent = checkpoint.why;
      parts.why.dataset.result = option.right ? "right" : "wrong";
      parts.why.append(title, reason);
      parts.skip.hidden = true;
      parts.carryOn.hidden = false;
      // Scrolling allowed: on a short picture the panel scrolls inside itself, and Carry on may be below its fold.
      parts.carryOn.focus();
    });
    return button;
  });
  parts.options.append(...buttons);
  // Focus moves to the question only if it was in the summary (or nowhere): a student who has scrolled on and is
  // reading or tabbing through the primer keeps their place, and finds the pause waiting when they come back.
  const active = document.activeElement;
  const followed = !active || active === document.body || state.box.contains(active);
  parts.panel.hidden = false;
  playerSound(state, "turn");
  playerUpdate(state);
  if (followed) {
    parts.question.focus({ preventScroll: true });
  }
}

function playerCloseCheckpoint(state) {
  if (state.checkpointOpen) {
    state.checkpointOpen = false;
    state.checkpointParts.panel.hidden = true;
  }
}

// Scrolls the page so the picture's subtitles, and the key that has focus (Pause, or a chapter), are on screen when
// playing starts or the card opens. The captions matter more than the top of the picture:
//   - the picture and the key fit on the screen: all of it shows (scrolling as little as needed);
//   - only the picture fits (an upright phone): the key's bottom goes to the screen's bottom, so the subtitles show
//     just above it;
//   - the picture is taller than the screen (a phone turned sideways, where the wide picture can't be any smaller
//     without its words going under 14px): its bottom edge, the subtitles, goes to the screen's bottom.
// Instant with reduced motion; never in full screen, where the box scrolls by itself.
function playerReveal(state, key) {
  if (playerIsFull(state) || !playerIsShown(state)) {
    return;
  }
  const screen = window.innerHeight;
  const edge = 8; // a little room, so nothing sits right on the screen's edge
  const picture = state.frame.getBoundingClientRect();
  const keyBox = key && key.getClientRects().length ? key.getBoundingClientRect() : picture;
  const top = Math.min(picture.top, keyBox.top);
  const bottom = Math.max(picture.bottom, keyBox.bottom);
  // The subtitle strip's top (wide: 120 of 720; tall: 174 of 960). When the picture can't all show, a page already
  // scrolled so the strip (and the key) are on screen is left where it is.
  const stripTop = picture.bottom - picture.height * (state.layout === "wide" ? 120 / 720 : 174 / 960);
  let by = 0;
  if (bottom - top + edge * 2 <= screen) {
    if (bottom > screen - edge) by = bottom - (screen - edge);
    else if (top < edge) by = top - edge;
  } else if (picture.height <= screen) {
    if (stripTop < 0 || bottom > screen) by = bottom - (screen - edge);
  } else if (stripTop < 0 || picture.bottom > screen) {
    by = picture.bottom - screen;
  }
  if (Math.abs(by) >= 1) {
    window.scrollBy({ top: by, behavior: state.reduced ? "instant" : "smooth" });
  }
}

// Carry on (or Skip this, or Play) after the pause: plays on from it, with focus on Pause.
function playerCarryOn(state) {
  playerPlay(state, state.summary.checkpoint.at);
  state.playButton.focus({ preventScroll: true });
  playerReveal(state, state.playButton);
}

// The seek slider: a real range input laid over the picture's progress line, so the line can be dragged or
// clicked like a video's seek bar, and used with the keyboard (arrow keys 5 s, Page Up/Down 15 s, Home, End).
function playerSeekSlider(length) {
  const seek = document.createElement("input");
  seek.type = "range";
  seek.className = "summary-seek";
  seek.min = "0";
  seek.max = String(length);
  seek.step = "any";
  seek.value = "0";
  seek.setAttribute("aria-label", "Seek");
  seek.hidden = true;
  return seek;
}

// Moves to a moment from the slider. While it moves the picture follows, still; when the student lets go it plays
// on if it was playing before. Seeking past the pause skips it, as a chapter key does.
function playerSeekTo(state, seconds, done) {
  if (state.seekResume === null) {
    state.seekResume = state.playing;
  }
  state.fresh = false;
  state.opened = true;
  playerCloseCheckpoint(state);
  const resume = state.seekResume;
  if (done) {
    state.seekResume = null;
  }
  if (done && resume && seconds < state.summary.length) {
    playerPlay(state, seconds);
  } else {
    playerShow(state, seconds);
  }
}

// The end card: on to the quiz, or watch again. Without a quiz address it only offers Watch again.
function playerEndCard(quizHref) {
  const card = document.createElement("div");
  card.className = "summary-panel summary-end";
  card.setAttribute("role", "group");
  card.setAttribute("aria-labelledby", "summary-end-title");
  card.hidden = true;
  const kicker = document.createElement("p");
  kicker.className = "summary-kicker";
  kicker.textContent = "You've watched the summary";
  const heading = document.createElement("h3");
  heading.id = "summary-end-title";
  heading.textContent = "Ready to test yourself?";
  const row = document.createElement("div");
  row.className = "summary-panel-row";
  if (quizHref) {
    const quiz = document.createElement("a");
    quiz.className = "button-link";
    quiz.href = quizHref;
    const arrow = document.createElement("span");
    arrow.className = "next-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    quiz.append("Start the quiz ", arrow);
    row.appendChild(quiz);
  }
  const again = document.createElement("button");
  again.type = "button";
  again.className = "button-link secondary summary-again";
  again.textContent = "Watch again";
  row.appendChild(again);
  card.append(kicker, heading, row);
  return card;
}

// Builds the player box for a summary, or returns null when there is no summary by that name.
// The box still needs playerStart once it is on the page (wrapping text needs to measure it).
function playerBox(name, quizHref) {
  const source = SUMMARIES[name];
  if (!source) {
    return null;
  }
  const summary = playerTimeline(source, quizHref);
  const reducedQuery = window.matchMedia(PLAYER_REDUCED_QUERY);
  const reduced = reducedQuery.matches;

  // The box is a grid (css/style.css): the heading line (title and transcript button), the picture with the start
  // key over it, the controls row, then the transcript. On a phone, before the first Play, the same parts make a
  // small card.
  const box = document.createElement("section");
  box.className = "summary question-panel";
  box.setAttribute("aria-labelledby", "summary-title");
  const head = document.createElement("div");
  head.className = "summary-head";
  const title = document.createElement("h2");
  title.id = "summary-title";
  const length = document.createElement("span");
  length.className = "summary-length";
  // Non-breaking spaces keep "· 1 min 35 s" and "· Watched ✓" each on one line when the heading wraps.
  length.textContent = " · " + playerLengthText(summary.length).replace(/ /g, " ");
  const watchedMark = document.createElement("span");
  watchedMark.className = "summary-watched";
  watchedMark.textContent = " · Watched ✓";
  title.append("Watch the summary", length, watchedMark);
  head.appendChild(title);
  // The size and full-screen keys follow the title (laptops and tablets only); playerViewKeys fills them in once
  // the box's state exists.

  const transcriptToggle = document.createElement("button");
  transcriptToggle.type = "button";
  transcriptToggle.className = "summary-transcript-toggle";
  transcriptToggle.setAttribute("aria-expanded", "false");
  transcriptToggle.setAttribute("aria-controls", "summary-transcript");
  transcriptToggle.textContent = "Read the transcript";

  // The picture: hidden from screen readers, who get the transcript instead.
  const frame = document.createElement("div");
  frame.className = "summary-frame";
  const svg = summaryNode("svg", { class: "summary-picture", "aria-hidden": "true", focusable: "false", "data-length": summary.length });
  svg.appendChild(summaryIcons());
  try {
    playerDraw(svg, source, summary);
  } catch (error) {
    // A summary that can't be drawn shows no box, so its primer still reads as before.
    console.error("Summary \"" + name + "\" could not be drawn", error);
    return null;
  }
  // The subtitle strip along the bottom of the picture: a black band whose top edge is the progress line, with
  // each caption in its own box, so the words read as part of the video.
  svg.append(
    summaryNode("rect", { class: "summary-fill-code", y: 600, width: 1280, height: 120, "data-only": "wide" }),
    summaryNode("rect", { class: "summary-fill-code", y: 786, width: 540, height: 174, "data-only": "tall" }),
    summaryNode("rect", { class: "summary-fill-border", y: 600, width: 1280, height: 6, "data-only": "wide" }),
    summaryNode("rect", { class: "summary-fill-border", y: 786, width: 540, height: 6, "data-only": "tall" }),
    summaryNode("rect", { class: "summary-fill-accent summary-progress", y: 600, width: 1280, height: 6, "data-only": "wide" }),
    summaryNode("rect", { class: "summary-fill-accent summary-progress", y: 786, width: 540, height: 6, "data-only": "tall" })
  );
  const captions = summary.captions.map(function (caption) {
    const timing = { class: "summary-fade summary-subtitle", "data-in": caption.at };
    if (caption.until !== undefined) {
      timing["data-out"] = caption.until;
    }
    const words = summaryNode("text", { class: "summary-caption" }, caption.text);
    svg.appendChild(summaryNode("g", timing, [summaryNode("rect", { class: "summary-caption-box", rx: 10 }), words]));
    return words;
  });
  frame.appendChild(svg);
  const seek = playerSeekSlider(summary.length);
  frame.appendChild(seek);

  // The start key, the centre Play: on the picture whenever it is stopped ("Play · 1:29" before the first Play,
  // "Play" when paused), and the card's own key on a phone. playerUpdate sets its words and shows it. Over the
  // picture too: the "Your turn" pause and the end card.
  const startButton = playerKey("button-link summary-start");
  const checkpointParts = playerCheckpointPanel();
  const endCard = playerEndCard(quizHref);

  // The controls row: Play/Pause, the clock, then the chapters in one row that scrolls sideways.
  const controls = document.createElement("div");
  controls.className = "summary-controls";
  const playButton = playerKey("button-link summary-play");
  playButton.hidden = true; // playerUpdate shows it (always, except on the phone card and with reduced motion)
  const clock = document.createElement("span");
  clock.className = "summary-clock";
  clock.setAttribute("aria-hidden", "true");
  const nav = document.createElement("nav");
  nav.className = "summary-chapters";
  nav.setAttribute("aria-label", "Summary chapters");
  const list = document.createElement("ol");
  list.setAttribute("role", "list");
  nav.appendChild(list);
  controls.append(playButton, clock, nav);
  // The Sound key (js/sound.js), right after Play: the same on/off choice as the banner's key, so turning it on
  // here turns it on for every summary. There is none when the site owner has switched sound off.
  let soundKey = null;
  let soundUnlisten = null;
  if (soundAvailable()) {
    soundKey = document.createElement("button");
    soundKey.type = "button";
    soundKey.className = "button-link secondary summary-sound";
    soundKey.textContent = "Sound";
    soundUnlisten = soundWire(soundKey);
    controls.insertBefore(soundKey, clock);
  }

  const transcriptText = playerTranscript(summary, svg);
  transcriptText.id = "summary-transcript";
  transcriptText.hidden = true;

  // The pause and the end card share an overlay the size of the picture (it never makes the picture's row taller).
  const overlay = document.createElement("div");
  overlay.className = "summary-overlay";
  overlay.append(checkpointParts.panel, endCard);
  box.append(head, transcriptToggle, frame, startButton, overlay, controls, transcriptText);

  const state = {
    summary: summary, box: box, svg: svg, captions: captions, playButton: playButton, clock: clock,
    startButton: startButton, transcriptToggle: transcriptToggle, transcriptText: transcriptText,
    chapterButtons: [], chapterList: list, chapter: -1, layout: "wide", time: summary.poster, playing: false,
    fresh: true, opened: false, startedAt: 0, looping: false, animations: [], reduced: reduced,
    name: name, frame: frame, checkpointParts: checkpointParts, checkpointOpen: false, lastNow: 0, endCard: endCard,
    pictureClicks: false,
    watchedMark: watchedMark, seek: seek, seekResume: null, soundKey: soundKey, soundLast: null,
    sizeKeys: null, fullKey: null, view: null, filling: false, wantFull: false, fullTimer: null, inView: true, viewWatcher: null
  };
  // Is any of the box on screen? Its sounds wait while it is scrolled out of view (the picture plays on).
  state.viewWatcher = new IntersectionObserver(function (entries) {
    state.inView = entries[entries.length - 1].isIntersecting;
  });
  state.viewWatcher.observe(box);
  head.appendChild(playerViewKeys(state));
  playerShowSize(state);

  // Full screen ends cleanly: the browser's Esc (fullscreenchange), Esc in the window-filling fallback, and any
  // change of address (leaving the primer, even by the end card's quiz link: the primer screen is only hidden, so a
  // full-screen box would show a blank screen). state.stop removes these.
  const onFullChange = function () {
    if (document.fullscreenElement === state.box) {
      clearTimeout(state.fullTimer); // the browser answered: no fallback needed
    } else if (state.wantFull && !state.filling) {
      state.wantFull = false; // left the browser's full screen with Esc
    }
    if (document.fullscreenElement === state.box && state.filling) {
      // The real full screen arrived after the fallback took over: let it take over again.
      state.filling = false;
      state.box.classList.remove("summary-fill");
      document.documentElement.classList.remove("summary-no-scroll");
    }
    const was = state.fullKey.getAttribute("aria-pressed") === "true";
    playerShowFull(state);
    if (was && !playerIsFull(state) && playerIsShown(state)) {
      state.fullKey.focus({ preventScroll: true }); // left with Esc: back on the key
    }
  };
  const onEscape = function (event) {
    if (event.key === "Escape" && state.filling) {
      playerFullScreen(state, false);
    }
  };
  const onLeave = function () {
    if (playerIsFull(state) || state.wantFull) {
      playerFullScreen(state, false); // also cancels a request the browser hasn't answered yet
    }
  };
  document.addEventListener("fullscreenchange", onFullChange);
  document.addEventListener("keydown", onEscape);
  window.addEventListener("hashchange", onLeave);

  seek.addEventListener("input", function () { playerSeekTo(state, Number(seek.value), false); });
  seek.addEventListener("change", function () { playerSeekTo(state, Number(seek.value), true); });
  // A drag let go where it started fires no change, and a touch the browser turns into a scroll is cancelled: either
  // would leave the drag open (no centre Play, and the slider no longer following), so letting go always ends it.
  const endDrag = function () {
    if (state.seekResume !== null) {
      playerSeekTo(state, Number(seek.value), true);
    }
  };
  seek.addEventListener("pointerup", endDrag);
  seek.addEventListener("pointercancel", endDrag);
  seek.addEventListener("keydown", function (event) {
    const steps = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -15, PageUp: 15 };
    let to = null;
    if (event.key in steps) to = playerNow(state) + steps[event.key];
    else if (event.key === "Home") to = 0;
    else if (event.key === "End") to = summary.length;
    if (to === null) return;
    event.preventDefault();
    to = Math.max(0, Math.min(summary.length, to));
    seek.value = String(to);
    playerSeekTo(state, to, true);
  });
  playerStates.set(box, state);

  // The start key plays from the beginning, or on from where it was paused (or, with reduced motion, opens the card
  // to the first picture, still). It goes as playing starts, so focus moves to Pause.
  startButton.addEventListener("click", function () {
    state.opened = true;
    if (state.reduced) {
      state.fresh = false;
      playerShow(state, summary.still);
      state.chapterButtons[0].focus({ preventScroll: true });
      playerReveal(state, state.chapterButtons[0]);
    } else {
      playerPlay(state, state.time); // from the start before the first Play (playerPlay sees to that)
      state.playButton.focus({ preventScroll: true });
      playerReveal(state, state.playButton);
    }
  });

  checkpointParts.carryOn.addEventListener("click", function () { playerCarryOn(state); });
  checkpointParts.skip.addEventListener("click", function () { playerCarryOn(state); });
  endCard.querySelector(".summary-again").addEventListener("click", function () {
    if (state.reduced) {
      playerShow(state, summary.still);
      state.chapterButtons[0].focus({ preventScroll: true });
    } else {
      playerPlay(state, 0);
      state.playButton.focus({ preventScroll: true });
      playerReveal(state, state.playButton);
    }
  });

  transcriptToggle.addEventListener("click", function () {
    const open = transcriptText.hidden;
    transcriptText.hidden = !open;
    transcriptToggle.setAttribute("aria-expanded", String(open));
    transcriptToggle.textContent = open ? "Hide the transcript" : "Read the transcript";
  });

  // Chapters: play from the start of one. With reduced motion, show its last moment, still, instead.
  summary.chapters.forEach(function (chapter, index) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button-link secondary summary-chapter";
    button.textContent = (index + 1) + ". " + chapter.title;
    button.addEventListener("click", function () {
      state.fresh = false;
      state.opened = true;
      playerCloseCheckpoint(state);
      if (state.reduced) {
        const next = summary.chapters[index + 1];
        playerShow(state, (next ? next.start : summary.length) - 0.05);
      } else {
        playerPlay(state, chapter.start);
        playerReveal(state, button);
      }
    });
    item.appendChild(button);
    list.appendChild(item);
    state.chapterButtons.push(button);
  });

  // Play/Pause. Before the first Play and after the end it plays from the start (playerPlay sees to both).
  playButton.addEventListener("click", function () {
    if (state.checkpointOpen) {
      playerCarryOn(state);
    } else if (state.playing) {
      playerShow(state, playerNow(state));
    } else {
      state.opened = true;
      playerPlay(state, state.time);
      playerReveal(state, playButton);
    }
  });

  // Clicking or tapping the picture plays or pauses it, as on a video. It is only a shortcut: the picture is hidden
  // from screen readers, and the keys do the same from the keyboard. Not on the seek slider, the phone card's
  // thumbnail, with reduced motion, or while the pause asks or the end card shows (the picture is dimmed then, and
  // their keys are the way on). Focus stays where it is, unless the key it was on goes (playerUpdate moves it).
  // A double click counts once: its second click (detail 2) is ignored, so double-clicking a key that hides as it
  // starts playing (the centre Play, Carry on, Watch again), whose second click lands on the picture, doesn't pause.
  frame.addEventListener("click", function (event) {
    if (event.target === seek || !state.pictureClicks || event.detail > 1) {
      return;
    }
    if (state.playing) {
      playerShow(state, playerNow(state));
    } else {
      state.opened = true;
      playerPlay(state, state.time);
    }
  });
  // The picture can't take focus, so without this pressing on it would move focus off Play/Pause to the page.
  frame.addEventListener("mousedown", function (event) {
    if (event.target !== seek && state.pictureClicks) {
      event.preventDefault();
    }
  });

  // The site's Pause motion button (app.js) puts motion-paused on <html>; the player watches for it itself, as the
  // digital rain does, and pauses. Turning motion back on doesn't restart it: the student presses Play.
  const pauseWatcher = new MutationObserver(function () {
    if (!box.isConnected) {
      state.stop();
    } else if (state.playing && document.documentElement.classList.contains("motion-paused")) {
      playerShow(state, playerNow(state));
    }
  });
  pauseWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  // Turning a phone (or resizing a window across the layouts' edge) switches layout at the same moment.
  const tall = window.matchMedia(PLAYER_TALL_QUERY);
  const switchLayout = function () {
    if (!box.isConnected) {
      state.stop();
    } else if (playerIsShown(state)) {
      playerSetLayout(state, tall.matches ? "tall" : "wide");
    }
  };
  tall.addEventListener("change", switchLayout);
  state.tallQuery = tall;

  // Follow the device's reduced-motion setting if it changes while the page is open (as the digital rain does):
  // turned on, playing stops and Play goes; turned off, Play comes back (playerUpdate decides which keys show).
  const followReduced = function () {
    if (!box.isConnected) {
      state.stop();
      return;
    }
    state.reduced = reducedQuery.matches;
    if (state.reduced) {
      playerCloseCheckpoint(state); // stills only now, so no pause either
    }
    if (state.fresh && !state.playing) {
      // Before the first Play: the summary's complete picture for stills, the opening's poster under the start key.
      playerShow(state, state.reduced ? state.summary.still : state.summary.poster);
    } else if (state.reduced && state.playing) {
      playerShow(state, playerNow(state));
    } else {
      playerUpdate(state);
    }
  };
  reducedQuery.addEventListener("change", followReduced);

  // Lets go of everything outside the box, so a replaced box can be thrown away (primer.js calls playerStop).
  state.stop = function () {
    state.playing = false;
    if (soundUnlisten) soundUnlisten();
    onLeave(); // a box leaving the page is never left full screen
    state.viewWatcher.disconnect();
    document.removeEventListener("fullscreenchange", onFullChange);
    document.removeEventListener("keydown", onEscape);
    window.removeEventListener("hashchange", onLeave);
    pauseWatcher.disconnect();
    tall.removeEventListener("change", switchLayout);
    reducedQuery.removeEventListener("change", followReduced);
  };

  return box;
}

// The size and full-screen keys for the heading row: a "Picture size" group (Standard, Large; the chosen one is
// pressed) and a Full screen toggle. CSS shows them only where a bigger picture fits (the wide picture on a screen at
// least 600px wide and 501px tall), so phones and the tall picture never get them.
function playerViewKeys(state) {
  const key = function (className, icon, words) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button-link secondary " + className;
    const mark = document.createElement("span");
    mark.className = "summary-view-icon";
    mark.dataset.icon = icon;
    mark.setAttribute("aria-hidden", "true");
    button.append(mark, words);
    return button;
  };
  const view = document.createElement("div");
  view.className = "summary-view";
  const sizes = document.createElement("div");
  sizes.className = "summary-sizes";
  sizes.setAttribute("role", "group");
  sizes.setAttribute("aria-label", "Picture size");
  state.sizeKeys = {};
  PLAYER_SIZES.forEach(function (size) {
    const button = key("summary-size", size, size === "large" ? "Large" : "Standard");
    button.addEventListener("click", function () { playerSetSize(size); });
    state.sizeKeys[size] = button;
    sizes.appendChild(button);
  });
  state.fullKey = key("summary-full", "expand", "Full screen");
  state.fullKey.setAttribute("aria-pressed", "false");
  state.fullKey.addEventListener("click", function () { playerFullScreen(state, !playerIsFull(state)); });
  view.append(sizes, state.fullKey);
  state.view = view;
  return view;
}

// Shows one box at the page's size: its class and which size key is pressed.
function playerShowSize(state) {
  state.box.classList.toggle("summary-large", PLAYER_SIZE === "large");
  PLAYER_SIZES.forEach(function (size) {
    state.sizeKeys[size].setAttribute("aria-pressed", String(size === PLAYER_SIZE));
  });
}

// Chooses Standard or Large for every summary on the page (and the ones opened later, until a reload).
function playerSetSize(size) {
  PLAYER_SIZE = size;
  document.querySelectorAll(".summary").forEach(function (box) {
    const state = playerStates.get(box);
    if (state) playerShowSize(state);
  });
}

// Is this box full screen (the browser's own, or covering the window)?
function playerIsFull(state) {
  return document.fullscreenElement === state.box || state.filling;
}

// Shows the Full screen key's state: pressed, and an icon to leave it, while the box is full screen.
function playerShowFull(state) {
  const on = playerIsFull(state);
  state.fullKey.setAttribute("aria-pressed", String(on));
  state.fullKey.querySelector(".summary-view-icon").dataset.icon = on ? "shrink" : "expand";
}

// Puts the box in full screen, or takes it out. The browser's own full screen where a page may use it; otherwise
// (some older iPads, or inside a frame) the box covers the window and the page behind it stops scrolling. Focus goes
// back to the Full screen key while the box is shown.
function playerFullScreen(state, on) {
  const fill = function (filling) {
    state.filling = filling;
    state.box.classList.toggle("summary-fill", filling);
    document.documentElement.classList.toggle("summary-no-scroll", filling);
    playerShowFull(state);
  };
  // wantFull is what the student last asked for: an answer from the browser that comes after they changed their mind
  // (or left the primer) is undone instead of acted on.
  clearTimeout(state.fullTimer);
  state.wantFull = on;
  if (on) {
    // Opened, so the small card the tall layout shows before the first Play never appears in full screen.
    state.opened = true;
    playerUpdate(state);
    if (document.fullscreenEnabled && typeof state.box.requestFullscreen === "function") {
      state.box.requestFullscreen().then(function () {
        if (!state.wantFull) document.exitFullscreen().catch(function () {});
      }, function () {
        if (state.wantFull && playerIsShown(state)) fill(true);
      });
      // Some embedded browsers never answer the request: fill the window if nothing has happened by then (if the
      // real full screen arrives later, it takes over: see fullscreenchange in playerBox).
      state.fullTimer = setTimeout(function () {
        if (state.wantFull && !playerIsFull(state) && playerIsShown(state)) fill(true);
      }, 1500);
    } else {
      fill(true);
    }
  } else {
    if (document.fullscreenElement === state.box) {
      document.exitFullscreen().catch(function () {});
    }
    fill(false);
  }
  if (playerIsShown(state)) {
    state.fullKey.focus({ preventScroll: true });
  }
}

// Stops a box that is leaving the page and removes its watchers.
function playerStop(box) {
  const state = playerStates.get(box);
  if (state) {
    state.stop();
  }
}

// Starts a box that is now on the page: timings, layout, then the poster (frozen, clock at 0:00).
function playerStart(box) {
  const state = playerStates.get(box);
  if (!state) {
    return;
  }
  playerApplyTimings(state);
  state.time = state.reduced ? state.summary.still : state.summary.poster;
  state.fresh = true;
  playerSetLayout(state, state.tallQuery.matches ? "tall" : "wide");
  // Text was measured with whatever font was ready; measure again once the site's fonts have loaded.
  document.fonts.ready.then(function () {
    if (playerIsShown(state)) {
      playerSetLayout(state, state.layout);
    }
  });
}
