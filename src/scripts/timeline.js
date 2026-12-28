// Only for the page about me.
import { calm } from './script.js';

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
