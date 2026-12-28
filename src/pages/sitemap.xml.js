// Every page in every language, for search engines
import { site, home, languages } from '../lib/site';
import { getTopics } from '../lib/topics';

export function GET() {
  const pages = ['', 'about/', ...getTopics('en').map(topic => `${topic[0]}/`)];
  const address = (lang, page) => site + home(lang) + page;
  const alternate = (lang, href) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>\n`;
  const urls = pages.flatMap(page => languages.map(lang => `  <url>
    <loc>${address(lang, page)}</loc>
${languages.map(other => alternate(other, address(other, page))).join('')}${alternate('x-default', address('en', page))}  </url>
`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('')}</urlset>
`);
}
