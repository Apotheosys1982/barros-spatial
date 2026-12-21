#!/bin/sh
set -eu
shasum -a 256 geometry.bin scene.json lighting.f32 Aether.html > evidence/before.txt
node export.js
shasum -a 256 -c evidence/before.txt
python3 filter.py
node compile.js
shasum -a 256 -c evidence/before.txt
node test.js >evidence/test.log 2>&1
node route.js
