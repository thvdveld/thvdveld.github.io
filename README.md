# thvdveld.be

My blog and portfolio, in English, Dutch and French. A static site, made with Pug and Sass.

| Folder | What is in it |
| --- | --- |
| `src/pages/` | One file per page. Each makes three pages, one per language. |
| `src/templates/` | What the pages share. The list of articles is in `data.pug`. |
| `src/styles.sass` | The stylesheet. |
| `src/scripts/` | The JavaScript, copied as it is. |
| `src/static/` | Everything else that is copied: fonts, CVs, icons, `CNAME`, `sitemap.xml`. |
| `docs/` | The finished site, published by GitHub Pages. Made by `build.sh`, so do not edit it. |
| `photos/` | Pictures that are not on the site. |
| `tools/` | `social.sh` makes the pictures for shared links. |

## Build

Needs `pug` (pug-cli) and `sassc`.

    ./build.sh
    python3 -m http.server -d docs

## Add an article

1. Write `src/pages/<name>.pug`.
2. Add it to `topics` in `src/templates/data.pug`, and draw its cover in `cover.pug`.
3. Add its name to the lists in `build.sh` and `tools/social.sh`, and its three addresses to `src/static/sitemap.xml`.
4. Run `tools/social.sh`, then `./build.sh`.
