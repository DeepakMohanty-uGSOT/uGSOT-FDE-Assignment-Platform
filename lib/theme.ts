/** The same key and values as on campus.ugsot.com, so both sites follow one choice. */
const THEME_KEY = "sot-theme";

const stored = () => {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
};

/** Until the student chooses, the page looks like the rest of their computer. */
export function applyTheme() {
  const choice = stored();
  const dark = choice === "dark" || (choice !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export function switchTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Blocked storage: the choice lasts until the page is closed.
  }
}

/** `applyTheme` as text. It runs in the head, before anything is drawn in the wrong theme. */
export const themeScript = `(function(){var c;try{c=localStorage.getItem("${THEME_KEY}")}catch(e){}document.documentElement.dataset.theme=c==="dark"||c!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"})()`;
