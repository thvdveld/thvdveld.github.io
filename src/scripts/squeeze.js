// Compress a packet: pointing at a part explains it, a click compresses it, and a second click brings it back.
// The Tab and Enter keys do the same.
// Without this script, the packet and its short version are both complete.
import { calm, withValues } from './script.js';

for (const box of document.querySelectorAll('.squeeze')) {
  const words = JSON.parse(box.dataset.words);
  const parts = [...box.querySelectorAll('[data-group]')];
  const outs = [...box.querySelectorAll('[data-out]')];
  const total = box.querySelector('.total b');
  const told = box.querySelector('.told');
  const [all, over] = box.querySelectorAll('button');
  const pieces = [...box.querySelectorAll('[data-piece]')];
  const cells = part => [...part.querySelectorAll('i')];
  const isDone = part => part.classList.contains('done');
  const partsOf = out => parts.filter(part => part.dataset.group === out.dataset.out);
  let timer = null;

  // Copies of the bytes travel to the short version, or back
  function fly(from, to) {
    if (calm.matches) return;
    const origin = box.getBoundingClientRect();
    const targets = cells(to);
    cells(from).forEach((byte, i, { length }) => {
      const a = byte.getBoundingClientRect(), b = targets[Math.floor(i * targets.length / length)].getBoundingClientRect();
      const { backgroundColor, color } = getComputedStyle(byte);
      const copy = document.createElement('i');
      copy.className = 'flying';
      copy.setAttribute('aria-hidden', 'true');
      copy.textContent = byte.textContent;
      Object.assign(copy.style, { left: `${a.left - origin.left}px`, top: `${a.top - origin.top}px`, width: `${a.width}px`, height: `${a.height}px`, backgroundColor, color });
      box.append(copy);
      copy.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${b.left - a.left + (b.width - a.width) / 2}px, ${b.top - a.top + (b.height - a.height) / 2}px) scale(.5)`, opacity: .5 },
      ], { duration: 420, delay: i * 14, easing: 'cubic-bezier(.5, 0, .3, 1)', fill: 'both' }).onfinish = () => copy.remove();
    });
  }

  function update() {
    for (const out of outs) out.classList.toggle('done', partsOf(out).every(isDone));
    // A group never counts for less than its short version, so that the number does not go back up at the end
    total.textContent = outs.reduce((sum, out) => {
      const own = partsOf(out), rest = own.filter(part => !isDone(part)).reduce((n, part) => n + cells(part).length, 0);
      return sum + (own.some(isDone) ? Math.max(rest, cells(out).length) : rest);
    }, 0);
    const left = parts.filter(part => !isDone(part)).length;
    all.disabled = !left;
    over.disabled = left === parts.length;
  }

  function say(title, text) {
    const name = document.createElement('b');
    name.append(withValues(title));
    told.replaceChildren(name, withValues(text));
  }
  const tell = part => say(part.dataset.title, part.dataset.text);

  function set(part, done) {
    if (isDone(part) === done) return;
    const out = outs.find(item => item.dataset.out === part.dataset.group);
    if (done) fly(part, out);
    part.classList.toggle('done', done);
    part.setAttribute('aria-pressed', done);
    update();
  }

  // When nothing is pointed at
  const rest = () => { told.textContent = parts.every(isDone) ? words.done : words.start; };

  // The part you point at stands out, so that it is clear what a click will compress
  function point(part) {
    for (const other of [...parts, ...pieces]) other.classList.toggle('near', other === part);
    box.classList.toggle('pointing', Boolean(part));
    if (part) tell(part);
    else rest();
  }

  // A piece of the short version, and the parts it stands for
  function pointOut(piece) {
    const out = piece.closest('[data-out]');
    const own = partsOf(out);
    const ready = isDone(out);
    // Before it is there: the parts that still have to be compressed
    const marked = ready ? own.filter((part, i) => piece.dataset.piece.split(' ').includes(String(i))) : own.filter(part => !isDone(part));
    point(piece);
    for (const part of marked) part.classList.add('near');
    if (!ready) say(...words.empty);
  }

  function start() {
    clearTimeout(timer);
    for (const part of parts) set(part, false);
    point(null);
  }

  for (const part of parts) {
    part.tabIndex = 0;
    part.setAttribute('role', 'button');
    part.setAttribute('aria-pressed', 'false');
    part.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') point(part); });
    part.addEventListener('focus', () => { if (part.matches(':focus-visible')) point(part); });
    part.addEventListener('blur', () => point(null));
    const toggle = () => {
      clearTimeout(timer);
      set(part, !isDone(part));
      if (parts.every(isDone)) rest();
      else tell(part);
    };
    part.addEventListener('click', toggle);
    part.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      toggle();
    });
  }
  for (const piece of pieces) {
    piece.tabIndex = 0;
    piece.setAttribute('role', 'img');
    piece.setAttribute('aria-label', `${piece.dataset.title}. ${piece.dataset.text}`);
    piece.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pointOut(piece); });
    piece.addEventListener('click', () => pointOut(piece));
    piece.addEventListener('focus', () => { if (piece.matches(':focus-visible')) pointOut(piece); });
    piece.addEventListener('blur', () => point(null));
  }
  for (const row of box.querySelectorAll('.bytes')) {
    row.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') point(null); });
  }

  all.addEventListener('click', () => {
    clearTimeout(timer);
    (function next() {
      const part = parts.find(item => !isDone(item));
      if (!part) return point(null);
      // Show which part it is, and then compress it
      point(part);
      timer = setTimeout(() => {
        set(part, true);
        timer = setTimeout(next, calm.matches ? 0 : 600);
      }, calm.matches ? 0 : 500);
    })();
  });
  over.addEventListener('click', start);
  box.querySelector('.controls-row').hidden = false;
  box.classList.add('live');
  start();
  update();
}

// ---------------------------
// One search: point at an earlier byte, and see how many bytes are the same from there
// ---------------------------
for (const search of document.querySelectorAll('[data-search]')) {
  const words = JSON.parse(search.dataset.search);
  const earlier = [...search.querySelectorAll('.memory .bytes i')];
  const ahead = [...document.querySelectorAll('.looking .bytes i')];
  const told = search.querySelector('.told');
  let best = 0;

  function clear() {
    search.classList.remove('comparing');
    for (const byte of [...earlier, ...ahead]) byte.classList.remove('same', 'tried');
  }

  search.addEventListener('pointerover', e => {
    const from = earlier.indexOf(e.target);
    if (from < 0) return;
    clear();
    let length = 0;
    while (length < ahead.length && from + length < earlier.length && ahead[length].textContent === earlier[from + length].textContent) {
      ahead[length].classList.add('same');
      earlier[from + length].classList.add('same');
      length++;
    }
    earlier[from].classList.add('tried');
    search.classList.add('comparing');
    best = Math.max(best, length);
    told.textContent = `${words[Math.min(length, 2)].replace('{n}', length)} ${words[3].replace('{n}', best)}`;
  });
  search.querySelector('.memory').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') clear(); });
}
