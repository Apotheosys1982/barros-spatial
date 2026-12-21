#!/bin/sh
set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
unzip -q Ascendant-Source.zip -d "$dir"
(cd "$dir" && npm ci --ignore-scripts --offline --no-audit --no-fund && node compile.js)
cmp Aether.html "$dir/Aether.html"
unzip -p Ascendant-Offline.zip Aether.html | cmp - Aether.html
echo 'Clean rebuild and offline archive match local playable'
