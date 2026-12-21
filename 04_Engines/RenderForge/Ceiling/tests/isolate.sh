#!/bin/sh
# Never test determinism against a changing source tree.
set -eu
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
cp -cR art core gaussian src maps tests materials scenes "$T/"
cp -c *.js *.json *.cpp index.html THREE-LICENSE.txt "$T/"
ln -s "$(pwd)/node_modules" "$T/node_modules"
(cd "$T" && RF_THREADS=2 node tests/cache.js)
cp "$T/proof/cache.json" proof/cache.json
echo PASS
