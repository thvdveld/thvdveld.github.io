#!/bin/sh
# Build the pages and the stylesheet. Needs pug (pug-cli) and sassc.
# Preview with: python3 -m http.server
set -e
cd "$(dirname "$0")"
for lang in en nl fr; do
  out=$([ $lang = en ] && echo . || echo $lang)
  pug -P -O "{\"lang\":\"$lang\"}" -o "$out" index.pug
  pug -P -E xml -O "{\"lang\":\"$lang\"}" -o "$out" feed.pug
  for topic in about 6lowpan 6lowpan-ghc faster-ghc schc rpl; do
    pug -P -O "{\"lang\":\"$lang\"}" -o "$out/$topic" $topic/index.pug
  done
done
sassc styles.sass styles.css
