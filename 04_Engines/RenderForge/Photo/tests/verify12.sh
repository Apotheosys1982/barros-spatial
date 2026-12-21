#!/bin/sh
set -eu
shasum -a 256 -c proof/freeze.sha
node tests/residence.js >proof/residence.log 2>&1
node tests/semantic.js Arroyo.html >proof/feature.log 2>&1
node tests/edge-flight.mjs >proof/edges.log 2>&1
node gaussian/test.mjs Arroyo.html >proof/gaussian.log 2>&1
node tests/profile-motion.mjs >proof/motion.log 2>&1
node walk.js Arroyo.html
shasum -a 256 -c proof/freeze.sha
