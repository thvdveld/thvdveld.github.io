const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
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
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#14171f' : '#ffffff';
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
// The submenu closes with Escape, with a click elsewhere, or when the focus leaves it
// ---------------------------
const menu = document.querySelector('.menu');

document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
menu.addEventListener('focusout', e => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
menu.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});
