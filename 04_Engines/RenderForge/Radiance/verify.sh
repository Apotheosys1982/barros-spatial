#!/bin/sh
set -eu
shasum -a 256 geometry.bin scene.json lighting.f32 Aether.html > evidence/before.txt
node export.js
shasum -a 256 -c evidence/before.txt
python3 filter.py
node compile.js
shasum -a 256 -c evidence/before.txt
node test.js >evidence/test.log 2>&1
node route.js
ffprobe -v error -count_frames -show_entries stream=nb_read_frames,width,height,duration Walk.mp4 >evidence/walk.txt
ffmpeg -loglevel error -y -i Walk.mp4 -vf 'fps=1/2,scale=192:-1,tile=4x4' -frames:v 1 evidence/route.jpg
