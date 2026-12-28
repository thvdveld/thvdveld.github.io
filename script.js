const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

// ---------------------------
// Language: English is in the page, Dutch and French in data-nl and data-fr
// ---------------------------
const texts = [...document.querySelectorAll('[data-nl]')].map(el => [el, el.textContent]);
const labels = [...document.querySelectorAll('[data-nl-label]')].map(el => [el, el.getAttribute('aria-label')]);
const languageButtons = document.querySelectorAll('[data-set-lang]');
const cv = document.querySelector('.button');

function setLanguage(lang) {
  root.lang = lang;
  for (const [el, english] of texts) el.textContent = el.getAttribute(`data-${lang}`) ?? english;
  for (const [el, english] of labels) el.setAttribute('aria-label', el.getAttribute(`data-${lang}-label`) ?? english);
  for (const button of languageButtons) button.setAttribute('aria-pressed', button.dataset.setLang === lang);
  cv.href = `assets/cv-thibaut-vandervelden-${lang}.pdf`;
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

for (const button of languageButtons) {
  button.addEventListener('click', () => {
    fade(() => setLanguage(button.dataset.setLang));
    store('lang', button.dataset.setLang);
  });
}
themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  fade(() => setTheme(theme));
  store('theme', theme);
});

setLanguage(root.lang);
setTheme(root.dataset.theme);

// ---------------------------
// Publications timeline: arrows, arrow keys, mouse dragging and native scrolling
// ---------------------------
const timeline = document.querySelector('.timeline');
const rail = document.querySelector('.rail');
const papers = [...rail.querySelectorAll('li')];
const earlier = document.querySelector('#earlier');
const later = document.querySelector('#later');
const position = el => el.getBoundingClientRect().left - rail.getBoundingClientRect().left;

function paint() {
  const max = timeline.scrollWidth - timeline.clientWidth;
  const left = timeline.scrollLeft;
  const progress = max > 0 ? Math.min(1, Math.max(0, left / max)) : 1;
  const first = position(papers[0]);
  const fill = first + (position(papers.at(-1)) - first) * progress + 10;
  rail.style.setProperty('--fill', `${fill}px`);
  for (const paper of papers) paper.classList.toggle('on', position(paper) <= fill);
  // How strongly each edge fades out
  timeline.style.setProperty('--l', Math.min(1, left / 60));
  timeline.style.setProperty('--r', Math.min(1, (max - left) / 60));
  earlier.disabled = left < 4;
  later.disabled = left > max - 4;
}

function go(direction) {
  const edge = position(papers[0]);
  const stops = papers.map(paper => position(paper) - edge);
  const now = timeline.scrollLeft;
  const next = direction > 0 ? stops.find(s => s > now + 8) : stops.findLast(s => s < now - 8);
  timeline.scrollTo({
    left: next ?? (direction > 0 ? timeline.scrollWidth : 0),
    behavior: calm.matches ? 'auto' : 'smooth',
  });
}

earlier.addEventListener('click', () => go(-1));
later.addEventListener('click', () => go(1));
timeline.addEventListener('scroll', paint, { passive: true });
timeline.addEventListener('keydown', e => {
  if (e.target !== timeline || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
  e.preventDefault();
  go(e.key === 'ArrowRight' ? 1 : -1);
});

let drag = null;
let moved = false;
timeline.addEventListener('pointerdown', e => {
  moved = false;
  if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, left: timeline.scrollLeft };
});
addEventListener('pointermove', e => {
  if (!drag) return;
  const distance = e.clientX - drag.x;
  if (Math.abs(distance) > 5) {
    moved = true;
    timeline.classList.add('dragging');
  }
  if (moved) timeline.scrollLeft = drag.left - distance;
});
for (const type of ['pointerup', 'pointercancel']) {
  addEventListener(type, () => {
    if (!drag) return;
    const distance = timeline.scrollLeft - drag.left;
    drag = null;
    timeline.classList.remove('dragging');
    if (moved && distance) go(Math.sign(distance));
  });
}
// The end of a drag is not a click on a paper
timeline.addEventListener('click', e => {
  if (!moved) return;
  e.preventDefault();
  moved = false;
}, true);
timeline.addEventListener('dragstart', e => e.preventDefault());

// Open at the newest paper, and stay there until the visitor moves the timeline
let pinned = true;
function settle() {
  if (pinned) timeline.scrollTo({ left: timeline.scrollWidth, behavior: 'instant' });
  paint();
}
for (const [el, type] of [[timeline, 'pointerdown'], [timeline, 'wheel'], [timeline, 'touchstart'], [timeline, 'keydown'], [earlier, 'click']]) {
  el.addEventListener(type, () => { pinned = false; }, { passive: true, capture: true });
}
const resized = new ResizeObserver(settle);
resized.observe(timeline);
resized.observe(rail);
document.fonts.ready.then(settle);

// ---------------------------
// Motion: parts below the screen start hidden (.before) and arrive once (.arrived)
// ---------------------------
if (!calm.matches) {
  const books = [...document.querySelectorAll('.theses li')];
  const number = els => [...els].forEach((el, i) => el.style.setProperty('--i', i));
  number(papers);
  number(document.querySelectorAll('#work details'));
  document.querySelectorAll('.skills ul').forEach(list => number(list.children));
  // Side by side, the oldest book lands first
  if (matchMedia('(min-width: 761px)').matches) {
    books.forEach((book, i) => book.style.setProperty('--wait', `${(books.length - 1 - i) * 0.16}s`));
  }

  const arrive = (entries, observer) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.replace('before', 'arrived');
      observer.unobserve(target);
    }
  };
  const arriving = new IntersectionObserver(arrive, { threshold: 0.25 });
  // The rail is wider than the screen, so a share of it would never be reached
  const drawing = new IntersectionObserver(arrive, { rootMargin: '0px 0px -25% 0px' });
  const start = new IntersectionObserver(entries => {
    for (const { isIntersecting, boundingClientRect, target } of entries) {
      if (isIntersecting || boundingClientRect.top <= 0) continue;
      target.classList.add('before');
      (target === rail ? drawing : arriving).observe(target);
    }
    start.disconnect();
  });
  for (const el of [rail, ...books, ...document.querySelectorAll('h2, .skills h3, .skills ul, .mail, .links')]) start.observe(el);
}
