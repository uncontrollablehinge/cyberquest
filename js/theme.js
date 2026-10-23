// Dark mode is the default. This file switches to light mode if the student chose it.
// It is loaded in <head> WITHOUT "defer", so it runs before the page is drawn -
// that way a saved light choice shows straight away, with no flash of dark first.

const THEME_KEY = "cyberquiz-theme";

// Reads the saved choice. Anything other than "light" means dark.
function loadSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch (error) {
    return "dark"; // storage can be blocked, e.g. in some private browsing modes
  }
}

// Remembers the choice in this browser, if it allows it.
function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    // Storage is blocked: the choice just won't be remembered next time.
  }
}

// Says which theme is showing right now.
function currentTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

// Shows a theme on the whole page. Dark needs no attribute because it is the default in style.css.
function applyTheme(theme) {
  if (theme === "light") {
    document.documentElement.dataset.theme = "light";
  } else {
    delete document.documentElement.dataset.theme;
  }
}

// Sets the switch's label to say what clicking it will do.
function updateThemeButton(button) {
  button.textContent = currentTheme() === "light" ? "🌙 Dark mode" : "☀️ Light mode";
}

applyTheme(loadSavedTheme()); // runs right away, before the page is drawn

// Once the page has loaded, connect the switch in the header.
document.addEventListener("DOMContentLoaded", function () {
  const themeButton = document.getElementById("theme-toggle");
  updateThemeButton(themeButton);
  themeButton.addEventListener("click", function () {
    const newTheme = currentTheme() === "light" ? "dark" : "light";
    applyTheme(newTheme);
    saveTheme(newTheme);
    updateThemeButton(themeButton);
  });
});
