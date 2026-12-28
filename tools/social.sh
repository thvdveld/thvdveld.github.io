#!/bin/sh
# Make the pictures in public/assets/social/. Run it after a change to a title, a colour or a drawing.
# Needs chromium (or Chrome), ImageMagick, curl and python3.
set -e
cd "$(dirname "$0")/.."
pictures=public/assets/social
mkdir -p "$pictures"
work=$(mktemp -d "$HOME/.cache/social.XXXXXX")
server=
trap '[ -z "$server" ] || kill "$server"; rm -rf "$work"' EXIT
browser=$(command -v chromium || command -v google-chrome-stable || command -v google-chrome)

SOCIAL=1 npx astro build --outDir "$work/site"
port=$(python3 -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 -d "$work/site" 2> /dev/null &
server=$!
sleep 1
# Stop here when the page is not there, before the pictures change
curl -sf -o /dev/null "http://127.0.0.1:$port/social/"

make_language() {
  # A bit higher than the five pictures, because the browser keeps some of the height for itself
  TMPDIR="$work" "$browser" --headless --disable-gpu --hide-scrollbars --user-data-dir="$work/$1" \
    --window-size=1200,3400 --screenshot="$work/$1.png" "http://127.0.0.1:$port/social/$2" 2> /dev/null
  row=0
  # The order of the articles in src/lib/topics.js
  for topic in 6lowpan 6lowpan-ghc faster-ghc schc rpl; do
    magick "$work/$1.png" -crop "1200x630+0+$((row * 630))" +repage -colors 64 -strip "$pictures/$topic-$1.png"
    row=$((row + 1))
  done
}

make_language en "" & en=$!
make_language nl nl/ & nl=$!
make_language fr fr/ & fr=$!
wait $en; wait $nl; wait $fr
