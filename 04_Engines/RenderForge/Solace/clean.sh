#!/bin/sh
set -eu
base="$(pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
for item in house rooms garden;do python3 art_gate.py "$item.json" --through 5; done
cp -R art src maps package*.json hdr.js contract.json cameras.json *.lock.json house.json garden.json rooms.json index.html THREE-LICENSE.txt compile.js field.raw "$work/"
cd "$work"
npm ci --offline --no-audit --no-fund --ignore-scripts
node compile.js
cmp "$base/Solace.html" Solace.html
cmp "$base/compiled.json" compiled.json
echo 'Clean install with warm npm cache. HTML and compiled manifest byte-identical.'
