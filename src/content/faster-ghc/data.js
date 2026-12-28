// The numbers and the drawings of this page. The template of the page says where they go.
import { getBytes } from '../../lib/article';
import getMeasurements, { initialCycles } from '../../lib/measurements';
import texts from './text';

/** @returns {any} */
export default function getData(lang) {
  const t = texts[lang];
  const bytes = getBytes(lang);
  const { versions } = getMeasurements(lang);

  const split = text => text.split(' ');
  const count = n => String(Math.round(n)).replace(/(\d)(?=(\d{3})+$)/g, `$1${t.thousandsMark}`);
  // ---- The example: the compressor is at byte 60 of the packet, so there are 48 + 60 = 108 earlier bytes ----
  const known = split('fe 80 00 00 00 00 00 00 02 1c da ff fe 00 30 23 ff 02 00 00 00 00 00 00 00 00 00 00 00 00 00 1a 16 fe fd 17 fe fd 00 01 00 00 00 00 00 01 00 00');
  const packet = split('9b 01 7a 5f 00 f0 01 00 88 00 00 00 20 02 0d b8 00 00 00 00 00 00 00 ff fe 00 fa ce 04 0e 00 14 09 ff 00 00 01 00 00 00 00 00 00 00 08 1e 80 20 ff ff ff ff ff ff ff ff 00 00 00 00');
  const ahead = split('20 02 0d b8 00 00 00 00 00 00 00 ff fe 00 fa ce');
  const earlier = known.concat(packet);
  // In which steps a place is still a candidate
  const hot = earlier.map((value, i) => {
    const inMatch = i >= 60 && i < 76;
    const steps = [0];
    if (value === ahead[0]) steps.push(1);
    if (i === 60) steps.push(2);
    if (inMatch) steps.push(3);
    return steps.join(' ');
  });
  const names = [t.sendersAddress, t.receiversAddress, t.fromRFC7400, t.thePacketSoFar];
  const rows = [0, 16, 32, 48, 64, 80, 96].map((start, r) => [names[r] || '', start]);
  const walk = [
    [t.n108Places, t.theFirstVersionComparesFrom],
    [t.n2PlacesStartWith20, t.theFirstByte20Rules],
    [t.n1PlaceStartsWith20, t.thePair2002Leaves],
    [t.aMatchOf16Bytes, t.theRemainingBytesAreOnly],
  ];
  // ---- The drawings of the ideas. They use the same packet, and the hash of the source code. ----
  const whole = earlier.concat(ahead, split('03 0e 40 00 ff ff ff ff 20 02 0d b8 00 00 00 00'));
  const starts = (pair, end) => whole.slice(0, end).map((_, i) => i).filter(i => i + 1 <= end && whole[i] + whole[i + 1] === pair);
  const back = list => list.slice().reverse();
  const range = (from, to) => Array.from({ length: to - from }, (_, i) => from + i);
  const entry = (a, b) => (parseInt(a, 16) * 37 + parseInt(b, 16)) % 512;
  // The first place in a entry when the compressor is at byte 84, the last 20 02 of the packet
  const lastIn = number => back(range(0, 132)).find(i => entry(whole[i], whole[i + 1]) === number);
  const cell = i => ({ x: 176 + i % 16 * 19, y: 26 + Math.floor(i / 16) * 19 });
  const hunt = [
    [t.computeTheHash, t.thePacketEndsWithAnother],
    [t.entry162Holds108, t.theSearchJumpsToPosition],
    [t.ifTheMatchHadBeen, t.theSearchWouldContinueWith],
    [t.endOfTheList, t.position60HasNoPredecessor],
  ];
  // ---- The versions: [name, what changed, cycles for the DIO, cycles for 39 packets, flash more than the first, RAM] ----
  const totals = [661042, 599608, 436909, 398830, 247934];
  const all = [[t.versionInThePaper, t.comparesEveryByteWithEverything, initialCycles, 3678939, 0, 128]]
    .concat(versions.map((v, i) => [v[0], v[1], v[2], totals[i], v[3], v[4]]))
    .concat([[t.skipUselessPairs, t.anExperimentNotFinishedYet, 12373, 224650, 4420, 996]]);
  const number = (n, digits) => n.toFixed(digits).replace('.', t.decimalMark);
  const factor = (before, after) => number(before / after, 1) + '×';
  const change = (before, after) => `${after > before ? '+' : '−'}${Math.round(Math.abs(after / before - 1) * 100)}${t.mark}%`;
  const milliseconds = (cycles, digits) => number(cycles / 64000, digits) + '\u00a0ms';
  // at 64 MHz
  // The version in the paper next to the one with the lists: [what, before, after, difference]
  const paperVersion = all[0], listVersion = all[5];
  const gains = [
    [t.timeForTheDIO, milliseconds(paperVersion[2], 1), milliseconds(listVersion[2], 2), t.faster({ factor, paperVersion, listVersion })],
    [t.timeForAll39Packets, milliseconds(paperVersion[3], 0), milliseconds(listVersion[3], 1), t.faster2({ factor, paperVersion, listVersion })],
    ['RAM', `${paperVersion[5]} ${t.b}`, `${count(listVersion[5])} ${t.b}`, `+${listVersion[5] - paperVersion[5]} ${bytes}`],
    ['Flash', t.paperVersion, `+${number(listVersion[4] / 1000, 1)} ${t.kB}`, `+${count(listVersion[4])} ${bytes}`],
  ];
  // Every packet: [name, bytes, bytes after compression, cycles in the paper, cycles with the lists]
  const packets = [
    ['RPL DIS', 8, 6, 8371, 1890],
    ['RPL DIO', 92, 52, 104587, 11589],
    ['RPL DAO', 50, 27, 45519, 5245],
    ['Neighbor Solicitation', 48, 26, 43104, 4667],
    ['Router Solicitation', 24, 12, 17242, 3174],
    ['Router Advertisement', 96, 58, 109894, 11256],
    ['DTLS data', 42, 27, 51287, 3963],
    ['DTLS data, 2', 35, 22, 38466, 3727],
    ['DTLS handshake', 67, 53, 124367, 6558],
    ['RPL DIS, solicited information', 27, 25, 34951, 4493],
    ['RPL DIO, ETX', 52, 44, 74264, 6438],
    ['RPL DIO, prefix', 76, 52, 95589, 9067],
    ['RPL DAO, non-storing', 66, 27, 41435, 5063],
    ['RPL DAO, 3 targets', 74, 43, 80088, 8189],
    ['RPL DAO-ACK', 8, 9, 11624, 1786],
    ['Neighbor Advertisement, ARO', 40, 25, 34331, 5614],
    ['ICMPv6 Echo Request', 64, 64, 137467, 5072],
    ['ICMPv6 Port Unreachable', 76, 46, 104229, 6476],
    ['MLD report', 48, 22, 30548, 6422],
    ['CoAP GET', 21, 22, 33373, 2511],
    ['CoAP discovery', 25, 26, 41057, 2815],
    ['CoAP link format', 138, 96, 223956, 12001],
    ['CoAP Observe', 19, 20, 29633, 2705],
    ['CoAP SenML JSON', 111, 101, 227182, 11244],
    ['CoAP SenML CBOR', 74, 75, 170910, 6833],
    ['LwM2M register', 95, 75, 151233, 9976],
    ['LwM2M device', 108, 107, 296540, 9560],
    ['CoAP block transfer', 77, 78, 182217, 6082],
    ['CoAP OSCORE', 53, 54, 107659, 4449],
    ['DTLS ClientHello', 103, 88, 228475, 11598],
    ['DTLS, encrypted CoAP', 77, 64, 157849, 6001],
    ['MQTT-SN CONNECT', 15, 16, 21290, 2789],
    ['MQTT-SN PUBLISH', 48, 48, 89795, 4837],
    ['DNS query', 34, 30, 49709, 5924],
    ['DNS response', 62, 42, 72319, 7876],
    ['NTP request', 48, 17, 37810, 6390],
    ['DHCPv6 Solicit', 50, 35, 59319, 7552],
    ['SNMP GET', 43, 43, 74496, 5571],
    ['Syslog', 95, 94, 236754, 10531],
  ];
  // The DIO is drawn last, on top of its neighbours
  packets.sort((a, b) => (a[0] === 'RPL DIO') - (b[0] === 'RPL DIO'));
  // The names that are written in the drawing: [sideways, down, alignment], in the wide and in the narrow one
  const named = {
    'RPL DIO': [[0, 28, 'middle'], [0, -13, 'middle']],
    'LwM2M device': [[-14, 6, 'end'], [-11, 5, 'end']],
    'RPL DIS': [[14, 6, 'start'], [0, 21, 'middle']],
    'MLD report': [[0, 28, 'middle']],
    'RPL DAO-ACK': [[0, 28, 'middle']],
  };
  const slow = [
    'fn compress(&mut self) {',
    '    while self.i < self.src.len() {',
    '        let zeros = self.count_zeros();',
    '        let (src_f, src_b, dst_f) = self.find_best_match();',
    '        // Write a back-reference, a run of zeros or a literal,',
    '        // and move self.i past it.',
    '    }',
    '}',
    '',
    'fn find_best_match(&self) -> (usize, usize, usize) {',
    '    let mut best_count = 0;',
    '    let mut src_f = 0; // where the match starts in the packet',
    '    let mut src_b = 0; // where it ends',
    '    let mut dst_f = 0; // where the earlier copy starts',
    '',
    '    let haystack = &self.src[self.i..];',
    '',
    '    // The dictionary: both addresses and the bytes from the RFC.',
    '    for j in 0..48 {',
    '        let needle = &self.dst[j..];',
    '        let count = haystack',
    '            .iter()',
    '            .enumerate()',
    '            .take_while(|(k, b)| needle[*k] == **b)',
    '            .count();',
    '',
    '        if count > 1 && best_count <= count {',
    '            src_f = self.i;',
    '            src_b = self.i + count;',
    '            dst_f = j;',
    '            best_count = count;',
    '        }',
    '    }',
    '',
    '    // The part of the packet that is already compressed.',
    '    for j in 0..self.i {',
    '        let needle = &self.src[j..];',
    '        let count = haystack',
    '            .iter()',
    '            .enumerate()',
    '            .take(self.i - j)',
    '            .take_while(|(k, b)| needle[*k] == **b)',
    '            .count();',
    '',
    '        if count > 1 && best_count <= count {',
    '            src_f = self.i;',
    '            src_b = self.i + count;',
    '            dst_f = j + 48;',
    '            best_count = count;',
    '        }',
    '    }',
    '',
    '    (src_f, src_b, dst_f)',
    '}',
  ].join('\n');
  const fast = ['// simplified', 'let mut pos = last[hash(ahead[0], ahead[1])];', 'while pos != 0 {', '    let start = pos - 1;', '    let len = common_prefix(&history[start..], ahead);', '    if len > best.len {', '        best = Match { start, len };', '    }', '    pos = previous[pos];', '}'].join('\n');
  const overflow = ['let na = (18 - 2) / 8;           // 2, but the format has one bit for it', 'let code = 0b1010_0000 | na << 4; // 2 << 4 = 0b0010_0000: already set!'].join('\n');
  // Colour Rust while building, so that the page needs no script for it. The order matters: the first kind that fits wins.
  const kinds = [
    ['comment', '\\/\\/.*'],
    ['number', '\\b(?:0[xb][\\da-f_]+|\\d[\\d_]*)\\b'],
    ['keyword', '\\b(?:let|mut|const|for|in|while|if|else|return|fn|self)\\b'],
    ['type', '\\b(?:u8|u32|usize|[A-Z][a-z]\\w*)\\b'],
    ['call', '\\b[a-z_]\\w*(?=\\()'],
  ];
  const rust = new RegExp(kinds.map(kind => `(${kind[1]})`).join('|'), 'g');
  const escaped = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const highlight = text => {
    let html = '', at = 0;
    for (const match of text.matchAll(rust)) {
      const kind = kinds[match.slice(1).findIndex(group => group !== undefined)][0];
      html += `${escaped(text.slice(at, match.index))}<span class="${kind}">${escaped(match[0])}</span>`;
      at = match.index + match[0].length;
    }
    return html + escaped(text.slice(at));
  };
  // Set the byte values in a sentence apart. "de" is left out, since it is a word in Dutch and French.
  const byte = '(?!de\\b)[0-9a-f]{2}';
  const byteValues = new RegExp(`\\b(?:${byte}(?: ${byte})+|00|01|20|7f|fe)\\b(?! ?[×%])`, 'g');
  const withBytes = text => text.replace(byteValues, '<code class="byte">$&</code>');
  // What the search says: nothing, one byte, more bytes, the longest
  const searching = t.nothingTheSameFromHere;

  return {
    slow, ahead, searching, walk, withBytes, rows, earlier, hot, starts, back,
    range, lastIn, cell, hunt, fast, overflow, gains, all, count, change, factor,
    paperVersion, highlight, packets, named,
  };
}
