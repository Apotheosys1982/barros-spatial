#!/bin/sh
set -eu
until grep -q 'devref status' proof/runs.log; do sleep 3; done
node tests/stage12.mjs >proof/stage.log 2>&1
FILE=Arroyo.html PREFIX=native- node check.js >proof/native-controls.log 2>&1
FILE=Arroyo-compact.html PREFIX=compact- node check.js >proof/compact-controls.log 2>&1
