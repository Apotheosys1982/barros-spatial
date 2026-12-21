#!/bin/bash
set -eu
src/assemble anim >local/animated.log
python3 src/normalize.py
src/blender reopen >local/logs/reopen 2>&1
python3 src/measure.py lab/control/*.glb masters/*.glb archive/*.glb
cd lab
for test in check controls skin exchange views compare browser record; do
 echo "Starting $test"
 node tools/$test.mjs ABCD
done
