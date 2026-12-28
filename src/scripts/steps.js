import { calm } from './script.js';
import { hideTip } from './tips.js';

// ---------------------------
// The window of the decoder: it slides to the next code, and then opens over the data of that code
// ---------------------------
for (const tape of document.querySelectorAll('.tape')) {
  const strip = tape.querySelector('.strip');
  const frame = tape.querySelector('.window');
  const tag = frame.querySelector('span');
  const cells = [...strip.querySelectorAll('i')];
  const sizes = JSON.parse(tape.dataset.steps);
  let step = 0;
  let timer = null;

  function place(from, size) {
    frame.style.setProperty('--from', from);
    frame.style.setProperty('--size', size);
  }

  // On a narrow screen the strip moves, so that the window stays in sight
  function follow(from, size) {
    const room = tape.clientWidth - 16;
    const cell = strip.offsetWidth / cells.length;
    const hidden = Math.max(0, strip.offsetWidth - room);
    const middle = (from + size / 2) * cell - room / 2;
    strip.style.translate = `${-Math.max(0, Math.min(hidden, middle))}px 0`;
  }

  function show() {
    clearTimeout(timer);
    for (const cell of cells) cell.classList.toggle('done', Number(cell.dataset.step) < step);
    const from = sizes.slice(0, Math.max(0, step - 1)).reduce((sum, size) => sum + size[1], 0);
    const [code, all] = step ? sizes[step - 1] : [0, 0];
    tag.textContent = step ? tape.dataset.words.replace('{n}', all > 1 ? `${from + 1}–${from + all}` : from + 1) : tape.dataset.start;
    frame.classList.toggle('end', from > cells.length * .75);
    follow(from, all);
    if (calm.matches || code === all) place(from, all);
    else {
      place(from, code);
      timer = setTimeout(place, 650, from, all);
    }
  }

  // The bytes of a step fly to their place in the packet, one by one. Copied bytes come from the strip, repeated
  // bytes from the memory, and all zeros from their one code.
  const player = tape.closest('.player');
  let flights = [];
  let launch = null;

  // A second window in the packet, around the bytes of this step that are written. One frame for every row it covers.
  const written = [...player.querySelectorAll('.memory [data-show][data-hot]')];
  const frames = [...player.querySelectorAll('.writing')];
  const sizeOf = step => written.filter(cell => Number(cell.dataset.hot) === step).length;
  function write(count) {
    const from = written.findIndex(cell => Number(cell.dataset.hot) === step);
    frames.forEach((frame, row) => {
      const start = Math.max(row * 16, from), end = Math.min(row * 16 + 16, from + count);
      frame.classList.toggle('off', from < 0 || end <= start);
      if (end <= start) return;
      frame.style.setProperty('--from', start - row * 16);
      frame.style.setProperty('--size', end - start);
    });
  }

  function land() {
    clearTimeout(launch);
    for (const flight of flights) flight.cancel();
    flights = [];
    for (const ghost of player.querySelectorAll('.ghost')) ghost.remove();
    for (const cell of player.querySelectorAll('.waiting')) cell.classList.remove('waiting');
  }

  function fly() {
    const [code, all] = sizes[step - 1];
    const targets = [...player.querySelectorAll(`.memory [data-show][data-hot="${step}"]`)];
    const read = cells.filter(cell => Number(cell.dataset.step) === step);
    const known = [...player.querySelectorAll(`.memory .source[data-hot="${step}"]`)];
    const sources = known.length ? known : all > code ? read.slice(code) : targets.map(() => read[0]);
    for (const target of targets) target.classList.add('waiting');
    // First the window has to be in place
    launch = setTimeout(() => {
      const origin = player.getBoundingClientRect();
      targets.forEach((target, i) => {
        const from = sources[i].getBoundingClientRect(), to = target.getBoundingClientRect();
        const ghost = document.createElement('span');
        ghost.className = 'bytes ghost';
        ghost.setAttribute('aria-hidden', 'true');
        ghost.style.cssText = `left:${to.left - origin.left}px;top:${to.top - origin.top}px;width:${to.width}px;height:${to.height}px`;
        const byte = target.cloneNode(true);
        byte.classList.remove('waiting');
        ghost.append(byte);
        player.append(ghost);
        const flight = ghost.animate([
          { translate: `${from.left - to.left}px ${from.top - to.top}px`, opacity: 0 },
          { opacity: 1, offset: .1 },
          { translate: '0 0', opacity: 1 },
        ], { duration: 600, delay: i * 70, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'backwards' });
        flight.onfinish = () => { target.classList.remove('waiting'); ghost.remove(); write(i + 1); };
        flights.push(flight);
      });
    }, all > code ? 1100 : 600);
  }

  // The first time the strip is in sight, its bytes come in from the right
  let arrivals = [];
  if (!calm.matches) {
    arrivals = cells.map((cell, i) => {
      const arrival = cell.animate([{ translate: `${tape.clientWidth}px 0` }, { translate: '0 0' }], { duration: 700, delay: i * 55, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'backwards' });
      arrival.pause();
      return arrival;
    });
    new IntersectionObserver((entries, observer) => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      for (const arrival of arrivals) if (arrival.playState === 'paused') arrival.play();
    }, { threshold: .8 }).observe(tape);
  }

  player.addEventListener('step', e => {
    const forward = e.detail > step;
    step = e.detail;
    land();
    show();
    if (step) for (const arrival of arrivals) arrival.cancel();
    const flying = forward && !calm.matches;
    write(flying ? 0 : sizeOf(step));
    if (flying) fly();
  });
  addEventListener('resize', () => { land(); show(); write(sizeOf(step)); });
}

// ---------------------------
// Drawings that you walk through step by step.
// data-show="2 3": visible in steps 2 and 3. data-hot="2": the subject of step 2.
// Without this script everything is visible, in its final state.
for (const player of document.querySelectorAll('.player')) {
  const parts = [...player.querySelectorAll('[data-show], [data-hot]')];
  const [back, next] = player.querySelectorAll('.controls-row button');
  const last = Number(player.dataset.last);
  const has = (list, step) => list !== undefined && list.split(' ').includes(String(step));
  let step = 0;

  function go(to) {
    step = Math.max(0, Math.min(last, to));
    hideTip();
    for (const part of parts) {
      if (part.dataset.show !== undefined) part.classList.toggle('off', !has(part.dataset.show, step));
      if (part.dataset.hot !== undefined) part.classList.toggle('hot', has(part.dataset.hot, step));
    }
    player.dispatchEvent(new CustomEvent('step', { detail: step }));
    back.disabled = step === 0;
    next.disabled = step === last;
  }

  back.addEventListener('click', () => go(step - 1));
  next.addEventListener('click', () => go(step + 1));
  player.classList.add('playing');
  player.querySelector('.controls-row').hidden = false;
  go(0);
}

// ---------------------------
// Two searches that run next to each other, when they come in sight and with the button
// ---------------------------
if (!calm.matches) for (const race of document.querySelectorAll('.race')) {
  const again = race.querySelector('.again');
  function run() {
    race.classList.remove('run');
    race.offsetWidth; // makes the animations start over
    race.classList.add('run');
  }
  again.hidden = false;
  again.addEventListener('click', run);
  new IntersectionObserver((entries, observer) => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    run();
  }, { threshold: .5 }).observe(race);
}

// ---------------------------
// Routes: choose where A and B are, and see the way in three kinds of network
// ---------------------------
const routes = document.querySelector('.routes');

if (routes) {
  const { nodes, words } = JSON.parse(routes.dataset.network);
  const figures = [...routes.querySelectorAll('[data-mode]')];
  const choices = [...document.querySelectorAll('.choose button')];
  const ends = { a: Number(routes.dataset.a), b: Number(routes.dataset.b) };
  let moving = 'b';
  let run = 0;

  const up = id => nodes[id].parent === null ? [id] : [id, ...up(nodes[id].parent)];
  const until = (list, id) => list.slice(0, list.indexOf(id) + 1);

  function way(mode) {
    const climb = up(ends.a);
    if (climb.includes(ends.b)) return { up: until(climb, ends.b), down: [], arrives: true };
    if (mode === 'up') return { up: climb, down: [], arrives: false };
    const below = up(ends.b);
    const turn = mode === 'root' ? 0 : climb.find(id => below.includes(id));
    return { up: until(climb, turn), down: until(below, turn).reverse(), arrives: true };
  }

  // Straight lines on top of the branches. Where the way up and the way down share a branch, both move aside.
  function line(list, other, side) {
    return list.slice(1).map((id, i) => {
      const from = nodes[list[i]], to = nodes[id];
      const x = other.includes(id) && other.includes(list[i]) ? side : 0;
      return `M${from.x + x} ${from.y}L${to.x + x} ${to.y}`;
    }).join('');
  }

  // A packet that travels the route once
  function travel(figure, turn) {
    const packet = figure.querySelector('.packet');
    const legs = [...figure.querySelectorAll('.leg')].filter(leg => leg.getAttribute('d').includes('L'));
    const lengths = legs.map(leg => leg.getTotalLength());
    const total = lengths.reduce((sum, length) => sum + length, 0);
    let start = null;
    function frame(now) {
      if (turn !== run) return;
      start ??= now;
      let along = (now - start) / 1000 * 260;
      if (along >= total) { packet.classList.add('off'); return; }
      let i = 0;
      while (along > lengths[i]) along -= lengths[i++];
      const at = legs[i].getPointAtLength(along);
      packet.setAttribute('cx', at.x);
      packet.setAttribute('cy', at.y);
      packet.classList.remove('off');
      requestAnimationFrame(frame);
    }
    if (total) requestAnimationFrame(frame);
  }

  function draw() {
    run++;
    for (const figure of figures) {
      const route = way(figure.dataset.mode);
      const [first, second] = figure.querySelectorAll('.leg');
      first.setAttribute('d', line(route.up, route.down, -5));
      second.setAttribute('d', line(route.down, route.up, 5));
      figure.querySelector('.packet').classList.add('off');
      for (const node of figure.querySelectorAll('[data-node]')) {
        const id = Number(node.dataset.node);
        const end = id === ends.a ? 'a' : id === ends.b ? 'b' : '';
        node.setAttribute('class', `node ${end === 'a' ? 'pink' : end === 'b' ? 'orange' : id === 0 ? 'yellow' : 'plain'}`);
        node.querySelector('text').textContent = end.toUpperCase();
      }
      const hops = route.up.length + Math.max(route.down.length, 1) - 2;
      figure.querySelector('.hops').textContent = !route.arrives ? words.none : hops === 1 ? words.one : words.many.replace('{n}', hops);
      if (!calm.matches) travel(figure, run);
    }
  }

  for (const choice of choices) {
    choice.addEventListener('click', () => {
      moving = choice.value;
      for (const other of choices) other.setAttribute('aria-pressed', other === choice);
    });
  }
  function put(node) {
    const id = Number(node.dataset.node);
    if (id === ends.a || id === ends.b) return;
    ends[moving] = id;
    draw();
  }
  // The chosen end follows the mouse
  routes.addEventListener('pointerover', e => {
    const node = e.pointerType === 'mouse' && e.target.closest('[data-node]');
    if (node) put(node);
  });
  routes.addEventListener('click', e => {
    const node = e.target.closest('[data-node]');
    if (node) put(node);
  });
  routes.addEventListener('keydown', e => {
    const node = e.target.closest('[data-node]');
    if (!node || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    put(node);
  });
  document.querySelector('.choose').hidden = false;
  routes.classList.add('live');
  new IntersectionObserver((entries, observer) => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    draw();
  }, { threshold: .4 }).observe(routes);
}
