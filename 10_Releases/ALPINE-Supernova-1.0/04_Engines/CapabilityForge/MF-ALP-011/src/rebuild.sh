#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p local proof
bash src/pressure.sh
node src/tex.cjs G01 G02 I01 P01 P02 P03 P04 P05 P06 P07 P08 P09 P10
bash src/py src/lock.py
bash src/blender blend_lock >proof/blender.log 2>&1
bash src/py src/export.py
bash src/py src/bridge.py G01 G02 I01 P01 P02 P03 P04 P05 P06 P07 P08 P09 P10
(cd lab; node tools/build.mjs)
node src/qa.mjs
node src/compare.mjs
node src/landing.mjs
node src/switches.mjs
bash src/py src/switches.py
bash src/pressure.sh
bash src/finish.sh
bash src/side.sh
bash src/pressure.sh
bash src/verify.sh
