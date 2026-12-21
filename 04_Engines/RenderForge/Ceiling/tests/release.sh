#!/bin/sh
set -eu
shasum -a 256 -c proof/freeze.sha
node tests/smoke.js Solstice.html
node tests/smoke.js Solstice-compact.html
FILE=Solstice.html PREFIX=latest- node check.js
node tests/passes.js
node tests/interchange.js
node tests/backends.js
node walk.js Solstice.html
ffprobe -v error -show_entries stream=nb_frames,codec_name,width,height,duration -of json Walk.mp4 > proof/film.json
echo PASS
