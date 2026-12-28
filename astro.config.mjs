import { defineConfig } from 'astro/config';

// Only for tools/social.sh: a page with the pictures for shared links
const social = {
  name: 'social',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      if (process.env.SOCIAL) injectRoute({ pattern: '/social/[...lang]', entrypoint: './src/social/Cards.astro' });
    },
  },
};

export default defineConfig({
  site: 'https://thvdveld.be',
  integrations: [social],
  vite: {
    build: {
      // Browsers from the start of 2023: the build rewrites the nested rules in site.css for them
      cssTarget: ['chrome111', 'firefox113', 'safari16.4'],
    },
  },
});
