#!/bin/bash
set -eu
python3 src/performance.py
src/blender contact >local/logs/contact 2>&1
(cd lab && node tools/quartet.mjs && node tools/review.mjs)
bash src/selftest.sh >local/selftest.log 2>&1
echo 'Post-run checks complete'
