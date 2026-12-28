// The numbers and the drawings of this page. The template of the page says where they go.
import texts from './text';

/** @returns {any} */
export default function getData(lang) {
  const t = texts[lang];

  // A network of radios that reach 195 units far, with one row per rank. The first one is the root.
  const nodes = [[350, 48], [185, 148], [350, 148], [515, 148], [110, 248], [285, 248], [415, 248], [590, 248], [110, 348], [285, 348], [415, 348]].map((at, id) => ({ id, x: at[0], y: at[1], rank: Infinity, parent: null }));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const links = nodes.reduce((all, a) => all.concat(nodes.filter(b => b.id > a.id && distance(a, b) <= 195).map(b => [a, b])), []);
  const near = node => links.filter(link => link.includes(node)).map(link => link[0] === node ? link[1] : link[0]);
  // The neighbour with the lowest rank, the nearest one if there are more
  const best = (node, without) => near(node).filter(n => n !== without).sort((a, b) => (a.rank === b.rank ? 0 : a.rank - b.rank) || distance(node, a) - distance(node, b))[0];
  // The rank of a node is 3 x 256 higher than that of its parent
  nodes[0].rank = 256;
  for (let i = 0; i < nodes.length; i++) {
    for (const node of nodes.slice(1)) {
      node.parent = best(node);
      node.rank = node.parent.rank + 768;
    }
  }
  const up = node => node.parent ? [node].concat(up(node.parent)) : [node];
  const depth = node => up(node).length - 1;
  const lights = list => list.map(n => `n${n.id} e${n.id}`).join(' ');
  const rows = [t.root, t.n1Hop].concat([2, 3].map(d => t.hops({ d })));
  const size = node => node.parent ? 21 : 28;
  // In the first drawing there is a symbol in every radio, so they are larger
  const large = node => size(node) + 6;
  const devices = [
    'M14 14.5V5a2 2 0 0 0-4 0v9.5a4 4 0 1 0 4 0z', // temperature
    'M12 3.5c3 4 5.5 6.8 5.5 10a5.5 5.5 0 0 1-11 0c0-3.2 2.5-6 5.5-10z', // humidity
    'M8.5 12a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4', // light
    'M7 20.5V4h10v16.5M4.5 20.5h15M13.8 12v1.5', // door
  ];
  const router = 'M4 13h16v7H4zM8 13V5M16 13V5M7.5 16.5h.01M11 16.5h6';
  // A route as straight lines. Where other goes over the same branch, both move aside.
  const line = (list, other, side) => list.slice(1).map((n, i) => {
    const p = list[i], x = other.includes(n) && other.includes(p) ? side : 0;
    return `M${p.x + x} ${p.y}L${n.x + x} ${n.y}`;
  }).join('');
  // In the last step this node fails, and the one below it finds another parent
  const failed = nodes[5], orphan = nodes[9], rescue = best(orphan, failed);
  const from = d => [0, 1, 2, 3, 4].slice(d).join(' ');
  // Who sends in which step: [step, sender, turn]. A DIO is multicast, so everybody who hears the sender gets it.
  // Radios speak one after the other, first the ones that have most to tell.
  const children = node => nodes.filter(n => n.parent === node).length;
  const senders = [1, 2, 3].reduce((all, step) => all.concat(
    nodes.filter(n => depth(n) === step - 1).sort((a, b) => children(b) - children(a)).map((n, turn) => [step, n, turn])
  ), []).concat([[4, rescue, 0]]);
  const hears = (step, node) => near(node).filter(n => step < 4 || n !== failed);
  // A radio learns its way when its parent speaks
  const turn = node => `--turn:${senders.find(one => one[1] === node.parent)[2]}`;
  const story = [
    [t.nobodyKnowsTheWayYet, t.everyCircleIsASensor],
    [t.theRootAnnouncesItself, t.itSaysOnceIAm],
    [t.theyPassItOn, t.oneByOneThoseThree],
    [t.everybodyHasAWay, t.theLastThreeAre3],
    [t.whatIfARadioFails, t.theRadioBelowItHas],
  ];
  // The routes, drawn from node 9 to node 10. steps.js draws them again for other nodes.
  const start = nodes[9], end = nodes[10], common = up(start).find(node => up(end).includes(node));
  const until = (list, last) => list.slice(0, list.indexOf(last) + 1);
  const words = { one: t.n1Hop, many: t.nHops, none: t.aCannotReachB };
  const network = { nodes: nodes.map(n => ({ x: n.x, y: n.y, parent: n.parent ? n.parent.id : null })), words };
  const routes = [
    { mode: 'up', up: up(start), down: [], hops: words.none, name: t.n1NobodyRemembers, text: t.everyRadioKnowsOnlyIts, term: t.RPLCallsThisNoDownward },
    { mode: 'root', up: up(start), down: up(end).reverse(), name: t.n2TheRootRemembers, text: t.everyRadioTellsTheRoot, term: t.RPLCallsThisNonStoring },
    { mode: 'nodes', up: until(up(start), common), down: until(up(end), common).reverse(), name: t.n3EverybodyRemembers, text: t.everyRadioRemembersWhichRadios, term: t.RPLCallsThisStoringMode },
  ];
  // The DIO from figure 9 of RFC 7400: [name, bytes, meaning]
  const root = '20 02 0d b8 00 00 00 00 00 00 00 ff fe 00 fa ce';
  const dio = [
    ['green', t.kindOfMessage, '9b 01 7a 5f', t.anRPLMessage9bOf],
    ['green', t.networkAndVersion, '00 f0', t.network0Version240Of],
    ['pink', t.rank, '01 00', t.n256SoTheRootSent],
    ['green', t.wayOfRouting, '88', t.nonStoringTheRootRemembers],
    ['green', t.counter, '00 00 00', t.goesUpWhenTheNodes],
    ['green', t.nameOfTheTree, root, t.anIPv6AddressOfThe],
    ['green', t.settings, '04 0e 00 14 09 ff 00 00 01 00 00 00 00 00 00 00', t.theRulesForAllNodes],
    ['green', t.addressOfTheSender, '08 1e 80 20 ff ff ff ff ff ff ff ff 00 00 00 00 ' + root, t.theFullAddressOfThe],
    ['green', t.route, '03 0e 40 00 ff ff ff ff 20 02 0d b8 00 00 00 00', t.addressesThatStartWith2002],
  ];
  const messages = [
    ['DIO', t.iAmThisFarFrom],
    ['DIS', t.isAnybodyThereANew],
    ['DAO', t.youCanReachMeThrough],
    ['DAO-ACK', t.notedTheAnswerToA],
  ];
  // The intervals: [length in ms, where in the interval the message goes, in %]
  const intervals = [[8, 70], [16, 86], [32, 61], [64, 78], [128, 66], [8, 80], [16, 58], [32, 90], [64, 72]];

  return {
    story, nodes, links, turn, failed, orphan, from, depth, rescue, senders,
    hears, large, rows, near, lights, up, network, start, end, routes, line,
    words, messages, dio, intervals, devices, router,
  };
}
