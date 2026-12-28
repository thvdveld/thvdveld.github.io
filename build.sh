#!/bin/sh
# Build the three pages and the stylesheet. Needs pug (pug-cli) and sassc.
# Preview with: python3 -m http.server
set -e
cd "$(dirname "$0")"
pug -P -O '{"lang":"en"}' index.pug
pug -P -O '{"lang":"nl"}' -o nl index.pug
pug -P -O '{"lang":"fr"}' -o fr index.pug
sassc styles.sass styles.css
