#!/bin/bash
set -eo pipefail
(cd lab && node tools/check.mjs >../proof/check.log && node tools/jump.mjs >../proof/jump.log && node tools/controls.mjs)
src/blender refit >proof/refit.log 2>&1
python3 src/normalize.py
src/blender contact >proof/contact.log 2>&1
(cd lab && node tools/exchange.mjs >../proof/exchange.log && node tools/skin.mjs && node tools/build.mjs)
