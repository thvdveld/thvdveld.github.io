// The facts that the whole site shares.
export const languages = ['en', 'nl', 'fr'];
export const site = 'https://thvdveld.be';
export const home = lang => lang === 'en' ? '/' : `/${lang}/`;
export const aboutMe = lang => `${home(lang)}about/`;
export const me = { '@id': `${site}/#person` };
export const profiles = [
  ['GitHub', 'https://github.com/thvdveld'],
  ['GitLab', 'https://gitlab.com/thvdveld'],
  ['LinkedIn', 'https://linkedin.com/in/thvdveld/'],
  ['Google Scholar', 'https://scholar.google.com/citations?user=Bxk7mo4AAAAJ&hl=nl'],
  ['ResearchGate', 'https://www.researchgate.net/profile/Thibaut-Vandervelden-2'],
];

// Every page exists three times: / in English, /nl/ in Dutch and /fr/ in French
export const getStaticPaths = () => languages.map(lang => ({ params: { lang: lang === 'en' ? undefined : lang } }));
/** The language of the page that is being made
 * @returns {'en' | 'nl' | 'fr'} */
export const langOf = ({ params }) => params.lang ?? 'en';
