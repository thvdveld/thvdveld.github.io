import texts from '../text';

// The pages that explain something: [address, title, subject, in a few words, date for search engines, in one sentence, colour].
// The blog on the home page and the articles themselves use this list.
export const getTopics = lang => {
  const t = texts[lang];
  return [
    ['6lowpan', t.how6LoWPANWorks, '6LoWPAN', t.IPv6InTinyRadioFrames, '2026-12-28', t.n48BytesOfHeadersBecome, 'yellow'],
    ['6lowpan-ghc', t.how6LoWPANGHCWorks, '6LoWPAN-GHC', t.shorterPacketsOfAnyKind, '2026-12-28', t.itAlsoShortensWhat6LoWPAN, 'orange'],
    ['faster-ghc', t.optimizingA6LoWPANGHCCompressor, t.optimizingGHC, t.fromBruteForceToA, '2026-12-28', t.fourChangesToASearch, 'green'],
    ['schc', t.howSCHCWorksOnIEEE, 'SCHC', t.headersThatBothSidesAlready, '2026-12-28', t.n48BytesOfHeadersBecome2, 'blue'],
    ['rpl', t.howRPLWorks, 'RPL', t.findingTheWayBetweenSmall, '2026-12-28', t.howEverySmallRadioFinds, 'pink'],
  ];
};

// The article at an address. path(lang) is the address of a page in that language.
export const getTopicOf = lang => path => getTopics(lang).find(topic => path(lang).endsWith(`/${topic[0]}/`));

// The picture that shows when somebody shares a page. Made by tools/social.sh.
export const socialImage = (lang, path) => {
  const topic = getTopicOf(lang)(path);
  return topic ? `/assets/social/${topic[0]}-${lang}.png` : '/assets/social.png';
};
