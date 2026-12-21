#!/bin/sh
set -eu
mkdir -p proof gaussian/proof
node compile.js --modular
node compile.js --compact
node tests/smoke.js Arroyo.html
node tests/smoke.js Arroyo-compact.html
node tests/photo.mjs Arroyo.html proof/rt 1600
node tests/photo.mjs Arroyo-compact.html proof/compact 1600 listing street glass garden lawn threshold porch detail east rear living kitchen bath bedroom stucco
node tests/photo.mjs Arroyo.html proof/4k 3840 listing glass
