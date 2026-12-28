// The feed of the blog, one per language: /feed.xml, /nl/feed.xml and /fr/feed.xml
import { site, home, langOf } from '../../lib/site';
import { getTopics } from '../../lib/topics';
import texts from '../../text';

export { getStaticPaths } from '../../lib/site';

const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function GET(context) {
  const lang = langOf(context);
  const items = getTopics(lang).map(topic => `
    <item>
      <title>${escape(topic[1])}</title>
      <link>${site}${home(lang)}${topic[0]}/</link>
      <guid>${site}${home(lang)}${topic[0]}/</guid>
      <pubDate>${new Date(topic[4]).toUTCString()}</pubDate>
      <description>${escape(topic[5])}</description>
    </item>`);
  return new Response(`<?xml version="1.0" encoding="utf-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Thibaut Vandervelden</title>
    <link>${site}${home(lang)}</link>
    <atom:link href="${site}${home(lang)}feed.xml" rel="self" type="application/rss+xml"></atom:link>
    <description>${escape(texts[lang].feedDescription)}</description>
    <language>${lang}</language>${items.join('')}
  </channel>
</rss>
`);
}
