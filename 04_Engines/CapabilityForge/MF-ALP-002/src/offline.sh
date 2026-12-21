#!/bin/bash
# Run within an empty scratch directory created by copying this package.
set -eu
mkdir -p local/{logs,small} lab/proof masters
for k in body glove pants boot helmet jacket binding goggles; do cp "components/$k.glb" "local/small/$k.glb";done
(cd lab && node tools/controls.mjs)
src/assemble anim >local/animated.log
python3 src/normalize.py
src/blender reopen >local/logs/reopen 2>&1
python3 src/measure.py lab/control/*.glb masters/*.glb archive/*.glb
(cd lab && node tools/check.mjs && node tools/skin.mjs && node tools/exchange.mjs)
