#!/bin/sh
set -eu
node tools/verify-app.mjs >evidence/verify-app.log 2>&1 || tail -10 evidence/verify-app.log
node tools/walkthrough.mjs >evidence/journey.log 2>&1 || { tail -20 evidence/journey.log; exit 1; }
sh tools/measure-media.sh
tail -4 evidence/journey.log
cat evidence/audio.txt
