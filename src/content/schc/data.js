// The numbers and the drawings of this page. The template of the page says where they go.
import texts from './text';

/** @returns {any} */
export default function getData(lang) {
  const t = texts[lang];

  const draft = 'https://datatracker.ietf.org/doc/html/draft-ietf-6lo-schc-15dot4-15';
  // Values from a packet, in the font of the bytes: addresses, ports, and what stands between backticks
  const mono = text => text.replace(/`([^`]+)`|fe80::\/64|\b(?:4\d{4}|5683)\b/g, (all, inside) => `<code class="value">${inside || all}</code>`);
  const split = text => text.split(' ').filter(Boolean);
  // [key, with 6LoWPAN, with SCHC, title, text]
  const field = (key, before, after, title, text) => ({ key, before: split(before), after: split(after), title, text });
  const known = t.withSCHCTheRuleHolds;
  const message = [
    { name: t.radioHeader, colour: 'radio', fields: [
      field('radio', '41 cc b3 ef be 02 00 00 00 00 00 00 02 01 00 00 00 00 00 00 02', '41 cc b3 ef be 02 00 00 00 00 00 00 02 01 00 00 00 00 00 00 02', t.radioHeader21Bytes, t.theSameInBothIt),
    ] },
    { name: t.IPv6AndUDPHeaders, colour: 'pink', fields: [
      field('rule ip', '7e 33', '', t.theCompressedIPv6Header, t.n16BitsThatSayHow + ' ' + known),
      field('rule nhc', 'f0', '', t.compressedUDP, t.saysThatUDPFollowsWith + ' ' + known),
      field('rule sport', '9c 40', '', t.sourcePort40000, known),
      field('rule dport', '9c 41', '', t.destinationPort40001, known),
      field('rule usum', '6d a4', '', t.UDPChecksum, t.withSCHCTheReceiverCalculates),
      field('dispatch', '', '44', t.SCHCDispatch2, t.saysThatAPacketCompressed),
      field('rule', '', '01', t.ruleID1, t.theNumberOfTheRule),
    ] },
    { name: t.message, colour: 'green', text: '{"temp":21.5}', fields: [
      field('data', '7b 22 74 65 6d 70 22 3a 32 31 2e 35 7d', '7b 22 74 65 6d 70 22 3a 32 31 2e 35 7d', t.theMessage13Bytes, t.neitherOfThemTouchesIt),
    ] },
    { name: t.radioChecksum, colour: 'radio', fields: [
      field('check', '0b 7d', '13 12', t.radioChecksum, t.calculatedOverTheWholeFrame),
    ] },
  ];
  const count = (group, side) => group.fields.reduce((sum, item) => sum + item[side].length, 0);
  // Rule 1, grouped by where the receiver gets the bytes. A line is [key, field, value in the rule, check, why]
  const places = [
    { colour: 'pink', size: 26, name: t.inTheRule, actions: ['not-sent'], how: t.theReceiverCopiesThemFrom, lines: [
      ['ver', t.version, '`6`', 'ignore', t.always6InIPv6So],
      ['tc', 'Traffic class, flow label', '`0`', 'equal', t.thisSensorLeavesBothAt],
      ['next', 'Next header', t.n17ForUDP, 'equal', t.aPacketThatCarriesSomething],
      ['hop', 'Hop limit', '`64`', 'equal', t.theValueTheSensorStarts],
      ['prefix', t.firstHalfOfBothAddresses, 'fe80::/64', 'equal', t.thePrefixOfLinkLocal],
      ['sport', t.sourcePort, '40000', 'equal', t.theTwoBytes9c40],
      ['dport', t.destinationPort, '40001', 'equal', t.theTwoBytes9c41],
    ] },
    { colour: 'blue', size: 16, name: t.fromTheRadioHeader, actions: ['DevIID', 'AppIID'], how: t.theReceiverBuildsThemFrom, lines: [
      ['iid', t.secondHalfOfBothAddresses, '', 'ignore', t.oneHalfComesFromThe],
    ] },
    { colour: 'green', size: 6, name: t.calculated, actions: ['compute-*'], how: t.theReceiverWorksThemOut, lines: [
      ['length', t.lengthsInIPv6AndUDP, '', 'ignore', t.bothAre21Here8],
      ['sum', t.UDPChecksum, '', 'ignore', t.calculatedLastWhenAllOther],
    ] },
  ];
  const lineOf = key => places.reduce((all, place) => all.concat(place.lines), []).find(line => line[0] === key);
  // The 48 bytes, 8 on a row: [header, size, parts as [key, colour, bytes]]
  const headers = [
    ['IPv6', 40, [['ver', 'pink', '60'], ['tc', 'pink', '00 00 00'], ['length', 'green', '00 15'], ['next', 'pink', '11'], ['hop', 'pink', '40'], ['prefix', 'pink', 'fe 80 00 00 00 00 00 00'], ['iid', 'blue', '00 00 00 00 00 00 00 01'], ['prefix', 'pink', 'fe 80 00 00 00 00 00 00'], ['iid', 'blue', '00 00 00 00 00 00 00 02']]],
    ['UDP', 8, [['sport', 'pink', '9c 40'], ['dport', 'pink', '9c 41'], ['length', 'green', '00 15'], ['sum', 'green', '6d a4']]],
  ];
  // The same message to three ports: [port, title, bytes as [colour, bytes], text]
  const ports = [
    [40001, [['blue', '44'], ['pink', '01']], t.rule1FitsExactlySo],
    [40005, [['blue', '44'], ['pink', '02'], ['orange', '05']], t.rule2AcceptsAllPorts],
    [5683, [['blue', '44'], ['pink', '00'], ['green', '60 00 00 00 00 15 11 40 fe 80 00 00 00 00 00 00 00 00 00 00 00 00 00 01 fe 80 00 00 00 00 00 00 00 00 00 00 00 00 00 02 9c 40 16 33 00 15 f3 b2']], t.noRuleFitsOneNumber],
  ];
  // Three ways to get a packet past a router. A packet is a list of [text, what it is]; the router reads the part 'read'.
  const inRule = [t.rule3, 'number'];
  const content = [t.message2, 'content'];
  const readRule = [inRule[0], 'read'];
  const ways = [
    { title: t.theRouterKnowsTheRule, name: 'Straightforward Route-Over (SRO)',
      packets: [['', [readRule, content]]],
      text: t.theRouterStoresRule3,
      bytes: t.none2, fits: t.smallNetworksWhereTheRules },
    { title: t.thePacketSaysWhereC, name: 'Pointer-based Route-Over (PRO)',
      packets: [['', [[t.toC, 'read'], inRule, content]]],
      text: t.aLeavesTheAddressOf,
      bytes: t.n2To25Plus, fits: t.largerNetworksWhereDevicesAlso },
    { title: t.oneDeviceKnowsAllThe, name: 'Tunneled, RPL-based Route-Over (TRO)',
      packets: [[t.firstToTheRoot, [[t.toTheRoot, 'read'], inRule, content]], [t.thenOnToC, [[t.routeToC, 'read'], inRule, content]]],
      text: t.everyPacketFirstGoesTo,
      bytes: t.atLeast7ToThe, fits: t.networksWithRPLWhereMost },
  ];
  // Everything RFC 8724 defines for a rule
  const kinds = [
    [t.compression, t.hasALineForEvery],
    [t.noCompression, t.onlyANumberForPackets],
    [t.fragmentation, t.saysHowAPacketThat],
  ];
  // Every check and action, by how much of the field is sent:
  // [what is known, example, check, question, bits sent, bits of the field, actions, what the receiver does]
  const noCheck = t.nothingToCheck;
  const recipes = [
    [t.nothingIsSent, [
      [t.alwaysTheSame, t.port40001, 'equal', t.isIt40001, 0, 16, ['not-sent'], t.takesTheValueFromThe],
      [t.followsFromTheRest, t.aLengthOrTheUDP, 'ignore', noCheck, 0, 16, ['compute-*'], t.calculatesItFromThePacket],
      [t.alreadyInTheRadioHeader, t.theSecondHalfOfAn, 'ignore', noCheck, 0, 64, ['DevIID', 'AppIID'], t.buildsItFromARadio],
    ]],
    [t.aFewBitsAreSent, [
      [t.oneOfAFewValues, t.fourKnownPorts, 'match-mapping', t.isItInTheList, 2, 16, ['mapping-sent'], t.getsThePlaceInThe],
      [t.startsTheSame, t.ports40000To40015, 'MSB(12)', t.areTheFirst12Bits, 4, 16, ['LSB'], t.putsTheFirst12Bits],
    ]],
    [t.theWholeFieldIsSent, [
      [t.canBeAnything, t.anyPort, 'ignore', noCheck, 16, 16, ['value-sent'], t.usesWhatArrives],
    ]],
  ];
  // How a rule is replaced in draft-toutain-schc-coreconf-management-03: [title, text, rules of A, rules of B] with [number, state]
  const management = 'https://datatracker.ietf.org/doc/html/draft-toutain-schc-coreconf-management-03';
  const states = { used: t.inUse, waiting: t.waitingForB, blocked: t.deletedNumberBlocked };
  const replacing = [
    [t.before, t.bothSidesUseRule5, [[5, 'used']], [[5, 'used']]],
    [t.add, t.aSendsBTheNew, [[5, 'used'], [6, 'waiting']], [[5, 'used'], [6, 'used']]],
    [t.confirm, t.bConfirmsNowBothSides, [[5, 'used'], [6, 'used']], [[5, 'used'], [6, 'used']]],
    [t.delete, t.rule5GoesItsNumber, [[5, 'blocked'], [6, 'used']], [[5, 'blocked'], [6, 'used']]],
  ];
  // All fields together become the dispatch byte and the number of rule 1
  const squeezed = [{
    colour: 'orange',
    // The dispatch byte stands for none of the fields, the rule for all
    pieces: message[1].fields.filter(item => item.after.length).map(item => item.key === 'rule' ? {
      bytes: item.after,
      title: item.title,
      text: t.theNumberOfTheRule2,
    } : { bytes: item.after, title: item.title, text: item.text, of: [] }),
    fields: headers.reduce((all, header) => all.concat(header[2]), []).map(([key, colour, text]) => ({ colour, bytes: split(text), title: lineOf(key)[1], text: lineOf(key)[4] })),
  }];

  return {
    message, count, headers, lineOf, split, places, mono, recipes, kinds, ports,
    inRule, content, ways, management, replacing, states, squeezed, draft,
  };
}
