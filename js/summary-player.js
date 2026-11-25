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

const PLAYER_TIMINGS = { length: "s", in: "s", out: "s", fade: "s", at: "s", dur: "s", len: "px", n: "" };
const PLAYER_LAYOUTS = { wide: "0 0 1280 720", tall: "0 0 540 960" };
const PLAYER_CAPTIONS = { wide: { x: 640, middle: 654, width: 1180 }, tall: { x: 270, middle: 861, width: 500 } };
const PLAYER_CAPTION_LINE = 38;
// Tall: phones, and screens up to 849px wide (tablets held upright), where the wide picture would be under about
// 750px and its words under 14px. A phone turned sideways (500px tall or less) keeps the wide picture, which CSS
// lets use nearly the whole width.
const PLAYER_TALL_QUERY = "(max-width: 599px), (max-width: 849px) and (min-height: 501px)";
const PLAYER_REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const playerStates = new WeakMap(); // each box's state, so several could share the page

// 70 -> "1:10"
function playerClockText(seconds) {
  const whole = Math.floor(seconds);
  const rest = whole % 60;
  return Math.floor(whole / 60) + ":" + (rest < 10 ? "0" : "") + rest;
}

// 70 -> "1 min 10 s"
function playerLengthText(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  const parts = [];
  if (minutes) parts.push(minutes + " min");
  if (rest) parts.push(rest + " s");
  return parts.join(" ");
}

// Is the box on the screen? (Leaving the primer hides its screen.)
function playerIsShown(state) {
  return state.box.isConnected && state.box.offsetParent !== null;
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
  state.playing = true;
  state.startedAt = document.timeline.currentTime - from * 1000;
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
  if (now >= state.summary.length) {
    state.looping = false;
    playerShow(state, state.summary.length);
    return;
  }
  playerUpdate(state);
  requestAnimationFrame(function () { playerTick(state); });
}

// Brings the button, clock and chapter mark in line with the moment shown.
function playerUpdate(state) {
  const now = playerNow(state);
  const length = state.summary.length;
  const ended = !state.playing && now >= length;
  state.playButton.textContent = state.playing ? "Pause" : ended ? "Play again" : "Play";
  state.svg.classList.toggle("summary-fresh", state.fresh);

  const clock = (state.fresh ? "0:00" : playerClockText(now)) + " / " + playerClockText(length);
  if (state.clock.textContent !== clock) {
    state.clock.textContent = clock;
  }

  let chapter = 0;
  if (!state.fresh) {
    state.summary.chapters.forEach(function (each, index) {
      if (now >= each.start) chapter = index;
    });
  }
  state.chapterButtons.forEach(function (button, index) {
    if (index === chapter) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });
}

// The transcript: under each chapter's name, its captions as a paragraph and the on-screen words marked
// data-transcript (in the picture) as a list, in the order they appear. Built from the same words as the picture.
function playerTranscript(summary, svg) {
  const items = summary.captions.map(function (caption) {
    return { at: caption.at, words: caption.text, caption: true };
  });
  for (const part of svg.querySelectorAll("[data-transcript]")) {
    items.push({ at: Number(part.closest("[data-in]").getAttribute("data-in")), words: playerPartWords(part), caption: false });
  }
  items.sort(function (a, b) { return a.at - b.at; });

  const content = document.createElement("div");
  content.className = "summary-transcript-text";
  summary.chapters.forEach(function (chapter, index) {
    const next = summary.chapters[index + 1];
    const end = next ? next.start : Infinity;
    const heading = document.createElement("h4");
    heading.textContent = chapter.title;
    content.appendChild(heading);
    let run = null;
    for (const item of items.filter(function (each) { return each.at >= chapter.start && each.at < end; })) {
      const kind = item.caption ? "P" : "UL";
      if (!run || run.tagName !== kind) {
        run = document.createElement(kind);
        content.appendChild(run);
      }
      if (item.caption) {
        run.textContent = run.textContent ? run.textContent + " " + item.words : item.words;
      } else {
        const point = document.createElement("li");
        point.textContent = item.words;
        run.appendChild(point);
      }
    }
  });
  return content;
}

// Builds the player box for a summary, or returns null when there is no summary by that name.
// The box still needs playerStart once it is on the page (wrapping text needs to measure it).
function playerBox(name) {
  const summary = SUMMARIES[name];
  if (!summary) {
    return null;
  }
  const reducedQuery = window.matchMedia(PLAYER_REDUCED_QUERY);
  const reduced = reducedQuery.matches;

  const box = document.createElement("section");
  box.className = "summary question-panel";
  box.setAttribute("aria-labelledby", "summary-title");
  const title = document.createElement("h3");
  title.id = "summary-title";
  const length = document.createElement("span");
  length.className = "summary-length";
  length.textContent = " · " + playerLengthText(summary.length);
  title.append("Watch the summary", length);

  // The picture: hidden from screen readers, who get the transcript instead.
  const frame = document.createElement("div");
  frame.className = "summary-frame";
  const svg = summaryNode("svg", { class: "summary-picture", "aria-hidden": "true", focusable: "false", "data-length": summary.length });
  svg.appendChild(summaryIcons());
  try {
    summary.draw(svg);
  } catch (error) {
    // A summary that can't be drawn shows no box, so its primer still reads as before.
    console.error("Summary \"" + name + "\" could not be drawn", error);
    return null;
  }
  const captions = summary.captions.map(function (caption) {
    const attributes = { class: "summary-caption summary-fade", "data-in": caption.at };
    if (caption.until !== undefined) {
      attributes["data-out"] = caption.until;
    }
    return summaryNode("text", attributes, caption.text);
  });
  svg.append(...captions);
  frame.appendChild(svg);

  const controls = document.createElement("div");
  controls.className = "summary-controls";
  const playButton = document.createElement("button");
  playButton.type = "button";
  playButton.className = "button-link summary-play";
  playButton.textContent = "Play";
  playButton.hidden = reduced; // reduced motion: still pictures only
  const clock = document.createElement("span");
  clock.className = "summary-clock";
  clock.setAttribute("aria-hidden", "true");
  controls.append(playButton, clock);

  const nav = document.createElement("nav");
  nav.className = "summary-chapters";
  nav.setAttribute("aria-label", "Summary chapters");
  const list = document.createElement("ol");
  list.setAttribute("role", "list");
  nav.appendChild(list);

  const transcript = document.createElement("details");
  transcript.className = "summary-transcript";
  const opener = document.createElement("summary");
  opener.textContent = "Read the transcript";
  transcript.append(opener, playerTranscript(summary, svg));

  box.append(title, frame, controls, nav, transcript);

  const state = {
    summary: summary, box: box, svg: svg, captions: captions, playButton: playButton, clock: clock,
    chapterButtons: [], layout: "wide", time: summary.poster, playing: false, fresh: true,
    startedAt: 0, looping: false, animations: [], reduced: reduced
  };
  playerStates.set(box, state);

  // Chapters: play from the start of one. With reduced motion, show its last moment, still, instead.
  summary.chapters.forEach(function (chapter, index) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button-link secondary summary-chapter";
    button.textContent = (index + 1) + ". " + chapter.title;
    button.addEventListener("click", function () {
      state.fresh = false;
      if (state.reduced) {
        const next = summary.chapters[index + 1];
        playerShow(state, (next ? next.start : summary.length) - 0.05);
      } else {
        playerPlay(state, chapter.start);
      }
    });
    item.appendChild(button);
    list.appendChild(item);
    state.chapterButtons.push(button);
  });

  playButton.addEventListener("click", function () {
    if (state.playing) {
      playerShow(state, playerNow(state));
    } else {
      playerPlay(state, state.time);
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
  // turned on, playing stops and Play goes; turned off, Play comes back.
  const followReduced = function () {
    if (!box.isConnected) {
      state.stop();
      return;
    }
    state.reduced = reducedQuery.matches;
    playButton.hidden = state.reduced;
    if (state.reduced && state.playing) {
      playerShow(state, playerNow(state));
    }
  };
  reducedQuery.addEventListener("change", followReduced);

  // Lets go of everything outside the box, so a replaced box can be thrown away (primer.js calls playerStop).
  state.stop = function () {
    state.playing = false;
    pauseWatcher.disconnect();
    tall.removeEventListener("change", switchLayout);
    reducedQuery.removeEventListener("change", followReduced);
  };

  return box;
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
  state.time = state.summary.poster;
  state.fresh = true;
  playerSetLayout(state, state.tallQuery.matches ? "tall" : "wide");
  // Text was measured with whatever font was ready; measure again once the site's fonts have loaded.
  document.fonts.ready.then(function () {
    if (playerIsShown(state)) {
      playerSetLayout(state, state.layout);
    }
  });
}
