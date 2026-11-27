// Sound effects for the site: the animated summaries (timed to their pictures), the quizzes (answers and results)
// and the labs (their results). Short sounds, made in code.
//
// Site owner: set SOUND_ENABLED to false to remove every sound and every Sound key from the site.
//
// Every sound is made here with the browser's Web Audio API: short tones and bursts of noise, each shaped by a
// volume envelope (up quickly, then fading away). There are no sound files, so nothing is downloaded or licensed.
// Sound is off until a student turns it on with a Sound key (the banner's "Sound effects", or the key beside a
// summary's Play), which plays a short pop to say it works. The choice is never saved, so it is off again after a
// reload, like Pause motion. Sounds only copy what is already on screen: a student with the sound off misses
// nothing. Pause motion makes the site still and quiet (no sound while it is on); reduced motion doesn't silence
// sound, though what doesn't play under it (the summaries) never sounds.
//
// What other files use:
//   soundAvailable()     can this site make sounds at all? (SOUND_ENABLED, and a browser with Web Audio)
//   soundIsOn()          has the student turned sound on?
//   soundSetOn(on)       turns sound on or off (on must come from a click: browsers start sound only then)
//   soundListen(fn)      fn(on) runs whenever sound is turned on or off; gives back a function that stops it
//   soundWire(button)    makes a button a Sound key (icon, aria-pressed, click); gives back its stop function
//   soundPlay(name, step) plays one of SOUND_EFFECTS now, if sound is on (never while Pause motion is on)
//   SOUND_TYPING_PAUSE   how long typing must pause (ms) before a lab sounds what the typed text has become
//   soundShown(element)  is this element still on the page and shown? (a waiting sound checks it first)
// Top-level names start with sound/SOUND; it uses nothing.

const SOUND_ENABLED = true;
// How long typing must pause (ms) before a lab sounds what the typed text has become, so nothing sounds per key.
const SOUND_TYPING_PAUSE = 700;
const SOUND_VOLUME = 0.35; // quiet on purpose: a classroom, headphones, a phone's speaker
// Notes of a bright, friendly scale (C major pentatonic), so sounds that overlap always agree with each other.
const SOUND_NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

let soundOn = false;
let soundContext = null; // made the first time a student turns sound on
let soundOut = null;     // every sound goes through this volume knob, then a limiter so stacked sounds never clip
let soundNoiseBuffer = null; // one second of noise, made once and shared by every noise sound
const soundListeners = new Set();

function soundAvailable() {
  return SOUND_ENABLED && typeof window.AudioContext === "function";
}

function soundIsOn() {
  return soundOn;
}

// Makes the audio context (the first time) and wakes it if the browser put it to sleep.
function soundWake() {
  if (!soundContext) {
    soundContext = new AudioContext();
    const limiter = soundContext.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.ratio.value = 8;
    soundOut = soundContext.createGain();
    soundOut.gain.value = 0;
    soundOut.connect(limiter);
    limiter.connect(soundContext.destination);
    const samples = soundContext.sampleRate;
    soundNoiseBuffer = soundContext.createBuffer(1, samples, samples);
    const data = soundNoiseBuffer.getChannelData(0);
    for (let i = 0; i < samples; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    // A phone can put sound to sleep (a call, another app's audio, the tab in the background), and it may only wake
    // again inside a tap or key press. So while sound is on, any tap or key press on the page wakes it.
    const wakeOnPress = function () {
      if (soundOn) soundWake();
    };
    document.addEventListener("pointerdown", wakeOnPress, true);
    document.addEventListener("keydown", wakeOnPress, true);
  }
  if (soundContext.state !== "running" && soundContext.state !== "closed") {
    soundContext.resume();
  }
}

function soundSetOn(on) {
  if (!soundAvailable()) {
    return;
  }
  soundOn = on;
  if (on) {
    soundWake();
    soundOut.gain.setValueAtTime(SOUND_VOLUME, soundContext.currentTime);
    // A short pop says sound works. Played once the audio has woken (soundPlay would skip it while it wakes).
    soundContext.resume().then(function () {
      if (soundOn && !document.documentElement.classList.contains("motion-paused")) {
        SOUND_EFFECTS.pop();
      }
    });
  } else if (soundContext) {
    soundOut.gain.setValueAtTime(0, soundContext.currentTime); // silent at once, even mid-sound
  }
  soundListeners.forEach(function (listener) { listener(on); });
}

function soundListen(listener) {
  soundListeners.add(listener);
  return function () { soundListeners.delete(listener); };
}

// The key's speaker icon: sound waves when sound is on, a cross when it is off (CSS picks which shows).
function soundIcon() {
  const ns = "http://www.w3.org/2000/svg";
  function part(tag, attributes) {
    const node = document.createElementNS(ns, tag);
    for (const [name, value] of Object.entries(attributes)) {
      node.setAttribute(name, value);
    }
    return node;
  }
  const icon = part("svg", { class: "sound-icon", viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false" });
  const waves = part("g", { class: "sound-waves" });
  waves.append(part("path", { d: "M15.5 9a4 4 0 0 1 0 6" }), part("path", { d: "M18.5 6a8 8 0 0 1 0 12" }));
  const cross = part("g", { class: "sound-cross" });
  cross.append(part("path", { d: "M16 9.5l5 5" }), part("path", { d: "M21 9.5l-5 5" }));
  icon.append(part("path", { d: "M4 9.5h3.5L12 5.5v13l-4.5-4H4z" }), waves, cross);
  return icon;
}

// Makes a button a Sound key: a toggle whose name never changes, with aria-pressed saying whether sound is on.
function soundWire(button) {
  button.prepend(soundIcon());
  const show = function (on) { button.setAttribute("aria-pressed", String(on)); };
  show(soundOn);
  button.addEventListener("click", function () { soundSetOn(!soundOn); });
  return soundListen(show);
}

// A volume envelope: silent, up to `peak` in `attack` seconds, then fading away over `decay` seconds.
function soundEnvelope(at, attack, decay, peak) {
  const gain = soundContext.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
  gain.connect(soundOut);
  return gain;
}

// One tone: a wave ("sine" is soft, "triangle" a little brighter, "square" and "sawtooth" buzzy) that may slide from
// one pitch (in hertz) to another, and may be softened by a low-pass filter (cutoff). `delay` is seconds from now.
function soundTone(delay, options) {
  const at = soundContext.currentTime + delay;
  const length = options.attack + options.decay;
  const oscillator = soundContext.createOscillator();
  oscillator.type = options.wave || "sine";
  oscillator.frequency.setValueAtTime(options.from, at);
  if (options.to) {
    oscillator.frequency.exponentialRampToValueAtTime(options.to, at + length);
  }
  let end = soundEnvelope(at, options.attack, options.decay, options.peak);
  if (options.cutoff) {
    const filter = soundContext.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = options.cutoff;
    filter.connect(end);
    end = filter;
  }
  oscillator.connect(end);
  oscillator.start(at);
  oscillator.stop(at + length + 0.05);
}

// A burst of noise through a filter whose centre can slide: a swish, a click's edge, a thud's body. It plays the
// shared noise from a random point, so no two bursts sound exactly alike.
function soundNoise(delay, options) {
  const at = soundContext.currentTime + delay;
  const length = options.attack + options.decay;
  const source = soundContext.createBufferSource();
  source.buffer = soundNoiseBuffer;
  const filter = soundContext.createBiquadFilter();
  filter.type = options.filter || "bandpass";
  filter.Q.value = options.q || 1;
  filter.frequency.setValueAtTime(options.from, at);
  if (options.to) {
    filter.frequency.exponentialRampToValueAtTime(options.to, at + length);
  }
  source.connect(filter);
  filter.connect(soundEnvelope(at, options.attack, options.decay, options.peak));
  // Start somewhere in the shared second of noise, leaving room for the whole burst.
  source.start(at, Math.random() * Math.max(0, 0.95 - length), length + 0.05);
}

// The sounds. Each is named for what it means, not for how it is made; summaries name them in their cue lists
// (js/summaries.js). None is longer than about 1.5 seconds or louder than the trap.
const SOUND_EFFECTS = {
  // A new message or alert arrives: the two-note ping of a notification.
  arrive: function () {
    soundTone(0, { from: 988, attack: 0.005, decay: 0.18, peak: 0.5, wave: "triangle" });
    soundTone(0.11, { from: 1319, attack: 0.005, decay: 0.35, peak: 0.45, wave: "triangle" });
  },
  // Something appears: a small soft pop.
  pop: function () {
    soundTone(0, { from: 520, to: 880, attack: 0.005, decay: 0.09, peak: 0.25 });
  },
  // A tiny tick, for a word or number that changes.
  tick: function () {
    soundTone(0, { from: 2200, attack: 0.002, decay: 0.03, peak: 0.12, wave: "triangle" });
  },
  // The pointer clicks a button.
  click: function () {
    soundNoise(0, { from: 3000, filter: "highpass", attack: 0.001, decay: 0.025, peak: 0.5 });
    soundTone(0, { from: 1400, to: 900, attack: 0.001, decay: 0.04, peak: 0.3, wave: "square", cutoff: 3000 });
  },
  // A trap springs: a low, buzzy "wrong" that slides down.
  trap: function () {
    soundTone(0, { from: 150, to: 90, attack: 0.01, decay: 0.45, peak: 0.45, wave: "sawtooth", cutoff: 900 });
    soundTone(0, { from: 156, to: 94, attack: 0.01, decay: 0.45, peak: 0.35, wave: "sawtooth", cutoff: 900 });
  },
  // A rubber stamp lands: a deep thud with a slap on top.
  stamp: function () {
    soundTone(0, { from: 140, to: 45, attack: 0.003, decay: 0.3, peak: 0.9 });
    soundNoise(0, { from: 900, to: 200, filter: "lowpass", attack: 0.002, decay: 0.12, peak: 0.6 });
  },
  // Something flies out (bait, a card, a key, a code): a short airy swish.
  swish: function () {
    soundNoise(0, { from: 700, to: 3500, q: 2, attack: 0.03, decay: 0.18, peak: 0.25 });
  },
  // Something slides in, or the camera pushes in: a longer, softer whoosh.
  whoosh: function () {
    soundNoise(0, { from: 300, to: 2400, q: 1.5, attack: 0.2, decay: 0.45, peak: 0.3 });
  },
  // A line is drawn under something: a quick pen stroke.
  scribble: function () {
    soundNoise(0, { from: 2500, to: 4500, q: 4, attack: 0.02, decay: 0.3, peak: 0.12 });
  },
  // A clue is collected: a rising two-note blip that climbs with each one, like collecting something in a game.
  // `step` is 0 to 5 (0 to 7 at most).
  clue: function (step) {
    const at = Math.min(step || 0, 7);
    soundTone(0, { from: SOUND_NOTES[at], attack: 0.005, decay: 0.12, peak: 0.3, wave: "triangle" });
    soundTone(0.07, { from: SOUND_NOTES[at + 2], attack: 0.005, decay: 0.25, peak: 0.3, wave: "triangle" });
  },
  // Looks right, or a safe habit: a small bright ding.
  good: function () {
    soundTone(0, { from: 1318.5, attack: 0.005, decay: 0.3, peak: 0.3, wave: "triangle" });
  },
  // Looks wrong or risky: a short low "nuh".
  bad: function () {
    soundTone(0, { from: 220, to: 180, attack: 0.005, decay: 0.16, peak: 0.25, wave: "square", cutoff: 1200 });
  },
  // Not sure any more: two notes that rise, like a question.
  unsure: function () {
    soundTone(0, { from: 587, attack: 0.01, decay: 0.15, peak: 0.25, wave: "triangle" });
    soundTone(0.14, { from: 784, attack: 0.01, decay: 0.3, peak: 0.25, wave: "triangle" });
  },
  // A clock: a wooden tick.
  clock: function () {
    soundTone(0, { from: 1700, to: 1200, attack: 0.001, decay: 0.05, peak: 0.35 });
    soundNoise(0, { from: 2000, q: 6, attack: 0.001, decay: 0.03, peak: 0.3 });
  },
  // Stopped or refused: two firm, low pulses.
  stop: function () {
    soundTone(0, { from: 330, attack: 0.005, decay: 0.14, peak: 0.35, wave: "square", cutoff: 1500 });
    soundTone(0.18, { from: 330, attack: 0.005, decay: 0.2, peak: 0.35, wave: "square", cutoff: 1500 });
  },
  // A red flag or warning pops onto something: a short, slightly sharp blip.
  flag: function () {
    soundTone(0, { from: 900, to: 1300, attack: 0.003, decay: 0.07, peak: 0.2, wave: "square", cutoff: 2500 });
  },
  // An attack lands (with the red flash): a warning buzz, softer and shorter than the trap.
  attack: function () {
    soundTone(0, { from: 120, to: 100, attack: 0.01, decay: 0.35, peak: 0.35, wave: "sawtooth", cutoff: 700 });
    soundNoise(0, { from: 400, filter: "lowpass", attack: 0.002, decay: 0.15, peak: 0.3 });
  },
  // A reveal (where a link really goes, what a file really is): two low notes falling.
  reveal: function () {
    soundTone(0, { from: 392, attack: 0.01, decay: 0.25, peak: 0.3, wave: "triangle" });
    soundTone(0.16, { from: 311, attack: 0.01, decay: 0.5, peak: 0.3, wave: "triangle" });
  },
  // "Your turn": a gentle three-note chime that asks for attention.
  turn: function () {
    [784, 1047, 1319].forEach(function (note, index) {
      soundTone(index * 0.09, { from: note, attack: 0.01, decay: 0.7, peak: 0.25, wave: "triangle" });
    });
  },
  // A right answer: two bright rising notes.
  right: function () {
    soundTone(0, { from: 1046.5, attack: 0.005, decay: 0.15, peak: 0.35, wave: "triangle" });
    soundTone(0.1, { from: 1568, attack: 0.005, decay: 0.45, peak: 0.35, wave: "triangle" });
  },
  // A wrong answer: a soft, friendly "bonk" (never a harsh buzzer: getting it wrong is how you learn).
  wrong: function () {
    soundTone(0, { from: 300, to: 200, attack: 0.005, decay: 0.25, peak: 0.35 });
  },
  // All clear: a warm major chord, its notes one after another.
  clear: function () {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (note, index) {
      soundTone(index * 0.07, { from: note, attack: 0.01, decay: 1.1, peak: 0.22, wave: "triangle" });
    });
  },
  // One item on a closing checklist: a tick that climbs with each one. `step` is 0 to 5.
  check: function (step) {
    const at = Math.min(step || 0, 6);
    soundTone(0, { from: SOUND_NOTES[at + 3], attack: 0.003, decay: 0.12, peak: 0.25, wave: "triangle" });
  },
  // The end card: a short closing sting.
  end: function () {
    [659.25, 783.99, 1046.5].forEach(function (note, index) {
      soundTone(index * 0.12, { from: note, attack: 0.01, decay: 0.5, peak: 0.25, wave: "triangle" });
    });
    soundTone(0.36, { from: 1318.5, attack: 0.01, decay: 1.1, peak: 0.25, wave: "triangle" });
  },
  // A lock clicks shut or stays shut (something made safe, a door or port closed): firm but calm.
  lock: function () {
    soundNoise(0, { from: 2500, filter: "highpass", attack: 0.001, decay: 0.02, peak: 0.4 });
    soundTone(0.05, { from: 220, to: 140, attack: 0.003, decay: 0.12, peak: 0.4 });
    soundNoise(0.05, { from: 1200, filter: "lowpass", attack: 0.002, decay: 0.05, peak: 0.3 });
  },
  // A lock opens for the right person or key: a latch, then a friendly "accepted".
  unlock: function () {
    soundNoise(0, { from: 3000, filter: "highpass", attack: 0.001, decay: 0.02, peak: 0.35 });
    soundTone(0.06, { from: 1046.5, attack: 0.005, decay: 0.1, peak: 0.22, wave: "triangle" });
    soundTone(0.13, { from: 1568, attack: 0.005, decay: 0.2, peak: 0.22, wave: "triangle" });
  },
  // Text is typed into a box: four soft key taps.
  typing: function () {
    [0, 0.07, 0.14, 0.21].forEach(function (delay, index) {
      soundNoise(delay, { from: 2500 + index * 300, filter: "highpass", attack: 0.001, decay: 0.02, peak: 0.2 });
      soundTone(delay, { from: 600, to: 450, attack: 0.001, decay: 0.03, peak: 0.08, wave: "triangle" });
    });
  },
  // A piece of data sets off along a line (a packet, a request, something sent away): quiet, so many never tire.
  packet: function () {
    soundTone(0, { from: 1568, attack: 0.003, decay: 0.05, peak: 0.18, wave: "triangle" });
    soundTone(0.04, { from: 2349, attack: 0.003, decay: 0.07, peak: 0.15, wave: "triangle" });
    soundNoise(0, { from: 4000, filter: "highpass", attack: 0.001, decay: 0.02, peak: 0.12 });
  },
  // Readable data turns into nonsense (ciphertext, a hash): three quick blips over a soft fizz.
  scramble: function () {
    [6, 2, 8].forEach(function (note, index) {
      soundTone(index * 0.035, { from: SOUND_NOTES[note], attack: 0.002, decay: 0.03, peak: 0.12, wave: "square", cutoff: 3500 });
    });
    soundNoise(0, { from: 1500, to: 4000, q: 3, attack: 0.01, decay: 0.12, peak: 0.1 });
  },
  // Something breaks (a cracked screen, a failed drive): a mishap, not an attack.
  crack: function () {
    soundNoise(0, { from: 3000, to: 800, q: 2, attack: 0.002, decay: 0.18, peak: 0.35 });
    soundNoise(0.04, { from: 4000, filter: "highpass", attack: 0.001, decay: 0.02, peak: 0.25 });
    soundNoise(0.09, { from: 4000, filter: "highpass", attack: 0.001, decay: 0.02, peak: 0.25 });
  }
};

// Is this element still on the page and shown? A sound that waits (a typing pause, a run) checks it first, so leaving
// a lab (its screen is only hidden) or clearing its results never sounds late.
function soundShown(element) {
  return element.isConnected && !element.closest("[hidden]");
}

// Plays one sound by name, only if sound is available and on, and never while the site's Pause motion is on (the
// motion-paused class on <html>, which sound.js reads itself, as the digital rain does). If the browser has put
// sound to sleep, this sound is skipped and sound is woken for the next ones.
function soundPlay(name, step) {
  if (!soundAvailable() || !soundOn || !soundContext || !SOUND_EFFECTS[name] ||
      document.documentElement.classList.contains("motion-paused")) {
    return;
  }
  if (soundContext.state !== "running") {
    soundWake();
    return;
  }
  SOUND_EFFECTS[name](step);
}
