#!/bin/sh
set -eu
until grep -q 'b3730efeb8461abf4abf4930683a30307aa25e067d5a949f678a2f5c6554027c' proof/restore.json && test -f proof/canopy.log; do sleep 6; done
shasum -a 256 -c proof/freeze.sha
date
FILE=Solstice.html node verify.js >proof/verify.log 2>&1
date
node tests/route-pair.mjs >proof/paired.log 2>&1
date
node tests/endurance.js Solstice.html >proof/endurance.log 2>&1
date
