// The numbers and the drawings of this page. The template of the page says where they go.
import texts from './text';

/** @returns {any} */
export default function getData(lang) {
  const t = texts[lang];

  // One frame of 127 bytes. The last two are the radio checksum.
  const names = {
    radio: t.radioHeader, ip: t.IPv6Header,
    udp: 'UDP', data: t.data, check: '',
  };
  const frame = [['radio', 'radio', 21, 21], ['ip', 'pink', 41, 2], ['udp', 'blue', 8, 7], ['data', 'green', 55, 95], ['check', 'radio', 2, 2]];
  const about = {
    radio: [t.radioHeader21Bytes, t.holdsTheRadioAddressesOf],
    ip: [t.IPv6HeaderFrom41To, t.uncompressed40BytesAndOne],
    udp: [t.UDPHeaderFrom8To, t.theLength2BytesIs],
    data: [t.dataFrom55To95, t.theRoomForTheMessage],
    check: [t.radioChecksum2Bytes, t.withItTheReceiverNotices],
  };
  // The same message as smoltcp sends it: [key, uncompressed, compressed, title, text]
  const field = (key, before, after, title, text) => ({ key, before: before.split(' ').filter(Boolean), after: after.split(' ').filter(Boolean), title, text });
  const gone = t.notSentWhenCompressed;
  const message = [
    { name: t.radioHeader2, colour: 'radio', fields: [
      field('control', '41 cc', '41 cc', t.frameControl, t.aDataFrameWithRadio),
      field('sequence', 'b3', 'b3', t.sequenceNumber, t.goesUpByOneWith),
      field('pan', 'ef be', 'ef be', t.network0xbeef, t.radiosOnTheSameChannel),
      field('to', '02 00 00 00 00 00 00 02', '02 00 00 00 00 00 00 02', t.radioAddressOfTheReceiver, t.theIPv6AddressOfThe),
      field('from', '01 00 00 00 00 00 00 02', '01 00 00 00 00 00 00 02', t.radioAddressOfTheSender, t.theIPv6AddressOfThe2),
    ] },
    { name: t.IPv6Header2, colour: 'pink', fields: [
      field('mark ip', '41', '', t.IPv6Follows, t.tellsTheReceiverThatAn),
      field('version ip', '60 00 00 00', '', t.versionTrafficClassFlowLabel, t.version6AndTheRest + ' ' + gone),
      field('length ip', '00 15', '', t.length21, t.n8BytesOfUDPHeader + ' ' + gone),
      field('next ip', '11', '', t.nextHeaderUDP, t.hexadecimal11Is17The + ' ' + gone),
      field('hop ip', '40', '', t.hopLimit64, t.eachRouterThatForwardsThe + ' ' + gone),
      field('from ip', 'fe 80 00 00 00 00 00 00 00 00 00 00 00 00 00 01', '', t.sourceAddressFe801, t.followsFromTheRadioAddress + ' ' + gone),
      field('to ip', 'fe 80 00 00 00 00 00 00 00 00 00 00 00 00 00 02', '', t.destinationAddressFe802, t.followsFromTheRadioAddress2 + ' ' + gone),
      field('mark version length next hop ip', '', '7e 33', t.theCompressedIPv6Header, t.theseTwoBytesReplaceThe),
    ] },
    { name: t.UDPHeader, colour: 'blue', fields: [
      field('nhc', '', 'f0', t.compressedUDP, t.announcesACompressedUDPHeader),
      field('sport', '9c 40', '9c 40', t.sourcePort40000, t.whereAnAnswerShouldGo),
      field('dport', '9c 41', '9c 41', t.destinationPort40001, t.theProgramOnTheReceiver),
      field('ulen', '00 15', '', t.length21, t.theSameNumberAsIn + ' ' + gone),
      field('usum', '6d a4', '6d a4', t.UDPChecksum, t.coversTheMessageAndThe),
    ] },
    { name: t.message, colour: 'green', text: '{"temp":21.5}', fields: [
      field('data', '7b 22 74 65 6d 70 22 3a 32 31 2e 35 7d', '7b 22 74 65 6d 70 22 3a 32 31 2e 35 7d', t.theMessage13Bytes, t.oneBytePerCharacter6LoWPAN),
    ] },
    { name: t.radioChecksum, colour: 'radio', fields: [
      field('check', '15 04', '0b 7d', t.radioChecksum, t.calculatedOverTheWholeFrame),
    ] },
  ];
  const count = (group, side) => group.fields.reduce((sum, item) => sum + item[side].length, 0);
  // The 40 bytes of an IPv6 header, and the bits 7e 33 that replace them (RFC 6282)
  const fields = [
    { size: .5, bits: '011', slot: 190, tall: 92, name: t.version, text: t.saysThisIsCompressedIPv6, length: t.n4Bits, more: t.always6TheBits011 },
    { size: 3.5, bits: '11', slot: 150, tall: 100, name: 'Traffic class, flow label', text: t.bothAreZero, length: t.n28Bits, more: t.aPriorityAndALabel },
    { size: 2, bits: '', slot: 135, tall: 100, name: t.length, text: t.notSentTheFrameTells, length: t.n2Bytes, more: t.theNumberOfBytesAfter },
    { size: 1, bits: '1', slot: 125, tall: 92, name: 'Next header', text: t.compressedAsWell, length: t.n1Byte, more: t.saysWhatFollowsHereUDP },
    { size: 1, bits: '10', slot: 110, tall: 72, name: 'Hop limit', text: t.itIs64, length: t.n1Byte, more: t.eachRouterLowersItBy },
    { size: 16, bits: '0011', slot: 245, tall: 120, name: t.sourceAddress, text: t.followsFromTheSendersRadio, length: t.n16Bytes, more: t.fe801BuiltFromThe },
    { size: 16, bits: '0011', slot: 245, tall: 120, name: t.destinationAddress, text: t.followsFromTheReceiversRadio, length: t.n16Bytes, more: t.fe802BuiltFromThe },
  ];
  // 1000 bytes of data in 11 frames, as smoltcp sent them: data, then 6LoWPAN bytes (fragment and IPv6 header), then UDP
  const pieces = [[88, 6, 7]].concat(Array(9).fill([96, 5, 0]), [[48, 5, 0]]);
  // The IPv6 and UDP headers of that message, without the byte 41 that is not part of them
  const squeezed = [message[1], message[2]].map(group => {
    const fields = group.fields.filter(item => item.before.length && item.key !== 'mark ip');
    return {
      colour: group.colour,
      fields: fields.map(item => ({ colour: group.colour, bytes: item.before, title: item.title, text: item.text })),
      // What is sent as it was stands for itself; f0 replaces the length
      pieces: group.fields.filter(item => item.after.length).map(item => ({
        bytes: item.after,
        title: item.title,
        text: group === message[1] ? t.these16BitsTellThe : item.text,
        of: group === message[1] ? null : [fields.findIndex(other => other.key === (item.key === 'nhc' ? 'ulen' : item.key))],
      })),
    };
  });

  return {
    message, count, fields, squeezed, frame, about, names, pieces,
  };
}
