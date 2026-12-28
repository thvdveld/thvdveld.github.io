import texts from '../text';
import { site, me, profiles } from './site';

// Structured data for search engines. Only facts that are also on the site.
const university = { '@type': 'CollegeOrUniversity', name: 'Vrije Universiteit Brussel', url: 'https://www.vub.be/' };

export const getPerson = lang => {
  const t = texts[lang];
  return {
    '@type': 'Person',
    '@id': me['@id'],
    name: 'Thibaut Vandervelden',
    givenName: 'Thibaut',
    familyName: 'Vandervelden',
    url: `${site}/`,
    jobTitle: t.embeddedSoftwareEngineer,
    worksFor: { '@type': 'Organization', name: 'ScioTeq', url: 'https://www.scioteq.com/' },
    alumniOf: university,
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      name: t.phDInEngineeringSciences,
      recognizedBy: university,
    },
    knowsAbout: ['Embedded systems', 'Rust', 'Network protocols', 'TCP/IP', '6LoWPAN', 'IEEE 802.15.4', 'Cryptography'],
    knowsLanguage: ['nl', 'fr', 'en'],
    sameAs: profiles.map(([, url]) => url),
  };
};
