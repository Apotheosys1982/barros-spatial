#!/bin/sh
set -eu
mkdir -p proof/latest
date
node tests/regression.js
FILE=Continuity.html PREFIX=latest- node check.js
FILE=Continuity.html node verify.js
date
node walk.js Continuity.html
ffprobe -v error -of json -select_streams v:0 -count_frames -show_entries stream=codec_name,width,height,avg_frame_rate,duration,nb_read_frames Walk.mp4 > proof/film.json
ffmpeg -v error -xerror -i Walk.mp4 -f null -
date
