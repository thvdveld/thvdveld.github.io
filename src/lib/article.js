// What the articles share: links, references, and the calculations for the drawings.
import { site, me } from './site';
import { getTopicOf, socialImage } from './topics';
import texts from '../text';

export const smoltcp = 'https://github.com/smoltcp-rs/smoltcp';
export const paper = 'https://doi.org/10.3390/s24010073';
export const rfc = number => `https://www.rfc-editor.org/rfc/rfc${number}`;
export const round = n => Math.round(n * 10) / 10;
export const rfcs = {
  768: ['User Datagram Protocol', 1980],
  4291: ['IP Version 6 Addressing Architecture', 2006],
  4944: ['Transmission of IPv6 Packets over IEEE 802.15.4 Networks', 2007],
  6206: ['The Trickle Algorithm', 2011],
  6282: ['Compression Format for IPv6 Datagrams over IEEE 802.15.4-Based Networks', 2011],
  6550: ['RPL: IPv6 Routing Protocol for Low-Power and Lossy Networks', 2012],
  6552: ['Objective Function Zero for the Routing Protocol for Low-Power and Lossy Networks (RPL)', 2012],
  7400: ['6LoWPAN-GHC: Generic Header Compression for IPv6 over Low-Power Wireless Personal Area Networks (6LoWPANs)', 2014],
  8180: ['Minimal IPv6 over the TSCH Mode of IEEE 802.15.4e (6TiSCH) Configuration', 2017],
  8200: ['Internet Protocol, Version 6 (IPv6) Specification', 2017],
  8724: ['SCHC: Generic Framework for Static Context Header Compression and Fragmentation', 2020],
  8824: ['Static Context Header Compression (SCHC) for the Constrained Application Protocol (CoAP)', 2021],
};
// What a part tells when you point at it. Parts that share a key light up together.
// lights: the keys that light up, when they are not the part's own.
export const explain = (keys, title, text, focus, lights) => {
  const attributes = { 'data-part': keys, 'data-title': title, 'data-tip': text };
  if (lights) attributes['data-lights'] = lights;
  return focus ? Object.assign(attributes, { tabindex: 0, role: 'img', 'aria-label': `${title}. ${text}` }) : attributes;
};

// The word for bytes
export const getBytes = lang => texts[lang].bytes;

// Structured data for search engines
export const getArticle = lang => (path, title, description, about) => ({
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  '@id': `${site}${path(lang)}#article`,
  url: `${site}${path(lang)}`,
  headline: title,
  description,
  inLanguage: lang,
  datePublished: getTopicOf(lang)(path)[4],
  image: site + socialImage(lang, path),
  author: { '@type': 'Person', '@id': me['@id'], name: 'Thibaut Vandervelden', url: `${site}/` },
  about,
});

// ---- The drawings. Each one is a bar, and bands that show where its bytes go in a second bar. ----
// u runs along the bars and v from the first bar to the second: across the screen, or down it on a phone.
export const rect = (down, u, v, du, dv) => down
  ? { x: round(v), y: round(u), width: dv, height: round(Math.max(du, 1)) }
  : { x: round(u), y: round(v), width: round(Math.max(du, 1)), height: dv };
export const band = (down, a, b, v, w) => {
  const at = (u, z) => down ? `${round(z)} ${round(u)}` : `${round(u)} ${round(z)}`;
  const m = (v + w) / 2;
  return `M${at(a[0], v)}C${at(a[0], m)} ${at(b[0], m)} ${at(b[0], w)}L${at(b[1], w)}C${at(b[1], m)} ${at(a[1], m)} ${at(a[1], v)}Z`;
};
// Turn sizes into [start, end], with 2 pixels of air between neighbours
export const place = (sizes, scale, start) => {
  let u = start;
  return sizes.map(size => { const from = u; u += size * scale; return [from, u - 2]; });
};
