// For the home page and the page about me.
import { calm } from './script.js';

// ---------------------------
// Motion: parts below the screen start hidden (.before) and arrive once (.arrived)
// ---------------------------
if (!calm.matches) {
  const books = [...document.querySelectorAll('.theses li')];
  const number = els => [...els].forEach((el, i) => el.style.setProperty('--i', i));
  number(document.querySelectorAll('.rail li'));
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
      (target.matches('.rail') ? drawing : arriving).observe(target);
    }
    start.disconnect();
  });
  for (const el of [...books, ...document.querySelectorAll('.rail, h2, .skills h3, .skills ul, .mail, .links')]) start.observe(el);
}
