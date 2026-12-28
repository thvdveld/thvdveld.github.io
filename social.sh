#!/bin/sh
# Make the pictures in assets/social/. Run it after a change to a title, a colour or a drawing.
# Needs pug (pug-cli), chromium and ImageMagick.
set -e
cd "$(dirname "$0")"
mkdir -p assets/social
work=$(mktemp -d "$HOME/.cache/social.XXXXXX")
trap 'rm -rf "$work" social-page-en.html social-page-nl.html social-page-fr.html' EXIT
browser=$(command -v chromium || command -v google-chrome-stable || command -v google-chrome)

make_language() {
  pug -O "{\"lang\":\"$1\"}" -p social.pug < social.pug > "social-page-$1.html"
  # A bit higher than the five pictures, because the browser keeps some of the height for itself
  TMPDIR="$work" "$browser" --headless --disable-gpu --hide-scrollbars --user-data-dir="$work/$1" \
    --window-size=1200,3400 --screenshot="$work/$1.png" "file://$PWD/social-page-$1.html" 2> /dev/null
  row=0
  # The order of the articles in data.pug
  for topic in 6lowpan 6lowpan-ghc faster-ghc schc rpl; do
    magick "$work/$1.png" -crop "1200x630+0+$((row * 630))" +repage -colors 64 -strip "assets/social/$topic-$1.png"
    row=$((row + 1))
  done
}

make_language en & en=$!
make_language nl & nl=$!
make_language fr & fr=$!
wait $en; wait $nl; wait $fr
