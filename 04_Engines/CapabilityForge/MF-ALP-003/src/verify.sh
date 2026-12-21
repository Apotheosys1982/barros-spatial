#!/bin/bash
set -eo pipefail
mkdir -p proof local lab/proof
(cd lab
 node tools/check.mjs >../proof/check.log
 node tools/jump.mjs >../proof/jump.log
 node tools/exchange.mjs >../proof/exchange.log
 node tools/skin.mjs && node tools/build.mjs
 node tools/compare.mjs && node tools/browser.mjs
)
python3 src/benchmark.py "${1:-60}"
