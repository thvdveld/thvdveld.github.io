// GHC (RFC 7400) in the browser. It makes the same choices as the Rust version, but simply tries every earlier place.
import { hideTip } from './tips.js';

const fixedBytes = [0x16, 0xfe, 0xfd, 0x17, 0xfe, 0xfd, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0];

// Returns the codes: { kind: copy, zeros or repeat, from: first byte in data, count, distance, bytes: what is sent }
function compressGhc(sender, receiver, data) {
  const all = [...sender, ...receiver, ...fixedBytes, ...data];
  const known = 48;
  const codes = [];
  let copied = 0;

  // New bytes, at most 95 per code
  function flush(end) {
    for (; copied < end; copied += 95) {
      const part = data.slice(copied, Math.min(end, copied + 95));
      codes.push({ kind: 'copy', from: copied, count: part.length, bytes: [part.length, ...part] });
    }
  }

  let i = 0;
  while (i < data.length) {
    const here = known + i;
    let zeros = 0;
    while (zeros < 17 && data[i + zeros] === 0) zeros++;

    // The closest match that saves the most, if that is more than a code for the zeros does
    let best = null, saved = Math.max(1, zeros - 1), length = Math.max(1, zeros);
    for (let start = here - 1; start >= 0; start--) {
      let same = 0;
      while (start + same < here && i + same < data.length && all[start + same] === data[i + same]) same++;
      if (same <= length) continue;
      const distance = here - start;
      const extra = Math.max(Math.floor((same - 2) / 8), Math.ceil(Math.floor((distance - same) / 8) / 15));
      if (same - 1 - extra < saved) continue;
      best = { count: same, distance };
      saved = same - 1 - extra;
      length = same;
    }

    if (best) {
      flush(i);
      const { count, distance } = best;
      const bytes = [];
      let n = Math.floor((count - 2) / 8), s = Math.floor((distance - count) / 8);
      while (n || s) {
        const more = Math.min(n, 1), further = Math.min(s, 15);
        bytes.push(0xa0 | more << 4 | further);
        n -= more;
        s -= further;
      }
      bytes.push(0xc0 | (count - 2) % 8 << 3 | (distance - count) % 8);
      codes.push({ kind: 'repeat', from: i, count, distance, bytes });
      i += count;
      copied = i;
    } else if (zeros >= 2) {
      flush(i);
      codes.push({ kind: 'zeros', from: i, count: zeros, bytes: [0x80 | zeros - 2] });
      i += zeros;
      copied = i;
    } else i++;
  }
  flush(data.length);
  return codes;
}

// ---- The page: a packet that you type, and what GHC makes of it ----
const lab = document.querySelector('.lab');

if (lab) {
  const { words, examples } = JSON.parse(lab.dataset.lab);
  const field = name => lab.querySelector(`[name=${name}]`);
  const [example, format, data, sender, receiver] = ['example', 'format', 'data', 'sender', 'receiver'].map(field);
  const told = lab.querySelector('.told');
  const rows = [...lab.querySelectorAll('.bytes')];
  const colours = { copy: 'green', repeat: 'pink', zeros: 'blue' };
  const most = 512;
  const hex = byte => byte.toString(16).padStart(2, '0');
  const fill = (text, values) => text.replace(/{(\w+)}/g, (all, name) => values[name]);

  // The browser checks an IPv6 address and writes it in its shortest form; what :: stands for is added here
  function address(text) {
    let short;
    try { short = new URL(`http://[${text.trim()}]`).hostname.slice(1, -1); } catch { return null; }
    const [start, end] = short.split('::').map(half => half.split(':').filter(Boolean));
    const groups = end ? [...start, ...Array(8 - start.length - end.length).fill('0'), ...end] : start;
    return groups.flatMap(group => { const n = parseInt(group, 16); return [n >> 8, n & 255]; });
  }

  // The bytes, or the name of what is wrong with them
  function parse() {
    if (format.value === 'text') return [...new TextEncoder().encode(data.value)];
    const digits = data.value.replace(/0x|[\s,:]/gi, '');
    if (/[^\da-f]/i.test(digits)) return 'hex';
    if (digits.length % 2) return 'half';
    return (digits.match(/../g) || []).map(pair => parseInt(pair, 16));
  }

  function show(row, code, i, bytes, codeLength, title, text) {
    const part = document.createElement('span');
    Object.assign(part.dataset, { part: `lab-${i}`, title, tip: text });
    part.className = colours[code.kind];
    part.tabIndex = 0;
    part.setAttribute('role', 'img');
    part.setAttribute('aria-label', `${title}. ${text}`);
    bytes.forEach((byte, n) => {
      const cell = document.createElement('i');
      cell.textContent = hex(byte);
      if (n < codeLength) cell.className = 'code-byte';
      part.append(cell);
    });
    row.append(part);
  }

  function run() {
    hideTip();
    const bytes = parse(), a = address(sender.value), b = address(receiver.value);
    const wrong = typeof bytes === 'string' ? bytes : bytes.length > most ? 'long' : !bytes.length ? 'empty' : !a || !b ? 'address' : null;
    data.setAttribute('aria-invalid', Boolean(wrong) && wrong !== 'address' && wrong !== 'empty');
    sender.setAttribute('aria-invalid', !a);
    receiver.setAttribute('aria-invalid', !b);
    for (const row of rows) row.replaceChildren();
    lab.querySelector('.result').hidden = Boolean(wrong);
    if (wrong) { told.textContent = words[wrong]; return; }

    const codes = compressGhc(a, b, bytes);
    const after = codes.reduce((sum, code) => sum + code.bytes.length, 0);
    const change = Math.round(Math.abs(bytes.length - after) / bytes.length * 100);
    told.textContent = fill(bytes.length === 1 ? words.single : after < bytes.length ? words.shorter : after > bytes.length ? words.longer : words.equal, { from: bytes.length, to: after, percent: change });
    codes.forEach((code, i) => {
      const title = fill(code.count === 1 ? words.copyOne : words[code.kind], { n: code.count });
      const start = 48 + code.from - code.distance;
      const place = start < 16 ? 'sender' : start < 32 ? 'receiver' : start < 48 ? 'fixed' : 'packet';
      const text = code.kind === 'repeat' ? fill(words.repeatText, { distance: code.distance, place: words.places[place] }) : words[`${code.kind}Text`];
      show(rows[0], code, i, bytes.slice(code.from, code.from + code.count), 0, title, text);
      show(rows[1], code, i, code.bytes, code.kind === 'copy' ? 1 : code.bytes.length, title, text);
    });
  }

  function choose() {
    const chosen = examples[example.value];
    if (!chosen) return;
    [format.value, data.value, sender.value, receiver.value] = chosen;
    run();
  }

  example.addEventListener('change', choose);
  for (const input of [format, data, sender, receiver]) {
    input.addEventListener('input', () => { example.value = 'own'; run(); });
  }
  lab.hidden = false;
  example.value = '0';
  choose();
}
