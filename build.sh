#!/bin/sh
# Build the site from src/ into docs/, which GitHub Pages publishes. Needs pug (pug-cli) and sassc.
# Preview with: python3 -m http.server -d docs
set -e
cd "$(dirname "$0")"

# Start empty, so that nothing stays behind of a page that is gone
rm -rf docs
mkdir docs
cp -R src/static/. src/scripts/. docs/
sassc src/styles.sass docs/styles.css

# page <name> <file to make> [options for pug]
page() {
  name=$1 out=$2
  shift 2
  mkdir -p "$(dirname "$out")"
  pug -P "$@" -O "{\"lang\":\"$lang\"}" -p "src/pages/$name.pug" < "src/pages/$name.pug" > "$out"
}

for lang in en nl fr; do
  dir=$([ $lang = en ] && echo docs || echo docs/$lang)
  page index "$dir/index.html"
  page feed "$dir/feed.xml"
  for name in about 6lowpan 6lowpan-ghc faster-ghc schc rpl; do
    page $name "$dir/$name/index.html"
  done
done
