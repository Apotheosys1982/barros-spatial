#!/bin/sh
set -eu
cd "$(dirname "$0")"
d="${REF_HOME:-/tmp/solace9-ref}"
export REF_HOME="$d/calibration"
for mode in default bias benchmark; do
  export SNAPSHOT="calibration-$mode.json"
  MODE="$mode" node calibration.mjs
  CAMERAS="$REF_HOME/calibration.json" SOURCE="$REF_HOME/calibration.html" WIDTH=640 HEIGHT=360 node export.mjs calibration
  "$d/venv/bin/python" trace.py --suffix "$mode-path" --sun-only --depth 2 --spp 16
  if [ "$mode" != benchmark ]; then mv calibration-rt.png "calibration-$mode.png"; fi
done
# Only shadow quality differs in WebGL. The physical reference must be invariant.
cmp calibration-benchmark-path.png calibration-bias-path.png
cmp calibration-benchmark-path.png calibration-default-path.png
mv calibration-benchmark-path.png calibration-benchmark.png
rm calibration-bias-path.png calibration-default-path.png
