// The numbers and the drawings of this page. The template of the page says where they go.
import getMeasurements, { initialCycles } from '../../lib/measurements';
import texts from './text';

/** @returns {any} */
export default function getData(lang) {
  const t = texts[lang];
  const { versions, fastest } = getMeasurements(lang);

  const split = text => text.split(' ');
  const sender = split('20 02 0d b8 00 00 00 00 00 00 00 ff fe 00 33 44');
  const receiver = split('20 02 0d b8 00 00 00 00 00 00 00 ff fe 00 11 22');
  // [key, colour, name, compressed, original, explanation]
  const tricks = [
    ['blue', t.zeros2, '00 00 00 00 00 00 00 00 00', '87', t.aRowOfZerosBecomes],
    ['pink', t.somethingTheReceiverAlreadyHas, sender.join(' '), 'b5 f4', t.anAddressThatComesBack],
    ['green', t.everythingElse, '06 14 00 80 f1 00 fe 80', '08 06 14 00 80 f1 00 fe 80', t.newBytesAreSentAs],
  ];
  const steps = [
    ['copy-1', 'green', t.copy12Bytes, '0c 9b 02 58 7d 01 80 00 f1 05 12 00 80', '9b 02 58 7d 01 80 00 f1 05 12 00 80', t.theNumbersAreHexadecimalAnd],
    ['from', 'pink', t.repeat16Bytes, 'b5 f4', sender.join(' '), t.goBack60BytesAnd],
    ['copy-2', 'green', t.copy8Bytes, '08 06 14 00 80 f1 00 fe 80', '06 14 00 80 f1 00 fe 80', t.the8BytesAfterThe],
    ['zeros', 'blue', t.write9Zeros, '87', '00 00 00 00 00 00 00 00 00', t.theLastDigitOf87],
    ['to', 'pink', t.repeat5Bytes, 'a7 dd', 'ff fe 00 11 22', t.goBack66BytesAnd],
  ];
  // How many bytes at the start are the code; the rest is data
  const codeLength = colour => colour === 'pink' ? 2 : 1;
  // The same steps to scale: 50 bytes above, 27 below
  const short = { green: t.copied2, pink: t.repeated2, blue: t.zeros };
  const before = steps.map(step => split(step[4]).length), after = steps.map(step => split(step[3]).length);
  // The memory of the receiver, in rows of 16: what it knows, and then what it unpacks.
  // Each byte is [value, step in which it appears, step in which it is repeated, colour]
  const fixed = split('16 fe fd 17 fe fd 00 01 00 00 00 00 00 01 00 00');
  const later = from => [1, 2, 3, 4, 5].slice(from - 1).join(' ');
  const unpacked = steps.reduce((all, step, i) => all.concat(split(step[4]).map(value => [value, i + 1, 0, step[1]])), []);
  const memory = [
    [t.sendersAddress, sender.map(value => [value, 0, 2, 'pink'])],
    [t.receiversAddress, receiver.map((value, i) => [value, 0, i > 10 ? 5 : 0, 'pink'])],
    [t.fromRFC7400, fixed.map(value => [value, 0, 0, 'radio'])],
  ].concat([0, 16, 32, 48].map(start => [start ? '' : t.thePacket, unpacked.slice(start, start + 16)]));
  // The bits of two instructions: [bits, name, meaning]
  const prepare = [
    ['101', t.prepare, t.aLongOrDistantRepeat],
    ['1', t.length, t.n18More],
    ['0101', t.distance, t.n58More],
  ];
  const repeat = [
    ['11', t.repeat, t.takeBytesFromMemory],
    ['110', t.length, t.n6Plus2],
    ['100', t.distance, t.n4PlusTheLength],
  ];
  // [packet, what it does, compression ratio in the simulation, energy at 250 kbit/s, energy at 10 kbit/s]
  // [packet, meaning, compression ratio, fast radio: paper and fastest version, slow radio: the same], energy in %.
  // The second numbers are estimates: the change in the paper, minus the part of the extra processing energy that the
  // fastest version saves. Extra processing in the paper: DIS 21, DIO 205, DAO 168, DAO-ACK 67 uJ (for DAO-ACK from the
  // power trace in figure 6, since table 3 has the extra energy where the energy without GHC should be).
  // Cycles left: DIS 1890 / 8371, DIO 11589 / 104587, DAO 5245 / 45519, DAO-ACK 1786 / 11624.
  const results = [
    ['DIS', t.isThereANetwork, 1.14, [4, -4], [-11, -11]],
    ['DIO', t.thisIsTheNetwork, 1.34, [26, -13], [-22, -25]],
    ['DAO', t.youCanReachMeHere, 1.44, [7, -23], [-29, -30]],
    ['DAO-ACK', t.noted, 1.27, [2, -10], [-20, -21]],
  ];
  const count = n => String(Math.round(n)).replace(/(\d)(?=(\d{3})+$)/g, `$1${t.thousandsMark}`);
  // The version in the paper next to the fastest one: [what, before, after, difference]
  const last = versions[versions.length - 1];
  const unit = t.b, times = (initialCycles / fastest).toFixed(1).replace('.', t.decimalMark);
  const gains = [
    [t.cyclesForOneDIO, count(initialCycles), count(fastest), t.fewer({ times })],
    ['RAM', `128 ${unit}`, `${count(last[4])} ${unit}`, `+${last[4] - 128} ${t.bytes}`],
    ['Flash', t.paperVersion, `+${(last[3] / 1000).toFixed(1).replace('.', t.decimalMark)} ${t.kB}`, `+${count(last[3])} ${t.bytes}`],
  ];
  // ---- The battery: average power of a node that sends the RPL messages of the simulation, and wakes up for TSCH ----
  // Messages per node per hour, and the energy of one in uJ: [messages, without GHC, change in the paper, change with the
  // fastest version]. The simulation had 7 DIS, 100 DIO, 60 DAO and 60 DAO-ACK in an hour, for 10 nodes.
  const fastRadio = [[.7, 191, 8, -8.2], [10, 465, 120.6, -62.1], [6, 504, 34.5, -114.2], [6, 475, 7.7, -49]];
  const slowRadio = [[.7, 3036, -299, -315], [10, 7788, -1737, -1918], [6, 10025, -2872, -3021], [6, 6965, -1398, -1455]];
  const average = (radio, column) => radio.reduce((sum, message) => sum + message[0] * message[column], 0) / 3600;
  const battery = .235 * 3600 * 3 * 1e6;
  // CR2032: 235 mAh at 3 V, in uJ
  const asleep = 2.35 * 3;
  // nRF52840 with a running clock and all RAM kept, in uW
  // One slot in which nothing arrives, in uJ. Fast: 2.2 ms at 6.26 mA. Slow: 2.2 ms and 5 bytes of preamble, at 23 mA.
  const emptyFast = 2.2 * 6.26 * 3, emptySlow = 6.2 * 23 * 3;
  const days = power => battery / power / 86400;
  // Listening slots per second. Orchestra: one in 397, one in 31 and one in 17 slots of 10 ms. RFC 8180: one in 101.
  const schedules = [
    [t.fastRadioBusySchedule, t.listens9TimesPerSecond, emptyFast * 100 * (1 / 397 + 1 / 31 + 1 / 17), fastRadio],
    [t.fastRadioQuietSchedule, t.listensOncePerSecond, emptyFast * 100 / 101, fastRadio],
    [t.slowRadioQuietSchedule, t.listensOnceEvery12Seconds, emptySlow / (101 * .12), slowRadio],
  ].map(row => {
    const sending = average(row[3], 1), power = asleep + row[2] + sending, life = days(power);
    return { name: row[0], text: row[1], life, shares: [asleep, row[2], sending].map(part => part / power * 100), gains: [2, 3].map(column => days(power + average(row[3], column)) - life) };
  });
  const gain = d => {
    const hours = Math.abs(d) < 1, n = Math.round(Math.abs(hours ? d * 24 : d));
    return `${d < 0 ? '−' : '+'}${n} ${hours ? t.hours : t.days}`;
  };
  const budget = [['grey', t.sleeping], ['blue', t.listening], ['pink', t.sendingRPLMessages]];
  const scheduler = 'https://doi.org/10.3390/s22176397';
  const percent = n => `${n < 0 ? '−' : '+'}${Math.abs(n)}${lang === 'fr' ? '\u00a0' : ''}%`;
  // The packet of the steps, seen from the sender: [title, text]
  const packing = [
    [t.n12NewBytes, t.nothingToGainHereThey],
    [t.theAddressOfTheSender, t.theReceiverAlreadyHasIt],
    [t.n8NewBytes, t.copiedAgainWithOneByte],
    [t.n9Zeros, t.oneByteIsEnoughFor],
    [t.theEndOfTheReceivers, t.theReceiverKnowsItsOwn],
  ];
  const squeezed = steps.map((step, i) => ({ colour: step[1], pieces: [{ bytes: split(step[3]), title: step[2], text: step[5] }], fields: [{ colour: step[1], bytes: split(step[4]), title: packing[i][0], text: packing[i][1] }] }));
  // The tool for your own bytes. ghc.js reads this: the texts, and the examples as [format, data, sender, receiver]
  const lab = {
    words: {
      shorter: t.fromBytesBecomeToThat,
      longer: t.fromBytesBecomeToGHC,
      // One byte always needs a code in front
      single: t.n1ByteBecomes2GHC,
      equal: t.fromBytesStayToGHC,
      empty: t.typeSomeBytesToStart,
      hex: t.useOnlyTheDigits0,
      half: t.theLastByteIsNot,
      long: t.thisToolTakesAtMost,
      address: t.thatIsNotAnIPv6,
      copy: t.copyNBytes,
      copyOne: t.copy1Byte,
      repeat: t.repeatNBytes,
      zeros: t.writeNZeros,
      copyText: t.nothingToGainHereSent,
      zerosText: t.oneByteIsEnoughFor,
      repeatText: t.theseStartDistanceBytesBack,
      places: {
        sender: t.theAddressOfTheSender2,
        receiver: t.theAddressOfTheReceiver,
        fixed: t.the16FixedBytesFrom,
        packet: t.thePacketItself,
      },
    },
    examples: [
      ['hex', '9b 02 58 7d 01 80 00 f1 05 12 00 80 20 02 0d b8 00 00 00 00 00 00 00 ff fe 00 33 44 06 14 00 80 f1 00 fe 80 00 00 00 00 00 00 00 00 00 ff fe 00 11 22', '2002:db8::ff:fe00:3344', '2002:db8::ff:fe00:1122'],
      ['hex', '87 00 a7 68 00 00 00 00 fe 80 00 00 00 00 00 00 02 1c da ff fe 00 30 23 01 01 3b d3 00 00 00 00 1f 02 00 00 00 00 00 06 00 1c da ff fe 00 20 24', '2002:db8::ff:fe00:3bd3', 'fe80::21c:daff:fe00:3023'],
      ['text', '{"temp":21.5,"temp_min":19.0,"temp_max":23.5}', 'fe80::1', 'fe80::2'],
      ['hex', '3f a9 c4 1e 77 d2 58 0b e6 91 4a bd 23 f8 6c 05 9e d1 37 82 c9 5b f4 16', 'fe80::1', 'fe80::2'],
    ],
  };
  const exampleNames = [t.RPLMessageDAO, t.lookingForANeighbourNDP, t.aMeasurementAsText, t.randomBytesLikeEncryptedData];

  return {
    tricks, split, codeLength, steps, memory, later, prepare, repeat, gains,
    results, budget, schedules, gain, scheduler, squeezed, lab, exampleNames,
    before, after, short, percent,
  };
}
