# thvdveld.be

My blog and portfolio, in English, Dutch and French. A static site, made with [Astro](https://astro.build) and plain CSS.

| Folder | What is in it |
| --- | --- |
| `src/pages/[...lang]/` | One file per page. Each makes three pages, one per language. |
| `src/content/<page>/` | What belongs to one page: `text/` with a file per language, `data.js` with the numbers, and its drawings. |
| `src/text/` | The texts that pages share, one file per language. |
| `src/components/`, `src/layouts/` | The parts that pages share. |
| `src/lib/` | Facts and calculations. The list of articles is in `topics.js`. |
| `src/scripts/` | The JavaScript for the browser. |
| `src/styles/site.css` | The stylesheet. |
| `src/social/` | The pictures for shared links, made by `tools/social.sh`. |
| `public/` | Copied as it is: fonts, CVs, icons, `CNAME`. |
| `photos/` | Pictures that are not on the site. |

## Work on it

Needs Node 22.23 or newer.

    npm install
    npm run dev      # preview that follows your changes
    npm run build    # check, and make the site in dist/

A push to the branch of the site publishes it, see `.github/workflows/deploy.yml`.

## Change a text

Every text has a name, such as `t.aboutMe`. Look it up in the `text/` folder of the page, and change it in `en.ts`, `nl.ts` and `fr.ts`.
The build stops when a text is missing in a language.

## Add an article

1. Write `src/pages/[...lang]/<name>.astro`, with its texts in `src/content/<name>/text/`.
2. Add it to `src/lib/topics.js`, and draw its cover in `src/components/Cover.astro`. The home page, the feed and the sitemap follow.
3. Add its name to the list in `tools/social.sh`, and run it.
