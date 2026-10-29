// The "digital rain" behind the site: columns of 0s, 1s and hex characters falling down the screen,
// like a hacker's terminal in the films. It is decoration only - hidden from screen readers, it ignores
// clicks, and it is faint enough that all text stays easy to read. It stands still for students whose
// device asks for less motion, and stops where it is while the banner's Pause motion button is on.
// Nothing here talks to the quiz or the labs.

const RAIN_CHARACTERS = "0101010123456789ABCDEF"; // 0s and 1s come up most often, with some hex digits mixed in
const RAIN_CHARACTER_SIZE = 16; // px: the width of a column and the height of a row
const RAIN_STEP_TIME = 40; // ms between steps (about 25 a second - smooth but light)
// How bright new characters are. 0.28 is the brightest we ever draw: it keeps even grey helper text
// (--muted) at better than 4.5 to 1 contrast where it sits over a character.
const RAIN_ALPHA = 0.22;
const RAIN_GLINT_ALPHA = 0.28;
const RAIN_GLINT_CHANCE = 0.08;
// Every sixth step, a quarter of every old character is erased, which makes the fading trails.
// (Erasing a smaller amount every step leaves faint "ghost" characters for ever: the canvas rounds each
// pixel to a whole number, and a tiny fraction of a faint pixel rounds to nothing.)
const RAIN_FADE = 0.25;
const RAIN_FADE_EVERY = 6;
const RAIN_STILL_STEPS = 80; // steps run at once to build the still picture for reduced motion

const rainCanvas = document.getElementById("digital-rain");
const rainPen = rainCanvas.getContext("2d");
const rainLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const rainColour = getComputedStyle(document.documentElement).getPropertyValue("--rain").trim();
let rainColumns = [];
let rainWidth = 0;
let rainHeight = 0;
let lastRainStepTime = 0;
let rainStepCount = 0;
let rainRunning = false;

// One falling drop. Each column has its own speed, so they don't fall in step.
function newRainColumn(startRow) {
  return { row: startRow, speed: 0.3 + Math.random() * 0.7, lastDrawnRow: null };
}

// Makes the canvas match the window, sharp on high-density screens. Changing a canvas's size clears it,
// so a still picture is drawn again afterwards.
function fitRainToWindow() {
  const ratio = window.devicePixelRatio || 1;
  rainWidth = rainCanvas.clientWidth; // its size on screen (window.innerWidth would include the scrollbar)
  rainHeight = rainCanvas.clientHeight;
  rainCanvas.width = Math.round(rainWidth * ratio);
  rainCanvas.height = Math.round(rainHeight * ratio);
  rainPen.setTransform(ratio, 0, 0, ratio, 0, 0);
  rainPen.font = RAIN_CHARACTER_SIZE + "px monospace";
  rainPen.fillStyle = rainColour;

  const count = Math.ceil(rainWidth / RAIN_CHARACTER_SIZE);
  const rows = rainHeight / RAIN_CHARACTER_SIZE;
  while (rainColumns.length < count) {
    // New columns start at random heights - some already on screen, so the rain shows straight away,
    // and some above the top, so they arrive at different times.
    rainColumns.push(newRainColumn((Math.random() * 2 - 1) * rows));
  }
  rainColumns.length = count;
  for (const column of rainColumns) {
    column.lastDrawnRow = null; // the canvas was cleared, so every column may draw again
  }
}

// Draws one step: fade everything a little, then move each drop down and draw a character where it lands.
function rainStep() {
  // Every few steps, erase some of everything, so old characters fade into the backdrop.
  rainStepCount += 1;
  if (rainStepCount % RAIN_FADE_EVERY === 0) {
    rainPen.globalCompositeOperation = "destination-out";
    rainPen.globalAlpha = RAIN_FADE;
    rainPen.fillRect(0, 0, rainWidth, rainHeight);
  }
  rainPen.globalCompositeOperation = "source-over";

  rainColumns.forEach(function (column, index) {
    column.row += column.speed;
    const row = Math.floor(column.row);
    // One character per spot - drawing twice on the same spot would make it brighter than the limit.
    if (row >= 0 && row !== column.lastDrawnRow) {
      column.lastDrawnRow = row;
      rainPen.globalAlpha = Math.random() < RAIN_GLINT_CHANCE ? RAIN_GLINT_ALPHA : RAIN_ALPHA;
      const character = RAIN_CHARACTERS[Math.floor(Math.random() * RAIN_CHARACTERS.length)];
      rainPen.fillText(character, index * RAIN_CHARACTER_SIZE, (row + 1) * RAIN_CHARACTER_SIZE);
    }
    // Past the bottom: now and then start again at the top.
    if (row * RAIN_CHARACTER_SIZE > rainHeight && Math.random() < 0.025) {
      column.row = 0;
      column.lastDrawnRow = null;
    }
  });
}

// The banner's Pause motion button adds motion-paused to the page; the rain then stops where it is.
function rainPaused() {
  return document.documentElement.classList.contains("motion-paused");
}

// For reduced motion: build a settled picture in one go and leave it still.
function drawStillRain() {
  rainPen.clearRect(0, 0, rainWidth, rainHeight);
  for (let i = 0; i < RAIN_STILL_STEPS; i += 1) {
    rainStep();
  }
}

// Runs about 60 times a second while the tab is visible (the browser pauses it in hidden tabs),
// but only draws a step every RAIN_STEP_TIME ms, and none while motion is paused (so it carries on when resumed).
function animateRain(time) {
  if (rainLessMotion.matches) {
    rainRunning = false;
    return;
  }
  if (time - lastRainStepTime >= RAIN_STEP_TIME && !rainPaused()) {
    lastRainStepTime = time;
    rainStep();
  }
  requestAnimationFrame(animateRain);
}

// Starts the rain moving, or draws the still picture for reduced motion.
function startRain() {
  if (rainLessMotion.matches) {
    drawStillRain();
    return;
  }
  if (!rainRunning) {
    rainRunning = true;
    requestAnimationFrame(animateRain);
  }
}

fitRainToWindow();
startRain();
window.addEventListener("resize", function () {
  fitRainToWindow(); // this clears the canvas, so a still picture is drawn when the rain isn't moving
  if (rainLessMotion.matches || rainPaused()) {
    drawStillRain();
  }
});
rainLessMotion.addEventListener("change", startRain); // follow the device setting if it changes while the page is open
