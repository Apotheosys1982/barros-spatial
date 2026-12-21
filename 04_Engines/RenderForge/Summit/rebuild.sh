#!/bin/sh
set -eu
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/native"
cp *.js *.json *.glsl shell.html "$work"
cp native/*.cpp native/*.js native/*.mjs native/*.json "$work/native"
(cd "$work"; npm ci --ignore-scripts --no-audit; (cd native; npm ci --ignore-scripts --no-audit; node compile.mjs); node compile.js)
cmp native/ridge.wasm "$work/native/ridge.wasm"
cmp Aether.html "$work/Aether.html"
echo "Byte-identical native and browser builds"
