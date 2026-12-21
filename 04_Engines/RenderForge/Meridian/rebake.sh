#!/bin/sh
set -eu
mkdir -p evidence
node compile.js
node export.js >evidence/export.log
shasum -a 256 geometry.bin scene.json >evidence/input.sha
sh bake.sh 768 5 production.f32 >evidence/production.log 2>&1
python3 ledger.py
sh bake.sh 64 2 preview.f32 >evidence/preview.log 2>&1
sh bake.sh 256 4 dev.f32 >evidence/dev.log 2>&1
python3 filter.py
node compile.js
