const root = document.documentElement;
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

// ---------------------------
// Language: each one is its own page; remember the choice for the next visit
// ---------------------------
for (const link of document.querySelectorAll('.languages a')) {
  link.addEventListener('click', () => store('lang', link.hreflang));
}

// ---------------------------
// Light and dark: follow the device until the visitor chooses
// ---------------------------
const themeButton = document.querySelector('.theme');

function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-pressed', theme === 'dark');
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#06070a' : '#14171f';
}

matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  let chosen;
  try { chosen = localStorage.getItem('theme'); } catch {}
  if (!chosen) setTheme(e.matches ? 'dark' : 'light');
});

// Fade the page while it changes, where the browser can
function fade(change) {
  if (!document.startViewTransition || calm.matches) return change();
  // A second click skips the first fade, which rejects its promise
  document.startViewTransition(change).ready.catch(() => {});
}

themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  fade(() => setTheme(theme));
  store('theme', theme);
});

setTheme(root.dataset.theme);

// ---------------------------
// Put the values from a packet in the font of the bytes: fe80::1, 9c 40, f0, 40001. Used by the explanations.
// ---------------------------
export function withValues(text) {
  // Not 'de': that is a word in Dutch and French
  const values = /(fe80::[\da-f]*(?:\/\d+)?|0x[\da-f]+|\b(?:[\da-f]{2}:)+[\da-f]{2}\b|\b(?:(?!de)[\da-f]{2} )+(?!de)[\da-f]{2}\b|\b(?:0[\da-f]|[1-9][abcdf]|[a-f]\d)\b|\b4\d{4}\b)/g;
  const parts = document.createDocumentFragment();
  text.split(values).forEach((part, i) => {
    parts.append(i % 2 ? Object.assign(document.createElement('code'), { className: 'value', textContent: part }) : part);
  });
  return parts;
}
