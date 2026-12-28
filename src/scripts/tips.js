// Explanations in the drawings: point at a part, tap it, or reach it with the Tab key.
// Parts with a data-part in common light up together, so that both versions can be compared.
import { withValues } from './script.js';

const tip = document.createElement('div');
tip.className = 'tip';
tip.hidden = true;
const tipTitle = tip.appendChild(document.createElement('b'));
const tipText = tip.appendChild(document.createElement('span'));
document.body.append(tip);
let current = null;

export function hideTip() {
  if (!current) return;
  const drawing = current.closest('.explained');
  drawing.classList.remove('active');
  for (const part of drawing.querySelectorAll('.on')) part.classList.remove('on');
  tip.hidden = true;
  current = null;
}

function showTip(part, x) {
  if (part !== current) {
    hideTip();
    current = part;
    const drawing = part.closest('.explained');
    const keys = (part.dataset.lights || part.dataset.part).split(' ');
    for (const other of drawing.querySelectorAll('[data-part]')) {
      other.classList.toggle('on', other.dataset.part.split(' ').some(key => keys.includes(key)));
    }
    drawing.classList.add('active');
    tipTitle.replaceChildren(withValues(part.dataset.title));
    tipText.replaceChildren(withValues(part.dataset.tip));
    tip.hidden = false;
  }
  // Above the part, or below it when there is no room. Always inside the window.
  const box = part.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = tip;
  const middle = x ?? (box.left + box.right) / 2;
  const above = box.top - height - 10;
  const top = above >= 8 ? above : Math.min(box.bottom + 10, innerHeight - height - 8);
  tip.style.left = `${Math.max(8, Math.min(middle - width / 2, document.documentElement.clientWidth - width - 8))}px`;
  tip.style.top = `${Math.max(8, top)}px`;
}

// A finger that lifts does not hide the text; a tap somewhere else does
document.addEventListener('pointerover', e => {
  const part = e.target.closest('[data-tip]');
  if (part) showTip(part, e.clientX);
  else hideTip();
});
document.addEventListener('pointermove', e => {
  if (current && e.pointerType === 'mouse' && current.contains(e.target)) showTip(current, e.clientX);
});
document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideTip(); });
document.addEventListener('focusin', e => {
  const part = e.target.closest('[data-tip]');
  if (part && part.matches(':focus-visible')) showTip(part);
  else if (!part) hideTip();
});
// Tapping another part moves the focus after its text has appeared: keep that text
document.addEventListener('focusout', e => { if (current && current.contains(e.target)) hideTip(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
addEventListener('scroll', () => { if (current && !current.matches(':focus-visible')) hideTip(); }, { passive: true });
