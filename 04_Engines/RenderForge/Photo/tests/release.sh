#!/bin/sh
set -eu
shasum -a 256 -c proof/freeze.sha
shasum -a 256 -c proof/compact.sha
node tests/mesh.js
node tests/stage12.mjs
FILE=Arroyo.html PREFIX=native- node check.js
FILE=Arroyo-compact.html PREFIX=compact- node check.js
sh tests/verify12.sh
ffprobe -v error -show_entries stream=nb_frames,codec_name,width,height,duration -of json Walk.mp4 > proof/film.json
